# Slop Lab experiments

![A cluttered workbench with a green suitcase computer covered in slop, a grinning slop face on one screen and loose circuit boards](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/deck-tools.jpg)

Small free experiments from the WSFM Slop Lab. Some are local Python scripts. Some run in the browser. This toolkit is unofficial and WSFM-made. It is not an official FOTS product.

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

## STV CRT bumper maker

A browser page that draws the same kind of CRT station ID. Type a short line and a channel line, then save a looping GIF.

It makes a 320×180 GIF with 16 frames. The drawing stays in your browser. Nothing is uploaded.

Open the [STV CRT bumper maker](https://pacslim.github.io/fellowship-of-the-slop-toolkit/crt_bumper.html). No install.

## STV schedule card maker

A browser page for an STV TV-guide card. Edit the date, title and time on each line.

It saves a PNG, and a looping GIF with a moving scan line. The times in the first list are the ones planned when the first card was made. They may have changed.

Open the [STV schedule card maker](https://pacslim.github.io/fellowship-of-the-slop-toolkit/schedule_card.html). No install.

## STV reaction GIF pack

Ten ready-made looping GIFs in the arcade style: KEWL, GG, SLOP ON, FELLOWZ, STV, W, LFG, SLOPPERZ, +1 SLOP and KEWL SLOP.

Each one is 640×360, 24 frames, and under 2 MB. Download them here:

- [KEWL / +1 SLOP](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-kewl.gif)
- [GG / SLOP ON](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-gg.gif)
- [SLOP ON / FELLOWZ](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-slop-on.gif)
- [FELLOWZ / KEWL](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-fellowz.gif)
- [STV / CH 33](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-stv.gif)
- [W / SLOP ON](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-w.gif)
- [LFG / KEWL](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-lfg.gif)
- [SLOPPERZ / GG](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-slopperz.gif)
- [+1 SLOP / STV](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-plus-one.gif)
- [KEWL SLOP / ALL DAY](https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/stv-arcade-kewl-slop.gif)

![Arcade reaction GIF: pixel letters spell SLOP ON above a yellow sun on a purple grid](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/stv-arcade-slop-on.gif)

![Arcade reaction GIF: pixel letters spell LFG above a yellow sun on a purple grid](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/stv-arcade-lfg.gif)

## GIF size and quality

The same KEWL GIF, made three ways with the arcade script:

| Setting | Size | Picture |
|---|---|---|
| 640×360, the usual arcade GIF | 62,998 bytes | Full size, 24 frames, loops |
| 320×180, the same frames at half size | 28,929 bytes | Smaller picture, still 24 frames, still loops |
| 640×360, saved again with 16 colours | 62,998 bytes | No smaller: the arcade GIF already uses 8 colours |

All three stay far under 2 MB. A GIF with more than one frame, and a loop, is the one that can play as an animation. A one-frame GIF is a still picture.

This pack uses 2 MB as its own ceiling, so each file stays small. That ceiling is ours. It is not a quoted upload limit from X.
