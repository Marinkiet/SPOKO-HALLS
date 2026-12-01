# SPOKO-HALLS: Design

## Palette
| Token | Hex | Use |
| --- | --- | --- |
| void | #101014 | Page and scene background |
| charcoal | #19191F | Inputs, secondary surfaces |
| aubergine | #29213D | Atmosphere, wall tint, glows |
| gold | #B99A65 | Frames, rules, primary actions |
| ivory | #E9E3D8 | Primary text and wordmark |
| grey | #85818B | Labels, secondary text |
| alert | #E07A6A | Form errors only |

## Type
- Display: Cormorant Garamond (`font-display`). Editorial, high contrast. Used for titles, artist names and statements.
- Interface: Inter (`font-sans`, `font-label`). Small caps-style labels use uppercase with wide tracking.

## Wordmark
`src/components/Wordmark.tsx`. Capitals in Cormorant with wide tracking. SPOKO-HALLS is split by a narrow gold dash. Favicon: `public/favicon.svg`, an arched doorway holding an S.

## Motion
Slow and smooth. Exponential camera damping, brief occasional lamp flicker, no jump scares. Respect `prefers-reduced-motion`.

## Accessibility
- Every 3D action has a keyboard or on-screen equivalent. The Gallery Index lists every work as buttons.
- Dialogs close on Escape and focus their close button first.
- Every form field has a visible label and an error message with `role="alert"`.
- Body text meets WCAG AA against void or charcoal.

## Layout
Artwork is the centrepiece. HUD elements are small and sit at the edges. On mobile the artwork page is a bottom sheet.

## Spooks policy
Whispers and jump scares are a feature, with limits: never during artwork pages, forms or dialogs, never with the tab hidden, scares at least 150 seconds apart and single events, none for reduced motion, always switchable off by the Spooks button. The rules live in `src/lib/haunting.ts` and are tested. Do not add flashing faster than 3 times per second.
