# Key frames -> small web pictures + depth maps + the route file
import json,os,sys,numpy as np,cv2
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import OpenEXR
from PIL import Image
O='/home/claude/sx/public/scene/';K=json.load(open('out/keys.json'));out=[];tot=0;pend=[]
prev=os.environ.get('PREVIEW')
NAME={'hero_dark':'dark','17_hero_dawn':'morning'}
def nm(k):
    if k['id'] in NAME:return NAME[k['id']]
    if not k['stop']:return None
    if k['stop']=='window':return {'night':'window','blue':'blue','dawn':'dawn'}[k['mode']]
    if k['stop']=='hero' and k['mode']=='dawn':return 'morning'
    return k['stop']
def cam(k,w,h):
    a=np.array(k['q'])-k['p'];a/=np.linalg.norm(a);rt=np.cross(a,(0,0,1));rt/=np.linalg.norm(rt);up=np.cross(rt,a);L=k['l'][0] if isinstance(k['l'],list) else k['l']
    def f(x):
        d=np.array(x)-k['p'];z=d@a;return ((d@rt)/z*L/18*.5+.5)*w,(.5-(d@up)/z*L/18*.5*w/h)*h,z
    return f
def sunny(im,k):
    # the rising sun: warm disc with a soft bloom over the glazing bars
    if k['mode']!='dawn':return im
    s=np.array((.36,1,.215));s/=np.linalg.norm(s);x,y,z=cam(k,*im.size)(np.array((.95,2.2,1.9))+s*70)
    if z<0 or not(0<x<im.width and 0<y<im.height):return im
    A=np.asarray(im).astype(np.float32)/255;m=float(A[int(y)-3:int(y)+4,int(x)-3:int(x)+4].mean());m=min(1,max(0,(m-.6)/.25));Y,X=np.mgrid[0:im.height,0:im.width];r=np.hypot(X-x,Y-y)/im.width
    core=np.exp(-(r/.020)**2)*.95;g=np.exp(-(r/.055)**2)*.50+np.exp(-r/.085)*.34;col=np.array((1,.60,.24));A=1-(1-A)*(1-np.clip(g[...,None]*col*m,0,1));A=A*(1-core[...,None]*m)+np.array((1,.90,.66))*core[...,None]*m
    return Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8))
R=lambda v,n=5:[round(float(x),n) for x in v]
for k in K:
    p=f"out/k/{k['id']}"
    if not os.path.exists(p+'.png') or not os.path.exists(p+'.exr'):
        if prev:
            if nm(k) and out:e=dict(out[-1]);e['name']=nm(k);out.append(e)
            elif nm(k):pend.append(nm(k))
            continue
        sys.exit('missing '+k['id'])
    z=next(v for P in OpenEXR.File(p+'.exr').parts for n,v in P.channels.items() if n.endswith('.Z')).pixels.astype(np.float32);z=np.clip(z,.05,70);z[z>16]=45
    # the pane itself catches a few rays: treat whatever lies exactly in its plane as the view outside
    a=np.array(k['q'])-k['p'];a/=np.linalg.norm(a);rt=np.cross(a,(0,0,1));rt/=np.linalg.norm(rt);up=np.cross(rt,a);L=k['l'][0] if isinstance(k['l'],list) else k['l'];hh,ww=z.shape
    X=((np.arange(ww)+.5)/ww*2-1)*18/L;Y=(1-(np.arange(hh)+.5)/hh*2)*18/L*hh/ww
    wy=k['p'][1]+z*(a[1]+X[None,:]*rt[1]+Y[:,None]*up[1]);z[np.abs(wy-2.45)<.009]=45
    inv=1/z;q=cv2.dilate(inv,np.ones((3,3)));near,far=float(q.max())*1.002,float(1/46)  # nearest wins, so edges move with the object in front
    r=(q-far)/(near-far);g=cv2.dilate(q,np.ones((3,3)))-cv2.erode(q,np.ones((3,3)));lap=np.abs(cv2.Laplacian(q,cv2.CV_32F,ksize=1));jump=np.minimum(g,lap*1.5)/q
    sure=np.clip(1-(jump-.05)/.10,0,1);sure=cv2.GaussianBlur(sure,(3,3),0)
    I=np.zeros((*z.shape,3),np.uint8);I[...,0]=np.round(r*255);I[...,1]=np.round(sure*15)*17
    s=f"{O}{k['id']}_d.webp";Image.fromarray(I).save(s,lossless=True,quality=100,method=6)
    c=f"{O}{k['id']}.webp";sunny(Image.open(p+'.png').convert('RGB'),k).save(c,quality=84 if k['stop'] else 76,method=6);tot+=os.path.getsize(s)+os.path.getsize(c)
    a=np.array(k['q'])-k['p'];a/=np.linalg.norm(a);rt=np.cross(a,(0,0,1));rt/=np.linalg.norm(rt);f=np.array(k['f'])-k['p'];x=.5+.5*(f@rt)/(f@a)/(18/k['l'][0] if isinstance(k['l'],list) else 18/k['l'])
    e=dict(id=k['id'],p=R(k['p']),q=R(k['q']),f=R(k['f']),l=round(float(k['l']),4),near=round(near,5),far=round(far,5),at=round(float(np.clip(x,0,1)),3));n=nm(k)
    if n:e['name']=n
    for q in pend:out.append(dict(e,name=q))
    pend=[];out.append(e)
open('/home/claude/sx/src/scene/keys.json','w').write('[\n'+',\n'.join('  '+json.dumps(e) for e in out)+'\n]\n');print(len(out),'keys',round(tot/1e6,2),'MB')
if os.path.exists('out/k/globe_clay.png'):
    m=next(v for P in OpenEXR.File('out/k/globe_matte.exr').parts for n,v in P.channels.items() if 'Index' in n or 'Index' in P.name()).pixels;m=cv2.resize((m>.5).astype(np.float32)*255,(1760,990),interpolation=cv2.INTER_AREA).astype(np.uint8)
    c=Image.open('out/k/globe_clay.png').convert('RGB');c.putalpha(Image.fromarray(m));b=c.getchannel('A').getbbox();print('globe box',b)
    bg=Image.new('RGB',c.size);a=np.array(c);a[a[...,3]==0]=0;Image.fromarray(a).save(O+'globe_clay.webp',quality=86,alpha_quality=95,method=6)
Image.open('tx/map.png').convert('RGB').save(O+'map.webp',quality=74,method=6);print({f:os.path.getsize(O+f)//1024 for f in('map.webp','globe_clay.webp') if os.path.exists(O+f)})

# still version of the clock, with hands at a quarter to four
from PIL import ImageDraw
k=next(k for k in K if k['id']=='08_clock_night');im=Image.open('out/k/08_clock_night.png').convert('RGB');S=3;ov=Image.new('L',(1760*S,990*S));d=ImageDraw.Draw(ov);f=cam(k,1760*S,990*S);C=np.array((1.2452,.9485,.874));ex=np.array((np.cos(-.1),np.sin(-.1),0))
def hand(L,w,ang,o=(0,0)):
    q=[(-.5*w,-.16*L),(.5*w,-.16*L),(.5*w,.45*L),(1.3*w,.6*L),(.45*w,.74*L),(0,L),(-.45*w,.74*L),(-1.3*w,.6*L),(-.5*w,.45*L)]
    return [f(C+ex*(u*np.cos(ang)+v*np.sin(ang)+o[0])+np.array((0,0,1))*(v*np.cos(ang)-u*np.sin(ang)+o[1]))[:2] for u,v in q]
A=np.asarray(im).astype(np.float32);
for o,al in(((.0017,-.0021),.34),((0,0),1)):
    ov=Image.new('L',(1760*S,990*S));d=ImageDraw.Draw(ov);d.polygon(hand(.041,.0024,2*np.pi*47/60,o),255);d.polygon(hand(.0275,.0032,2*np.pi*(3+47/60)/12,o),255);m=np.asarray(ov.resize((1760,990),Image.LANCZOS)).astype(np.float32)[...,None]/255*al;A=A*(1-m)+np.array((18,12,8))*m
Image.fromarray(A.astype(np.uint8)).save(O+'clock_still.webp',quality=84,method=6)
