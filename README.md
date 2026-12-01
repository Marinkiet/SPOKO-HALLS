# SPOKO-HALLS

**Where Art Finds Its Dark Side.** Discover. Exhibit. Collect.

SPOKO-HALLS is an interactive digital art gallery and marketplace for dark, gothic, surreal, macabre, alternative and contemporary art. Visitors walk through a curved 3D gallery, open artworks, save favourites to a shrine and send enquiries. Artists can apply to exhibit.

The active public collection is a labelled demonstration collection made from **26 Pexels photographs and 6 Pexels videos**. Every work is credited to its photographer or video contributor and is marked as on display, not for sale. The older generated sample dataset remains in `src/data/demo-artworks.ts` but is not the active collection.

## Status

| Area | State |
| --- | --- |
| Curved 3D gallery, plaques, rooms and ambient sound | Built |
| Artwork pages, gallery index and artwork navigation | Built |
| Buyer enquiry form | Built; needs Supabase to store submissions |
| Artist application form | Built; needs Supabase to store submissions |
| Shrine for saved artworks and candle states | Built; saved locally in the browser |
| Spooks, artwork slam scare and reduced-motion safeguards | Built |
| Database schema with row-level security | Built in `supabase/migrations` |
| Sign-in, artist dashboard, admin dashboard and uploads | Not built; tracked in `.kiro/specs/kunoxok-gallery/tasks.md` |

## Run locally

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build
npm run typecheck
npm run test
npm run format:check
```

The app runs without Supabase. Forms show a clear not-connected message until Supabase is configured.

## Optional Supabase setup

1. Create a Supabase project and run `supabase/migrations/0001_applications_and_enquiries.sql`.
2. Copy `.env.example` to `.env`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. To make someone an administrator, set `app_metadata.role = "admin"` from the Supabase dashboard or a server-side script. Never use `user_metadata` for roles.

Public visitors can insert applications and enquiries. Row-level security keeps applications and enquiries unreadable to the public.

## Navigation

- Mouse wheel or `W`/`S` to walk.
- `A`/`D` to step sideways.
- Move the mouse to look.
- Click an artwork to open its exhibit page.
- On touch devices, drag to look and use the on-screen movement buttons.
- The Gallery Index lists every work as an accessible button.
- Press `F` or use the flashlight button to darken the hallway and use the torch.

## Sound and atmosphere

After entering, the gallery uses ambient wind, rain, a low drone, footsteps, door sounds, book sounds, a bell, random creaks and a distant wolf. Interface actions also use short click, latch and creak sounds. The speaker button controls the audio.

The core sound effects are documented as CC0 or public-domain recordings in `public/sounds/CREDITS.md`. The voice clips in `public/sounds/voices/` were supplied by the project owner and their redistribution rights must be confirmed before publishing the public repository. If those rights are not confirmed, remove the clips or replace them with cleared or generated audio.

## Spooks

With Spooks enabled, the first eligible artwork scare appears randomly within 6–10 seconds of entering the gallery. An artwork rushes toward the visitor, fills the screen and lands with a low thud. Later scares are at least 150 seconds apart.

The system also supports whispers, artwork-view reactions, screen pulses and ambient movement sounds. Spooks are disabled for reduced-motion users and can be switched off with the ghost button.

Safeguards:

- No timed scare while an artwork page, form or dialog is open.
- No timed scare while the browser tab is hidden.
- Scares are at least 150 seconds apart.
- Scares are skipped when `prefers-reduced-motion: reduce` is active.
- The Spooks button remembers the visitor's preference.
- The artwork overlay is cancelled if a protected panel opens or the tab becomes hidden.

For development, `?spooks=fast` shortens later scheduler delays. It does not remove the 150-second scare limit.

## Media and rights

The artwork photographs and videos come from the Pexels free library and are credited on their exhibit pages. They are included for demonstration and are not for sale.

The project does not use third-party film, television, game or publisher characters, logos or music. Review `public/sounds/CREDITS.md` before publishing to confirm that every bundled voice clip can be redistributed in a public repository.

## Kiro write-up

### Kiro IDE

The project was built in Kiro IDE using a React, TypeScript and Vite codebase. No Kiro CLI, Web, Crew app or third-party Kiro Power was used.

### Spec-driven development

The work was organised in `.kiro/specs/kunoxok-gallery/` using requirements, design and task files. The spec separated product requirements, gallery layout, artwork behaviour, forms, accessibility and spooks safeguards before implementation. This gave the build a clear sequence instead of relying only on unstructured iteration.

### Steering documents

The steering files in `.kiro/steering/` captured the product direction, visual system, architecture, content rights and accessibility rules. They kept public wording, colour tokens, Supabase authorisation and scare behaviour consistent across the project.

### Agent hooks

The hooks in `.kiro/hooks/` automate:

- TypeScript checks when source files are saved.
- Prettier checks when source files are saved.
- Artwork schema checks when artwork data changes.
- The test suite after a spec task is completed.

### Agents

No custom agents were created. Built-in context-gathering and validation agents were used to inspect the codebase and review substantial changes.

### MCP and Powers

No MCP server or Kiro Power was used for this project.

### Property-based testing

`fast-check` is present as a development dependency, but the current test suite does not yet contain a property-based test. The existing tests cover artwork data, haunting rules, guide behaviour and submission validation with example-based tests.

## Current limitations

- Supabase authentication is not implemented.
- Artist and admin dashboards are not implemented.
- Approved artist artwork uploads are not implemented.
- The active collection is a credited demonstration collection rather than a live artist exhibition.
- Voice clip redistribution rights still need to be confirmed before public release.

## Hackathon submission notes

The repository contains the source code, public assets, instructions, MIT license and `.kiro` directory required for judging. Add the deployed app URL and the public YouTube demo URL to the Devpost submission form.

## License

The source code is MIT licensed; see `LICENSE`. Media retains its own licensing terms. See `public/sounds/CREDITS.md` and the credits shown on artwork pages.
