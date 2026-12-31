# MYTHUBUS — Original 3D World Asset Pack
Version 1.0 | Original visual direction and procedural blockout assets

## Included
- Art/: original visual direction board generated for Mythubus.
- Maps/: dimensional atlas PNG and connected-world graph JSON.
- Models/: editable low-poly OBJ blockouts with MTL materials.
- Textures/: five original procedural 512x512 material textures.
- Sprites/: original 6x3 player action sprite sheet and 8-frame void VFX sheet.
- UI/: original field HUD mockup.
- Docs/: this guide and asset manifest.

## Important production note
This is a starter asset pack, not a finished AAA production library. OBJ files are deliberately simple blockout meshes intended for iteration in Blender, Unity, Unreal, or Godot. Sprite sheets are visual prototypes; animation timing, pivots, alpha cleanup, collision, rigging, LODs, PBR maps, and engine import settings should be finalized in your target engine.

## Coordinate convention
OBJ blockouts use Y-up, meters as an approximate scale, and centered origins. The dimensional atlas is an abstract narrative connection graph, not a navigable 3D terrain mesh.

## Suggested engine setup
- Import OBJ + MTL as static meshes.
- Use the PNG textures as base-color prototypes.
- Slice SPR_Player_6x3_ActionSheet.png into 6 columns × 3 rows.
- Slice SPR_Void_VFX_8Frames.png into 8 columns × 1 row (frames are arranged in two visual rows; adjust slice regions as needed).
- Read Maps/world_graph.json for realm and portal connectivity.

## Originality
All included designs, names, layouts, and procedural placeholder assets were created for the Mythubus project in this pack. No third-party game assets are included.
