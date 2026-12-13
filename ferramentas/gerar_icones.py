import math, os, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "../assets/icones"
CAFE, CACAU, PESSEGO, LARANJA, BRASA, CREME = "#441400", "#6C472C", "#FDBC7C", "#FF7C00", "#FE6D04", "#FFF4E8"

def f(v): return f"{v:.2f}".rstrip("0").rstrip(".")

def braid_along(points, w=6.0, step=4.2, fill=CAFE, line=PESSEGO, lw=0.9):
    """Braid = rounded thick stroke + stacked chevrons (V) across it."""
    d = "M" + " L".join(f"{f(x)} {f(y)}" for x, y in points)
    out = [f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{f(w)}" stroke-linecap="round" stroke-linejoin="round"/>']
    # resample by arc length
    L = [0.0]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        L.append(L[-1] + math.hypot(x1 - x0, y1 - y0))
    def at(s):
        for i in range(len(points) - 1):
            if s <= L[i + 1] or i == len(points) - 2:
                (x0, y0), (x1, y1) = points[i], points[i + 1]
                seg = L[i + 1] - L[i] or 1
                t = max(0, min(1, (s - L[i]) / seg))
                return x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, math.atan2(y1 - y0, x1 - x0)
    total = L[-1]; n = max(1, int(total / step)); h = w * 0.42
    for i in range(n):
        s = (i + 0.5) * total / n
        cx, cy, a = at(s)
        tx, ty = math.cos(a), math.sin(a); nx, ny = -ty, tx
        back = step * 0.55
        p1 = (cx + nx * h - tx * back, cy + ny * h - ty * back)
        p2 = (cx, cy)
        p3 = (cx - nx * h - tx * back, cy - ny * h - ty * back)
        out.append(f'<path d="M{f(p1[0])} {f(p1[1])} L{f(p2[0])} {f(p2[1])} L{f(p3[0])} {f(p3[1])}" fill="none" '
                   f'stroke="{line}" stroke-width="{lw}" stroke-linecap="round" stroke-linejoin="round"/>')
    return "\n".join(out)

def curve(p0, p1, p2, n=12):
    """Quadratic bezier sampled into points."""
    pts = []
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]
        pts.append((x, y))
    return pts

def svg(body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="{title}">\n'
            f'<title>{title}</title>\n{body}\n</svg>\n')

BG = f'<circle cx="48" cy="48" r="46" fill="{PESSEGO}"/>'
SHOULDERS = f'<path d="M12 96 C14 80 30 74 48 74 C66 74 82 80 84 96 Z" fill="{CACAU}"/>'
NECK = f'<rect x="40" y="58" width="16" height="20" rx="4" fill="{CACAU}"/>'
CLIP = '<clipPath id="c"><circle cx="48" cy="48" r="46"/></clipPath>'

# ---------- 1. BOX BRAIDS (costas): divisões quadradas + tranças longas soltas
def box():
    head = f'<ellipse cx="48" cy="38" rx="24" ry="26" fill="{CAFE}"/>'
    parts = (f'<clipPath id="h"><ellipse cx="48" cy="38" rx="24" ry="26"/></clipPath>'
             f'<g clip-path="url(#h)" stroke="{CACAU}" stroke-width="1.6" stroke-linecap="round">'
             + "".join(f'<line x1="20" y1="{y}" x2="76" y2="{y}"/>' for y in (24, 34, 44))
             + "".join(f'<line x1="{x}" y1="10" x2="{x}" y2="52"/>' for x in (36, 48, 60)) + '</g>')
    braids = []
    for i, x in enumerate([29, 36.5, 44, 52, 59.5, 67]):
        sway = (x - 49) * 0.25
        braids.append(braid_along(curve((x, 46), (x + sway * 0.6, 70), (x + sway * 1.4, 98), 12), w=6.4, step=4.6, lw=1.1))
    return svg(f'<defs>{CLIP}</defs><g clip-path="url(#c)">{BG}{SHOULDERS}{NECK}{head}{parts}{"".join(braids)}</g>', "Box Braids")

# ---------- 2. NAGÔ (costas): tranças rentes ao couro, da testa à nuca
def nago():
    head = f'<ellipse cx="48" cy="42" rx="25" ry="28" fill="{CACAU}"/>'
    rows = []
    for x_top, x_bot in [(30, 36), (39, 42), (48, 48), (57, 54), (66, 60)]:
        mid = (x_top + x_bot) / 2 + (x_top - 48) * 0.35
        rows.append(braid_along(curve((x_top, 18), (mid, 40), (x_bot, 66), 14), w=6.6, step=4.2, lw=1.1))
    clip = f'<clipPath id="h"><ellipse cx="48" cy="42" rx="25" ry="28"/></clipPath>'
    return svg(f'<defs>{CLIP}{clip}</defs><g clip-path="url(#c)">{BG}{SHOULDERS}{NECK}{head}'
               f'<g clip-path="url(#h)">{"".join(rows)}</g></g>', "Nagô")

# ---------- 3. TRANÇA TIARA (frente): trança em arco sobre a cabeça, como coroa
def tiara():
    hair = f'<ellipse cx="48" cy="40" rx="25" ry="27" fill="{CAFE}"/>'
    face = f'<ellipse cx="48" cy="52" rx="16" ry="18" fill="{CACAU}"/>'
    ears = f'<ellipse cx="30" cy="50" rx="3.2" ry="5" fill="{CACAU}"/><ellipse cx="66" cy="50" rx="3.2" ry="5" fill="{CACAU}"/>'
    crown = braid_along(curve((27, 46), (48, 2), (69, 46), 28), w=8.5, step=5, fill=LARANJA, line=CAFE, lw=1.4)
    return svg(f'<defs>{CLIP}</defs><g clip-path="url(#c)">{BG}{SHOULDERS}{NECK}{hair}{ears}{face}{crown}</g>', "Tranças Tiara")

# ---------- 4. CROCHET BRAIDS (frente): volume de cachos
def crochet():
    import random
    random.seed(7)
    curls = []
    blobs = [(48, 22, 14), (32, 28, 12), (64, 28, 12), (24, 44, 11), (72, 44, 11), (26, 60, 10), (70, 60, 10),
             (40, 16, 10), (56, 16, 10), (22, 72, 8), (74, 72, 8)]
    base = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{CAFE}"/>' for x, y, r in blobs)
    base += f'<ellipse cx="48" cy="44" rx="26" ry="26" fill="{CAFE}"/>'
    spots = [(48, 14), (36, 20), (60, 20), (26, 32), (70, 32), (19, 46), (77, 46), (20, 60), (76, 60),
             (42, 26), (54, 26), (22, 72), (74, 72), (30, 40), (66, 40)]
    for x, y in spots:
        r = 3.2
        curls.append(f'<path d="M{f(x - r)} {f(y)} a{r} {r} 0 1 1 {f(r * 1.2)} {f(r * 0.9)}" fill="none" '
                     f'stroke="{PESSEGO}" stroke-width="1.4" stroke-linecap="round"/>')
    face = f'<ellipse cx="48" cy="52" rx="16" ry="19" fill="{CACAU}"/>'
    fringe = "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="{CAFE}"/>' for x, y in [(36, 35), (44, 32), (52, 32), (60, 35)])
    return svg(f'<defs>{CLIP}</defs><g clip-path="url(#c)">{BG}{SHOULDERS}{NECK}{base}{"".join(curls)}{face}{fringe}</g>',
               "Crochet Braids")


# ---------- Ilustração do topo do site: tranças longas balançando
def hero():
    def s_curve(x, sway, n=40):
        pts = curve((x, -10), (x + sway, 120), (x, 240), n // 2)
        return pts + curve((x, 240), (x - sway, 360), (x + sway * 0.4, 500), n // 2)[1:]
    partes = [f'<path d="M60 70 C40 -20 330 -30 350 90 C370 200 400 300 330 400 C260 490 90 470 60 370 C30 280 80 190 60 70 Z" fill="{PESSEGO}"/>']
    for i, (x, sway) in enumerate([(120, 18), (175, -16), (230, 20), (285, -14)]):
        cor, linha = (LARANJA, CAFE) if i == 1 else (CAFE, PESSEGO)
        partes.append(braid_along(s_curve(x, sway), w=30, step=20, fill=cor, line=linha, lw=3.2))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" aria-hidden="true">\n'
            + "\n".join(partes) + "\n</svg>\n")

files = {"hero-trancas.svg": hero(), "box-braids.svg": box(), "nago.svg": nago(), "trancas-tiara.svg": tiara(), "crochet-braids.svg": crochet()}
for name, content in files.items():
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
        fh.write(content)
print("ok")
