# Medical-disclaimer placement audit (E1-S14, closes C13)

Date: 2026-06-13 · Method: multi-agent audit (one independent auditor per screen,
Sonnet) + adversarial verification of each flagged gap · Standard: REG-17 / Apple
Guideline 1.4.1.

## Variants (shipped in `components/Disclaimer.tsx`)

| Variant | Copy | Where |
|---|---|---|
| `compact` | «Тяватяка не замінює лікаря або психотерапевта» | unobtrusive footers |
| `full` | «Тяватяка — інформаційний сервіс. Вона не замінює лікаря або психотерапевта. У надзвичайній ситуації телефонуй 116-123.» | value-prop / AI / health / paywall |
| `warning` | full copy, prominent (SOS-coloured, `alert` role) | red-flag escalation (+ SOS button, E4) |

## Existing screens — audited

| Screen | Surface | Required | Before | After | Status |
|---|---|---|---|---|---|
| Splash | transient (≤1.5s) | none | — | — | ✅ N/A (Welcome covers funnel) |
| **Welcome** | value-prop | full | compact | **full** | ✅ remediated (upgraded) |
| Email | data-entry | none | compact | compact | ✅ retained (see note) |
| Otp | data-entry | none | — | — | ✅ N/A |
| Consent | consent | none | — | — | ✅ covered (explicit medical-consent checkbox) |
| MotherProfile | data-entry | none | — | — | ✅ N/A |
| ChildProfile | data-entry | none | — | — | ✅ N/A |
| Concerns | data-entry | none | — | — | ✅ N/A |
| PushPermission | data-entry | none | — | — | ✅ N/A |
| TemperamentQuiz | data-entry | none | — | — | ✅ N/A |
| TemperamentResult | result (static copy) | none | — | — | ✅ N/A |
| **WelcomeAha** | first AI message | full | none | **full** | ✅ remediated (gap closed) |
| ConsentUpdate | consent | none | — | — | ✅ covered (re-acceptance is the consent gate) |
| Main | placeholder | none (now) | — | — | ⏳ add `compact` footer when chat lands (E2-S1) |

**Remediations applied this story:** Welcome compact → **full**; WelcomeAha → **full** (was missing — the confirmed gap).

**Note on Email:** the auditor flagged its compact disclaimer as redundant (Welcome
covers the funnel) and suggested removal. Retained deliberately — removing existing
legal text is higher-risk than a harmless extra disclosure, and an
`EmailScreen` test already asserts it. Defense-in-depth.

## Future screens — pending (tracked here so coverage isn't forgotten)

| Screen | Required variant | Lands in |
|---|---|---|
| Chat (message list) | `compact` footer | E2-S1 |
| EPDS intro | `full` | E6 |
| EPDS result | `full` | E6 |
| Red-flag escalation modal | `warning` + SOS + resources | E4-S5 |
| Paywall | `full` | E8-S1 |
| Settings → About | `full` | Settings epic |
| Account-deletion confirmation | safety messaging | partial today (Consent/ConsentUpdate decline → confirm dialog); dedicated copy later |
| Push notification copy | none (technical constraint) | flagged with legal — N/A |

## How to keep this green

Each new screen PR adds the right `<Disclaimer variant="…" />` per the table above
and ticks its row here. Re-run the audit (`disclaimer-audit` workflow) before a
store submission. Closes readiness finding **C13**.
