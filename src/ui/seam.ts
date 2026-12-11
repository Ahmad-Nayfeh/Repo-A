import { generateScenario, type Difficulty } from '../engine/scenario/district';
import { runBot } from '../engine/bot';

/** Bot runs for the test & bot seam (`window.__gs`), loaded only when called (D-084: the engine is not in the entry). */
export const botHash = (seed: number, d: Difficulty) => runBot(generateScenario(seed, d)).sim.hash();
export const botActions = (seed: number, d: Difficulty) => runBot(generateScenario(seed, d)).actions;
