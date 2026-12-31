# What lies outside the window, without the window: used behind the panes while the camera walks (night and sunrise)
import os,time
from room import *
os.makedirs('out/k',exist_ok=True)
for mode,ex in(('night',.95),('dawn',.42)):
    build(mode);bpy.context.view_layer.update();s=bpy.context.scene;s.render.image_settings.media_type='IMAGE';settings(640,1174,64,ex)
    for o in D.objects:
        if o.type in('MESH','LIGHT','CURVE') and 'city' not in o.name and (o.matrix_world@Vector(o.bound_box[0])).y<20:o.hide_render=True
    c=camera((.95,-2.3,1.62),(.95,2.0,1.62),18/.55,11,(.95,.5,1.62));t=time.time();s.render.filepath=os.path.abspath(f'out/k/p_plate_{mode}.png');bpy.ops.render.render(write_still=True);print('##',mode,round(time.time()-t),flush=True)
