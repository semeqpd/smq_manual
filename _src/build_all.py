#!/usr/bin/env python3
"""Builds every manual: the HTML pages, then their videos (Windows and Linux).

  python3 build_all.py              HTMLs + the 6 videos
  python3 build_all.py --no-video   only the HTMLs (seconds)
  python3 build_all.py --jobs 1     videos one at a time (default: 2 at once)
  python3 build_all.py --only gateway   videos of some manuals only: gateway,
                                    instalacao, tecnique (repeatable; HTMLs: all)

Outputs, in ../onpremise_instalacao/ (see ../AGENTS.md):
  onpremise-manual-instalacao-gateway.html   + -windows.mp4, -linux.mp4
  onpremise-manual-instalacao.html           + -windows.mp4, -linux.mp4
  onpremise-manual-instalacao-tecnique.html  + -windows.mp4, -linux.mp4
"""
import argparse
import concurrent.futures
import pathlib
import subprocess
import sys

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent / 'onpremise_instalacao'
BUILDS = ['onpremise-manual-instalacao-gateway', 'onpremise-manual-instalacao']   # each has its build.py
PAGES = {'gateway': 'onpremise-manual-instalacao-gateway', 'instalacao': 'onpremise-manual-instalacao', 'tecnique': 'onpremise-manual-instalacao-tecnique'}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--no-video', action='store_true')
    ap.add_argument('--jobs', type=int, default=2)
    ap.add_argument('--only', action='append', choices=list(PAGES), help='videos of this manual only (repeatable)')
    a = ap.parse_args()
    for b in BUILDS:
        subprocess.run([sys.executable, 'build.py'], cwd=SRC / b, check=True)
    if a.no_video:
        return
    jobs = [(PAGES[k], so) for k in (a.only or PAGES) for so in ('windows', 'linux')]
    run = lambda j: subprocess.run([sys.executable, str(SRC / 'render_video.py'), str(OUT / f'{j[0]}.html'), '--so', j[1]], check=False).returncode
    with concurrent.futures.ThreadPoolExecutor(a.jobs) as ex:
        failed = [j for j, rc in zip(jobs, ex.map(run, jobs)) if rc]
    if failed:
        sys.exit(f'videos that failed: {failed}')


if __name__ == '__main__':
    main()
