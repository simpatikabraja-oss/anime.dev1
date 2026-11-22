# Graph Report - anime.dev1  (2026-11-23)

## Corpus Check
- Corpus is ~4,073 words - fits in a single context window. You may not need a graph.

## Summary
- 99 nodes · 70 edges · 34 communities (9 shown, 25 thin omitted)
- Extraction: 23% EXTRACTED · 77% INFERRED · 0% AMBIGUOUS · INFERRED: 54 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Akaza Character Art
- Duel Script Logic
- Tech Stack and Libraries
- Project Identity and Licensing
- Duel Section and Accessibility
- Hero and Gallery Narrative
- Tanjiro Combat Gallery
- Shinobu and Giyu Sections
- Story Timeline Events
- Tanjiro Determination Portraits
- Tanjiro Fire Portraits
- Custom Cursor Effects
- Breathing Technique Cards
- Akaza Technique Cards
- Page Structure and Lazy Load
- Loader and Scroll Progress
- Local Server Setup
- Tanjiro JPEG Source Assets
- Tanjiro JPEG Source Assets
- Tanjiro JPEG Source Assets
- Tanjiro JPEG Source Assets
- Tanjiro JPEG Source Assets
- Ending Choice Section
- Site Footer
- SEO Metadata
- Navigation Links
- Quote Section
- Braja Design Brand
- CSS3
- Responsive Design
- Giyu Character
- HTML5
- JavaScript
- Shinobu Character

## God Nodes (most connected - your core abstractions)
1. `Akaza (Upper Moon Three) — Central Character of the Fan Site` - 6 edges
2. `Braja Design — Akaza Website V2` - 4 edges
3. `duelStep()` - 3 edges
4. `Bagian Duel feature (horizontal scroll character battle)` - 3 edges
5. `Animasi Sinematik feature (scroll effects, parallax, stat counters, GSAP)` - 3 edges
6. `GSAP 3 (dynamic animation library)` - 3 edges
7. `ScrollTrigger (scroll-position-driven animation plugin)` - 3 edges
8. `duel-track containing four duel panels` - 3 edges
9. `Duel character cards with stat bars and fan-made ratings` - 3 edges
10. `Duel navigation controls — duelPrev/duelNext buttons, progressbar, dots and count` - 3 edges

## Surprising Connections (you probably didn't know these)
- `Akaza (Upper Moon Three) — Central Character of the Fan Site` --conceptually_related_to--> `Demon Slayer: Kimetsu no Yaiba Fan Website Visual Theme`  [INFERRED]
  img/akaza1.jpeg → favicon.svg
- `Duel section (#duel) — horizontal-scroll character battle experience` --implements--> `Bagian Duel feature (horizontal scroll character battle)`  [INFERRED]
  index.html → README.md
- `Stats section with animated counters (data-n = 3, 2, 100)` --implements--> `Animasi Sinematik feature (scroll effects, parallax, stat counters, GSAP)`  [INFERRED]
  index.html → README.md
- `GSAP 3.12.5 script loaded from CDN` --semantically_similar_to--> `GSAP 3 (dynamic animation library)`  [INFERRED] [semantically similar]
  index.html → README.md
- `ScrollTrigger 3.12.5 plugin loaded from CDN` --semantically_similar_to--> `ScrollTrigger (scroll-position-driven animation plugin)`  [INFERRED] [semantically similar]
  index.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Duel horizontal-scroll experience** — index_duel_section, index_duel_track, index_duel_cards, index_duel_navigation, readme_bagian_duel [INFERRED 0.85]
- **Cinematic animation technology stack** — readme_animasi_sinematik, readme_gsap_3, readme_scrolltrigger, index_gsap, index_scrolltrigger, index_stats_section [INFERRED 0.85]
- **Parallax video character sections** — index_akaza_hero_section, index_tanjiro_section, index_shinobu_section, index_giyu_section [INFERRED 0.85]
- **Akaza Battle-Stance Images (Hero Carousel and Duel Card)** — img_akaza1_akaza_upper_moon_three_webp, img_akaza3_akaza_fighting_pose_webp, img_akaza2_akaza_facing_opponent_webp [INFERRED 0.75]
- **Akaza Story-Arc Images (Mugen Train, Infinity Castle, Duel)** — img_akaza4_akaza_infinity_castle_webp, img_akaza5_akaza_serious_expression_webp, img_akaza2_akaza_facing_opponent_webp [INFERRED 0.75]
- **Combat-focused Tanjiro gallery images (fighting, in battle, ready stance)** — img_tanjiro4_tanjiro, img_tanjiro5_tanjiro, img_tanjiro6_tanjiro [INFERRED 0.75]

## Communities (34 total, 25 thin omitted)

### Community 0 - "Akaza Character Art"
Cohesion: 0.15
Nodes (13): Demon Slayer: Kimetsu no Yaiba Fan Website Visual Theme, Demon Slayer Nichirin Blade Favicon — orange-to-red gradient sword on dark rounded-square background, Akaza (Upper Moon Three) — Central Character of the Fan Site, Akaza, Upper Moon Three — JPEG source image (hero carousel portrait), Akaza, Upper Moon Three — optimized WebP image used in hero running carousel, Akaza Facing an Opponent — JPEG source image (duel card), Akaza Facing an Opponent ('Akaza menghadap lawan') — optimized WebP duel-card image for 'Kompas Kematian' (Death Compass), Akaza in a Fighting Stance — JPEG source image (hero carousel) (+5 more)

### Community 1 - "Duel Script Logic"
Cohesion: 0.20
Nodes (5): cursor, duelCardStops(), duelStep(), nearestDuelCard(), videos

### Community 2 - "Tech Stack and Libraries"
Cohesion: 0.20
Nodes (9): Google Fonts — Inter, Shippori Mincho B1 and Lora, GSAP 3.12.5 script loaded from CDN, ScrollTrigger 3.12.5 plugin loaded from CDN, Animasi Sinematik feature (scroll effects, parallax, stat counters, GSAP), Bagian Duel feature (horizontal scroll character battle), Google Fonts (website typography), GSAP 3 (dynamic animation library), ScrollTrigger (scroll-position-driven animation plugin) (+1 more)

### Community 3 - "Project Identity and Licensing"
Cohesion: 0.22
Nodes (5): Braja Design — Akaza Website V2, Demon Slayer: Kimetsu no Yaiba (fan-made subject IP), LICENSE file referenced for full license terms, MIT License for original source code, Project structure: index.html, style.css, script.js, img/, README.md

### Community 4 - "Duel Section and Accessibility"
Cohesion: 0.29
Nodes (7): Duel character cards with stat bars and fan-made ratings, Duel navigation controls — duelPrev/duelNext buttons, progressbar, dots and count, Duel section (#duel) — horizontal-scroll character battle experience, duel-track containing four duel panels, Skip link — Langsung ke konten accessibility affordance, Stats section with animated counters (data-n = 3, 2, 100), Reduced Motion support via prefers-reduced-motion

### Community 5 - "Hero and Gallery Narrative"
Cohesion: 0.40
Nodes (5): Akaza hero section (#akaza) with parallax video background and animated title, Tanjiro section (#tanjiro) with parallax video and dual running image rows, Akaza, Galeri Visual feature (dynamic moving-image gallery), Hero Karakter feature (video background + animated text)

### Community 6 - "Tanjiro Combat Gallery"
Cohesion: 0.67
Nodes (3): Tanjiro bertarung (Tanjiro fighting) - gallery character artwork on the Demon Slayer fan site; visual details not independently verified, Tanjiro dalam pertarungan (Tanjiro in battle) - figure artwork tagged Pemburu Iblis (Demon Slayer); visual details not independently verified, Tanjiro dalam pose siaga (Tanjiro in a ready stance) - gallery character artwork on the Demon Slayer fan site; visual details not independently verified

### Community 7 - "Shinobu and Giyu Sections"
Cohesion: 0.67
Nodes (3): Giyu section (#giyu) with video, parallax collage (data-speed) and image grid, Shinobu section (#shinobu) with video, character facts and photo gallery, Racun wisteria — Shinobu's poison fighting style

### Community 8 - "Story Timeline Events"
Cohesion: 0.67
Nodes (3): Kastil Tak Terbatas — second encounter timeline entry, Kereta Mugen — first encounter timeline entry, Timeline section — Alur pertemuan (meeting arc)

## Knowledge Gaps
- **53 isolated node(s):** `Demon Slayer: Kimetsu no Yaiba (fan-made subject IP)`, `Akaza`, `Tanjiro`, `Shinobu`, `Giyu` (+48 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 65 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Animasi Sinematik feature (scroll effects, parallax, stat counters, GSAP)` connect `Tech Stack and Libraries` to `Duel Section and Accessibility`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `Akaza (Upper Moon Three) — Central Character of the Fan Site` (e.g. with `Demon Slayer: Kimetsu no Yaiba Fan Website Visual Theme` and `Akaza, Upper Moon Three — optimized WebP image used in hero running carousel`) actually correct?**
  _`Akaza (Upper Moon Three) — Central Character of the Fan Site` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Demon Slayer: Kimetsu no Yaiba (fan-made subject IP)`, `Akaza`, `Tanjiro` to the rest of the system?**
  _53 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Are the 2 inferred relationships involving `Braja Design — Akaza Website V2` (e.g. with `Unofficial fan project and personal portfolio — no affiliation with Demon Slayer rights holders` and `No build step or package install needed — plain HTML/CSS/JS`) actually correct?**
  _`Braja Design — Akaza Website V2` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `Bagian Duel feature (horizontal scroll character battle)` (e.g. with `Duel section (#duel) — horizontal-scroll character battle experience` and `ScrollTrigger (scroll-position-driven animation plugin)`) actually correct?**
  _`Bagian Duel feature (horizontal scroll character battle)` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Animasi Sinematik feature (scroll effects, parallax, stat counters, GSAP)` (e.g. with `Stats section with animated counters (data-n = 3, 2, 100)` and `ScrollTrigger (scroll-position-driven animation plugin)`) actually correct?**
  _`Animasi Sinematik feature (scroll effects, parallax, stat counters, GSAP)` has 2 INFERRED edges - model-reasoned connections that need verification._