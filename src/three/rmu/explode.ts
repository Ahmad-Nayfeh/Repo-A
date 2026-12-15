/**
 * Exploded view of the gallery RMU (D-102). Pure data, no three.js: the model (src/three/rmu/parts.ts) tags every
 * object with its group, the scene moves the groups, the page lists them, tests/unit/explode3d.test.ts checks the gaps.
 *
 * The axis is the depth of the unit (z, front = +z): the parts are pulled apart from back to front, as they sit one
 * behind the other in the real unit: the enclosure, the gas tank (with its pressure gauge), the busbars, the earthing contacts, the 3-position
 * switch, the fuses (or the circuit-breaker's interrupters), the cable compartment and, in front, the operating
 * mechanism with the front panel. At explode k (0…1) a group moves by `RMU_EX_OFF[g] · k` metres along z. A vertical
 * axis would stack ten groups that overlap in height (the tank alone spans 1 m); along z they need about 3.3 m.
 */
export type RmuExGroup = 'shell' | 'tank' | 'busbar' | 'earthing' | 'switch' | 'fuse' | 'cable' | 'front';
/** Back to front when apart. */
export const RMU_EX_ORDER: readonly RmuExGroup[] = ['shell', 'tank', 'busbar', 'earthing', 'switch', 'fuse', 'cable', 'front'];
export const RMU_EX_GAP = 0.06;
/** Depth extent of each group at k = 0 (metres, from the model's constants in parts.ts; checked by the unit test). */
export const RMU_EX_SPAN: Record<RmuExGroup, readonly [number, number]> = {
  shell: [-0.41, 0.42], tank: [-0.37, 0.145], busbar: [-0.26, 0.02], earthing: [-0.25, -0.2], switch: [-0.24, 0.12],
  fuse: [-0.15, 0.24], cable: [0.11, 0.42], front: [0.14, 0.45],
};
export const RMU_EX_OFF: Record<RmuExGroup, number> = {
  shell: -1.33, tank: -0.47, busbar: 0, earthing: 0.335, switch: 0.44, fuse: 0.775, cable: 0.97, front: 1.315,
};
/** The group each listed part (src/rmu/strings.ts `parts`) moves with. */
export const RMU_PART_EX: Record<string, RmuExGroup> = {
  tank: 'tank', busbar: 'busbar', switch: 'switch', earthC: 'earthing', gauge: 'tank', mimic: 'front', shafts: 'front',
  vpis: 'front', padlock: 'front', cable: 'cable', bushing: 'cable', fuse: 'fuse', earthBar: 'cable', test: 'cable',
};
/** Parts pinned while apart: one per group that has a listed part (the enclosure has none of its own). */
export const RMU_EX_MAIN = ['tank', 'busbar', 'earthC', 'switch', 'fuse', 'cable', 'mimic'];
/** Explode at which the parts inside the tank are out of it and their pins may show. */
export const RMU_EX_OUT = 0.8;
/**
 * The gas pressure gauge measures the SF6 tank and is fitted on it, seen through a window in the front fascia (review
 * r1 I-2). In the assembled model its dial sits in the fascia (z = FRONT + 0.01 at the bezel, its back at FRONT - 0.002);
 * when apart it moves with the tank and a further `RMU_GAUGE_DZ · k` back, so at k = 1 its back rests on the tank's front
 * face (TANK.z1 = 0.12, 2 mm clear). Gauge parts carry `userData.exDz`.
 */
export const RMU_GAUGE_DZ = -0.276;
/** Extra depth move of a listed part's pin (only the gauge). */
export const RMU_PART_DZ: Record<string, number> = { gauge: RMU_GAUGE_DZ };
