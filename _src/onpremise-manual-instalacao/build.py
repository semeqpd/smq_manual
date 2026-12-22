#!/usr/bin/env python3
"""Builds the installation manual in two editions, each one self-contained file
(fonts, three.js and the app inlined) that opens offline with a double click:

  ../../onpremise_instalacao/onpremise-manual-instalacao.html          full edition: the Factory
      operator builds the images and keys (all Factory tabs)
  ../../onpremise_instalacao/onpremise-manual-instalacao-tecnique.html technician edition: images
      and keys already built; the Factory shows only Dashboard, Appliances, Help

The edition is fixed at build time (const EDITION); the page has no chooser.
Pass --tecnico or --full to build only one of them.

The animation plays beside the manual panel; the
whiptail dialogs follow each other without the shell flashing in between
(--stutter keeps the flash of the original recording).

The sources are plain scripts concatenated in order into a single module that
runs after three.js is imported from an inlined Blob URL.
"""
import base64
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from three_inline import three_expr
OUT = HERE.parent.parent / "onpremise_instalacao"
TARGETS = {"full": OUT / "onpremise-manual-instalacao.html", "tecnico": OUT / "onpremise-manual-instalacao-tecnique.html"}
SOURCES = ["os.js", "term.js", "scene.js", "director.js", "prep-ui.js", "win-ui.js", "prep-steps.js", "factory-steps.js", "steps.js", "webconsole.js", "console-ui.js", "factory-ui.js", "console-steps.js", "guide-content.js", "guide.js", "main.js"]


def b64(name):
    return base64.b64encode((HERE / name).read_bytes()).decode()


def build(edition, no_stutter):
    target = TARGETS[edition]
    fonts = '@font-face{font-family:"JBM";font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}' % b64("assets/jbm-sub.woff2")
    fonts += "".join(
        '@font-face{font-family:"Barlow Semi Condensed";font-weight:%d;font-display:block;'
        'src:url(data:font/woff2;base64,%s) format("woff2")}' % (w, b64(f"assets/barlow-semi-condensed-latin-{w}-normal.woff2"))
        for w in (500, 600, 700)
    )
    fonts += '@font-face{font-family:"Inter";font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}' % b64("assets/inter-latin.woff2")
    js = f"const NO_STUTTER = {str(no_stutter).lower()};\n"
    js += f"const EDITION = '{edition}';\n"
    js += f'const PORTAL_BG = "data:image/jpeg;base64,{b64("assets/portal-login.jpg")}";\n'
    js += f'const PORTAL_LOGO = "data:image/png;base64,{b64("assets/portal-logo.png")}";\n'
    js += f'const SEMEQ_LOGO = "data:image/png;base64,{b64("assets/semeq-logo.png")}";\n'
    js += f'const PORTAL_HOME = "data:image/png;base64,{b64("assets/portal-home.png")}";\n'
    js += f'const PORTAL_FOOT = "data:image/png;base64,{b64("assets/portal-foot.png")}";\n'
    js += "\n".join(f"// ---- {s}\n" + (HERE / s).read_text(encoding="utf8") for s in SOURCES)
    js = js.replace("</script", "<\\/script")
    html = (HERE / "template.html").read_text(encoding="utf8")
    for key, value in (("/*FONTS*/", fonts), ("/*THREE*/", three_expr(HERE / "vendor/three.module.min.js")), ("/*JS*/", js)):
        assert html.count(key) == 1, key
        html = html.replace(key, value)
    target.write_text(html, encoding="utf8")
    print(f"{target} ({target.stat().st_size / 1e6:.2f} MB)")


def main():
    args = sys.argv[1:]
    no_stutter = "--stutter" not in args
    editions = [e for e in ("full", "tecnico") if f"--{e}" in args] or ["full", "tecnico"]
    for edition in editions:
        build(edition, no_stutter)


if __name__ == "__main__":
    sys.exit(main())
