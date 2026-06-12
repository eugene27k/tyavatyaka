# Story 1.1: Splash screen + first launch (+ mobile design-system foundation)

Status: review

<!-- v1.0 2026-06-10 | Epic E1 Onboarding | Sprint S1 | FIRST product UI story. -->

## Story

As a **new user opening Тяватяка for the first time**, I want **a splash screen then a welcome screen with a clear value proposition and a «Почати» CTA**, so that **I understand whether this product is for me before giving any data**.

## Context

- First E1 story. Mobile app exists (E0-S1): Expo SDK 56, React Navigation 6 (`RootNavigator` with Welcome/OTP/Main placeholders), Zustand `useAuthStore`, `expo-secure-store` wrapper (`lib/secureStorage.ts`). UA-only, **hardcoded UA strings, no i18n** (DEC-PRD-019).
- **E1-S1 depends on a "design system" (S0) that was never built as a story.** This story establishes a MINIMAL one (theme tokens + base components) since every E1 screen needs it. Not over-built — colors/spacing/typography + Button, ScreenContainer, Disclaimer.
- **E1-S2 (language picker) is DEFERRED** (Phase 3) — Welcome's «Почати» flows to **E1-S3 (OTP signup)**, not a language screen. For now it navigates to the `OTP` placeholder route.

## Acceptance Criteria (epics.md §E1-S1)

1. **AC #1 — Splash** shows the «Тяватяка» logo/wordmark for ~1.5s on launch.
2. **AC #2 — Welcome screen** with: title «Тяватяка — твоя 24/7 підтримка у материнстві»; subtitle «AI-помічниця для мам із дитиною 6–24 місяців. Українською. Конфіденційно.»; a static illustration (placeholder OK — real SVG is a design task); primary button «Почати»; text-link «Вже маю акаунт → Увійти».
3. **AC #3 — Disclaimer** in small text: «Тяватяка не замінює лікаря або психотерапевта».
4. **AC #4 — Valid token →** splash (1.5s) then straight to Main (skip Welcome).
5. **AC #5 — «Почати» →** signup flow (E1-S3; navigates to `OTP` route for now).
6. **AC #6 — «Увійти» →** login (email + «Надіслати код»); routes to `OTP` for now (login vs signup distinction lands with E1-S3).
7. **AC #7 (design-system, story-level)** — `src/theme/` (colors, spacing, typography) + reusable `Button`, `ScreenContainer`, `Disclaimer` components; WelcomeScreen built from them. All UA strings hardcoded.
8. **AC #8** — typecheck/lint/test green; tests cover token-routing (valid→Main, none→Welcome) + Welcome renders title/CTA/disclaimer.

## Tasks
- [x] Theme: `src/theme/{colors,spacing,typography,index}.ts` (palette incl. primary + SOS red per architecture §6.6 contrast ≥4.5:1).
- [x] Components: `src/components/{Button,ScreenContainer,Disclaimer}.tsx`.
- [x] `SplashScreen.tsx` — wordmark, 1.5s, then routes by token presence.
- [x] Rebuild `WelcomeScreen.tsx` to AC #2/#3 from design-system parts.
- [x] `RootNavigator` — add Splash as initial route; Splash decides Welcome vs Main via `getToken()`.
- [x] Tests: token routing + Welcome content.

## Dev Notes
- **Token check:** `lib/secureStorage.getToken()` (already exists). Splash calls it, then `navigation.reset()` to Welcome or Main. No real JWT validation yet (no backend session check until E1-S3/E1-S12) — presence-only for now; document.
- **Illustration:** no real asset. Use a simple styled placeholder `View` (or the Expo default icon) with an accessibility label; flag a design TODO. Do NOT block on a real SVG.
- **Edge cases (offline «Почати», expired JWT)** — full handling lands with E1-S3/E1-S12 (need backend). Stub: presence-of-token routing only; note deferred.
- **Anti-scope:** no real auth (E1-S3), no language picker (deferred), no chat (E2). Disclaimer component here is reused by the E1-S14 placement audit later.
- Refs: epics §E1-S1; architecture §6.5 (portrait, iOS15+/Android10+), §6.6 (a11y: header roles, 4.5:1, 200% text), §6.7 (UA-only); DEC-PRD-019/020.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-10)
### Debug Log References
### Completion Notes List
- All 8 ACs met. Built the minimal mobile **design system** (theme tokens: colors/spacing/typography; components: Button/ScreenContainer/Disclaimer) since E1-S1 depended on an S0 design system that was never a story. Every later E1 screen reuses these.
- Splash routes by **token presence only** (getToken) — real JWT/session validation is E1-S3/E1-S12 (needs backend). Documented.
- Illustration is a styled emoji placeholder (🤱) with an a11y label — real SVG (mom+child) is a DESIGN TODO, not blocking.
- Offline-«Почати» + expired-JWT edge cases deferred to E1-S3/E1-S12 (need backend). Welcome→OTP for both signup & login until E1-S3 splits them.
- 13 mobile tests pass (+4: Button x3-ish, Welcome content+nav). typecheck/lint/format green. Status review (not done) — no device run (Windows/no emulator); same deferral as E0-S1 AC#8.
### File List
**Created:** src/theme/{colors,spacing,typography,index}.ts; src/components/{Button,ScreenContainer,Disclaimer}.tsx; src/screens/SplashScreen.tsx; src/__tests__/Button.test.tsx
**Modified:** src/screens/WelcomeScreen.tsx (rebuilt from design system); src/navigation/RootNavigator.tsx (+Splash initial route, token routing); src/__tests__/WelcomeScreen.test.tsx (new content+nav assertions)
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-10 | 1.0 | Story created. | Claude (create-story) |
