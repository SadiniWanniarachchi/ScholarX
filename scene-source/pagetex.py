# Printed pages for the manuscript, drawn with real type
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random,subprocess,os,glob
F='/home/claude/tools/node_modules/@fontsource/'
os.chdir('/home/claude/tools');subprocess.run('npm i --no-audit --no-fund @fontsource/eb-garamond @fontsource/instrument-serif @fontsource/caveat >/dev/null 2>&1',shell=True)
os.chdir('/home/claude/blend')
from fontTools.ttLib import TTFont
def ttf(src,name):
    p=f'tx/{name}.ttf'
    if not os.path.exists(p):
        f=TTFont(src);f.flavor=None;f.save(p)
    return p
R=ttf(F+'eb-garamond/files/eb-garamond-latin-400-normal.woff2','g');I=ttf(F+'eb-garamond/files/eb-garamond-latin-400-italic.woff2','gi');B=ttf(F+'eb-garamond/files/eb-garamond-latin-600-normal.woff2','gb');H=ttf(F+'instrument-serif/files/instrument-serif-latin-400-normal.woff2','is');C=ttf(F+'caveat/files/caveat-latin-600-normal.woff2','cv')
f=lambda p,s:ImageFont.truetype(p,s)
W,HH=1500,2060;INK=(10,8,8)
def wrap(d,t,font,w):
    o=[];l=''
    for x in t.split():
        if d.textlength(l+x,font=font)>w:o.append(l.strip());l=''
        l+=x+' '
    return o+[l.strip()]
def para(d,t,x,y,w,font,lead,just=True):
    L=wrap(d,t,font,w)
    for i,l in enumerate(L):
        ws=l.split()
        if just and i<len(L)-1 and len(ws)>1:
            gap=(w-sum(d.textlength(a,font=font) for a in ws))/(len(ws)-1);cx=x
            for a in ws:d.text((cx,y),a,font=font,fill=INK);cx+=d.textlength(a,font=font)+gap
        else:d.text((x,y),l,font=font,fill=INK)
        y+=lead
    return y
def page(name,fn):
    im=Image.new('RGB',(W,HH),(214,204,180));d=ImageDraw.Draw(im);fn(d,im);im=im.filter(ImageFilter.GaussianBlur(.6));im.save(f'tx/{name}.png')
body="The survey comes first, because it tells us how many students are affected. The interviews follow, because they tell us why. Taken together they answer a question that neither could settle alone. Each stage was planned so that its result would shape the next, and so that a reader could repeat it from this page."
b2="Three themes appear in the transcripts. The first is time: students describe the same week in very different ways. The second is confidence, which rises with feedback and falls with silence. The third is place. Most of the work reported here was done at a kitchen table, after midnight, by one small lamp."
def left(d,im):
    d.text((W/2,130),'CHAPTER THREE',font=f(R,34),fill=INK,anchor='mm');d.text((W/2,330),'Methodology',font=f(H,150),fill=INK,anchor='mm');d.line((W/2-60,450,W/2+60,450),fill=INK,width=3)
    y=para(d,body,180,540,W-360,f(R,50),70);y=para(d,b2,180,y+40,W-360,f(R,50),70);para(d,'What follows sets out the sample, the instruments and the limits of both.',180,y+40,W-360,f(R,50),70)
    d.text((W/2,HH-110),'42',font=f(R,40),fill=INK,anchor='mm')
def right(d,im):
    d.text((180,200),'3.1  Design of the study',font=f(B,62),fill=INK)
    y=para(d,b2,180,320,W-360,f(R,50),70);y0=y+40
    d.rectangle((176,y0+6,W-230,y0+62),fill=(232,170,62));y=para(d,'Interviews then help to explain the survey results',180,y0,W-360,f(R,50),70,False)
    y=para(d,'(Creswell, 2014), which suits a question that asks both how many and why. '+body,180,y,W-360,f(R,50),70)
    im2=Image.new('RGBA',(700,160),(0,0,0,0));ImageDraw.Draw(im2).text((0,20),'good. cite the page?',font=f(C,84),fill=(176,38,40,255));im2=im2.rotate(5,expand=True);im.paste(im2,(760,y+20),im2)
    d.text((W/2,HH-110),'43',font=f(R,40),fill=INK,anchor='mm')
page('left',left);page('right',right)
def notes(d,im):
    d.rectangle((0,0,W,HH),fill=(214,210,198))
    for i in range(24):d.line((0,220+i*78,W,220+i*78),fill=(190,205,220),width=3)
    y=130
    for t in ['Essay brief','2,500 words, Harvard','due FRIDAY 9am !!','','- compare two theories','- use 12+ sources','- rubric p.4: critical analysis = 40%','','ask about the case study?','','where do I even start']:
        d.text((130,y),t,font=f(C,104 if y==130 else 88),fill=(4,14,66),stroke_width=2,stroke_fill=(4,14,66));y+=156
page('notes',notes)
print('ok')
