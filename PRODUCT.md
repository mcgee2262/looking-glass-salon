# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: a new guest near Sterling, VA who found Looking Glass Salon on Google or Instagram, has never sat in Brandie's chair, and is deciding whether to book. Usually on a phone. (Confirmed 2026-12-14.)
Secondary: current clients rebooking or checking hours, prices and directions.

## Product Purpose
The public website for Looking Glass Salon, owned and run by Brandie Ryan ("Mama Ryan"). Its job is to turn a curious new guest into a booked appointment fast. Success: a visitor can start booking the moment the page opens, with no hunting. (Confirmed 2026-12-14: "VERY quick to book as soon as it opens.")

## Positioning
Inferred from the site's own content (`js/content.js`), not yet confirmed by the owner:
- A private suite: just the guest and Brandie, inside Blue Salon Suites, not an open salon floor.
- 25 years behind the chair; known for blondes, highlights, balayage, color and color fixes, and cuts.
- Certified in Cezanne keratin smoothing and Aqua Hair tape-in extensions.

## Operating Context
- Real appointments, payments and calendars live in GlossGenius (system of record). The site's own booking page (`book.html`) collects the choice, then hands off to `https://brandieryan.glossgenius.com/book`.
- Guests arrive from Instagram (`lookingglass.salon`), TikTok (`looking.glass.salon`), Google search and word of mouth.
- Hosted on GitHub Pages; static HTML/CSS/JS; business facts come from `js/content.js` only.

## Capabilities and Constraints
- Every "Book" button goes to `book.html`, never straight to GlossGenius. The footer keeps an "Old website" link to her GlossGenius site.
- Booking must be reachable immediately on first view. (Confirmed 2026-12-14.)
- Owner asked for a video in the background of the first screen. Real clips exist in `assets/video/` (cut, foils, rinse, room, style; each with a poster .jpg).
- `scripts/check-pages.js` must keep passing: no sideways scroll, no broken images, at 390px and 1280px.
- Open: Facebook link, custom domain.

## Brand Commitments
- Name: Looking Glass Salon. Owner: Brandie Ryan, called Mama Ryan.
- Never any pink. Never any Alice in Wonderland references, despite the name.
- The owner picked the "A + B" look (green header, arched photos, calm greige, brown footer); it is the live site as of 2026-12-13.
- Voice: warm, plain, short.

## Evidence on Hand
- Real photos: `assets/brandie.jpg`, `assets/studio/`, `assets/gallery/`, `assets/ba/` (before/after), `assets/hero/`, `assets/art/`.
- Real video: `assets/video/*.mp4`.
- Real prices, durations, hours, policies and bio: `js/content.js` (checked by the owner).
- Reviews: none on the site yet. The owner has Google reviews; she will pick which ones may be quoted. Never invent a review or quote.

## Product Principles
1. Booking first: one tap to start booking from anywhere, starting on the first screen.
2. Show the real work: her photos and videos do the persuading, not generic copy.
3. Personal, not corporate: it should feel like Mama Ryan's room, not a chain.
4. Plain facts, no hype: real prices, real hours, no made-up claims.

## Accessibility & Inclusion
Body text meets WCAG AA contrast. Background video must respect reduced-motion settings and never carry information that is only in the video.
