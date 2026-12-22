"""The walk through the program that the manual shows. Every picture has a name the steps use (steps.js)."""
from harness import *
from kivy.uix.button import Button
from kivy.uix.togglebutton import ToggleButton
from kivy.uix.textinput import TextInput
from kivy.uix.popup import Popup

pump(1.0)
def top(): return Window.children[0]
def btn(text, root=None): return find(text, root, Button)
def cleared(): pump(0.4)
def busy(obj, attr='running'): return lambda: not getattr(obj, attr, False)

# ------------------------------------------------------------------------------------- login
L = SM.get_screen('login'); I = L.ids
I['login'].text = I['password'].text = ''
pump(0.2)
shot('login')
eye = I['password'].parent.children[0]
go = I['login_layout'].children[1]
item('login', I['login']); item('pwd', I['password']); item('eye', eye); item('go', go)
item('clock', I['clock_btn']); item('wifi', I['wifi_btn'])

# the time
tap('clock', I['clock_btn'])
shot('time')
item('time-win', L.time_popup._container.parent if L.time_popup._container.parent else L.time_popup)
item('time-win', (240, 131, 320, 260))
item('time-fields', L.time_hh, L.time_ss); item('time-save', btn('Salvar', L.time_popup))
tap('time-mm', L.time_mm); L.time_mm._cursor_blink = False
shot('time-kb')
L.time_mm.text = ''; pump(0.05); shot('time-0')
typed('time-t', L.time_mm, '50')
tap('time-out', (400, 168))
shot('time-1')
tap('time-save', btn('Salvar', L.time_popup))

# the Wi-Fi
tap('wifi', I['wifi_btn'], 0.25)
P = [w for w in Window.children if isinstance(w, Popup)][0]
seq('wifi-scan', 5, until=lambda: any(getattr(w, 'text', '') == 'Toque em uma rede para conectar.' and w.color[0] < 1 for w in walk(P)) and any('OFICINA' in getattr(w, 'text', '') for w in walk(P)) and not any(getattr(w, 'text', '').startswith('Buscando') for w in walk(P)), every=0.25)
pump(1.6)
shot('wifi')
rows = [w for w in walk(P) if isinstance(w, Button) and 'REDE-' in w.text]
rows.sort(key=lambda w: -w.to_window(w.x, w.y)[1])
item('wifi-list', *rows); item('wifi-row', rows[0])
item('wifi-refresh', btn('Atualizar lista', P)); item('wifi-off', btn('Desligar Wi-Fi', P)); item('wifi-details', btn('Detalhes', P)); item('wifi-close', btn('Fechar', P))
tap('wifi-row', rows[0], 0.8)
W = [w for w in Window.children if isinstance(w, Popup)][0]
F = [w for w in walk(W) if isinstance(w, TextInput)][0]; F._cursor_blink = False
shot('wifi-pass')
item('wifi-field', F); item('wifi-show', btn('Mostrar', W)); item('wifi-ok', btn('Conectar', W))
typed('wifi-p', F, 'planta-demo')
tap('wifi-ok', btn('Conectar', W), 0.12)
seq('wifi-conn', 12, until=lambda: any('conectada · IP' in getattr(w, 'text', '') for w in walk(P)) and any('CONECTADA' in getattr(w, 'text', '') for w in walk(P)), every=0.3)
pump(3.2)
shot('wifi-on')
item('wifi-msg', [w for w in walk(P) if 'conectada · IP' in getattr(w, 'text', '')][0])
item('wifi-state', [w for w in walk(P) if getattr(w, 'text', '').startswith('Conectado: ')][0])
tap('wifi-close', btn('Fechar', P))

# signing in
tap('login', I['login']); I['login']._cursor_blink = False
shot('login-kb')
typed('user', I['login'], 'usuario.usuario')
tap('pwd', I['password']); I['password']._cursor_blink = False
shot('pwd-kb')
typed('pass', I['password'], 'manual-demo')
tap('login-out', (700, 200))
shot('login-full')
main.Login.getUserId = lambda self: (time.sleep(1.6), USER)[1]
tap('go', go, 0.12)
seq('login-load', 6, until=lambda: SM.current == 'corp', every=0.12)
pump(1.5)

# --------------------------------------------------------------------------- corporation, settings
CO = SM.get_screen('corp')
def chrome(scr, pre):
    """back, battery and logout of a screen"""
    b = [w for w in walk(scr) if isinstance(w, Button)]
    for w in b:
        n = str(w.background_normal)
        if 'back_btn' in n: item(pre + '-back', w)
        elif 'logout_btn' in n: item(pre + '-exit', w)
        elif '/bat' in n: item(pre + '-bat', w)
def img_btn(scr, name): return [w for w in walk(scr) if name in str(getattr(w, 'background_normal', '')) or name in str(getattr(w, 'source', ''))][0]
pump(1.2)
shot('corp')
chrome(CO, 'corp')
sv = [w for w in walk(CO) if type(w).__name__ == 'SMQScroll'][0]
item('corp-list', (rect(sv)[0], rect(sv)[1], rect(sv)[2] - 50, 480 - rect(sv)[1])); item('corp-bar', (rect(sv)[0] + rect(sv)[2] - 50, rect(sv)[1], 50, 480 - rect(sv)[1]))
item('corp-menu', img_btn(CO, 'menu_btn')); item('corp-upd', img_btn(CO, 'update_btn'))

tap('corp-menu', img_btn(CO, 'menu_btn'), 1.3)
CF = SM.get_screen('conf')
shot('conf')
item('conf-pat', CF.serial); item('conf-sens', CF.sensib); item('conf-save', img_btn(CF, 'impl_save'))
def numpad(name, digits):
    n = top()
    shot(name)
    item(name, (rect(n._container)[0] - 12, rect(n._container)[1] - 12, rect(n._container)[2] + 24, rect(n._container)[3] + 24))
    for i, d in enumerate(digits):
        tap(f'{name}{i + 1}', btn(d, n), 0.12)
        shot(f'{name}{i + 1}')
    tap(name + '-ok', btn('OK', n), 0.5)
tap('conf-pat', CF.serial)
numpad('pat', '000010')
shot('conf-1')
tap('conf-sens', CF.sensib)
numpad('sens', '52.3')
shot('conf-2')
tap('conf-save', img_btn(CF, 'impl_save'), 1.2)

# the list, scrolled by its bar
N = 16
for i in range(1, N + 1):
    sv.scroll_y = 1 - i / N
    pump(0.08); shot(f'corp-s{i}')
M['taps']['corp-bar0'] = [765, 185]; M['taps']['corp-bar1'] = [765, 385]
b = btn('SEMEQ', CO)
item('corp-semeq', b)
tap('corp-semeq', b, 1.3)
SI = SM.get_screen('site')
shot('site')
b = btn('M-PED MOBILE', SI)
item('site-list', b, btn('PLANTA DEMO', SI)); item('site-row', b)
tap('site-row', b, 0.05)
seq('site-load', 5, until=lambda: not Window.children[0].__class__.__name__ == 'Popup' and not SM.transition.is_active, every=0.1)
pump(1.4)

# ------------------------------------------------------------------------------------- menu
ME = SM.get_screen('menu')
shot('menu-0')
chrome(ME, 'menu')
def boxed(scr, label):
    """an icon with its caption"""
    l = [w for w in walk(scr) if getattr(w, 'text', None) == label and type(w).__name__ == 'Label'][0]
    return l.parent
item('menu-graph', ME.graph); item('menu-bar', ME.chart_bar_box); item('menu-line', ME.chart_line_box)
item('menu-upd', boxed(ME, 'Update')); item('menu-mea', boxed(ME, 'Measure')); item('menu-send', boxed(ME, 'Send'))
tap('menu-upd', boxed(ME, 'Update'), 0.05, at=(0.5, 0.6))
seq('menu-update', 30, until=lambda: ME.graph.children and getattr(ME, 'qtds', [0])[0] > 0 and not isinstance(top(), Popup), every=0.15)
pump(1.2)
shot('menu')
print('counts', ME.qtds)

tap('menu-line', ME.chart_line_box, 0.05, at=(0.5, 0.6))
seq('line-load', 6, until=lambda: not isinstance(top(), Popup), every=0.1)
pump(1.0)
shot('line')
item('line-graph', ME.graph); item('line-month', ME.lbl_month); item('line-nav', ME.nav)
item('line-prev', ME.nav.children[2]); item('line-next', ME.nav.children[0])
item('line-upd', boxed(ME, 'Update')); item('line-mea', boxed(ME, 'Measure')); item('line-send', boxed(ME, 'Send'))
tap('line-month', ME.lbl_month)
shot('months')
mb = [w for w in walk(top()) if isinstance(w, Button)]
mb.sort(key=lambda w: -w.y)
print('months', [w.text for w in mb])
item('months', *mb); item('months-pick', mb[1])
tap('months-pick', mb[1], 0.02)
shot('line-wait')
pump(1.0)
shot('line-2')
tap('menu-bar', ME.chart_bar_box, 1.8, at=(0.5, 0.6))

# ------------------------------------------------------------------------------------- collecting
MS = SM.get_screen('meas')
tap('menu-mea', boxed(ME, 'Measure'), 0.05, at=(0.5, 0.6))
seq('meas-load', 8, until=lambda: SM.current == 'meas' and len(list(MS.tv.iterate_all_nodes())) > 3 and not isinstance(top(), Popup), every=0.1)
pump(1.0)
shot('tree')
chrome(MS, 'meas')
st = MS.roottree
def tree_area(): r = rect(st); return (r[0], r[1], r[2] - 50, 480 - r[1])
item('tree', tree_area()); item('tree-bar', (rect(st)[0] + rect(st)[2] - 50, rect(st)[1], 50, 480 - rect(st)[1]))
item('meas-filter', MS.aux1_box); item('meas-just', MS.aux2_box); item('meas-mea', MS.act)
def nodes(): return [n for n in MS.tv.iterate_open_nodes() if n is not MS.tv.root]
import re
def clean(t): return re.sub(r'\[size=0\].*?\[/size\]', '', t)
def node(path):
    cur = list(MS.tv.root.nodes); n = None
    for name in path:
        n = next(x for x in cur if re.search(r'(\[/sup\]) ' + re.escape(name) + r'(\[|\n|$)', x.text))
        cur = n.nodes
    return n
def nrect(n):
    x, y = MS.tv.to_window(n.x, n.y); a = rect(st)
    y0 = max(a[1], 486 - y - n.height); y1 = min(480, 486 - y)
    return [a[0], y0, a[2] - 50, y1 - y0]
def nmid(n): r = nrect(n); return (r[0] + 230, r[1] + r[3] / 2)

tap('meas-filter', MS.aux1_box, at=(0.5, 0.6))
shot('filter')
FP = top()
from kivy.uix.checkbox import CheckBox
item('filter', (250, 76, 300, 370))
item('filter-ok', btn('Confirm', FP))
tap('filter-pend', MS.pending, 0.25)
shot('filter-1')
tap('filter-ok', btn('Confirm', FP), 0.05)
seq('filter-load', 6, until=lambda: not MS.loading_running and not isinstance(top(), Popup) and len(nodes()) > 0, every=0.1)
pump(0.8)
shot('tree-pend')
tap('meas-filter2', MS.aux1_box, at=(0.5, 0.6))
shot('filter-2')
tap('filter-ok2', btn('Confirm', top()), 0.05)
seq('filter-load2', 6, until=lambda: not MS.loading_running and not isinstance(top(), Popup) and len(nodes()) > 0, every=0.1)
pump(0.8)
shot('tree-all')

A1 = ['ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'MOTOR']
def openp(pre, path, frm=0):
    for i in range(frm, len(path)):
        n = node(path[:i + 1])
        item(f'{pre}{i + 1}', nrect(n))
        tap(f'{pre}{i + 1}', nmid(n), 0.5)
        shot(f'{pre}{i + 1}')
openp('open', A1)
def scroll_to(name, n, k=8):
    """the tree dragged until the node is well inside"""
    r = nrect(n); a = tree_area()
    room = MS.tv.height - st.height
    y = 486 - MS.tv.to_window(n.x, n.y)[1]
    d = (y - (a[1] + a[3] * 0.62)) / room if room > 0 else 0
    s0 = st.scroll_y; s1 = min(1, max(0, s0 - d))
    for i in range(1, k + 1):
        u = i / k; st.scroll_y = s0 + (s1 - s0) * (1 - (1 - u) ** 2)
        pump(0.05); shot(f'{name}{i}')
P1 = A1 + ['M1OC-H']
scroll_to('sc-a', node(P1))
pa = node(A1 + ['M1OC-A'])
item('pt-a', nrect(pa)); item('pts', nrect(node(A1 + ['M1OC-V'])), nrect(node(A1 + ['M1OC-H'])), nrect(pa))
tap('pt-a', nmid(pa), 0.4)
shot('pt-a')
tap('meas-mea', MS.act, at=(0.5, 0.6))
shot('conn')
CP = MS.device_popup
item('conn', (180, 101, 440, 320))
wr = dict(MS._dev_wraps)
item('conn-cable', wr['cable']); item('conn-bt', wr['btooth']); item('conn-3d', wr['btooth3d'])
tap('conn-3d', wr['btooth3d'], 0.25, at=(0.5, 0.6))
shot('conn-3d')
item('conn-id', MS.sensor_row); item('conn-idb', MS.sensor_btn)
tap('conn-idb', MS.sensor_btn)
numpad('sid', SENSOR)
shot('conn-id')
item('conn-go', btn('Start', CP))
tap('conn-go', btn('Start', CP), 0.7)
shot('dir')
DP = MS.dir
db = [w for w in walk(DP) if isinstance(w, Button) and 'sensor_' in str(w.background_normal)]
db.sort(key=lambda w: w.to_window(w.x, w.y)[0])
print('dirs', [w.background_normal for w in db])
item('dir', (185, 61, 430, 400)); item('dir-1', db[0])
ds = [w for w in walk(DP) if type(w).__name__ == 'SMQScroll'][0]
r = rect(ds); item('dir-bar', (r[0], r[1] + r[3] - 50, r[2], 50))
M['taps']['dir-bar0'] = [r[0] + 70, r[1] + r[3] - 25]; M['taps']['dir-bar1'] = [r[0] + r[2] - 90, r[1] + r[3] - 25]
for i in range(1, 15): ds.scroll_x = i / 14; pump(0.06); shot(f'dir-s{i}')
ds.scroll_x = 0; pump(0.1)
tap('dir-1', db[0], 0.15)
seq('meas-bt', 25, until=lambda: not MS.running and not isinstance(top(), Popup), every=0.15)
pump(0.8)
shot('done-a')

# cable: one point of the next asset, which stays incomplete
A2 = ['ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'BOMBA']
nb = node(A2)
scroll_to('sc-b', nb)
item('nb', nrect(nb)); tap('nb', nmid(nb), 0.5); shot('nb')
scroll_to('sc-c', node(A2 + ['B1OC-H']))
pv = node(A2 + ['B1OC-V'])
item('pt-b', nrect(pv)); tap('pt-b', nmid(pv), 0.4); shot('pt-b')
tap('meas-mea2', MS.act, at=(0.5, 0.6))
shot('conn-b')
tap('conn-cable', wr['cable'] if False else dict(MS._dev_wraps)['cable'], 0.25, at=(0.5, 0.6))
shot('conn-cable')
tap('conn-go2', btn('Start', MS.device_popup), 0.3)
seq('meas-cable', 25, until=lambda: not MS.running and not isinstance(top(), Popup), every=0.25)
pump(0.8)
shot('done-b')
item('nb2', nrect(node(A2)))

# ------------------------------------------------------------------------------------- justification
NO = SM.get_screen('note')
A3 = ['ÁREA A', 'SETOR A1', 'MÁQUINA 02']
n3 = node(A3)
scroll_to('sc-d', n3)
item('nj', nrect(n3)); tap('nj', nmid(n3), 0.4); shot('nj')
tap('meas-just', MS.aux2_box, 1.2, at=(0.5, 0.6))
shot('just')
item('just-list', *[b for b in NO.just_buttons[:5]]); item('just-act', NO.action_btn.parent); item('just-save', boxed(NO, 'Save'))
jb = NO.just_buttons[1]
item('just-row', jb); tap('just-row', jb, 0.3)
shot('just-1')
tap('just-save', boxed(NO, 'Save'), 0.05, at=(0.5, 0.6))
seq('just-load', 8, until=lambda: SM.current == 'meas' and not MS.loading_running and not isinstance(top(), Popup) and len(nodes()) > 3, every=0.1)
pump(0.8)
shot('done-j')
item('nj2', nrect(node(A3)))

A4 = ['ÁREA A', 'SETOR A1', 'MÁQUINA 03']
n4 = node(A4)
scroll_to('sc-e', n4)
item('nt', nrect(n4)); tap('nt', nmid(n4), 0.4); shot('nt')
tap('meas-just2', MS.aux2_box, 1.2, at=(0.5, 0.6))
shot('just-b')
tap('just-act', NO.action_btn, 0.3)
shot('note')
item('note-field', NO.note)
tap('note-field', NO.note); NO.note._cursor_blink = False
shot('note-kb')
typed('note-t', NO.note, 'parada programada')
tap('note-out', (640, 250))
shot('note-full')
tap('note-save', boxed(NO, 'Save'), 0.05, at=(0.5, 0.6))
seq('note-load', 8, until=lambda: SM.current == 'meas' and not MS.loading_running and not isinstance(top(), Popup) and len(nodes()) > 3, every=0.1)
pump(0.8)
shot('done-n')
item('nt2', nrect(node(A4)))

# ------------------------------------------------------------------------------------- sending
tap('meas-back', M['items']['meas-back'][:1] and (M['items']['meas-back'][0] + 30, M['items']['meas-back'][1] + 20), 0.05)
seq('back-load', 6, until=lambda: SM.current == 'menu' and not isinstance(top(), Popup) and not SM.transition.is_active, every=0.1)
pump(1.0)
shot('menu-s')
tap('menu-send', boxed(ME, 'Send'), 1.4, at=(0.5, 0.6))
SE = SM.get_screen('send')
shot('send')
chrome(SE, 'send')
item('send-graph', SE.graph); item('send-undo', boxed(SE, 'Undo')); item('send-del', boxed(SE, 'Delete')); item('send-go', boxed(SE, 'Send'))
tap('send-go', boxed(SE, 'Send'), 0.15, at=(0.5, 0.6))
seq('sending', 30, until=lambda: not SE.running and not isinstance(top(), Popup), every=0.15)
pump(0.8)
shot('sent')
tap('send-del', boxed(SE, 'Delete'), at=(0.5, 0.6))
shot('del')
item('del', (200, 111, 400, 300)); item('del-ok', btn('OK', SE.delete_popup))
tap('del-ok', btn('OK', SE.delete_popup), 0.9)
shot('deleted')
done()
