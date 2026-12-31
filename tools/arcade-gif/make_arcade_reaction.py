#!/usr/bin/env python3
"""WSFM Slop Lab 2026-12-29: reusable 8-bit arcade reaction GIF maker.
Usage: python3 make_arcade_reaction.py "KEWL" "+1 SLOP" out.gif
Zero API cost. Pixel-art rendered at low res, nearest-neighbour upscaled."""
import sys, math, random
from PIL import Image, ImageDraw, ImageFont
W,H,S = 160,90,4   # low-res canvas, upscale x4 -> 640x360
word = sys.argv[1] if len(sys.argv)>1 else "KEWL"
sub  = sys.argv[2] if len(sys.argv)>2 else "+1 SLOP"
out  = sys.argv[3] if len(sys.argv)>3 else "arcade_kewl.gif"
PAL=[(12,8,28),(40,20,70),(255,60,170),(0,240,255),(255,230,60),(255,255,255),(120,255,120),(90,50,140)]
F=ImageFont.load_default()
def big_text(txt, scale):
    # render with bitmap font then scale up chunky
    tmp=Image.new("L",(len(txt)*6+2,12),0); d=ImageDraw.Draw(tmp); d.text((1,0),txt,fill=255,font=F)
    bb=tmp.getbbox() or (0,0,1,1); tmp=tmp.crop(bb)
    tmp=tmp.point(lambda v:255 if v>100 else 0)
    return tmp.resize((tmp.width*scale,tmp.height*scale),Image.NEAREST)
def fit_text(txt, start):
    # shrink until the line fits the canvas, so long words stay readable
    scale=start; mask=big_text(txt, scale)
    while mask.width>W-8 and scale>1:
        scale-=1; mask=big_text(txt, scale)
    if mask.width>W-8:  # still too wide at the smallest pixel size: squeeze the mask
        mask=mask.resize((W-8, max(1, mask.height*(W-8)//mask.width)), Image.NEAREST)
    return mask
random.seed(29)
stars=[(random.randrange(W),random.randrange(H//2),random.choice([3,5,7])) for _ in range(40)]
frames=[]; N=24
subm=fit_text(sub,2); credm=big_text("STV  #FELLOWSHIPOFTHESLOP",1)
mainm=fit_text(word,4)
for f in range(N):
    t=f/N
    im=Image.new("P",(W,H)); im.putpalette([c for p in PAL for c in p]+[0]*(768-24))
    d=ImageDraw.Draw(im); d.rectangle((0,0,W,H),fill=0)
    for i,(x,y,c) in enumerate(stars):
        if (f+i)%6<4: d.point((x,y),fill=5 if c==5 else (3 if c==3 else 7))
    # synthwave grid
    hz=62; d.line((0,hz,W,hz),fill=2)
    for k in range(1,8):
        y=hz+int((k+ (t*1.0))**2*0.6)
        if y<H: d.line((0,y,W,y),fill=1 if k%2 else 7)
    for k in range(-10,11):
        d.line((W//2+k*4,hz,W//2+k*24,H),fill=1)
    # sun
    for r in range(14,0,-1): d.ellipse((W//2-r,hz-r-2,W//2+r,hz+r-2),fill=4 if r>7 else 2)
    for yy in range(hz-8,hz,3): d.line((W//2-14,yy,W//2+14,yy),fill=0)
    # bouncing main word with colour cycle
    bounce=int(abs(math.sin(t*math.pi*2))*6)
    col=[2,3,4,6][(f//3)%4]
    x=(W-mainm.width)//2; y=8-bounce+4
    im.paste(1,(x+2,y+2),mainm); im.paste(col,(x,y),mainm)
    # sub pops in after frame 6 with blink
    if f>=6 and (f%8)<6:
        sx=(W-subm.width)//2; d.rectangle((sx-3,42,sx+subm.width+2,44+subm.height+1),fill=0); im.paste(2,(sx+1,44),subm); im.paste(5,(sx,43),subm)
    d.rectangle((0,H-11,W,H),fill=0); im.paste(3,((W-credm.width)//2,H-9),credm)
    # sparkles
    for sxy in [(8,6),(152,8),(10,50),(150,52)]:
        if (f+sxy[0])%4==0:
            sx,sy=sxy; d.line((sx-2,sy,sx+2,sy),fill=5); d.line((sx,sy-2,sx,sy+2),fill=5)
    big=im.resize((W*S,H*S),Image.NEAREST)
    # scanlines
    sd=ImageDraw.Draw(big)
    for yy in range(0,H*S,8): sd.line((0,yy+7,W*S,yy+7),fill=0)
    frames.append(big)
frames[0].save(out,save_all=True,append_images=frames[1:],duration=80,loop=0,optimize=True,disposal=1)
frames[8].convert("RGB").save(out.rsplit(".",1)[0]+"_keyframe.png")
print("saved",out)
