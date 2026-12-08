#!/usr/bin/env python3
"""PixelCore maskoti "Pixi" — 20x20 piksel setkada chiziladi (qo'lda chizilgan emas, to'liq kod).
Chiqish: mascot/*.svg (sayt uchun) va stickers/*.png (Telegram stikerlari, 512x512, oq kontur).
Ishga tushirish:  python3 tools/make-mascot.py   (faqat Pillow kerak, stikerlar uchun)"""
import os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
P = dict(o="#1a0f2e", p="#a855f7", d="#7c3aed", l="#d8b4fe", e="#0d0817", i="#f5f0ff", y="#fbbf24", k="#f472b6", c="#60a5fa", r="#ef4444", w="#ffffff", g="#4ade80", b="#0b0b12", t="#fde68a")
N = 20
class Grid:
    def __init__(s): s.c = {}
    def px(s, x, y, k):
        if 0 <= x < N and 0 <= y < N: s.c[(x, y)] = k
    def rect(s, x, y, w, h, k):
        for j in range(h):
            for i in range(w): s.px(x + i, y + j, k)
    def clear(s, x, y): s.c.pop((x, y), None)
def base(g, arm_r="down", arm_l="down", hat=None):
    # antenna yoki shapka
    if hat != "santa":
        g.rect(9, 3, 2, 1, "o"); g.rect(9, 1, 2, 2, "y")
    # oyoq
    for x in (6, 11):
        g.rect(x, 14, 3, 2, "o"); g.rect(x + 1, 14, 1, 1, "d")
    # bosh (yumaloq burchakli kub)
    g.rect(4, 4, 12, 10, "o"); g.rect(5, 5, 10, 8, "p")
    for (x, y) in ((4, 4), (15, 4), (4, 13), (15, 13)): g.clear(x, y)
    g.rect(6, 5, 3, 1, "l"); g.rect(5, 6, 1, 2, "l")
    g.rect(14, 6, 1, 7, "d"); g.rect(5, 12, 10, 1, "d")
    # ekran
    g.rect(6, 6, 8, 5, "e")
    # qo'llar
    for side, st in (("l", arm_l), ("r", arm_r)):
        x = 2 if side == "l" else 16
        if st == "down": g.rect(x, 8, 2, 3, "o"); g.px(x + (0 if side == "l" else 1), 9, "d")
        elif st == "up": g.rect(x, 4, 2, 5, "o"); g.rect(x + (0 if side == "l" else 1), 5, 1, 3, "d")
        elif st == "thumb":
            g.rect(x, 8, 3 if side == "r" else 2, 3, "o"); g.rect(x + 1, 9, 1, 1, "d"); g.rect(x + 1, 5, 2, 3, "o"); g.rect(x + 2, 6, 1, 1, "t")
def eyes(g, kind="open"):
    L, R = 7, 11
    if kind == "open": g.rect(L, 7, 2, 2, "i"); g.rect(R, 7, 2, 2, "i")
    elif kind == "happy":
        for x in (6, 11): g.px(x, 8, "i"); g.px(x + 1, 7, "i"); g.px(x + 2, 7, "i"); g.px(x + 3, 8, "i")
    elif kind == "closed":
        for x in (L, R): g.rect(x, 8, 2, 1, "i")
    elif kind == "sad":
        for x in (L, R): g.rect(x, 7, 2, 2, "i"); 
        g.px(L, 9, "c"); g.px(R + 1, 9, "c")
    elif kind == "love":
        for x in (L - 0, R - 0):
            g.px(x, 7, "k"); g.px(x + 2, 7, "k") if False else None
        for x in (L, R): g.rect(x, 7, 3, 1, "k"); g.rect(x, 8, 3, 1, "k"); g.px(x + 1, 9, "k")
    elif kind == "cool":
        g.rect(6, 7, 8, 2, "b"); g.rect(7, 7, 2, 1, "c"); g.rect(11, 7, 2, 1, "c")
    elif kind == "wow":
        for x in (L, R): g.rect(x, 7, 2, 3, "i")
    elif kind == "think":
        g.rect(L, 7, 2, 2, "i"); g.rect(R, 7, 2, 2, "i"); g.px(L + 1, 7, "e"); g.px(R + 1, 7, "e")
def mouth(g, kind="smile"):
    if kind == "smile": g.px(8, 10, "i"); g.px(9, 10, "i") if False else None; g.rect(9, 10, 2, 1, "i")
    elif kind == "big": g.rect(8, 9, 4, 1, "k"); g.rect(9, 10, 2, 1, "k")
    elif kind == "flat": g.rect(9, 10, 2, 1, "i")
    elif kind == "frown": g.px(8, 10, "i"); g.rect(9, 9, 2, 1, "i"); g.px(11, 10, "i")
    elif kind == "o": g.rect(9, 9, 2, 2, "i")
def prop(g, name):
    if name == "hearts":
        for (x, y) in ((0, 1), (15, 2), (14, 0)):
            g.px(x + 1, y, "k"); g.px(x + 3, y, "k"); g.rect(x, y + 1, 5, 1, "k"); g.rect(x + 1, y + 2, 3, 1, "k"); g.px(x + 2, y + 3, "k")
    elif name == "zzz":
        g.rect(15, 1, 3, 1, "w"); g.px(17, 2, "w"); g.px(16, 3, "w"); g.rect(15, 4, 3, 1, "w")
        g.rect(18, 0, 2, 1, "w") if False else None
    elif name == "qmark":
        g.rect(15, 0, 3, 1, "w"); g.px(17, 1, "w"); g.px(16, 2, "w"); g.px(16, 4, "w")
    elif name == "excl":
        g.rect(16, 0, 1, 3, "r"); g.px(16, 4, "r")
    elif name == "confetti":
        for (x, y, k) in ((1, 1, "y"), (3, 3, "k"), (17, 2, "c"), (15, 4, "g"), (0, 9, "c"), (19, 10, "y"), (2, 14, "g"), (18, 15, "k")): g.px(x, y, k)
    elif name == "partyhat":
        g.rect(9, 3, 2, 1, "y"); g.rect(8, 2, 4, 1, "k"); g.rect(9, 0, 2, 2, "c"); g.rect(9, 3, 2, 1, "k") if False else None
        g.px(9, 3, "k"); g.px(10, 3, "k")
    elif name == "santa":
        g.rect(5, 3, 10, 2, "w"); g.rect(6, 1, 8, 2, "r"); g.rect(8, 0, 5, 1, "r"); g.rect(13, 0, 2, 2, "w") if False else None; g.rect(12, 1, 3, 2, "r"); g.rect(14, 2, 2, 2, "w")
    elif name == "gift":
        g.rect(15, 11, 5, 5, "r"); g.rect(17, 11, 1, 5, "y"); g.rect(15, 13, 5, 1, "y"); g.rect(16, 10, 1, 1, "y"); g.rect(18, 10, 1, 1, "y")
    elif name == "tear":
        pass
POSES = {
    "pixi":        dict(eyes="open", mouth="smile"),
    "pixi-wave":   dict(eyes="happy", mouth="big", arm_r="up"),
    "pixi-sad":    dict(eyes="sad", mouth="frown"),
    "pixi-sleep":  dict(eyes="closed", mouth="flat", props=["zzz"]),
    "pixi-think":  dict(eyes="think", mouth="flat", props=["qmark"], arm_l="up"),
}
STICKERS = [
    ("01-salom", "👋", dict(eyes="happy", mouth="big", arm_r="up")),
    ("02-rahmat", "🙏", dict(eyes="happy", mouth="smile", props=["hearts"])),
    ("03-yoqdi", "👍", dict(eyes="open", mouth="big", arm_r="thumb")),
    ("04-sevaman", "😍", dict(eyes="love", mouth="big", props=["hearts"])),
    ("05-zo'r", "😎", dict(eyes="cool", mouth="big", arm_r="up")),
    ("06-uxlayman", "😴", dict(eyes="closed", mouth="flat", props=["zzz"])),
    ("07-xafa", "😢", dict(eyes="sad", mouth="frown")),
    ("08-o'ylayapman", "🤔", dict(eyes="think", mouth="flat", props=["qmark"], arm_l="up")),
    ("09-voy", "😮", dict(eyes="wow", mouth="o", props=["excl"], arm_l="up", arm_r="up")),
    ("10-bayram", "🎉", dict(eyes="happy", mouth="big", props=["confetti", "partyhat"], arm_r="up", arm_l="up")),
    ("11-yangi-yil", "🎄", dict(eyes="happy", mouth="smile", props=["santa", "confetti"], hat="santa")),
    ("12-sovg'a", "🎁", dict(eyes="open", mouth="big", props=["gift"], arm_r="up")),
]
def draw(spec):
    g = Grid(); base(g, spec.get("arm_r", "down"), spec.get("arm_l", "down"), spec.get("hat"))
    eyes(g, spec["eyes"]); mouth(g, spec["mouth"])
    for p in spec.get("props", []): prop(g, p)
    return g
def svg(g, size=20):
    # qatorlarni rangi bo'yicha birlashtirib, kichik SVG
    rects = []
    for y in range(N):
        x = 0
        while x < N:
            k = g.c.get((x, y))
            if not k: x += 1; continue
            x2 = x
            while g.c.get((x2 + 1, y)) == k: x2 += 1
            rects.append('<rect x="%d" y="%d" width="%d" height="1" fill="%s"/>' % (x, y, x2 - x + 1, P[k])); x = x2 + 1
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" shape-rendering="crispEdges" role="img" aria-label="PixelCore maskoti">%s</svg>' % (N, N, size * 4, size * 4, "".join(rects))
def png(g, path, size=512):
    from PIL import Image, ImageFilter
    scale = (size - 40) // N          # 24 -> 480 px
    im = Image.new("RGBA", (N * scale, N * scale), (0, 0, 0, 0))
    for (x, y), k in g.c.items():
        h = P[k].lstrip("#"); col = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
        for j in range(scale):
            for i in range(scale): im.putpixel((x * scale + i, y * scale + j), col)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0)); off = (size - N * scale) // 2
    # stiker konturi: alfa kanalini kengaytirib oq fon
    alpha = Image.new("L", (size, size), 0); alpha.paste(im.split()[3], (off, off))
    halo = alpha.filter(ImageFilter.MaxFilter(13))
    white = Image.new("RGBA", (size, size), (255, 255, 255, 255)); canvas.paste(white, (0, 0), halo)
    canvas.alpha_composite(im, (off, off)); canvas.save(path, optimize=True)
if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "mascot"), exist_ok=True)
    for name, spec in POSES.items(): open(os.path.join(ROOT, "mascot", name + ".svg"), "w").write(svg(draw(spec)))
    if "--stickers" in sys.argv:
        out = os.path.join(ROOT, "stickers"); os.makedirs(out, exist_ok=True)
        for name, emoji, spec in STICKERS: png(draw(spec), os.path.join(out, name + ".png"))
    print("ok", len(POSES), "poza")
