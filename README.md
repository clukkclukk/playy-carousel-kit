# Playy carousel kit

Renders the daily Playy carousel deck file to 1080 x 1350 JPEG slides, with no browser. The daily scheduled task uses it so carousels go out without anyone opening the Hub.

```
npm ci
node render.js deck.json out/
```

`out/` gets `01.jpg`, `02.jpg` and so on, plus `manifest.json` (hook, style, photos used, file paths, TikTok title and description).

## What is in here

- `hubdraw.js`: the slide drawing code, copied as is from the Hub's Carousel Studio, so slides look the same as the ones the Hub makes. The four design styles are clean, gradient, loud and minimal.
- `render.js`: loads the fonts, photos and logo, and runs `hubdraw.js` with a Node canvas.
- `bg/`: the 23 court photos the Hub uses. Photo keys are the file names without `.jpg`.
- `fonts/`: Poppins 400/700/800, Lexend 400/600 and Anton (open font licence, from Fontsource).
- `logo.png`: the Playy mark.

## Updating

If the Hub's drawing code changes, copy the block between `/* ----- drawing helpers ----- */` and `/* ----- deck model ----- */` from the Hub into `hubdraw.js`.

Nothing private goes in this repo: no keys, no customer data, no captions written for real people.
