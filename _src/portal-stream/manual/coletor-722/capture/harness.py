"""Runs the collector's own program with a made-up plant and takes its screens.

Nothing leaves the container (--network none): the server, the sensors, the Wi-Fi and the
sending program are stand-ins that answer with the example data below. The program is copied,
never changed; its loop is driven from here, frame by frame, so every picture is the
program's own drawing after a touch on its own widgets."""
import builtins, json, os, shutil, subprocess, sys, time, types
import mysql.connector as mc

APP, OUT, USR = '/app', '/out', '/usr/smq'
for d in ('scp', 'prc', 'sinais', 'atl', 'ui/exec'):
    os.makedirs(f'{USR}/{d}', exist_ok=True)
os.makedirs(f'{OUT}/frames', exist_ok=True)
open(f'{USR}/scp/user.txt', 'w').write('0')
shutil.copytree(f'{APP}/ui', '/tmp/ui', dirs_exist_ok=True)
sys.path.insert(0, '/tmp/ui')
os.chdir('/tmp/ui')

# --- the database -----------------------------------------------------------------------
_connect = mc.connect
def connect(**k):
    return _connect(unix_socket='/run/mysqld/mysqld.sock', user='root', database=k.get('database'),
                    collation='utf8mb4_unicode_ci', charset='utf8mb4', use_pure=True)
mc.connect = connect

SITE, CORP, USER = 1, 1, 1
CORPS = [(i + 2, f'EMPRESA {c}') for i, c in enumerate('ABCDEFG')] + [(CORP, 'SEMEQ')]
SITES = [(SITE, 'M-PED MOBILE', CORP), (2, 'PLANTA DEMO', CORP)] + [(10 + i, 'PLANTA DEMO', c) for i, (c, _) in enumerate(CORPS[:-1])]

def seed():
    c = connect()
    cur = c.cursor()
    cur.execute('create database if not exists smq504 character set utf8mb4 collate utf8mb4_unicode_ci')
    cur.execute('use smq504')
    sql = open(f'{APP}/bd/database.sql', encoding='utf8').read()
    sql = '\n'.join(l for l in sql.splitlines() if not l.strip().startswith('--'))
    cur.execute('set foreign_key_checks=0')
    for st in sql.split(';'):
        if st.strip():
            try: cur.execute(st)
            except Exception as e: print('sql', e, st.strip()[:80])
    cur.execute('set sql_mode=""')
    cur.execute("update configuracao set versao=303, serial_sensor='0', patrimonio='000001', sensibilidade=100")
    cur.execute('delete from usuario_unidade'); cur.execute('delete from unidade'); cur.execute('delete from corporation'); cur.execute('delete from usuario')
    for i, n in CORPS: cur.execute('insert into corporation values (%s,%s,"1")', (i, n))
    for i, n, k in SITES: cur.execute('insert into unidade values (%s,%s,%s,"1")', (i, n, k))
    cur.execute('insert into usuario values (%s,"-","-")', (USER,))
    for i, _, _ in SITES: cur.execute('insert into usuario_unidade values (%s,%s)', (USER, i))
    c.commit(); c.close()

# --- the server's answers ------------------------------------------------------------------
from datetime import date, datetime, timedelta
TODAY = date.today()
def tree_and_points():
    tree, pts = [], []
    ids = iter(range(100, 10000)); pid = iter(range(5001, 99999))
    def node(name, parent, level):
        i = next(ids)
        tree.append({'id': i, 'parent': parent, 'name': name, 'tag': None, 'order': 1, 'level': level})
        return i
    n = 0
    # last measure of each asset, in days before today (None: pending; 'j': justified)
    def last(k):
        if k < 9: return None                     # MÁQUINA 01, 02, 03: to measure and justify in the manual
        r = (k * 7) % 27
        return ('j', (k * 5) % 20 + 1) if r % 6 == 0 else None if r % 5 == 0 else ('m', (k * 11) % 26 + (30 if k % 4 == 0 else 0))
    k = 0
    for a, setores in (('ÁREA A', 2), ('ÁREA B', 2), ('ÁREA C', 1)):
        ia = node(a, None, 0)
        for s in range(1, setores + 1):
            iss = node(f'SETOR {a[-1]}{s}', ia, 1)
            for m in range(3):
                n += 1
                im = node(f'MÁQUINA {n:02d}', iss, 2)
                for comp, pre in (('MOTOR', 'M'), ('BOMBA', 'B'), ('REDUTOR', 'R')):
                    ie = node(comp, im, 3)
                    l = last(k); k += 1
                    for ax in 'AHV':
                        d = str(datetime.combine(TODAY - timedelta(days=l[1]), datetime.min.time()).isoformat()) if l else None
                        pts.append({'point_id': next(pid), 'asset_id': ie, 'point_name': f'{pre}1OC-{ax}',
                                    'last_measure': d if l and l[0] == 'm' else None, 'last_justification': d if l and l[0] == 'j' else None,
                                    'cadence_id': 1, 'setups': [{'setup_id': 0, 'setup_type_id': 1, 'setup_type_name': 'velocity', 'num_line': 1600, 'plot_range': 1000, 'media': 4, 'high_pass': 10, 'lower_freq': 10, 'higher_freq': 1000}]})
    for i, p in enumerate(pts): p['setups'][0]['setup_id'] = i + 1
    return tree, pts
TREE, POINTS = tree_and_points()
JUST = [(1, 'Maintenance'), (2, 'Access not possible'), (3, 'Not released by production'), (4, 'No production'), (5, 'Quick cycle'), (6, 'Machine off')]

class Resp:
    status_code, text = 200, 'ok'
    def __init__(s, d): s.d = d
    def json(s): return s.d
_req = types.ModuleType('requests')
class RequestException(Exception): pass
_req.exceptions = types.SimpleNamespace(RequestException=RequestException)
def _post(url, **k):
    time.sleep(0.5)
    return Resp({'access': 'x'})
def _get(url, **k):
    time.sleep(0.4)
    if url.endswith('usercorp'): return Resp({'user': {'id': USER}, 'corporation': [{'id': i, 'name': n} for i, n in CORPS], 'sites': [{'id': i, 'name': n, 'corporation': c} for i, n, c in SITES]})
    if url.endswith('tree'): return Resp({'tree': TREE})
    if url.endswith('static'): return Resp({'cadence': [{'id': 1, 'interval': 30, 'period': 'days'}], 'justifications': [{'id': i, 'desc': d} for i, d in JUST]})
    if url.endswith('point-setups'): return Resp(POINTS)
    raise SystemExit('unexpected address ' + url)
_req.post, _req.get = _post, _get
sys.modules['requests'] = _req

# --- the hardware ----------------------------------------------------------------------------
g = types.ModuleType('RPi.GPIO')
g.BCM, g.IN, g.OUT, g.HIGH, g.LOW = 11, 1, 0, 1, 0
g.setmode = g.setup = g.output = lambda *a, **k: None
g.input = lambda p: 1
r = types.ModuleType('RPi'); r.GPIO = g
sys.modules.update({'RPi': r, 'RPi.GPIO': g})
sys.modules['batdaq'] = types.ModuleType('batdaq')
sys.modules['boto3'] = types.ModuleType('boto3')
pz = types.ModuleType('piezodaq')
def _pz(unid, ponto, tempo, *a, **k):
    time.sleep(tempo + 1.2)
    d = f'{USR}/sinais/{unid}/tmp/{ponto}'; os.makedirs(d, exist_ok=True)
    open(f'{d}/{ponto}.smq', 'w').write('x'); open(f'{d}/{ponto}.tmp', 'w').write('x')
    return 0
pz.main = _pz
sys.modules['piezodaq'] = pz
SENSOR = '10001'
ax = types.ModuleType('axonble')
def _ax(action, mac):
    if action == 'scan':
        time.sleep(1.5); open(f'{USR}/scp/scan.txt', 'w').write(f'00:00:00:00:00:01 {SENSOR}\n'); return 0
    time.sleep(1.2)
    print('27000 40800 135600'); time.sleep(0.3)
    for i in range(1, 13):
        print(f'0 {135600 * i // 12} {135600 * i // 12} 0 0'); time.sleep(0.3)
    open(f'{USR}/scp/{SENSOR}.smq', 'w').write('Dt:0;M:S;e14:ch;%'); open(f'{USR}/scp/{SENSOR}.tmp', 'w').write('x')
    return 0
ax.main = _ax
sys.modules['axonble'] = ax

_system, _run = os.system, subprocess.run
def system(cmd):
    if 'rfkill' in cmd or 'shutdown' in cmd or cmd.startswith('sudo'): return 0
    return _system(cmd)
os.system = system
def run(args, **k):
    a0 = args[0] if isinstance(args, list) else args
    if 'gateway_sqs' in a0:
        time.sleep(0.9); return types.SimpleNamespace(stdout='', stderr='', returncode=0)
    if a0 in ('split',): return _run(args, **k)
    return types.SimpleNamespace(stdout=b'1', stderr=b'', returncode=0)
subprocess.run = run
subprocess.call = lambda *a, **k: 0

sys.modules['kivy_matplotlib_widget'] = types.ModuleType('kivy_matplotlib_widget')  # the analysis screen, not in the manual

# --- the program --------------------------------------------------------------------------------
import logging
seed()
from kivy.config import Config
Config.set('graphics', 'maxfps', '60'); Config.set('input', 'mouse', 'mouse')
import main, smq_wifi
from kivy.base import EventLoop
from kivy.core.window import Window
from kivy.clock import Clock
from kivy.graphics.opengl import glReadPixels, GL_RGB, GL_UNSIGNED_BYTE
from kivy.input.motionevent import MotionEvent
from PIL import Image

# the clock of the "Alterar Horário" window
class FakeDT(datetime):
    @classmethod
    def now(cls, tz=None): return cls(2026, 1, 5, 8, 46, 12)
main.datetime = FakeDT

NET = {'on': None}
def _nets(rescan=True):
    time.sleep(0.2 if not rescan else 1.6)
    N = smq_wifi.Network
    L = [N('REDE-PLANTA', 88, 'WPA2', '6', NET['on'] == 'REDE-PLANTA', True, 'u1' if NET['on'] else ''),
         N('REDE-ESCRITORIO', 71, 'WPA2', '11'), N('REDE-VISITANTES', 54, '', '1'), N('REDE-OFICINA', 37, 'WPA2', '3')]
    return L
def _status():
    if NET['on']: return {'level': 'ok', 'text': f"Conectado: {NET['on']} · internet OK", 'wifi_on': True}
    return {'level': 'off', 'text': 'Sem conexão', 'wifi_on': True}
def _wconnect(net, password='', cancel=None, report=None):
    report('Salvando a rede no coletor…'); time.sleep(0.8)
    report(f'Conectando a {net.ssid} · tentativa 1 de 3'); time.sleep(2.2)
    report('Conectado. Conferindo DNS e internet…'); time.sleep(1.0)
    NET['on'] = net.ssid
    return {'ssid': net.ssid, 'ip': '192.168.1.50', 'connectivity': 'full'}
smq_wifi.networks, smq_wifi.status, smq_wifi.connect = _nets, _status, _wconnect

app = main.LoginApp()
app.batlevel = 92
app._run_prepare()
app.batlevel = 92
SM = app.root

class Touch(MotionEvent):
    def __init__(s, x, y):
        super().__init__('t', 1, {'x': x / Window.width, 'y': y / Window.height}, is_touch=True, type_id='touch')
    def depack(s, a):
        s.sx, s.sy = a['x'], a['y']; s.profile = ['pos']; super().depack(a)

def pump(sec, until=None):
    t = time.time()
    while time.time() - t < sec:
        EventLoop.idle(); time.sleep(0.004)
        if until and until(): return True
    return not until

def grab():
    Window.make_current() if hasattr(Window, 'make_current') else None
    Window.dispatch('on_draw')
    w, h = Window.size
    return Image.frombytes('RGB', (int(w), int(h)), glReadPixels(0, 0, int(w), int(h), GL_RGB, GL_UNSIGNED_BYTE)).transpose(Image.FLIP_TOP_BOTTOM)

M = {'states': {}, 'seqs': {}, 'items': {}, 'taps': {}}
_n = [0]
def save(img):
    _n[0] += 1
    f = f'frames/{_n[0]:04d}.png'
    img.save(f'{OUT}/{f}', compress_level=1)
    return f
def shot(name):
    EventLoop.idle()
    assert name not in M['states'], name
    M['states'][name] = save(grab())
    print('shot', name, flush=True)
def rect(w):
    if isinstance(w, (tuple, list)): return list(w)
    x, y = w.to_window(w.x, w.y); x2, y2 = w.to_window(w.right, w.top)
    return [round(x, 1), round(36 + 450 - y2, 1), round(x2 - x, 1), round(y2 - y, 1)]
def join(*ws):
    r = [rect(w) for w in ws]
    x0, y0 = min(a[0] for a in r), min(a[1] for a in r)
    return [x0, y0, max(a[0] + a[2] for a in r) - x0, max(a[1] + a[3] for a in r) - y0]
def item(name, *ws): M['items'][name] = join(*ws)
def tap(name, w, pump_after=0.6, down=None, at=(0.5, 0.5)):
    """touch a widget (or a point [x, y] of the 800 x 480 screen); down: also a picture while it is pressed"""
    if isinstance(w, (tuple, list)): x, y = w[0], 486 - w[1]
    else:
        a, b = w.to_window(w.x, w.y); c, d = w.to_window(w.right, w.top)
        x, y = a + (c - a) * at[0], b + (d - b) * at[1]
    if name: M['taps'][name] = [round(x, 1), round(486 - y, 1)]
    t = Touch(x, y)
    EventLoop.post_dispatch_input('begin', t)
    if down: shot(down)
    pump(0.05)
    EventLoop.post_dispatch_input('end', t)
    pump(pump_after)
def seq(name, sec, until=None, every=0.1):
    """pictures of what moves on its own (a progress bar), each with its time (ms); equal ones are left out"""
    out, last, t0, nxt = [], None, time.time(), 0
    while time.time() - t0 < sec:
        EventLoop.idle(); time.sleep(0.003)
        t = time.time() - t0
        if until and until(): break
        if t >= nxt:
            nxt = t + every
            im = grab()
            if last is None or im.tobytes() != last:
                out.append([round(t * 1000), save(im)]); last = im.tobytes()
    M['seqs'][name] = out
    print('seq', name, len(out), 'frames', round(time.time() - t0, 1), 's', flush=True)
def typed(name, field, text):
    """a field typed into, one picture per letter"""
    for i, ch in enumerate(text):
        field.insert_text(ch); field._cursor_blink = True; pump(0.03)
        field._cursor_blink = False
        shot(f'{name}{i + 1}')
def walk(w):
    yield w
    for c in list(w.children): yield from walk(c)
def find(text, root=None, cls=None):
    roots = [root] if root else list(Window.children)
    for r in roots:
        for w in walk(r):
            if getattr(w, 'text', None) == text and (cls is None or isinstance(w, cls)): return w
    raise SystemExit(f'not found: {text}')
def done():
    json.dump(M, open(f'{OUT}/manifest.json', 'w'), indent=1, ensure_ascii=False)
    print('states', len(M['states']), 'seqs', len(M['seqs']), 'items', len(M['items']), flush=True)
import atexit
atexit.register(lambda: json.dump(M, open(f'{OUT}/manifest.json', 'w'), indent=1, ensure_ascii=False))  # also what a failed run took
