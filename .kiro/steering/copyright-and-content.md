# SPOKO-HALLS: Content and Rights Rules

## Never
- Use artwork, characters, logos or screenshots from television, film, games, publishers or any third party without written permission.
- Reference real brands in artwork data or copy in a way that implies endorsement.
- Publish an artist's work on the public gallery without their agreement and the application process.

## Always
- The bundled demonstration collection is original, generated in code (`src/lib/artwork-image.ts`) and attributed to fictional artists. It must be labelled as a demonstration collection wherever it is shown.
- Real artists keep ownership of their work. SPOKO-HALLS exhibits it with their permission and states the artist, year, medium and size.
- Collect only the personal data the forms need, with explicit consent, and follow POPIA.
- Keep admin-only data (applications, enquiries) unreadable to the public through row-level security.

## Checklist when adding artwork data
- `artist` is a fictional name (demo) or a real artist who has applied and consented.
- No text refers to third-party shows, characters or brands. `src/data/artworks.test.ts` guards against known examples.
