"""three.js as an expression to inline in a script: its ES module body in a function
that returns the exports. No Blob URL and no import(), so the manuals also open on
sites whose Content Security Policy only allows inline scripts (script-src 'unsafe-inline')."""
import re


def three_expr(path):
    src = path.read_text(encoding="utf8")
    m = re.search(r"\bexport\s*\{([^{}]*)\};?\s*$", src)
    assert m and not re.search(r"\bimport\s*[{*(]|\bimport\s[^;]*\sfrom\b|</script|<!--", src), path
    names = []
    for item in m.group(1).split(","):
        local, _, name = item.strip().partition(" as ")
        names.append(f"{name or local}:{local}")
    return "(() => {\n" + src[:m.start()] + "\nreturn {" + ",".join(names) + "};\n})()"
