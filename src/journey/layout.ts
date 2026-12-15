/**
 * The world of the 3D journeys (D-106): where each part stands, the camera views, and the ids of the flows and labels.
 * Pure data (no three.js), shared by the scene (src/journey/journeyScene.ts), the lessons (src/journey/u0.ts) and the tests.
 *
 * Units are metres along a compressed line, west (the plant) to east (the houses): distances and sizes are not to one
 * scale (the kiosks are drawn twice their size so they read on a phone; the lines are a few hundred metres, not hundreds
 * of kilometres). The lesson says so in its notes («افتراض» in the text list).
 */
export type V3 = readonly [number, number, number];

/** The parts a step can highlight. Each has an anchor (the ground point under it) and a ring radius. */
export type PartId = 'plant' | 'gsu' | 'line380' | 'bulk' | 'line132' | 'sub' | 'ring' | 'rmu' | 'dtx' | 'lv' | 'homes';
export const PARTS: Record<PartId, { at: V3; r: number }> = {
  plant: { at: [-795, 0, 0], r: 48 },
  gsu: { at: [-737, 0, 0], r: 14 },
  line380: { at: [-595, 0, 0], r: 60 },
  bulk: { at: [-400, 0, 14], r: 40 },
  line132: { at: [-290, 0, 0], r: 40 },
  sub: { at: [-180, 0, 14], r: 40 },
  ring: { at: [15, 0, -10], r: 120 },
  rmu: { at: [62.9, 0, 46], r: 7 },
  dtx: { at: [57.7, 0, 46], r: 7 },
  lv: { at: [80, 0, 85], r: 40 },
  homes: { at: [80, 0, 85], r: 60 },
};

/** Fixed places of the world, used by the scene's builders. */
export const PLANT = { hall: [-800, 0, 0] as V3, stacks: [[-835, 0, -22], [-835, 0, 22]] as V3[], gsu: [-737, 0, 0] as V3 };
/** 380 kV towers, then the bulk supply station (380/132 kV), the 132 kV towers and the 132/13.8 kV station. */
export const TOWERS_380 = [-700, -630, -560, -490];
export const TOWERS_132 = [-345, -290, -235];
export const STATION_BULK: V3 = [-400, 0, 14];
export const STATION_SUB: V3 = [-180, 0, 14];
/** RMU kiosks on the ring (the focus kiosk is R2; the ring is open between R3 and R4). */
export const KIOSKS: { id: string; at: V3; ry: number }[] = [
  { id: 'R1', at: [-40, 0, 46], ry: 0 },
  { id: 'R2', at: [60, 0, 46], ry: 0 },
  { id: 'R3', at: [160, 0, 46], ry: 0 },
  { id: 'R4', at: [160, 0, -50], ry: 0 },
  { id: 'R5', at: [40, 0, -50], ry: 0 },
];
/** Kiosk drawing scale (rmuKiosk is 5.4 m long; drawn ×2 so it reads beside the houses). */
export const KIOSK_S = 2;
/** The focus street of houses (lights group 1) and the rest of the district (group 2). */
export const STREET_Z = 85;
export const FOCUS_HOUSES: { x: number; z: number }[] = [10, 30, 90, 110, 130, 150].flatMap((x) => [{ x, z: 70 }, { x, z: 100 }]);

/** Flows of particles. The number of dots on a flow stands for its current (more dots, more current). */
export type FlowId = 'gen' | 'hv380' | 'hv132' | 'mv' | 'lv';
/** Labels inside the scene: part names (pre-training) and voltage tags. */
export type LabelId = PartId | 'v380' | 'v132' | 'v138' | 'v400' | 'vgen';

/** A camera view: the point looked at, the direction from it to the camera (yaw and pitch, degrees) and the distance. */
export interface View { at: V3; yaw: number; pitch: number; dist: number }

/** World position of a view's camera. Yaw 0 looks from +z (south of the line, facing north); positive yaw turns east. */
export function camPos(v: View): V3 {
  const y = (v.yaw * Math.PI) / 180, p = (v.pitch * Math.PI) / 180;
  return [v.at[0] + v.dist * Math.cos(p) * Math.sin(y), v.at[1] + v.dist * Math.sin(p), v.at[2] + v.dist * Math.cos(p) * Math.cos(y)];
}

/** The whole picture, from high in the south: everything from the plant to the houses. */
export const VIEW_ALL: View = { at: [-345, 0, 15], yaw: -60, pitch: 50, dist: 800 };
