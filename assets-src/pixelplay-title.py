# Renders img/pixelplay-title.png (the hero title) in 3D with Blender.
# Not part of the website: a tool, kept so the image can be remade.
# Font: Futura Bold (macOS system font, face 2 of /System/Library/Fonts/Supplemental/Futura.ttc,
#   saved as a .ttf with fontTools: TTCollection(path).fonts[2].save("FuturaBold.ttf")).
# Run: Blender -b --factory-startup -P assets-src/pixelplay-title.py -- FuturaBold.ttf img/pixelplay-title.png BLENDER_EEVEE 1800 1.15
#   (last number = letters stretched upward, 1.0 = not stretched)
# 4 extruded text layers, back to front: dark body, dark plum beveled frame,
# raised lip (gold on top -> violet at the bottom), grained gradient face. Lights: key top-left, pink rim right.

import bpy, sys, math
from mathutils import Vector
argv = sys.argv[sys.argv.index("--")+1:]
FONT, OUT, ENGINE, W = argv[0], argv[1], argv[2], int(argv[3])
TALL = float(argv[4]) if len(argv) > 4 else 1.0   # >1 = letters stretched upward
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
font = bpy.data.fonts.load(FONT)

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= 0.04045 else ((x+0.055)/1.055)**2.4) for x in c) + (1.0,)

def nodes(m):
    m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return nt

RANGES = []   # Map Range nodes: set to the letters' real height once the curve exists
def ramp(nt, stops):
    """vertical gradient: object-space height (bottom -> top of the letters) -> color"""
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    mr = nt.nodes.new('ShaderNodeMapRange'); RANGES.append(mr)
    cr = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs['Y'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], cr.inputs['Fac'])
    els = cr.color_ramp.elements
    while len(els) < len(stops): els.new(0.5)
    for el, (pos, col) in zip(els, sorted(((1-p, c) for p, c in stops))):
        el.position = pos; el.color = lin(col)
    return cr.outputs['Color']

def texture(nt, b, scale=180.0, strength=0.25, mottle=None):
    """grain: a fine noise that bumps the surface (light catches it) and, optionally,
    darkens/lightens the color a little (mottle = the color socket to mix with)"""
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = 8.0
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = strength
    bump.inputs['Distance'].default_value = 0.002
    nt.links.new(n.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    if mottle is not None:
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'OVERLAY'
        mix.inputs['Factor'].default_value = 0.5
        nt.links.new(mottle, mix.inputs['A']); nt.links.new(n.outputs['Fac'], mix.inputs['B'])
        return mix.outputs['Result']
    return mottle

def principled(nt, **kw):
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(b.outputs[0], out.inputs['Surface'])
    for k, v in kw.items(): b.inputs[k].default_value = v
    return b

# fill: glowing gradient (emission) under a glossy clear coat -> vivid colors + light reflections
m_fill = bpy.data.materials.new('fill'); nt = nodes(m_fill)
b = principled(nt, **{'Base Color': lin('#1a0830'), 'Roughness': 0.35, 'Coat Weight': 1.0, 'Coat Roughness': 0.12, 'Emission Strength': 1.0})
col = ramp(nt, [(0, '#3f63ff'), (.25, '#8a4cf0'), (.45, '#e040d8'), (.62, '#ff4aa8'), (.80, '#ff8185'), (1, '#ffc86e')])
nt.links.new(texture(nt, b, 220, 0.55, col), b.inputs['Emission Color'])
# gold rim: shiny metal
m_gold = bpy.data.materials.new('gold'); nt = nodes(m_gold)
b = principled(nt, **{'Metallic': 1.0, 'Roughness': 0.18, 'Emission Strength': 0.9})
# lip: gold on top -> violet at the bottom
c = ramp(nt, [(0, '#ffd77e'), (.45, '#f0a27a'), (.75, '#b25ad8'), (1, '#6a2fc0')]); nt.links.new(c, b.inputs['Base Color']); nt.links.new(c, b.inputs['Emission Color'])
# purple frame: satin purple, lit by the lights -> bevels catch highlights
m_frame = bpy.data.materials.new('frame'); nt = nodes(m_frame)
b = principled(nt, **{'Metallic': 0.3, 'Roughness': 0.32, 'Coat Weight': 0.6, 'Coat Roughness': 0.12, 'Emission Strength': 0.08})
c = ramp(nt, [(0, '#5a2f7e'), (.5, '#34184f'), (1, '#1b0a2c')])
c = texture(nt, b, 160, 0.8, c); nt.links.new(c, b.inputs['Base Color']); nt.links.new(c, b.inputs['Emission Color'])
# back: dark plum, the "body" of the letter seen on its sides
m_back = bpy.data.materials.new('back'); nt = nodes(m_back)
principled(nt, **{'Base Color': lin('#0e0418'), 'Roughness': 0.55})

root = bpy.data.objects.new('title', None); sc.collection.objects.link(root)
# TALL: see the arguments at the top
tx = bpy.data.curves.new('tx', 'FONT'); tx.body = "PIXELPLAY"; tx.font = font
tx.align_x = 'CENTER'; tx.align_y = 'CENTER'; tx.space_character = 1.16
txo = bpy.data.objects.new('tx', tx); sc.collection.objects.link(txo)
bpy.context.view_layer.update(); dg0 = bpy.context.evaluated_depsgraph_get()
base = txo.evaluated_get(dg0).to_curve(dg0).copy()
bpy.data.objects.remove(txo)
from mathutils import Matrix
base.transform(Matrix.Diagonal((1.0, TALL, 1.0, 1.0)))   # stretches points AND handles together
ys = [bp.co.y for sp in base.splines for bp in sp.bezier_points]
for mr in RANGES:
    mr.inputs['From Min'].default_value = min(ys); mr.inputs['From Max'].default_value = max(ys)

def layer(name, offset, extrude, bevel, z, mat, res=4):
    cu = base.copy(); cu.name = name
    cu.dimensions = '2D'; cu.fill_mode = 'BOTH'      # filled flat letters, like the text object
    cu.use_auto_texspace = True                      # gradient mapped on the letters' own height
    cu.offset = offset; cu.extrude = extrude; cu.bevel_depth = bevel; cu.bevel_resolution = res
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob)
    ob.parent = root; ob.location.z = z; cu.materials.append(mat); return ob

layer('back',  0.034, 0.10, 0.020, -0.10, m_back)     # deep body behind
layer('frame', 0.028, 0.03, 0.022,  0.00, m_frame)    # beveled purple frame
layer('gold',  0.010, 0.02, 0.008,  0.045, m_gold)    # raised gold lip
layer('fill',  0.000, 0.01, 0.000,  0.085, m_fill)    # gradient face, level with the gold lip
root.rotation_euler = (math.radians(-9), math.radians(4), 0)   # tilt: we see the depth below and on the right

# lights: key from the top-left, a pink rim from the right, a soft fill from the front
def light(name, kind, energy, loc, color='#ffffff', size=3):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = lin(color)[:3]
    if kind == 'AREA': d.size = size
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key',  'AREA', 900, (-4, 5, 6), '#ffffff', 4)
light('rim',  'AREA', 500, (6, -2, 3), '#ff6ad5', 3)
light('fill', 'AREA', 150, (0, -3, 8), '#8f7bff', 6)
world = bpy.data.worlds.new('w'); sc.world = world; nt = nodes(world)
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Color'].default_value = lin('#2a1240'); bg.inputs['Strength'].default_value = 0.6
o = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(bg.outputs[0], o.inputs[0])

# frame the camera on every vertex of the title
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
pts = []
for ob in root.children:
    ev = ob.evaluated_get(dg); me = ev.to_mesh()
    pts += [ev.matrix_world @ v.co for v in me.vertices]; ev.to_mesh_clear()
xs = [p.x for p in pts]; ys = [p.y for p in pts]
w, h = max(xs)-min(xs), max(ys)-min(ys); cx, cy = (max(xs)+min(xs))/2, (max(ys)+min(ys))/2
m = 0.03
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'; cam_d.ortho_scale = w*(1+2*m)
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); cam.location = (cx, cy, 10); sc.camera = cam
sc.render.resolution_x = W; sc.render.resolution_y = int(round(W*(h+2*m*w)/(w*(1+2*m))))
sc.render.film_transparent = True; sc.render.engine = ENGINE
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
if ENGINE == 'CYCLES':
    sc.cycles.samples = 64; sc.cycles.use_denoising = True
else:
    sc.eevee.taa_render_samples = 64
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("RENDERED", sc.render.resolution_x, sc.render.resolution_y)
