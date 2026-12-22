#!/usr/bin/env python3
"""Copies from the OnPremise portal (repository onpremise, folder portal/, branch
onpremise) what its manuals need: CSS, fonts, icons, pictures and the translations.
The copy goes to portal/ next to this script. The work is done by
../portal-stream/sync_portal.py; here only the repository, the branch, the
output and a few more files change. The cloud copy (../portal-stream/portal) is
not touched.

  python3 sync_portal.py                       # ../../../onpremise/portal
  PORTAL_ONPREMISE_REPO=/path python3 sync_portal.py
"""
import importlib.util
import os
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("sync_cloud", HERE.parent / "portal-stream" / "sync_portal.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)

sync.REPO = pathlib.Path(os.environ.get("PORTAL_ONPREMISE_REPO", HERE.parents[2] / "onpremise" / "portal")).resolve()
sync.OUT = HERE / "portal"
sync.FILES = [*sync.FILES, "css/administration.css", *(f"img/device-links/{n}.png" for n in ("topo", "lateral", "axial1", "axial2", "vert1", "vert2", "vert3"))]

if __name__ == "__main__":
    branch = subprocess.run(["git", "-C", str(sync.REPO), "rev-parse", "--abbrev-ref", "HEAD"], check=True, capture_output=True, text=True).stdout.strip()
    if branch != "onpremise" and "--any-branch" not in sys.argv:
        sys.exit(f"the portal is on '{branch}', not onpremise (or pass --any-branch)")
    sys.argv.append("--any-branch")
    sync.main()
