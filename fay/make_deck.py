"""Render one FAY carousel (5 slides, 1080x1350) from boats.json.

python3 make_deck.py --boat vio --style lux --angle experience --photos /path/to/fay_photos --out out/

--style  lux (dark, gold serif) or party (bright, pink)
--angle  experience, price or occasion: which hook family the cover uses
--hook   optional index into that hook list (default 0)

Writes 01.jpg to 05.jpg and manifest.json (hook, caption, TikTok title).
Copy uses only the facts and prices in boats.json, so nothing is invented.
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fay_lux as L
import fay_party as P


def aed(n):
    return f"AED {n:,}"


def deck_copy(b, angle, hook_i):
    hooks = b["hooks"][angle]
    hook = hooks[hook_i % len(hooks)]
    f = b["facts"]
    slides = [
        (hook, f"{b['name']}, {b['ft']} ft.", f"Leaves from {b['base']}. Captain and crew included."),
        (f"Up to {b['guests']} guests.", f"{f[0]}.", f"{f[1]}. {f[2]}."),
        ("You bring the people.", "We sort the boat.", "Captain and crew on every charter, and one point of contact from booking to the dock."),
        (f"From {aed(b['from'])}", "an hour.", "Depends on the date and hours. Send yours and we confirm the price the same day."),
    ]
    cta = (f'DM us "{b["keyword"]}"', "with your date.", "Date and group size is all we need. Real options, photos and prices the same day.", f"DM US {b['keyword']}")
    return hook, slides, cta


def party_slide(pic, l1, l2, body, counter):
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (P.W, P.H), P.CREAM)
    im.paste(P.cover_crop(Image.open(pic).convert('RGB'), P.W, P.PH, 0.5, 0.5), (0, 0))
    d = ImageDraw.Draw(im)
    P.pill(d, 60, 60, 'FIND A YACHT', P.PINK, P.WHITE, P.font(P.INTER_B, 32), sp=4)
    if counter:
        f = P.font(P.INTER_B, 30); w = d.textlength(counter, font=f) + 44
        d.rounded_rectangle((P.W - 60 - w, 66, P.W - 60, 124), radius=29, fill=P.INK)
        d.text((P.W - 60 - w + 22, 76), counter, font=f, fill=P.YEL)
    scratch = ImageDraw.Draw(Image.new('RGB', (P.W, P.H)))
    for size in (106, 96, 88, 80, 72):
        y = P.heading(scratch, 850, [(l1 + " ", P.INK), (l2, P.PINK)], size=size)
        if P.body(scratch, y + 14, body, size=34) <= 1240: break
    y = P.heading(d, 850, [(l1 + " ", P.INK), (l2, P.PINK)], size=size)
    P.body(d, y + 14, body, size=34)
    P.footer(d)
    return im


def render(b, style, angle, hook_i, photos, out):
    os.makedirs(out, exist_ok=True)
    hook, slides, cta = deck_copy(b, angle, hook_i)
    files, used = [], []
    pics = [os.path.join(photos, b["slug"], f"{n:02d}.jpg") for n in b["photos"]]
    for i, (l1, l2, body) in enumerate(slides):
        pic = pics[i % len(pics)]
        used.append(os.path.basename(pic))
        counter = None if i == 0 else f"{i + 1} / 5"
        if style == "lux":
            im = L.photo_slide(pic, l1, l2, body, counter=counter, fy=0.5)
        else:
            im = party_slide(pic, l1, l2, body, counter)
        fn = os.path.join(out, f"{i + 1:02d}.jpg"); im.save(fn, quality=90); files.append(fn)
    if style == "lux":
        im = L.cta_slide(cta[0], cta[1], cta[2], cta[3])
    else:
        im = P.cta_slide([(cta[0] + " ", P.WHITE), (cta[1], P.YEL)], cta[2], cta[3])
    fn = os.path.join(out, "05.jpg"); im.save(fn, quality=90); files.append(fn)
    caption = (f"{hook}\n\n{b['name']}: {b['ft']} ft, up to {b['guests']} guests, from {aed(b['from'])} an hour. "
               f"Leaves from {b['base']}, captain and crew included.\n\n"
               f'DM us "{b["keyword"]}" with your date and group size.\n\n'
               f"#dubaiyacht #yachtcharter #dubai #yachtparty #dubaimarina")
    man = {"boat": b["slug"], "name": b["name"], "style": style, "angle": angle, "hook": hook,
           "photos": used, "files": files, "caption": caption,
           "tiktok_title": f"{b['name']}: up to {b['guests']} guests in Dubai"}
    json.dump(man, open(os.path.join(out, "manifest.json"), "w"), indent=2)
    return man


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--boat", required=True)
    ap.add_argument("--style", choices=["lux", "party"], default="lux")
    ap.add_argument("--angle", choices=["experience", "price", "occasion"], default="experience")
    ap.add_argument("--hook", type=int, default=0)
    ap.add_argument("--photos", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    boats = {b["slug"]: b for b in json.load(open(os.path.join(HERE, "boats.json")))["boats"]}
    man = render(boats[a.boat], a.style, a.angle, a.hook, a.photos, a.out)
    print(json.dumps(man, indent=2))
