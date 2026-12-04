# 3D assets: sources and licences

All files here are CC0 1.0 (public domain dedication): free for any use, no attribution required.

| File(s) | Source | Licence |
|---|---|---|
| `tex/road_*` | ambientCG Road007 — https://ambientcg.com/view?id=Road007 | CC0 1.0 |
| `tex/asphalt_*` | ambientCG Asphalt031 — https://ambientcg.com/view?id=Asphalt031 | CC0 1.0 |
| `tex/plaster_*` | ambientCG Plaster002 — https://ambientcg.com/view?id=Plaster002 | CC0 1.0 |
| `tex/concrete_*` | ambientCG Concrete034 — https://ambientcg.com/view?id=Concrete034 | CC0 1.0 |
| `tex/sand_*` | ambientCG Ground054 — https://ambientcg.com/view?id=Ground054 | CC0 1.0 |

Textures were resized to 512 px and converted to WebP. Buildings, equipment, vehicles and street furniture are
modelled in code (src/three/), no third-party models.

Procedural (drawn in code at start-up, no files, no licence needed): window atlas (frames, sills, stone surrounds,
mashrabiya screens, lit rooms with curtains and blinds), interlock paving, painted kerbs, Najdi stepped parapets,
facade up-light, lamp halo and light-pool sprites, shop-sign atlas, danger plates, RMU panel mimic, bollard stripes,
palm leaf and trunk, the night sky (moon, stars, skyglow: `src/three/sky.ts`) and the reflection environment
(three.js RoomEnvironment tinted to moonlight, rendered through PMREM at start-up; it replaced a 1.27 MB HDR file, D-051).
