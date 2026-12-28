import bpy,math,random,os
from mathutils import Vector,Matrix,Euler
A=os.path.abspath('assets');TX=os.path.abspath('tx')
D=bpy.data
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def link(o): bpy.context.scene.collection.objects.link(o);return o
def img(p,data=False):
    i=D.images.load(p,check_existing=True)
    if data:i.colorspace_settings.name='Non-Color'
    return i
def mat(name,color=None,tex=None,scale=1,rough=.5,metal=0,tint=None,bump=.5,coat=0,rmul=1,coords='Generated',box=True,sheen=0,emit=None,estr=0):
    m=D.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    if sheen:b.inputs['Sheen Weight'].default_value=sheen
    if color:b.inputs['Base Color'].default_value=(*color,1)
    if emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=estr
    if tex:
        c=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');s=scale if hasattr(scale,'__len__') else (scale,)*3;mp.inputs['Scale'].default_value=s;l.new(c.outputs[coords],mp.inputs[0])
        def t(f,data):
            p=f'{A}/t/{tex}/{f}.jpg'
            if not os.path.exists(p):return None
            x=n.new('ShaderNodeTexImage');x.image=img(p,data)
            if box:x.projection='BOX';x.projection_blend=.2
            l.new(mp.outputs[0],x.inputs[0]);return x
        x=t('Diffuse',False) or t(next(q[:-4] for q in sorted(os.listdir(f'{A}/t/{tex}')) if 'iff' in q or 'col' in q.lower()),False)
        if tint:
            mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;l.new(x.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*tint,1);l.new(mx.outputs[2],b.inputs['Base Color'])
        else:l.new(x.outputs[0],b.inputs['Base Color'])
        r=t('Rough',True)
        if r:
            q=n.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=rmul;l.new(r.outputs[0],q.inputs[0]);l.new(q.outputs[0],b.inputs['Roughness'])
        h=t('Displacement',True)
        if h and bump:
            u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.004;l.new(h.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal'])
    return m
def imgmat(name,p,rough=.8,trans=0):
    m=D.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];x=n.new('ShaderNodeTexImage');x.image=img(p);l.new(x.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.25;return m
def box(name,size,loc,m,bev=.004,rot=(0,0,0)):
    import bmesh
    me=D.meshes.new(name);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(size)*.4),segments=2,affect='EDGES',profile=.6)
    bm.to_mesh(me);bm.free();o=link(D.objects.new(name,me));o.location=loc;o.rotation_euler=rot;me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    me.set_sharp_from_angle(angle=.6);return o
def mesh(name,v,f,m,smooth=True,uv=None):
    me=D.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m)
    if uv:
        u=me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices:u.data[li].uv=uv[me.loops[li].vertex_index]
    for p in me.polygons:p.use_smooth=smooth
    me.update();return link(D.objects.new(name,me))
def lathe(name,prof,m,seg=48,loc=(0,0,0)):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in prof:v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for j in range(n-1):
            a=i*n+j;b=((i+1)%seg)*n+j;f.append((a,b,b+1,a+1))
    o=mesh(name,v,f,m);o.location=loc;o.data.set_sharp_from_angle(angle=.7);return o
def model(a,loc=(0,0,0),rot=0,s=1,tint=None):
    before=set(D.objects);bpy.ops.import_scene.gltf(filepath=f'{A}/m/{a}/{a}.gltf');new=[o for o in D.objects if o not in before]
    r=link(D.objects.new('R_'+a,None))
    for o in new:
        if o.parent is None:o.parent=r
    r.location=loc;r.rotation_euler=(0,0,rot);r.scale=(s,)*3
    return r,[o for o in new if o.type=='MESH']
def light(kind,name,loc,energy,color,size=.1,target=None,**k):
    L=D.lights.new(name,kind);L.energy=energy;L.color=color
    if kind=='AREA':L.size=size
    elif kind!='SUN':L.shadow_soft_size=size
    else:L.angle=size
    for a,b in k.items():setattr(L,a,b)
    o=link(D.objects.new(name,L));o.location=loc
    if target is not None:o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def rise(u):return .006+.024*math.sin(math.pi*min(1,u**.62))**.8*(1-.35*u)+.010*(1-u)
def openbook(loc,rot,w=.165,h=.235):
    r=link(D.objects.new('book',None));edge=mat('edge',(.80,.73,.58),rough=.9)
    n=e=None
    m=edge.node_tree;wv=m.nodes.new('ShaderNodeTexWave');wv.bands_direction='Z';wv.inputs['Scale'].default_value=90;wv.inputs['Distortion'].default_value=1.2;tc=m.nodes.new('ShaderNodeTexCoord');m.links.new(tc.outputs['Generated'],wv.inputs[0]);cr=m.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.42,.34,.22,1);cr.color_ramp.elements[1].color=(.83,.76,.6,1);m.links.new(wv.outputs[1],cr.inputs[0]);m.links.new(cr.outputs[0],m.nodes['Principled BSDF'].inputs['Base Color'])
    lea=mat('bookcover',tex='brown_leather',scale=3,tint=(.55,.16,.12),bump=.6,rmul=.8);k=36
    for sd,t in((-1,'left'),(1,'right')):
        v=[];uv=[];f=[]
        for i in range(k+1):
            u=i/k
            for j in(0,1):v.append((sd*u*w,(j-.5)*h,rise(u)*w/.165));uv.append((u if sd>0 else 1-u,j))
        for i in range(k):
            a=i*2;q=(a,a+2,a+3,a+1);f.append(q if sd>0 else q[::-1])
        o=mesh('pg',v,f,imgmat('pg'+t,f'{TX}/{t}.png'),uv=uv);o.parent=r
        # block sides
        v=[];f=[]
        for i in range(k+1):
            u=i/k
            for j in(0,1):v+= [(sd*u*w*.998,(j-.5)*h*.998,rise(u)*w/.165-.0004),(sd*u*w*.998,(j-.5)*h*.998,0)]
        for i in range(k):
            for j in(0,1):a=i*4+j*2;f.append((a,a+1,a+5,a+4))
        a=k*4;f.append((a,a+1,a+3,a+2));o=mesh('blk',v,f,edge,False);o.parent=r
        o=box('cov',(w+.006,h+.012,.004),(sd*(w+.006)/2,0,-.002),lea,.0015);o.parent=r
    r.location=loc;r.rotation_euler=(0,0,rot);return r
def sheet(loc,rot,tex,w=.21,h=.297,curl=.006,seed=0):
    k=16;v=[];uv=[];f=[]
    for i in range(k+1):
        for j in range(k+1):
            x,y=i/k-.5,j/k-.5;z=curl*(abs(x*2)**3*(.5+.5*math.sin(seed+y*4))+abs(y*2)**4*.6*(.5+.5*math.cos(seed*2+x*3)));v.append((x*w,y*h,z));uv.append((i/k,j/k))
    for i in range(k):
        for j in range(k):a=i*(k+1)+j;f.append((a,a+k+1,a+k+2,a+1))
    o=mesh('sheet',v,f,imgmat('sh'+str(seed),tex),uv=uv);o.location=loc;o.rotation_euler=(0,0,rot);return o
COL=[(.085,.012,.012),(.012,.022,.055),(.012,.036,.022),(.10,.045,.018),(.030,.016,.011),(.13,.075,.033),(.045,.008,.020),(.010,.030,.038),(.16,.105,.055),(.018,.018,.018),(.06,.028,.014)]
def bookmat():
    m=mat('spines',tex='fabric_leather_02',scale=6,bump=.35);n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    at=n.new('ShaderNodeAttribute');at.attribute_type='OBJECT';at.attribute_name='col'
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Generated'],sp.inputs[0])
    # gilt bands across the spine
    ramp=n.new('ShaderNodeValToRGB');cr=ramp.color_ramp;cr.interpolation='CONSTANT';cr.elements[0].color=(0,0,0,1);cr.elements[1].position=.995;cr.elements[1].color=(0,0,0,1)
    for p,c in((.08,1),(.092,0),(.105,1),(.111,0),(.70,1),(.712,0),(.74,1),(.80,0),(.828,1),(.84,0),(.905,1),(.915,0)):
        e=cr.elements.new(p);e.color=(c,c,c,1)
    l.new(sp.outputs['Z'],ramp.inputs[0])
    lt=n.new('ShaderNodeMath');lt.operation='LESS_THAN';lt.inputs[1].default_value=.09;l.new(sp.outputs['Y'],lt.inputs[0]);mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(ramp.outputs[0],mu.inputs[0]);l.new(lt.outputs[0],mu.inputs[1]);gi=n.new('ShaderNodeAttribute');gi.attribute_type='OBJECT';gi.attribute_name='gilt';m2=n.new('ShaderNodeMath');m2.operation='MULTIPLY';l.new(mu.outputs[0],m2.inputs[0]);l.new(gi.outputs['Fac'],m2.inputs[1])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';l.new(m2.outputs[0],mx.inputs[0]);l.new(at.outputs['Color'],mx.inputs[6]);mx.inputs[7].default_value=(.75,.48,.17,1);l.new(mx.outputs[2],b.inputs['Base Color']);l.new(m2.outputs[0],b.inputs['Metallic']);b.inputs['Coat Weight'].default_value=.15;return m
def bookmesh(t,d,h,m,pm):
    # spine faces -Y
    v=[];f=[];k=7
    P=[(-t/2+t*i/(k-1),-d/2-.22*t*math.sin(math.pi*i/(k-1))*.8) for i in range(k)]+[(t/2,d/2),(t/2-.003,d/2),(t/2-.003,-d/2+.004),(-t/2+.003,-d/2+.004),(-t/2+.003,d/2),(-t/2,d/2)]
    n=len(P)
    for z in(0,h):v+=[(x,y,z) for x,y in P]
    for i in range(n):f.append((i,(i+1)%n,(i+1)%n+n,i+n))
    top=list(range(n,2*n));f.append(top);f.append(list(range(n))[::-1])
    me=D.meshes.new('bk');b0=len(v);z0,z1=.004,h-.005;x=t/2-.003;y0,y1=-d/2+.004,d/2-.004
    v+=[(-x,y0,z0),(x,y0,z0),(x,y1,z0),(-x,y1,z0),(-x,y0,z1),(x,y0,z1),(x,y1,z1),(-x,y1,z1)]
    q=[(4,5,6,7),(2,3,7,6),(0,3,2,1)];nf=len(f);f+=[tuple(b0+i for i in a) for a in q]
    me.from_pydata(v,[],f);me.materials.append(m);me.materials.append(pm)
    for i,p in enumerate(me.polygons):p.material_index=1 if i>=nf else 0;p.use_smooth=i<k-1
    me.update();return me
def shelfrow(x0,x1,y,z,maxh,m,pm,rng,cache,lean=True):
    x=x0+.01
    while x<x1-.02:
        g=rng.random()
        run=rng.randint(4,11) if g<.35 else 1;h=min(maxh-.02,rng.choice([.2,.22,.235,.25,.27,.3]));t=rng.choice([.018,.024,.03,.036,.045,.055]);d=rng.choice([.15,.17,.19]);col=rng.choice(COL);gl=rng.random()
        for _ in range(run):
            if x+t>x1:break
            key=(t,d,h)
            if key not in cache:cache[key]=bookmesh(t,d,h,m,pm)
            o=link(D.objects.new('b',cache[key]));o.location=(x+t/2,y+rng.uniform(-.012,.012),z);j=rng.uniform(.75,1.25);o['col']=[c*j for c in col];o['gilt']=1. if gl>.35 else 0.
            if run==1 and rng.random()<.07 and lean:o.rotation_euler=(0,rng.uniform(.06,.14),0);x+=h*.12
            x+=t+.0012
        if rng.random()<.06:x+=rng.uniform(.04,.13)
def arch(cx,z0,w,h,n=28):
    r=w/2;s=h-r;return [(cx-r,z0)]+[(cx-r*math.cos(math.pi*i/n),z0+s+r*math.sin(math.pi*i/n)) for i in range(n+1)]+[(cx+r,z0)]
