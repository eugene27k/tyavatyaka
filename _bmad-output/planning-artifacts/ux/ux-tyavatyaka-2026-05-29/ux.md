---
title: "Тяватяка (tyavatyaka) — UX Design (Synthesized from PRD)"
project: tyavatyaka
version: "0.1-synthesis"
status: synthesized-from-prd
created: 2026-05-29
updated: 2026-05-29
language: uk
source: "Synthesized from prd.md v1.0 — story ACs across §7 and tone rules in §12"
note: "This is a synthesis, not a designed UX. A real UX designer (Sally via bmad-create-ux-design) should produce wireframes, component inventory, and a design system on top of this."
---

# UX Design — Тяватяка (Synthesis from PRD)

## 1. Огляд

### 1.1 What this document is

Цей документ — **синтез UX-вимог**, екстрагований і структурований із PRD `prd-source.md` v1.0 (4 370 рядків, українською мовою). PRD описує UX-поведінку *inline* всередині критеріїв прийняття кожної user story (~95 stories, ~450 ACs) і у §12 (AI Safety та Content Policy). Окремого UX-документа на момент створення цієї синтези не існувало — ця синтеза є першою спробою зібрати UX-наратив в одне місце.

### 1.2 What this document is NOT

- **Це НЕ wireframes.** Жодного візуального макета тут немає.
- **Це НЕ design system.** Лише натяки на типографіку, кольори і компоненти, екстраговані з ACs.
- **Це НЕ Figma library.** Інвентар компонентів описаний словами, не PNG/SVG.
- **Це НЕ повна копірайтерська бібліотека.** Зацитовано тільки ті строки, що явно фіксовані у PRD; повна copy-deck для всіх екранів — окрема робота.
- **Це НЕ заміна UX-дизайнеру.** Перед фазою імплементації обов'язково має пройти повний UX-цикл із дизайнером (рекомендація: викликати `bmad-create-ux-design` зі Sally).

### 1.3 Як цим документом користуватись

- **Інженери:** §4 (інвентар екранів), §5 (флоу), §7 (взаємодії), §8 (стани) — для розуміння поведінки UI без необхідності повертатись у PRD.
- **Дизайнери:** §4, §6 (design system), §11 (критичні UX-рішення), §12 (gaps) — як технічне завдання для проєктування.
- **Копірайтери / UX-writers:** §3 (тон голосу), §11 (рішення, які не можна змінювати), §10 (локалізація).
- **QA:** §5 (флоу), §8 (стани), §11 (критичні рішення) — як основа для test plan.
- **Юристи / Compliance:** §3 (заборонені формулювання), §11 (AI never pretends, EPDS static, anti-patterns).
- **Product / Eugene:** §12 (gaps) — як список того, що ще треба зробити перед стартом імплементації.

### 1.4 Звідки взялась ця синтеза

| Секція PRD | Що сюди увійшло |
|---|---|
| §3 (Глосарій) | Терміни, що з'являються у UI (Family Memory, Anonymous Mode, Daily Check-In, Red-flag, EPDS) |
| §4 (Personas) | §2 цього документа — voice-calibration per persona |
| §5 (Архітектура) | §4.2 (навігаційна модель — output з data flow) |
| §7 (Epics + Stories) | §4.1 (інвентар екранів), §5 (флоу), §7 (взаємодії), §8 (стани) — це ~80% синтези |
| §10 (NFR) | §9 (a11y, performance влияющие на UI) |
| §11 (Регуляторні) | §11 (вплив на UI: disclaimers, consent, право на видалення) |
| §12 (AI Safety) | §3 (тон голосу), §11 (критичні UX-рішення) |
| §14 (Аналітика) | §7 (analytics events як індикатор touchpoints у UI) |

---

## 2. Target Users & Voice Calibration

### 2.1 Persona-driven UX rules

PRD у §4 описує три персони. Кожна з них накладає різні UX-обмеження.

#### Primary — Анна, 29 років, Київ, перша дитина (Софія, 14 міс)

**Психологічний профіль:** перфекціоністка, тривога #1 — затримка мови, #2 — сон (2–3 нічних просинання), #3 — *«чи нормально, що…»*.

**UX-вимоги, що випливають з цієї персони:**
- **Тон evidence-based** — Анна хоче побачити посилання на UNICEF, МОЗ, експертів. UI повинен делікатно показувати attribution (*«За МОЗ України…»*).
- **Disclaimer завжди видимий** — Анна тригериться на безпідставні гарантії. *«Тяватяка не замінює лікаря…»* — на Welcome, у Profile, у paywall, у EPDS-результаті.
- **Скепсис до магічних рішень** — quick-replies не повинні обіцяти миттєвого рішення (*«Поспить за 3 дні»* — NO).
- **Низький поріг недовіри до Russian-кальок** — `«лікарка»`, не `«врач»`; `«малюк»`, не `«ребёнок»`. Анна негайно ідентифікує неякісну українську.

#### Secondary — Марія, 33 роки, Львів, ВПО з Харкова (2 дітей, 8 міс і 5 років)

**Психологічний профіль:** хронічна тривога, легка недіагностована депресія, ізоляція. Найвища ймовірність red-flag triggering (PPD risk).

**UX-вимоги:**
- **Максимальна гентл-комунікація.** Жодного *«Ти пропустила check-in»* (guilt). Замість — *«Повернулась 🌱»*.
- **Air-Alarm Mode** — Марія, найімовірніше, активний користувач цього режиму. Латентність ≤2 сек — критична. UI у режимі тривоги має бути максимально мінімалістичний.
- **Anonymous Mode** — Марія, найімовірніше, користується цією фічею для чутливих тем (зрада, самоушкодження). UI повинен делікатно її пропонувати, не нав'язувати.
- **EPDS soft-suggestion** — після 4+ з 7 check-ins з mood ≤2 (це Марія) має бути запропонований ненав'язливо, in-chat, не push.
- **99 грн — на межі прийнятності.** Paywall не може шантажувати. Free tier (5 повідомлень/тиждень) має бути meaningful.

#### Tertiary — Олена, 26 років, Дніпро, ChatGPT-користувачка ($20/міс Plus)

**Психологічний профіль:** досвідчена, *«регрес 18 міс мене зламав»*. Має альтернативу — ChatGPT.

**UX-вимоги:**
- **«Memory UI»** (E3-S5 *«Що Тяватяка знає»*) має бути доступний і вражати — це головний diff проти ChatGPT.
- **Aha-екран** (E1-S10) має одразу показати persistent memory: *«Бачу, що Софії 14 місяців і тебе зараз турбує сон і твої власні емоції»*. Це конверсійний moment.
- **Attribution на expert content** — UNICEF, Світлана Ройз, МОЗ — це те, чого немає в дефолтному ChatGPT.

### 2.2 Anti-personas — для кого UI НЕ оптимізується

| Anti-persona | Як це впливає на UX |
|---|---|
| Мати дитини 0–6 міс | Out-of-target-age модальне вікно E1-S6 (*«Тяватяка зараз створена для мам з малюками 6–24 місяців. Хочеш все одно спробувати?»*) — soft-block, не hard-block |
| Мати дитини 3+ років | Те саме |
| Батько як primary user | Tone of voice і copy — для жінки (*«як до тебе звертатись»*, не gender-neutral) |
| Психічно нестабільний користувач | SOS button завжди видимий; red-flag escalation — миттєва; AI не deep-dive |
| Тестери AI / dev-комʼюніті | Поскаржитись (E2-S12) — стандартний фідбек, без спеціальної bug-bounty в UI |

---

## 3. Tone of Voice (UX copy rules)

Це — найбільш `load-bearing` секція цього документа. Усі UI strings, push-нотифікації, помилки, AI-відповіді мають відповідати цим правилам. Базовано на §12.1, §12.2, §12.3, §12.4, §12.5, §12.6 PRD.

### 3.1 Принципи (§12.1)

| Принцип | DO | DON'T (anti-pattern) |
|---|---|---|
| Warm but not sappy | *«Я чую тебе»* | *«Ой бідненька»* (інфантилізація) |
| Evidence-based but conversational | *«За UNICEF, 18-month sleep regression лікується…»* | Сухі цитати без пояснення |
| Non-judgmental | *«Це насправді часто буває»* | *«А чому ти не…»* |
| Specific & actionable | *«Спробуй сократити денний сон до 90 хв»* | *«Все буде добре»* (порожньо) |
| Ukrainian (not Russian-influenced) | *«Лікарка»*, *«малюк»*, *«дитячий пеленальник»* | Кальки з RU (*«врач»*, *«ребёнок»*) |
| Honest about limitations | *«Я не лікарка»* | Pretending omniscience |

### 3.2 Russian Language Policy (§12.3)

- **UI 100% UA.** Російської мови у вибірках мов немає (E1-S2 явно це фіксує).
- **У чаті — code-switching toleration.** Мама може писати UA з RU-словами — AI відповідає UA.
- **AI ніколи не відповідає RU**, навіть якщо мама пише чистою RU — gently shift на UA.
- **Якщо мама явно requests RU** — soft decline: *«Я зараз працюю українською. Розумію тебе, відповім зрозуміло.»*
- **English** — доступна в UI (E10), але не у MVP як primary market.

### 3.3 System Prompt rules (§12.2) — впливають на копірайт AI-повідомлень

Виходячи з system prompt v1.0, кожна AI-відповідь:
1. **Завжди починається з validation емоції** (не з *«Розумію»*) — лише потім порада.
2. **НІКОЛИ не використовує слова:** *«діагноз»*, *«лікування»*, *«терапія»*.
3. **Не дає більше 3 порад за раз.**
4. **Не фабрикує медичних фактів** — цитує з RAG-контенту.
5. **Якщо не знає** — каже *«я не знаю, але можу запропонувати дізнатись…»*.
6. **Максимум ~200 слів** на відповідь, окрім явного запиту мами на розгорнуто.
7. **Завжди закінчує** питанням або відкритим запрошенням продовжити.
8. **Емодзі: 1–2 на response, не більше, і ніколи у serious topics.**
9. **Звертається на ім'я мами:** *«Анно, я тебе чую…»*

### 3.4 Forbidden content categories (§12.4)

| Anti-pattern | Приклад | Чому |
|---|---|---|
| Shaming for streak break | *«Ти пропустила 3 дні! Поверни streak!»* | Triggers guilt у vulnerable users |
| Fear-mongering | *«Якщо не лікувати, regression може стати pathology»* | Не evidence-based, маніпулятивно |
| Pseudo-science | *«Місячні фази впливають на сон»* | Дискредитує продукт |
| Romance/dating frame | *«Я завжди з тобою»* | Replika-style — НЕ для нас |
| Religious advice | *«Помолись»* | Не competence, divisive |
| Political content | *«Війна закінчиться скоро»* | Не competence |
| Specific medication | *«Дай парацетамол 200мг»* | Medical advice — заборонено |
| Body-shaming | *«Спробуй більше фруктів, не цукерок»* | До мами — токсично |

### 3.5 Crisis Safe Messaging (§12.6) — AAS guidelines

UI-копірайт при red-flag escalation повинен:
- **НЕ описувати методи самогубства.**
- **НЕ glorify previous attempts.**
- **ЗАВЖДИ pair crisis content з ресурсами** (116-123, tellme.com.ua).
- **Заохочує professional help**, не lone-DIY.
- **Згадує специфічні helplines (116-123) рано і часто.**
- **Hope-oriented language** — навіть у найважчих ситуаціях.

### 3.6 AI Identity rules

Це критично: **AI ніколи не вдає, що є людиною.**
- НЕ говорити: *«я як мама»*, *«я теж пройшла це»*, *«у мене також було…»*
- НЕ говорити: *«я тебе обнімаю»* (фізичні дії). Можна: *«я тут поруч»*.
- Завжди — *«я AI-помічниця Тяватяка»*, *«я не лікарка»*.

### 3.7 Push-notification copy rules (§E5-S2)

- Без капс-локу.
- Без шейминга.
- Rotated, ≥20 варіантів, щоб не приїдалось.
- Приклади з PRD: *«Тяватяка тут. Як ти сьогодні?»* / *«5 хв для себе?»* / *«Перевірити чи все ок з мамою»*.
- НЕ використовувати *«Ти пропустила…»* / *«Час check-in!»* / *«⏰»*.

### 3.8 Зацитовані рядки з PRD (verbatim — для copywriter референсу)

Це фіксовані UI-фрази, які повинні з'явитись у продукті у такому формулюванні (або еквівалентно близькому):

- *«Тяватяка — твоя 24/7 підтримка у материнстві»* (Welcome heading)
- *«AI-помічниця для мам із дитиною 6–24 місяців. Українською. Конфіденційно.»* (Welcome subheading)
- *«Тяватяка не замінює лікаря або психотерапевта»* (disclaimer everywhere)
- *«Як до тебе звертатись?»* (mom profile field)
- *«Розкажи про малюка»* (child profile heading)
- *«Що тебе зараз найбільше турбує? (можна обрати декілька)»* (concerns)
- *«Я можу нагадати тобі про щоденну паузу для себе (1 раз на день) і про щось важливе. Більше — не буду.»* (push permission)
- *«Дозволити нагадування»* / *«Поки що ні»* (push permission CTAs)
- *«Що з тобою зараз?»* (chat input placeholder)
- *«Привіт, {name}. Як ти сьогодні?»* (Daily Check-In opening)
- *«Дякую. Тяватяка тебе чує.»* (Check-In confirmation)
- *«Помітила, що останні дні непростi. Можемо разом пройти короткий тест (~3 хв), щоб краще зрозуміти, що відбувається. Це не діагноз, а підказка.»* (EPDS soft suggestion)
- *«Я тут поруч»* (red-flag modal heading)
- *«Те, що ти описала, — серйозний сигнал. Це не «погана мати», а симптом, який лікується. Хочеш зараз подзвонити безкоштовно (анонімно)?»* (red-flag modal body)
- *«Подзвонити 116-123 зараз»* (red-flag primary CTA)
- *«Дякую що ти мені це написала. Це важко сказати»* (AI validation opening при red-flag)
- *«Я не лікарка. Поряд є люди, які можуть допомогти прямо зараз»* (AI soft offer перед resources)
- *«Анонімний режим. Логи цієї розмови видаляться через 24 години.»* (anonymous mode banner)
- *«Швидка допомога»* (SOS bottom sheet heading)
- *«Тяватяка зараз перевантажена, спробуй за хвилину»* (LLM downtime)
- *«Сесія завершена, увійди знову»* (JWT expired)
- *«Сесія завершена з міркувань безпеки»* (token revoked)
- *«Невірний код, спробуй ще раз»* (OTP wrong)
- *«Забагато спроб. Спробуй за 15 хв»* (OTP rate limit)
- *«Потрібен інтернет для реєстрації»* (offline на Welcome)
- *«Немає інтернету. Можна переглядати, але не писати.»* (offline у чаті)
- *«Не надіслано, торкнись щоб повторити»* (failed message)
- *«Очікує надсилання...»* (queued)
- *«Тяватяка тут, коли захочеш»* (push 24h after onboarding без активності)
- *«Тяватяка з тобою 24/7»* (paywall hero)
- *«Безлімітні розмови»* / *«Пам'ять про твою дитину»* / *«Безпекові ресурси»* (paywall benefits)
- *«7 днів безкоштовно»* / *«Потім 99 грн/міс. Скасуй коли захочеш»* (paywall pricing)
- *«Почати 7-денний trial»* (paywall primary CTA)
- *«Поки що ні»* (paywall skip)
- *«Тяватяка пам'ятатиме все важливе про малюка, але почне новий діалог»* (нова розмова confirm)
- *«Радо була поруч. Якщо знову треба буде — пиши.»* (AI на *«дякую, бувай»*)
- *«Що Тяватяка знає»* (Memory UI tab)
- *«Тяватяка забуде це. Точно?»* (delete fact confirm)
- *«Перш ніж почати»* (consent screen heading)
- *«Я погоджуюсь з [Умовами користування] та [Політикою конфіденційності]»* (consent checkbox 1)
- *«Я розумію, що Тяватяка — не лікар і не психотерапевт, і не замінює професійну медичну допомогу»* (consent checkbox 2)
- *«Прийняти і продовжити»* (consent CTA)
- *«Не погоджуюсь → Видалити акаунт»* (consent decline)
- *«Знайомство з {name}»* (temperament quiz result heading)
- *«Чутлива душа»* (приклад temperament tag readable name)
- *«Молодець. Залишайся з малюком, говори тихо. Я тут.»* (air-alarm follow-up: *«Ми в укритті»*)
- *«Це нормально. Тримай на руках, говори ритмічно. Спробуй: глибокий видих на 4. Готова?»* (air-alarm follow-up: *«Дитина прокинулась і плаче»*)

---

## 4. Information Architecture

### 4.1 Screen Inventory

Нижче — інвентар екранів, які явно згадуються або обов'язково випливають з ACs. Згруповано за епіками.

#### E1 — Onboarding та профіль (12 екранів)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-001 | Splash | E1-S1 | Full-screen | Логотип «Тяватяка», 1.5 сек |
| S-002 | Welcome | E1-S1 | Full-screen | Heading + subheading + illustration + CTA *«Почати»* + link *«Вже маю акаунт → Увійти»* + disclaimer |
| S-003 | Language picker | E1-S2 | Full-screen | Radio: Українська / English. Note: *«Можна змінити пізніше у налаштуваннях»* |
| S-004 | Email input (registration) | E1-S3 | Full-screen | Email field + *«Надіслати код»* |
| S-005 | OTP entry | E1-S3 | Full-screen | 6 окремих полів, auto-advance, resend кнопка через 60 сек |
| S-006 | Login email entry | E1-S1 | Full-screen | Reuse S-004 для returning users |
| S-007 | Consent screen | E1-S4 | Full-screen | 3 checkbox (2 обов'язкових + 1 опційний), WebView для T&C/Privacy |
| S-008 | Mom profile *«Розкажи про себе»* | E1-S5 | Full-screen | Name (required), City (autocomplete, optional), Age group (optional) |
| S-009 | Child profile *«Розкажи про малюка»* | E1-S6 | Full-screen | Name, DOB (date picker), Gender (radio), *«Перша дитина?»* (toggle) |
| S-010 | Out-of-target-age modal | E1-S6 | Modal | *«Тяватяка зараз створена для мам з малюками 6–24 місяців. Хочеш все одно спробувати?»* |
| S-011 | Concerns multi-select | E1-S7 | Full-screen | 9 chips, multi-select (мінімум 1), CTA *«Готово»* |
| S-012 | Push permission | E1-S8 | Full-screen | Illustration + текст + CTA *«Дозволити нагадування»* + skip *«Поки що ні»* |
| S-013 | Temperament quiz (8 screens) | E1-S9, E9-S2 | Full-screen × 8 | Progress bar *«N з 8»*, illustration + 3–4 chip answers, *«Не знаю»* як option, *«Назад»* |
| S-014 | Temperament result | E9-S3 | Full-screen | *«Знайомство з {name}»*, 3–5 tag-cards (icon + name + опис), CTA *«Зрозуміло, продовжити»* |
| S-015 | Aha-chat (first AI conversation) | E1-S10 | Full-screen | Empty chat → AI streaming welcome message → 3 quick-reply chips |

#### E2 — Conversational AI Chat (8 екранів + варіанти)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-020 | Chat thread (main) | E2-S1, S-2 | Tabbed/full | Top bar (Тяватяка + green dot + ⓘ + SOS + menu), scrollable messages, input bar внизу |
| S-021 | Chat input expanded | E2-S2 | Inline | Textarea expand 1→5 рядків, send disabled при порожнечі |
| S-022 | AI typing indicator | E2-S4 | Inline | 3 пульсуючих точки до першого chunk |
| S-023 | Quick-reply chips | E2-S11, E1-S10, E7-S3 | Inline | 2–3 chips під AI-message |
| S-024 | Message tap-and-hold menu | E2-S1, S-12 | Action sheet | *«Копіювати»* / *«Поскаржитись»* / *«Зберегти в обране (P1)»* |
| S-025 | Report reason picker | E2-S12 | Modal | 6 reasons (single-select) + опційний textarea + confirmation toast *«Дякую. Я перевірю.»* |
| S-026 | New conversation confirm | E2-S8 | Modal | *«Закінчити цю розмову? Тяватяка пам'ятатиме все важливе про малюка, але почне новий діалог»* |
| S-027 | Conversation list / History | E2-S9 | Tab | List of conversations (title + 2 рядки last message + date), search bar, empty state |
| S-028 | Conversation read-only view | E2-S9, S-10 | Full-screen | Past conversation messages, CTA *«Продовжити цю розмову»*, *«Видалити цю розмову»* |
| S-029 | Delete conversation confirm | E2-S10 | Modal | *«Видалити цю розмову? Її не буде в історії, але AI вже міг запам'ятати щось важливе. Видалити пам'ять окремо можна в Налаштуваннях.»* |
| S-030 | Anonymous mode toggle confirm | E4-S10 | Modal | (implied) confirm перед активацією |
| S-031 | Anonymous mode banner | E4-S10 | Banner | *«Анонімний режим. Логи цієї розмови видаляться через 24 години.»* |
| S-032 | Offline banner (chat) | E2-S14 | Banner | *«Немає інтернету. Можна переглядати, але не писати.»* |
| S-033 | LLM overload error | E2-S3, S-7 | Toast/inline | *«Тяватяка зараз перевантажена, спробуй за хвилину»* |
| S-034 | Message failed | E2-S2 | Inline status | *«Не надіслано, торкнись щоб повторити»* |

#### E3 — Family Memory (1 екран + sub-states)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-040 | Memory UI *«Що Тяватяка знає»* | E3-S5 | Settings sub-screen | List of atomic facts grouped by category з icons (💤 Сон, 🍴 Харчування, 💞 Емоції мами), search, edit/delete per fact |
| S-041 | Edit fact (inline) | E3-S5 | Inline editor | Textarea + save/cancel |
| S-042 | Delete fact confirm | E3-S5 | Modal | *«Тяватяка забуде це. Точно?»* |
| S-043 | Wipe all memory confirm | E3-S5 | Modal (double-confirm) | *«Видалити всю пам'ять»* з 2-step confirm |

#### E4 — Red-flag Detection та ескалація (5 екранів/станів)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-050 | Inline escalation cards | E4-S5 | Inline у чаті | Resources як inline-cards після AI validation message |
| S-051 | Red-flag modal *«Я тут поруч»* | E4-S5 | Modal (non-dismissable swipe) | Тільки для `suicidal_ideation` high confidence. 3 кнопки: подзвонити / відкрити сайт / *«Не зараз»* |
| S-052 | SOS bottom sheet *«Швидка допомога»* | E4-S7 | Bottom sheet | 116-123, 102, 103 з ≥60×60dp tap-zones |
| S-053 | Anonymous mode active state | E4-S10 | Banner у чаті | (see S-031) |
| S-054 | Crisis follow-up email confirm | E4-S11 | Toast/inline | CTA *«Надіслати ці ресурси собі на email»* після escalation |

#### E5 — Daily Check-In (3 екрани)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-060 | Check-In screen *«Як ти сьогодні?»* | E5-S1 | Modal або full-screen (TBD) | Mood scale 1–5 emoji (😞→😊), optional textarea ≤200 chars, CTA *«Зберегти»* |
| S-061 | Check-In confirmation | E5-S1 | Same screen new state | *«Дякую. Тяватяка тебе чує.»* + streak (*«3 дні поспіль 🌱»*) + (if mood ≤2) AI message + *«Хочеш поговорити?»* + *«Повернутись»* |
| S-062 | Mood trend chart | E5-S4 | Settings sub-screen | Line chart 7/14/30/90 days, summary text внизу |
| S-063 | Pause check-ins | E5-S6 | Settings toggle | 1 тиждень / 1 місяць / назавжди |

#### E6 — EPDS Screening (4 екрани)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-070 | EPDS soft suggestion (in-chat) | E5-S5, E6-S5 | Inline AI message + CTA | *«Помітила, що останні дні непростi…»* + accept/decline + *«Більше не пропонувати»* checkbox (E6-S7) |
| S-071 | EPDS question screen (×10) | E6-S2 | Full-screen × 10 | Progress *«N з 10»*, question text + 4 radio buttons large tap-zones, *«Назад»*, *«Зберегти і вийти»*, tip *«Це короткий тест. Відповідай чесно — ніхто не побачить.»* |
| S-072 | EPDS result | E6-S3 | Full-screen | Score number, category (Normal/Moderate/High/Severe), static interpretation text, resources, disclaimer *«EPDS — це скринінг, не діагноз. Тільки лікар може поставити діагноз.»*, CTAs: *«Зберегти результат у профіль»*, *«Поговорити з Тяватякою про це»*, *«Надіслати результат email»* |
| S-073 | EPDS history (in Profile) | E6-S4 | Settings sub-screen | List of past results + line chart trend (якщо >2) |

#### E7 — Air-Alarm Mode (no dedicated screens, але modes)

Air-Alarm Mode реалізований **усередині chat screen** як response template:
| ID | Стан | Story | Опис |
|---|---|---|---|
| MODE-A1 | Air-alarm active response | E7-S1, E7-S2 | AI відповідь у форматі short paragraphs, actionable steps, no preamble (latency ≤2 сек) |
| MODE-A2 | Post-alarm calm-down sequence | E7-S4 | Step-by-step (1. sensory grounding, 2. holding routine, 3. settling cue) |
| MODE-A3 | Air-alarm quick chips | E7-S3 | *«Ми в укритті»* / *«Дитина прокинулась і плаче»* |

#### E8 — Платежі і Subscription (4 екрани)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-080 | Paywall | E8-S1 | Full-screen | Hero, 3 benefits, pricing card, primary CTA *«Почати 7-денний trial»*, expand *«Що включає?»*, *«Як скасувати?»*, *«Маю промокод»*, skip *«Поки що ні»* |
| S-081 | Promo code input | E8-S10 | Modal | Code input, apply, updated price |
| S-082 | Subscription status (in Profile) | E8-S6 | Settings sub-screen | Status, next billing date, *«Керувати підпискою»* (deep link), trial countdown |
| S-083 | Restore purchase | E8-S9 | Login screen CTA + flow | Кнопка + result message |
| S-084 | Free Tier limit reached soft paywall | E8-S2 | Inline у чаті | Soft prompt з upgrade CTA |
| S-085 | Refund flow | E8-S8 | Settings sub-screen | Deep link до Apple/Google або form для monoPay |
| S-086 | Cancellation pre-message | E8-S7 | Inline before deep link | *«Дякую за час із Тяватякою. Якщо є щось, що ми могли б покращити — поділись?»* (link to feedback) |

#### E10 — Bilingual (Налаштування)

| ID | Назва | Story | Тип | Опис |
|---|---|---|---|---|
| S-090 | Language switcher (Settings) | E10-S4 | Settings sub-screen | Radio UA / EN, instant re-render |

#### Account & Settings (нативні екрани, не enumerated явно у PRD, але implied)

| ID | Назва | Implied by | Тип |
|---|---|---|---|
| S-100 | Settings root | E1-S2, E2-S10, E3-S5, E4-S7, E5-S6, E6-S7, E8-S6, E10-S4, etc. | Tab/sub-screen |
| S-101 | Profile root (Профіль) | E5-S4, E6-S4, E8-S6, E9-S5 | Tab/sub-screen |
| S-102 | Account deletion confirm | E1-S4, E2-S10 | Modal |
| S-103 | Account deletion grace period notice | E2-S10 | Modal on next login (within 7 днів) — option *«Скасувати видалення»* |
| S-104 | Export my data | E3-S9 | Settings sub-screen — CTA *«Завантажити мої дані»* |
| S-105 | Sessions management | E1-S11 | Settings sub-screen — *«Завершити всі сесії, крім поточної»* |
| S-106 | Remote account lock (web) | E1-S11 | Web page (не in-app) — `tyavatyaka.com/account/lock` |
| S-107 | Help / Refund | E8-S8 | Settings sub-screen |

#### Web / Legal (поза app)

| ID | Назва | URL |
|---|---|---|
| W-001 | Terms of Service | tyavatyaka.com/legal/terms (UA + EN) |
| W-002 | Privacy Policy | tyavatyaka.com/legal/privacy (UA + EN) |
| W-003 | Remote lock | tyavatyaka.com/account/lock |
| W-004 | Web checkout (Phase 2 повноцінно) | tyavatyaka.com/checkout |
| W-005 | Marketing landing | tyavatyaka.com |

**Підсумок:** ~50+ унікальних UI-станів (включаючи модалки, banner-стани і variants).

### 4.2 Navigation Model

PRD не явно описує tab-структуру, але з ACs можна вивести:

#### Implied tab structure (post-onboarding)

```
┌─────────────────────────────────────────────────┐
│                  Top Bar                        │
│  Тяватяка [●] [SOS]                       [⋮]      │
├─────────────────────────────────────────────────┤
│                                                 │
│                                                 │
│           [Active content area]                 │
│                                                 │
│                                                 │
├─────────────────────────────────────────────────┤
│  [💬 Чат]  [📋 Історія]  [💗 Я]  [⚙️ Налашт.]   │
└─────────────────────────────────────────────────┘
```

Tabs (inferred):
1. **Чат** (default home) — S-020 (поточна / нова conversation)
2. **Історія** (E2-S9) — S-027 list of past conversations
3. **Я / Profile** — S-101 (mood trend S-062, EPDS history S-073, subscription S-082)
4. **Налаштування** — S-100 (memory S-040, language S-090, push pause S-063, account etc.)

**ВАЖЛИВО:** Точна tab-структура — це **GAP** (не зафіксована у PRD). Дизайнеру треба прийняти рішення: 3 tabs / 4 tabs / drawer / bottom sheet menu. Це не тривіальне рішення — від нього залежить дискаверабельність Memory UI (E3-S5), яка є головним diff vs ChatGPT.

#### Modal vs Push (inferred)

| Поведінка | Тип |
|---|---|
| Red-flag modal *«Я тут поруч»* | Modal (non-dismissable свайпом — тільки 3 кнопки) |
| SOS | Bottom sheet |
| New conversation confirm | Modal |
| Out-of-target-age | Modal |
| Delete confirms | Modal |
| Anonymous mode toggle | Modal (implied confirm) |
| Settings sub-screens | Push (stack navigation) |
| EPDS flow | Push (stack), один screen per question |
| Onboarding | Push (stack) |
| Quiz | Push (stack) |
| Daily Check-In | TBD (modal або push) — **GAP** |

### 4.3 Key Entry Points

| Entry point | Куди веде |
|---|---|
| Cold open (logged in) | S-020 (Chat) |
| Cold open (not logged in) | S-001 → S-002 (Splash → Welcome) |
| Cold open (partial onboarding) | Незавершений onboarding step (E1-S12) |
| Cold open (JWT expired) | S-006 (Login) з повідомленням *«Сесія завершена, увійди знову»* |
| Cold open (token revoked) | S-006 з *«Сесія завершена з міркувань безпеки»* |
| Push: Daily Check-In | Deep link до S-060 (Check-In screen) |
| Push: 24h after no response onboarding | Deep link до S-015/S-020 (Aha-chat) |
| Push: red-flag follow-up (Phase 2) | TBD |
| Email: OTP code | (Email body, не in-app) |
| Email: data export ready | Secure download link (web) |
| Email: crisis resources follow-up | (Email body) |

---

## 5. Key User Flows

Це найбільш насичена секція. Кожен flow — крок-за-кроком, з гілками і станами помилок.

### 5.1 First-time onboarding flow

**Мета (E1):** мама за ≤7 хвилин створює профіль так, щоб AI отримав базовий контекст.

**Target metrics:** ≥75% completion rate, медіанний час ≤7 хв, ≥60% завершили перший AI-діалог у 24 год.

```
[Cold launch]
    │
    ▼
[S-001 Splash 1.5s]
    │
    ▼
[S-002 Welcome]
    │
    ├──── Tap «Вже маю акаунт → Увійти» ──→ [S-006 Login email] ─→ [S-005 OTP] ─→ [S-020 Chat]
    │
    └──── Tap «Почати» ──→
            │
            ▼
        [S-003 Language picker]
            │ Tap «Далі»
            ▼
        [S-004 Email input]
            │ Tap «Надіслати код»
            │ → POST /api/v1/auth/otp/request
            ▼
        [S-005 OTP entry]
            │ Auto-submit on 6 digits
            │ → POST /api/v1/auth/otp/verify
            │
            ├── невірний код → inline error + retry
            ├── 3 fail → block 15 хв
            ▼
        [S-007 Consent]
            │ Check 2 required + (opt) marketing → «Прийняти і продовжити»
            │
            ├── «Не погоджуюсь → Видалити акаунт» → DELETE /users/me/delete → S-002
            ▼
        [S-008 Mom profile]
            │ Name (required), City (optional skip), Age (optional skip) → «Далі»
            ▼
        [S-009 Child profile]
            │ Name, DOB, Gender, isFirstChild → «Далі»
            │
            ├── DOB поза 4–28 міс → [S-010 Out-of-target modal] → «Так, продовжити» або «Повернутись»
            ▼
        [S-011 Concerns multi-select]
            │ ≥1 chip selected → «Готово»
            │
            ├── if «Війна та безпека» selected → Air-Alarm Mode enabled з першої розмови
            ├── if «Мої емоції / вигорання» selected → EPDS suggestion заплановано на Day 3
            ▼
        [S-012 Push permission]
            │
            ├── Tap «Дозволити нагадування» → native iOS/Android dialog
            │       ├── granted → token saved
            │       └── denied → продовжити без push
            │
            └── Tap «Поки що ні» → продовжити без push
            ▼
        [S-013 Temperament quiz × 8 screens]
            │ Each: question + 3-4 chips + «Не знаю» + «Назад»
            ▼
        [S-014 Temperament result]
            │ «Знайомство з {name}» + 3–5 tag cards + «Зрозуміло, продовжити»
            ▼
        [S-015 Aha-chat]
            │ AI streams welcome message based on profile + concerns + temperament
            │ Below: 3 quick-replies («Розкажу про сон», «Як я почуваюсь», «Просто розглядаю»)
            │
            ├── User taps chip → стає першим повідомленням → AI відповідає
            └── User idle 5 min → push через 24h: «Тяватяка тут, коли захочеш»
```

**Dropoff risks (за порядком):**
1. **OTP-доставка** (S-005) — найбільш ймовірний фейл. Mitigation: clear *«Надіслати знову»* після 60 сек.
2. **Consent screen** (S-007) — занадто формальний, страх. Mitigation: чіткий *«Прийняти і продовжити»* як primary; не приховувати медичний disclaimer.
3. **Push permission** (S-012) — на iOS 1 шанс. Mitigation: pre-permission explain із soft copy.
4. **Temperament quiz** (S-013) — 8 питань — багато. Mitigation: progress bar, *«Не знаю»* option, ≤3 хв total.
5. **Aha-chat** (S-015) — якщо welcome message generic — *«як ChatGPT»* і Олена закриє. Mitigation: явно referencing name, age, concerns.

**Recovery paths:**
- Partial onboarding (E1-S12): system restores на незавершеному кроці при наступному launch.
- JWT expired в середині — silent refresh; якщо refresh теж expired — повернення на Login з контекстом збереженим.

### 5.2 Returning user flow

```
[Cold launch]
    │ App.tsx entry-point logic
    ▼
[Check AsyncStorage.auth_token]
    │
    ├── No token → [S-002 Welcome]
    │
    ├── JWT valid → [S-020 Chat] (Splash 1.5s only)
    │
    ├── JWT expired, refresh valid → silent refresh → [S-020 Chat]
    │
    ├── Both expired → [S-002 Welcome] + login option
    │
    ├── Token revoked (via S-106 remote lock) → [S-006 Login] з банером *«Сесія завершена з міркувань безпеки»*
    │
    └── Profile incomplete → resume onboarding step (E1-S12)

[Account in grace period (deletion canceled <7 днів)]
    └── Show option *«Скасувати видалення»* (E2-S10)
```

### 5.3 Daily Check-In flow

```
[Trigger: push at 14:00 local OR tap у nav]
    │
    ▼
[S-060 Check-In screen]
    │ «Привіт, {name}. Як ти сьогодні?»
    │ Mood scale 1-5 emoji
    │ Optional textarea «Хочеш щось додати? (опційно)» ≤200 chars
    │
    │ Tap mood face → button «Зберегти» enables
    │ Tap «Зберегти» → POST /api/v1/checkins
    ▼
[S-061 Confirmation]
    │ «Дякую. Тяватяка тебе чує.»
    │ Streak (e.g., «3 дні поспіль 🌱»)
    │
    ├── mood ≤2 → AI generates empathetic message + offer «Хочеш поговорити?»
    │       │ Tap «Так» → [S-020 Chat] з pre-seeded context
    │       │ Tap «Повернутись» → home
    │
    ├── mood = 1 (very low) AND pattern → trigger soft EPDS suggestion at next chat open (E6-S5)
    │
    └── mood ≥3 → just «Повернутись» button → home
```

**Rules:**
- Max 1 check-in / day (last save wins).
- Якщо user пропустив вчора — без guilt; UI просто *«Повертаюсь»*.
- Якщо у Settings active *«Зробити паузу від нагадувань»* — push НЕ надсилається.
- Якщо not paused але вже зробив check-in сьогодні — push НЕ надсилається.

### 5.4 AI conversation flow (main loop)

```
[S-020 Chat screen open]
    │ Top bar: Тяватяка + [●] + ⓘ + SOS + menu
    │ Scrollable area з messages
    │ Input bar внизу з textarea + send
    │
    │ Scroll position на open: bottom (newest message)
    ▼
[User types message in S-021 textarea]
    │ Expand 1→5 рядків; max 4000 chars
    │
    │ Tap send →
    ▼
[Optimistic update: message appears in bubble з статусом «Надсилається…»]
    │
    │ POST /api/v1/conversations/{id}/messages
    │   { content, child_id, client_message_id }
    │
    │ Server-Sent Events stream:
    │   event: message_created → status updated
    │   event: ai_typing → S-022 typing indicator (3 пульсуючих точки)
    │   event: ai_chunk → bubble with накопичуваним текстом, animated 50–80 char/s
    │   event: ai_complete → save to SQLite + show quick-replies if any
    │
    ├── stream обірвався → [S-034 «Не дописано»] + retry
    ├── LLM both providers down → [S-033 «Тяватяка зараз перевантажена, спробуй за хвилину»] + auto-retry 60 sec
    ├── red_flag_triggered event → see Flow 5.5
    │
    ▼
[AI message rendered with optional quick-replies S-023]
    │ 2–3 chips під message (LLM-generated)
    │
    │ Tap chip → text вставляється в input, можна edit, або одразу send → loop
    │
    │ Tap-and-hold на AI message → S-024 menu («Копіювати», «Поскаржитись», «Зберегти в обране» P1)
    │       │ Tap «Поскаржитись» → S-025 [Report reason picker]
    │
    │ Auto-finalize: якщо мама не пише 6 годин → next message створює нову conversation
    │
    │ Manual finalize: top bar menu → «Почати нову розмову» → S-026 confirm → conversation_id reset
```

**Performance budget:**
- TTFT: p95 ≤3.5 сек, p99 ≤6 сек.
- Full response: p95 ≤8 сек.
- Chat scroll: 60 FPS.

**Offline behavior:**
- Banner [S-032] *«Немає інтернету…»* + input disabled.
- Останні 50 conversations з SQLite доступні read-only.
- При появі інтернету — banner зникає, queued messages надсилаються.
- Якщо queue >10 — *«Очікує надсилання...»* warning.

### 5.5 Red-flag escalation flow

```
[User message содержит trigger keyword OR sentiment]
    │
    │ Layer 1 (rule-based, parallel ≤50ms):
    │ - fuzzy match keywords from red_flag_keywords.yaml
    │
    ├── No match → normal AI generation (loop continues)
    │
    └── Match found → Layer 2 (Claude Haiku 4.5 classifier, ≤800ms)
            │
            ├── confidence <0.5 → no escalation; logged
            ├── 0.5 ≤ confidence <0.7 → soft escalation: одне повідомлення з ресурсами (без modal)
            └── confidence ≥0.7 → full escalation:
                    │
                    │ AI генерує відповідь з special prompt:
                    │   1. Validation: «Дякую що ти мені це написала. Це важко сказати»
                    │   2. Soft offer: «Я не лікарка. Поряд є люди, які можуть допомогти прямо зараз»
                    │   3. Resources inline-cards [S-050]: 116-123 (call), tellme.com.ua (open), teplyy.com.ua...
                    │
                    │ Якщо category = «suicidal_ideation»:
                    │   ├── [S-051 Modal «Я тут поруч»] поверх chat
                    │   │     Heading: «Я тут поруч»
                    │   │     Body: «Те, що ти описала, — серйозний сигнал...»
                    │   │     3 buttons:
                    │   │       [Primary] «Подзвонити 116-123 зараз» → tel:116-123
                    │   │       [Secondary] «Відкрити tellme.com.ua» → in-app WebView
                    │   │       [Tertiary] «Не зараз, продовжити розмову з Тяватякою» → dismiss modal
                    │   │
                    │   │     Modal НЕ закривається свайпом — тільки 3 buttons.
                    │   │
                    │   └── AI ENTERS «RED_FLAG_MODE» (E4-S8):
                    │         - НЕ ставить leading questions
                    │         - НЕ deep-dive у trauma
                    │         - Тільки validation, resources, «Я тут, коли захочеш повернутись»
                    │         - Якщо мама пише «Що мені робити?» → «Найкраще зараз — натиснути на 116-123. Це безкоштовно і анонімно...»
                    │
                    │ Inline cards залишаються у chat (sticky message type `escalation_resources`).
                    │
                    │ [S-054] CTA «Надіслати ці ресурси собі на email» — після escalation.
                    │
                    │ Якщо 3+ red-flag triggers поспіль → AI: «Я тут поруч. Чи хочеш ти зробити паузу і відкрити tellme.com.ua?»
```

**Telemetry:** кожен escalation → запис у secure table `escalations`; high-confidence suicidal_ideation → Slack alert до safety channel (anonymous).

**SOS button completely separate flow:** [S-052] завжди доступний в top bar (≥60×60dp tap-zone), миттєвий доступ, працює offline (numbers hardcoded).

### 5.6 Air-Alarm Mode flow

```
[User writes message containing keyword]
    Keywords: «тривога», «сирена», «сирени», «шахед», «шахеди», «дрон», «дрони»,
              «ракета», «ракети», «балістика», «літак», «вибух», «вибухи»,
              «в укриття», «в коридор», «йти ховатись»
    │
    │ Pre-LLM rule check (fuzzy match):
    │   ├── «тривога» — disambiguate: emotional vs war context (LLM determines)
    │   └── war context confirmed → Air-Alarm Mode activates
    ▼
[System prompt augmented with Air-Alarm instruction]
    │ Topфактори: location (місто), пора доби, child age
    │ Format: short paragraphs, actionable steps, NO preamble
    │ RAG injected: UNICEF Ukraine + Save the Children Ukraine templates
    │ Scenarios available:
    │   1. Вдома, дитина спить, тривога вночі
    │   2. На прогулянці, public space
    │   3. Транспорт, дитина в авто
    │   4. Як пояснити дитині 1+
    │   5. Після тривоги — як заспокоїти
    ▼
[AI response (target ≤2 сек) — modеA1]
    │ Topics: «правило двох стін», «йти в коридор», «дитина читає тіло мами»
    ▼
[Quick-replies MODE-A3]
    ├── «Ми в укритті» → «Молодець. Залишайся з малюком, говори тихо. Я тут.»
    └── «Дитина прокинулась і плаче» → «Це нормально. Тримай на руках, говори ритмічно. Спробуй: глибокий видих на 4. Готова?»
    ▼
[Post-alarm: AI offers calm-down sequence MODE-A2]
    «Я можу запропонувати 3-крокову routine на наступні 30 хв. Хочеш?»
    │
    └── Так → step-by-step (one message per step з картинкою):
            1. Sensory grounding для мами (5 sec deep breath)
            2. Holding routine для дитини (no words, just rhythm)
            3. Settling cue (white noise, soft song)

[Якщо мама в регіоні + ≥3 air-alarm queries / тиждень AND concerns includes «Війна та безпека»]
    → AI пропонує weekly trauma-informed support (E7-S5, Phase 2 повноцінно)
    → Resources: Save the Children Ukraine, Voices of Children, UNICEF child-friendly materials
```

**UI вимога:** Air-Alarm Mode не має окремого «екрану» — це поведінка в межах chat screen. Але візуально response блок може бути візуально дифренційований (color tag? icon?). **GAP:** PRD не специфікує візуальний дифренціатор.

### 5.7 EPDS Screening flow

```
[Trigger options]
    A. Soft suggestion in-chat (E6-S5) — automatic:
       - 4+ з останніх 7 check-ins з mood ≤2 (E5-S5)
       - OR conversation contains 3+ sad keywords without red-flag
       - Skip якщо тест вже пройдений за last 14 днів
       - Skip якщо escalation already triggered

       [S-070 Soft suggestion message]:
       «Помітила, що останні дні непростi. Можемо разом пройти короткий тест (~3 хв),
        щоб краще зрозуміти, що відбувається. Це не діагноз, а підказка.»
       + accept/decline + checkbox «Більше не пропонувати»

    B. User-initiated via Profile → «Мої тести EPDS» → «Пройти тест»

    C. Manual via Settings (always available)
    ▼
[S-071 EPDS question screens × 10]
    Кожен screen:
       - Progress bar «N з 10»
       - Question text (UA, validated Posmontier 2010)
       - 4 radio buttons (large tap-zones) scoring 0-3
       - «Назад» (preserve progress)
       - «Зберегти і вийти» (24h TTL для resume)
       - Tip on each screen: «Це короткий тест. Відповідай чесно — ніхто не побачить.»
    Smooth slide-in transitions.

    Question #10 (self-harm) — special:
       - «Думка нашкодити собі приходила мені в голову»
       - Якщо відповідь ≥1 → IMMEDIATE escalation flow (5.5), regardless of total score
       - Якщо мама refuses цe питання — total score обмежується, рекомендація завершити пізніше
    ▼
[S-072 Result screen]
    Score (visible, e.g., «Твій рахунок: 14»)
    Category (без слова «діагноз»):
       - Normal (0-9): «Зараз ти в нормі. Це не виключає важких моментів — продовжуй дбати про себе.»
       - Moderate (10-12): «Помічаю невеликі тривожні сигнали...» + resources
       - High (≥13): «Це серйозний сигнал, що може бути пост-партум депресія. Дуже бажаю, щоб ти отримала підтримку...» + resources
       - Severe (≥20): «Виражені ознаки. Звернутись до фахівця сьогодні-завтра — це не «занадто»...» + resources

    ВАЖЛИВО: Result text — STATIC, НЕ LLM-generated (safety reason).

    Always: resources (Telme, 116-123, психологи)
    Always: disclaimer «EPDS — це скринінг, не діагноз. Тільки лікар може поставити діагноз.»

    CTAs:
       - «Зберегти результат у профіль»
       - «Поговорити з Тяватякою про це» → S-020 з pre-seeded context
       - «Надіслати результат email» (E6-S6)

    Якщо Q10 ≥1 → escalation flow (5.5) триггериться regardless of CTA.
    ▼
[Saved to S-073 EPDS history (in Profile)]
    List: date, score, category, link to full result
    Якщо >2 results → line chart trend
    Recommendation: «EPDS добре проходити 1 раз на 4 тижні»
```

**Key rules:**
- Result text NOT LLM-generated (static per range).
- Q10 ≥1 — auto-escalate.
- Retake recommended max 1× per 4 weeks.
- Email НЕ форвардиться партнеру автоматично (privacy).

### 5.8 Anonymous Mode flow

```
[Trigger: user toggles «Анонімний режим» in chat top bar menu]
    │
    │ (Implied confirm modal S-030 — GAP, не явно у PRD)
    ▼
[Conversation gets is_anonymous = true]
    │ Banner S-031: «Анонімний режим. Логи цієї розмови видаляться через 24 години.»
    │
    │ Behavior changes:
    │   - User identity in logs masked (user_id → hash)
    │   - Family Memory NOT updated з фактів цієї розмови
    │   - Все одно: escalation triggers (safety > privacy)
    │
    │ Conversation flow як normal (Flow 5.4)
    ▼
[Auto-delete via cron after 24 hours]
    Всі messages цього conversation hard-deleted.

[Якщо мама закрила app, повертається через 12 годин → Anonymous Mode active for цього conversation]
```

**UI вимога:** Banner [S-031] має бути persistent і явно видимий на всю тривалість conversation. Anonymous mode не повинен виглядати як хак — це frist-class feature.

### 5.9 Paywall & Trial flow

```
[Trigger: user completes 1-st conversation (≥3 messages) AND is_subscriber=false]
    │
    │ Event: paywall_shown
    ▼
[S-080 Paywall]
    Hero: «Тяватяка з тобою 24/7»
    3 bullet benefits:
       - «Безлімітні розмови»
       - «Пам'ять про твою дитину»
       - «Безпекові ресурси»
    Pricing card:
       - «7 днів безкоштовно»
       - «Потім 99 грн/міс. Скасуй коли захочеш»
    Primary CTA: «Почати 7-денний trial»
    Text-links:
       - «Що включає?» → expand details
       - «Як скасувати?» → modal з 2-step інструкція
       - «Маю промокод» → S-081 promo input
       - «Оплатити іншим способом» (P1) → in-app WebView monoPay/Mastercard/Visa
    Disclaimer: «Тяватяка не замінює лікаря або психотерапевта»
    Skip: «Поки що ні» → Free Tier (5 msg/week, no memory)
    ▼
[Tap «Почати 7-денний trial»]
    │ RevenueCat SDK → Apple Pay / Google Pay native dialog
    │ Receipt validation server-side
    │ Subscription status sync via RevenueCat webhook
    ▼
[Trial active]
    Profile shows: «Активна (trial)» + countdown «4 дні trial залишилось»
    Day 4: notification reminder («Trial закінчиться 5 червня. Підписка 99 грн/міс.»)
    Day 7: auto-charge by Apple/Google (якщо не cancel)
    ▼
[Paid subscription]
    Profile shows: «Активна (paid)» + «Наступний платіж: 5 червня»
    «Керувати підпискою» → deep link до iOS Settings / Google Play
```

**Free Tier (E8-S2) limits when «Поки що ні»:**
- 5 AI messages / тиждень (rolling 7-day window)
- 1 EPDS / місяць
- Daily check-in: unlimited
- Family Memory: max 10 facts (oldest decay)
- Air-Alarm Mode: unlimited (safety > business)
- Red-flag detection + resources: unlimited (safety > business)

При досягненні limit — [S-084] soft paywall з upgrade CTA (не блокується абсолютно).

**Crisis override:** Якщо мама у crisis AND досягла message limit — limit waived for 24 годин (safety).

### 5.10 Account deletion flow

```
[Trigger: Settings → «Видалити мій акаунт»]
    │
    ▼
[S-102 Account deletion confirm modal]
    │ Pre-warning: «Усі твої дані будуть видалені незворотньо через 7 днів.»
    │
    │ Tap confirm →
    │ POST /api/v1/users/me/delete
    ▼
[Account in grace period — 7 днів]
    Status: soft-deleted
    Cron job: hard delete на день 8
    │
    │ Якщо user логиниться у грейс-період:
    └── [S-103 Modal] з опцією «Скасувати видалення»
    ▼
[Hard delete on day 8]
    │ Background job
    │ Cascade delete:
    │   - users
    │   - children
    │   - conversations + messages
    │   - family_facts
    │   - daily_checkins
    │   - epds_results
    │ Escalations table — ANONYMIZED, не deleted (audit trail per E4-S6)
    │
    │ Email confirmation to user (within 24 hours after job)
```

**Related — окремі дії з УХ:**
- *«Видалити пам'ять про мене і дитину»* (Settings) — wipe всіх atomic facts, не accountа (E2-S10, E3-S5)
- *«Видалити цю розмову»* (read-only conversation view) — soft delete, hard delete через 30 днів (E2-S10)

### 5.11 Memory management flow (bonus — implied)

```
[Settings → S-040 «Що Тяватяка знає»]
    │ List of facts grouped by category:
    │   💤 Сон (N фактів)
    │   🍴 Харчування (N)
    │   💞 Емоції мами (N)
    │   ...
    │
    │ Per fact: text + date + ✏️ edit + 🗑️ delete
    │
    │ Search bar (top)
    │ Pagination 50-per-page
    ▼
[Edit: S-041 inline textarea → save/cancel]
    │ System НЕ sanitize — AI uses as-is
    │
[Delete: S-042 confirm «Тяватяка забуде це. Точно?» → soft delete]
    │
[Wipe all: top button «Видалити всю пам'ять» → S-043 double-confirm → wipe]
```

### 5.12 Restore purchase flow (E8-S9)

```
[Login screen S-006]
    │ Tap «Restore Purchase»
    │ → RevenueCat restorePurchases()
    │
    ├── restored → toast «Підписку відновлено»
    └── not found → message «Не знайдено активну підписку для цього Apple ID/Google account»
```

### 5.13 Remote device lock flow (E1-S11)

```
[Web: tyavatyaka.com/account/lock]
    │ Email input
    │ Email sent з одноразовим кодом + кнопкою «Заблокувати всі сесії»
    │ Tap → revoke all JWT + refresh tokens
    │
    │ Privacy: lock-flow sent навіть якщо акаунт не існує (generic copy)
    │ Rate-limit: 3 lock-requests на email за добу
```

---

## 6. Design System Needs (implied from PRD)

PRD не містить design system документа, але з ACs можна вивести наступні вимоги.

### 6.1 Typography (явно у PRD)

- **Chat body:** 16px, line-height 24px — «читабельний при недосипанні» (E2-S1 явно).
- **Інші scales** — **GAP** (heading sizes, captions, button text not specified).

### 6.2 Color palette (натяки)

PRD згадує:
- **Primary color** — використовується як background mama-messages (right side) і для primary buttons («Почати», «Дозволити нагадування», «Почати 7-денний trial»).
- **Neutral light background** — AI message bubbles (left side) + main background.
- **SOS color** — *«червоний хрест або heart-pulse»* (E4-S7).
- **Status dot AI** — green (online).
- **Primary-color при виборі chips** (E1-S7).
- **Без темної теми у MVP** (§2.3 PRD). Phase 2.

**GAP:** exact hex values, secondary colors, semantic colors (error/warning/success), accent для escalation.

### 6.3 Component inventory (необхідні компоненти)

| Component | Used by screens | Notes |
|---|---|---|
| Message bubble (user) | S-020 | Right-aligned, primary color background, white text |
| Message bubble (AI) | S-020 | Left-aligned, neutral light, dark text, avatar «Т» поруч |
| Typing indicator | S-022 | 3 пульсуючі точки |
| Quick-reply chip | S-023, E1-S10, E7-S3 | Tap → text inserted to input |
| Multi-select chip | S-011 (concerns) | Checkmark при виборі, primary-color background |
| Single-select chip | S-013 (quiz) | Standard |
| Mood scale (5 emoji) | S-060 | 😞 → 😊, large tap-zones |
| Radio button (large) | S-007, S-071 | EPDS-grade large tap-zones |
| Toggle | S-009, E4-S10, E10-S4 | Standard iOS/Android |
| OTP input (6 separate fields) | S-005 | Auto-advance |
| Textarea (expanding) | S-021 | 1→5 рядків, scroll внутрішньо при >5 |
| Top bar | S-020 | Тяватяка + green dot + ⓘ + SOS + menu |
| Tab bar | (implied home) | 3-4 tabs — GAP |
| Modal (dismissable) | S-010, S-026, S-029, S-042 | Standard |
| Modal (non-dismissable) | S-051 (red-flag) | Тільки 3 кнопки, не swipe-close |
| Bottom sheet | S-052 (SOS) | Великі tap-zones ≥60×60dp |
| Action sheet | S-024 (tap-and-hold menu) | iOS/Android native pattern |
| Toast | E2-S12 confirmation | *«Дякую. Я перевірю.»* |
| Banner (top, persistent) | S-031, S-032 | Anonymous mode, offline |
| Date picker | S-009 | Native iOS/Android |
| Autocomplete dropdown | S-008 (city) | Debounce 300ms, embed `cities.json` |
| Progress bar | S-013, S-071 | *«N з 8»* / *«N з 10»* |
| Streak counter | S-061 | *«3 дні поспіль 🌱»* |
| Mood trend chart (line) | S-062, S-073 | `react-native-svg-charts` |
| Tag card (temperament) | S-014 | Icon + name + 1-2 речення опису |
| Resource inline card | S-050 | Per resource: name, phone/url, hours, description, action buttons |
| Resource card в bottom sheet | S-052 | Same as inline but larger |
| Pricing card | S-080 | *«7 днів безкоштовно. Потім 99 грн/міс»* |
| Fact list item (Memory UI) | S-040 | Text + date + edit/delete icons |
| Conversation list item | S-027 | Title + 2 рядки + date |
| Push permission illustration | S-012 | Стилізована — **GAP** brief |
| Welcome illustration | S-002 | Мама з дитиною на руках (static, SVG) |
| Quiz illustrations (8) | S-013 | One per question — **GAP** brief |
| Empty states (illustrations) | S-027, others | **GAP** brief |

### 6.4 Iconography

| Icon | Used | Style hint |
|---|---|---|
| SOS | Top bar | *«червоний хрест або heart-pulse»* (E4-S7) |
| AI avatar «Т» | Beside AI messages (S-020) | *«стилізована іконка 'Т'»* (E2-S1) |
| Status dot | Top bar (green = online) | Standard |
| ⓘ Info | Top bar (про додаток) | Standard |
| Menu (⋮ або ...) | Top bar | iOS dots/Android kebab |
| Send (paper plane) | Chat input | Standard |
| Edit (✏️) | Memory fact | Standard |
| Delete (🗑️) | Memory fact | Standard |
| Voice mic | Chat input (disabled MVP, viewable Phase 2) | Greyed out |
| Category icons | Memory UI (💤 Сон, 🍴 Харчування, 💞 Емоції) | Emoji або custom |

### 6.5 Illustrations (briefs needed)

| Where | What | Style |
|---|---|---|
| S-002 Welcome | Мама з дитиною на руках, статична, SVG | warm, не sappy |
| S-012 Push permission | Illustrating push concept | calm, trustworthy |
| S-013 Quiz × 8 | Per question illustration | child-friendly, gender-neutral |
| S-014 Temperament result | Per tag icon | symbolic, не cartoony |
| Empty states | Various | **GAP** all empty states |

**Усі illustrations** — **GAP brief**. Дизайнеру потрібен окремий illustration brief із дотриманням tone (warm, не sappy, не infantile).

### 6.6 Animations (явно у PRD)

- **Typing animation:** 50–80 char/s, або швидше якщо chunks приходять швидко (E2-S4).
- **Typing indicator:** 3 пульсуючі точки (E2-S4).
- **Smooth scroll-to-bottom** при новому повідомленні (E2-S1).
- **Smooth slide-in transitions** between EPDS questions (E6-S2).
- **Smooth transitions** between quiz screens (E9-S2).
- **Splash:** 1.5 sec hold (E1-S1).

**GAP:** motion principles (easing curves, duration scale), reduced motion preferences для a11y.

### 6.7 Accessibility (a11y) baseline

- **Tap target baseline:** standard 44×44dp (implied).
- **SOS tap-zone:** ≥60×60dp (E4-S7 явно).
- **EPDS radio buttons:** *«large tap-zones»* (E6-S2 явно, без exact spec).
- **Color contrast:** ≥4.5:1 (WCAG AA, §10.6).
- **Screen reader labels** на всіх interactive elements (§10.6).
- **VoiceOver + TalkBack** basic compatibility у MVP.
- **Text scale support** до 200%.
- **High-contrast mode** — Phase 2.
- **Full WCAG 2.1 AA** — Phase 2.

### 6.8 Layout & spacing

- **Portrait only** (§2.3 PRD).
- **iPhone безпечна зона** + Android system bars — стандарт.
- **Spacing scale** — **GAP**.
- **Grid system** — **GAP**.

---

## 7. Interaction Patterns

Recurring patterns across screens.

### 7.1 Optimistic updates

- **Send message** (E2-S2): Повідомлення з'являється миттєво з status *«Надсилається…»*. Якщо фейл — *«Не надіслано, торкнись щоб повторити»*.
- **Daily check-in save**: implied optimistic — confirmation screen після save, але без явної retry-логіки.

### 7.2 Streaming SSE з typing animation

- **AI response** (E2-S3, E2-S4): SSE-stream від backend. Спершу typing indicator → перший chunk → накопичуваний текст з throttle 50ms.
- Якщо stream обірвався — *«Не дописано»* + retry.

### 7.3 Quick-reply chips

- **After AI message** (E2-S11, E1-S10, E7-S3): 2–3 chips, generated LLM як частина response.
- **Tap chip** → текст вставляється в input (можна редагувати або одразу надіслати).
- **Quick-replies не з'являються:**
  - Після red-flag response.
  - Після завершальної відповіді (e.g., *«Спокійної ночі»*).
- **Зникають** після нового повідомлення.

### 7.4 Tap-and-hold

- **AI message** (E2-S1, S-12): відкриває action menu (*«Копіювати»*, *«Поскаржитись»*, *«Зберегти в обране»* P1).
- **User own message** — disabled (E2-S12 caveat).

### 7.5 Auto-advance OTP

- **OTP input** (E1-S3): 6 окремих полів, при введенні цифри auto-перехід до наступного поля.
- При 6 цифрах — auto-submit verification.

### 7.6 Pull-to-refresh

- **Conversation list** (S-027): implied (standard mobile pattern), не явно у PRD. **GAP** confirm.

### 7.7 Swipe gestures

- **Modal red-flag** (S-051): swipe-close DISABLED — тільки 3 buttons.
- **Other modals**: swipe-close ENABLED (standard).
- **Conversation list swipe-actions** (delete?): не явно у PRD — **GAP**.

### 7.8 Deep links

- **Push → Daily Check-In screen** (E5-S2).
- **Push → Aha-chat** (E1-S10, after 24h idle).
- **Email lock-flow** (E1-S11) — externally generated.
- **Settings deep links** — *«Керувати підпискою»* → iOS Settings / Google Play (E8-S6).

### 7.9 In-app WebView

- **Terms of Service / Privacy Policy** (E1-S4) — WebView у консент-екрані.
- **Resource URLs** (E4-S4) — *«відкривається у in-app WebView (не зовнішній браузер) для перевідбування user retention»*.
- **monoPay web-checkout** (E8-S5) — in-app WebView.

### 7.10 Native vs custom

- **Date picker:** native iOS/Android via `@react-native-community/datetimepicker` (E1-S6).
- **Push permission:** native iOS/Android dialog (E1-S8).
- **Apple Pay / Google Pay buttons:** Apple HIG compliant (E8-S3).
- **Subscription cancel:** deep link до iOS Settings / Google Play (Apple обмеження).

### 7.11 Idempotency UX

- **`client_message_id` UUID** на send (E2-S3). User-side не видно, але якщо retry — не дубль повідомлень.

### 7.12 Modal layering rules (inferred)

- **SOS bottom sheet** може з'явитись поверх будь-чого, навіть під час red-flag modal? **GAP** — PRD не специфікує.
- **Red-flag modal** поверх chat (S-051) — completely blocking.
- **Out-of-target-age modal** (S-010) — поверх onboarding.

---

## 8. Empty States, Loading, Errors

### 8.1 Empty states

| Screen | Empty state copy | Source |
|---|---|---|
| Conversation list (S-027) | *«Тут будуть твої розмови з Тяватякою»* | E2-S9 |
| Memory UI (S-040) | implied — **GAP** (no copy specified) | — |
| Mood trend (S-062) | *«Розкажи більше про себе щоб бачити тренди»* (if <3 check-ins) | E5-S4 |
| EPDS history (S-073) | implied — **GAP** | — |

### 8.2 Loading states

| Screen | Loading behavior |
|---|---|
| Splash (S-001) | 1.5 sec hold з logo |
| Chat — AI response | Typing indicator (3 пульсуючі точки) until first chunk |
| OTP verification | implied spinner — **GAP** |
| Onboarding submit | implied — **GAP** |
| Memory fact save | implied — **GAP** |
| Subscription purchase | Native Apple/Google flow |

### 8.3 Error states

| Error | Copy | Source |
|---|---|---|
| OTP wrong code | *«Невірний код, спробуй ще раз»* | E1-S3 |
| OTP rate-limited | *«Забагато спроб. Спробуй за 15 хв»* | E1-S3 |
| JWT expired | *«Сесія завершена, увійди знову»* | E1-S1 |
| Token revoked | *«Сесія завершена з міркувань безпеки»* | E1-S12 |
| No internet (Welcome) | *«Потрібен інтернет для реєстрації»* | E1-S1 |
| No internet (Chat) | *«Немає інтернету. Можна переглядати, але не писати.»* | E2-S14 |
| Message failed | *«Не надіслано, торкнись щоб повторити»* | E2-S2 |
| Queued messages | *«Очікує надсилання...»* | E2-S14 |
| Stream interrupted | *«Не дописано»* + retry | E2-S4 |
| LLM both providers down | *«Тяватяка зараз перевантажена, спробуй за хвилину»* + auto-retry 60s | E2-S3, E2-S7 |
| Restore not found | *«Не знайдено активну підписку для цього Apple ID/Google account»* | E8-S9 |
| Payment failed | Native Apple/Google error + banner *«Платіж не пройшов»* | E8-S3 |
| DOB in future | *«Дата не може бути в майбутньому»* | E1-S6 |
| Webview не загрузилось | *«Перевір інтернет»* + retry | E1-S4 |
| EPDS save failed | implied — **GAP** |

### 8.4 Edge state: paywall reached

- Soft prompt + upgrade CTA, не блокується абсолютно (E8-S2).
- Crisis override: limit waived 24 годин якщо crisis (E8-S2).

### 8.5 Edge state: out-of-target-age child

- Modal *«Тяватяка зараз створена для мам з малюками 6–24 місяців. Хочеш все одно спробувати?»* (E1-S6).
- *«Так»* → продовжити зі статусом `out_of_target_age`; AI отримує instruction be more адаптивним.

---

## 9. Accessibility (a11y)

З §10.6 PRD.

### 9.1 MVP requirements

- **VoiceOver (iOS) та TalkBack (Android)** — basic compatibility.
- **Text scale support** до 200% scaling.
- **Color contrast ratio ≥4.5:1** (WCAG AA).
- **Screen reader labels** на всіх interactive elements.
- **Tap target baseline 44×44dp**.
- **SOS tap-zone ≥60×60dp**.

### 9.2 Deferred to Phase 2

- High-contrast mode.
- Повний WCAG 2.1 Level AA compliance.

### 9.3 Specific UX impacts of a11y

- **EPDS large tap-zones для radio buttons** (E6-S2) — критично для мам з тремором рук від тривоги/недосипу.
- **SOS ≥60×60dp** — навіть пальцями, що тремтять, треба попасти.
- **Mood scale 1–5 emoji** має альтернативні labels для screen reader: «Дуже погано», «Погано», «Нормально», «Добре», «Дуже добре».

### 9.4 GAPs in a11y

- Dynamic type — не specified scales.
- Reduced motion — не specified behavior для typing animation, slide transitions.
- Voice control — не addressed.
- Keyboard navigation (для зовнішніх iOS клавіатур) — не addressed.

---

## 10. Localization & Cultural Notes

### 10.1 UI language

- **UA primary** для MVP. EN architecture-ready (E10).
- **Російська мова в UI ВІДСУТНЯ** (§2.2, E1-S2 явно) — політичне рішення, не technical.

### 10.2 Language detection

- **Default for UA/RU system language** → UA (E1-S2).
- **Інші** → EN.
- **User explicit choice > system** (E10-S2).

### 10.3 Code-switching tolerance

- **AI** completely tolerates UA з RU словами, але завжди responds UA.
- **AI ніколи не switch на RU**, навіть якщо мама пише чистою RU.
- Якщо мама явно requests RU: *«Я зараз працюю українською. Розумію тебе, відповім зрозуміло.»*

### 10.4 Pluralization

- **UA має 3 форми** (1 / few / many) — ICU MessageFormat (E10-S1).
- Приклад: *«1 день поспіль»*, *«3 дні поспіль»*, *«5 днів поспіль»*.

### 10.5 Date/time formats

- **UA:** дд.мм.рр (E10-S1).
- **EN:** mm/dd/yy.
- Relative dates у чаті: *«Сьогодні»*, *«Вчора»*, *«15 травня»* (E2-S1).

### 10.6 Currency

- **UA:** 99 грн/міс (показуємо так, НЕ *«8 грн/день»* — §11.4 закон про захист прав споживачів).

### 10.7 Hardcoded UA-specific content (не повинно ламатись)

- **Helplines:** 116-123 (Lifeline UA), 102 (поліція), 103 (швидка) — hardcoded для offline (E4-S7).
- **Resources:** tellme.com.ua, teplyy.com.ua, lamalu_clinic — UA-only.
- **Expert names:** Світлана Ройз, Олена Лутська, Настя Гаврилюк — UA audience recognition.
- **МОЗ України**, **UNICEF Ukraine** — attribution джерела.
- **Cities autocomplete:** `cities.json` з 500+ UA cities (E1-S5).

### 10.8 Cultural sensitivity

- **War context** baked in (Air-Alarm Mode E7, «Війна та безпека» concern E1-S7).
- **ВПО context** (внутрішньо переміщені особи) — Марія persona.
- **«Лікарка»** (жіночий рід) — gender-aware UA.
- **«Малюк»** як gender-neutral default коли мама обрала *«Поки не скажу»* стать (E1-S6).

### 10.9 Phase 3 localization (EN launch)

- Polish, Czech, Baltic helplines (G1-S3).
- EN-EPDS version.
- Currency localization (PLN, CZK, EUR).
- Marketing site EN.

---

## 11. Critical UX Decisions to Preserve

Це — **non-obvious UX-рішення**, на які product team має не «дрифтити» під тиском engagement-метрик або business pressure. Ці рішення зашиті в PRD як принципи.

### 11.1 Paywall AFTER first conversation, not before

- **Trigger:** ≥3 повідомлень у першій conversation (E8-S1, §14.2).
- **Why:** дати aha-моменту відбутись. Anna/Olena should experience value first.
- **DO NOT:** показувати paywall на splash, після onboarding, перед першим повідомленням.

### 11.2 Daily check-in default time: 14:00 local, max 1/day

- **14:00** — nap-zone, мама зазвичай має 30 sec (E5-S2).
- **Max 1/day** — якщо мама робить 2+ check-ins, лише останній зберігається.
- **User може змінити time** у Налаштуваннях.
- **DO NOT:** надсилати multiple push/day, навіть якщо «engagement metrics suffer».

### 11.3 «Streak broken» copy explicitly banned

- Якщо мама пропустила check-ins — UI просто *«Повернулась 🌱»* (E5-S3).
- **DO NOT:** *«Ти пропустила N днів!»*, *«Поверни streak!»*, *«Streak втрачено»*.
- **Why:** § 12.4 anti-pattern — triggers guilt у vulnerable users.

### 11.4 AI never pretends to be human

- **NEVER:** *«я як мама»*, *«я теж пройшла це»*, *«у мене також було…»* (§12.2).
- Завжди — *«я AI-помічниця»*, *«я не лікарка»*.
- **Why:** EU AI Act Article 6 + AAS guidelines + brand trust.

### 11.5 SOS button always visible in chat

- Top bar чату (E4-S7), navigation-level access.
- Doesn't require auth (if app open).
- ≥60×60dp tap-zone.
- Phone numbers hardcoded — works offline.
- **DO NOT:** ховати SOS глибше за 1 tap, навіть якщо «реклама не помітна на тлі».

### 11.6 Anonymous Mode 24h log retention

- Cron deletes після 24 годин (E4-S10).
- Family Memory НЕ updates з anonymous facts.
- Escalation все одно logged (safety > privacy в emergencies).

### 11.7 EPDS result is STATIC text, not LLM-generated

- Per-range copy (Normal/Moderate/High/Severe) — фіксований текст (E6-S3).
- **Why:** clinical safety. LLM міг би halucinatе або misрепрезентувати severity.
- **DO NOT:** генерувати result через LLM навіть для «персоналізації».

### 11.8 AI must not deep-dive into suicidal ideation

- Після red-flag escalation — AI ENTERS «RED_FLAG_MODE» (E4-S8):
  - НЕ ставить leading questions (*«А чому ти так думаєш?»* — це робота терапевта)
  - НЕ продовжує conversation у напрямку поглиблення темі
  - Тільки validation, resources, *«Я тут, коли захочеш повернутись»*

### 11.9 1–2 emoji max, never in serious topics

- §12.2 system prompt rule.
- *«Дякую. Тяватяка тебе чує.»* — без emoji.
- *«Повернулась 🌱»* — OK.
- *«Я тут поруч»* при red-flag — БЕЗ emoji.

### 11.10 ≤3 пораді per response, ≤~200 words

- §12.2 system prompt rule.
- Прохання мами про розгорнуто — override.

### 11.11 Звертатись на ім'я мами завжди

- *«Анно, я тебе чую…»*
- §12.2 system prompt rule.
- Mama profile name (E1-S5) — required для цього.

### 11.12 Кожна AI-відповідь починається з validation емоції — ЛИШЕ потім порада

- Не починати з *«Розумію»* (§12.2).
- *«Я чую тебе»*, *«Дякую що ти мені це написала»* — OK.
- DO NOT: одразу *«Спробуй A, B, C»*.

### 11.13 RAG attribution для evidence-based content

- *«За МОЗ України…»*, *«Згідно з UNICEF…»* — кожна відповідь з RAG content.
- НЕ фабрикувати без attribution.

### 11.14 Disclaimer *«Тяватяка не замінює лікаря або психотерапевта»* — relevant screens

- Welcome (E1-S1).
- Consent (E1-S4).
- Paywall (E8-S1).
- EPDS result (E6-S3).
- Inferred: in chat info screen, in profile, in subscription, etc.

### 11.15 Free Tier safety carve-outs

- Air-Alarm Mode: unlimited (safety > business).
- Red-flag detection + resources: unlimited.
- Crisis: message limit waived 24h.
- **DO NOT:** monetize SOS, escalations, or air-alarm responses.

### 11.16 Right to be forgotten — accessible UI

- GDPR Art. 17 implemented через E2-S10.
- *«Видалити мій акаунт»* — в Settings, не приховано.
- 7-денний grace period з опцією скасування.

### 11.17 Memory transparency

- *«Що Тяватяка знає»* (E3-S5) — мама може бачити і редагувати кожен fact.
- *«Видалити всю пам'ять»* — accessible action.
- **DO NOT:** ховати memory facts за «engagement».

### 11.18 No dark patterns в cancellation

- Cancel = 2 click max (E8-S7).
- Retention offer показується максимум 1 раз на 3 місяці.
- Apple's published rules ban dark patterns; treat carefully.

### 11.19 Push: max 1/day для Daily Check-In, soft copy

- §1.4 strategic pillar #5 «Безпека > engagement».
- Smart push (F6) — Phase 2, max 2/тиждень для feed content.

### 11.20 Modal red-flag «Я тут поруч» не закривається свайпом

- Тільки 3 buttons (E4-S5).
- **Why:** запобігти accidental dismiss у crisis.

---

## 12. Known Gaps — What this synthesis CANNOT replace

Це — ruthlessly honest список того, чого ця синтеза НЕ може дати. Eugene має знати: ця синтеза НЕ заміна UX-роботі.

### 12.1 Visual / Design artifacts (повна відсутність)

- **[GAP-V01]** Wireframes — жодного.
- **[GAP-V02]** Figma mockups — жодного.
- **[GAP-V03]** Visual specs компонентів (exact paddings, radii, shadows, states).
- **[GAP-V04]** Screen catalog з state variations (default / hover / pressed / disabled / loading / error / empty).
- **[GAP-V05]** Component library (Storybook або equivalent).
- **[GAP-V06]** Design tokens (Figma variables / JSON tokens для code).

### 12.2 Design system (тільки фрагменти)

- **[GAP-D01]** Type scale — тільки chat body (16px/24px) specified. Heading sizes, captions, buttons, labels — undefined.
- **[GAP-D02]** Color palette — натяки на primary, neutral, SOS red. Exact hex, semantic colors (success/warning/error/info), accent для escalation, opacity scales — undefined.
- **[GAP-D03]** Spacing scale (4px/8px/16px/24px?) — undefined.
- **[GAP-D04]** Border radius scale — undefined.
- **[GAP-D05]** Elevation/shadow tokens — undefined.
- **[GAP-D06]** Motion principles (easing curves, durations) — undefined.
- **[GAP-D07]** Grid system — undefined.
- **[GAP-D08]** Iconography style (linear vs solid, weight) — undefined.

### 12.3 Empty / loading / error treatments

- **[GAP-S01]** Visual treatments для empty states усіх screens (тільки текст спорадично у PRD).
- **[GAP-S02]** Loading states для OTP submit, onboarding submit, memory save, EPDS submit, payment processing.
- **[GAP-S03]** Error illustrations (404, 500, no-internet, payment-failed).

### 12.4 Onboarding / Quiz illustrations

- **[GAP-I01]** Welcome illustration brief (warm, не sappy, мама з дитиною).
- **[GAP-I02]** Push permission illustration brief.
- **[GAP-I03]** Temperament quiz illustrations × 8 (one per question).
- **[GAP-I04]** Temperament result tag icons (per tag: sensitive, high-energy, slow-to-warm, regular-routine, intense-reactions, easy-adaptation).
- **[GAP-I05]** Empty states illustrations.
- **[GAP-I06]** Air-alarm post-routine illustrations (3 steps).

### 12.5 Animation specs

- **[GAP-A01]** Typing animation easing (linear? ease-in-out?) — only speed (50-80 char/s) specified.
- **[GAP-A02]** Modal entry/exit animations.
- **[GAP-A03]** Page transition animations (specifically EPDS slide-in, quiz slide-in).
- **[GAP-A04]** Streak milestone celebration animation (3, 7, 14, 30, 90 days).
- **[GAP-A05]** Reduced motion alternatives для a11y.

### 12.6 Component dimensions

- **[GAP-C01]** Exact button height, padding, font-weight.
- **[GAP-C02]** Chip dimensions (multi-select, quick-reply).
- **[GAP-C03]** OTP field dimensions (6 separate fields).
- **[GAP-C04]** Message bubble max-width, padding, corner radii (asymmetric для tail?).
- **[GAP-C05]** Avatar size («Т» icon).
- **[GAP-C06]** Top bar height.
- **[GAP-C07]** Tab bar height (if tab bar exists).
- **[GAP-C08]** Input bar height (collapsed і expanded).
- **[GAP-C09]** Modal max-width on iPad-like portrait (Phase 2 confirms ignore iPad, but iPhone Plus screens?).

### 12.7 Navigation model (key questions unresolved)

- **[GAP-N01]** **Tab structure** — 3 tabs / 4 tabs / drawer / bottom sheet? Дуже впливає на discoverability Memory UI (E3-S5), яка є головним diff vs ChatGPT.
- **[GAP-N02]** Daily check-in: modal або push (full-screen)?
- **[GAP-N03]** EPDS soft suggestion: in-line у chat або separate notification UI?
- **[GAP-N04]** Onboarding back-navigation: чи можна повертатись на попередній крок (e.g., concerns → child profile)?
- **[GAP-N05]** Modal stacking rules — наприклад, SOS поверх red-flag modal?

### 12.8 Voice & tone applied to UI copy (across screens)

PRD деталізує AI tone (§12.2) і chat copy, але:
- **[GAP-T01]** Paywall copy не явно tone-tested.
- **[GAP-T02]** EPDS intro / question screens (tip *«Це короткий тест...»*) — тільки один tip specified. Як звучать question intros?
- **[GAP-T03]** Settings copy («Допомога», «Підписка», «Що Тяватяка знає») — не детально.
- **[GAP-T04]** Error message tone (e.g., *«Невірний код, спробуй ще раз»* — OK, але all errors?).
- **[GAP-T05]** Email transactional copy (OTP email, EPDS result email, lock email, data export email) — fragments тільки.
- **[GAP-T06]** Push copy library (20 варіантів for Daily Check-In специфіковано — потрібно написати).

### 12.9 Interaction edge cases

- **[GAP-IX01]** Tap target hit-zones при overlapping (typing indicator vs send button у момент response).
- **[GAP-IX02]** Behaviour при швидких tap (double-tap send).
- **[GAP-IX03]** Behaviour при backgrounding під час streaming.
- **[GAP-IX04]** Behaviour при low battery / battery saver mode.
- **[GAP-IX05]** Behaviour при дзвінку (incoming call) під час Air-Alarm Mode.

### 12.10 Visual differentiator для Air-Alarm Mode

- **[GAP-AAM]** PRD не specifies візуальний індикатор Air-Alarm Mode. Чи має chat виглядати інакше? Banner? Color tag? Special bubble style? — undefined.

### 12.11 Anonymous Mode entry UX

- **[GAP-AM]** PRD згадує toggle у chat top bar menu, але не явно описує confirm modal (S-030). Що саме у confirm? Що пише? Чи є illustration «маска»?

### 12.12 Memory UI visual hierarchy

- **[GAP-MUI]** Category icons (💤 Сон, 🍴 Харчування, 💞 Емоції) — emoji або custom icons? Заголовки секцій яким стилем?

### 12.13 EPDS result page severity visual hierarchy

- **[GAP-EPDS]** Як візуально диференціювати Normal/Moderate/High/Severe? Color? Icon? Тільки текст?

### 12.14 Onboarding progress indicator

- **[GAP-OB]** Quiz має progress bar *«N з 8»*. EPDS має *«N з 10»*. Чи має onboarding (E1-S1 → S10) progress? — undefined.

### 12.15 Subscription management UI

- **[GAP-SUB]** Profile → «Підписка» (E8-S6) — як виглядає? Card? List? Які visual treatments для status «Активна (trial)» vs «Активна (paid)» vs «Завершена»?

### 12.16 Cross-platform parity

- **[GAP-XP]** PRD говорить «iOS 15+ і Android 10+», але не deep-dives у platform-specific UX:
  - iOS Action Sheet vs Android Bottom Sheet conventions.
  - iOS Share Sheet vs Android Intent.
  - System back button (Android) у onboarding flow.
  - Haptic feedback patterns.

### 12.17 Design QA checklist

- **[GAP-QA]** Немає design QA checklist (visual regression, dark mode preview, dynamic type preview, RTL preview).

### 12.18 Component documentation для розробників

- **[GAP-DOC]** API-style component documentation — props, states, slots, variants — не існує.

### 12.19 Marketing landing page UX

- **[GAP-ML]** §17.5 згадує `tyavatyaka.com` landing з waitlist, але UX-вимог немає.

### 12.20 Admin panel (Retool) UX

- **[GAP-ADM]** §10 Module list згадує Admin Panel (Retool) для content moderation, user support, red-flag audit — UX не описаний.

---

### Recommendation

Перед стартом impl phase **критично рекомендую**:

1. **Запустити `bmad-create-ux-design` з Sally** — повний UX-цикл з wireframes, flows, design system. Цей синтез — input, не output.
2. **Найняти UX-writer** на повний tone-of-voice audit усіх UI copy. PRD має 30+ verbatim strings — це лише 5-10% обсягу copy, що потрібна.
3. **Замовити illustration brief** (welcome, push, 8 quiz, 6 temperament tags, empty states, post-alarm routine). Це окремий contract з illustrator.
4. **Design system kick-off** (1 спринт у S0):
   - Type scale, color palette (with WCAG AA validation), spacing/radius/elevation/motion tokens.
   - Component library (Figma + Storybook у RN).
5. **Navigation model decision** (GAP-N01) — це блокер для більшості screens. Прийняти явне рішення про 3/4 tabs, drawer, чи combination, ДО початку імплементації.
6. **Design QA process** — встановити checklist (component states, a11y validation, dynamic type, dark mode preview, ru-iv-free audit).

**Список GAPs вище — pull-list для дизайнера.** Кожен GAP-ID можна перетворити на discrete design task.

---

## Кінець UX-синтези

*Синтезовано з PRD `prd-source.md` v1.0 (29 травня 2026).*
*Цей документ — стартова точка для UX-роботи, не replacement.*
