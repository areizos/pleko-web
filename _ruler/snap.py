#!/usr/bin/env python3
"""The pleko ruler: snap every size in style.css to a short fixed ladder.

Snaps any off-ruler text size, gap, corner, line spacing or label letter spacing
in /style.css to the nearest ruler step, in place. Safe to run again at any time:
values already on the ruler stay as they are.

  python3 _ruler/snap.py          # fix style.css
  python3 _ruler/snap.py --check  # only report what is off the ruler

Not touched on purpose: the page headline (fluid, up to 72 px), the fluid section
gap, pills and circles, hairline details under 0.2rem, em/px nudges, and the
graphics stylesheets (hero, laptop, service drawings).
After a change, bump style.css?v=N on every page. The ruler is shown at /lab/graphics/regla/.
"""
import re, sys, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent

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
    return "".join(parts)

if __name__ == "__main__":
    f = ROOT / "style.css"
    old = f.read_text(); new = snap_css(old)
    changed = sum(a != b for a, b in zip(old.splitlines(), new.splitlines()))
    if "--check" in sys.argv:
        print("%d lines off the ruler" % changed); sys.exit(1 if changed else 0)
    f.write_text(new); print("%d lines snapped to the ruler" % changed)
