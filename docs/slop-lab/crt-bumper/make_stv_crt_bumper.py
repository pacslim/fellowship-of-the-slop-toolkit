
#!/usr/bin/env python3
"""WSFM Slop Lab: STV CRT station-ID bumper. Local Pillow and numpy only, SFW.
Usage: python3 make_stv_crt_bumper.py stv_crt_station_id.gif"""
import numpy as np, random, os, sys
from PIL import Image, ImageDraw, ImageFont
W,H=480,270; N=36; random.seed(7); np.random.seed(7)
def font_path(*names, required=True):
    roots=("/usr/share/fonts/truetype/dejavu","/usr/share/fonts/truetype/liberation","/Library/Fonts","C:/Windows/Fonts")
    for root in roots:
        for name in names:
            path=os.path.join(root,name)
            if os.path.exists(path): return path
    if required: raise SystemExit("Need a bold sans font, such as DejaVu Sans.")
F=font_path("DejaVuSans-Bold.ttf","LiberationSans-Bold.ttf","Arial Bold.ttf","arialbd.ttf"); M=font_path("DejaVuSansMono-Bold.ttf","LiberationMono-Bold.ttf","courbd.ttf", required=False) or F
big=ImageFont.truetype(F,64); mid=ImageFont.truetype(F,20); sm=ImageFont.truetype(M,13)
bars=[(192,192,192),(192,192,0),(0,192,192),(0,192,0),(192,0,192),(192,0,0),(0,0,192)]
def base(t):
    im=Image.new("RGB",(W,H)); d=ImageDraw.Draw(im); bw=W/7
    for i,c in enumerate(bars): d.rectangle([i*bw,0,(i+1)*bw,H*0.62],fill=c)
    d.rectangle([0,H*0.62,W,H],fill=(12,10,24))
    # title plate
    d.rounded_rectangle([W*0.18,H*0.14,W*0.82,H*0.52],14,fill=(10,8,20),outline=(255,60,200),width=3)
    txt="STV"; tw=d.textlength(txt,font=big)
    for dx,col in ((-3,(255,0,80)),(3,(0,220,255))): d.text(((W-tw)/2+dx*(1 if t%6<3 else -1),H*0.17),txt,font=big,fill=col)
    d.text(((W-tw)/2,H*0.17),txt,font=big,fill=(255,255,255))
    s="kewl slop, all day"; d.text(((W-d.textlength(s,font=mid))/2,H*0.42-6),s,font=mid,fill=(255,230,120))
    l1="#FellowshipOfTheSlop  •  CH 33"; d.text(((W-d.textlength(l1,font=sm))/2,H*0.68),l1,font=sm,fill=(0,255,170))
    l2="Toolkit started by Milscap · made by #FellowshipOfTheSlop"; d.text(((W-d.textlength(l2,font=sm))/2,H*0.78),l2,font=sm,fill=(230,230,230))
    if t%12<8: d.text((14,H-26),"● REC",font=sm,fill=(255,40,40))
    clock="03:%02d AM"%(33+t//12); d.text((W-90,H-26),clock,font=sm,fill=(200,200,200))
    return np.asarray(im).astype(np.float32)
frames=[]
for t in range(N):
    a=base(t)
    # tracking wobble: shift some rows
    y0=(t*9)%H
    for y in range(y0,min(H,y0+18)): a[y]=np.roll(a[y],random.randint(-10,10),axis=0)
    if t in (0,1,N-2,N-1):  # static burst in/out
        a=a*0.25+np.random.randint(0,255,(H,W,1)).astype(np.float32)*0.75
    a*=np.where(np.arange(H)%2==0,1.0,0.72)[:,None,None]   # scanlines
    yy,xx=np.mgrid[0:H,0:W]; v=1-0.45*(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)/2  # vignette
    a*=v[:,:,None]; a+=np.random.normal(0,6,a.shape)
    frames.append(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert("P",palette=Image.ADAPTIVE,colors=64))
out=sys.argv[1] if len(sys.argv)>1 else "stv_crt_station_id.gif"
stem=out.rsplit(".",1)[0]
frames[0].save(out,save_all=True,append_images=frames[1:],duration=90,loop=0,optimize=True)
Image.fromarray(np.uint8(base(4))).save(stem+"_preview.png")
frames[10].convert("RGB").save(stem+"_keyframe.png")
print(out, os.path.getsize(out))
