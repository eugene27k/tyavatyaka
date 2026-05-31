module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          // No `root` — only the explicit `@/*` alias is supported, keeping
          // babel/Metro resolution strictly equivalent to tsconfig `paths`
          // and jest `moduleNameMapper`. (Rootless `import x from 'stores/...'`
          // is intentionally NOT resolvable so all three toolchains agree.)
          alias: {
            '@': './src',
          },
          extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
        },
      ],
    ],
  };
};
