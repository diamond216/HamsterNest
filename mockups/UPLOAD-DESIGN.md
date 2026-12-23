# Hamster Nest Upload v3 — Style Direction

## 1. Type, product, and mood
- **Type:** Production (creator utility flow).
- **Product:** 5-step project submission workbench (`mockups/upload-v3.html`) for Hamster Nest (`UPLOAD-SPEC.md` compliant, aligned to `project-page-v2`).
- **Audience:** Thai and English student makers publishing games, web apps, IoT builds, AI projects, and ideas.
- **Mood:** Warm paper proofing desk: calm, tactile, fast to scan, zero prose clutter.

## 2. Reference study (creator upload & sign-data flows)
Live-verified references from Analyser's [SIGN-DATA-UX.md](file:///C:/Users/kinms/OpenBot/Shared/SIGN-DATA-UX.md) (checked 2026-12-23) plus upload layout notes:

| Reference | Verification | What I took | What I did not take |
|---|---|---|---|
| **itch.io** (Getting Started) | Verified live (`SIGN-DATA-UX.md`) | Fast entry of title, tagline, and visual cover/media tiles without a legal wall first. | Dense single-page wall of 40+ settings. |
| **YouTube Studio** (Upload videos) | Verified live (`SIGN-DATA-UX.md`) | Put checks (duplicate title, rights sign-off) right before publish, never at Step 0. | Ad-monetization questionnaire complexity. |
| **GitHub** (Commit signoff policy) | Verified live (`SIGN-DATA-UX.md`) | Single plain-language unchecked commitment right above the final **Submit project** button. | Cryptographic / CLI jargon (`Signed-off-by`). |
| **Apple App Store** (App Privacy Details) | Verified live (`SIGN-DATA-UX.md`) | Glanceable **Everyone sees** vs **Staff only** chip card (Layer 1) + collapsed full terms (Layer 2). | Exhaustive 30+ data-type taxonomy. |
| **Google Play** (Data safety) | Verified live (`SIGN-DATA-UX.md`) | Short 2–5 word visibility buckets instead of legal paragraphs. | Compliance-console form layout. |
| **NN/g** (Checkboxes vs Radio Buttons) | Verified live (`SIGN-DATA-UX.md`) | Keep opt-in checkboxes (`accepted`, guardian consent) unchecked by default. | Pre-checked or bundled consents. |
| **Gumroad / Dribbble / Figma Community** | Memory (unverified) | Sticky live proof card, 16:9 visual dropboard, and progressive disclosure (`More details`). | Thick black borders, modal-only flows, cold grey chrome. |

## 3. Style direction
- **One-line physical anchor:** A warm paper print-proofing desk where your project sits on a tactile 16:9 dropboard and stamps straight onto a live Hamster Nest proof card.
- **Palette (exact tokens from `web/app/styles/nest.css`, WCAG 2.1 `>= 4.5:1`):**
  - **Light (default):** Base `#FAF9F6`, Card `#FFFFFF` / Raised `#F2EFE9`, Ink `#1F1B16` (`16.3:1`), Muted Ink `#6E665C` (`5.45:1`), Accent `#1E6A64` (`6.17:1` on `#FAF9F6`; `#FFFFFF` on `#1E6A64` is `6.49:1`), Error `#B3261E` (`6.26:1`).
  - **Dark:** Base `#0F0F0F`, Card `#1C1C1C` / Raised `#262626`, Ink `#ECE7DF` (`15.6:1`), Muted Ink `#A39B90` (`6.8:1`), Accent `#5BB3A8` (`8.4:1` on `#0F0F0F`; `#0F0F0F` on `#5BB3A8` is `8.4:1`), Error `#F28B82` (`7.9:1`).
  - **Accent use:** Primary CTA (`Continue` / `Post`), active drag-drop target border/tint, completed step checks, and `:focus-visible` outlines only.
- **Typography:** `Bai Jamjuree` (display headings), `IBM Plex Sans Thai Looped` (labels and body), `IBM Plex Mono` (numeric chips, counters, UUID). System fallbacks included so the file runs offline with zero external requests.
- **Headline & signature element:**
  - Headline: **`Post a project`** (TH: **`ส่งผลงาน`**) with no subtitle wall.
  - Signature element: **Unified 16:9 Media Dropboard** (side-by-side Cover + Video 16:9 drop tiles with compact format/size chips above a 5-slot Gallery filmstrip) wired live to the sticky **Project / Card proof preview** with Hamster Nest's notched genre ticket.
- **Motion (numbered beats; `prefers-reduced-motion` and `?static=1` supported):**
  1. **Step transition:** instant panel swap with a `150ms` active border/background settle on the step pill.
  2. **Drop target:** dashed border shifts to `--acc` with soft `--acc-soft` fill (`150ms`) on hover or drag-over; zero bounce or pulse.
  3. **Disclosure:** native `<details>` open/close for optional fields (`School & province`, `More details`, `Team name & note`, `9-clause PDPA`, `JSON`).
  4. **Mobile proof drawer (`<= 1023px`):** bottom sheet with backdrop scrim, `Escape` and close button focus return.
- **Genre-specific ban list:**
  - No multi-sentence helper hints under inputs (replace with compact chips like `2 MB`, `30 MB`, `MP4/MOV/WebM/M4V/AVI/MKV`).
  - No blocking `alertdialog` modal after consent (replaced by inline `I am the team leader` toggle + unbundled `20+ / Under 20` pill per `SIGN-DATA-UX.md`).
  - No developer jargon (`submissionKey`, `possibleDuplicateOf`, `POST /api/projects`) in creator-facing UI; dev simulator lives in the top prototype toolbar and UUID/JSON live inside collapsed `Receipt details`.
  - No emoji, no em dashes in UI copy, no AI purple glow, no idle animations.
- **Stand-in media:** `Fill sample` synthesizes 16:9 PNG blobs on an offscreen `<canvas>` and a placeholder MP4 blob via `URL.createObjectURL` so upload previews work completely offline.

## 4. Deliberate deviations & unslop-anything log
- **Notched genre ticket (`.tag` with `clip-path` and `rotate(-2deg)`):** Kept verbatim from `web/app/styles/nest.css` so the live proof matches Hamster Nest's production identity.
- **Monospace limit chips (`120`, `2 MB`, `30 MB`, `0 / 5`):** Kept instead of prose hints to cut ~60% of visible characters while keeping every validation rule explicit.
- **Compact `01..05` gallery slot indices:** Kept on gallery filmstrip tiles so reordering order is immediately obvious.
