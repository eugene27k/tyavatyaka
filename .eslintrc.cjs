/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  ignorePatterns: [
    'node_modules',
    'apps/*/node_modules',
    'apps/*/ios',
    'apps/*/android',
    'apps/*/.expo',
    'coverage',
    'dist',
    'build',
    '_bmad-output',
  ],
  rules: {},
};
