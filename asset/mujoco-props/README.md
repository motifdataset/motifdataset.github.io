# MOTIF gallery props

These six MuJoCo XML files reproduce the prop geometry, dimensions, and colors from the corresponding G1 gallery clips. They contain only the props and have no external mesh dependencies. Load an XML directly in MuJoCo or include it in your scene with `<include file="scene-interaction/03238.xml"/>`.

| Section | Motion | Prop | Source frames at 30 Hz |
| --- | --- | --- | --- |
| (c) Object Interaction | [02802](object-interaction/02802.xml) | Blue push box, 0.72 × 0.68 × 0.95 m | [0, 676) |
| (c) Object Interaction | [02797](object-interaction/02797.xml) | Orange box, 0.30 m per side | [0, 342) |
| (c) Object Interaction | [02804](object-interaction/02804.xml) | Orange box, 0.30 m per side | [0, 384) |
| (d) Scene Interaction | [03238](scene-interaction/03238.xml) | Narrowed chair used in the G1 clip | [241, 489) |
| (d) Scene Interaction | [01962](scene-interaction/01962.xml) | Teal platform | [208, 523) |
| (d) Scene Interaction | [06124](scene-interaction/06124.xml) | Five wooden steps | [220, 456) |

## Placement and playback

Positions and rotations are in the original G1 render coordinate frame. Lengths are in meters, Z is up, and quaternions use MuJoCo's `w x y z` order. MuJoCo stores box half-extents in the XML `size` field. All geoms use the gallery's visual geom group 1, with collision disabled.

Each (c) XML initializes the box at the first frame. Its accompanying CSV stores the G1 render's prop pose at each frame. To replay the track, use the exported `source_frame` to match the motion and set `data.mocap_pos` and `data.mocap_quat` on the mocap body named `motif_prop_<motion_id>`. The CSV contains fitted prop poses from the G1 render.

The (d) props are static. To fit an SMPL-X clip, move or rotate the enclosing prop body as a unit. Keep the child geom sizes and relative transforms to preserve the original shape. For (c), transform the prop track to the human scene and fit it to the hands while preserving the box dimensions.
