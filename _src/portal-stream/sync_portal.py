#!/usr/bin/env python3
"""Copies from the portal_stream repository (branch main) what the Portal
Stream manuals need to draw the portal exactly as it is: its CSS, the fonts and
pictures the CSS uses, the feather icons, the portal logo and the pt-BR
translations. The copy goes to portal/ next to this script, with the commit
in portal/COMMIT; build.py only reads portal/, so a build never depends on the
branch the repository happens to be on.

  python3 sync_portal.py                       # repo at ../../../portal_stream
  PORTAL_STREAM_REPO=/path python3 sync_portal.py
  python3 sync_portal.py --any-branch          # do not require main

Run it after a `git pull` of portal_stream, then rebuild (python3 build.py)
and check the screens against the portal.
"""
import os
import pathlib
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = pathlib.Path(os.environ.get("PORTAL_STREAM_REPO", HERE.parents[3] / "portal_stream")).resolve()
STATIC = "portal_stream/common/static"
OUT = HERE / "portal"

# served path under static/ -> copied as is
FILES = [
    "libs/fontawesome/css/all.min.css",
    "libs/fontawesome/webfonts/fa-solid-900.woff2",
    "libs/fontawesome/webfonts/fa-regular-400.woff2",
    "libs/bootstrap/css/bootstrap.min.css",
    "css/dashforge.css",
    "css/skin.dark.css",
    "libs/select2/css/select2.min.css",
    "css/global.css",
    "css/common.css",
    "libs/intl-tel-input/css/intlTelInput.min.css",
    "libs/intl-tel-input/img/flags.png",
    "libs/intl-tel-input/img/flags@2x.png",
    "libs/intl-tel-input/img/globe.png",
    "libs/intl-tel-input/img/globe@2x.png",
    "libs/feather-icons/icons.json",
    # pages of Devices, PdM Plan and Analyze
    "css/monitoring.css",
    "css/implantation.css",
    "css/analyze.css",
    "css/keyboard.css",
    "css/report.css",
    "css/management.css",
    "fonts/smq-font/smq-font.otf",
    "libs/datatables/datatables.min.css",
    "libs/fancytree/skin-win8/ui.fancytree.min.css",
    "libs/fancytree/skin-win8/icons.gif",
    "libs/fancytree/skin-win8/vline.gif",
    "libs/fancytree/skin-win8/loading.gif",
    "libs/jquery-contextMenu/jquery.contextMenu.min.css",
    "img/logo-semeq-branco.png",
    "img/favicon.ico",
    "img/logo-dark.png",
    "img/barcode.png",
]
# the latin-1 cut of IBM Plex Sans (all the text of the portal in pt and en),
# in the weights the portal uses
FONT_GLOB = "fonts/ibm-plex-sans/split/woff2/IBMPlexSans-{Light,Regular,Medium,SemiBold,Bold}-Latin1.woff2"
LOCALE = [f"locale/{lang}/LC_MESSAGES/{f}.po" for lang in ("pt_BR", "en_US") for f in ("django", "djangojs")]


def git(*args):
    return subprocess.run(["git", "-C", str(REPO), *args], check=True, capture_output=True, text=True).stdout.strip()


def main():
    if not (REPO / STATIC).is_dir():
        sys.exit(f"portal_stream not found at {REPO} (set PORTAL_STREAM_REPO)")
    branch = git("rev-parse", "--abbrev-ref", "HEAD")
    if branch != "main" and "--any-branch" not in sys.argv:
        sys.exit(f"portal_stream is on '{branch}', not main: check out main (or pass --any-branch)")
    if OUT.exists():
        shutil.rmtree(OUT)
    static = REPO / STATIC
    head, rest = FONT_GLOB.split("{"); alts, tail = rest.split("}")
    fonts = [f"{head}{w}{tail}" for w in alts.split(",")]
    names = FILES + fonts
    for name in names:
        dst = OUT / "static" / name
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(static / name, dst)
    for name in LOCALE:
        dst = OUT / name
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(REPO / name, dst)
    commit = git("log", "-1", "--format=%H %ci %s")
    (OUT / "COMMIT").write_text(f"{branch} {commit}\n")
    print(f"portal/ <- {REPO} ({branch} {commit[:9]}), {len(names) + len(LOCALE)} files")


if __name__ == "__main__":
    main()
