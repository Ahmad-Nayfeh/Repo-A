import { U0 } from './u0';
import { U1_1, U1_2, U1_3, U1_4 } from './u1';
import { U2_1, U2_2, U2_3, U2_4 } from './u2';
import type { Lesson } from './lesson';

/** The 3D lessons by id (D-106; Unit 1's four, D-107; Unit 2's four, D-108). Later units get theirs here as they are built. */
export const LESSONS: Record<string, Lesson> = {
  u0: U0, 'u1-1': U1_1, 'u1-2': U1_2, 'u1-3': U1_3, 'u1-4': U1_4, 'u2-1': U2_1, 'u2-2': U2_2, 'u2-3': U2_3, 'u2-4': U2_4,
};
