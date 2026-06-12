/**
 * Crisis resources (E4-S4 / E4-S7 core) — always reachable from the chat via the
 * SOS button. Static, UA-localized; no AI, no detection, so it can never fail
 * a mom in a crisis. The full red-flag detection + escalation flow (E4-S2/S5) and
 * a clinician-validated list land in E4 — these numbers should be confirmed with
 * the safety/legal lead before launch.
 */
export interface CrisisResource {
  name: string;
  detail: string;
  /** tel: / https: target for the row's primary action. */
  action: string;
}

export const CRISIS_INTRO =
  'Якщо тобі зараз дуже важко або є думки нашкодити собі чи комусь — ти не сама. ' +
  'Звернись по допомогу прямо зараз:';

export const CRISIS_RESOURCES: readonly CrisisResource[] = [
  {
    name: 'Lifeline Ukraine',
    detail: 'Цілодобова психологічна підтримка — 7333',
    action: 'tel:7333',
  },
  { name: 'Екстрена допомога', detail: 'Поліція / швидка — 112', action: 'tel:112' },
  {
    name: 'Лінія емоційної підтримки',
    detail: 'Безкоштовно, анонімно — 116 123',
    action: 'tel:116123',
  },
  {
    name: 'Дитяча лінія',
    detail: 'Підтримка для дітей і батьків — 116 111',
    action: 'tel:116111',
  },
];
