# Meridian News — 1-Page Design Spec

**Reference Pattern:** Issuu Category Browse Layout (`issuu.com/categories/magazine/games`) adapted for a digital newsroom  
**Scope:** Open-access editorial news portal with Light & Dark themes and **zero authentication / sign-in / sign-up UI**  
**Container:** Centered `1216px` max-width (`24px` side padding desktop/tablet, `16px` mobile)

---

## 1. Visual & Theme System

| Token | Light Mode | Dark Mode (`[data-theme="dark"]`) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-page` | `#ffffff` | `#0c0e14` | Main page canvas |
| `--bg-surface` | `#ffffff` | `#141722` | Sticky header, cards, modals, footer |
| `--bg-surface-subtle` | `#f5f5f7` | `#1c2030` | Search pill, theme toggle, close buttons |
| `--bg-hero-top` | `#efeffd` | `#1c1a38` | Top of vertical hero gradient |
| `--bg-callout` | `#f4f3fd` | `#191832` | Hero stat badge & formats callout box |
| `--text-primary` | `#18181b` | `#f4f4f6` | Headlines, titles, primary controls |
| `--text-secondary` | `#52525b` | `#b4b7c5` | Subtitles, nav links, footer links |
| `--text-muted` | `#6b7280` | `#8b90a3` | Dates, read times, breadcrumbs |
| `--accent-indigo` | `#5e54ee` | `#8880ff` | Active pills, desk links, focus rings |
| `--accent-coral` | `#f3563f` | `#ff6952` | Brand target mark |
| `--border-subtle` | `#e4e4e7` | `#262a3b` | Dividers, header/footer rules, pills |

- **Typography:** `'Inter', 'Segoe UI', system-ui, sans-serif`; Hero `<h1>` `clamp(28px, 3.6vw, 40px)` (800), Section `<h2>` `21px` (700), Card Title `14px` (600, 3-line clamp), Metadata `12–12.5px`.
- **Theme Persistence:** Stored in `localStorage` (`meridian-theme`), initialized before first paint in `<head>` with `prefers-color-scheme: dark` fallback.

---

## 2. Page Structure (Top to Bottom)

1. **Sticky Header (`56px` height):** Coral brand mark + `meridian` wordmark, live search combobox (`max-width: 380px`), 5 topic shortcuts (`Read`, `World`, `Tech & AI`, `Markets`, `Climate`), and `Dark`/`Light` theme toggle (`<= 900px` collapses nav links into a slide-down drawer).
2. **Hero Banner:** Soft lavender-to-canvas vertical gradient with breadcrumbs (`Home / Read / News / Daily editions`), `Global Edition · Nov 25, 2026` pill, `<h1>` title, 2-line editorial deck, and live story-count badge.
3. **Trending Now (Carousel):** `12` portrait editorial cover cards (`152px` width, `152:212` aspect ratio, `6px` radius, `1px` border) with circular `<` / `>` scroll controls and right-edge gradient fade.
4. **Top Picks from the Newsroom (2×4 Strip):** `8` horizontal cards (`82px` left cover thumbnail + stacked headline, date, and desk link).
5. **Recently Filed (Carousel):** `12` portrait cards using the same horizontal scroll component.
6. **Explore News Stories (Catalog + Pagination):** `6`-column grid (`24` stories per page across `66` total stories), live filter indicator chip, and numbered pagination (`‹ Previous | 1 | 2 | 3 | Next ›`).
7. **Top Desk & Journalist Picks:** `6` bordered cards featuring `64px` circular SVG avatars, underlined desk/reporter name, story & reader stats, and a local `Follow` / `Following ✓` toggle (`localStorage` key `meridian-followed-desks`).
8. **Read News in Other Formats:** Rounded `--bg-callout` banner (`14px` radius) with `Morning newsletter →` and `Audio briefings →` preview triggers.
9. **Explore More Topics:** Wrapping flex cloud of `19` pill buttons (`border-radius: 9999px`) that filter the Explore grid.
10. **Footer:** `1px` top border, brand imprint + `3` link columns (`Newsroom`, `Formats`, `Resources`), legal/editorial standards bar, and `5` circular social links.

---

## 3. Responsive Grid & Interaction Rules

| Breakpoint | Explore Grid | Desk Cards | Top Picks Strip | Header Nav |
| :--- | :--- | :--- | :--- | :--- |
| **Desktop (`> 1120px`)** | `6` columns | `6` columns | `4` columns | Inline links |
| **Tablet (`<= 1120px`)** | `4` columns | `3` columns | `2` columns | Inline (`<= 900px` drawer) |
| **Mobile (`<= 680px`)** | `2` columns | `2` columns | `1` column | Drawer; wordmark hidden |

- **Interactive Reading:** Clicking any cover card opens the **Article Reader Modal** with full-size SVG cover art, topic pill, date, read time, byline, and multi-paragraph dispatch; clicking `Morning newsletter` or `Audio briefings` opens the **Format Preview Modal**.
- **Files:** `index.html` (markup), `styles.css` (layout & theme tokens), `data.js` (`66` stories, `19` topics, `6` desks, procedural SVG covers/avatars), `app.js` (state, filtering, pagination, theme & modals).
