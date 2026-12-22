#!/usr/bin/env python3
"""Records the video of a manual: X.html -> X-windows.mp4 and X-linux.mp4,
or, for the Portal Stream manuals (one screen, two languages), X-pt.mp4 and X-en.mp4.

The page is opened with ?video=1&so=<system> in headless Chrome. In that mode
it hides the controls and the how-to-use hints, fits the manual panel without
scrolling and exposes window.__video.frame(ms): this script calls it for every
frame at a fixed rate (the same playback speed as the page in Simulação),
takes a screenshot and pipes it to ffmpeg. The time is driven frame by frame,
so the video plays smoothly however slow the machine renders.

Chrome is driven over --remote-debugging-pipe (DevTools protocol on fds 3/4),
so nothing beyond Python, google-chrome and ffmpeg is needed.

  python3 render_video.py ../onpremise_instalacao/onpremise-manual-instalacao-gateway.html
  python3 render_video.py ../onpremise_instalacao/onpremise-manual-instalacao.html --so windows
  python3 render_video.py ../portal_stream/portal-stream-configuracoes.html --lang pt
  python3 render_video.py X.html --seconds 20 --frames /tmp/f   (test: JPEGs, no ffmpeg)
"""
import argparse
import base64
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time

W, H = 1920, 1080
TAIL_S = 5          # the end of the manual (Instalação concluída) stays on screen
# WebGL backend (env MANUAL_GL): egl uses the GPU (default, ~90 ms a frame at
# 1080p); swiftshader runs anywhere, on the CPU (~750 ms a frame)
GL_FLAGS = {
    'swiftshader': ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    'egl': ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
    'vulkan': ['--use-angle=vulkan', '--enable-features=Vulkan', '--enable-gpu', '--ignore-gpu-blocklist'],
}


class Chrome:
    def __init__(self):
        exe = shutil.which('google-chrome') or shutil.which('google-chrome-stable') or shutil.which('chromium')
        if not exe:
            sys.exit('google-chrome not found')
        self.prof = tempfile.mkdtemp(prefix='manual-video-')
        to_chrome_r, self.to_chrome = os.pipe()
        self.from_chrome, from_chrome_w = os.pipe()

        def fds():  # the child gets the protocol on fds 3 (in) and 4 (out)
            os.dup2(to_chrome_r, 3)
            os.dup2(from_chrome_w, 4)

        self.proc = subprocess.Popen([
            exe, '--headless=new', '--remote-debugging-pipe', f'--user-data-dir={self.prof}',
            '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
            f'--window-size={W},{H}', '--force-device-scale-factor=1',
            *GL_FLAGS[os.environ.get('MANUAL_GL', 'egl')], '--allow-file-access-from-files',
            'about:blank',
        ], preexec_fn=fds, pass_fds=(3, 4), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        os.close(to_chrome_r)
        os.close(from_chrome_w)
        self.buf = b''
        self.next_id = 0
        self.session = None

    def call(self, method, params=None, session=True):
        self.next_id += 1
        msg = {'id': self.next_id, 'method': method, 'params': params or {}}
        if session and self.session:
            msg['sessionId'] = self.session
        os.write(self.to_chrome, json.dumps(msg).encode() + b'\0')
        while True:
            while b'\0' not in self.buf:
                chunk = os.read(self.from_chrome, 1 << 20)
                if not chunk:
                    sys.exit('chrome closed the pipe')
                self.buf += chunk
            raw, self.buf = self.buf.split(b'\0', 1)
            r = json.loads(raw)
            if r.get('id') == self.next_id:
                if 'error' in r:
                    raise RuntimeError(f'{method}: {r["error"]}')
                return r.get('result', {})

    def eval(self, expr):
        r = self.call('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': True})
        if 'exceptionDetails' in r:
            raise RuntimeError(r['exceptionDetails'].get('exception', {}).get('description') or r['exceptionDetails'])
        return r['result'].get('value')

    def open(self, url):
        page = next(t for t in self.call('Target.getTargets', session=False)['targetInfos'] if t['type'] == 'page')
        self.session = self.call('Target.attachToTarget', {'targetId': page['targetId'], 'flatten': True}, session=False)['sessionId']
        self.call('Page.enable')
        self.call('Emulation.setDeviceMetricsOverride', {'width': W, 'height': H, 'deviceScaleFactor': 1, 'mobile': False})
        self.call('Page.navigate', {'url': url})

    def shot(self):
        return base64.b64decode(self.call('Page.captureScreenshot', {'format': 'jpeg', 'quality': 92, 'optimizeForSpeed': True})['data'])

    def close(self):
        try:
            self.proc.terminate()
            self.proc.wait(10)
        except Exception:
            self.proc.kill()
        shutil.rmtree(self.prof, ignore_errors=True)


def record(html, query, out, fps, seconds=None, frames_dir=None, step=None):
    url = pathlib.Path(html).resolve().as_uri() + f'?video=1&{query}' + (f'&step={step}' if step else '')
    ch = Chrome()
    enc = None
    try:
        ch.open(url)
        t0 = time.time()
        total = None
        while total is None:   # the page builds the whole timeline before it is ready
            if time.time() - t0 > 600:
                sys.exit(f'{html}: the page did not get ready')
            time.sleep(1)
            try:
                total = ch.eval('window.__video ? window.__video.total : null')
            except RuntimeError:
                pass
        if frames_dir:
            pathlib.Path(frames_dir).mkdir(parents=True, exist_ok=True)
        else:
            enc = subprocess.Popen([
                'ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-c:v', 'mjpeg', '-i', '-',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out),
            ], stdin=subprocess.PIPE)
        print(f'{out.name}: timeline {total / 1000:.0f} s, recording at {fps} fps', flush=True)
        i, done_at, last_log, t_rec = 0, None, time.time(), time.time()
        while True:
            done = ch.eval(f'window.__video.frame({i * 1000 / fps})')
            jpg = ch.shot()
            if frames_dir:
                (pathlib.Path(frames_dir) / f'{i:06d}.jpg').write_bytes(jpg)
            else:
                enc.stdin.write(jpg)
            if done and done_at is None:
                done_at = i
            i += 1
            if done_at is not None and i - done_at >= TAIL_S * fps:
                break
            if seconds and i >= seconds * fps:
                break
            if time.time() - last_log > 30:
                last_log = time.time()
                print(f'  {out.name}: {i / fps:.0f} s of video', flush=True)
        if enc:
            enc.stdin.close()
            if enc.wait():
                sys.exit(f'ffmpeg failed for {out}')
        print(f'{out} ({i / fps:.0f} s, {(time.time() - t0) / 60:.1f} min to record, {(time.time() - t_rec) / max(i, 1) * 1000:.0f} ms per frame)', flush=True)
    finally:
        if enc and enc.poll() is None:
            enc.kill()
        ch.close()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('html', nargs='+')
    ap.add_argument('--so', choices=['windows', 'linux'], action='append', help='system of the notebook (default: both)')
    ap.add_argument('--lang', choices=['pt', 'en'], action='append', help='language, Portal Stream manuals (default: both)')
    ap.add_argument('--fps', type=int, default=30)
    ap.add_argument('--seconds', type=float, help='stop after this much video (tests)')
    ap.add_argument('--frames', help='write the JPEG frames to this folder instead of an .mp4 (tests)')
    ap.add_argument('--step', type=int, help='start at this step (tests)')
    a = ap.parse_args()
    if not a.frames and not shutil.which('ffmpeg'):
        sys.exit('ffmpeg not found: install it (sudo apt install ffmpeg)')
    for html in a.html:
        # the Portal Stream manuals have one screen (Windows) and two languages
        portal = pathlib.Path(html).name.startswith(('portal-stream-', 'portal-onpremise-'))
        variants = [(l, f'lang={l}') for l in a.lang or ['pt', 'en']] if portal else \
                   [(s, f'so={s}') for s in a.so or ['windows', 'linux']]
        for suffix, query in variants:
            out = pathlib.Path(html).with_name(f'{pathlib.Path(html).stem}-{suffix}.mp4')
            record(html, query, out, a.fps, a.seconds, a.frames and f'{a.frames}/{out.stem}', a.step)


if __name__ == '__main__':
    main()
