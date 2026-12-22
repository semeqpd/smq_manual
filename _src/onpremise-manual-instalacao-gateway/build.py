#!/usr/bin/env python3
"""Builds ../../onpremise_instalacao/onpremise-manual-instalacao-gateway.html: the installation of a
gateway that already runs the current build (portal file, the gateway's Wi-Fi,
upload on its page; no update, no terminal). One self-contained file (fonts,
pictures, three.js and the app inlined) that opens offline with a double click.
Made from ../onpremise-manual-atualizacao-gateway; same engine and controls.

The sources are plain scripts concatenated in order into a single module that
runs after three.js is imported from an inlined Blob URL.

assets/: the gw-* pictures, Roboto and Material Icons come from the web
interface inside omega2_v1.0_b231_onpremise.tar; portal-provisionamento.webp is
the Provisionamento page of the Portal OnPremise manual (portal_shot.py);
gw-cad.json (without the board) and gw-label-logo.png come from new_site_semeq;
portal-login.jpg and portal-logo.png (the portal sign-in) from
../onpremise-manual-instalacao.
"""
import base64
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from three_inline import three_expr
TARGET = HERE.parent.parent / "onpremise_instalacao" / "onpremise-manual-instalacao-gateway.html"
SOURCES = ["os.js", "data.js", "term.js", "gateway3d.js", "scene.js", "director.js", "ui-core.js", "screens.js", "steps.js", "guide.js", "main.js"]
FONTS = [
    ("JBM", 400, "jbm-sub.woff2"),
    *(("Barlow Semi Condensed", w, f"barlow-semi-condensed-latin-{w}-normal.woff2") for w in (500, 600, 700)),
    *(("Roboto", w, f"roboto-{w}.woff") for w in (400, 500, 700)),
    ("Material Icons", 400, "material-icons.woff2"),
    ("IBM Plex Sans", 400, "ibm-plex-sans-400.woff2"),
]
IMAGES = {
    "portal": "portal-provisionamento.webp", "fundo": "gw-fundo.jpg", "logo": "gw-logo.png", "labelLogo": "gw-label-logo.png", "favicon": "gw-favicon.png",
    "portalBg": "portal-login.jpg", "portalLogo": "portal-logo.png",
    "flagPt": "flag-pt.png", "flagEn": "flag-en.png", "flagEs": "flag-es.png",
}
MIME = {"webp": "image/webp", "jpg": "image/jpeg", "png": "image/png"}


def b64(name):
    return base64.b64encode((HERE / name).read_bytes()).decode()


def main():
    fonts = "".join(
        '@font-face{font-family:"%s";font-weight:%d;font-display:block;src:url(data:font/%s;base64,%s) format("%s")}'
        % (family, weight, name.rsplit(".", 1)[1], b64(f"assets/{name}"), name.rsplit(".", 1)[1])
        for family, weight, name in FONTS
    )
    images = {k: f"data:{MIME[n.rsplit('.', 1)[1]]};base64,{b64('assets/' + n)}" for k, n in IMAGES.items()}
    js = f"const ASSET_IMGS = {json.dumps(images)};\n"
    js += f"const GW_CAD = {(HERE / 'assets/gw-cad.json').read_text()};\n"
    js += "\n".join(f"// ---- {s}\n" + (HERE / s).read_text(encoding="utf8") for s in SOURCES)
    js = js.replace("</script", "<\\/script")
    html = (HERE / "template.html").read_text(encoding="utf8")
    for key, value in (("/*FONTS*/", fonts), ("/*THREE*/", three_expr(HERE / "vendor/three.module.min.js")), ("/*JS*/", js)):
        assert html.count(key) == 1, key
        html = html.replace(key, value)
    TARGET.write_text(html, encoding="utf8")
    print(f"{TARGET} ({TARGET.stat().st_size / 1e6:.2f} MB)")


if __name__ == "__main__":
    sys.exit(main())
