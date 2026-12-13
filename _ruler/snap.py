#!/usr/bin/env python3
"""The pleko ruler: snap every size in style.css to a short fixed ladder.

Reads /style.css (never changes it) and writes /lab/graphics/regla/style-ruler.css,
plus lab copies of a few live pages that load the snapped stylesheet.
Run from the repo root:  python3 _ruler/snap.py
"""
import re, posixpath, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "lab/graphics/regla"

TEXT = [0.75, 0.875, 1, 1.125, 1.25, 1.75, 2.75]           # rem: 12 14 16 18 20 28 44 px
SPACE = [0.25, 0.5, 0.75, 1, 1.5, 2, 3]                     # rem: 4 8 12 16 24 32 48 px
RADIUS = [0.375, 0.75, 1, 1.5]                              # rem: 6 12 16 24 px
LEADING = [1.1, 1.25, 1.5, 1.6]
TRACKING = [0.05, 0.1]                                      # em, uppercase labels only

stats = collections.defaultdict(lambda: [set(), set()])

def nearest(v, ladder):
    # ties go to the larger step (more air, never tighter)
    return min(ladder, key=lambda s: (abs(s - v), -s))

def fmt(v):
    return ("%g" % v)

def text_step(v):
    if v >= 1.19 and v < 1.6:      # every small heading lands on one step
        return 1.25
    return nearest(v, TEXT)

def snap_len(tok, ladder, prop, minimum=0.0, step=None):
    m = re.fullmatch(r"(\d*\.?\d+)(rem|px)", tok)
    if not m:
        return tok
    v = float(m.group(1)) / (16 if m.group(2) == "px" else 1)
    if v < minimum:
        return tok
    new = step(v) if step else nearest(v, ladder)
    stats[prop][0].add(tok); stats[prop][1].add(fmt(new) + "rem")
    return fmt(new) + "rem"

def snap_value(prop, val):
    imp = ""
    if "!important" in val:
        val, imp = val.replace("!important", "").strip(), " !important"
    if prop == "font-size":
        if val.startswith("clamp("):
            m = re.fullmatch(r"clamp\(([\d.]+)rem,\s*([^,]+),\s*([\d.]+)rem\)", val)
            if m and float(m.group(3)) <= 2.75:      # the hero headline is the one exception
                lo, hi = text_step(float(m.group(1))), text_step(float(m.group(3)))
                stats[prop][0].add(val)
                val = "%srem" % fmt(lo) if lo == hi else "clamp(%srem, %s, %srem)" % (fmt(lo), m.group(2), fmt(hi))
                stats[prop][1].add(val)
        else:
            val = snap_len(val, TEXT, prop, step=text_step)
    elif prop == "line-height":
        if re.fullmatch(r"\d*\.?\d+", val) and float(val) > 1.02:
            stats[prop][0].add(val); val = fmt(nearest(float(val), LEADING)); stats[prop][1].add(val)
    elif prop == "letter-spacing":
        m = re.fullmatch(r"(\d*\.?\d+)em", val)
        if m and float(m.group(1)) > 0:
            stats[prop][0].add(val); val = fmt(nearest(float(m.group(1)), TRACKING)) + "em"; stats[prop][1].add(val)
    elif prop == "border-radius":
        # pills (999px), circles (50%) and hairline rounding (4px or less) stay as they are
        val = " ".join(snap_len(t, RADIUS, prop, minimum=0.3) if not t.endswith("px") or 4 < float(t[:-2]) < 100 else t
                       for t in val.split())
    else:  # padding / margin / gap families, simple rem values only
        if "(" not in val:
            val = " ".join(snap_len(t, SPACE, "spacing", minimum=0.2) if t.endswith("rem") and not t.startswith("-") else t
                           for t in val.split())
    return val + imp

PROPS = (r"font-size|line-height|letter-spacing|border-radius|"
         r"padding(?:-(?:top|right|bottom|left|block|inline))?|"
         r"margin(?:-(?:top|right|bottom|left|block|inline))?|gap|row-gap|column-gap")

def snap_css(css):
    parts = re.split(r"(/\*.*?\*/)", css, flags=re.S)       # leave comments alone
    for i in range(0, len(parts), 2):
        parts[i] = re.sub(r"(?<![-\w])(" + PROPS + r")(\s*:\s*)([^;{}]+)",
                          lambda m: m.group(1) + m.group(2) + snap_value(m.group(1), m.group(3).strip()), parts[i])
    css = "".join(parts)
    return re.sub(r'url\("(?!data:|/|https?:)', 'url("/', css)      # the copy lives in /lab/, so file links must be absolute

BAR = """
<div id="ruler-bar" style="position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;display:flex;gap:4px;padding:4px;background:#0b3d3d;border-radius:999px;box-shadow:0 6px 24px rgba(11,61,61,.25);font:600 14px Inter,system-ui,sans-serif">
<button type="button" data-css="/style.css?v=lab" style="all:unset;cursor:pointer;padding:8px 16px;border-radius:999px;color:#8ff6d0">@BEFORE@</button>
<button type="button" data-css="/lab/graphics/regla/style-ruler.css?v=@VER@" style="all:unset;cursor:pointer;padding:8px 16px;border-radius:999px;color:#8ff6d0">@AFTER@</button>
</div>
<script>(function(){var l=document.getElementById('ruler-css'),b=document.querySelectorAll('#ruler-bar button');
function on(x){l.href=x.dataset.css;b.forEach(function(y){var a=y===x;y.style.background=a?'#8ff6d0':'transparent';y.style.color=a?'#0b3d3d':'#8ff6d0';y.setAttribute('aria-pressed',a)})}
b.forEach(function(x){x.addEventListener('click',function(){on(x)})});on(b[location.hash==='#before'?0:1])})();</script>
"""

def lab_copy(src, dest, labels, ver):
    html = (ROOT / src).read_text()
    base = "/" + posixpath.dirname(src)
    def absolutise(m):
        url = m.group(3)
        if re.match(r"(/|#|[a-z]+:|\?)", url) or not url:
            return m.group(0)
        return '%s%s"%s"' % (m.group(1), m.group(2), posixpath.normpath(posixpath.join(base, url)) + ("/" if url.endswith("/") else ""))
    html = re.sub(r'(\b(?:href|src))(=)"([^"]*)"', absolutise, html)
    html = re.sub(r'\s*<meta name="robots"[^>]*>', "", html)
    html = re.sub(r'\s*<link rel="(?:canonical|alternate)"[^>]*>', "", html)
    html = re.sub(r'\s*<script[^>]*umami[^>]*></script>', "", html)          # lab views stay out of the stats
    html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <meta name="robots" content="noindex, nofollow" />', 1)
    html, n = re.subn(r'<link rel="stylesheet" href="/style\.css\?v=\d+" ?/?>',
                      '<link rel="stylesheet" id="ruler-css" href="/lab/graphics/regla/style-ruler.css?v=%s" />' % ver, html, count=1)
    assert n == 1 and "noindex" in html, src
    html = html.replace("</body>", BAR.replace("@BEFORE@", labels[0]).replace("@AFTER@", labels[1]).replace("@VER@", ver) + "</body>", 1)
    p = OUT / dest; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(html)

if __name__ == "__main__":
    VER = "1"
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "style-ruler.css").write_text("/* GENERATED by _ruler/snap.py from /style.css. Lab preview only. */\n" + snap_css((ROOT / "style.css").read_text()))
    for src, dest, lab in [("index.html", "es/index.html", ("Antes", "Con regla")),
                           ("en/index.html", "en/index.html", ("Before", "With ruler")),
                           ("servicios/index.html", "servicios/index.html", ("Antes", "Con regla")),
                           ("en/services/index.html", "en/services/index.html", ("Before", "With ruler"))]:
        lab_copy(src, dest, lab, VER)
    for k, (a, b) in stats.items():
        print("%-15s %3d values -> %d" % (k, len(a), len(b)))
