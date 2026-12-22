#!/usr/bin/env python3
"""Builds the Portal Stream manuals: one self-contained HTML each, in
../../portal_stream/ or ../../portal_colector/ (python3 build.py [manual ...]; default: all of MANUALS).

The portal inside each manual is drawn with the portal's own CSS, fonts,
icons and pt-BR translations, copied from portal_stream (main) into portal/ by
sync_portal.py. The screens are the Django templates of that commit written as
JS functions (manual/<name>/screens.js); every portal text goes through T()
(django.po) or TJ() (djangojs.po), so both languages use the portal's own words.

The CSS goes into the page as it is, with three changes:
  - url() of a file copied in portal/ becomes a data URI; @font-face rules
    whose files were not copied (other cuts of the fonts) are dropped;
  - every :hover / :focus selector also matches .sim-hover / .sim-focus, so
    the simulation shows hover and focus with the portal's own styles;
  - nothing else.
"""
import base64
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from three_inline import three_expr
PORTAL = HERE / "portal"
STATIC = PORTAL / "static"
OUT_DIR = HERE.parents[1]   # each manual goes to the folder "dir" of its manual.json (default: portal_stream)

MANUALS = ["configuracoes", "opc", "dispositivos", "analise", "gerenciamento", "planejamento", "mte", "coletor-722", "datacollect"]

# the order of base.html (dashforge, its dark skin, then the page's own)
PORTAL_CSS = [
    "libs/fontawesome/css/all.min.css",
    "libs/bootstrap/css/bootstrap.min.css",
    "css/dashforge.css",
    "css/skin.dark.css",
    "libs/select2/css/select2.min.css",
    "css/global.css",
    "css/common.css",
    "libs/intl-tel-input/css/intlTelInput.min.css",
]
ENGINE = ["core.js", "director.js", "portal.js", "plot.js", "analyze.js", "screen.js", "actions.js", "main.js"]
MANUAL_FILES = ["data.js", "screens.js", "steps.js"]
FONTS = [
    ("JBM", 400, "jbm-sub.woff2"),
    *(("Barlow Semi Condensed", w, f"barlow-semi-condensed-latin-{w}-normal.woff2") for w in (500, 600, 700)),
]
MIME = {"woff2": "font/woff2", "woff": "font/woff", "png": "image/png", "jpg": "image/jpeg", "svg": "image/svg+xml", "ico": "image/x-icon", "gif": "image/gif", "otf": "font/otf"}


def data_uri(path):
    return f"data:{MIME[path.suffix[1:]]};base64,{base64.b64encode(path.read_bytes()).decode()}"


# --- CSS -------------------------------------------------------------------------------

def strip_comments(css):
    out, i = [], 0
    while True:
        j = css.find("/*", i)
        if j < 0:
            out.append(css[i:])
            return "".join(out)
        out.append(css[i:j])
        k = css.find("*/", j + 2)
        i = len(css) if k < 0 else k + 2


def matching(css, i):
    """index of the } closing the { at i (strings skipped)"""
    depth, q = 0, None
    while i < len(css):
        c = css[i]
        if q:
            if c == "\\":
                i += 1
            elif c == q:
                q = None
        elif c in "\"'":
            q = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    raise ValueError("unbalanced css")


def split_top(sel):
    parts, depth, cur = [], 0, ""
    for c in sel:
        if c in "([":
            depth += 1
        elif c in ")]":
            depth -= 1
        if c == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += c
    parts.append(cur)
    return [p.strip() for p in parts if p.strip()]


HOVER = re.compile(r":hover(?![-\w])")
FOCUS = re.compile(r":focus(?![-\w])")


def sim_selectors(prelude):
    sels = split_top(prelude)
    extra = []
    for s in sels:
        if HOVER.search(s) or FOCUS.search(s):
            extra.append(FOCUS.sub(".sim-focus", HOVER.sub(".sim-hover", s)))
    return ",".join(sels + extra)


def resolve_urls(block, base, keep_missing):
    """url(...) -> data URI for files copied in portal/; None if a needed file is missing"""
    missing = []

    def repl(m):
        raw = m.group(1).strip().strip("'\"")
        if raw.startswith("data:") or raw.startswith("#"):
            return m.group(0)
        path = (base / raw.split("?")[0].split("#")[0]).resolve()
        if path.is_file():
            return f'url("{data_uri(path)}")'
        missing.append(raw)
        return 'url("data:,")'

    out = re.sub(r"url\(([^)]*)\)", repl, block)
    return out if (keep_missing or not missing) else None


def font_face(body, base):
    # keep a face only when one of its files was copied: drop the others' url()
    srcs = re.search(r"src\s*:([^;]*);?", body)
    if not srcs:
        return None
    urls = re.findall(r"url\(([^)]*)\)", srcs.group(1))
    have = [u for u in urls if u.strip("'\" ").startswith("data:") or (base / u.strip("'\" ").split("?")[0].split("#")[0]).resolve().is_file()]
    if not have:
        return None
    parts = [p.strip() for p in split_top(srcs.group(1))]
    parts = [p for p in parts if "url(" not in p or any(h in p for h in have)]
    body = body[:srcs.start()] + "src:" + ",".join(parts) + ";" + body[srcs.end():]
    return resolve_urls(body, base, True)


def process(css, base):
    out, i = [], 0
    while True:
        j = css.find("{", i)
        if j < 0:
            tail = css[i:].strip()
            if tail:
                out.append(tail)
            return "".join(out)
        prelude = css[i:j].strip()
        k = matching(css, j)
        inner = css[j + 1:k]
        # statements without a block (@import, @charset) end with ;
        while ";" in prelude and prelude.lstrip().startswith("@") and not prelude.lstrip().startswith(("@media", "@supports", "@font-face", "@keyframes", "@-webkit-keyframes", "@page", "@document")):
            stmt, prelude = prelude.split(";", 1)
            prelude = prelude.strip()
        low = prelude.lower()
        # the simulated screen is a desktop with a mouse, also in headless Chrome
        # (where hover:hover would not match): its rules always apply
        if low.replace(" ", "") in ("@media(hover:hover)", "@media(hover:hover)and(pointer:fine)"):
            out.append(process(inner, base))
        elif low.replace(" ", "") in ("@media(hover:none)", "@media(hover:none)and(pointer:coarse)"):
            pass
        elif low.startswith(("@media", "@supports", "@document")):
            out.append(f"{prelude}{{{process(inner, base)}}}")
        elif low.startswith("@font-face"):
            ff = font_face(inner, base)
            if ff is not None:
                out.append(f"@font-face{{{ff}}}")
        elif low.startswith("@"):
            out.append(f"{prelude}{{{inner}}}")
        else:
            body = resolve_urls(inner, base, True)
            out.append(f"{sim_selectors(prelude)}{{{body}}}")
        i = k + 1


def tokens(css):
    """the data URIs of the CSS apart, one copy of each: the CSS refers to them as __ASSET<n>__"""
    assets = {}

    def token(m):
        return f"__ASSET{assets.setdefault(m.group(0), len(assets))}__"

    css = re.sub(r"data:[a-z/0-9+.-]+;base64,[A-Za-z0-9+/=]{200,}", token, css)
    return css, [u for u, _ in sorted(assets.items(), key=lambda kv: kv[1])]


def device_css(mdir, names):
    """the CSS of what a device manual draws (manual.json "css", files of the manual's own folder)"""
    return tokens("\n".join(process(strip_comments((mdir / n).read_text(encoding="utf8")), (mdir / n).parent) for n in names))


def portal_css(extra=()):
    """the CSS (base.html's, then the page's own: manual.json "css"), and its data
    URIs apart (a font used by several faces is kept once): the CSS refers to
    them as __ASSET<n>__"""
    parts = []
    for name in [*PORTAL_CSS, *extra]:
        path = STATIC / name
        parts.append(process(strip_comments(path.read_text(encoding="utf8")), path.parent))
    return tokens("\n".join(parts))


# --- translations ------------------------------------------------------------------------

def read_po(path):
    """msgid -> msgstr of a .po (fuzzy and untranslated entries left out, as gettext does)"""
    entries, cur, field, fuzzy = {}, {}, None, False

    def flush():
        nonlocal cur, fuzzy
        mid, mstr = cur.get("msgid"), cur.get("msgstr")
        if mid and mstr and not fuzzy and "msgctxt" not in cur:
            entries[mid] = mstr
        cur, fuzzy = {}, False

    def unq(s):
        return json.loads(s)

    for line in path.read_text(encoding="utf8").splitlines():
        line = line.strip()
        if not line:
            flush()
            continue
        if line.startswith("#,") and "fuzzy" in line:
            fuzzy = True
            continue
        if line.startswith("#"):
            continue
        m = re.match(r"(msgctxt|msgid_plural|msgid|msgstr(?:\[\d\])?)\s+(\".*\")$", line)
        if m:
            field = m.group(1).replace("[0]", "")
            cur[field] = unq(m.group(2))
        elif line.startswith('"') and field:
            cur[field] = cur.get(field, "") + unq(line)
    flush()
    return entries


TCALL = re.compile(r"\b(TJ?)\(\s*(['\"])((?:\\.|(?!\2).)*)\2\s*\)")


def translations(js):
    # pt: pt_BR; en: en_US where it gives a text (ids such as txt_edit), else the msgid
    po = {"T": read_po(PORTAL / "locale/pt_BR/LC_MESSAGES/django.po"), "TJ": read_po(PORTAL / "locale/pt_BR/LC_MESSAGES/djangojs.po")}
    en = {"T": read_po(PORTAL / "locale/en_US/LC_MESSAGES/django.po"), "TJ": read_po(PORTAL / "locale/en_US/LC_MESSAGES/djangojs.po")}
    used = {"T": {}, "TJ": {}, "EN_T": {}, "EN_TJ": {}}
    # every string literal of the sources that is a msgid (labels in arrays,
    # passed through variables...): only the texts the manual can show go in
    for lit in re.findall(r"'((?:\\.|[^'\\\n])*)'|\"((?:\\.|[^\"\\\n])*)\"", js):
        s = lit[0] or lit[1]
        for fn in ("T", "TJ"):
            if s in po[fn]:
                used[fn][s] = po[fn][s]
            if s in en[fn] and en[fn][s] != s:
                used["EN_" + fn][s] = en[fn][s]
    missing = []
    for fn, _, s in TCALL.findall(js):
        s = json.loads('"' + s.replace('\\\'', "'").replace('"', '\\"') + '"') if "\\" in s else s
        if s in en[fn] and en[fn][s] != s:
            used["EN_" + fn][s] = en[fn][s]
        if s in po[fn]:
            used[fn][s] = po[fn][s]
        else:
            missing.append(f"{fn}({s!r})")
    return used, sorted(set(missing))


# --- icons ----------------------------------------------------------------------------------

def feather(js):
    icons = json.loads((STATIC / "libs/feather-icons/icons.json").read_text())
    names = sorted(set(re.findall(r"\bfi\(\s*['\"]([\w-]+)['\"]", js)))
    unknown = [n for n in names if n not in icons]
    if unknown:
        sys.exit(f"feather icons not in icons.json: {unknown}")
    return {n: icons[n] for n in names}


# --- three.js (manual.json "three": true) --------------------------------------------------

THREE_ADDONS = ["RoomEnvironment.js", "FontLoader.js", "TextGeometry.js"]


def three_head():
    """three.js inlined as THREE (three_inline.py), its addons (their
    "import {...} from 'three'" read from THREE) and the helvetiker font as HELV"""
    d = HERE / "assets" / "three"
    out = [f"const THREE = {three_expr(d / 'three.module.min.js')};"]
    # textures with text are drawn once: the fonts of the page must be ready before
    out.append("await Promise.all([...document.fonts].map(f => f.load().catch(() => null)));")
    for name in THREE_ADDONS:
        src = (d / name).read_text(encoding="utf8")
        src = re.sub(r"import\s*\{([^}]*)\}\s*from\s*'three';", lambda m: "const {" + m.group(1) + "} = THREE;", src)
        exports = re.findall(r"export\s*\{([^}]*)\};", src)
        assert exports, name
        src = re.sub(r"export\s*\{[^}]*\};", "", src)
        names = ",".join(n.strip() for e in exports for n in e.split(",") if n.strip())
        out.append(f"const {{ {names} }} = (() => {{\n{src}\nreturn {{ {names} }};\n}})();")
    out.append("const HELV = " + (d / "helvetiker_bold.typeface.json").read_text(encoding="utf8").strip() + ";")
    return "\n".join(out) + "\n"


# --- build ------------------------------------------------------------------------------------

def strip_js_comments(src):
    """The comments of the sources name files of the portal: they stay out of the manual.
    Drops whole-line // comments, /* */ blocks that start a line and trailing ' // ' comments."""
    src = re.sub(r"(?m)^[ \t]*/\*.*?\*/[ \t]*\n", "", src, flags=re.S)
    src = re.sub(r"(?m)^[ \t]*//.*\n", "", src)
    return re.sub(r"(?m)(?<=[;,{}()\]\w'\"`])[ \t]+// .*$", "", src)


def build(name):
    mdir = HERE / "manual" / name
    meta = json.loads((mdir / "manual.json").read_text(encoding="utf8"))
    # a manual of a device (manual.json "stage": "device") has no portal page: no portal CSS
    css = device_css(mdir, meta.get("css", [])) if meta.get("stage") == "device" else portal_css(meta.get("css", []))
    src = "\n".join(f"// ---- engine/{s}\n" + (HERE / "engine" / s).read_text(encoding="utf8") for s in ENGINE[:-1])
    # manual.json "shared": files of other manuals (manual/<other>/<file>) loaded
    # after data.js, such as a page two manuals open
    files = [mdir / "data.js", *(HERE / "manual" / f for f in meta.get("shared", [])), mdir / "screens.js", mdir / "steps.js"]
    src += "\n" + "\n".join(f"// ---- manual/{f.relative_to(HERE / 'manual')}\n" + f.read_text(encoding="utf8") for f in files)
    src += "\n" + "\n".join(f"// ---- engine/{s}\n" + (HERE / "engine" / s).read_text(encoding="utf8") for s in ENGINE[-1:])
    po, missing = translations(strip_js_comments(src))
    if missing:
        print(f"  warning: no pt-BR translation in the portal for {', '.join(missing)} (the portal shows the English text)")
    head = (
        (three_head() if meta.get("three") else "") +
        f"const MANUAL = {json.dumps(meta, ensure_ascii=False)};\n"
        f"const PO = {json.dumps(po, ensure_ascii=False)};\n"
        f"const FEATHER = {json.dumps(feather(src))};\n"
        f"const IMG = {json.dumps({'logo': data_uri(STATIC / 'img/logo-semeq-branco.png'), 'favicon': data_uri(STATIC / 'img/favicon.ico'), 'logoDark': data_uri(STATIC / 'img/logo-dark.png'), 'barcode': data_uri(STATIC / 'img/barcode.png'), **{k: data_uri(mdir / v) for k, v in meta.get('images', {}).items()}})};\n"
        f"const PORTAL_ASSETS = {json.dumps(css[1])};\n"
    )
    js = (head + strip_js_comments(src)).replace("</script", "<\\/script")
    fonts = "".join(
        '@font-face{font-family:"%s";font-weight:%d;font-display:block;src:url(%s) format("woff2")}' % (fam, w, data_uri(HERE / "assets" / f))
        for fam, w, f in FONTS
    )
    html = (HERE / "engine/template.html").read_text(encoding="utf8")
    for key, value in (("/*FONTS*/", fonts), ("/*PORTAL_CSS*/", css[0].replace("</script", "<\\/script")), ("/*JS*/", js), ("{{TITLE}}", meta["title"]["pt"])):
        assert html.count(key) == 1, key
        html = html.replace(key, value)
    out_dir = OUT_DIR / meta.get("dir", "portal_stream")
    out_dir.mkdir(exist_ok=True)
    target = out_dir / f"{meta['file']}.html"
    target.write_text(html, encoding="utf8")
    print(f"{target} ({target.stat().st_size / 1e6:.2f} MB; portal {(PORTAL / 'COMMIT').read_text().split()[:2]})")


def main():
    names = sys.argv[1:] or MANUALS
    for n in names:
        if n not in MANUALS:
            sys.exit(f"unknown manual {n!r} (one of {MANUALS})")
    for n in names:
        build(n)


if __name__ == "__main__":
    main()
