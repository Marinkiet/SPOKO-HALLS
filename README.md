# SPOKO-HALLS

**Where Art Finds Its Dark Side.** Discover. Exhibit. Collect.

SPOKO-HALLS is a digital art gallery and marketplace for independent artists working in dark, gothic, surreal, macabre, alternative and contemporary art. Visitors walk a curved 3D gallery, open an artwork, and send an enquiry. Artists apply to exhibit.

> The bundled collection is a **demonstration**: nine original sample works attributed to fictional artists, generated in code. No third-party artwork is used.

## Status

| Area | State |
| --- | --- |
| Curved 3D gallery, plaques, rooms, ambient sound | Built |
| Artwork pages, gallery index | Built |
| Buyer enquiry form | Built (needs Supabase to store) |
| Artist application form | Built (needs Supabase to store) |
| Database schema with row-level security | Built (`supabase/migrations`) |
| Sign-in, artist dashboard, admin dashboard, uploads | Not built, see `.kiro/specs/kunoxok-gallery/tasks.md` |

## Run

```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm test`, `npm run typecheck`, `npm run format:check`.

## Connect Supabase (optional)

1. Create a Supabase project and run `supabase/migrations/0001_applications_and_enquiries.sql`.
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. To make someone an administrator, set `app_metadata.role = "admin"` on their user from the dashboard or a server-side script. Never use `user_metadata` for roles.

Without these, the app runs and the forms show that submissions are not connected.

## Navigation

Mouse wheel or W/S to walk, A/D to step sideways, move the mouse to look, click an artwork. On touch devices drag to look and walk, or use the on-screen arrows. The Gallery Index lists every work.

## Sound

Ambient wind and rain, door and book sounds, a bell, random creaks and a distant wolf play after you enter (mute with the speaker button). All files are CC0 or public domain. Sources are listed in `public/sounds/CREDITS.md`.

## Spooks

While you walk, the gallery occasionally plays a whisper or breath from the recorded voice clips in `public/sounds/voices/`, and, rarely, a pale face appears for under two seconds with a jump-scare sound. Opening an artwork or pressing Next or Previous plays a random scary sound, sometimes with a voice clip. Footsteps follow your movement. The cursor becomes an eye over artworks and a keyhole over the door. Forms end with a wax-seal stamp. The flashlight button (or F) turns the hallway lights off so only your torch lights the way.

Safeguards: never while an artwork page or form is open, never when the tab is hidden, scares at least 150 seconds apart, no scares for visitors who prefer reduced motion, and a ghost button in the corner turns whispers and scares off (remembered). To test quickly, open the site with `?spooks=fast`.

## Videos

Wall videos are made from the clips in `img/` by `scripts/prepare-videos.sh` (needs ffmpeg). They play silently on a loop only when you are near them, and not at all for visitors who prefer reduced motion.

## Kiro

Specs, steering and hooks live in `.kiro/`.

## Hackathon submission

Kiroween 2026, category: **Costume Contest** (a haunting, polished interface).

Built during the submission period (30 October to 4 December 2026) with Kiro. Pre-existing code: none beyond standard libraries (React, Vite, Three.js, Tailwind, Framer Motion, Supabase client).

### How Kiro was used

- **Specs:** `.kiro/specs/kunoxok-gallery/` holds requirements, design and tasks. Work was driven task by task.
- **Steering:** `.kiro/steering/` holds product, design, architecture and copyright rules, so every change follows the palette, the spooks policy and the content rules.
- **Hooks:** `.kiro/hooks/` runs a typecheck and format check on save, an artwork schema check, and the tests after each task.
- **Property-based testing:** `fast-check` is used in the tests (for example the haunting rules in `src/lib/haunting.ts`).
- **MCP / Powers / custom agents:** list here only what you actually used.

### Current limits

Sign-in, artist dashboard, admin dashboard and uploads are not built. The artwork is a labelled demonstration collection by fictional artists.

## Licence

Code: MIT, see `LICENSE`. Media keeps its own licence: sounds (`public/sounds/CREDITS.md`), Pexels photos and videos (Pexels licence, credited on each artwork page).
