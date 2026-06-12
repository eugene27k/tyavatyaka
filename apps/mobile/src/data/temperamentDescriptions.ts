import type { TemperamentTag } from '@/lib/temperament';

/**
 * temperament_descriptions_uk (E1-S9 / E9-S3). Friendly UA name + 1–2 sentence
 * description per tag, shown as result cards. Tone: warm, strengths-first.
 */
export const TEMPERAMENT_DESCRIPTIONS: Record<
  TemperamentTag,
  { name: string; description: string }
> = {
  'high-energy': {
    name: 'Маленький вулканчик',
    description:
      'Багато енергії та цікавості до світу. Я підкажу, як скеровувати цей запал — і не вигорати самій.',
  },
  sensitive: {
    name: 'Чутлива душа',
    description:
      'Помічає більше деталей, ніж однолітки. Це обдарованість, але легко перевантажує. Я підкажу, як з цим бережно працювати.',
  },
  'slow-to-warm': {
    name: 'Обережний дослідник',
    description:
      'Потребує часу, щоб звикнути до нового. Коли почувається у безпеці — поступово розкривається.',
  },
  'regular-routine': {
    name: 'Любить ритм',
    description:
      'Передбачуваність дає спокій. Разом збудуємо ніжний розпорядок дня, який підходить саме вам.',
  },
  'intense-reactions': {
    name: 'Яскраві емоції',
    description:
      'Відчуває все на повну силу. Я підкажу, як допомагати проживати великі почуття у маленькому тілі.',
  },
  'easy-adaptation': {
    name: 'Легко пливе за течією',
    description:
      'Швидко пристосовується до змін. Це справжній подарунок — і ми разом його збережемо.',
  },
};
