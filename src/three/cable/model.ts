/**
 * Geometry facts of the MV cable in «المعرض» (#/gallery/cable, D-079). Pure data, no three.js: the page (parts list,
 * hotspot anchors) and the scene (src/three/cable/cableScene.ts) both read it, and tests/unit/cable3d.test.ts checks
 * it against src/data/cables.ts. The cable is the game's 13.8 kV feeder cable: three-core 300 mm² aluminium, XLPE,
 * copper wire screen 25 mm² per core, unarmoured, PVC sheath (Saudi Cable MV catalogue pp. 118–119, `SCC_300`).
 *
 * Millimetres here; the scene draws 1 unit = 100 mm (`MM`). The cable axis runs along x, y up, the front toward +z.
 * A stepped cut-back: every layer starts at the flat cut face on the left (x = X0, the full cross-section) and ends at
 * its own step on the right, outer layers first. The explode slider lengthens the steps: layer i (0 = sheath) ends at
 * `end + k · i · GAP`, so the layers separate along the axis and the left face stays whole.
 */
import { SCC_300 } from '../../data/cables';

export const MM = 0.01;

/** Radii of one core, mm: conductor, conductor screen, XLPE, insulation screen, then the wire screen on top. */
const rC = SCC_300.conductorD / 2;
const rX = SCC_300.overInsD / 2;
const rCS = rC + SCC_300.condScreenApprox;
const rIS = rX + SCC_300.insScreen;
const rCore = rIS + SCC_300.wireDApprox;
export const CORE = { rC, rCS, rX, rIS, rWire: SCC_300.wireDApprox / 2, rCore } as const;
/** Three touching cores laid up round the axis: centre radius, laid-up radius, binder and sheath outer radii. */
const rc = (2 * rCore) / Math.sqrt(3);
const RL = rc + rCore;
const RB = RL + SCC_300.binderApprox;
const RS = RB + SCC_300.sheath;
export const CABLE = { rc, RL, RB, RS } as const;
/** Core centres (y, z) in the section: one on top, one front-lower, one back-lower. Identification colours red, yellow, blue. */
export const CORES: readonly { y: number; z: number; tape: number }[] = [90, -30, 210].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  return { y: rc * Math.sin(a), z: rc * Math.cos(a), tape: [0xc62828, 0xf2c200, 0x1e5fbf][i]! };
});

/** The cut face (left end) and the axis height above the floor (the sheath rests on the floor). */
export const X0 = -260;
export const AXIS_Y = 41;
export const GAP = 32;

export type CablePartId = 'sheath' | 'armour' | 'binder' | 'fillers' | 'screen' | 'insScreen' | 'stress' | 'xlpe' | 'condScreen' | 'conductor';
/** Drawn layers, outermost first; `end` is the step at explode 0 (mm), `i` the explode index. */
export type LayerId = 'sheath' | 'binder' | 'fillers' | 'screen' | 'insScreen' | 'xlpe' | 'condScreen' | 'conductor';
export const LAYERS: readonly { id: LayerId; end: number; i: number }[] = [
  { id: 'sheath', end: -100, i: 0 },
  { id: 'binder', end: -72, i: 1 },
  { id: 'fillers', end: -44, i: 2 },
  { id: 'screen', end: 22, i: 3 },
  { id: 'insScreen', end: 82, i: 4 },
  { id: 'xlpe', end: 178, i: 5 },
  { id: 'condScreen', end: 196, i: 6 },
  { id: 'conductor', end: 244, i: 7 },
];
const layer = (id: LayerId) => LAYERS.find((l) => l.id === id)!;
/** The phase identification tapes end a little beyond the wires, so their colour shows. */
export const TAPE_END = 34;

/** Where a layer ends at explode k (0…1). */
export const layerEnd = (id: LayerId, k: number) => { const l = layer(id); return l.end + Math.min(1, Math.max(0, k)) * l.i * GAP; };
/** Stretch of a layer along x at explode k (its length over its length at 0). */
export const stretch = (id: LayerId, k: number) => (layerEnd(id, k) - X0) / (layer(id).end - X0);
/** A point that rides on a layer: x moves with its layer's stretch. */
export const onLayer = (id: LayerId, x: number, k: number) => X0 + (x - X0) * stretch(id, k);

export type CableViewId = 'front' | 'end' | 'steps' | 'top';
export const CABLE_VIEWS: readonly CableViewId[] = ['front', 'end', 'steps', 'top'];

/**
 * Hotspot anchors, mm: x along the axis, then a point on a cylinder of radius r around either the cable axis
 * (`core` absent) or a core centre, at angle `deg` measured from +z (front) toward +y (up). All face the front-top
 * views. List order = the numbers on the model. `layer` is the layer the anchor rides on when the slider explodes.
 */
type Spot = { id: CablePartId; x: number; r: number; deg: number; core?: number; layer: LayerId };
const top = 0, front = 1;
const SPOTS: readonly Spot[] = [
  { id: 'sheath', x: -200, r: RS, deg: 40, layer: 'sheath' },
  { id: 'armour', x: layer('sheath').end, r: (RB + RS) / 2, deg: -30, layer: 'sheath' },
  { id: 'binder', x: (layer('sheath').end + layer('binder').end) / 2, r: RB, deg: 62, layer: 'binder' },
  { id: 'fillers', x: (layer('binder').end + layer('fillers').end) / 2, r: RL - 3, deg: 30, layer: 'fillers' },
  { id: 'screen', x: -12, r: rCore, deg: 55, core: top, layer: 'screen' },
  { id: 'insScreen', x: (layer('screen').end + layer('insScreen').end) / 2 + 8, r: rIS, deg: 70, core: top, layer: 'insScreen' },
  { id: 'stress', x: layer('insScreen').end, r: rIS, deg: 10, core: front, layer: 'insScreen' },
  { id: 'xlpe', x: 135, r: rX, deg: 60, core: top, layer: 'xlpe' },
  { id: 'condScreen', x: (layer('xlpe').end + layer('condScreen').end) / 2, r: rCS, deg: 80, core: top, layer: 'condScreen' },
  { id: 'conductor', x: 222, r: rC, deg: 55, core: top, layer: 'conductor' },
];
export const CABLE_SPOTS: readonly { id: CablePartId; layer: LayerId }[] = SPOTS.map((s) => ({ id: s.id, layer: s.layer }));

/** Anchor of hotspot `n` at explode k, in scene units, and its outward direction (for hiding it when it faces away). */
export function spotAt(n: number, k: number): { at: [number, number, number]; out: [number, number, number] } {
  const s = SPOTS[n]!;
  const a = (s.deg * Math.PI) / 180, oy = Math.sin(a), oz = Math.cos(a);
  const c = s.core === undefined ? { y: 0, z: 0 } : CORES[s.core]!;
  const x = onLayer(s.layer, s.x, k);
  return { at: [x * MM, (AXIS_Y + c.y + s.r * oy) * MM, (c.z + s.r * oz) * MM], out: [0, oy, oz] };
}

/** Outer diameter as drawn, mm (the catalogue prints about 80 mm). */
export const overallD = () => 2 * RS;
/** Copper in the drawn screen wires of one core, mm² (the catalogue prints 25 mm²). */
export const drawnScreenMm2 = () => SCC_300.wiresApprox * Math.PI * (SCC_300.wireDApprox / 2) ** 2;
