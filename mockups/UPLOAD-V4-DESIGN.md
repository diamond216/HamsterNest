# Hamster Nest Upload v4 — Drop-to-Card Studio Direction

## 1. Type, product, and mood
- **Type:** Production (creator publishing studio).
- **One-line physical anchor:** A warm paper print studio table where you drop your cover and video straight onto a live Hamster Nest project card, pick a room color stamp, and type your title beside it—zero tax-form boxes, zero upfront legal walls.
- **Why v4 replaces v3:** v3 had 25–46 `1px` bordered boxes per step, a lifeless hospital-teal accent, an upfront PDPA gate, a permanently docked `372px` scrolling sidebar, and dev buttons under `<h1>`. v4 removes all five.

## 2. Room-reactive palette (WCAG 2.1 AA `>= 4.5:1` verified)
Grounds match `web/app/styles/nest.css`: Light `#FAF9F6` / `#F2EFE9` / `#1F1B16`, Dark `#0F0F0F` / `#1A1A1A` / `#ECE7DF`.

| Room | Light accent (`--acc`, white ink) | Light vs `#FAF9F6` | Dark accent (`--acc`, `#0F0F0F` ink) | Dark vs `#0F0F0F` |
|---|---|---|---|---|
| **Game** (`#8C0DCE` family) | `#7A0BB5` | `7.6:1+` | `#D494F9` | `8.4:1+` |
| **IoT** (`#a7c957` family) | `#3E6614` | `6.4:1+` | `#B3D468` | `11.5:1+` |
| **Web** (`#00b4d8` family) | `#006B82` | `5.8:1+` | `#5CD4EC` | `11.5:1+` |
| **AI** (coral family) | `#B43D18` | `5.7:1+` | `#F59D7E` | `9.6:1+` |
| **Idea** (`#D0B080` family) | `#7C5214` | `6.3:1+` | `#E5C287` | `11.5:1+` |
| **Other** (warm slate) | `#4A433C` | `9.1:1+` | `#C8C0B6` | `10.9:1+` |

## 3. Box-free layout & signature mechanic
- **Single scrollable canvas** (`max-width: 860px`): zero 5-step wizard friction, zero permanently docked sidebar. Full Project Page v2 preview opens on demand via a top-bar modal.
- **Zero nested boxes:** Sections separate with generous whitespace (`40px`) and single top hairlines (`1px solid var(--hair)`). Inputs use underline-only styling (Title/Tagline) or borderless tonal fills (`--surface`), keeping total 4-sided bordered surfaces `< 10` (down from `46` in v3).
- **Drop-to-Card centerpiece:** Creators open directly onto the 16:9 Cover/Video card stage with a live notched room ticket, 5-slot Gallery filmstrip below, and direct Title + Tagline + Origin + Story editing beside it.
- **Sign-off strip right above `Publish`:** Incorporates Analyser's `SIGN-DATA-UX.md` once (inline leader toggle, unbundled `20+ / Under 20` pill + guardian checkbox, single `Everyone sees / Staff only` chip row, one unchecked rights box, collapsed `PDPA terms`).
- **Discreet prototype controls:** `Fill sample`, `Sim dup`, and `Reset` sit in a quiet footer pill at the bottom of the page, never under `<h1>`.

## 4. Motion beats (`prefers-reduced-motion` and `?static=1` safe)
1. **Room switch:** accent tint and notched room ticket pop (`220ms` springy cubic-bezier).
2. **Media drop:** 16:9 cover/gallery tile settles in cleanly (`200ms` scale `0.985 -> 1`).
3. **Publish receipt:** receipt fades/rises gently into view (`220ms`); all animations disabled under `prefers-reduced-motion: reduce` or `?static=1`.
4. **Theme swap:** atomic 1-frame transition freeze (`html.theme-swap`) so light/dark switches never flash intermediate contrast.

## 5. Intentional decisions vs live `/nest/upload`
- **Video formats (`MP4` / `MOV` only):** Per owner request (`7cfb1d4`), `#in-video` and JS validation accept only `.mp4` and `.mov` (narrower than live `UPLOAD-SPEC.md`'s `mp4/webm/mov/m4v/avi/mkv`).
- **6 room accents (`Game`, `IoT`, `Web`, `AI`, `Idea`, `Other`):** Matches `/nest/upload`'s 6 `details.genre` values with dedicated AA-passing room colors, extending live `works.json`'s 3 rooms (`Game`/`IoT`/`Web`).
