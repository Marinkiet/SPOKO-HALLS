# SPOKO-HALLS: Product

**Name:** SPOKO-HALLS
**Tagline:** Where Art Finds Its Dark Side.
**Supporting phrase:** Discover. Exhibit. Collect.

## What it is
A premium digital art gallery and marketplace for independent artists specialising in dark, gothic, surreal, macabre, alternative and contemporary art. It should feel like an exclusive contemporary art institution, not a shop.

## Audiences
- **Visitors and buyers:** discover work in an immersive curved gallery and enquire about acquiring it.
- **Artists:** apply to exhibit, then upload work once approved.
- **Administrators:** review applications and enquiries.

## Experience order
1. Landing: wordmark, tagline, two calls to action (Explore the gallery, Exhibit your work).
2. Walk the curved gallery. Plaques show catalogue number, title, artist and year.
3. Click a work to open its page: statement, medium, size, price, availability, artist, enquiry form.
4. The Artists' Entrance at the end of the hallway opens the application form.

## Wings
- The Gothic Room
- The Surreal Room
- The Contemporary Room

## Current state
Built: gallery, artwork pages, buyer enquiry form, artist application form, Supabase tables with row-level security (insert-only for the public, read and moderate for admins).
Not built yet: sign-in, artist dashboard, admin dashboard, artwork uploads. These need Supabase Auth and Storage and are tracked in `.kiro/specs/kunoxok-gallery/tasks.md`.

## Priorities
Artwork first. Then the gallery space, then enquiry and application flow, then atmosphere.
