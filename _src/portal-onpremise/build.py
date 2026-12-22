#!/usr/bin/env python3
"""Builds the manuals of the OnPremise portal: one self-contained HTML each, in
../../portal_onpremise/ (python3 build.py [manual ...]; default: all of them).

The engine is the one of the Portal Stream manuals (../portal-stream/engine):
a file of the same name in engine/ here takes its place (portal.js: the header,
the menus and the side menus of the OnPremise portal). The CSS, icons and texts
come from portal/ (sync_portal.py), copied from the OnPremise portal.
"""
import importlib.util
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
CLOUD = HERE.parent / "portal-stream"
spec = importlib.util.spec_from_file_location("build_cloud", CLOUD / "build.py")
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)
b.PORTAL = HERE / "portal"
b.STATIC = b.PORTAL / "static"
OUT_DIR = HERE.parents[1] / "portal_onpremise"

MANUALS = ["admin", "gerenciamento", "plano-de-pdm", "dispositivos", "analise", "planejamento", "resultados", "analytics", "configuracoes", "opc", "mte"]


# the icons that portal.js draws by a variable name
NAV_ICONS = "".join(f"\nfi('{n}')" for n in ("user", "briefcase", "link-2", "monitor", "activity", "file-text", "pie-chart", "bar-chart"))
# "Plant": the portal says "Fábrica"; every manual says "Planta" (AGENTS.md)
PLANTA = {"Plant": "Planta", "Select a plant": "Selecione uma planta",
          "Plant the gateway belongs to. Its identifier is what goes into the file.": "Planta à qual o gateway pertence. O identificador dela será gravado no arquivo."}


def engine(name):
    own = HERE / "engine" / name
    return own if own.is_file() else CLOUD / "engine" / name


def build(name):
    mdir = HERE / "manual" / name
    meta = json.loads((mdir / "manual.json").read_text(encoding="utf8"))
    css = b.portal_css(meta.get("css", []))
    # "shared": files of manual/ loaded after data.js (a page two manuals open)
    files = [*(engine(s) for s in b.ENGINE[:-1]), mdir / "data.js", *(HERE / "manual" / f for f in meta.get("shared", [])),
             mdir / "screens.js", mdir / "steps.js", engine(b.ENGINE[-1])]
    src = "\n".join(f"// ---- {f.name}\n" + f.read_text(encoding="utf8") for f in files)
    po, missing = b.translations(b.strip_js_comments(src))
    po["T"].update({k: v for k, v in PLANTA.items() if k in po["T"]})
    if missing:
        print(f"  {name}: no pt-BR translation in the portal for {', '.join(missing)} (the portal shows the English text)")
    img = {"logo": b.data_uri(b.STATIC / "img/logo-semeq-branco.png"), "favicon": b.data_uri(b.STATIC / "img/favicon.ico"),
           "logoDark": b.data_uri(b.STATIC / "img/logo-dark.png"), "barcode": b.data_uri(b.STATIC / "img/barcode.png"),
           **{k: b.data_uri(mdir / v) for k, v in meta.get("images", {}).items()}}
    head = (f"const MANUAL = {json.dumps(meta, ensure_ascii=False)};\nconst PO = {json.dumps(po, ensure_ascii=False)};\n"
            f"const FEATHER = {json.dumps(b.feather(src + NAV_ICONS))};\nconst IMG = {json.dumps(img)};\nconst PORTAL_ASSETS = {json.dumps(css[1])};\n")
    js = (head + b.strip_js_comments(src)).replace("</script", "<\\/script")
    fonts = "".join('@font-face{font-family:"%s";font-weight:%d;font-display:block;src:url(%s) format("woff2")}' % (fam, w, b.data_uri(CLOUD / "assets" / f)) for fam, w, f in b.FONTS)
    html = engine("template.html").read_text(encoding="utf8")
    for key, value in (("/*FONTS*/", fonts), ("/*PORTAL_CSS*/", css[0].replace("</script", "<\\/script")), ("/*JS*/", js), ("{{TITLE}}", meta["title"]["pt"])):
        assert html.count(key) == 1, key
        html = html.replace(key, value)
    OUT_DIR.mkdir(exist_ok=True)
    target = OUT_DIR / f"{meta['file']}.html"
    target.write_text(html, encoding="utf8")
    print(f"{target} ({target.stat().st_size / 1e6:.2f} MB)")


if __name__ == "__main__":
    names = sys.argv[1:] or [m for m in MANUALS if (HERE / "manual" / m).is_dir()]
    for n in names:
        if n not in MANUALS:
            sys.exit(f"unknown manual {n!r} (one of {MANUALS})")
        build(n)
