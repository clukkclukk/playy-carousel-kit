# Playy carousel kit

Renders the daily Playy carousel deck file to 1080 x 1350 JPEG slides, with no browser. The daily scheduled task uses it so carousels go out without anyone opening the Hub.

```
npm ci
node render.js deck.json out/
```

For truekarim (dark editorial style, Anton + Inter, purple highlights):

```
node tk.js spec.json out/ [face.jpg]
```

`spec.json` is `{"name","kicker","cover":{"title","sub"},"points":[{"head","body"}],"end":{"head","body","cta"}}`. Wrap words in `[brackets]` to make them purple. The face photo is optional and never stored in this repo.

`out/` gets `01.jpg`, `02.jpg` and so on, plus `manifest.json` (hook, style, photos used, file paths, TikTok title and description).

## What is in here

- `hubdraw.js`: the slide drawing code, copied as is from the Hub's Carousel Studio, so slides look the same as the ones the Hub makes. The four design styles are clean, gradient, loud and minimal.
- `render.js`: loads the fonts, photos and logo, and runs `hubdraw.js` with a Node canvas.
- `bg/`: the 23 court photos the Hub uses. Photo keys are the file names without `.jpg`.
- `tk.js`: the truekarim renderer.
- `fonts/`: Poppins 400/700/800, Lexend 400/600, Inter 500 to 800 and Anton (open font licence, from Fontsource).
- `logo.png`: the Playy mark.

## Updating

If the Hub's drawing code changes, copy the block between `/* ----- drawing helpers ----- */` and `/* ----- deck model ----- */` from the Hub into `hubdraw.js`.

Nothing private goes in this repo: no keys, no customer data, no captions written for real people.

## FAY (Find A Yacht) carousels

```
pip install pillow
curl -sL -o p.zip "https://drive.google.com/uc?export=download&id=1WKQP4AjOB5EiyOEBinbMpbgN6U4nr6SC" && unzip -q p.zip -d fay_photos
python3 fay/make_deck.py --boat vio --style lux --angle experience --photos fay_photos --out out/
```

- `fay/boats.json`: the 9 charter boats with the public "from" prices, guests and facts from findayacht.com. All slide copy is built from this file, so nothing is invented. Update it when the site changes.
- `--style`: `lux` (dark, gold serif) or `party` (bright, pink). `--angle`: `experience`, `price` or `occasion` hook family.
- Photos are not in this repo: they live in a link-shared zip on Google Drive (the URL above).
