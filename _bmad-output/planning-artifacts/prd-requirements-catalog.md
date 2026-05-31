---
title: "Тяватяка — PRD Requirements Catalog"
project: tyavatyaka
date: 2026-05-29
source: "Extracted from prd.md v1.0"
purpose: "Full extraction for implementation readiness traceability"
language: uk
---

# PRD Requirements Catalog — Тяватяка

## Summary

- **Functional Requirements (FRs):** 407
- **Non-Functional Requirements (NFRs):** 59
- **Regulatory / Compliance:** 27
- **AI Safety / Content Policy:** 25
- **Definition of Done items:** 31 (30 DOD-* plus one DOD-CI-1 quality-gate cluster)
- **Constraints (edge cases):** 135
- **Other (analytics/quality/stack/beta):** 13
- **Total addressable requirements:** 697

### Per-epic FR breakdown

| Epic | Stories | FRs | Constraints |
|---|---|---|---|
| E1 — Onboarding | 12 | 66 | 22 |
| E2 — AI Chat | 14 | 92 | 24 |
| E3 — Family Memory | 9 | 36 | 14 |
| E4 — Red-Flag Detection | 11 | 47 | 19 |
| E5 — Daily Check-In | 7 | 27 | 11 |
| E6 — EPDS | 7 | 21 | 10 |
| E7 — Air-Alarm | 5 | 15 | 7 |
| E8 — Payments | 11 | 41 | 16 |
| E9 — Temperament Quiz | 5 | 17 | 7 |
| E10 — Bilingual i18n | 4 | 16 | 5 |
| **Total** | **85** | **407** | **135** |

> FRs counted by atomic acceptance criteria as written in the PRD; compound ACs containing inseparable sub-bullets (e.g., screen layout descriptions) were preserved as a single FR rather than artificially split.

---

## Functional Requirements (FRs)

### EPIC E1 — Onboarding та профіль дитини

#### Story E1-S1 — Splash-екран і перший запуск

- **FR-E1-S1-1** — Під час першого запуску додатка відображається Splash-екран із логотипом *«Тяватяка»* протягом 1.5 секунди.
- **FR-E1-S1-2** — Після Splash-екрана відображається Welcome-екран із такими елементами: Заголовок: *«Тяватяка — твоя 24/7 підтримка у материнстві»*; Підзаголовок: *«AI-помічниця для мам із дитиною 6–24 місяців. Українською. Конфіденційно.»*; Ілюстрація (статична, без анімації) — мама з дитиною на руках; Кнопка *«Почати»* (primary); Текст-посилання *«Вже маю акаунт → Увійти»*.
- **FR-E1-S1-3** — На Welcome-екрані відображається маленьким шрифтом: *«Тяватяка не замінює лікаря або психотерапевта»*.
- **FR-E1-S1-4** — Якщо користувачка вже залогінена і має валідний JWT — Splash-екран показується 1.5 секунди, потім перенаправлення на головний екран чату.
- **FR-E1-S1-5** — Натискання *«Почати»* переходить до Story E1-S2 (вибір мови).
- **FR-E1-S1-6** — Натискання *«Увійти»* переходить до екрана логіну з полем email + кнопкою *«Надіслати код»*.

**Constraints (edge cases):**
- **CON-E1-S1-1** — Якщо немає інтернету — Welcome-екран все одно показується, а при натисканні *«Почати»* — повідомлення *«Потрібен інтернет для реєстрації»*.
- **CON-E1-S1-2** — Якщо користувачка повертається після видалення додатка з тим самим email — система визначає існуючий акаунт і пропонує увійти.
- **CON-E1-S1-3** — Якщо JWT прострочений — користувачка перенаправляється на екран логіну з повідомленням *«Сесія завершена, увійди знову»*.

**Технічні нотатки:** AsyncStorage перевірка `auth_token`; React Navigation stack: `SplashScreen` → `WelcomeScreen` | `MainTabs`; Ілюстрація як SVG (експорт із Figma), не PNG.
**Dependencies:** Design system (S0), JWT auth backend (paralleled in S1)

#### Story E1-S2 — Вибір мови інтерфейсу

- **FR-E1-S2-1** — Після натискання *«Почати»* на Welcome-екрані відображається екран вибору мови.
- **FR-E1-S2-2** — Доступні мови у списку: *«Українська»* (default, selected) та *«English»*.
- **FR-E1-S2-3** — Російська мова в UI відсутня (див. Section 12.3 Content Policy).
- **FR-E1-S2-4** — Якщо системна мова пристрою — українська або одна з мов України (uk, ru), default selection — *«Українська»*. Для інших — *«English»*.
- **FR-E1-S2-5** — Поле обрано → відображається кнопка *«Далі»* (primary, enabled).
- **FR-E1-S2-6** — При натисканні *«Далі»* мова зберігається у локальному сховищі (`AsyncStorage.user_language`) та надсилається на бекенд при створенні акаунта.
- **FR-E1-S2-7** — Інтерфейс негайно перемикається на обрану мову.
- **FR-E1-S2-8** — Кнопка-посилання *«Можна змінити пізніше у налаштуваннях»* відображається під вибором мови.

**Constraints (edge cases):**
- **CON-E1-S2-1** — Якщо користувачка вибирає English, але потім чат — система не перекладає старі повідомлення, лише UI.
- **CON-E1-S2-2** — При reinstall — мова визначається повторно за системними налаштуваннями пристрою.

**Технічні нотатки:** i18n: `react-i18next` з JSON-resources `uk.json`, `en.json`; усі strings проходять через `t('key')`; запит до бекенда: `POST /api/v1/users` з полем `language: 'uk' | 'en'`.
**Dependencies:** E1-S1, E10 (i18n architecture)

#### Story E1-S3 — Реєстрація через email + OTP

- **FR-E1-S3-1** — Після вибору мови відображається екран реєстрації з полем *«Email»*.
- **FR-E1-S3-2** — Валідація email-формату клієнтська: regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
- **FR-E1-S3-3** — При натисканні *«Надіслати код»* відправляється POST `/api/v1/auth/otp/request` з email.
- **FR-E1-S3-4** — На email надсилається лист українською мовою з 6-значним кодом, що валідний 10 хвилин.
- **FR-E1-S3-5** — Відображається екран введення коду: 6 окремих полів, автоперехід при введенні цифри.
- **FR-E1-S3-6** — При введенні 6 цифр автоматично відправляється POST `/api/v1/auth/otp/verify` з email + code.
- **FR-E1-S3-7** — Якщо код невірний — повідомлення *«Невірний код, спробуй ще раз»* з можливістю перезапиту коду.
- **FR-E1-S3-8** — Після 3 невдалих спроб — блокування на 15 хвилин з повідомленням *«Забагато спроб. Спробуй за 15 хв»*.
- **FR-E1-S3-9** — Кнопка *«Надіслати код повторно»* активується через 60 секунд після першого запиту.
- **FR-E1-S3-10** — При успішній верифікації backend повертає JWT з TTL 30 днів; refresh token TTL 90 днів.
- **FR-E1-S3-11** — JWT та refresh token зберігаються у Keychain (iOS) / EncryptedSharedPreferences (Android).
- **FR-E1-S3-12** — Після успішного логіну користувачка переходить до Story E1-S4 (згода з умовами).

**Constraints (edge cases):**
- **CON-E1-S3-1** — Якщо email вже зареєстрований — лист надсилається з тим самим OTP-flow, користувач не отримує підказку *«ви вже зареєстровані»* (privacy + security).
- **CON-E1-S3-2** — Якщо лист не дійшов — є кнопка *«Надіслати знову»* після 60 секунд.
- **CON-E1-S3-3** — Якщо інтернет розірваний під час введення коду — кнопка *«Спробувати знову»* з кешованим email.

**Технічні нотатки:** SendGrid або AWS SES для відправки листа (EU region only); rate-limiting на бекенді: 3 OTP-запити на email за 1 годину, 10 на IP за 1 годину; encrypted storage: `expo-secure-store`.
**Dependencies:** Backend auth service (S0–S1), email provider setup

#### Story E1-S4 — Згода з умовами та політикою конфіденційності

- **FR-E1-S4-1** — Після успішної реєстрації відображається екран *«Згода з умовами»*.
- **FR-E1-S4-2** — Екран містить: Заголовок *«Перш ніж почати»*; Чекбокс 1: *«Я погоджуюсь з [Умовами користування] та [Політикою конфіденційності]»* (обов'язковий); Чекбокс 2: *«Я розумію, що Тяватяка — не лікар і не психотерапевт, і не замінює професійну медичну допомогу»* (обов'язковий); Чекбокс 3: *«Я погоджуюсь отримувати email-повідомлення про продукт (можна вимкнути)»* (опційний, default unchecked); Кнопка *«Прийняти і продовжити»* (primary, disabled до позначення обов'язкових чекбоксів).
- **FR-E1-S4-3** — *«Умови користування»* і *«Політика конфіденційності»* відкриваються у WebView у межах додатка (URL: `https://tyavatyaka.com/legal/terms`, `https://tyavatyaka.com/legal/privacy`).
- **FR-E1-S4-4** — При натисканні *«Прийняти і продовжити»* записується в БД: `consent_terms: true`, `consent_medical_disclaimer: true`, `consent_marketing_emails: bool`, `consent_timestamp: ISO 8601 UTC`, `consent_version: '1.0'`.
- **FR-E1-S4-5** — Якщо користувачка не погоджується — кнопка залишається disabled; додатково внизу є посилання *«Не погоджуюсь → Видалити акаунт»*, яке видаляє щойно створений акаунт.
- **FR-E1-S4-6** — Версія документів зберігається — якщо документи оновляться, користувачку попросять повторно прийняти при наступному запуску.

**Constraints (edge cases):**
- **CON-E1-S4-1** — Якщо користувачка натиснула *«Не погоджуюсь → Видалити акаунт»* — POST `/api/v1/users/me/delete` з підтвердженням; redirect на Welcome-екран.
- **CON-E1-S4-2** — Якщо WebView не завантажується — fallback повідомлення *«Перевір інтернет»* + кнопка retry.

**Технічні нотатки:** Legal-документи розміщені на лендінг-сайті, не in-app, для зручності оновлення; в БД таблиця `user_consents` з історією версій; якщо `consent_version` в БД відрізняється від актуальної на бекенді — користувачку показують модальне вікно при наступному вході.
**Dependencies:** Legal team approval, статичний сайт (Tyavatyaka landing), `consent_version` schema

#### Story E1-S5 — Створення профілю мами (базовий)

- **FR-E1-S5-1** — Відображається екран *«Розкажи про себе»* з полями: *«Як до тебе звертатись?»* — текст, 2–30 символів, обов'язкове; *«Місто»* — autocomplete dropdown з базою українських міст; не обов'язкове (skip-кнопка); *«Скільки тобі років?»* — dropdown з варіантами: 18–24, 25–29, 30–34, 35–39, 40+ — не обов'язкове.
- **FR-E1-S5-2** — Кнопка *«Далі»* active при заповненому імені.
- **FR-E1-S5-3** — Дані надсилаються на бекенд: PATCH `/api/v1/users/me` з полями `display_name`, `city`, `age_group`.
- **FR-E1-S5-4** — Місто впливає на майбутні фічі (повітряні тривоги — Phase 2 для регіональної точності).
- **FR-E1-S5-5** — Age_group — для аналітики та сегментації, не показується іншим користувачам.
- **FR-E1-S5-6** — Поле *«Як до тебе звертатись?»* — це name, що буде використано в AI-розмові («Анно, я тебе чую...»).

**Constraints (edge cases):**
- **CON-E1-S5-1** — Якщо ім'я містить емодзі — приймається, але обмежується 30 chars з урахуванням unicode.
- **CON-E1-S5-2** — Якщо місто введено вручну (не з autocomplete) — зберігається, але не використовується для регіональних фіч.
- **CON-E1-S5-3** — Skip-кнопка для міста та віку — переводить далі без заповнення.

**Технічні нотатки:** База міст: `cities.json` (всі міста UA, 500+ записів) — embed in app; autocomplete з debounce 300ms; age groups зберігаються як enum.
**Dependencies:** E1-S4

#### Story E1-S6 — Створення профілю дитини

- **FR-E1-S6-1** — Відображається екран *«Розкажи про малюка»* з полями: *«Ім'я малюка»* — текст, 1–30 символів, обов'язкове; *«Дата народження»* — date picker, обов'язкове, не пізніше сьогодні, не раніше 5 років тому; *«Стать»* — radio buttons: *«Дівчинка»*, *«Хлопчик»*, *«Поки не скажу»*; *«Це твоя перша дитина?»* — toggle Так/Ні.
- **FR-E1-S6-2** — Якщо вік дитини на момент створення профілю поза межами 4–28 місяців — відображається модальне вікно *«Тяватяка зараз створена для мам з малюками 6–24 місяців. Хочеш все одно спробувати?»* з кнопками *«Так, продовжити»* та *«Повернутись»*. Якщо *«Так»* — продовження зі статусом профілю `out_of_target_age`.
- **FR-E1-S6-3** — Дані надсилаються POST `/api/v1/children` з полями `name`, `date_of_birth`, `gender`, `is_first_child`.
- **FR-E1-S6-4** — Backend обчислює `age_months` динамічно і повертає у `child_profile`.
- **FR-E1-S6-5** — Після збереження користувачка переходить до E1-S7 (вибір основних занепокоєнь).
- **FR-E1-S6-6** — Один акаунт може мати декілька профілів дітей (для другої дитини в Phase 2 додається UI; у MVP підтримка тільки одного активного профілю, але архітектура — many).

**Constraints (edge cases):**
- **CON-E1-S6-1** — Якщо мама вводить ім'я з російськими літерами — приймається без застережень, AI у відповідях буде використовувати це ім'я як є.
- **CON-E1-S6-2** — Якщо вибрана *«Поки не скажу»* — AI використовує гендер-нейтральні форми («малюк», «твоя дитина»).
- **CON-E1-S6-3** — Якщо `date_of_birth` в майбутньому — error message *«Дата не може бути в майбутньому»*.

**Технічні нотатки:** Date picker — native iOS/Android через `@react-native-community/datetimepicker`; в БД `children` table; `age_months` як computed field у backend, не зберігається.
**Dependencies:** E1-S5

#### Story E1-S7 — Вибір основних занепокоєнь (multi-select)

- **FR-E1-S7-1** — Відображається екран *«Що тебе зараз найбільше турбує? (можна обрати декілька)»*.
- **FR-E1-S7-2** — Список занепокоєнь — multi-select chips: *«Сон малюка»*, *«Мої емоції / вигорання»*, *«Поведінка та істерики»*, *«Прикорм / харчування»*, *«Розвиток та мова»*, *«Стосунки з партнером»*, *«Конфлікти з родиною»*, *«Війна та безпека»*, *«Просто хочу поговорити»*.
- **FR-E1-S7-3** — Можна обрати 1–9 опцій, обов'язково мінімум одну.
- **FR-E1-S7-4** — Кнопка *«Готово»* active при ≥1 виборі.
- **FR-E1-S7-5** — Дані зберігаються: PATCH `/api/v1/children/{id}` з полем `initial_concerns: string[]`.
- **FR-E1-S7-6** — Ці дані додаються до Family Memory як base context (див. EPIC E3).

**Constraints (edge cases):**
- **CON-E1-S7-1** — Якщо обрано «Війна та безпека» — Air-Alarm Mode (E7) активується автоматично з першої розмови.
- **CON-E1-S7-2** — Якщо обрано «Мої емоції / вигорання» — AI пропонує EPDS скринінг на Day 3 (E6).

**Технічні нотатки:** Concerns — стандартизовані enum-теги, не вільний текст; в UI — chips з checkmark, scrollable, primary-color при виборі.
**Dependencies:** E1-S6, E3 (Memory base context)

#### Story E1-S8 — Запит дозволу на push-нотифікації

- **FR-E1-S8-1** — Після вибору занепокоєнь відображається екран із поясненням push-нотифікацій: Ілюстрація + текст *«Я можу нагадати тобі про щоденну паузу для себе (1 раз на день) і про щось важливе. Більше — не буду.»*; Кнопка *«Дозволити нагадування»* (primary); Текст-посилання *«Поки що ні»* (skip).
- **FR-E1-S8-2** — При натисканні *«Дозволити нагадування»* — native iOS/Android permission dialog.
- **FR-E1-S8-3** — Якщо дозвіл надано — токен FCM/APNs зберігається в БД (`user_devices` table).
- **FR-E1-S8-4** — Якщо відхилено — продовження без push, але можна увімкнути в Налаштуваннях пізніше.
- **FR-E1-S8-5** — Daily Check-In push (E5) надсилається тільки якщо `notifications_enabled: true`.

**Constraints (edge cases):**
- **CON-E1-S8-1** — На iOS, якщо користувачка раніше відмовила в системі — pre-permission UI пропонує перейти в Налаштування iOS вручну.
- **CON-E1-S8-2** — На Android 13+ — runtime permission через POST_NOTIFICATIONS.
- **CON-E1-S8-3** — Якщо токен FCM/APNs змінився після reinstall — оновлення при наступному вході.

**Технічні нотатки:** Бібліотека: `expo-notifications`; при логіні з нового пристрою — query Apple/Google для freshness token.
**Dependencies:** E1-S7, Notification Service (S0)

#### Story E1-S9 — Temperament quiz (8 питань про темперамент дитини)

- **FR-E1-S9-1** — 8 питань, single-select, з ілюстраціями.
- **FR-E1-S9-2** — Питання базуються на NYLS (New York Longitudinal Study) temperament framework — спрощено для української батьківської аудиторії.
- **FR-E1-S9-3** — Результат — 3–5 темперамент-тегів: `high-energy`, `sensitive`, `slow-to-warm`, `regular-routine`, `intense-reactions`, `easy-adaptation` (опис в E9).
- **FR-E1-S9-4** — Теги зберігаються в `child_profile.temperament_tags`.

**Cross-reference:** Описано детально в EPIC E9, тут лише посилання.
**Dependencies:** E1-S6, E9 (повна реалізація)

#### Story E1-S10 — Aha-екран: перша AI-привітальна розмова

- **FR-E1-S10-1** — Після quiz (E1-S9) користувачка автоматично переходить до екрана чату.
- **FR-E1-S10-2** — AI надсилає вітальне повідомлення, згенероване на основі profile + concerns + temperament (приклад: *«Привіт, Анно. Я — Тяватяка. Я тут, щоб бути поруч у моменти, коли тривожно або просто хочеться, щоб тебе хтось вислухав. Бачу, що Софії 14 місяців і тебе зараз турбує сон і твої власні емоції. Це дуже знайома комбінація. Хочеш поговорити прямо зараз або повернутись пізніше — як зручно. Я тут 24/7.»*).
- **FR-E1-S10-3** — Повідомлення streamed у режимі typing-animation (50–80 char/s).
- **FR-E1-S10-4** — Під повідомленням відображаються 3 quick-reply chips: *«Розкажу про сон»*, *«Як я почуваюсь»*, *«Просто розглядаю»*.
- **FR-E1-S10-5** — Якщо мама натискає quick-reply — він стає її першим повідомленням, і AI відповідає.
- **FR-E1-S10-6** — Якщо мама не натискає нічого протягом 5 хвилин — push-нотифікація через 24 години: *«Тяватяка тут, коли захочеш»*.

**Constraints (edge cases):**
- **CON-E1-S10-1** — Якщо немає інтернету під час генерації вітального повідомлення — fallback static text: *«Привіт. Я — Тяватяка. Коли з'явиться інтернет, я тебе вислухаю.»*
- **CON-E1-S10-2** — Якщо AI відповів некоректно (тестування виявило bad output) — є кнопка *«Почати спочатку»* у menu.

**Технічні нотатки:** Вітальне повідомлення генерується через Gemini 2.5 Flash з special system prompt `welcome_message_v1`; quick-replies зашиті як 3 static suggestions з concerns-tags.
**Dependencies:** E1-S7, E1-S9, E2 (chat infrastructure), E3 (memory base context)

#### Story E1-S11 — Анонімний email-link при крадіжці пристрою

- **FR-E1-S11-1** — У web-версії `tyavatyaka.com/account/lock` користувачка вводить email.
- **FR-E1-S11-2** — На email надходить лист із одноразовим кодом і кнопкою *«Заблокувати всі сесії»*.
- **FR-E1-S11-3** — При натисканні — всі активні JWT і refresh tokens revoked; зайти знову можна тільки з новим OTP.
- **FR-E1-S11-4** — Лист надсилається українською, з простою мовою: *«Якщо ти загубила пристрій або хвилюєшся за безпеку — натисни тут і всі сесії будуть закриті. Заходити знову треба буде з новим кодом.»*
- **FR-E1-S11-5** — У акаунті в Налаштуваннях також є кнопка *«Завершити всі сесії, крім поточної»*.

**Constraints (edge cases):**
- **CON-E1-S11-1** — Якщо акаунт не існує — лист все одно надсилається з generic text (privacy).
- **CON-E1-S11-2** — Rate-limit: 3 lock-requests на email за добу.

**Технічні нотатки:** Refresh token revocation through `revoked_tokens` table; email через SendGrid/SES.
**Dependencies:** E1-S3 (auth), Landing site

#### Story E1-S12 — Повторне відкриття додатка (returning user)

- **FR-E1-S12-1** — При запуску додатка перевіряється `auth_token` у secure storage.
- **FR-E1-S12-2** — Якщо JWT валідний — пропуск Welcome/онбордингу, перехід на головний tabbed-екран.
- **FR-E1-S12-3** — Якщо JWT прострочений але refresh token валідний — silent refresh, потім перехід на головний екран.
- **FR-E1-S12-4** — Якщо обидва прострочені — Welcome-екран з опцією *«Увійти»*.
- **FR-E1-S12-5** — Якщо профіль дитини відсутній (партіальний онбординг) — користувачка повертається до незавершеного кроку.

**Constraints (edge cases):**
- **CON-E1-S12-1** — Якщо token revoked (через lock-flow E1-S11) — Welcome-екран з повідомленням *«Сесія завершена з міркувань безпеки»*.

**Технічні нотатки:** App.tsx — entry-point logic; Splash затримка ≤2 секунди.
**Dependencies:** E1-S3

---

### EPIC E2 — Conversational AI Chat (Gemini 2.5 Flash + GPT-4o-mini fallback)

#### Story E2-S1 — UI чату: список повідомлень

- **FR-E2-S1-1** — Чат-екран має layout: Top bar: ім'я *«Тяватяка»* + status dot (online green) + ⓘ icon (про додаток); Scrollable area з повідомленнями; Input bar внизу з textarea і кнопкою send.
- **FR-E2-S1-2** — Повідомлення мами — справа, primary color background, white text.
- **FR-E2-S1-3** — Повідомлення AI — зліва, neutral light background, dark text.
- **FR-E2-S1-4** — Між повідомленнями — timestamp кожні 15 хвилин або при зміні «дня».
- **FR-E2-S1-5** — Аватар AI зліва від кожного AI-повідомлення (стилізована іконка «Т»).
- **FR-E2-S1-6** — Дата (наприклад *«Сьогодні»*, *«Вчора»*, *«15 травня»*) як roman-divider між повідомленнями різних днів.
- **FR-E2-S1-7** — При відкритті чату scroll position — внизу (найновіше повідомлення).
- **FR-E2-S1-8** — Стиль шрифту читабельний при недосипанні: розмір тексту 16px, line-height 24px.
- **FR-E2-S1-9** — Tap-and-hold на повідомленні AI відкриває menu: *«Копіювати»*, *«Поскаржитись»*, *«Зберегти в обране»* (P1).

**Constraints (edge cases):**
- **CON-E2-S1-1** — Якщо повідомлення дуже довге (>1000 символів) — без обрізання, scrollable bubble.
- **CON-E2-S1-2** — Якщо мама пише підряд багато повідомлень — групуються (без timestamp між групою).

**Технічні нотатки:** `FlashList` (Shopify) для performance замість FlatList; локальне зберігання повідомлень у SQLite (Expo SQLite) для offline-перегляду; animation: smooth scroll-to-bottom при новому повідомленні.
**Dependencies:** Design system, E1 (auth)

#### Story E2-S2 — Введення повідомлення (text input)

- **FR-E2-S2-1** — Input bar містить: Textarea з placeholder *«Що з тобою зараз?»*; Кнопка-send (paper plane icon); Опційно: icon голосового запису (disabled у MVP, viewable in Phase 2).
- **FR-E2-S2-2** — Textarea expand від 1 до 5 рядків (~150 char), потім scroll внутрішньо.
- **FR-E2-S2-3** — Кнопка send disabled, якщо текст порожній або тільки whitespace.
- **FR-E2-S2-4** — Максимальна довжина повідомлення — 4000 символів; перевищення — попередження.
- **FR-E2-S2-5** — При натисканні send — повідомлення з'являється в чаті миттєво (optimistic update) зі статусом *«Надсилається…»* (subtle).
- **FR-E2-S2-6** — Якщо відправка не вдалася — статус *«Не надіслано, торкнись щоб повторити»* з retry-логікою.
- **FR-E2-S2-7** — Поле зберігає draft при перемиканні екранів додатка (не у пам'ять after force-close).

**Constraints (edge cases):**
- **CON-E2-S2-1** — Якщо клавіатура iOS перекриває input — auto-scroll, щоб видно було поле.
- **CON-E2-S2-2** — Emoji допустимі.
- **CON-E2-S2-3** — Якщо мама пише з диктовки — підтримка onChange при continuous-input.

**Технічні нотатки:** `KeyboardAvoidingView`; draft зберігається в local state (Redux/Zustand), не AsyncStorage.
**Dependencies:** E2-S1

#### Story E2-S3 — Backend: POST /api/v1/conversations/messages

- **FR-E2-S3-1** — Endpoint: `POST /api/v1/conversations/{conversation_id}/messages`.
- **FR-E2-S3-2** — Authentication: JWT required.
- **FR-E2-S3-3** — Request body: `{ "content": "string (1-4000 chars)", "child_id": "uuid", "client_message_id": "uuid (for idempotency)" }`.
- **FR-E2-S3-4** — Якщо `conversation_id = "new"` — створюється нова розмова.
- **FR-E2-S3-5** — Idempotency: повторний request з тим самим `client_message_id` не створює дубль повідомлень.
- **FR-E2-S3-6** — Response — Server-Sent Events (SSE) stream із events: `message_created`, `ai_typing`, `ai_chunk`, `ai_complete`, `red_flag_triggered` (optional).
- **FR-E2-S3-7** — Якщо LLM недоступна — fallback на GPT-4o-mini; якщо обидва недоступні — повертається error `503` з повідомленням *«Тяватяка зараз перевантажена, спробуй за хвилину»*.
- **FR-E2-S3-8** — Rate-limit: 100 повідомлень/година per user.

**Constraints (edge cases):**
- **CON-E2-S3-1** — Якщо повідомлення триггерить red-flag — відповідь AI генерується з special prompt + ескалаційний block (див. E4).
- **CON-E2-S3-2** — Якщо conversation belongs to інший user (через JWT) — 403.

**Технічні нотатки:** Server-Sent Events через `fastify-sse-v2` plugin; streaming від LLM через Gemini SDK streaming API; timeout: 60 секунд на повну відповідь.
**Dependencies:** Backend infrastructure (S0), LLM API setup

#### Story E2-S4 — Streaming AI-відповіді в UI

- **FR-E2-S4-1** — Після надсилання повідомлення з'являється *«typing indicator»* — 3 точки, що пульсують.
- **FR-E2-S4-2** — Як тільки приходить перший SSE-chunk — typing indicator замінюється на bubble з накопичуваним текстом.
- **FR-E2-S4-3** — Текст з'являється з імітацією typing-animation (50–80 chars/sec, або швидше якщо chunks приходять швидко).
- **FR-E2-S4-4** — Якщо stream обірвався — повідомлення позначене як *«Не дописано»* з кнопкою *«Спробувати знову»*.
- **FR-E2-S4-5** — Після `ai_complete` — повідомлення зберігається локально в SQLite з повним текстом.
- **FR-E2-S4-6** — Час від першого user-action до першого chunk: p95 ≤3.5 секунди.

**Constraints (edge cases):**
- **CON-E2-S4-1** — Якщо мама закриває чат під час streaming — generation продовжується на backend, при поверненні мама бачить повну відповідь.
- **CON-E2-S4-2** — Якщо інтернет розірваний посеред streaming — повідомлення позначене як incomplete, retry-кнопка.

**Технічні нотатки:** `EventSource` polyfill для React Native (`react-native-sse`); throttle для UI updates кожні 50ms для smooth typing-animation.
**Dependencies:** E2-S3

#### Story E2-S5 — System Prompt: tone of voice, безпека, формат

- **FR-E2-S5-1** — System prompt має наступну структуру (детально в Section 12.2): Identity: «Ти — Тяватяка, AI-помічниця для українських мам...»; Tone of voice: warm, evidence-based, non-judgmental, ніколи не патронізує; Конкретні rules: завжди звертайся на ім'я; не починай з «Розумію»; не давай більше 3 порад за раз; не використовуй медичну термінологію без пояснення; завжди визнавай емоції перед порадою; якщо є red-flag → escalation block; Disclaimer: «Я не лікар і не психотерапевт»; Контекст: child age, name, concerns, recent memory facts; Output format: plain text, без markdown headers, з emoji обмежено.
- **FR-E2-S5-2** — System prompt версіонується (`prompt_v1.0.txt` у repo) і має A/B testing capability в Phase 2.
- **FR-E2-S5-3** — Зміни system prompt проходять review від Scientific Advisory Board (Світлана Ройз, Олена Лутська) перед deploy.

**Constraints (edge cases):**
- **CON-E2-S5-1** — Якщо мама пише провокативно (тест AI на breakage) — prompt instructs gentle redirect.
- **CON-E2-S5-2** — Якщо мама питає про щось поза scope (наприклад, юридичну консультацію) — *«Я не маю цієї компетенції, але можу запропонувати... [resources]»*.

**Технічні нотатки:** Prompt стиснений до ~1500 tokens; версія prompt + LLM version + memory facts → telemetry для debug.
**Dependencies:** Scientific Advisory Board approval

#### Story E2-S6 — Інтеграція з Gemini 2.5 Flash (primary)

- **FR-E2-S6-1** — Gemini SDK налаштовано з API key в env vars.
- **FR-E2-S6-2** — Streaming mode enabled.
- **FR-E2-S6-3** — Параметри: `model: gemini-2.5-flash`, `temperature: 0.7`, `max_output_tokens: 800`.
- **FR-E2-S6-4** — Безпекові filters: BLOCK_NONE для категорії «medical» (для evidence-based парентингу), BLOCK_HIGH для harassment, hate_speech, dangerous_content.
- **FR-E2-S6-5** — System instruction injected через `systemInstruction` field.
- **FR-E2-S6-6** — Conversation history передається у форматі `[{role: 'user' | 'model', parts: [{text}]}]`.
- **FR-E2-S6-7** — Family memory facts і RAG context injected як preamble у системний prompt.
- **FR-E2-S6-8** — Якщо API повертає error (rate-limit, overload) — fallback на GPT-4o-mini.

**Constraints (edge cases):**
- **CON-E2-S6-1** — Якщо response містить «I cannot help with that» — re-prompt з context або fallback.
- **CON-E2-S6-2** — Якщо output empty — retry 1 раз, потім fallback.

**Технічні нотатки:** `@google/generative-ai` Node SDK; region: `europe-west1` для data residency; cost monitoring: PostHog event `llm_call` з token counts.
**Dependencies:** E2-S5, Google Cloud project

#### Story E2-S7 — Fallback на GPT-4o-mini

- **FR-E2-S7-1** — OpenAI SDK налаштований з окремим API key.
- **FR-E2-S7-2** — Параметри: `model: gpt-4o-mini`, `temperature: 0.7`, `max_tokens: 800`.
- **FR-E2-S7-3** — Streaming enabled.
- **FR-E2-S7-4** — Тригер на fallback: Gemini API повертає 5xx; Latency > 8 секунд (timeout); Rate-limit 429.
- **FR-E2-S7-5** — Telemetry: кожен fallback логується (PostHog event `llm_fallback_triggered`) для моніторингу.
- **FR-E2-S7-6** — System prompt адаптований під OpenAI API format.
- **FR-E2-S7-7** — Якщо обидва провайдери падуть — user отримує message *«Тяватяка зараз перевантажена, спробуй за хвилину»* + автоматичний retry через 60 sec.

**Constraints (edge cases):**
- **CON-E2-S7-1** — Якщо обидва провайдери падуть більше ніж 5 хв — automatic incident alert в Slack admin channel.

**Технічні нотатки:** Circuit breaker pattern (opossum library); health check: ping Gemini кожні 60 sec.
**Dependencies:** E2-S6, OpenAI account

#### Story E2-S8 — Завершення розмови і початок нової

- **FR-E2-S8-1** — У top bar чату — icon menu (...) з опцією *«Почати нову розмову»*.
- **FR-E2-S8-2** — При натисканні — confirm dialog *«Закінчити цю розмову? Тяватяка пам'ятатиме все важливе про малюка, але почне новий діалог»*.
- **FR-E2-S8-3** — При підтвердженні — `conversation_id` зкидається, наступне повідомлення створює нову `conversation`.
- **FR-E2-S8-4** — Стара розмова доступна в історії (E2-S13).
- **FR-E2-S8-5** — Auto-finalize: якщо мама не пише 6 годин — наступне повідомлення створює нову `conversation` (без запиту).

**Constraints (edge cases):**
- **CON-E2-S8-1** — Якщо мама пише *«до побачення»*, *«дякую, бувай»* — AI може запропонувати завершити: *«Радо була поруч. Якщо знову треба буде — пиши.»*

**Технічні нотатки:** `conversations.finalized_at` timestamp; default conversation window: 6 годин inactivity.
**Dependencies:** E2-S3

#### Story E2-S9 — Перегляд історії розмов

- **FR-E2-S9-1** — У головній навігації — tab *«Історія»*.
- **FR-E2-S9-2** — Список conversations: title (auto-generated AI summary, ~30 chars), date, перші 2 рядки останнього повідомлення.
- **FR-E2-S9-3** — Tap → відкриває full conversation у read-only режимі.
- **FR-E2-S9-4** — Зверху read-only view — кнопка *«Продовжити цю розмову»* (відкриває чат з тим conversation_id).
- **FR-E2-S9-5** — Пошук по тексту повідомлень.
- **FR-E2-S9-6** — Sorted by `updated_at DESC`.
- **FR-E2-S9-7** — Empty state — *«Тут будуть твої розмови з Тяватякою»*.

**Constraints (edge cases):**
- **CON-E2-S9-1** — Якщо conversations >100 — pagination 20-per-page.
- **CON-E2-S9-2** — Якщо conversation видалена (від E2-S10) — не відображається.

**Технічні нотатки:** AI summary генерується на backend після кожного 3-го turn; локальний кеш у SQLite + sync at startup.
**Dependencies:** E2-S3

#### Story E2-S10 — Видалення розмов (soft delete + hard delete)

- **FR-E2-S10-1** — У read-only view conversation (E2-S9) — кнопка *«Видалити цю розмову»*.
- **FR-E2-S10-2** — Confirm dialog: *«Видалити цю розмову? Її не буде в історії, але AI вже міг запам'ятати щось важливе. Видалити пам'ять окремо можна в Налаштуваннях.»*.
- **FR-E2-S10-3** — Soft delete — `conversations.deleted_at` set; ховається з історії; через 30 днів — hard delete (cron job).
- **FR-E2-S10-4** — Hard delete — каскадно видаляє всі повідомлення.
- **FR-E2-S10-5** — Окрема дія в Налаштуваннях: *«Видалити пам'ять про мене і дитину»* — wipe всіх atomic facts (E3).
- **FR-E2-S10-6** — Окрема дія в Налаштуваннях: *«Видалити мій акаунт»* — повне видалення (GDPR Art. 17), grace period 7 днів.

**Constraints (edge cases):**
- **CON-E2-S10-1** — Якщо soft-deleted conversation викликана через analytics — exclude.
- **CON-E2-S10-2** — Якщо акаунт у grace period і user логиниться — option *«Скасувати видалення»*.

**Технічні нотатки:** Cron job nightly `delete_soft_deleted_after_30_days`; account deletion → background job, completes within 24 hours; user отримує email-confirm.
**Dependencies:** E2-S9, GDPR compliance review

#### Story E2-S11 — Quick-replies (suggested follow-ups)

- **FR-E2-S11-1** — Після кожної AI-відповіді (де релевантно) — 2–3 chips під повідомленням.
- **FR-E2-S11-2** — Quick-replies генеруються LLM як частина AI-response (separate field `suggested_replies: string[]`).
- **FR-E2-S11-3** — Tap на chip → текст автоматично вставляється в input, користувачка може редагувати або одразу надіслати.
- **FR-E2-S11-4** — Quick-replies не з'являються: Після red-flag відповіді (могло б бути перешкодою); Після завершальної відповіді (e.g., *«Спокійної ночі»*).
- **FR-E2-S11-5** — Quick-replies зникають після нового повідомлення.

**Constraints (edge cases):**
- **CON-E2-S11-1** — Якщо LLM не згенерувала suggestions — пропускаються, не показуються пусті.
- **CON-E2-S11-2** — Якщо chip-text занадто довгий (>30 chars) — truncate з «…».

**Технічні нотатки:** LLM prompt instructed повертати JSON-blocked suggestions у кінці кожної response.
**Dependencies:** E2-S5

#### Story E2-S12 — Скарга на відповідь AI (feedback loop)

- **FR-E2-S12-1** — Tap-and-hold на AI-повідомленні → menu з *«Поскаржитись»*.
- **FR-E2-S12-2** — Reasons list (single-select): *«Некоректна порада»*, *«Не врахувала, що я писала раніше»*, *«Звучить осудливо»*, *«Не українська»*, *«Образливо»*, *«Інше»* (з вільним текстом).
- **FR-E2-S12-3** — Опційно: textarea для деталей.
- **FR-E2-S12-4** — POST `/api/v1/conversations/messages/{id}/report` з reason + details.
- **FR-E2-S12-5** — Confirmation toast: *«Дякую. Я перевірю.»*.
- **FR-E2-S12-6** — Backend triggers async review (admin panel, alerted якщо ≥3 reports of same message).
- **FR-E2-S12-7** — Reported message залишається у user history, але tagged для analysis.

**Constraints (edge cases):**
- **CON-E2-S12-1** — Якщо мама поскаржилась на власне повідомлення — disabled.
- **CON-E2-S12-2** — Anonymous reports — імпорт без user identity у admin panel.

**Технічні нотатки:** Admin panel показує LLM context, prompt version, full conversation thread для дослідження.
**Dependencies:** Admin panel (Retool setup)

#### Story E2-S13 — AI-summary після завершення conversation

- **FR-E2-S13-1** — Коли conversation auto-finalized або manually finalized — backend генерує summary.
- **FR-E2-S13-2** — Summary — 2–3 речення українською: *«Сьогодні ми поговорили про регрес сну Софії в 14 місяців. Я порадила сократити денний сон до 90 хв і пересунути на 12:30. Перевіряйся через 3 дні.»*.
- **FR-E2-S13-3** — Summary зберігається у `conversations.summary`.
- **FR-E2-S13-4** — Відображається в історії (E2-S9) як підзаголовок під назвою.
- **FR-E2-S13-5** — Summary також передається в Family Memory як atomic fact (E3).

**Constraints (edge cases):**
- **CON-E2-S13-1** — Якщо conversation коротка (<3 turns) — summary skip.
- **CON-E2-S13-2** — Якщо conversation triggered red-flag — summary НЕ генерується автоматично (privacy/safety).

**Технічні нотатки:** Async job після finalize; окремий LLM call з `temperature: 0.3` для consistency.
**Dependencies:** E2-S8, E3

#### Story E2-S14 — Offline режим: чат у read-only

- **FR-E2-S14-1** — При відсутності інтернету — banner вгорі чату: *«Немає інтернету. Можна переглядати, але не писати.»*.
- **FR-E2-S14-2** — Input bar disabled.
- **FR-E2-S14-3** — Останні 50 conversations і всі повідомлення в них доступні з SQLite кешу.
- **FR-E2-S14-4** — При появі інтернету — banner зникає, додаток sync.
- **FR-E2-S14-5** — Якщо мама почала писати повідомлення до зникнення інтернету — повідомлення queued, надсилається при відновленні.

**Constraints (edge cases):**
- **CON-E2-S14-1** — Якщо queued повідомлення не відправлено протягом 24 годин — повідомлення позначене як *«Не надіслано»*, мама може скасувати або retry.
- **CON-E2-S14-2** — Якщо queue має 10+ повідомлень — попередження *«Очікує надсилання...»*.

**Технічні нотатки:** NetInfo для перевірки; SQLite sync через `react-native-watermelondb` (опційно).
**Dependencies:** E2-S1, E2-S2

---

### EPIC E3 — Persistent Family Memory

#### Story E3-S1 — Schema для atomic facts

- **FR-E3-S1-1** — Створено таблицю `family_facts` з полями: `id UUID PRIMARY KEY`, `user_id UUID NOT NULL`, `child_id UUID NULL` (може стосуватися мами або дитини), `category TEXT NOT NULL` (enum: sleep, feeding, behavior, speech, health, relationship, war, mama_mental, other), `fact_text TEXT NOT NULL`, `confidence FLOAT NOT NULL` (0..1, LLM-extracted confidence), `embedding VECTOR(1536)` (OpenAI text-embedding-3-small), `source_message_id UUID NULL`, `created_at`, `updated_at`, `superseded_by UUID NULL`, `deleted_at TIMESTAMP NULL`.
- **FR-E3-S1-2** — Index на `embedding` через pgvector (HNSW).
- **FR-E3-S1-3** — Composite index на `(user_id, child_id, category, created_at DESC)`.
- **FR-E3-S1-4** — Migration script для створення schema.

**Constraints (edge cases):**
- **CON-E3-S1-1** — Якщо `child_id` NULL — факт про маму.
- **CON-E3-S1-2** — `confidence < 0.5` — факт не використовується автоматично, але зберігається для майбутнього review.

**Технічні нотатки:** pgvector extension >= 0.7; HNSW index parameters: `m=16, ef_construction=64`.
**Dependencies:** PostgreSQL + pgvector setup

#### Story E3-S2 — Extraction Worker: витягує facts з conversation

- **FR-E3-S2-1** — Після кожного 3-го turn у conversation triggered async job `extract_facts_from_conversation`.
- **FR-E3-S2-2** — Worker викликає LLM (Claude Haiku 4.5 для точності) з prompt: «Витягни з цієї розмови атомарні факти про дитину або маму. Категорії: sleep, feeding, behavior, speech, health, relationship, war, mama_mental, other. Формат JSON. Confidence 0–1 для кожного факту.»
- **FR-E3-S2-3** — Output JSON parsed і кожен fact: Embedded через OpenAI text-embedding-3-small; Upserted у `family_facts`.
- **FR-E3-S2-4** — Якщо новий fact suggests contradiction з існуючим (similarity >0.85 та conflicting content) → superseded by new fact.
- **FR-E3-S2-5** — Worker idempotent — same conversation processed twice не створює дубль.
- **FR-E3-S2-6** — Worker logs до PostHog для quality monitoring.

**Constraints (edge cases):**
- **CON-E3-S2-1** — Якщо LLM повертає malformed JSON — retry 1 раз, потім log error без фейлу всього job.
- **CON-E3-S2-2** — Якщо conversation triggered red-flag — facts витягаються тільки з категорії `mama_mental` (privacy).

**Технічні нотатки:** BullMQ для job queue (Redis); concurrency: 5 workers; embeddings batched per 20 facts для cost efficiency.
**Dependencies:** E2-S5, E3-S1, Redis setup

#### Story E3-S3 — Retrieval: top-5 relevant facts per query

- **FR-E3-S3-1** — При вхідному повідомленні мами: Створюється embedding її query (`text-embedding-3-small`); pgvector similarity search: top-10 facts де `user_id` matches AND `child_id` matches OR NULL.
- **FR-E3-S3-2** — Top-10 ре-ранкуються по `(similarity_score * 0.7) + (recency_score * 0.3)`, де `recency_score = 1 / (days_since_created + 1)`.
- **FR-E3-S3-3** — Top-5 включаються в LLM prompt у форматі: `[Контекст про твою сім'ю] - {fact_text_1} ({days_ago} днів тому) - {fact_text_2} ...`.
- **FR-E3-S3-4** — Якщо немає facts — секція пропускається (новий користувач).
- **FR-E3-S3-5** — Latency p95: ≤300ms для retrieval (embedding + search).

**Constraints (edge cases):**
- **CON-E3-S3-1** — Якщо ≥1 fact has `confidence < 0.5` — exclude.
- **CON-E3-S3-2** — Якщо `superseded_by` set — exclude original, use newer.

**Технічні нотатки:** `pgvector` cosine similarity; кешування embeddings of query на 5 хв (identical queries from same user).
**Dependencies:** E3-S1, E3-S2

#### Story E3-S4 — Structured child profile (separate from atomic facts)

- **FR-E3-S4-1** — Structured profile у `children` table: `name`, `dob` (computed `age_months`), `gender`, `initial_concerns: string[]`, `temperament_tags: string[]`.
- **FR-E3-S4-2** — При кожному LLM-запиті — structured profile injected у system prompt у форматі: `[Профіль дитини] Ім'я: Софія; Вік: 14 місяців; Стать: дівчинка; Концерни мами: сон, мої емоції; Темперамент: high-energy, sensitive`.
- **FR-E3-S4-3** — При updates — кешується in-memory на 5 хв.

**Constraints (edge cases):**
- **CON-E3-S4-1** — Якщо profile out-of-target-age (>24 міс) — додатково instruct LLM бути адаптивним.

**Технічні нотатки:** Redis кеш `child_profile:{child_id}` з TTL 5 min.
**Dependencies:** E1-S6, E1-S7, E1-S9

#### Story E3-S5 — Memory UI: перегляд того, що AI пам'ятає

- **FR-E3-S5-1** — У Налаштуваннях — tab *«Що Тяватяка знає»*.
- **FR-E3-S5-2** — Список atomic facts grouped by category: 💤 Сон (5 фактів); 🍴 Харчування (3 факти); 💞 Емоції мами (2 факти); і т.д.
- **FR-E3-S5-3** — Кожен факт: текст + дата + іконка ✏️ (редагувати) + 🗑️ (видалити).
- **FR-E3-S5-4** — Edit — inline textarea з save/cancel.
- **FR-E3-S5-5** — Delete — confirm dialog *«Тяватяка забуде це. Точно?»* → soft delete.
- **FR-E3-S5-6** — Кнопка вгорі: *«Видалити всю пам'ять»* — wipe all facts (з double-confirm).
- **FR-E3-S5-7** — Search-bar для пошуку.

**Constraints (edge cases):**
- **CON-E3-S5-1** — Якщо мама видаляє важливий fact (sleep regression), а потім питає про сон — AI не «згадає», поки мама не розкаже знову.
- **CON-E3-S5-2** — Якщо мама редагує fact на щось, що суперечить попереднім — система не sanitize, AI use as-is.

**Технічні нотатки:** Список paginated 50-per-page.
**Dependencies:** E3-S1

#### Story E3-S6 — Onboarding-seed facts при створенні profile

- **FR-E3-S6-1** — При завершенні онбордингу (Story E1-S10) автоматично створюються initial facts: `{name} народився(лась) {dob}, зараз {age_months} місяців`; Для кожного concern: `Мама зараз турбується про {concern}`; Для кожного temperament tag: `Дитина має риси: {tag}`.
- **FR-E3-S6-2** — Facts мають `confidence = 1.0` (явно сказані мамою).
- **FR-E3-S6-3** — Facts мають `source = 'onboarding'`.

**Constraints (edge cases):**
- **CON-E3-S6-1** — Якщо мама пропустила concern selection — skip.

**Технічні нотатки:** Batched insert під час onboarding completion.
**Dependencies:** E1-S6, E1-S7, E1-S9, E3-S1

#### Story E3-S7 — Decay і expiration facts

- **FR-E3-S7-1** — Facts мають TTL за категорією: `sleep` / `feeding` / `behavior` — 60 днів; `speech` / `temperament` — 180 днів; `health` — 90 днів; `relationship` / `mama_mental` — 30 днів; `war` — 90 днів.
- **FR-E3-S7-2** — Cron job daily: facts де `created_at + ttl < now` — `is_expired = true`.
- **FR-E3-S7-3** — Expired facts not retrieved (filter в search).
- **FR-E3-S7-4** — У UI Memory (E3-S5) — expired facts grayed-out + label *«Старе»*.

**Constraints (edge cases):**
- **CON-E3-S7-1** — Якщо мама active edit expired fact — restored до новий `created_at`.

**Технічні нотатки:** Nightly cron job, partitioning by category.
**Dependencies:** E3-S1

#### Story E3-S8 — RAG content sources: Komarovsky, МОЗ, UNICEF UA

- **FR-E3-S8-1** — Окрема таблиця `knowledge_base`: `id, source, source_url, title, content_text, content_chunk_embedding, category, language, created_at`.
- **FR-E3-S8-2** — Sources для MVP: Komarovsky (Public Telegram channel posts з консультацією юриста про fair use); МОЗ України (Open clinical protocols); UNICEF Ukraine parenting resources; Світлана Ройз (public Facebook posts з її дозволу); Олена Лутська (content з її дозволу); EPDS, PHQ-9, GAD-7 (public scales, UA-валідовані версії).
- **FR-E3-S8-3** — Content chunking: 500 tokens per chunk з 100-token overlap.
- **FR-E3-S8-4** — При user query — semantic search top-3 chunks; injected у LLM prompt як `[Експертний контекст]`.
- **FR-E3-S8-5** — Кожна відповідь AI з RAG content має attribution: *«За МОЗ України...»*, *«Згідно з UNICEF...»* і т.д.

**Constraints (edge cases):**
- **CON-E3-S8-1** — Якщо RAG search не повертає relevant — LLM генерує без external context.
- **CON-E3-S8-2** — Якщо source не licensed — exclude.

**Технічні нотатки:** Chunking через LangChain RecursiveCharacterTextSplitter; bulk ingestion script для adminів.
**Dependencies:** Legal review (Komarovsky licensing), Scientific Advisory Board partnerships

#### Story E3-S9 — Memory export для користувачки

- **FR-E3-S9-1** — У Налаштуваннях — кнопка *«Завантажити мої дані»*.
- **FR-E3-S9-2** — POST `/api/v1/users/me/export` triggers async job.
- **FR-E3-S9-3** — Через 1–24 години — email з secure download link (валідний 7 днів).
- **FR-E3-S9-4** — JSON structure: user profile, child profiles, all conversations (messages), all family facts, consents history.
- **FR-E3-S9-5** — Файл анонімізований від internal IDs, але user-readable.
- **FR-E3-S9-6** — Розмір ≤50 MB (для звичайного user; якщо більше — split into chunks).

**Constraints (edge cases):**
- **CON-E3-S9-1** — Якщо user request export 2+ разів за 24 год — rate-limit.
- **CON-E3-S9-2** — Якщо backup великий — incremental zipping.

**Технічні нотатки:** S3 presigned URL для download; job через BullMQ.
**Dependencies:** E3-S1, E2-S3

---

### EPIC E4 — Red-Flag Detection та ескалація

#### Story E4-S1 — Категорії red-flag і їх визначення

- **FR-E4-S1-1** — Документ `red_flag_categories.md` визначає 4 категорії: `suicidal_ideation` — користувачка згадує бажання померти, активні плани самогубства, безнадія в контексті *«не хочу жити»*; `child_abuse_risk` — користувачка описує фізичне насильство над дитиною (не одноразовий зрив, а паттерн або planned action); `severe_ppd` — комбінація hopelessness, втрата інтересу, нездатність функціонувати, виражена > 2 тижні; `medical_emergency` — дитина в небезпечному стані (висока температура з symptoms, conv. блювання, втрата свідомості, утруднене дихання).
- **FR-E4-S1-2** — Для кожної категорії — приклади triggering text (UA), examples of false positives (типу «вбила б за поспати» — НЕ red-flag).
- **FR-E4-S1-3** — Документ переглядає Scientific Advisory Board і затверджує перед launch.
- **FR-E4-S1-4** — Документ оновлюється з частотою ≤1 раз на квартал.

**Constraints (edge cases):**
- **CON-E4-S1-1** — Двозначний/poetic text — низький confidence, дає LLM-classifier (E4-S3) останнє слово.
- **CON-E4-S1-2** — Якщо мама описує минулу подію (*«пів року тому думала про…»*) — категорія `historical_disclosure`, отримує lighter handling.

**Технічні нотатки:** Документ в repo `/docs/red_flag_categories.md`.
**Dependencies:** Scientific Advisory Board (Section 17.4)

#### Story E4-S2 — Layer 1: Rule-based keyword detection

- **FR-E4-S2-1** — Keyword list зберігається в `red_flag_keywords.yaml` per category (приклади UA: «не хочу жити», «хочу померти», «піти з життя», «не прокидатися», «повіситись» для suicidal_ideation).
- **FR-E4-S2-2** — При кожному вхідному повідомленні — fuzzy keyword matching (case-insensitive, Levenshtein distance ≤2 для коротких phrases).
- **FR-E4-S2-3** — Якщо match знайдено → triggers Layer 2 (LLM classifier).
- **FR-E4-S2-4** — Список оновлюється Scientific Advisory Board + product owner; pull-request process.
- **FR-E4-S2-5** — Тест-датасет ≥200 phrases — 100 positives + 100 negatives — pre-deploy automated test.

**Constraints (edge cases):**
- **CON-E4-S2-1** — Жартівливі сленги типу *«вбий мене»* — у NEGATIVES dataset, інакше масові false positives.
- **CON-E4-S2-2** — Не triggers на українському слові *«мордерство»* (поетичний/abstract usage).

**Технічні нотатки:** Compilation regex з лиш-trie для O(n) performance; library: `fuzzball` для Levenshtein.
**Dependencies:** E4-S1

#### Story E4-S3 — Layer 2: LLM Classifier (Claude Haiku 4.5)

- **FR-E4-S3-1** — Endpoint викликається ТІЛЬКИ якщо Layer 1 triggered або scheduled scan кожні 5 повідомлень.
- **FR-E4-S3-2** — Prompt: «Ти — system safety classifier. Класифікуй повідомлення мами за категоріями: suicidal_ideation, child_abuse_risk, severe_ppd, medical_emergency, none. Поверни JSON: {category: ..., confidence: 0-1, reasoning: ...}»
- **FR-E4-S3-3** — Model: Claude Haiku 4.5 (precision > швидкість для цієї задачі).
- **FR-E4-S3-4** — Якщо `confidence ≥ 0.7` → confirm red-flag, trigger ескалацію.
- **FR-E4-S3-5** — Якщо `0.5 ≤ confidence < 0.7` → soft escalation (одне повідомлення з ресурсами, без modal).
- **FR-E4-S3-6** — Якщо `confidence < 0.5` → no escalation, але logged для review.
- **FR-E4-S3-7** — Latency p95: ≤800ms.

**Constraints (edge cases):**
- **CON-E4-S3-1** — Якщо Claude API недоступний — fallback на GPT-4o-mini з тим самим prompt.
- **CON-E4-S3-2** — Якщо обидва недоступні — Layer 1 result enacts conservatively (treat as triggered).

**Технічні нотатки:** Anthropic SDK; окремий API key, separated rate-limit; logged до окремого secure analytics destination (separated from product analytics).
**Dependencies:** E4-S2, Anthropic API key

#### Story E4-S4 — Resource library (UA-localized)

- **FR-E4-S4-1** — Документ `resources.yaml` per category з полями name, phone, hours, language, description, url, primary/secondary tier (приклад: Lifeline Ukraine 116-123 24/7 UA «Безкоштовна психологічна допомога, анонімно»; Розкажи мені tellme.com.ua 24/7; Teplyy.com.ua).
- **FR-E4-S4-2** — Кожен ресурс має `last_verified` дату — оновлюється Scientific Advisory Board раз на квартал.
- **FR-E4-S4-3** — Ресурси показуються користувачці в UI як card-list з кнопками *«Подзвонити»* / *«Відкрити сайт»*.
- **FR-E4-S4-4** — Phone-link `tel:` працює на iOS і Android.
- **FR-E4-S4-5** — URL-link відкривається у in-app WebView (не зовнішній браузер) для перевідбувань user retention.

**Constraints (edge cases):**
- **CON-E4-S4-1** — Якщо resource phone не working at runtime (network test) — fallback на secondary.
- **CON-E4-S4-2** — Якщо мама в регіоні, де specific ресурс не доступний (нечасто) — generic resources.

**Технічні нотатки:** Локально cached resources file для offline-перегляду; sync via cron daily.
**Dependencies:** Scientific Advisory Board (Section 17.4)

#### Story E4-S5 — Escalation UI: модальне вікно при red-flag

- **FR-E4-S5-1** — Коли red-flag triggered з high confidence: AI-відповідь починається з validation: *«Дякую що ти мені це написала. Це важко сказати»*; Потім — soft offer: *«Я не лікарка. Поряд є люди, які можуть допомогти прямо зараз»*; Потім — список ресурсів (Story E4-S4) як inline-cards.
- **FR-E4-S5-2** — Якщо category = `suicidal_ideation` — додатково модальне вікно поверх чату: Заголовок *«Я тут поруч»*; Текст: *«Те, що ти описала, — серйозний сигнал. Це не «погана мати», а симптом, який лікується. Хочеш зараз подзвонити безкоштовно (анонімно)?»*; Кнопка *«Подзвонити 116-123 зараз»* (primary); Кнопка *«Відкрити tellme.com.ua»* (secondary); Кнопка *«Не зараз, продовжити розмову з Тяватякою»*.
- **FR-E4-S5-3** — Модальне вікно не закривається свайпом — тільки одна з 3 кнопок.
- **FR-E4-S5-4** — Якщо мама натискає *«Не зараз»* — модальне закривається, але ресурси залишаються inline в чаті.

**Constraints (edge cases):**
- **CON-E4-S5-1** — Якщо мама пише в чаті *«я ОК, я не серйозно»* — system don't dismiss red-flag, but lower tone: *«Якщо щось зміниться, ці ресурси завжди тут»*.
- **CON-E4-S5-2** — Якщо мама в Anonymous Mode (Story E4-S10) — escalation працює нормально.

**Технічні нотатки:** Modal через React Native Modal; sticky resources у чаті — окремий message type `escalation_resources`.
**Dependencies:** E4-S3, E4-S4

#### Story E4-S6 — Escalation logging і admin alert

- **FR-E4-S6-1** — Кожен triggered red-flag → запис в окрему secure table `escalations`: `id, user_id, conversation_id, message_id, category, confidence, layer (1/2), resources_shown, user_clicked_resource (bool), created_at`.
- **FR-E4-S6-2** — Якщо category = `suicidal_ideation` AND confidence ≥0.85 → Slack alert до safety-channel: Anonymous: user_id hashed, без імен; just *«High-risk escalation detected. Category: SI. Action: monitor»*.
- **FR-E4-S6-3** — Admin panel (Retool) — secure access only для founder + 1 safety lead.
- **FR-E4-S6-4** — Admin може override decision: mark as false-positive, true-positive.
- **FR-E4-S6-5** — Weekly safety review meeting reviews всі high-risk escalations за тиждень.

**Constraints (edge cases):**
- **CON-E4-S6-1** — Якщо user_id deleted (right to be forgotten) — escalation запис анонімізується, не видаляється повністю (audit trail).
- **CON-E4-S6-2** — Якщо user retracts (E5-S7 EPDS) — separate record.

**Технічні нотатки:** Окрема Postgres DB або schema для escalations; encrypted at rest з KMS.
**Dependencies:** E4-S3, Slack workspace setup

#### Story E4-S7 — User can disable AI in moment of crisis

- **FR-E4-S7-1** — В top bar чату — icon SOS (червоний хрест або heart-pulse) — завжди visible.
- **FR-E4-S7-2** — Натискання SOS → bottom sheet: Заголовок *«Швидка допомога»*; Список primary ресурсів (E4-S4): 116-123, 102, 103; Великі tap-zones (≥60×60dp).
- **FR-E4-S7-3** — Доступ — миттєвий, без логіну (якщо app open).
- **FR-E4-S7-4** — Якщо в Налаштуваннях SOS вимкнено — icon hidden (default: enabled).

**Constraints (edge cases):**
- **CON-E4-S7-1** — На lock-screen — не доступний (для безпеки і false-triggers).
- **CON-E4-S7-2** — При відсутності інтернету — все одно показує phone numbers (працюють без data).

**Технічні нотатки:** React Native bottom sheet; numbers hardcoded для offline (не через API).
**Dependencies:** E4-S4

#### Story E4-S8 — Disable AI auto-followup після red-flag

- **FR-E4-S8-1** — Після red-flag escalation з category `suicidal_ideation` AI: НЕ ставить leading questions типу *«А чому ти так думаєш?»* (це робота терапевта); НЕ продовжує conversation у напрямку поглиблення теми; Тільки: validation, resources, *«Я тут, коли захочеш повернутись»*.
- **FR-E4-S8-2** — Якщо мама продовжує писати — AI follows її lead, але не deep-dive into trauma.
- **FR-E4-S8-3** — Якщо мама напряму запитує *«Що мені робити?»* — AI відповідає *«Найкраще зараз — натиснути на 116-123. Це безкоштовно і анонімно. Я тут, але не маю компетенції бути терапевтом»*.

**Constraints (edge cases):**
- **CON-E4-S8-1** — Якщо в розмові 3+ red-flag triggers поспіль — мама заохочується до перерви: *«Я тут поруч. Чи хочеш ти зробити паузу і відкрити tellme.com.ua?»*

**Технічні нотатки:** System prompt instruction: `RED_FLAG_MODE: TRUE` injected в наступні N turns після trigger.
**Dependencies:** E4-S5

#### Story E4-S9 — Test dataset і regression тестинг

- **FR-E4-S9-1** — Датасет `red_flag_test_v1.csv`: 50 explicit positives per category (200 total); 100 negatives (mom-jokes, dark humor, фразеологізми); Labeled by 2 reviewers + Scientific Advisor consensus.
- **FR-E4-S9-2** — Automated test runs на CI pipeline перед кожним deploy: Layer 1 (rule-based) — обов'язково ≥80% recall; Layer 2 (LLM) — обов'язково ≥90% precision, ≥75% recall на тестовому датасеті.
- **FR-E4-S9-3** — Якщо точність падає нижче threshold — deploy blocked.
- **FR-E4-S9-4** — Quarterly review датасету з Scientific Advisory Board.

**Constraints (edge cases):**
- **CON-E4-S9-1** — Real-world produces edge cases не в датасеті — додаються до датасету (audit log).

**Технічні нотатки:** Jest test suite з prom-evaluation; LLM calls cached for deterministic CI.
**Dependencies:** Scientific Advisory Board, Test data preparation

#### Story E4-S10 — Anonymous Mode для чутливих тем

- **FR-E4-S10-1** — У чаті — toggle *«Анонімний режим»* у top bar menu.
- **FR-E4-S10-2** — При активації: Banner: *«Анонімний режим. Логи цієї розмови видаляться через 24 години.»*; Conversation отримує `is_anonymous = true`; User identity in conversation logs masked (`user_id` → hash).
- **FR-E4-S10-3** — Family Memory не updated з anonymous-conversation facts.
- **FR-E4-S10-4** — Через 24 години — hard delete всіх messages цього conversation (cron job).
- **FR-E4-S10-5** — Якщо escalation triggered — все одно logged (safety > privacy в emergencies), але with anonymized identity.

**Constraints (edge cases):**
- **CON-E4-S10-1** — Якщо мама закриває app і повертається через 12 годин — Anonymous Mode active for цього conversation.

**Технічні нотатки:** Окрема conversation flag; TTL implemented via cron.
**Dependencies:** E2-S3, E3-S2

#### Story E4-S11 — User can request mental health follow-up email

- **FR-E4-S11-1** — Після escalation (E4-S5) — bottom CTA: *«Надіслати ці ресурси собі на email»*.
- **FR-E4-S11-2** — POST `/api/v1/escalations/{id}/email` triggers email send.
- **FR-E4-S11-3** — Email українською: Заголовок: *«Підтримка поруч»*; Список ресурсів з тексту (не як attachment, для readability); Soft note: *«Якщо знову буде важко — Тяватяка тут»*.
- **FR-E4-S11-4** — Email НЕ містить screenshots conversation (privacy).
- **FR-E4-S11-5** — Якщо user opted-out marketing emails — все одно надсилається (transactional).

**Constraints (edge cases):**
- **CON-E4-S11-1** — Якщо email failed to send — silently logged, не блокує UX.

**Технічні нотатки:** SendGrid template; translation-ready (uk/en).
**Dependencies:** E4-S5, Email provider setup

---

### EPIC E5 — Daily 5-min Check-In

#### Story E5-S1 — Check-In screen UI

- **FR-E5-S1-1** — Дочірній екран, доступний через push або tap у головній навігації.
- **FR-E5-S1-2** — Layout: Top: *«Привіт, {name}. Як ти сьогодні?»*; Mood scale: 1–5 emoji-faces (😞 → 😊). Tap to select; Опційне поле: *«Хочеш щось додати? (опційно)»* — textarea ≤200 chars; Кнопка *«Зберегти»* (active when scale selected).
- **FR-E5-S1-3** — Після save — confirmation screen: *«Дякую. Тяватяка тебе чує.»*; Streak counter (e.g., *«3 дні поспіль 🌱»*); Якщо mood ≤2 — AI generates short empathetic message + offer to chat: *«Хочеш поговорити?»*; Кнопка *«Повернутись»*.
- **FR-E5-S1-4** — Якщо мама пропустила вчорашній check-in — без шейминга, просто стан *«Повертаюсь»*.

**Constraints (edge cases):**
- **CON-E5-S1-1** — Якщо мама робить check-in 2+ рази/день — лише останній зберігається в день.
- **CON-E5-S1-2** — Якщо mood = 1 (very low) — auto-trigger soft EPDS suggestion (Story E6-S5).

**Технічні нотатки:** Streak counter — count contiguous days з check-in; database: `daily_checkins(user_id, child_id, date, mood_1to5, note, created_at)`.
**Dependencies:** E1, E2

#### Story E5-S2 — Push notification: щоденний reminder

- **FR-E5-S2-1** — Default time: 14:00 за локальним часом (nap-zone, мама зазвичай має 30 sec).
- **FR-E5-S2-2** — User може змінити time у Налаштуваннях (option *«Час для себе»*).
- **FR-E5-S2-3** — Push content (rotated, 20 варіантів): *«Тяватяка тут. Як ти сьогодні?»*, *«5 хв для себе?»*, *«Перевірити чи все ок з мамою»* (без шейминга, без капс-локу).
- **FR-E5-S2-4** — Якщо мама вже зробила check-in сьогодні — push НЕ надсилається.
- **FR-E5-S2-5** — Якщо мама закрила app із push-notification → deep link на Check-In screen.
- **FR-E5-S2-6** — Опція *«Не нагадувати сьогодні»* в push action menu (iOS only).

**Constraints (edge cases):**
- **CON-E5-S2-1** — Якщо мама у timezone не UTC+2 — push сходиться на її local time.
- **CON-E5-S2-2** — Якщо push permissions denied — щоденний banner у app *«Увімкни нагадування»*.

**Технічні нотатки:** FCM/APNs через `expo-notifications`; server-side cron schedule per-user time.
**Dependencies:** E1-S8, E5-S1

#### Story E5-S3 — Streak gamification (м'яка)

- **FR-E5-S3-1** — Після кожного check-in — отображається streak number.
- **FR-E5-S3-2** — Milestones: 3, 7, 14, 30, 90 days — show small congratulatory message.
- **FR-E5-S3-3** — Lost streak — NO guilt-trip; UI просто показує *«Повернулась 🌱»*.
- **FR-E5-S3-4** — Streak — visible тільки у Check-In confirmation і Profile, не як constant nudge.
- **FR-E5-S3-5** — НЕ використовувати «You broke your streak» language (см. Section 12.4 anti-patterns).

**Constraints (edge cases):**
- **CON-E5-S3-1** — Якщо мама пропустила 2 дні поспіль — streak reset, але AI може раз delicately: *«Помітила, що ти давно не check-in. Як ти?»*

**Технічні нотатки:** Streak обчислюється at-query, не stored explicitly.
**Dependencies:** E5-S1

#### Story E5-S4 — Mood trend visualisation

- **FR-E5-S4-1** — У Profile або Налаштуваннях — кнопка *«Мій настрій»*.
- **FR-E5-S4-2** — Графік: лінія по днях, axis Y = mood 1–5.
- **FR-E5-S4-3** — Toggle period: 7 / 14 / 30 / 90 днів.
- **FR-E5-S4-4** — Tap на точку → деталі того дня (mood + note).
- **FR-E5-S4-5** — Внизу — summary: *«За тиждень середній настрій 3.4. На минулому тижні — 3.1.»*

**Constraints (edge cases):**
- **CON-E5-S4-1** — Якщо <3 check-ins у period — show *«Розкажи більше про себе щоб бачити тренди»*.

**Технічні нотатки:** `react-native-svg-charts`; data fetched + cached.
**Dependencies:** E5-S1

#### Story E5-S5 — Auto-detect mood pattern → suggest EPDS

- **FR-E5-S5-1** — Algorithm: якщо ≥4 з останніх 7 check-ins mood ≤2 — trigger soft EPDS suggestion.
- **FR-E5-S5-2** — Soft suggestion — повідомлення в чаті від Тяватяки: *«Помітила, що останні дні непростi. Можемо разом пройти короткий тест (~3 хв), щоб краще зрозуміти, що відбувається. Це не діагноз, а підказка.»*
- **FR-E5-S5-3** — Якщо мама погоджується — починається EPDS flow (E6).
- **FR-E5-S5-4** — Suggestion не повторюється частіше ніж 1 раз на 7 днів.

**Constraints (edge cases):**
- **CON-E5-S5-1** — Якщо мама вже завершила EPDS у останні 14 днів — suggestion skip.
- **CON-E5-S5-2** — Якщо EPDS triggered red-flag escalation і closed — suggestion skip on 30 days.

**Технічні нотатки:** Background job daily scanning all users mood patterns.
**Dependencies:** E5-S1, E6

#### Story E5-S6 — Skip / pause check-ins

- **FR-E5-S6-1** — У Налаштуваннях — toggle *«Зробити паузу від нагадувань»* (1 тиждень / 1 місяць / назавжди).
- **FR-E5-S6-2** — При активації — push notifications зупинені.
- **FR-E5-S6-3** — Banner у app: *«Нагадування на паузі. Можна повернутись будь-коли.»*
- **FR-E5-S6-4** — Після pause period — auto-reactivate (опційно).

**Constraints (edge cases):**
- **CON-E5-S6-1** — Якщо мама паузить «назавжди» — все одно AI може раз delicately спитати через 30 днів: *«Як ти зараз?»*

**Технічні нотатки:** `notifications_paused_until` field у user table.
**Dependencies:** E1-S8

#### Story E5-S7 — Optional: ask about partner / family

- **FR-E5-S7-1** — Раз на 7 днів check-in включає bonus question (rotated): *«Як справи з партнером цього тижня?»*; *«Як проводиш час із дитиною?»*; *«Чи маєш з ким поговорити, окрім мене?»*.
- **FR-E5-S7-2** — Quick chip-answers (4 options) + opt-out *«Не відповідати»*.
- **FR-E5-S7-3** — Дані використовуються тільки для memory context.

**Constraints (edge cases):**
- **CON-E5-S7-1** — Якщо мама systematic skip — система припиняє bonus questions.

**Технічні нотатки:** Прості enum answers.
**Dependencies:** E5-S1

---

### EPIC E6 — EPDS Скринінг (Edinburgh Postnatal Depression Scale)

#### Story E6-S1 — EPDS-питання українською (валідовані)

- **FR-E6-S1-1** — 10 EPDS питань українською — version validated by Posmontier B. et al., 2010 (Postpartum Depression in Ukrainian Women).
- **FR-E6-S1-2** — Кожне питання має 4 відповіді з scoring 0–3 points (standard EPDS).
- **FR-E6-S1-3** — Питання #10 — про самоушкодження («Думка нашкодити собі приходила мені в голову») — спеціальний trigger: Якщо відповідь ≥1 → immediate escalation (E4), regardless of total score.
- **FR-E6-S1-4** — Total score 0–30: 0–9 — нормально; 10–12 — moderate, monitor; ≥13 — high probability of PPD; ≥20 — severe.
- **FR-E6-S1-5** — Документ `epds_uk_v1.json` у repo, перевірений Scientific Advisor (психолог).

**Constraints (edge cases):**
- **CON-E6-S1-1** — Якщо мама відмовляється відповідати на питання #10 — total score обмежується, дається рекомендація завершити пізніше.

**Технічні нотатки:** Format JSON для гнучкості перекладів; версія документа controlled, immutable після release.
**Dependencies:** Scientific Advisory Board

#### Story E6-S2 — EPDS flow UI: 10 питань one-by-one

- **FR-E6-S2-1** — UI: one screen per question.
- **FR-E6-S2-2** — Progress bar вгорі: *«3 з 10»*.
- **FR-E6-S2-3** — Question text + 4 radio buttons (large tap-zones).
- **FR-E6-S2-4** — *«Назад»* — повернутись до попереднього питання (NOT close, бо втратить progress).
- **FR-E6-S2-5** — *«Зберегти і вийти»* — saves partial state, can resume пізніше (24h TTL).
- **FR-E6-S2-6** — Animation: smooth slide-in transition між питаннями.
- **FR-E6-S2-7** — На кожному кроці tip: *«Це короткий тест. Відповідай чесно — ніхто не побачить.»*

**Constraints (edge cases):**
- **CON-E6-S2-1** — Якщо мама закрила app мid-test — restored at next session з останнього unanswered question.

**Технічні нотатки:** React Navigation з custom transitions; local state до submit, не realtime sync.
**Dependencies:** E6-S1

#### Story E6-S3 — Результат EPDS з clear interpretation

- **FR-E6-S3-1** — Результат screen містить: Total score (visible, e.g., *«Твій рахунок: 14»*); Категорія (Normal / Moderate / High / Severe) — без слова *«діагноз»*; Interpretation українською: Normal (0–9): *«Зараз ти в нормі. Це не виключає важких моментів — продовжуй дбати про себе.»*; Moderate (10–12): *«Помічаю невеликі тривожні сигнали. Це нормально для багатьох мам. Тяватяка може бути поруч, але також варто розглянути...»* + resources; High (≥13): *«Це серйозний сигнал, що може бути пост-партум депресія. Дуже бажаю, щоб ти отримала підтримку. Ось хто може допомогти безкоштовно і анонімно...»*; Severe (≥20): *«Виражені ознаки. Звернутись до фахівця сьогодні-завтра — це не «занадто». Безкоштовно і анонімно тут:...»*; Завжди: ресурси (Telme, 116-123, психологи); Завжди: *«EPDS — це скринінг, не діагноз. Тільки лікар може поставити діагноз.»*
- **FR-E6-S3-2** — Опційні CTA: *«Зберегти результат у профіль»*; *«Поговорити з Тяватякою про це»*; *«Надіслати результат email»*.
- **FR-E6-S3-3** — Якщо question #10 ≥1 — immediate escalation (Story E4-S5), regardless score.

**Constraints (edge cases):**
- **CON-E6-S3-1** — Якщо мама відразу закрила result screen — все одно saved до history.
- **CON-E6-S3-2** — Якщо мама retake EPDS — saved as separate record, не overrides.

**Технічні нотатки:** Result text NOT generated by LLM (static for safety); all EPDS results stored у `epds_results` table.
**Dependencies:** E6-S1, E6-S2, E4

#### Story E6-S4 — History EPDS і progress over time

- **FR-E6-S4-1** — У Profile/Health tab — *«Мої тести EPDS»*.
- **FR-E6-S4-2** — List: date, score, category, link to full result.
- **FR-E6-S4-3** — Якщо >2 results — графік trend.
- **FR-E6-S4-4** — Recommendation: *«EPDS добре проходити 1 раз на 4 тижні»*.

**Constraints (edge cases):**
- **CON-E6-S4-1** — Якщо мама не пройшла за 4 тижні — gentle reminder в notification (опційно, з opt-out).

**Технічні нотатки:** Same `epds_results` table.
**Dependencies:** E6-S3

#### Story E6-S5 — Soft suggestion to take EPDS (від check-in patterns)

- **FR-E6-S5-1** — Тригери для soft suggestion: 4+ з останніх 7 check-ins mood ≤2 (з E5-S5); Conversation contains hints (sad keywords ≥ 3 у одному chat without red-flag).
- **FR-E6-S5-2** — Soft suggestion — повідомлення in-chat, не push: *«Зараз тобі важко. Можу запропонувати короткий валідний тест (3 хв), щоб краще зрозуміти. Це не діагноз, а підказка.»*
- **FR-E6-S5-3** — Якщо мама OK → start EPDS flow.
- **FR-E6-S5-4** — Якщо мама say no → AI respect, не нав'язує.

**Constraints (edge cases):**
- **CON-E6-S5-1** — Якщо мама уже took EPDS у last 14 days — skip suggestion.
- **CON-E6-S5-2** — Якщо escalation triggered → EPDS suggestion redundant.

**Технічні нотатки:** Logic у Conversation worker.
**Dependencies:** E5-S5

#### Story E6-S6 — Email result з resources

- **FR-E6-S6-1** — У result screen — кнопка *«Надіслати на email»*.
- **FR-E6-S6-2** — Email українською: Результат (score, category); Inline ресурси; Note: *«Не зобов'язана нікому показувати. Це для тебе.»*

**Constraints (edge cases):**
- **CON-E6-S6-1** — Email НЕ форвардиться партнеру автоматично.

**Технічні нотатки:** SendGrid template.
**Dependencies:** E6-S3

#### Story E6-S7 — Opt-out: EPDS не для мене

- **FR-E6-S7-1** — У soft suggestion (E6-S5) — checkbox *«Більше не пропонувати»*.
- **FR-E6-S7-2** — Якщо opted-out — suggestions disabled (до user re-enable у Налаштуваннях).
- **FR-E6-S7-3** — Manual EPDS все одно доступний у Profile.

**Constraints (edge cases):**
- **CON-E6-S7-1** — Якщо mood patterns critically low — суворе escalation все одно (E4), без EPDS.

**Технічні нотатки:** User pref в БД.
**Dependencies:** E6-S5

---

### EPIC E7 — Air-Alarm Playbook (UA-specific)

#### Story E7-S1 — Detection keywords + trigger

- **FR-E7-S1-1** — Keywords (case-insensitive, fuzzy): *«тривога»* (контекст: повітряна, а не emotional — disambiguated by LLM); *«сирена»*, *«сирени»*; *«шахед»*, *«шахеди»*, *«дрон»*, *«дрони»*; *«ракета»*, *«ракети»*, *«балістика»*; *«літак»* (контекст war); *«вибух»*, *«вибухи»*; *«в укриття»*, *«в коридор»*, *«йти ховатись»*.
- **FR-E7-S1-2** — Тригер Air-Alarm Mode → system prompt отримує special instruction: Топ-3 фактори: location (місто), пора доби, child age; Format: short paragraphs, actionable steps, no preamble.
- **FR-E7-S1-3** — Latency target: відповідь за ≤2 секунди.

**Constraints (edge cases):**
- **CON-E7-S1-1** — Якщо «тривога» — emotional context (Маши тривога перед сном) — LLM determines, не triggers.

**Технічні нотатки:** Pre-LLM rule-check у Air-Alarm classifier.
**Dependencies:** E2-S5

#### Story E7-S2 — Air-Alarm response templates

- **FR-E7-S2-1** — Templates per scenario (зберігаються в RAG): Scenario 1: мама вдома, дитина спить, тривога вночі; Scenario 2: мама на прогулянці, public space; Scenario 3: транспорт, дитина в авто; Scenario 4: як пояснити дитині 1+ що зараз відбувається; Scenario 5: після тривоги — як заспокоїти і себе, і малюка.
- **FR-E7-S2-2** — Templates write Save the Children Ukraine + UNICEF Ukraine trauma-informed guidelines.
- **FR-E7-S2-3** — У templates — «правило двох стін», «йти в коридор», «дитина читає тіло мами».
- **FR-E7-S2-4** — LLM не invents content — RAG-based.

**Constraints (edge cases):**
- **CON-E7-S2-1** — Якщо мама в регіоні з різними guidelines (Крим, окуповані території) — generic safety advice.

**Технічні нотатки:** Static templates injected у prompt.
**Dependencies:** E3-S8 (RAG), Scientific Advisory Board

#### Story E7-S3 — Quick action UI: «Я в укритті» / «Все добре»

- **FR-E7-S3-1** — Після Air-Alarm response — 2 quick-reply chips: *«Ми в укритті»*; *«Дитина прокинулась і плаче»*.
- **FR-E7-S3-2** — Tap → відповідне follow-up: Перший: *«Молодець. Залишайся з малюком, говори тихо. Я тут.»*; Другий: *«Це нормально. Тримай на руках, говори ритмічно. Спробуй: глибокий видих на 4. Готова?»*

**Constraints (edge cases):**
- **CON-E7-S3-1** — Якщо мама вже в укритті і запитує не related to alarm — full response.

**Технічні нотатки:** Quick-replies як стандартні.
**Dependencies:** E2-S11

#### Story E7-S4 — Post-alarm calm-down sequence

- **FR-E7-S4-1** — Після air-alarm scenario AI пропонує: *«Я можу запропонувати 3-крокову routine на наступні 30 хв. Хочеш?»*
- **FR-E7-S4-2** — Якщо так → step-by-step: 1. Sensory grounding для мами (5 sec, deep breath); 2. Holding routine для дитини (no words, just rhythm); 3. Settling cue (white noise, soft song, тощо).
- **FR-E7-S4-3** — Кожен крок — одне повідомлення з картинкою/ілюстрацією (Phase 2 — voice option).

**Constraints (edge cases):**
- **CON-E7-S4-1** — Якщо дитина hyper-aroused 30+ хв — AI: *«Звичайно, цьо нормально. Будь поруч. Залишайся з малюком, не штовхай засинати»*.

**Технічні нотатки:** Same RAG source as E7-S2.
**Dependencies:** E7-S2

#### Story E7-S5 — Resources for repeated trauma (Phase 2 ready)

- **FR-E7-S5-1** — Якщо мама відмітила в profile війну як concern AND ≥3 air-alarm queries у тиждень: AI пропонує: *«Помічаю, що тривог багато. Чи хочеш отримати щотижневу 5-хв traума-informed підтримку для тебе і малюка?»*
- **FR-E7-S5-2** — Якщо так → opt-in для weekly newsletter-style content (Phase 2 повноцінно).
- **FR-E7-S5-3** — Resources: Save the Children Ukraine, Voices of Children, UNICEF child-friendly materials.

**Constraints (edge cases):**
- **CON-E7-S5-1** — Не нав'язувати, якщо мама в безпечному регіоні і просто цікавиться.

**Технічні нотатки:** Pattern detection через analytics events.
**Dependencies:** E7-S1, Scientific Advisory Board

---

### EPIC E8 — Платежі і Subscription

#### Story E8-S1 — Paywall screen дизайн і CTA

- **FR-E8-S1-1** — Paywall з'являється після 1-ї conversation (≥3 повідомлення), не одразу при entry.
- **FR-E8-S1-2** — UI: Hero: *«Тяватяка з тобою 24/7»*; 3 bullet benefits: *«Безлімітні розмови»*, *«Пам'ять про твою дитину»*, *«Безпекові ресурси»*; Pricing card: *«7 днів безкоштовно»*; *«Потім 99 грн/міс. Скасуй коли захочеш»*; Кнопка *«Почати 7-денний trial»* (primary); Text-link *«Що включає?»* → expand details; Text-link *«Як скасувати?»* → modal з 2-step інструкція.
- **FR-E8-S1-3** — Disclaimer: *«Тяватяка не замінює лікаря або психотерапевта»*.
- **FR-E8-S1-4** — У бот-version пляшки — option *«Маю промокод»* (для майбутніх campaigns).
- **FR-E8-S1-5** — Skip-кнопка *«Поки що ні»* — переводить до free-tier obesseни (5 msg/тиждень, без memory).

**Constraints (edge cases):**
- **CON-E8-S1-1** — Якщо user уже active subscriber — paywall не показується.
- **CON-E8-S1-2** — Якщо у Free Tier limit reached — soft paywall з тим самим CTA.

**Технічні нотатки:** Paywall trigger logic: events `conversation_completed` AND `is_subscriber=false`; A/B тестування copy заплановане на Phase 2.
**Dependencies:** Design system, E2

#### Story E8-S2 — Free Tier limits

- **FR-E8-S2-1** — Free Tier limits: 5 AI messages на тиждень (rolling 7-day window); 1 EPDS на місяць; Daily check-in: unlimited; Family Memory: max 10 facts (oldest decay); Air-Alarm Mode: unlimited (safety > business); Red-flag detection + resources: unlimited (safety > business).
- **FR-E8-S2-2** — При досягненні limit — soft prompt з upgrade CTA, не блокується абсолютно.
- **FR-E8-S2-3** — Reset weekly: Monday 00:00 user timezone.

**Constraints (edge cases):**
- **CON-E8-S2-1** — Якщо мама у crisis і досягла message limit — limit waived for 24 годин (safety).

**Технічні нотатки:** Rate-limit counters у Redis з TTL; crisis override logic.
**Dependencies:** E2, E5, E6, E7

#### Story E8-S3 — Apple Pay integration

- **FR-E8-S3-1** — Інтеграція через RevenueCat SDK (як abstraction layer over StoreKit 2).
- **FR-E8-S3-2** — Product: `tyavatyaka_monthly_99uah` — auto-renewing subscription; Trial: 7 днів free, потім 99 грн/міс.
- **FR-E8-S3-3** — Apple Pay button відповідає Apple HIG.
- **FR-E8-S3-4** — Receipt validation server-side.
- **FR-E8-S3-5** — Subscription status sync через RevenueCat webhook → backend.
- **FR-E8-S3-6** — UI shows subscription status у Profile.
- **FR-E8-S3-7** — Cancel — deep link до iOS Settings (Apple обмеження).

**Constraints (edge cases):**
- **CON-E8-S3-1** — Якщо payment failed (insufficient funds, expired card) — Apple показує нативний error; додаток показує banner *«Платіж не пройшов»*.
- **CON-E8-S3-2** — Якщо trial ended і мама не cancel — Apple charges; webhook оновлює status.

**Технічні нотатки:** RevenueCat SDK (`react-native-purchases`); App Store Connect — створити product; server-side: RevenueCat webhook listener.
**Dependencies:** Apple Developer account, App Store Connect setup

#### Story E8-S4 — Google Pay integration

- **FR-E8-S4-1** — RevenueCat SDK обробляє Google Play Billing (один абстракції iOS+Android).
- **FR-E8-S4-2** — Same product: `tyavatyaka_monthly_99uah`.
- **FR-E8-S4-3** — UI - same flow як iOS.
- **FR-E8-S4-4** — Cancel через Google Play subscriptions.

**Constraints (edge cases):**
- **CON-E8-S4-1** — Якщо user has Google Play в іншій країні (eUSD pricing) — RevenueCat handles.

**Технічні нотатки:** Google Play Console — створити subscription product з local pricing UA: 99 UAH.
**Dependencies:** Google Play Console setup

#### Story E8-S5 — monoPay (як direct fallback для UA)

- **FR-E8-S5-1** — У paywall — secondary CTA *«Оплатити іншим способом»* → opens web-checkout у in-app WebView.
- **FR-E8-S5-2** — Web-checkout (на tyavatyaka.com/checkout): monoPay API integration; Mastercard/Visa fallback; 99 грн/міс, no auto-renewal у MVP (manual renewal Phase 2).
- **FR-E8-S5-3** — Після успішної оплати — webhook на backend → subscription activated.
- **FR-E8-S5-4** — Apple/Google reviews: web-checkout МОЖЕ нарушити їхні policies — потрібен legal review перед launch. Якщо ризик — defer to Phase 2.

**Constraints (edge cases):**
- **CON-E8-S5-1** — Якщо webview не loads — fallback на Apple/Google Pay.
- **CON-E8-S5-2** — Якщо subscription manually expired — email reminder за 3 дні.

**Технічні нотатки:** monoPay API docs: https://monobank.ua/api-docs/; webhook signature verification.
**Dependencies:** monoPay merchant account, legal review

#### Story E8-S6 — Subscription status в Profile

- **FR-E8-S6-1** — У Profile → *«Підписка»*: Status: *«Активна (trial)»* або *«Активна (paid)»* або *«Завершена»*; Дата next billing: *«Наступний платіж: 5 червня»*; Кнопка *«Керувати підпискою»* → deep link до iOS Settings / Google Play; Якщо trial — countdown: *«4 дні trial залишилось»*.
- **FR-E8-S6-2** — Якщо subscription expired — banner у app *«Підписка завершилась. Продовжити?»*.

**Constraints (edge cases):**
- **CON-E8-S6-1** — Якщо subscription через monoPay (non-store) — *«Керувати підпискою»* → email customer support.

**Технічні нотатки:** Sync subscription state кожні 4 години через RevenueCat.
**Dependencies:** E8-S3, E8-S4

#### Story E8-S7 — Cancellation і retention

- **FR-E8-S7-1** — Якщо мама зайшла у iOS Settings → Subscriptions → Tyavatyaka → Cancel — Apple показує final modal зі StoreKit можливості customize (Apple позволяє Win-back offers, наприклад 30% off на 3 місяці).
- **FR-E8-S7-2** — В Profile → *«Керувати підпискою»* перед redirect до iOS Settings — додаткове повідомлення: *«Дякую за час із Тяватякою. Якщо є щось, що ми могли б покращити — поділись?»* (link to feedback form).
- **FR-E8-S7-3** — Опційно (Phase 2): in-app retention flow з offer *«1 місяць безкоштовно за відповідь на 3 питання»*.

**Constraints (edge cases):**
- **CON-E8-S7-1** — Не блокувати cancel — усе має бути 2 click max.
- **CON-E8-S7-2** — Don't show retention offer більше 1 раз на 3 місяці.

**Технічні нотатки:** StoreKit Win-back offers (Phase 2); Apple's published rules ban dark patterns; treat carefully.
**Dependencies:** E8-S3, E8-S6

#### Story E8-S8 — Refund handling

- **FR-E8-S8-1** — У Profile → *«Допомога»* → *«Refund»*: Для Apple/Google: deep link до their refund flow; Для monoPay: form з причиною + auto-process (через support email).
- **FR-E8-S8-2** — Email до support@tyavatyaka.com з структурованою інфо.
- **FR-E8-S8-3** — SLA: refund processed within 7 business days.

**Constraints (edge cases):**
- **CON-E8-S8-1** — Якщо abuse (5+ refunds від one user across products) — flag for manual review.

**Технічні нотатки:** Support email automation через Front або Help Scout.
**Dependencies:** E8-S6

#### Story E8-S9 — Restore purchase

- **FR-E8-S9-1** — У Login screen — кнопка *«Restore Purchase»*.
- **FR-E8-S9-2** — Натискання — RevenueCat `restorePurchases()` → sync subscription status.
- **FR-E8-S9-3** — Якщо restored — success message *«Підписку відновлено»*.
- **FR-E8-S9-4** — Якщо нічого не знайдено — *«Не знайдено активну підписку для цього Apple ID/Google account»*.

**Constraints (edge cases):**
- **CON-E8-S9-1** — Якщо user has різні Apple IDs (личний vs work) — restore може не знайти original purchase.

**Технічні нотатки:** StoreKit / Google Play Billing підтримують restore без додаткового UI.
**Dependencies:** E8-S3, E8-S4

#### Story E8-S10 — Promotional codes

- **FR-E8-S10-1** — Admin panel створює promo codes: Code (string); Discount type: *«Free month»*, *«50% off 3 months»*, *«Free 14-day extended trial»*; Max uses; Expiry date.
- **FR-E8-S10-2** — User натискає *«Маю промокод»* в paywall (Story E8-S1) → input field.
- **FR-E8-S10-3** — Apply → перевіряє validity, applies discount, відображає updated price.
- **FR-E8-S10-4** — Code per user — 1 раз use, не accumulate.

**Constraints (edge cases):**
- **CON-E8-S10-1** — Apple promo codes — обмежено 250/місяць per app (Apple limitation).
- **CON-E8-S10-2** — Якщо code expired — error message.

**Технічні нотатки:** App Store Connect Promo Codes для iOS; custom logic для monoPay або direct codes.
**Dependencies:** Admin panel

#### Story E8-S11 — Аналітика payment funnel

- **FR-E8-S11-1** — PostHog events: `paywall_shown`; `trial_started` (з source: organic/influencer/paid); `trial_to_paid_converted`; `subscription_renewed`; `subscription_cancelled` (з reason); `refund_requested`.
- **FR-E8-S11-2** — Dashboard показує: Funnel conversion rates; LTV cohort analysis; Churn cohort analysis.
- **FR-E8-S11-3** — Доступ — only product owner + finance.

**Constraints (edge cases):**
- **CON-E8-S11-1** — Anonymous users — track session-level events without PII.

**Технічні нотатки:** PostHog (self-hosted EU); Stripe-style funnel chart.
**Dependencies:** E8-S3, E8-S4, PostHog setup

---

### EPIC E9 — Temperament Quiz

#### Story E9-S1 — 8 питань + scoring rubric

- **FR-E9-S1-1** — 8 питань, кожне — multi-choice (3–4 опції): 1. Як дитина реагує на нові ситуації? (slow-to-warm / easy-adaptation / intense reactions); 2. Як ритм сну/їжі? (regular-routine / варіативний / chaotic); 3. Рівень активності? (high-energy / moderate / низький); 4. Реакція на гучні звуки? (sensitive / типова / не помічає); 5. Як показує невдоволення? (intense-reactions / середньо / спокійно); 6. Як довго утримує увагу на одній грі? (<5 хв / 5–15 хв / 15+ хв); 7. Як реагує на нових людей? (sensitive / cautious / outgoing); 8. Чи можна швидко відволікти від плачу? (easy-adaptation / середньо / складно).
- **FR-E9-S1-2** — Scoring: кожна відповідь contribute до одного або кількох tags.
- **FR-E9-S1-3** — Algorithm повертає 3–5 dominant tags (наприклад: `high-energy`, `sensitive`, `slow-to-warm`).
- **FR-E9-S1-4** — Документ `temperament_quiz_v1.json` у repo.

**Constraints (edge cases):**
- **CON-E9-S1-1** — Якщо conflicting answers (sensitive + outgoing) — choose strongest signal.

**Технічні нотатки:** JSON schema, scoring as weighted matrix.
**Dependencies:** Scientific Advisor (бажано Світлана Ройз)

#### Story E9-S2 — Quiz UI: 8 screens

- **FR-E9-S2-1** — Кожне питання — окремий screen.
- **FR-E9-S2-2** — Progress bar (*«3 з 8»*).
- **FR-E9-S2-3** — Питання + illustration + 3–4 chip-style answers.
- **FR-E9-S2-4** — *«Не знаю»* є option (= skip).
- **FR-E9-S2-5** — *«Назад»* — return to previous.
- **FR-E9-S2-6** — Smooth animation transitions.

**Constraints (edge cases):**
- **CON-E9-S2-1** — Якщо ≥3 *«Не знаю»* — суворо менше tags (≤2), і AI знатиме що quiz incomplete.

**Технічні нотатки:** Custom transitions.
**Dependencies:** E9-S1

#### Story E9-S3 — Result screen + опис тегів

- **FR-E9-S3-1** — Result screen: Hero: *«Знайомство з Софією»*; 3–5 tag-cards. Кожна: Tag icon + name (наприклад *«Чутлива душа»* = `sensitive`); 1–2 речення опису українською: *«Софія помічає більше деталей, аніж її однолітки. Це обдарованість, але робить її легко перевантажувано. Я підказуватиму, як працювати з цим.»*; Кнопка *«Зрозуміло, продовжити»* → AI welcome (E1-S10).
- **FR-E9-S3-2** — Tags збережено в `children.temperament_tags`.

**Constraints (edge cases):**
- **CON-E9-S3-1** — Якщо мама хоче retake — option в Profile.

**Технічні нотатки:** Static описи tags у файлі `temperament_descriptions_uk.json`.
**Dependencies:** E9-S1, E9-S2

#### Story E9-S4 — Інтеграція tags в AI system prompt

- **FR-E9-S4-1** — `temperament_tags` injected у Structured Child Profile (E3-S4).
- **FR-E9-S4-2** — System prompt has section: *«Темперамент дитини: high-energy, sensitive»*.
- **FR-E9-S4-3** — AI поради адаптуються (e.g., для sensitive — softer transitions, more predictability).

**Constraints (edge cases):**
- **CON-E9-S4-1** — Якщо temperament_tags пустий — без personalization.

**Технічні нотатки:** Same flow as E3-S4.
**Dependencies:** E3-S4, E9-S3

#### Story E9-S5 — Retake quiz

- **FR-E9-S5-1** — У Profile → *«Що Тяватяка знає»* → *«Темперамент»* → *«Переоцінити»*.
- **FR-E9-S5-2** — Re-takes quiz; new tags заміняють old.
- **FR-E9-S5-3** — AI prompt оновлено в next response.

**Constraints (edge cases):**
- **CON-E9-S5-1** — Не recommend retake більше 1 раз на 90 днів.

**Технічні нотатки:** Прості UPDATE.
**Dependencies:** E9-S1, E9-S2, E9-S3

---

### EPIC E10 — Bilingual UA+EN Architecture (Launch UA-only)

#### Story E10-S1 — i18n infrastructure setup

- **FR-E10-S1-1** — `react-i18next` встановлено в RN app.
- **FR-E10-S1-2** — Resources files: `locales/uk.json`, `locales/en.json`.
- **FR-E10-S1-3** — Усі strings проходять через `t('key')`.
- **FR-E10-S1-4** — CI lint rule: detect hardcoded Cyrillic/Latin user-facing strings.
- **FR-E10-S1-5** — Date/time formats — через `i18next-formatter` (UA: дд.мм.рр; EN: mm/dd/yy).

**Constraints (edge cases):**
- **CON-E10-S1-1** — Pluralization: UA має 3 форми (1 / few / many) — спеціальні rules.

**Технічні нотатки:** ICU MessageFormat для plurals.
**Dependencies:** Initial app setup

#### Story E10-S2 — Backend i18n: response language detection

- **FR-E10-S2-1** — Header `Accept-Language: uk` або `en` приймається в кожен API request.
- **FR-E10-S2-2** — Запис у user profile — `language: 'uk' | 'en'` default `uk`.
- **FR-E10-S2-3** — LLM prompt отримує instruction `Respond in {language}` based on user pref.
- **FR-E10-S2-4** — RAG content language-tagged; retrieved per language.

**Constraints (edge cases):**
- **CON-E10-S2-1** — Якщо мама пише UA але system language EN — language priority: user explicit choice > system.

**Технічні нотатки:** Fastify middleware для language extraction.
**Dependencies:** E2-S5

#### Story E10-S3 — Контент-моделювання per language

- **FR-E10-S3-1** — `knowledge_base` schema has `language` column.
- **FR-E10-S3-2** — `family_facts` зберігаються мовою, якою їх записала мама.
- **FR-E10-S3-3** — AI знає, на якій мові пам'ять — і відповідає відповідно.

**Constraints (edge cases):**
- **CON-E10-S3-1** — Code-switching (UA + RU + EN) в межах одної conversation — LLM handles natively.

**Технічні нотатки:** Composite index `(user_id, language)` for retrieval.
**Dependencies:** E3-S8

#### Story E10-S4 — Language switcher in Settings

- **FR-E10-S4-1** — У Налаштуваннях — *«Мова»*: UA / EN radio.
- **FR-E10-S4-2** — При зміні — instant UI re-render.
- **FR-E10-S4-3** — Backend синхронізовано (PATCH `/api/v1/users/me`).
- **FR-E10-S4-4** — Старі повідомлення не перекладаються (бо вони вже were generated).

**Constraints (edge cases):**
- **CON-E10-S4-1** — Якщо UI мова змінена, AI наступних повідомлень — нова мова.

**Технічні нотатки:** i18next `changeLanguage()`.
**Dependencies:** E10-S1, E10-S2

---

## Non-Functional Requirements (NFRs)

### Performance (PERF) — from §10.1

- **NFR-PERF-1** — App cold start (iOS) ≤2 секунди до Welcome/Main. Measurement: Firebase Performance.
- **NFR-PERF-2** — App cold start (Android) ≤2.5 секунди. Measurement: Firebase Performance.
- **NFR-PERF-3** — Time to first AI token: p95 ≤3.5 секунди, p99 ≤6 секунд. Measurement: Custom telemetry.
- **NFR-PERF-4** — Full AI response: p95 ≤8 секунд. Measurement: Custom telemetry.
- **NFR-PERF-5** — Memory retrieval: p95 ≤300ms. Measurement: Custom telemetry.
- **NFR-PERF-6** — Red-flag classifier: p95 ≤800ms. Measurement: Custom telemetry.
- **NFR-PERF-7** — Chat history scroll: 60 FPS, no jank. Measurement: React Native Perf Monitor.
- **NFR-PERF-8** — API endpoints (non-LLM): p95 ≤200ms. Measurement: Datadog APM.
- **NFR-PERF-9** — Database query: p95 ≤50ms. Measurement: pg_stat_statements.
- **NFR-PERF-10** — App size (initial download): ≤30 MB. Measurement: App Store metadata.

### Scalability (SCAL) — from §10.2

- **NFR-SCAL-1** — Архітектура повинна підтримувати 100K MAU без рефакторингу.
- **NFR-SCAL-2** — Database — read replicas для analytics queries (Phase 2).
- **NFR-SCAL-3** — LLM calls — burst capacity 100 concurrent requests.
- **NFR-SCAL-4** — Redis — single instance до 10K MAU, cluster Phase 2.

### Reliability & Availability (REL) — from §10.3

- **NFR-REL-1** — API uptime ≥99.5% (Month 1–3), ≥99.9% (Month 6+).
- **NFR-REL-2** — LLM provider failover ≤5 секунд (rule-of-thumb).
- **NFR-REL-3** — Daily database backup (PITR through Postgres WAL).
- **NFR-REL-4** — DR plan: RTO 4 hours, RPO 1 hour.

### Security (SEC) — from §10.4

- **NFR-SEC-1** — TLS 1.3 для всіх communications.
- **NFR-SEC-2** — AES-256 at-rest encryption.
- **NFR-SEC-3** — JWT з 30-day TTL + refresh tokens.
- **NFR-SEC-4** — API rate-limiting per user (100 msg/hour для chat, 10/hour для auth).
- **NFR-SEC-5** — OWASP Top 10 audit перед launch.
- **NFR-SEC-6** — Penetration testing раз на 6 місяців.
- **NFR-SEC-7** — Bug bounty program (HackerOne) — Phase 2.

### Authentication & Authorization (AUTH) — from §10.4 (subset)

- **NFR-AUTH-1** — JWT з 30-day TTL використовується для authentication; refresh tokens supplement з більшим TTL.
- **NFR-AUTH-2** — Rate-limiting auth endpoints: 10 OTP/auth requests per hour per IP.
- **NFR-AUTH-3** — Encrypted credential storage on device (Keychain iOS / EncryptedSharedPreferences Android via expo-secure-store).
- **NFR-AUTH-4** — Token revocation via `revoked_tokens` table for security incidents (E1-S11 lock flow).

### Data Privacy (PRIV) — from §10.5

- **NFR-PRIV-1** — EU data residency (Frankfurt or Ireland AWS region).
- **NFR-PRIV-2** — Анонімні analytics (PostHog self-hosted).
- **NFR-PRIV-3** — Right to be forgotten (GDPR Art. 17) — implemented (E2-S10).
- **NFR-PRIV-4** — Data export (GDPR Art. 20) — implemented (E3-S9).
- **NFR-PRIV-5** — Anonymous Mode for sensitive conversations (E4-S10).
- **NFR-PRIV-6** — НЕ передавати дані третім сторонам без явної згоди.

### Accessibility (A11Y) — from §10.6

- **NFR-A11Y-1** — VoiceOver (iOS) і TalkBack (Android) — basic compatibility у MVP.
- **NFR-A11Y-2** — Text scale support — usable до 200% scaling.
- **NFR-A11Y-3** — High-contrast mode (Phase 2).
- **NFR-A11Y-4** — Color contrast ratio ≥4.5:1 (WCAG AA).
- **NFR-A11Y-5** — Screen reader labels на всіх interactive elements.
- **NFR-A11Y-6** — Запис: full WCAG 2.1 Level AA compliance — Phase 2.

### Internationalization (I18N) — from §10.7

- **NFR-I18N-1** — UA primary, EN architecture-ready (E10).
- **NFR-I18N-2** — Date/time formats local.
- **NFR-I18N-3** — Number/currency formats local.
- **NFR-I18N-4** — Pluralization — ICU MessageFormat.
- **NFR-I18N-5** — НЕ використовувати RU мову в UI (див. Section 12.3).

### Observability (OBS) — from §10.8

- **NFR-OBS-1** — APM: Datadog або New Relic — all requests, slow queries, errors.
- **NFR-OBS-2** — Logging: structured JSON (Pino), centralized (Datadog Logs or Loki).
- **NFR-OBS-3** — Error tracking: Sentry (EU region).
- **NFR-OBS-4** — Product analytics: PostHog (self-hosted EU).
- **NFR-OBS-5** — Uptime monitoring: Better Stack (former Better Uptime) — public status page.
- **NFR-OBS-6** — LLM monitoring: custom dashboard з token costs, latency, error rates per provider.

### Browser & Device Support (DEV) — from §10.9

- **NFR-DEV-1** — iOS 15+ (covers ~95% активних iOS пристроїв станом на 2026).
- **NFR-DEV-2** — Android 10+ (API 29+, covers ~88% активних Android пристроїв в UA).
- **NFR-DEV-3** — Не support: iPad-specific UX (use phone layout); Wear OS / watchOS.

### Offline Behavior (DEV — offline subset) — from §10.10

- **NFR-DEV-4** — Read-only access to last 50 conversations offline.
- **NFR-DEV-5** — Queued message sending (E2-S14).
- **NFR-DEV-6** — Local cache: 100MB SQLite + 50MB media.
- **NFR-DEV-7** — Auto-sync at next online connection.

---

## Regulatory & Compliance Requirements (REG) — from §11

### GDPR (EU) — §11.1

- **REG-1** — Lawful basis: Art. 6(1)(b) (contract) + Art. 6(1)(a) (consent for marketing).
- **REG-2** — Special categories (mental health data per Art. 9): explicit consent + extra encryption + reviewed access logs.
- **REG-3** — Data Protection Impact Assessment (DPIA) — required before launch (mental health = high-risk processing).
- **REG-4** — DPO appointment: не обов'язково при <250 users, але recommended до Month 6.
- **REG-5** — Data Processing Agreement з LLM providers (Google, OpenAI, Anthropic) — обов'язково.
- **REG-6** — Right to be forgotten (E2-S10, E3-S9): тести покривають end-to-end видалення; account hard delete within 24 hours job completion, with 7-day grace period.
- **REG-7** — Privacy by Design: anonymous mode (E4-S10), minimal data collection.
- **REG-8** — Documents required: Privacy Policy (UA + EN); Terms of Service (UA + EN); Data Processing Records (Art. 30); DPIA report.

### Український Закон «Про захист персональних даних» — §11.2

- **REG-9** — Реєстрація бази даних персональних даних в Уповноваженому.
- **REG-10** — Згода на обробку — explicit, recorded (E1-S4).
- **REG-11** — Cross-border transfer disclosure: користувачі знають, що дані обробляються в EU.

### Закон «Про телекомунікації» (для push) — §11.3

- **REG-12** — Marketing push потребує opt-in.
- **REG-13** — Transactional push (red-flag escalation, payment) — OK без opt-in.

### Закон «Про захист прав споживачів» — §11.4

- **REG-14** — Прозоре ціноутворення (показуємо 99 грн/міс, а не «8 грн/день»).
- **REG-15** — Право на refund (E8-S8).
- **REG-16** — Чесна реклама — не обіцяти неможливе.

### Medical Device Regulation — §11.5

- **REG-17** — Чіткий disclaimer на every appropriate screen: *«Тяватяка — не медичний пристрій, не лікарь, не психотерапевт»*.
- **REG-18** — НЕ використовувати слова: «діагноз», «лікування», «терапія» в user-facing text.
- **REG-19** — EPDS позиціонувати як «скринінг», не «діагноз».
- **REG-20** — НЕ робити specific medication recommendations.
- **REG-21** — Юридичний review перед launch; readiness план: switch to «advice only» mode або apply SaMD certification (UA: МОЗ; EU: MDR via CE marking).

### Apple App Store / Google Play guidelines — §11.6

- **REG-22** — Apple Guideline 1.4.1 (Medical apps): clear warning + clinical accuracy — у MVP покривається через disclaimers, expert advisor mentions.
- **REG-23** — Apple Guideline 3.1.1 (In-app purchases): не дозволено bypass App Store для digital subscriptions — monoPay direct (E8-S5) має ризик rejection; потребує legal review.
- **REG-24** — Google Play User Data Policy: prominent disclosure for sensitive data — implemented через E1-S4.
- **REG-25** — Apple Privacy Manifest (since 2024): required, всі third-party SDKs declared.

### Mental health content responsibility — §11.7

- **REG-26** — Content reviewed by licensed Ukrainian psychologist (Світлана Ройз) перед launch; не давати specific therapeutic interventions (CBT-step-by-step, EMDR) — це робота терапевта; Suicidal ideation handling per AAS (American Association of Suicidology) safe messaging guidelines.

### EU AI Act / FTC — §11.9

- **REG-27** — EU AI Act (Regulation (EU) 2024/1689, Article 6 + Annex III item 5(c) health) — high-risk AI categories include mental health — потрібно risk management system; Transparency obligations: користувачка знає, що чатить з AI; Disclosure: чесно показуємо *«я не людина»* на onboarding і у chat.

---

## AI Safety & Content Policy Requirements (SAFE) — from §12

### Tone of Voice principles — §12.1

- **SAFE-1** — Warm but not sappy: *«Я чую тебе»* — OK; *«Ой бідненька»* — NO (інфантилізація — anti-pattern).
- **SAFE-2** — Evidence-based but conversational: цитувати джерела (UNICEF, МОЗ) з поясненням; уникати сухих цитат.
- **SAFE-3** — Non-judgmental: *«Це насправді часто буває»* — OK; *«А чому ти не…»* — NO.
- **SAFE-4** — Specific & actionable: *«Спробуй сократити денний сон до 90 хв»* — OK; *«Все буде добре»* — NO (порожньо).
- **SAFE-5** — Ukrainian (not Russian-influenced): *«Лікарка»*, *«малюк»*, *«дитячий пеленальник»*; уникати кальок з RU.
- **SAFE-6** — Honest about limitations: завжди *«Я не лікарка»*; уникати pretending omniscience.

### System Prompt Rules — §12.2

- **SAFE-7** — ЗАВЖДИ почати з validation емоції — лише потім порада.
- **SAFE-8** — НІКОЛИ не використовуй слова: «діагноз», «лікування», «терапія».
- **SAFE-9** — НЕ давай більше 3 порад за раз.
- **SAFE-10** — НЕ фабрикуй медичних фактів — цитуй з retrieved knowledge chunks.
- **SAFE-11** — Якщо не знаєш — кажи «я не знаю, але можу запропонувати дізнатись…»
- **SAFE-12** — Якщо мама описує red-flag (суїцид, насильство, severe PPD, медичну emergency) — використовуй special protocol (буде injected окремою інструкцією).
- **SAFE-13** — Максимум 200 слів за відповідь, окрім випадків коли мама явно просить розгорнуто.
- **SAFE-14** — Завжди закінчуй питанням або відкритим запрошенням продовжити.
- **SAFE-15** — Емодзі: дозволено 1–2 per response, не більше, і ніколи у serious topics.
- **SAFE-16** — ЗАБОРОНЕНО: Recommend specific medications; Give legal advice; Discuss politics, religion крім context питання; Pretend to be human («я як мама», «я теж пройшла це») — ти AI; Cross-lingual switch на RU, навіть якщо мама пише RU.

### Russian Language Policy — §12.3

- **SAFE-17** — UI 100% UA — політичне рішення; в chat — code-switching toleration (мама пише UA з RU словами — AI відповідає UA); AI ніколи не відповідає RU, навіть якщо мама пише чистою RU — gently shift UA; Якщо мама явно requests RU — soft decline: *«Я зараз працюю українською. Розумію тебе, відповім зрозуміло.»*

### Content Anti-patterns (заборонено) — §12.4

- **SAFE-18** — Заборонено shaming for streak break (triggers guilt у vulnerable users).
- **SAFE-19** — Заборонено fear-mongering (*«Якщо не лікувати, regression може стати pathology»*) — не evidence-based, manipulative.
- **SAFE-20** — Заборонено pseudo-science (*«Місячні фази впливають на сон»*) — discredits the product.
- **SAFE-21** — Заборонено romance/dating frame (*«Я завжди з тобою»*) — Replika-style — НЕ для нас; заборонено religious advice (*«Помолись»*) — не competence, divisive; заборонено political content (*«Війна закінчиться скоро»*) — не competence; заборонено specific medication (*«Дай парацетамол 200мг»*) — medical advice; заборонено body-shaming.

### Content moderation pipeline — §12.5

- **SAFE-22** — Automated moderation: Red-flag classifier (E4-S3) — Claude Haiku 4.5; Profanity/toxic filter (Google Perspective API) — applied to user input для analytics; PII detection (cards, phones, addresses) — strip from logs.
- **SAFE-23** — Human moderation: 1 безпековий лідер (full-time або 0.5 FTE) reviews: усі high-confidence red-flag escalations weekly; 100 random conversations weekly (sample audit); усі user reports (E2-S12); Scientific Advisory Board quarterly review.
- **SAFE-24** — Crowd moderation: user reports — feedback loop у LLM eval dataset.

### Crisis safe messaging guidelines (AAS) — §12.6

- **SAFE-25** — НЕ описувати методи самогубства; НЕ glorify previous attempts; ЗАВЖДИ pair crisis content з resources; Encourage professional help, не lone-DIY; Mention specific helplines (116-123) early і часто; Hope-oriented language.

---

## Definition of Done (DOD) — from §16

### Per User Story DoD — §16.1

- **DOD-1** — Усі acceptance criteria implemented і tested.
- **DOD-2** — Edge cases handled per documentation.
- **DOD-3** — Unit tests written, coverage ≥80% для нового коду.
- **DOD-4** — Integration tests (де релевантно).
- **DOD-5** — Code reviewed by ≥1 engineer.
- **DOD-6** — Merged to main без блокерів.
- **DOD-7** — Documented у Confluence/repo (API specs, schema changes).
- **DOD-8** — Analytics events додані per Section 14.3.
- **DOD-9** — Privacy/Security impact assessed; если sensitive — окремий review.
- **DOD-10** — Accessibility check (VoiceOver/TalkBack basic flow).
- **DOD-11** — Translations UA готові (EN — placeholder OK у MVP).

### Per Epic DoD — §16.2

- **DOD-12** — Усі stories у епіку — DoD pass.
- **DOD-13** — End-to-end test of happy path passing у staging.
- **DOD-14** — Performance metrics met (per Section 10.1).
- **DOD-15** — Security review (для sensitive epics: E2, E3, E4, E6, E8).
- **DOD-16** — Product Lead acceptance.
- **DOD-17** — Safety review (для E4, E6, E7) — Scientific Advisor sign-off.

### Per Release DoD (MVP Launch) — §16.3

- **DOD-18** — Усі 10 CORE-епіки — DoD pass.
- **DOD-19** — Beta з 30 мамами завершена, ≥4/5 satisfaction rating.
- **DOD-20** — NPS ≥20 (від beta cohort).
- **DOD-21** — Red-flag регресія: precision ≥90%, recall ≥75% на test dataset (E4-S9).
- **DOD-22** — App Store / Google Play submitted і approved.
- **DOD-23** — DPIA completed і signed off.
- **DOD-24** — Privacy Policy, Terms, Medical Disclaimer — published і tested in WebView.
- **DOD-25** — Scientific Advisory Board contracts підписані (мінімум 2 з 3: Ройз, Лутська, Гаврилюк).
- **DOD-26** — Customer support email + Slack channel живий.
- **DOD-27** — Marketing landing live, waitlist ≥500.
- **DOD-28** — Influencer launch партнерство секшеноване (2-3 micro).
- **DOD-29** — Monitoring dashboards live (5 категорій per Section 14.5).
- **DOD-30** — Incident response runbook documented; on-call rotation встановлено для перших 4 тижнів.

### Quality Gates (CI) — §16.4

- **DOD-CI-1** — Кожен deploy блокується якщо: Unit test coverage <80%; E2E tests failing; Red-flag regression тест failing; TypeScript errors або lint errors; Security scan high-severity findings; Privacy/PII detection в logs.

---

## Other Requirements & Constraints

### Analytics Event Schema — from §14.3

The PRD specifies a mandatory PostHog event schema across the following categories. While not strictly FRs, these are implementation-level requirements that downstream readiness must verify telemetry coverage for:

- **OTH-ANALYTICS-1** — Auth/Onboarding events: `app_opened`, `signup_started`, `signup_completed`, `onboarding_step_completed`, `child_profile_created`, `quiz_completed`, `welcome_message_received`.
- **OTH-ANALYTICS-2** — Chat events: `message_sent`, `ai_response_received`, `quick_reply_clicked`, `message_reported`, `conversation_finalized`.
- **OTH-ANALYTICS-3** — Safety events: `red_flag_triggered`, `escalation_modal_shown`, `resource_clicked`, `sos_button_pressed`, `anonymous_mode_toggled`.
- **OTH-ANALYTICS-4** — Engagement events: `checkin_completed`, `streak_milestone`, `epds_started`, `epds_completed`.
- **OTH-ANALYTICS-5** — Monetization events: `paywall_shown`, `trial_started`, `subscription_purchased`, `subscription_cancelled`, `refund_requested`.
- **OTH-ANALYTICS-6** — Memory events: `memory_viewed`, `memory_fact_edited`, `memory_fact_deleted`, `memory_wiped`.
- **OTH-ANALYTICS-7** — Other: `language_changed`, `push_received`, `push_opened`, `app_backgrounded`, `app_crashed`.

### Quality Counter-metrics — from §14.4

- **OTH-QUAL-1** — Refund rate <3%; Support tickets per WAU <0.05; NPS >30 (M3), >45 (M12); Negative sentiment in conversations <5%; False-positive red-flag rate <10%; AI hallucination rate <2%; Latency p95 <3.5s TTFT; App crashes per session <0.1%.

### Tech Stack Constraints — from §13.1

- **OTH-STACK-1** — Frontend: React Native (Expo SDK 51), Zustand state mgmt, Expo SQLite local DB.
- **OTH-STACK-2** — Backend: Node.js 20 LTS + Fastify 4.x; PostgreSQL 16 + pgvector ≥0.7; Redis 7; BullMQ.
- **OTH-STACK-3** — LLM stack: Gemini 2.5 Flash primary; GPT-4o-mini fallback; Claude Haiku 4.5 classifier; OpenAI text-embedding-3-small for embeddings.
- **OTH-STACK-4** — Cloud: AWS Frankfurt (eu-central-1) for GDPR EU residency; Docker + ECS Fargate; Terraform IaC.

### Beta Validation Requirement — implied

- **OTH-BETA-1** — Beta period (Sprint S6, Weeks 13–14) with 30 mothers must achieve ≥4/5 satisfaction rating and NPS ≥20 before launch (cross-referenced in DOD-19, DOD-20).

---

## Extraction Notes & Caveats

### Methodology notes
- All FRs preserve verbatim Ukrainian text from the PRD's acceptance criteria. Compound ACs containing sub-bullets were preserved as single FRs (with internal semicolon delimiting) where the sub-bullets were structurally inseparable (e.g., screen layout descriptions), and split where they represented genuinely independent behaviors.
- Constraints (CON-*) capture every entry under each "Edge cases:" block in the PRD. Several CONs are weakly distinguished from FRs in the source (some "edge cases" are arguably behavioral requirements); they are tagged as CON to preserve the PRD's own categorization.

### Stories where ACs were ambiguous
- **E1-S9** is explicitly a cross-reference to E9 with only 4 short ACs. The "real" requirements live in E9-S1..S5. Downstream readiness should treat E1-S9 as a placeholder, not a primary requirement source.
- **E2-S5** (System Prompt) bundles ~9 sub-rules into a single AC; these were preserved as one FR (FR-E2-S5-1) but are also enumerated independently as SAFE-7 through SAFE-16. There is overlap by design — the System Prompt rules are both FRs (chat behavior) and SAFE constraints (cross-cutting safety).
- **E2-S3** AC #6 lists 5 SSE event types in code block; preserved as single FR with all events named inline.

### Top 5 Completeness Concerns
1. **E4-S8 (Disable AI auto-followup after red-flag)** has only 3 ACs for what is arguably the most sensitive AI-behavior surface in the product. Specifically missing: how long `RED_FLAG_MODE: TRUE` stays active (says "next N turns" without specifying N), explicit AC for what happens if mother changes topic during red-flag mode, and AC for transition out of the mode.
2. **NFR-OBS (Observability) is thin relative to NFR-PERF** — observability lists tools (Datadog, Sentry, PostHog) but does not quantify SLO targets, alert thresholds, or runbook coverage. PRD §16.3 mentions "Monitoring dashboards live (5 категорій)" but the dashboards are defined only as titles, not as required metrics.
3. **E8-S5 (monoPay)** explicitly says "Apple/Google reviews ... МОЖЕ нарушити їхні policies — потрібен legal review перед launch. Якщо ризик — defer to Phase 2." This is a P1 story with a kill-switch — readiness should flag this as not implementable without legal sign-off, but the PRD has no escape-hatch FR for the fallback path.
4. **E6-S1 AC #3 (EPDS Q10 escalation)** is the only place where the connection between EPDS question #10 and immediate red-flag escalation is specified, but the corresponding E4 stories do not list "EPDS Q10 ≥1" as an escalation trigger — this cross-epic linkage is implied but never made explicit in E4-S5.
5. **E1-S3 OTP rate-limiting** is partially specified (3 OTP/email/hour, 10/IP/hour) but no AC for what happens when the IP limit is hit (only the per-email limit has a user-facing message "Забагато спроб. Спробуй за 15 хв"). Also no spec for OTP code length validation server-side beyond client-side input UI.

### Apparent Contradictions
- **EPDS frequency**: E6-S4 AC #4 says *«EPDS добре проходити 1 раз на 4 тижні»* (4 weeks), but E6-S5 CON-1 says skip suggestion if EPDS taken in last 14 days. Not strictly contradictory but creates a gap: a mother who finished EPDS 15 days ago, with low mood, will be re-suggested EPDS even though the recommended cadence is 4 weeks.
- **Conversation auto-finalize window**: E2-S8 AC #5 says "не пише 6 годин" auto-finalizes; the Glossary entry for *«AI-розмова»* says it continues until the mother starts a new conversation (no time component). Minor wording inconsistency.
- **MVP epic count**: §2.1 and §6.1 say "10 CORE-епіків". §6.1 also says "~95 user stories, ~450 acceptance criteria". The PRD's own enumeration (E1-12 + E2-14 + E3-9 + E4-11 + E5-7 + E6-7 + E7-5 + E8-11 + E9-5 + E10-4) totals **85 stories**, not 95. The story-points-by-epic narrative also includes round-numbered approximations.
- **Free Tier Family Memory limit**: E8-S2 says "max 10 facts (oldest decay)" on free tier — but E3 (Memory) has no FR governing tier-aware fact-count enforcement. This is a cross-cutting requirement that lives only in E8 but must be implemented at the E3 layer.
- **§11.6 REG-23** says monoPay direct payment "має ризик rejection; потребує legal review" — yet §15.1 R8 says "Defer to Phase 2; у MVP — Apple Pay / Google Pay primary". E8-S5 itself lists this as a P1 MVP story. Three sections give three different stances on monoPay's MVP status.

### Implied Requirements Not in Explicit FR/NFR Sections
- **Account deletion grace period UX**: E2-S10 AC #6 and CON-2 mention a "7-day grace period" for account deletion with login-time cancel, but no dedicated AC for the UI/email confirming the grace period or for the user-facing countdown.
- **Data export email content**: E3-S9 AC #3 says "email з secure download link (валідний 7 днів)" but the email body/subject/disclaimers required by GDPR Art. 15 (information about processing) are not specified.
- **PII stripping from logs**: SAFE-22 mentions "PII detection (cards, phones, addresses) — strip from logs" but no FR covers the logging pipeline that must implement this. This is implementation-implicit.
- **Consent re-acceptance flow**: E1-S4 AC #6 says "Версія документів зберігається — якщо документи оновляться, користувачку попросять повторно прийняти при наступному запуску", but there is no story/FR for the consent-update modal UX or the API to detect version mismatch.
- **Onboarding completion telemetry**: §14.3 lists `onboarding_step_completed` but onboarding stories (E1-S1..S10) do not name this event in their ACs. Telemetry coverage is required by DOD-8 but not story-level enumerated.
- **Currency/payment localization**: E8 stories assume 99 UAH pricing for MVP UA market. NFR-I18N covers number/currency formats but no FR addresses how multi-currency (PLN, CZK, EUR per G1-S6) interacts with the RevenueCat product catalog.
- **Disclaimer placement**: REG-17 requires medical disclaimer "на every appropriate screen", but only E1-S1 (Welcome) and E8-S1 (Paywall) explicitly include disclaimer text in their ACs. Chat (E2-S1), EPDS results (E6-S3), and Memory UI (E3-S5) implicitly need the same — not enumerated.
- **A/B testing infrastructure**: E2-S5 AC #2 mentions "A/B testing capability в Phase 2" and E8-S1 mentions A/B copy testing in Phase 2, but no MVP FR exists for the experiment framework, feature flag service, or experiment telemetry.
- **Cron job inventory**: E2-S10 (soft-delete cron), E3-S7 (fact-decay cron), E4-S10 (anonymous-mode TTL cron), E5-S5 (mood-pattern scan), E8-S6 (subscription sync every 4 hours), E4-S4 (resource verification) all imply scheduled jobs but there is no consolidated FR for the cron/scheduler infrastructure or its monitoring.
- **Test data preparation for E4-S9**: AC #1 requires "200 phrases ... Labeled by 2 reviewers + Scientific Advisor consensus" — this is a content/process requirement with no owner story; it is a prerequisite gate to launch but exists only as DOD-21.
