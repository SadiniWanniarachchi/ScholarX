import sys,json,os,time,numpy as np
from pcams import P as PC
C={n:dict(p=p,q=q,l=l,f=f) for n,p,q,l,f in PC};N=dict(hero=11,desk=8,shelfA=8,shelfB=8,window=9)
mix=lambda a,b,t:[float(x+(y-x)*t) for x,y in zip(a,b)]
def key(id,mode,stop,name,c,n):return dict(id=id,mode=mode,stop=stop,name=name,p=list(c['p']),q=list(c['q']),l=c['l'],f=list(c['f']),N=n)
def between(a,b,k,tag,mode):
    A,B=C[a],C[b];return [key(f'p_{tag}_{j}',mode,None,None,dict(p=mix(A['p'],B['p'],j/(k+1)),q=mix(A['q'],B['q'],j/(k+1)),l=A['l']+(B['l']-A['l'])*j/(k+1),f=mix(A['f'],B['f'],j/(k+1))),9) for j in range(1,k+1)]
K=[key('p_dark','dark','hero','dark',C['hero'],11),key('p_hero','night','hero','hero',C['hero'],11)]+between('hero','desk',5,'hero_desk','night')
K+=[key('p_'+n,'night',n,n,C[n],N.get(n,6.3)) for n in('desk','essay','research','dissertation','editing','data','presentation','clock','shelfA','shelfB','globe','window')]
K+=[key('p_blue','blue','window','blue',C['window'],9),key('p_dawn','dawn','window','dawn',C['window'],9)]+between('window','hero',3,'dawn_morning','dawn')+[key('p_morning','dawn','hero','morning',C['hero'],11)]
json.dump(K,open('out/pkeys.json','w'),indent=0)
if __name__=='__main__':
    from room import *
    os.makedirs('out/k',exist_ok=True);F=lambda i:f'out/k/{i}'
    todo=[k for k in K if not os.path.exists(F(k['id'])+'.png')];todo.sort(key=lambda k:(['night','dark','blue','dawn'].index(k['mode']),k['stop'] is None and 0));print(len(K),len(todo),flush=True);cur=None
    EX={'night':.95,'dark':.95,'blue':.7,'dawn':.42}
    def exr(p,w,h,idx=False):
        s=bpy.context.scene;v=bpy.context.view_layer;s.camera.data.dof.use_dof=False;s.render.resolution_x,s.render.resolution_y=w,h;s.cycles.samples=1;s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False;s.cycles.filter_width=.01
        if idx:v.use_pass_object_index=True
        else:v.use_pass_z=True
        s.render.image_settings.media_type='MULTI_LAYER_IMAGE';s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);s.cycles.filter_width=1.5;v.use_pass_z=False;v.use_pass_object_index=False
    for k in todo:
        if k['mode']!=cur:build(k['mode']);cur=k['mode'];bpy.context.view_layer.update()
        s=bpy.context.scene;s.render.image_settings.media_type='IMAGE';st=k['stop'] is not None;t=time.time()
        settings(*((972,1728) if st else (675,1200)),(48 if k['id']=='p_essay' else 26) if st else 14,EX[cur]);s.cycles.adaptive_threshold=.035 if st else .06
        c=camera(k['p'],k['q'],k['l'],k['N'],k['f']);s.render.filepath=os.path.abspath(F('ptmp.png'));bpy.ops.render.render(write_still=True)
        exr(F(k['id'])+'.exr',396,704)
        if k['name']=='globe':
            s.render.image_settings.media_type='IMAGE';settings(972,1728,26,EX[cur]);c.data.dof.use_dof=True;m=D.materials['globe'];b=m.node_tree.nodes['Principled BSDF'];ln=b.inputs['Base Color'].links[0];src=ln.from_socket;m.node_tree.links.remove(ln);b.inputs['Base Color'].default_value=(.6,.6,.6,1);s.render.filepath=os.path.abspath(F('p_globe_clay.png'));bpy.ops.render.render(write_still=True);m.node_tree.links.new(src,b.inputs['Base Color'])
            for o in D.objects:o.pass_index=0
            D.objects['globe'].pass_index=1;exr(F('p_globe_matte.exr'),1944,3456,True)
        os.replace(F('ptmp.png'),F(k['id'])+'.png');D.objects.remove(c);print('##',k['id'],round(time.time()-t),flush=True)
