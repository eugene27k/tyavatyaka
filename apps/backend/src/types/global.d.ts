// Workaround for @fastify/rate-limit@9.1.0 types (fastify/fastify-rate-limit#355).
// Its bundled `index.d.ts` references a global `WindowComponents` type via a
// `declare global` block that TypeScript fails to resolve, and `skipLibCheck`
// cannot suppress it because global augmentations are always type-checked.
// Declaring the type here satisfies the lookup. Safe to remove once we move to
// Fastify 5 + @fastify/rate-limit v10+ (which fixed these types).
declare global {
  type WindowComponents = {
    [key in 'Window' | 'WindowMs' | 'WindowComponent']: number;
  };
}

export {};
