"""Run with Blender 4.5's bpy or blender --background --python scripts/blender.py."""
from pathlib import Path
import bpy
root=Path(__file__).resolve().parents[1]
out=root / 'models'
out.mkdir(exist_ok=True)
for path in (root/'public/models').glob('*.glb'):
    if path.stem.endswith('-low'): continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.import_scene.gltf(filepath=str(path))
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(path.stem+'.blend')),compress=True)

