"""Blender stage: blender -b --factory-startup -t 4 -P bake.py -- knight 1024 24"""
import bpy,sys,numpy as np,os,time
name,only,RES,SPP=sys.argv[-4],sys.argv[-3],int(sys.argv[-2]),int(sys.argv[-1]); W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'work'); d=np.load(f'{W}/{name}_parts.npz'); t0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=False; sc.render.bake.margin=8
mats=[m for m in ('metal','cloth') if m==only]; objs={}
def build(m):
    P,F,N,C=(d[f'{m}_{k}'] for k in 'PFNC'); me=bpy.data.meshes.new(m); me.from_pydata(np.stack([P[:,0],-P[:,2],P[:,1]],1).tolist(),[],F.tolist()); assert len(me.polygons)==len(F)
    a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).ravel().astype('f4'))
    me.polygons.foreach_set('use_smooth',[True]*len(F)); n=N.reshape(-1,3); me.normals_split_custom_set(np.stack([n[:,0],-n[:,2],n[:,1]],1).tolist())
    o=bpy.data.objects.new(m,me); sc.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=np.radians(62),island_margin=.0035,area_weight=.2,correct_aspect=True,scale_to_bounds=False); 
    try: bpy.ops.uv.pack_islands(margin=.004,rotate=True)
    except Exception as e: print('pack',e)
    bpy.ops.object.mode_set(mode='OBJECT'); return o
for m in mats: objs[m]=build(m)
class NT:
    def __init__(s,m): s.m=bpy.data.materials.new(m); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear()
    def n(s,ty,inp={},**kw):
        x=s.t.nodes.new(ty)
        for k,v in kw.items(): setattr(x,k,v)
        for k,v in inp.items():
            if isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,x.inputs[k])
            else: x.inputs[k].default_value=v
        return x
    def ma(s,op,a,b=0.,c=0.): return s.n('ShaderNodeMath',{0:a,1:b,2:c},operation=op).outputs[0]
    def mix(s,f,a,b): x=s.n('ShaderNodeMix',{0:f,6:a,7:b},data_type='RGBA'); return x.outputs[2]
    def ramp(s,v,a,b): return s.n('ShaderNodeMapRange',{0:v,1:a,2:b,3:0.,4:1.},interpolation_type='SMOOTHSTEP').outputs[0]
    def noise(s,co,sc,det=4.,ro=.55): return s.n('ShaderNodeTexNoise',{'Vector':co,'Scale':sc,'Detail':det,'Roughness':ro}).outputs[0]
def shade(m):
    T=NT(m); co=T.n('ShaderNodeTexCoord').outputs['Object']; col=T.n('ShaderNodeAttribute',attribute_name='Col').outputs['Color']; geo=T.n('ShaderNodeNewGeometry'); L=T.t.links
    ao=T.n('ShaderNodeAmbientOcclusion',{'Distance':.06 if m=='metal' else .035},samples=6).outputs['AO']; sep=T.n('ShaderNodeSeparateColor',{0:col}); z=T.n('ShaderNodeSeparateXYZ',{0:co}).outputs[2]; boss=name=='boss'
    n1,n2,n3=T.noise(co,7.),T.noise(co,38.),T.noise(co,160.,2.)
    if m=='metal':
        bev=T.n('ShaderNodeBevel',{'Radius':.007},samples=4).outputs[0]; dt=T.n('ShaderNodeVectorMath',{0:bev,1:geo.outputs['Normal']},operation='DOT_PRODUCT').outputs['Value']
        edge=T.ramp(T.ma('ADD',T.ma('SUBTRACT',1.,dt),T.ma('MULTIPLY',T.ma('SUBTRACT',n2,.5),.10)),.02,.10); gold=T.ramp(T.ma('SUBTRACT',sep.outputs[0],sep.outputs[2]),.12,.25); red=T.ma('MULTIPLY',gold,0.)
        cav=T.ramp(ao,.85,.35); grime=T.ramp(T.ma('ADD',n1,T.ma('MULTIPLY',cav,.5)),.52,.82); low=T.ramp(z,.45,.02); grime=T.ma('MINIMUM',T.ma('ADD',grime,T.ma('MULTIPLY',low,T.ma('MULTIPLY',n2,.9))),1.)
        vo=T.n('ShaderNodeTexVoronoi',{'Vector':co,'Scale':26.}).outputs[0]
        st=T.n('ShaderNodeMapping',{'Vector':co,'Scale':(260.,260.,14.),'Rotation':(.5,.3,.2)}); scr=T.ramp(T.noise(st.outputs[0],1.,2.),.62,.70); st2=T.n('ShaderNodeMapping',{'Vector':co,'Scale':(20.,240.,240.),'Rotation':(.2,.6,.9)}); scr=T.ma('MAXIMUM',scr,T.ramp(T.noise(st2.outputs[0],1.,2.),.64,.71))
        base=T.mix(T.ma('MULTIPLY',n2,.35),col,(0.02,.02,.025,1)); base=T.mix(T.ma('MULTIPLY',grime,.5),base,(.055,.032,.018,1) if boss else (.05,.036,.024,1)); br=T.mix(gold,(.72,.72,.74,1),(.95,.72,.38,1)); base=T.mix(T.ma('MULTIPLY',edge,.55),base,br); base=T.mix(T.ma('MULTIPLY',scr,.25),base,br)
        ro=T.ma('ADD',.31 if not boss else .35,T.ma('MULTIPLY',n1,.16)); ro=T.ma('ADD',ro,T.ma('MULTIPLY',grime,.38)); ro=T.ma('SUBTRACT',ro,T.ma('MULTIPLY',edge,.1)); ro=T.ma('ADD',ro,T.ma('MULTIPLY',scr,.08)); metal=T.ma('SUBTRACT',.78,T.ma('MULTIPLY',grime,.45)); up=T.n('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}).outputs[2]; base=T.mix(T.ma('MULTIPLY',T.ramp(up,.35,-.9),.45),base,(.05,.045,.055,1)); base=T.mix(T.ma('MULTIPLY',cav,.6),base,(.035,.025,.02,1))
        wv=T.n('ShaderNodeTexWave',{'Vector':co,'Scale':34.,'Distortion':9.,'Detail':1.,'Detail Scale':2.2}).outputs[1]; fil=T.ma('MULTIPLY',T.ramp(wv,.35,.6),T.ma('MULTIPLY',gold,.0011))
        h=T.ma('ADD',T.ma('MULTIPLY',vo,.0007 if boss else .0004),T.ma('MULTIPLY',n1,.0009)); h=T.ma('ADD',h,fil); h=T.ma('SUBTRACT',h,T.ma('MULTIPLY',scr,.0004)); h=T.ma('SUBTRACT',h,T.ma('MULTIPLY',grime,T.ma('MULTIPLY',n3,.0009)))
        nrm=T.n('ShaderNodeBump',{'Height':h,'Strength':.8,'Distance':1.,'Normal':bev}).outputs[0]
    else:
        cav=T.ramp(ao,.9,.3); dirt=T.ramp(T.ma('ADD',n1,T.ramp(z,.75,.25)),.75,1.35); dk=T.ma('MULTIPLY',n2,.3)
        base=T.mix(dk,col,(.012,.01,.01,1)); base=T.mix(T.ma('MULTIPLY',dirt,.42),base,(.07,.05,.035,1)); base=T.mix(T.ma('MULTIPLY',cav,.3),base,(.01,.008,.008,1)); ro=T.ma('ADD',.72,T.ma('MULTIPLY',n2,.25)); metal=T.ma('MULTIPLY',n1,0.)
        fo=T.n('ShaderNodeMapping',{'Vector':co,'Scale':(24.,9.,2.6)}); fold=T.noise(fo.outputs[0],1.,2.); we=T.ma('ADD',T.n('ShaderNodeTexWave',{'Vector':co,'Scale':70.},bands_direction='X').outputs[1],T.n('ShaderNodeTexWave',{'Vector':co,'Scale':70.},bands_direction='Z').outputs[1])
        h=T.ma('ADD',T.ma('MULTIPLY',fold,.014),T.ma('ADD',T.ma('MULTIPLY',we,.00015),T.ma('MULTIPLY',n3,.0012))); nrm=T.n('ShaderNodeBump',{'Height':h,'Strength':.75,'Distance':1.}).outputs[0]
    if m=='cloth':
        fd=T.ramp(fold,.62,.36); base=T.mix(T.ma('MULTIPLY',fd,.5),base,T.mix(.72,base,(.004,.005,.012,1))); base=T.mix(T.ma('MULTIPLY',T.ramp(fold,.5,.72),.10),base,(.75,.7,.6,1))
    orm=T.n('ShaderNodeCombineColor',{0:T.ma('MAXIMUM',ao,.35 if m=='metal' else .6),1:ro,2:metal}).outputs[0]; em=T.n('ShaderNodeEmission'); bs=T.n('ShaderNodeBsdfDiffuse',{'Normal':nrm}); out=T.n('ShaderNodeOutputMaterial'); im=T.n('ShaderNodeTexImage'); T.t.nodes.active=im
    objs[m].data.materials.append(T.m); return T,base,orm,em,bs,out,im
for m in mats:
    T,base,orm,em,bs,out,im=shade(m); o=objs[m]
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o
    for kind,cs in(('base','sRGB'),('orm','Non-Color'),('normal','Non-Color')):
        img=bpy.data.images.new(f'{m}_{kind}',RES,RES,alpha=False,float_buffer=False); img.colorspace_settings.name=cs; im.image=img
        if kind=='normal': T.t.links.new(bs.outputs[0],out.inputs[0]); bpy.ops.object.bake(type='NORMAL',normal_space='TANGENT')
        else: T.t.links.new(base if kind=='base' else orm,em.inputs[0]); T.t.links.new(em.outputs[0],out.inputs[0]); bpy.ops.object.bake(type='EMIT')
        img.filepath_raw=f'{W}/{name}_{m}_{kind}.png'; img.file_format='PNG'; img.save(); print('baked',m,kind,f'{time.time()-t0:.0f}s',flush=True)
    u=np.zeros(len(o.data.loops)*2,'f4'); o.data.uv_layers.active.data.foreach_get('uv',u); np.save(f'{W}/{name}_{m}_uv.npy',u.reshape(-1,3,2))
bpy.ops.wm.save_as_mainfile(filepath=f'{W}/{name}_{only}.blend'); print('DONE',f'{time.time()-t0:.0f}s')
