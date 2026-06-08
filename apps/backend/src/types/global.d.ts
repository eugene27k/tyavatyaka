// Load-bearing workaround for @fastify/rate-limit@9.1.0 types
// (fastify/fastify-rate-limit#355). Its bundled `index.d.ts` references a global
// `WindowComponents` type via a `declare global` block that TS fails to resolve;
// `skipLibCheck` cannot suppress it because global augmentations are always
// type-checked. This shim satisfies the lookup so `tsc --noEmit` passes. It is a
// no-op at runtime (.d.ts only). DELETE this file when we upgrade to Fastify 5 +
// @fastify/rate-limit v10+, which ship corrected types. (Verified necessary:
// removing it reintroduces the TS error.)
declare global {
  type WindowComponents = {
    [key in 'Window' | 'WindowMs' | 'WindowComponent']: number;
  };
}

export {};
