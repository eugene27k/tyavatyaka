import type { TemperamentTag } from '@/lib/temperament';

/**
 * temperament_quiz_v1 (E1-S9 / E9-S1). 8 single-select questions based on the
 * NYLS framework, simplified for the UA audience. Each option contributes one
 * tag; the last option of every question is «Не знаю» (skip → no tags). This
 * rubric is a v1 first-pass — the epic flags validation with a scientific advisor
 * (Світлана Ройз) before launch.
 */

export interface QuizOption {
  label: string;
  /** Tags this option contributes. Empty = «Не знаю» / skip. */
  tags: TemperamentTag[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
}

const SKIP: QuizOption = { label: 'Не знаю', tags: [] };

export const TEMPERAMENT_QUIZ: readonly QuizQuestion[] = [
  {
    id: 'new-situations',
    prompt: 'Як малюк реагує на нові ситуації?',
    options: [
      { label: 'Спершу спостерігає, потребує часу', tags: ['slow-to-warm'] },
      { label: 'Швидко вмикається і досліджує', tags: ['easy-adaptation'] },
      { label: 'Реагує дуже емоційно', tags: ['intense-reactions'] },
      SKIP,
    ],
  },
  {
    id: 'rhythm',
    prompt: 'Який у малюка ритм сну та їжі?',
    options: [
      { label: 'Регулярний, як годинник', tags: ['regular-routine'] },
      { label: 'Гнучкий, легко зміщується', tags: ['easy-adaptation'] },
      { label: 'Майже щодня різний', tags: ['high-energy'] },
      SKIP,
    ],
  },
  {
    id: 'activity',
    prompt: 'Який рівень активності?',
    options: [
      { label: 'Постійно в русі', tags: ['high-energy'] },
      { label: 'Помірний, врівноважений', tags: ['regular-routine'] },
      { label: 'Спокійний, любить спостерігати', tags: ['slow-to-warm'] },
      SKIP,
    ],
  },
  {
    id: 'loud-sounds',
    prompt: 'Як малюк реагує на гучні звуки?',
    options: [
      { label: 'Здригається, легко лякається', tags: ['sensitive'] },
      { label: 'Помічає, але швидко звикає', tags: ['easy-adaptation'] },
      { label: 'Майже не реагує', tags: ['high-energy'] },
      SKIP,
    ],
  },
  {
    id: 'displeasure',
    prompt: 'Як малюк показує невдоволення?',
    options: [
      { label: 'Голосно і бурхливо', tags: ['intense-reactions'] },
      { label: 'Похникує, але швидко відходить', tags: ['easy-adaptation'] },
      { label: 'Тихо, ледь помітно', tags: ['sensitive'] },
      SKIP,
    ],
  },
  {
    id: 'attention',
    prompt: 'Як довго утримує увагу на одній грі?',
    options: [
      { label: 'Швидко переключається', tags: ['high-energy'] },
      { label: 'Кілька хвилин', tags: ['regular-routine'] },
      { label: 'Може довго захоплюватись', tags: ['slow-to-warm'] },
      SKIP,
    ],
  },
  {
    id: 'new-people',
    prompt: 'Як реагує на нових людей?',
    options: [
      { label: 'Соромиться, тримається поруч зі мною', tags: ['slow-to-warm'] },
      { label: 'Спершу насторожена, потім відкривається', tags: ['sensitive'] },
      { label: 'Одразу привітна', tags: ['easy-adaptation'] },
      SKIP,
    ],
  },
  {
    id: 'soothing',
    prompt: 'Чи легко відволікти малюка від плачу?',
    options: [
      { label: 'Легко перемикається', tags: ['easy-adaptation'] },
      { label: 'Як коли', tags: ['sensitive'] },
      { label: 'Дуже складно заспокоїти', tags: ['intense-reactions'] },
      SKIP,
    ],
  },
];
