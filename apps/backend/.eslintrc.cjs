/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: false,
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', '../../.eslintrc.cjs'],
  env: { node: true, es2022: true, jest: true },
  ignorePatterns: ['node_modules', 'dist', 'coverage'],
  rules: {
    // Project conventions — extended in future stories as patterns emerge.
  },
};
