import sys, os
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
from PIL import Image, ImageDraw, ImageFont

W, H, PH = 1080, 1350, 800
CREAM = (253, 244, 234); PINK = (255, 59, 127); INK = (20, 20, 28); BODY = (58, 58, 68)
GREY = (138, 135, 148); YEL = (255, 216, 77); WHITE = (255, 255, 255)
ANTON = os.path.join(FD,'..','..','fonts','anton-latin-400-normal.woff')
INTER_B = os.path.join(FD,'Inter-Bold.otf')
INTER_M = os.path.join(FD,'Inter-Medium.otf')
INTER_SB = os.path.join(FD,'Inter-Bold.otf')
X = 70

def font(p, s): return ImageFont.truetype(p, s)

def spaced(d, xy, text, f, fill, sp):
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill)
        x += d.textlength(ch, font=f) + sp
    return x

def spaced_w(d, text, f, sp):
    return sum(d.textlength(c, font=f) + sp for c in text) - sp

def pill(d, x, y, text, bg, fg, f, sp=4, padx=26, h=64):
    w = spaced_w(d, text, f, sp) + padx * 2
    d.rounded_rectangle((x, y, x + w, y + h), radius=h // 2, fill=bg)
    bb = d.textbbox((0, 0), text, font=f)
    spaced(d, (x + padx, y + (h - (bb[3] - bb[1])) / 2 - bb[1]), text, f, fg, sp)
    return w

def heading(d, y, segs, size=106, maxw=W - 2 * X, lh=1.0):
    f = font(ANTON, size)
    words = []
    for txt, col in segs:
        for wd in txt.split(' '):
            if wd: words.append((wd, col))
    lines, cur, cw = [], [], 0
    sp = d.textlength(' ', font=f)
    for wd, col in words:
        w = d.textlength(wd, font=f)
        if cur and cw + sp + w > maxw:
            lines.append(cur); cur, cw = [], 0
        cur.append((wd, col)); cw += (sp if cw else 0) + w
    if cur: lines.append(cur)
    for ln in lines:
        x = X
        for wd, col in ln:
            d.text((x, y), wd, font=f, fill=col)
            x += d.textlength(wd, font=f) + sp
        y += int(size * 1.18 * lh)
    return y + int(size*0.12)

def body(d, y, text, fill=BODY, size=38, maxw=W - 2 * X):
    f = font(INTER_M, size)
    words, line = text.split(' '), ''
    for wd in words:
        t = (line + ' ' + wd).strip()
        if d.textlength(t, font=f) > maxw and line:
            d.text((X, y), line, font=f, fill=fill); y += int(size * 1.42); line = wd
        else:
            line = t
    if line: d.text((X, y), line, font=f, fill=fill); y += int(size * 1.42)
    return y

def cover_crop(img, w, h, fx=0.5, fy=0.5):
    iw, ih = img.size
    s = max(w / iw, h / ih)
    img = img.resize((round(iw * s), round(ih * s)), Image.LANCZOS)
    iw, ih = img.size
    l = int((iw - w) * fx); t = int((ih - h) * fy)
    return img.crop((l, t, l + w, t + h))

def footer(d, color=GREY):
    spaced(d, (X, 1268), 'FIND A YACHT · FINDAYACHT.COM', font(INTER_B, 28), color, 3)

def photo_slide(photo, segs, text, counter=None, fx=0.5, fy=0.5):
    im = Image.new('RGB', (W, H), CREAM)
    im.paste(cover_crop(Image.open(photo).convert('RGB'), W, PH, fx, fy), (0, 0))
    d = ImageDraw.Draw(im)
    pill(d, 60, 60, 'PARTY YACHT', PINK, WHITE, font(INTER_B, 32), sp=4)
    if counter:
        f = font(INTER_B, 30); w = d.textlength(counter, font=f) + 44
        d.rounded_rectangle((W - 60 - w, 66, W - 60, 124), radius=29, fill=INK)
        d.text((W - 60 - w + 22, 76), counter, font=f, fill=YEL)
    y = heading(d, 850, segs)
    body(d, y + 18, text)
    footer(d)
    return im

def cta_slide(segs, text, button):
    im = Image.new('RGB', (W, H), PINK)
    d = ImageDraw.Draw(im)
    y = heading(d, 330, segs, size=124)
    y = body(d, y + 20, text, fill=WHITE, size=38)
    f = font(INTER_B, 38); w = d.textlength(button, font=f) + 72
    d.rounded_rectangle((X, y + 34, X + w, y + 126), radius=46, fill=INK)
    d.text((X + 36, y + 56), button, font=f, fill=YEL)
    footer(d, WHITE)
    return im
