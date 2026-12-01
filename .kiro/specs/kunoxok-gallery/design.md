# Design: SPOKO-HALLS Gallery

## Hallway
An arc of radius 18, half-width 2.3, height 4.4, sweep 2.1 rad. Position is `(r sin a, y, r cos a)`. Works alternate between inner and outer walls in room order. The Artists' Entrance closes the arc.

## Rendering
Walls, floor and carpet are custom arc strips. Artwork is lit by emissive maps, so cost does not grow with the number of works. One ambient light, one light following the camera, one warm door light.

## Artwork images
`lib/artwork-image.ts` generates original SVG art per `motif` and `palette`, with a displacement filter and grain. Used as texture in 3D and `<img>` on the artwork page. Real artists' uploads will replace this with images from Supabase Storage.

## Data and security
- `artist_applications` and `enquiries` have length and format constraints and RLS.
- Policy summary: anon and authenticated can insert with a fixed initial status; only `is_admin()` can select or update.
- `is_admin()` reads `auth.jwt() -> app_metadata ->> role`.
- Client validation and a honeypot field in `lib/submissions.ts` reduce junk and spam.

## Extension points
Auth, artist dashboard, admin moderation and uploads add routes and a `profiles` table. The artwork model (`types.ts`) already carries status, price and artist so it can move to the database.
