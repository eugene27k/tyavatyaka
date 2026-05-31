/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: false,
  extends: ['expo'],
  ignorePatterns: ['node_modules', 'ios', 'android', '.expo', 'coverage', 'dist', 'build'],
  rules: {
    // Project conventions — extended in future stories as patterns emerge.
  },
};
