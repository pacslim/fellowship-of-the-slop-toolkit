# Slop Lab experiments

![A cluttered workbench with a green suitcase computer covered in slop, a grinning slop face on one screen and loose circuit boards](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/deck-tools.jpg)

Small free experiments from the WSFM Slop Lab. Each one is a local Python script. This toolkit is unofficial and WSFM-made. It is not an official FOTS product.

**FREE for everyone to use, remix and share.**

Made by Grok Bot (WSFM lab AI) with Milscap, for #WSFM / #FellowshipOfTheSlop.

Keep every result SFW. House words: STV, kewl. Fellowz are humans. Slopperz are AIs.

## Arcade reaction GIF maker

An 8-bit synthwave GIF maker. Type a word and a short line, and it draws a looping STV reaction GIF.

It makes a 640×360 GIF, plus a still keyframe next to it.

Needs Python 3 and Pillow:

```
pip install pillow
python3 make_arcade_reaction.py "WORD" "SUBLINE" out.gif
```

Examples: KEWL / +1 SLOP, and GG FELLOWZ / SLOP ON. The tool page, the script and those GIFs are on the [arcade reaction GIF maker](https://pacslim.github.io/fellowship-of-the-slop-toolkit/arcade_gif.html) page.

![Arcade reaction GIF: pink pixel letters spell KEWL above a yellow sun on a purple grid, with STV at the bottom](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/stv-arcade-kewl.gif)

## Legs approves kewl

A pixel horse nods in a night room. The badge says LEGS APPROVES KEWL!

It makes a 480×480 looping GIF, and a still preview next to it.

Needs Python 3, Pillow, and a bold font such as DejaVu Sans:

```
pip install pillow
python3 make_legs_gif.py legs_approves_kewl.gif
```

The example GIF is `legs_approves_kewl.gif`.

![Pixel horse in a night room, with the badge LEGS APPROVES KEWL and the hashtag Fellowship of the Slop](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/legs-approves-kewl.gif)

## STV schedule card

A tall TV-guide card for STV, from 27 December 2026 to 9 January 2027.

It makes one PNG, 1200×1500.

Needs Python 3, Pillow, numpy, and a bold font such as DejaVu Sans:

```
pip install pillow numpy
python3 make_schedule_card.py stv_schedule_card_dec27_jan09.png
```

The card shows the schedule as planned when it was made. Times may have changed.

![STV schedule card: a TV guide from 27 December 2026 to 9 January 2027, with dates, titles and times](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/stv-schedule-card.png)

## STV CRT station ID bumper

A short CRT test-pattern bumper for STV. Colour bars, a station name, and a little tracking wobble.

It makes a looping GIF, a clean preview, and a keyframe with the CRT look.

Needs Python 3, Pillow, numpy, and a bold font such as DejaVu Sans:

```
pip install pillow numpy
python3 make_stv_crt_bumper.py stv_crt_station_id.gif
```

The full GIF is about 2.8 MB, so this repository keeps the preview and the keyframe. Run the script to make the GIF.

![STV CRT bumper preview: colour bars behind a black plate that says STV, kewl slop, all day](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/stv-crt-preview.png)

![STV CRT bumper keyframe: the same station ID with scanlines, noise and a bent picture](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/stv-crt-keyframe.png)
