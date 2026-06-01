// babel-jest transform for tests only. Production build uses `tsc` (see
// tsconfig.build.json). Babel strips TS types syntactically, so it is
// TypeScript-version-agnostic — avoids ts-jest's lag behind TS 6.0.
// Type safety for tests is enforced separately by `pnpm typecheck`.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    '@babel/preset-typescript',
  ],
};
