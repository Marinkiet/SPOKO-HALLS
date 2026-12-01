# SPOKO-HALLS: Architecture

## Stack
React 18, Vite, TypeScript (strict), Tailwind CSS 3, Framer Motion, React Three Fiber + drei, Lucide, Supabase (optional client).

## Source layout
```
src/
  types.ts                       Artwork and Wing schema
  data/artworks.ts               Demonstration collection (add works here only)
  lib/layout.ts                  Hallway geometry and artwork slots
  lib/artwork-image.ts           Original generated artwork images
  lib/textures.ts                Canvas textures (wall, carpet, plaques, door sign)
  lib/submissions.ts             Validated inserts for applications and enquiries
  lib/journal.ts                 Found artist notes (localStorage)
  lib/supabase.ts                Optional Supabase client
  components/
    HallwayScene.tsx             Canvas, fog, lighting, composition
    HallwayArchitecture.tsx      Walls, floor, carpet, ceiling, dust
    HallwayNavigation.tsx        Camera rig: mouse, keys, wheel, touch, focus
    ArtworkFrame.tsx             One framed work
    ArtworkCollection.tsx        All frames
    ArtistEntranceDoor.tsx       3D door at the end of the hall
    ExhibitModal.tsx             Artwork page
    EnquiryForm.tsx              Buyer enquiry
    ApplyPanel.tsx               Artist application
    ArchiveInformation.tsx       HUD, room indicator, gallery index
    AmbientAudio.tsx             Ambient drone per work, narrator
    IntroOverlay.tsx             Landing
    Wordmark.tsx                 SPOKO-HALLS wordmark
supabase/migrations/             SQL schema and row-level security
```

## Rules
- Artwork content lives in data. Components never hardcode a work.
- Hallway geometry is an arc defined in `lib/layout.ts`.
- Per-frame state lives in refs, not React state.
- Public visitors can only insert into `artist_applications` and `enquiries`. Reading and moderation require `app_metadata.role = 'admin'`, which is set server-side. Never authorise from `user_metadata`.
- The app must run without Supabase. Forms then show a clear "not connected" message.
- Some internal identifiers keep earlier names (`ExhibitModal`, `ArchiveInformation`, `exhibitFocus`) to avoid churn. Public wording is SPOKO-HALLS only.
