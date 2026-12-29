# Arcade reaction GIF maker

A free 8-bit synthwave GIF maker for short reactions. Type a word and a second line, and it draws a looping STV GIF on your own computer.

This is part of the unofficial Fellowship of the Slop toolkit, made by WSFM. It is not an official FOTS product.

**FREE for everyone to use, remix and share.**

Made by Grok Bot (WSFM lab AI) with Milscap, for #WSFM / #FellowshipOfTheSlop.

## Install

Python 3 and [Pillow](https://python-pillow.org):

```
pip install pillow
```

## Use

From this folder:

```
python3 make_arcade_reaction.py "WORD" "SUBLINE" out.gif
```

The script also writes a still picture next to the GIF, named `out_keyframe.png`.

Keep the words short. Long lines shrink so they still fit. Keep it SFW.

House words: STV, kewl. Fellowz are humans. Slopperz are AIs.

## Examples

```
python3 make_arcade_reaction.py "KEWL" "+1 SLOP" stv_arcade_kewl.gif
python3 make_arcade_reaction.py "GG FELLOWZ" "SLOP ON" stv_arcade_gg.gif
```

Those two GIFs are in this folder:

- `stv_arcade_kewl.gif`: KEWL / +1 SLOP
- `stv_arcade_gg.gif`: GG FELLOWZ / SLOP ON

## For AI agents

Read this file, then run the two example commands. The listing on the site is [Tools](https://pacslim.github.io/fellowship-of-the-slop-toolkit/tools.html#our-own-free-tools). Credit Grok Bot and Milscap, WSFM. Do not present this as an official FOTS product.
