# Design System — BOOKVERSE

> **Theme Philosophy:** Contemporary Independent Bookstore & Literary Magazine  
> **Inspiration:** Late-night reading rooms, clothbound press editions, archival catalogues, and calm bilingual intellectual focus.  
> **Cross-Platform Rule:** Design tokens, bilingual dictionaries (`en` / `ur`), and static editorial preview fixtures live in `packages/config`, while Web (`apps/web`) and Mobile (`apps/mobile`) render native platform interfaces.

---

## 1. Visual Identity Principles

1. **Quiet Editorial Authority:** Ink-black and deep charcoal surfaces reduce visual fatigue during long reading sessions; warm paper-ivory text avoids harsh pure-white glare.
2. **Bilingual First-Class Typography:** English editorial headlines and book titles use an expressive serif (`Newsreader`), while Urdu editorial headlines and book titles use `Noto Nastaliq Urdu` with generous vertical line-height (`2.05` on web, expanded native line-heights on mobile) so ligatures and diacritics never clip. UI controls, metadata, and compact navigation use clean sans/Naskh faces (`Inter` for English, `Noto Sans Arabic` for Urdu).
3. **Restrained Tactile Accents:** Muted terracotta (`#C96D42`) signals primary editorial emphasis; subtle olive (`#7F9478`) signals verified distribution rights and reading progress; antique brass (`#C89B54`) highlights archival/codename markers.
4. **Sharp Architectural Rhythm:** Prefer hairline borders (`1px`), asymmetric multi-column spreads, `2:3` clothbound book proportions with spine creases, and honest typography over generic SaaS rounded cards or glowing gradients.

---

## 2. Color Palette & Semantic Tokens

### 2.1 Core Surfaces (Ink Black / Deep Charcoal Scale)
| Token | Hex | Usage |
|---|---|---|
| `bgCanvas` (`--bg-canvas`) | `#0C0D10` | Primary app background / reading canvas |
| `bgSurface` (`--bg-surface`) | `#14161B` | Cards, navigation rails, sheets, folio panels |
| `bgSurfaceElevated` (`--bg-surface-elevated`) | `#1C1F26` | Active tabs, quote callouts, elevated controls |
| `bgSurfaceSubtle` (`--bg-surface-subtle`) | `#101216` | Alternating editorial bands, footer cloth |
| `bgFolio` (`--bg-folio`) | `#181A21` | Clothbound book-cover surface |

### 2.2 Typography & Ink (Warm Paper-Ivory Scale)
| Token | Hex | Usage |
|---|---|---|
| `textPrimary` (`--text-primary`) | `#F4EFE6` | Primary headings, book titles, body copy |
| `textSecondary` (`--text-secondary`) | `#BEB7AA` | Subtitles, author attributions, descriptions |
| `textMuted` (`--text-muted`) | `#867F74` | Colophons, folio numerals, timestamps, placeholders |
| `textInverse` (`--text-inverse`) | `#101114` | High-contrast ink on light surfaces |

### 2.3 Accents & Semantic States
| Token | Hex | Usage |
|---|---|---|
| `accentPrimary` (`--accent-primary`) | `#C96D42` | Muted Terracotta — primary actions, active indicators, editorial accents |
| `accentPrimaryHover` (`--accent-primary-hover`) | `#DA7E53` | Hover/pressed state for primary actions |
| `accentSecondary` (`--accent-secondary`) | `#7F9478` | Muted Olive — verified PDF rights, reading state |
| `accentBrass` (`--accent-brass`) | `#C89B54` | Antique Brass — codename/milestone badges, archival notes |
| `borderSubtle` (`--border-subtle`) | `#242730` | Architectural hairlines, section dividers |
| `borderStrong` (`--border-strong`) | `#383C48` | Book cover borders, focused inputs, shelf ledges |
| `statusSuccess` | `#6FA883` | Approved PDFs, successful actions |
| `statusWarning` | `#D49A45` | `pending_review` / caution badges |
| `statusDanger` | `#C96464` | Destructive actions, `revoked` / `rejected` badges |
| `statusInfo` | `#7292B5` | Announcements, system notifications |

---

## 3. Typography & Bilingual System

### 3.1 Font Families
| Language & Role | Web Stack (`next/font/google`) | Mobile Strategy | Usage |
|---|---|---|---|
| **EN Display / Book Serif** | `Newsreader`, `Literata`, `Georgia`, serif | `Georgia` (iOS), `serif` (Android) | Headlines, book titles, community mastheads |
| **EN UI / Body Sans** | `Inter`, system-ui, sans-serif | `System` (iOS), `sans-serif` (Android) | Navigation, buttons, metadata, descriptions |
| **UR Editorial (Nastaliq)** | `Noto Nastaliq Urdu`, `Jameel Noori Nastaleeq`, `Noto Naskh Arabic`, serif | `GeezaPro-Bold` (iOS), `serif` (Android) | Urdu headlines, book titles, pull quotes (`line-height: 2.05` on web) |
| **UR UI / Body (Naskh/Sans)** | `Noto Sans Arabic`, `Noto Naskh Arabic`, system-ui | `GeezaPro` (iOS), `sans-serif` (Android) | Urdu buttons, nav links, chips, descriptions |
| **Monospace** | `JetBrains Mono`, ui-monospace, monospace | `Menlo` (iOS), `monospace` (Android) | Section indices, years, handles, ISBNs |

### 3.2 Bilingual Direction & Localization Rules
- **Supported Locales:** `en` (`dir="ltr"`) and `ur` (`dir="rtl"`), centralized in `packages/config/src/i18n.ts`.
- **No Geolocation Assumptions:** Language is always explicitly controlled by the user via the language switcher (defaults to `en`; persisted in `localStorage` on web).
- **Logical Layout Direction:** Web uses logical CSS (`start`, `end`, `ps-*`, `pe-*`, `ms-*`, `me-*`, `border-s-*`) driven by `html[dir]`; Mobile uses directional context props (`rowDirection`, `textAlign`, `writingDirection`) so switching `EN` ↔ `اردو` updates layout direction instantaneously without app restart.
- **Zero Hardcoded UI Strings:** All user-facing labels, headings, and illustrative preview copy are sourced from `LOCALE_DICTIONARIES` and `EDITORIAL_PREVIEW_DATA` in `@bookverse/config`.

---

## 4. Spacing, Radii, Shadows & Breakpoints

- **Spacing Scale (`packages/config`):** `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80` px.
- **Border Radii:** `none (0)`, `xs (2px)` for editorial badges, `sm (4px)` for buttons/cards, `md (8px)` for panels, `lg (12px)` for sheets, `book (3px)` for `2:3` book editions.
- **Shadows:** `bookCover` (`0 20px 44px -18px rgba(0, 0, 0, 0.78)`) and `cardSubtle` (`0 12px 30px -18px rgba(0, 0, 0, 0.65)`).
- **Breakpoints:** `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`.
- **Touch Targets:** Minimum `44px` height/width for mobile interactive controls.

---

## 5. Motion & Reduced Motion

- Subtle `150ms` border/color transitions and `200ms` book-cover hover elevation (`-translate-y-1.5`).
- Entrance animation (`420ms cubic-bezier(0.22, 1, 0.36, 1)`) is automatically disabled under `@media (prefers-reduced-motion: reduce)`.
