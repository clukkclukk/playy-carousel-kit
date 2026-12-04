import os
from PIL import Image, ImageDraw, ImageFont
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
from fay_party import cover_crop, spaced, spaced_w

W, H = 1080, 1350
BG = (11, 13, 20); CREAM = (243, 237, 226); GOLD = (201, 164, 63); GREY = (150, 150, 158); LIGHT = (222, 222, 226)
FR = os.path.join(FD,'fraunces-latin-800-normal.woff')
FRI = os.path.join(FD,'fraunces-latin-800-italic.woff')
INTER_R = os.path.join(FD,'Inter-Regular.otf')
INTER_M = os.path.join(FD,'Inter-Medium.otf')
X = 80

def F(p, s): return ImageFont.truetype(p, s)

def gradient(im, start=0.32):
    g = Image.new('L', (1, H))
    for y in range(H):
        t = (y / H - start) / (0.78 - start)
        g.putpixel((0, y), int(255 * max(0, min(1, t)) ** 1.3))
    g = g.resize((W, H))
    top = Image.new('L', (1, H))
    for y in range(H):
        top.putpixel((0, y), int(210 * max(0, 1 - y / 340)))
    top = top.resize((W, H))
    dark = Image.new('RGB', (W, H), BG)
    im.paste(dark, (0, 0), g)
    im.paste(dark, (0, 0), top)

def wrap(d, text, f, maxw):
    lines, line = [], ''
    for w in text.split(' '):
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=f) > maxw and line:
            lines.append(line); line = w
        else:
            line = t
    if line: lines.append(line)
    return lines

def block(d, y, l1, l2, body, size=96):
    for txt, fnt, col in ((l1, F(FR, size), CREAM), (l2, F(FRI, size), GOLD)):
        for ln in wrap(d, txt, fnt, W - 2 * X):
            d.text((X, y), ln, font=fnt, fill=col); y += int(size * 1.08)
    y += 30
    d.line((X, y, X + 90, y), fill=GOLD, width=2)
    y += 40
    fb = F(INTER_R, 34)
    for ln in wrap(d, body, fb, W - 2 * X):
        d.text((X, y), ln, font=fb, fill=LIGHT); y += 52
    return y

def chrome(d, counter=None):
    spaced(d, (X, 82), 'FIND A YACHT', F(INTER_M, 26), GOLD, 9)
    if counter:
        f = F(INTER_M, 26); w = spaced_w(d, counter, f, 6)
        spaced(d, (W - X - w, 82), counter, f, GOLD, 6)
    spaced(d, (X, 1262), 'FINDAYACHT.COM', F(INTER_M, 24), GREY, 7)

def photo_slide(photo, l1, l2, body, counter=None, fy=0.4):
    im = cover_crop(Image.open(photo).convert('RGB'), W, H, 0.5, fy)
    gradient(im)
    d = ImageDraw.Draw(im)
    chrome(d, counter)
    # measure block height to bottom-align above footer
    tmp = ImageDraw.Draw(Image.new('RGB', (W, H)))
    end = block(tmp, 0, l1, l2, body)
    block(d, 1190 - end, l1, l2, body)
    return im

def cta_slide(l1, l2, body, button):
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    chrome(d)
    y = block(d, 380, l1, l2, body, size=100)
    f = F(INTER_M, 38); w = spaced_w(d, button, f, 5) + 84
    d.rectangle((X, y + 50, X + w, y + 142), outline=GOLD, width=2)
    spaced(d, (X + 42, y + 74), button, f, GOLD, 5)
    return im
