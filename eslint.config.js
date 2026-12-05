import tseslint from 'typescript-eslint';

// Determinism rule (ARCHITECTURE §5): engine state code must not use implementation-approximated Math functions.
const forbiddenMath = ['exp', 'log', 'log10', 'log2', 'log1p', 'expm1', 'pow', 'sin', 'cos', 'tan', 'atan', 'atan2', 'asin', 'acos', 'hypot', 'cbrt', 'sinh', 'cosh', 'tanh', 'random']
  .map((property) => ({ object: 'Math', property, message: 'Non-deterministic across engines (ECMAScript implementation-approximated). Use engine/math/dmath or engine/rng.' }));

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'playwright-report/**', 'test-results/**'] },
  ...tseslint.configs.recommended,
  // a page keeps the shared route props (go) even when its header links replaced the back button (D-078)
  { rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] } },
  {
    files: ['src/engine/**/*.ts', 'src/data/**/*.ts'],
    rules: {
      'no-restricted-properties': ['error', ...forbiddenMath],
      'no-restricted-syntax': ['error', { selector: "BinaryExpression[operator='**']", message: 'Use dmath.pow (deterministic).' }],
    },
  },
  {
    // Labs never import the game (PLAN §4, D-033): they receive plain data (src/why/payload.ts) and call engine modules.
    files: ['src/lab/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        { group: ['**/engine/sim', '**/engine/bot', '**/engine/evidence', '**/engine/scenario/*', '**/ui/session', '**/why/replay', '**/career/*'], message: 'Labs must not import the game; use src/why/payload types and engine modules.' },
      ] }],
    },
  },
);
