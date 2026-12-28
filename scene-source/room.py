import sys,random;sys.path.insert(0,'.')
from lib3 import *
WX,WW,WH,WZ=.95,1.75,2.75,.55   # window centre x, width, height, sill
YB=2.2;H=3.7;DX,DY,DZ=.95,.62,.78
def clock(x,y,z):
    r,ob=model('mantel_clock_01',(x,y,z),-.10,1.0);bpy.context.view_layer.update()
    b=next(o for o in ob if 'glass' not in o.name);g=next(o for o in ob if 'glass' in o.name)
    import bmesh
    bm=bmesh.new();bm.from_mesh(b.data);bm.verts.ensure_lookup_table();seen=set();gc=sum((g.matrix_world@Vector(c) for c in g.bound_box),Vector())/8;kill=[]
    for v in bm.verts:
        if v.index in seen:continue
        st=[v];comp=[]
        seen.add(v.index)
        while st:
            a=st.pop();comp.append(a)
            for e in a.link_edges:
                q=e.other_vert(a)
                if q.index not in seen:seen.add(q.index);st.append(q)
        P=[b.matrix_world@a.co for a in comp];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)];c=[(lo[i]+hi[i])/2 for i in range(3)];d=[hi[i]-lo[i] for i in range(3)]
        if abs(c[0]-gc.x)<.05 and abs(c[2]-gc.z)<.05 and max(d)<.06:
            print('HAND',len(comp),[round(q,4) for q in c],[round(q,4) for q in d])
            if max(d)>.02:kill+=comp
    bmesh.ops.delete(bm,geom=kill,context='VERTS');bm.to_mesh(b.data);bm.free();D.objects.remove(g);print('DIAL',[round(q,4) for q in gc])
def build(mode='night',book='open'):
    reset();rng=random.Random(4)
    wood=mat('wood',tex='dark_wood',scale=(1.1,1.1,1.1),tint=(.42,.27,.18),bump=.4,rmul=.72,coat=.25,coords='Object');wood2=mat('wood2',tex='dark_wood',scale=(1.3,1.3,1.3),tint=(.95,.42,.24),bump=.25,rmul=.62,coat=.45,coords='Object')
    floor=mat('floor',tex='herringbone_parquet',scale=.75,tint=(.40,.27,.18),bump=.5,rmul=.55,coat=.2,coords='Object',box=False);wall=mat('wall',tex='painted_plaster_wall',scale=.5,tint=(.10,.16,.14),bump=.3,coords='Object')
    leather=mat('leather',tex='brown_leather',scale=2.2,tint=(.16,.30,.20),bump=.5,rmul=.75,coords='Object');brass=mat('brass',(.78,.50,.18),rough=.24,metal=1);paper=mat('pp',(.74,.66,.5),rough=.95)
    mesh('floor',[(-4.5,-6,0),(4.5,-6,0),(4.5,YB+.4,0),(-4.5,YB+.4,0)],[(0,1,2,3)],floor)
    mesh('ceil',[(-4.5,-6,H),(4.5,-6,H),(4.5,YB+.4,H),(-4.5,YB+.4,H)],[(0,3,2,1)],wall)
    for s in(-1,1):box('side',(.1,9,H),(s*4.1,-2,H/2),wall,0)
    mesh('front',[(-4.5,-6,0),(4.5,-6,0),(4.5,-6,H),(-4.5,-6,H)],[(0,1,2,3)],wall)
    # back wall with an arched opening
    A1=arch(WX,WZ,WW,WH);n=len(A1);outer=[]
    y=YB+.02
    v=[(x,y,z) for x,z in A1]+[(x,y+.36,z) for x,z in A1];f=[(i,i+1,i+1+n,i+n) for i in range(n-1)];mesh('reveal',v,f,wood)
    v=[(x,y,z) for x,z in A1];top=[]
    for x,z in A1:top.append((min(max(x,WX-WW/2),WX+WW/2),y,H))
    v+=top;f=[(i,i+n,i+1+n,i+1) for i in range(n-1)];mesh('over',v,f,wall)
    box('wl',(WX-WW/2+4.5,.02,H),((WX-WW/2-4.5)/2,y+.01,H/2),wall,0);box('wr',(4.5-WX-WW/2,.02,H),((WX+WW/2+4.5)/2,y+.01,H/2),wall,0);box('wb',(WW,.02,WZ),(WX,y+.01,WZ/2),wall,0)
    box('sill',(WW+.3,.5,.05),(WX,YB+.1,WZ-.02),wood,.012)
    # architrave
    for off,wd in((.0,.10),(.085,.03)):
        a=arch(WX,WZ,WW+2*off,WH+off);b=arch(WX,WZ,WW+2*off+2*wd,WH+off+wd);m0=len(a);v=[(x,YB-.05-off*.3,z) for x,z in a]+[(x,YB-.05-off*.3,z) for x,z in b]+[(x,y,z) for x,z in b]+[(x,y,z) for x,z in a]
        f=[]
        for i in range(m0-1):f+=[(i,i+1,i+1+m0,i+m0),(i+m0,i+1+m0,i+1+2*m0,i+2*m0),(i,i+3*m0,i+1+3*m0,i+1)]
        mesh('arch',v,f,wood).data.set_sharp_from_angle(angle=.5)
    # glazing bars
    yb=YB+.24;r=WW/2;sz=WZ+WH-r
    for i in range(1,4):x=WX-r+WW*i/4;hh=sz-WZ+(math.sqrt(max(0,r*r-(x-WX)**2)));box('bar',(.028,.04,hh),(x,yb,WZ+hh/2),wood,.004)
    for i in range(1,6):z=WZ+(sz-WZ)*i/5;box('bar',(WW,.04,.028 if i<5 else .05),(WX,yb,z),wood,.004)
    a=arch(WX,WZ,WW,WH);b=arch(WX,WZ,WW-.09,WH-.045);m0=len(a);v=[(x,yb-.03,z) for x,z in a]+[(x,yb-.03,z) for x,z in b]+[(x,yb+.03,z) for x,z in b];mesh('fr',v,[q for i in range(m0-1) for q in((i,i+m0,i+1+m0,i+1),(i+m0,i+2*m0,i+1+2*m0,i+1+m0))],wood)
    # glass
    g=D.materials.new('glass');g.use_nodes=True;nt=g.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.06;t=nt.nodes.new('ShaderNodeBsdfTransparent');gl=nt.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.03;nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(gl.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0]);mesh('glass',[(WX-r,yb+.01,WZ),(WX+r,yb+.01,WZ),(WX+r,yb+.01,WZ+WH),(WX-r,yb+.01,WZ+WH)],[(0,1,2,3)],g)
    # bookcases either side
    sm=bookmat();cache={};D0=.34
    def case(x0,x1):
        nb=max(1,round((x1-x0)/1.0));bw=(x1-x0)/nb;yc=YB-D0/2
        box('back',(x1-x0,.02,3.2),((x0+x1)/2,YB-.01,1.7),wood,0)
        for i in range(nb+1):box('up',(.05,D0,3.22),(x0+i*bw,yc,1.61),wood,.006);box('pil',(.085,.02,3.0),(x0+i*bw,YB-D0-.008,1.62),wood,.006)
        zs=[.12,.52,.90,1.25,1.59,1.92,2.24,2.55,2.86]
        for z in zs+[3.2]:box('sh',(x1-x0,D0-.01,.028),((x0+x1)/2,yc,z),wood,.004)
        box('corn',(x1-x0+.12,D0+.1,.10),((x0+x1)/2,yc-.03,3.29),wood,.02);box('corn2',(x1-x0+.06,D0+.05,.07),((x0+x1)/2,yc-.015,3.215),wood,.02);box('plinth',(x1-x0+.02,D0+.02,.1),((x0+x1)/2,yc,.05),wood,.01)
        for i in range(nb):
            for k,z in enumerate(zs):shelfrow(x0+i*bw+.03,x0+(i+1)*bw-.03,YB-D0+.12,z+.0145,(zs+[3.2])[k+1]-z-.03,sm,paper,rng,cache)
    case(-4.05,WX-r-.2);case(WX+r+.2,4.05)
    pan=mat('pan',tex='dark_paneled_wood',scale=.42,tint=(.62,.44,.34),bump=.8,rmul=.7,coords='Object');mesh('wr2',[(4.03,-6,0),(4.03,YB,0),(4.03,YB,H),(4.03,-6,H)],[(0,1,2,3)],pan)
    # desk
    L,Wd=2.5,1.08
    box('top',(L,Wd,.045),(DX,DY,DZ-.0225),wood2,.01);box('inlay',(L-.3,Wd-.24,.004),(DX,DY,DZ),leather,.001)
    box('apron',(L-.08,Wd-.08,.12),(DX,DY,DZ-.105),wood2,.004)
    for sx in(-1,1):
        box('ped',(.46,Wd-.1,DZ-.16),(DX+sx*(L/2-.27),DY,(DZ-.16)/2+.02),wood2,.006)
        for k in range(3):
            box('dr',(.40,.02,.17),(DX+sx*(L/2-.27),DY-Wd/2+.045,.14+k*.195),wood2,.006);h=lathe('kn',[(0,0),(.012,.0),(.009,.012),(.016,.02),(.012,.03),(0,.033)],brass,20,(DX+sx*(L/2-.27),DY-Wd/2+.035,.14+k*.195));h.rotation_euler=(math.pi/2,0,0)
    # rug
    rug=mat('rug',tex='quatrefoil_jacquard_fabric',scale=1.0,tint=(.42,.10,.08),bump=1,coords='Object',box=False);box('rug',(3.6,2.5,.012),(.5,-.3,.006),rug,.002);bd=mat('rugb',tex='rough_linen',scale=3,tint=(.10,.09,.12),coords='Object');box('rugb',(3.9,2.8,.008),(.5,-.3,.004),bd,.002)
    z=DZ+.0025
    # banker's lamp
    lx,ly=DX-.36,DY+.17
    lathe('lb',[(0,0),(.082,0),(.085,.006),(.078,.014),(.06,.018),(.045,.026),(.018,.034),(.011,.05),(.0085,.09),(.013,.10),(.0085,.11),(.0085,.30),(.014,.31),(.0085,.32),(.0085,.345),(0,.35)],brass,48,(lx,ly,z))
    gg=D.materials.new('green');gg.use_nodes=True;b=gg.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.002,.075,.030,1);b.inputs['Roughness'].default_value=.10;b.inputs['Transmission Weight'].default_value=.0;b.inputs['Coat Weight'].default_value=1;b.inputs['Emission Color'].default_value=(.004,.30,.085,1);b.inputs['Emission Strength'].default_value=.55 if mode in('night','blue') else .02
    v=[];f=[];ns,na=26,18;Ls=.27
    for i in range(ns+1):
        u=i/ns*2-1;e=(1-abs(u)**5)**.4
        for j in range(na+1):
            a=math.radians(-12+204*j/na);v.append((u*Ls/2,.082*e*math.cos(a)*1.0,.062*e*math.sin(a)))
    for i in range(ns):
        for j in range(na):a=i*(na+1)+j;f.append((a,a+1,a+na+2,a+na+1))
    sh=mesh('shade',v,f,gg);sh.location=(lx+.02,ly-.03,z+.33);sh.rotation_euler=(-.18,0,-.12);so=sh.modifiers.new('s','SOLIDIFY');so.thickness=.004
    if mode in('night','blue'):
        w=mat('bulb',(1,1,1),emit=(1,.62,.28),estr=18);q=lathe('bulb',[(0,-.09),(.011,-.088),(.011,.088),(0,.09)],w,16,(lx+.02,ly-.03,z+.335));q.rotation_euler=(0,math.pi/2,-.12);light('AREA','lamp',(lx+.03,ly-.05,z+.318),8.5,(1,.60,.27),.2,(lx+.12,ly-.22,z),shape='RECTANGLE',size_y=.05,spread=2.6)
        light('POINT','fill',(lx+.02,ly-.04,z+.42),1.0,(1,.66,.36),.05)
    if book=='open':openbook((DX+.03,DY-.13,z),.06)
    # desk dressing. Every service has its object
    model('marble_bust_01',(DX+1.0,DY+.32,z),-.62,.95);clock(DX+.30,DY+.38,z)
    r_,ob=model('tea_set_01',(0,0,0),0,1);bpy.context.view_layer.update();cen={}
    for o in ob:
        c=sum((o.matrix_world@Vector(b) for b in o.bound_box),Vector())/8;cen[o]=(c,o.dimensions.copy())
    cups=sorted(ob,key=lambda o:-cen[o][0].x)[:2];cup=max(cups,key=lambda o:cen[o][1].z);sau=min(cups,key=lambda o:cen[o][1].z);tx_,ty_=DX+.36,DY+.10
    for o in ob:
        if o not in cups:D.objects.remove(o)
    for o,dz in((sau,0),(cup,.008)):
        c=cen[o][0];lo=c.z-cen[o][1].z/2;o.matrix_world=Matrix.Translation((tx_-c.x,ty_-c.y,z+dz-lo))@o.matrix_world
    tea=mat('tea',(.16,.05,.012),rough=.05);lathe('tea',[(0,0),(.034,0)],tea,32,(tx_,ty_,z+.052))
    sheet((DX-.62,DY-.27,z+.001),.20,f'{TX}/right.png',seed=1);sheet((DX-.55,DY-.30,z+.004),-.10,f'{TX}/notes.png',seed=3)
    r_,ob=model('stationery_supplies',(0,0,0),0,1);bpy.context.view_layer.update()
    P={'cup':(DX-.80,DY-.02,z,0,0),'pencil_new_a':(DX-.44,DY-.30,z+.013,1.25,1),'pen_fancy':(DX+.02,DY-.36,z+.006,.22,1),'pen_red':(DX+.245,DY-.20,z+.005,1.1,1),'eraser':(DX-.70,DY-.40,z+.012,.5,1)}
    for o in ob:
        k=next((k for k in P if o.name.endswith(k) or (k=='cup' and 'pencilcup' in o.name)),None);c=sum((o.matrix_world@Vector(b) for b in o.bound_box),Vector())/8;lo=min((o.matrix_world@Vector(b)).z for b in o.bound_box)
        if k:x,y_,zz,ro,fl=P[k];o.matrix_world=Matrix.Translation((x,y_,zz+(0 if fl else 0)))@Matrix.Rotation(ro,4,'Z')@Matrix.Translation((-c.x,-c.y,-(c.z if fl else lo)))@o.matrix_world
        elif 'pencil' in o.name:
            i=len(o.name);o.matrix_world=Matrix.Translation((DX-.80+.012*math.cos(i),DY-.02+.012*math.sin(i),z+.105))@Euler((.16*math.sin(i*2),1.42,i)).to_matrix().to_4x4()@Matrix.Translation(-c)@o.matrix_world
        else:D.objects.remove(o)
    model('vintage_microscope',(DX-.98,DY+.20,z),.55,1.0)
    cz=z;sheet((DX+.70,DY-.27,z+.001),math.pi/2-.16,f'{TX}/chart_r.png',seed=5)
    r_,ob=model('magnifying_glass_01',(0,0,0),0,1);r_.rotation_euler=(-math.pi/2,0,MROT);bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(b) for o in ob for b in o.bound_box];c=[(min(p[i] for p in P)+max(p[i] for p in P))/2 for i in range(3)];lo=min(p[2] for p in P);r_.location=(DX+.80-c[0],DY-.33-c[1],z+.004-lo);MAG=ob
    lens=next(m for o in MAG for m in o.data.materials if 'lense' in m.name);nt=lens.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputMaterial');mi=nt.nodes.new('ShaderNodeMixShader');lp=nt.nodes.new('ShaderNodeLightPath');gl_=nt.nodes.new('ShaderNodeBsdfGlass');gl_.inputs['IOR'].default_value=1.5;tr=nt.nodes.new('ShaderNodeBsdfTransparent');nt.links.new(lp.outputs['Is Shadow Ray'],mi.inputs[0]);nt.links.new(gl_.outputs[0],mi.inputs[1]);nt.links.new(tr.outputs[0],mi.inputs[2]);nt.links.new(mi.outputs[0],ou.inputs[0])
    r_,ob=model('standing_picture_frame_02',(DX+.70,DY+.33,z),FROT,1.15)
    for m in {m for o in ob for m in o.data.materials}:
        if 'artwork' in m.name:
            q=next(x for x in m.node_tree.nodes if x.type=='TEX_IMAGE' and x.image);bb=m.node_tree.nodes['Principled BSDF']
            for lk in list(bb.inputs['Base Color'].links):
                pass
            q.image=img(f'{TX}/slide_fit.png');m.node_tree.links.new(q.outputs[0],bb.inputs['Emission Color']);bb.inputs['Emission Strength'].default_value=.34
        if 'glass' in m.name:
            nt=m.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputMaterial');mi=nt.nodes.new('ShaderNodeMixShader');mi.inputs[0].default_value=.05;tr=nt.nodes.new('ShaderNodeBsdfTransparent');gg_=nt.nodes.new('ShaderNodeBsdfGlossy');gg_.inputs['Roughness'].default_value=.05;nt.links.new(tr.outputs[0],mi.inputs[1]);nt.links.new(gg_.outputs[0],mi.inputs[2]);nt.links.new(mi.outputs[0],ou.inputs[0])
    FR=ob
    def stack(x,y,zz,seq,seed):
        rr=random.Random(seed)
        for t,d,h,cl in seq:
            o=link(D.objects.new('st',bookmesh(t,d,h,sm,paper)));a=rr.uniform(-.16,.16);o.matrix_world=Matrix.Translation((x,y,zz+t/2))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y')@Matrix.Translation((0,0,-h/2));o['col']=cl;o['gilt']=1.;zz+=t+.001
        return zz
    stack(DX-.42,DY+.36,z,[(.055,.18,.27,COL[0]),(.05,.18,.265,COL[1]),(.045,.17,.255,COL[2]),(.036,.16,.24,COL[5])],3)
    # globe on a turned stand
    gx,gy,gr=DX+1.72,DY-.35,.235;gz=.98
    gm=D.materials.new('globe');gm.use_nodes=True;nt=gm.node_tree;tq=nt.nodes.new('ShaderNodeTexImage');tq.image=img(f'{TX}/map.png');nt.links.new(tq.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=.32;nt.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.5
    v=[];uv=[];f=[];nu,nv=64,32
    for i in range(nu+1):
        for j in range(nv+1):
            lo_=2*math.pi*i/nu;la=math.pi*(j/nv-.5);v.append((gr*math.cos(la)*math.cos(lo_),gr*math.cos(la)*math.sin(lo_),gr*math.sin(la)));uv.append((i/nu,j/nv))
    for i in range(nu):
        for j in range(nv):a=i*(nv+1)+j;f.append((a,a+nv+1,a+nv+2,a+1))
    gb=mesh('globe',v,f,gm,uv=uv);gb.location=(gx,gy,gz);gb.rotation_euler=(0,.41,GSPIN)
    import bmesh
    def torus(nm,R_,r_,mt,loc,rot):
        bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r_,major_segments=72,minor_segments=10,location=loc,rotation=rot);o=bpy.context.object;o.name=nm;o.data.materials.append(mt);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
    torus('mer',gr+.016,.0065,brass,(gx,gy,gz),(math.pi/2,0,.5));torus('hor',gr+.034,.013,wood2,(gx,gy,gz-.01),(0,0,0))
    lathe('col',[(0,.0),(.05,0),(.045,.05),(.03,.09),(.045,.16),(.028,.24),(.024,.42),(.04,.47),(.026,.50),(.05,.56),(.03,.60),(0,.60)],wood2,40,(gx,gy,.12))
    for k in range(3):
        a=k*2.094+.4;box('leg',(.27,.035,.03),(gx+.15*math.cos(a),gy+.15*math.sin(a),.10),wood2,.008,(0,.42,a));a2=a+.5
    for k in range(4):
        a=k*math.pi/2+.4;box('arm',(.02,.02,.26),(gx+(gr+.036)*math.cos(a)*.86,gy+(gr+.036)*math.sin(a)*.86,gz-.14),wood2,.004,(0,-.34*math.cos(a)*0,0)) if 0 else None
    bpy.ops.mesh.primitive_torus_add(major_radius=gr+.03,minor_radius=.011,major_segments=64,minor_segments=10,location=(gx,gy,gz),rotation=(math.pi/2,0,.5+math.pi/2));o=bpy.context.object;o.data.materials.append(wood2)
    model('ArmChair_01',(2.95,-1.55,0),-.95,1.05);model('potted_plant_02',(2.75,1.45,0),.4,1.15);model('wooden_ladder_02',(-2.75,1.35,0),.15,1.3)
    # brass picture lights washing down the shelves
    for x in(-3.4,-2.4,-1.35,-.55,2.35,3.4):
        light('AREA','room',(x,YB-.72,3.36),17,(1,.60,.30),.6,(x,YB-.2,1.2),shape='RECTANGLE',size_y=.05,spread=2.2)
    light('AREA','room',(-.6,-3.6,3.3),16,(1,.66,.42),2.2,(.6,.6,.4))
    for o in D.objects:
        if o.type=='LIGHT' and o.name.startswith('room') and o.location.y<0:o.visible_glossy=False
    # outside
    s=bpy.context.scene;w=D.worlds.new('w');s.world=w;w.use_nodes=True;nn=w.node_tree.nodes;lk=w.node_tree.links;bg=nn['Background']
    sky={'night':((.030,.042,.075),(.013,.022,.052),(.006,.011,.030)),'dark':((.030,.042,.075),(.013,.022,.052),(.006,.011,.030)),'blue':((.62,.27,.13),(.16,.15,.24),(.030,.055,.15)),'dawn':((1.9,.52,.07),(.95,.33,.17),(.17,.21,.40))}[mode]
    tc=nn.new('ShaderNodeTexCoord');sp=nn.new('ShaderNodeSeparateXYZ');lk.new(tc.outputs['Generated'],sp.inputs[0]);ra=nn.new('ShaderNodeValToRGB');e=ra.color_ramp.elements;e[0].position=.0;e[0].color=(*sky[0],1);e[1].position=.62 if mode!='dawn' else .44;e[1].color=(*sky[2],1);m_=e.new(.20 if mode!='dawn' else .17);m_.color=(*sky[1],1);ra.color_ramp.interpolation='EASE';lk.new(sp.outputs['Z'],ra.inputs[0]);lk.new(ra.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
    HZ={'night':1,'dark':1,'blue':3.2,'dawn':0}[mode];LT={'night':1,'dark':1,'blue':1.3,'dawn':.35}[mode]
    rr=random.Random(7);em=[mat('c%d'%i,(0,0,0),emit=c,estr=st*LT) for i,(c,st) in enumerate([((1,.48,.17),2.6),((1,.60,.28),1.5),((1,.42,.13),.8),((.55,.72,1),1.1),((1,.13,.05),3.5)])];VV=[([],[]) for _ in em]
    for dist,n,hz in((62,34,.030),(48,26,.018),(36,16,.009)):
        sil=mat('sil%d'%dist,(0,0,0),emit=((hz*.55,hz*.85,hz*1.55) if HZ else (hz*9+.10,hz*3.4+.035,hz*2.4+.03)),estr=HZ or 1)
        for _ in range(n):
            w_=rr.uniform(2.2,6);h=rr.uniform(3,9)*dist/44+(rr.random()<.12)*6;x=rr.uniform(-.75,.95)*dist;zb=-9;box('b',(w_,1,h),(x,dist,zb+h/2),sil,0).visible_shadow=False;cw=.30*dist/40;ch=.52*dist/40;lit=rr.uniform(.04,.30);main=rr.choice([0,1,1,2,2,3])
            for i in range(int(w_/cw)-1):
                for j in range(int(h/ch)-1):
                    if rr.random()<lit:
                        V,F=VV[main if rr.random()<.8 else rr.randrange(4)];k=len(V);X=x-w_/2+cw*(i+1);Z=zb+ch*(j+.8);q=cw*.26;t=ch*.27;V+=[(X-q,dist-.52,Z-t),(X+q,dist-.52,Z-t),(X+q,dist-.52,Z+t),(X-q,dist-.52,Z+t)];F.append((k,k+1,k+2,k+3))
            if h>10:
                V,F=VV[4];k=len(V);Z=zb+h+.12;V+=[(x-.12,dist-.5,Z),(x+.12,dist-.5,Z),(x+.12,dist-.5,Z+.24),(x-.12,dist-.5,Z+.24)];F.append((k,k+1,k+2,k+3))
    for m_,(V,F) in zip(em,VV):mesh('city',V,F,m_,False).visible_shadow=False
    if mode in('night','dark'):light('AREA','moonL',(WX+1.6,YB+3.2,4.6),420 if mode=='night' else 650,(.36,.52,1),1.2,(DX-.2,DY-1.4,.4))
    if mode=='blue':light('AREA','moonL',(WX+.6,YB+2.2,2.6),130,(.55,.62,1),2.4,(DX-.2,DY-1.4,.4))
    if mode=='dawn':
        sd=Vector((.36,1,.215)).normalized();light('SUN','sun',(0,0,5),26,(1,.52,.20),.012).rotation_euler=(-sd).to_track_quat('-Z','Y').to_euler()
        light('AREA','skyL',(WX,YB+.75,2.2),150,(1,.70,.46),2.0,(DX-.5,-1,.7));light('AREA','fillL',(-1.5,-5.0,3.0),330,(1,.74,.56),3,(0,1,1.2)).visible_glossy=False
        disc=mat('sun',(0,0,0),emit=(1,.62,.28),estr=60);c=Vector((WX,YB,1.9))+sd*70;V=[(c.x+1.5*math.cos(k*math.pi/16),c.y,c.z+1.5*math.sin(k*math.pi/16)) for k in range(32)];mesh('sund',V,[tuple(range(32))],disc,False).visible_shadow=False
    # reading lights for the globe and the shelves the camera visits
    light('SPOT','room',(gx-.75,gy-1.05,2.7),70,(1,.70,.42),.10,(gx,gy,gz),spot_size=.42,spot_blend=.8)
    light('AREA','room',(-1.7,.7,3.2),20,(1,.64,.36),1.2,(-1.6,2.0,1.4),shape='RECTANGLE',size_y=.2,spread=2.0)
    k={'night':1,'dark':.10,'blue':.75,'dawn':.55}[mode]
    for o in D.objects:
        if o.type=='LIGHT' and o.name.startswith('room'):o.data.energy*=k
SUNROT=1.2;FROT=-1.69;MROT=.7;GSPIN=1.15
def camera(loc,look,lens=30,f=2.8,focus=None,shift=(0,0)):
    c=D.cameras.new('c');o=link(D.objects.new('c',c));o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.clip_end=300;c.clip_start=.01;c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=(Vector(focus or look)-Vector(loc)).length;c.shift_x,c.shift_y=shift;bpy.context.scene.camera=o;return o
def settings(w,h,spp,exp=0,look='AgX - Medium High Contrast'):
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_prefilter='ACCURATE';c.max_bounces=7;c.diffuse_bounces=4;c.glossy_bounces=3;c.transmission_bounces=4;c.transparent_max_bounces=6;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.blur_glossy=1;c.use_light_tree=True
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.use_persistent_data=True;s.view_settings.view_transform='AgX';s.view_settings.look=look;s.view_settings.exposure=exp;s.render.image_settings.file_format='PNG'
def shoot(p):
    import time;t=time.time();bpy.context.scene.render.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);print('##',p,round(time.time()-t,1),flush=True)
