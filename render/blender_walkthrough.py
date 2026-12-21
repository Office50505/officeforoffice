import bpy
import math
import os
from mathutils import Vector

ROOT = "/Users/shekharchouhan/.codex/visualizations/2026/12/18/01a2887f-b50f-79f3-9b9d-5546993a55a9"
PREVIEW = os.path.join(ROOT, "render", "preview.png")
VIDEO = os.path.join(ROOT, "assets", "solenne-cinematic.mp4")

def F(frame):
    return round(1 + (frame - 1) * 95 / 167)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.materials, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
    pass

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x = 960
scene.render.resolution_y = 540
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.film_transparent = False
scene.render.image_settings.color_mode = 'RGBA'
scene.render.fps = 12
scene.frame_start = 1
scene.frame_end = 96
scene.render.image_settings.color_depth = '8'
scene.view_settings.look = 'AgX - Medium High Contrast'

world = scene.world
world.use_nodes = True
wn = world.node_tree.nodes
wn.clear()
output = wn.new('ShaderNodeOutputWorld')
sky = wn.new('ShaderNodeTexSky')
sky.sky_type = 'HOSEK_WILKIE'
sky.turbidity = 4.2
sky.ground_albedo = .28
bg = wn.new('ShaderNodeBackground')
bg.inputs['Strength'].default_value = 0.28
world.node_tree.links.new(sky.outputs['Color'], bg.inputs['Color'])
world.node_tree.links.new(bg.outputs['Background'], output.inputs['Surface'])


def material(name, color, roughness=.6, metallic=0, noise=.0, bump=.0, transmission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    if 'Transmission Weight' in bsdf.inputs:
        bsdf.inputs['Transmission Weight'].default_value = transmission
    if noise:
        tex = nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value = noise
        tex.inputs['Detail'].default_value = 5
        tex.inputs['Roughness'].default_value = .72
        ramp = nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].color = (*[max(0, c - .10) for c in color], 1)
        ramp.color_ramp.elements[1].color = (*[min(1, c + .08) for c in color], 1)
        links.new(tex.outputs['Fac'], ramp.inputs['Fac'])
        links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
        if bump:
            bump_node = nodes.new('ShaderNodeBump')
            bump_node.inputs['Strength'].default_value = bump
            bump_node.inputs['Distance'].default_value = .08
            links.new(tex.outputs['Fac'], bump_node.inputs['Height'])
            links.new(bump_node.outputs['Normal'], bsdf.inputs['Normal'])
    return mat


plaster = material('Lime plaster', (0.78, 0.70, 0.58), .88, noise=4.2, bump=.18)
stone = material('Mallorcan limestone', (0.58, 0.48, 0.35), .82, noise=7.5, bump=.32)
pale_stone = material('Honed travertine', (0.72, 0.64, 0.52), .58, noise=13, bump=.12)
wood = material('Smoked oak', (0.18, 0.095, 0.045), .45, noise=3.5, bump=.22)
dark_wood = material('Dark oak', (0.055, 0.028, 0.016), .4, noise=4.5, bump=.18)
linen = material('Natural linen', (0.62, 0.55, 0.45), .94, noise=48, bump=.1)
linen_light = material('Ivory linen', (0.82, 0.77, 0.68), .96, noise=55, bump=.08)
bronze = material('Aged bronze', (0.24, 0.095, 0.035), .27, metallic=.72, noise=8, bump=.08)
black = material('Blackened steel', (0.018, 0.021, 0.019), .3, metallic=.7)
water = material('Pool water', (0.035, 0.26, 0.29), .12, metallic=.08, noise=5, bump=.17, transmission=.15)
glass = material('Architectural glass', (0.11, 0.18, 0.18), .08, metallic=.05, transmission=.88)
glass.diffuse_color = (0.08, 0.13, 0.13, .18)
green = material('Olive leaf', (0.12, 0.20, 0.09), .9, noise=6, bump=.12)


def cube(name, loc, scale, mat, bevel=.025):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = (scale[0] / 2, scale[1] / 2, scale[2] / 2)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new('Soft architectural edge', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
    obj.data.materials.append(mat)
    return obj


def cylinder(name, loc, radius, depth, mat, vertices=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    mod = obj.modifiers.new('Edge softness', 'BEVEL')
    mod.width = .025
    mod.segments = 3
    return obj


def sphere(name, loc, radius, mat):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=radius, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale.z = 1.18
    obj.data.materials.append(mat)
    return obj


def area_light(name, loc, energy, size, color=(1, .72, .48)):
    data = bpy.data.lights.new(name, type='AREA')
    data.energy = energy
    data.shape = 'DISK'
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    obj.location = loc
    obj.rotation_euler = (0, 0, 0)
    bpy.context.collection.objects.link(obj)
    return obj


def point_camera(cam, target):
    direction = Vector(target) - cam.location
    cam.rotation_mode = 'QUATERNION'
    cam.rotation_quaternion = direction.to_track_quat('-Z', 'Y')


# Ground, approach and Mediterranean planting.
cube('Exterior ground', (0, 22, -.18), (26, 28, .35), stone)
for y in [31, 27.5, 24, 20.5, 17]:
    cube('Floating limestone step', (0, y, .06), (3.4, 2.5, .14), pale_stone, .035)
for i, (x, y, h, r) in enumerate([
    (-7, 31, 2.0, 1.4), (-5.5, 24, 1.5, 1.05), (-7.7, 18, 1.8, 1.3),
    (6.8, 30, 2.3, 1.6), (5.5, 23, 1.4, 1.0), (7.6, 18.5, 1.9, 1.35),
]):
    cylinder(f'Olive trunk {i}', (x, y, h / 2), .13, h, wood)
    sphere(f'Olive crown {i}', (x, y, h + r * .75), r, green)

# Full architectural shell with real openings.
cube('Main interior floor', (0, -2.5, -.12), (18, 31, .25), pale_stone)
cube('Front left limestone mass', (-5.7, 12, 2.6), (6.6, .48, 5.2), stone)
cube('Front right limestone mass', (5.7, 12, 2.6), (6.6, .48, 5.2), stone)
cube('Entry lintel', (0, 12, 4.55), (4.8, .5, 1.3), stone)
cube('Left perimeter', (-9, -2.5, 2.7), (.42, 31, 5.4), plaster)
cube('Right perimeter', (9, -2.5, 2.7), (.42, 31, 5.4), plaster)

# Foyer and beams.
cube('Foyer wall left', (-2.75, 8.7, 2.1), (.24, 6.4, 4.2), plaster)
cube('Foyer wall right', (2.75, 8.7, 2.1), (.24, 6.4, 4.2), plaster)
for y in [6.2, 7.45, 8.7, 9.95, 11.2]:
    cube('Oak ceiling beam', (0, y, 4.18), (5.8, .20, .20), dark_wood, .02)

# Living room and fireplace.
cube('Living rear left', (-6.4, -6.7, 2.6), (5.2, .35, 5.2), plaster)
cube('Living rear right', (6.4, -6.7, 2.6), (5.2, .35, 5.2), plaster)
cube('Rear lintel', (0, -6.7, 4.62), (7.8, .36, 1.16), plaster)
cube('Limestone fireplace', (-6.5, -6.35, 1.25), (3.4, .72, 2.5), stone, .04)
cube('Firebox', (-6.5, -5.96, 1.25), (2.05, .08, 1.25), black, .01)

# Rear glazing and frames.
cube('Rear glass', (0, -6.55, 2.35), (7.5, .07, 4.5), glass, 0)
for x in [-3.7, 0, 3.7]:
    cube('Window mullion', (x, -6.45, 2.35), (.09, .12, 4.6), black, .01)

# Living furniture.
sofa = cube('Main linen sofa', (-2.2, 2.1, .48), (5.2, 1.85, .75), linen_light, .18)
cube('Sofa back', (-2.2, 2.78, 1.02), (4.9, .4, .9), linen_light, .16)
for x in [-3.7, -2.2, -.7]:
    cube('Linen cushion', (x, 2.48, 1.22), (1.2, .32, .48), linen, .12)
cube('Travertine coffee table', (1.3, .95, .48), (2.7, 1.2, .24), pale_stone, .06)
cylinder('Sculptural side table', (4.4, 1.7, .52), .68, .32, dark_wood)
cube('Lounge chair', (5.8, 2.3, .48), (1.6, 1.4, .68), linen, .20)

# Kitchen.
cube('Kitchen cabinetry', (5.5, -5.95, 1.45), (6.5, .62, 2.9), dark_wood, .03)
for x in [3.1, 4.65, 6.2, 7.75]:
    cube('Oak cabinet door', (x, -5.60, 1.45), (1.35, .08, 2.15), wood, .012)
cube('Stone kitchen island', (5.1, -2.2, .5), (5.6, 1.72, .92), pale_stone, .09)
cube('Island slab', (5.1, -2.2, 1.01), (5.9, 1.92, .13), stone, .025)
for x in [4.0, 5.15, 6.3]:
    cylinder('Pendant shade', (x, -2.2, 3.25), .32, .14, bronze)
    cylinder('Pendant cord', (x, -2.2, 4.0), .018, 1.5, black, 20)

# Private corridor.
cube('Private corridor left', (-3.0, -10.7, 2.1), (.25, 7.7, 4.2), plaster)
cube('Private corridor right', (3.0, -10.7, 2.1), (.25, 7.7, 4.2), plaster)
cube('Private corridor ceiling', (0, -10.7, 4.12), (6.2, 7.7, .22), wood)

# Primary suite.
cube('Suite side wall', (5.6, -15.8, 2.25), (6.7, .30, 4.5), plaster)
cube('Suite bed plinth', (0, -14.0, .13), (6.0, 2.8, .24), dark_wood, .04)
cube('Suite mattress', (0, -14.0, .60), (5.5, 2.45, .85), linen_light, .18)
cube('Suite headboard', (0, -15.0, 1.30), (5.2, .32, 1.55), linen, .15)
for x in [-2.4, 2.4]:
    cylinder('Bedside table', (x, -14.75, .42), .46, .64, dark_wood)
    cylinder('Bedside lamp stem', (x, -14.75, 1.75), .024, 1.5, bronze, 24)
    cylinder('Bedside lamp shade', (x, -14.75, 2.55), .26, .12, linen, 48)

# Connected bathing room through an open doorway.
cube('Bath divider front', (-4.35, -9.2, 2.15), (.28, 2.3, 4.3), stone)
cube('Bath divider rear', (-4.35, -15.35, 2.15), (.28, 1.6, 4.3), stone)
cube('Bath rear wall', (-6.7, -16.0, 2.2), (4.7, .28, 4.4), stone)
cube('Bath floor', (-6.6, -12.8, .06), (4.6, 6.1, .12), stone)
cube('Freestanding bath outer', (-6.6, -13.3, .58), (3.7, 1.75, 1.05), linen_light, .34)
cube('Bath inner', (-6.6, -13.3, .90), (3.05, 1.20, .48), dark_wood, .26)
cylinder('Bath tap', (-4.7, -13.3, 1.45), .035, 1.3, bronze, 32)
cube('Stone vanity', (-6.6, -9.9, 1.05), (2.8, .8, .26), pale_stone, .05)
cube('Vanity mirror', (-6.6, -10.28, 2.5), (2.5, .06, 2.1), glass, .01)

# Terrace, pool, horizon wall.
cube('Rear left frame', (-6.5, -18, 2.6), (7.0, .32, 5.2), stone)
cube('Rear right frame', (6.5, -18, 2.6), (7.0, .32, 5.2), stone)
cube('Rear upper frame', (0, -18, 4.65), (6.0, .32, 1.1), stone)
cube('Sliding glass', (0, -17.9, 2.1), (5.75, .06, 4.0), glass, 0)
cube('Terrace', (0, -25, -.12), (18, 14, .25), pale_stone)
cube('Pool surround', (4.6, -25.5, .04), (9.4, 5.5, .26), stone, .15)
cube('Infinity pool', (4.6, -25.5, .19), (8.9, 5.0, .16), water, .12)
cube('Outdoor sofa', (-5.4, -24.0, .48), (4.5, 1.65, .72), linen, .20)
cube('Outdoor sofa back', (-5.4, -24.65, 1.02), (4.2, .32, .85), linen, .16)
cylinder('Outdoor table', (-2.0, -23.4, .44), .78, .25, dark_wood)

# Door and hinge.
bpy.ops.object.empty_add(type='PLAIN_AXES', location=(-1.7, 11.72, 0))
door_hinge = bpy.context.object
door_hinge.name = 'Entrance door hinge'
door = cube('Entrance door', (0, 11.72, 2.0), (3.4, .18, 3.95), wood, .055)
door.parent = door_hinge
door.location.x = 1.7
cylinder('Entrance handle', (1.25, 11.58, 2.0), .08, .16, bronze)
door_hinge.rotation_euler[2] = 0
door_hinge.keyframe_insert('rotation_euler', frame=F(1))
door_hinge.keyframe_insert('rotation_euler', frame=F(7))
door_hinge.rotation_euler[2] = math.radians(-82)
door_hinge.keyframe_insert('rotation_euler', frame=F(22))
door_hinge.keyframe_insert('rotation_euler', frame=F(168))

# Lighting.
sun_data = bpy.data.lights.new('Mediterranean sun', type='SUN')
sun_data.energy = 3.2
sun_data.angle = math.radians(7)
sun_data.color = (1.0, .72, .47)
sun_obj = bpy.data.objects.new('Mediterranean sun', sun_data)
sun_obj.rotation_euler = (math.radians(37), 0, math.radians(-38))
bpy.context.collection.objects.link(sun_obj)
area_light('Foyer warmth', (0, 8.5, 3.6), 700, 2.2)
area_light('Living warmth', (-1, .3, 4.0), 1000, 3.5)
area_light('Kitchen warmth', (5.1, -2.3, 3.8), 850, 2.4)
area_light('Suite warmth', (0, -13.3, 3.6), 650, 2.5)
area_light('Bath warmth', (-6.5, -12.0, 3.3), 520, 2.0)

# Camera with deliberate connected route.
cam_data = bpy.data.cameras.new('Cinematic walkthrough camera')
cam_data.lens = 28
cam_data.sensor_width = 36
cam_data.dof.use_dof = True
cam_data.dof.focus_distance = 7.5
cam_data.dof.aperture_fstop = 4.8
cam = bpy.data.objects.new('Cinematic walkthrough camera', cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam

camera_keys = [
    (1,   (0, 31, 1.72), (0, 12, 1.85)),
    (22,  (0, 18, 1.72), (0, 12, 1.8)),
    (42,  (0, 11.0, 1.70), (0, 6.5, 1.7)),
    (64,  (0, 4.2, 1.72), (-1.2, .5, 1.25)),
    (88,  (4.6, -1.0, 1.70), (5.3, -5.8, 1.35)),
    (108, (0, -8.8, 1.70), (0, -13.8, 1.2)),
    (128, (-2.3, -10.2, 1.68), (-6.5, -13.3, 1.0)),
    (148, (0, -19.2, 1.72), (3.5, -27, 1.2)),
    (168, (0, -27.0, 1.74), (0, -46, 2.1)),
]
for frame, loc, target in camera_keys:
    frame = F(frame)
    cam.location = loc
    point_camera(cam, target)
    cam.keyframe_insert('location', frame=frame)
    cam.keyframe_insert('rotation_quaternion', frame=frame)

# Save a reusable source file.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'render', 'maison-solenne.blend'))

# Preview at the living-room reveal. Use -- --video to render the full film.
import sys
if '--video' in sys.argv:
    frames = os.path.join(ROOT, 'render', 'frames')
    os.makedirs(frames, exist_ok=True)
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = os.path.join(frames, 'frame_')
    bpy.ops.render.render(animation=True)
else:
    scene.frame_set(F(64))
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)

