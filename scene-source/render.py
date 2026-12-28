import sys,json,os,numpy as np,time
from cams import S
C=dict((n,(p,q,l)) for n,p,q,l in S)
FO=dict(hero=(.6,.8,1.),desk=(.95,.6,.8),essay=(.42,.32,.8),research=(-.03,.8,.95),dissertation=(.98,.49,.8),editing=(1.15,.45,.8),data=(1.68,.32,.8),presentation=(1.6,.93,.93),clock=(1.245,.945,.87),shelfA=(-2.25,2,1.5),shelfB=(-1.25,2,1.55),globe=(2.45,.1,1.),window=(.8,1.9,1.7))
W=lambda p,q,l:('way',(p,q,l))
# (name|waypoint, light, frames between this and the next)
P=[('hero','night',4),('desk','night',2),('essay','night',4),('research','night',5),('dissertation','night',2),('editing','night',2),('data','night',2),('presentation','night',3),('clock','night',2),
 (W((.45,-.25,1.35),(-.35,1.5,1.25),32),'night',3),('shelfA','night',3),('shelfB','night',2),(W((.75,-1.35,1.5),(1.1,1.0,1.25),30),'night',2),('globe','night',4),('window','night',0),('window','blue',0),('window','dawn',3),('hero','dawn',0)]
def cat(a,b,c,d,t):
    a,b,c,d=map(np.array,(a,b,c,d));return .5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
def info(n):
    if isinstance(n,tuple):p,q,l=n[1];return p,q,l,q,8.
    p,q,l=C[n];return p,q,l,FO[n],{'hero':11,'desk':8,'shelfA':8,'shelfB':8,'globe':6.3,'window':9}.get(n,6.3)
K=[dict(id='hero_dark',mode='dark',stop='hero',**dict(zip('pqlfN',info('hero'))))]
for i,(n,m,k) in enumerate(P):
    a,b,c,d=[info(P[max(0,min(len(P)-1,j))][0]) for j in(i-1,i,i+1,i+2)]
    way=isinstance(n,tuple);K.append(dict(id=f'{i:02d}_{"way" if way else n}_{m}',mode=m,stop=None if way else n,**dict(zip('pqlfN',b))))
    for j in range(1,k+1):
        t=j/(k+1);mm=P[i+1][1]
        g=lambda x:[float(v) for v in np.atleast_1d(cat(a[x],b[x],c[x],d[x],t))]
        K.append(dict(id=f'{i:02d}_{n if not way else "way"}_{m}_{j}',mode=m,stop=None,p=g(0),q=g(1),l=g(2)[0],f=g(3),N=b[4]*(1-t)+c[4]*t))
json.dump(K,open('out/keys.json','w'),indent=0)
if __name__=='__main__':
    from room import *
    os.makedirs('out/k',exist_ok=True);only=sys.argv[1:]
    todo=[k for k in K if not os.path.exists(f'out/k/{k["id"]}.png') and (not only or k['id'] in only)]
    todo.sort(key=lambda k:(0 if k['id'] in('01_desk_night','00_hero_night') else 1,['night','blue','dawn','dark'].index(k['mode']),k['stop'] is not None))
    print(len(K),'keys',len(todo),'todo',flush=True);cur=None;s=None
    if not os.path.exists('out/k/globe_clay.png'):todo.insert(0,dict(next(k for k in K if k['id']=='13_globe_night'),only=1))
    for k in todo:
        if k['mode']!=cur:build(k['mode']);cur=k['mode'];bpy.context.view_layer.update();s=None
        t=time.time();st=k['stop'] is not None;bpy.context.scene.render.image_settings.media_type='IMAGE'
        settings(*((1760,990) if st else (1200,675)),(64 if k['id']=='02_essay_night' else 26) if st else 14,{'night':.95,'dark':.95,'blue':.7,'dawn':.42}[cur]);s=bpy.context.scene;s.cycles.adaptive_threshold=.035 if st else .06
        if not k.get('only'):
            c=camera(k['p'],k['q'],k['l'],k['N'],k['f'])
            s.render.filepath=os.path.abspath('out/k/tmp.png');bpy.ops.render.render(write_still=True);t1=time.time()
            # depth: one clean sample per pixel, everything sharp
            c.data.dof.use_dof=False;s.render.resolution_x,s.render.resolution_y=(704,396);s.cycles.samples=1;s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False;s.cycles.filter_width=.01;bpy.context.view_layer.use_pass_z=True;s.render.image_settings.media_type='MULTI_LAYER_IMAGE';s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.filepath=os.path.abspath(f'out/k/{k["id"]}.exr');bpy.ops.render.render(write_still=True);s.cycles.filter_width=1.5;bpy.context.view_layer.use_pass_z=False
            os.replace('out/k/tmp.png',f'out/k/{k["id"]}.png');D.objects.remove(c);print('##',k['id'],round(t1-t),round(time.time()-t1),flush=True)

        if k['id'].endswith('globe_night') and not os.path.exists('out/k/globe_clay.png'):
            s.render.image_settings.media_type='IMAGE';settings(1760,990,26,.95);c=camera(k['p'],k['q'],k['l'],k['N'],k['f']);m=D.materials['globe'];b=m.node_tree.nodes['Principled BSDF'];ln=b.inputs['Base Color'].links[0];src=ln.from_socket;m.node_tree.links.remove(ln);b.inputs['Base Color'].default_value=(.6,.6,.6,1)
            s.render.filepath=os.path.abspath('out/k/globe_clay.png');bpy.ops.render.render(write_still=True);m.node_tree.links.new(src,b.inputs['Base Color'])
            for o in D.objects:o.pass_index=0
            D.objects['globe'].pass_index=1;c.data.dof.use_dof=False;s.render.resolution_x,s.render.resolution_y=(3520,1980);s.cycles.samples=1;s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False;s.cycles.filter_width=.01;bpy.context.view_layer.use_pass_object_index=True;s.render.image_settings.media_type='MULTI_LAYER_IMAGE';s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.filepath=os.path.abspath('out/k/globe_matte.exr');bpy.ops.render.render(write_still=True);bpy.context.view_layer.use_pass_object_index=False;D.objects.remove(c);print('## clay',flush=True)
