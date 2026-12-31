# Portrait key frames for phones -> web pictures, depth maps and src/scene/keys-phone.json
import json,os,sys,numpy as np,cv2,OpenEXR
from PIL import Image,ImageDraw
O='/home/claude/sx/public/scene/';K=json.load(open('out/pkeys.json'));prev=os.environ.get('PREVIEW');out=[];tot=0;pend=[]
R=lambda v,n=5:[round(float(x),n) for x in v]
def frame(k):
    a=np.array(k['q'],float)-k['p'];a/=np.linalg.norm(a);rt=np.cross(a,(0,0,1));rt/=np.linalg.norm(rt);return a,rt,np.cross(rt,a)
def proj(k,w,h):  # the lens is measured on the long side, which is the height
    a,rt,up=frame(k)
    def f(x):
        d=np.array(x)-k['p'];z=d@a;return ((d@rt)/z*k['l']/18*.5*h/w+.5)*w,(.5-(d@up)/z*k['l']/18*.5)*h,z
    return f
def light(im,k):
    A=np.asarray(im).astype(np.float32)/255;h,w=A.shape[:2]
    if k['id']=='p_data':  # the window's reflection on the varnish outshines the chart: hold it back and warm it
        y0,y1=int(h*.478),int(h*.575);R=A[y0:y1];L=R.max(2,keepdims=True);base=cv2.GaussianBlur(R,(0,0),w*.05);wood=np.minimum(R,np.median(R,axis=(0,1))*1.0);m=np.clip((L-.34)/.22,0,1);m=cv2.GaussianBlur(m,(0,0),w*.006)[...,None]
        A=A.copy();A[y0:y1]=R*(1-m)+(wood+np.array((.30,.17,.07))*np.clip(L-.3,0,1))*m
    # bloom: bright things glow a little into the dark around them
    L=A.max(2,keepdims=True);B=A*np.clip((L-.72)/.28,0,1);s=cv2.resize(B,(w//4,h//4),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(s,(0,0),w/4*.012)*.30+cv2.GaussianBlur(s,(0,0),w/4*.045)*.34;g=cv2.resize(g,(w,h),interpolation=cv2.INTER_LINEAR);A=1-(1-A)*(1-np.clip(g*(1,.86,.68),0,.9))
    if k['mode']=='dawn':
        A=np.clip(A*np.array((1.09,.96,.80)),0,1);d=np.array((.36,1,.215));d/=np.linalg.norm(d);x,y,z=proj(k,w,h)(np.array((.95,2.2,1.9))+d*70)
        if z>0 and 0<x<w and 0<y<h:
            m=float(A[max(0,int(y)-3):int(y)+4,max(0,int(x)-3):int(x)+4].mean());m=min(1,max(0,(m-.55)/.25));Y,X=np.mgrid[0:h,0:w];q=np.hypot(X-x,Y-y)/h;core=np.exp(-(q/.017)**2)*.95;g=np.exp(-(q/.05)**2)*.5+np.exp(-q/.08)*.32;A=1-(1-A)*(1-np.clip(g[...,None]*np.array((1,.60,.24))*m,0,1));A=A*(1-core[...,None]*m)+np.array((1,.90,.66))*core[...,None]*m
    return Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8))
for k in K:
    p='out/k/'+k['id'];ok=os.path.exists(p+'.png') and os.path.exists(p+'.exr')
    if not ok:
        if not prev:sys.exit('missing '+k['id'])
        if k['name']:
            if out:out.append(dict(out[-1],name=k['name']))
            else:pend.append(k['name'])
        continue
    if not os.path.exists(O+k['id']+'.webp') or not prev:
        z=next(v for P in OpenEXR.File(p+'.exr').parts for n,v in P.channels.items() if n.endswith('.Z')).pixels.astype(np.float32);z=np.clip(z,.05,70);z[z>16]=45;h,w=z.shape;a,rt,up=frame(k);X=((np.arange(w)+.5)/w*2-1)*18/k['l']*w/h;Y=(1-(np.arange(h)+.5)/h*2)*18/k['l'];wy=k['p'][1]+z*(a[1]+X[None,:]*rt[1]+Y[:,None]*up[1]);z[np.abs(wy-2.45)<.009]=45
        q=cv2.dilate(1/z,np.ones((3,3)));near,far=float(q.max())*1.002,1/46;g=cv2.dilate(q,np.ones((3,3)))-cv2.erode(q,np.ones((3,3)));lap=np.abs(cv2.Laplacian(q,cv2.CV_32F,ksize=1));sure=cv2.GaussianBlur(np.clip(1-(np.minimum(g,lap*1.5)/q-.05)/.10,0,1),(3,3),0)
        I=np.zeros((h,w,3),np.uint8);I[...,0]=np.round((q-far)/(near-far)*255);I[...,1]=np.round(sure*15)*17;Image.fromarray(I).save(O+k['id']+'_d.webp',lossless=True,quality=100,method=6);json.dump([near,far],open(p+'.nf','w'))
        light(Image.open(p+'.png').convert('RGB'),k).save(O+k['id']+'.webp',quality=82 if k['stop'] else 74,method=6)
    near,far=json.load(open(p+'.nf'));tot+=os.path.getsize(O+k['id']+'.webp')+os.path.getsize(O+k['id']+'_d.webp')
    e=dict(id=k['id'],p=R(k['p']),q=R(k['q']),f=R(k['f']),l=round(k['l'],4),near=round(near,5),far=round(far,5))
    if k['name']:e['name']=k['name']
    for n in pend:out.append(dict(e,name=n))
    pend=[];out.append(e)
open('/home/claude/sx/src/scene/keys-phone.json','w').write('[\n'+',\n'.join('  '+json.dumps(e) for e in out)+'\n]\n');print(len(out),'phone keys',round(tot/1e6,2),'MB')
if os.path.exists('out/k/p_globe_clay.png'):
    m=next(v for P in OpenEXR.File('out/k/p_globe_matte.exr').parts for n,v in P.channels.items() if 'Index' in n or 'Index' in P.name()).pixels;m=cv2.resize((m>.5).astype(np.float32)*255,(972,1728),interpolation=cv2.INTER_AREA).astype(np.uint8);a=np.dstack([np.array(Image.open('out/k/p_globe_clay.png').convert('RGB')),m]);a[m==0]=0;Image.fromarray(a).save(O+'p_globe_clay.webp',quality=86,alpha_quality=95,method=6)
if os.path.exists('out/k/p_clock.png'):  # with hands, for when movement is off
    k=next(k for k in K if k['id']=='p_clock');A=np.asarray(light(Image.open('out/k/p_clock.png').convert('RGB'),k)).astype(np.float32);S=3;f=proj(k,972*S,1728*S);C=np.array((1.2452,.9485,.874));ex=np.array((np.cos(-.1),np.sin(-.1),0))
    def hand(L,w,an,o):return [f(C+ex*(u*np.cos(an)+v*np.sin(an)+o[0])+np.array((0,0,1))*(v*np.cos(an)-u*np.sin(an)+o[1]))[:2] for u,v in [(-.5*w,-.16*L),(.5*w,-.16*L),(.5*w,.45*L),(1.3*w,.6*L),(.45*w,.74*L),(0,L),(-.45*w,.74*L),(-1.3*w,.6*L),(-.5*w,.45*L)]]
    for o,al in(((.0017,-.0021),.34),((0,0),1)):
        ov=Image.new('L',(972*S,1728*S));d=ImageDraw.Draw(ov);d.polygon(hand(.041,.0024,2*np.pi*47/60,o),255);d.polygon(hand(.0275,.0032,2*np.pi*(3+47/60)/12,o),255);m=np.asarray(ov.resize((972,1728),Image.LANCZOS)).astype(np.float32)[...,None]/255*al;A=A*(1-m)+np.array((18,12,8))*m
    Image.fromarray(A.astype(np.uint8)).save(O+'p_clock_still.webp',quality=82,method=6)
Image.open('tx/map.png').convert('RGB').resize((2048,1024),Image.LANCZOS).save(O+'p_map.webp',quality=78,method=6)
for n,mode in(('night','night'),('dawn','dawn')):  # the view outside, without the window
    if os.path.exists(f'out/k/p_plate_{n}.png'):light(Image.open(f'out/k/p_plate_{n}.png').convert('RGB'),dict(id='plate',mode=mode,p=[.95,-2.3,1.62],q=[.95,2.0,1.62],l=18/.55)).save(O+f'p_out_{n}.webp',quality=84,method=6)
