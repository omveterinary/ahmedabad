# Om Veterinary Hospital: Website Improvement Plan

A review of `index.html`, `styles.css` and `script.js` as of commit `1f28636`.
Each item says what is wrong now, what to change, and where in the code it lives.

**Priority key:** 🔴 Fix first (bug or trust/conversion gap) · 🟠 High value · 🟢 Polish

> **Status (22 Dec 2026):** the site has been rebranded to the official logo. The theme is now gold `#C49A2C` with warm charcoal and cream, set in Montserrat, so the teal/coral values quoted below are historical. Done: 1.1–1.4, 2.1–2.5 (except branch phone numbers), 3.1–3.5 (except image fade-on-load), 4.1 (Dr Greeshma Patel), 4.9, 4.10 (except geo), 5 and the 6 map facade.
> **Still open (needs hospital input):** 4.2 WhatsApp, 4.3 vaccination and other services, 4.4 reviewer names and a stronger third review, 4.5 emergency policy, 4.6 landmark/parking/lift/fees, 4.7 extra FAQs, 4.8 Gujarati, a real photo of the doctor (replace the logo mark in the doctor card), and WebP images.

Items marked **[needs hospital input]** need facts from the hospital before they can be written. Don't make these up.

---

## 0. Summary: the top 10

| # | Item | Area | Priority |
|---|------|------|----------|
| 1 | Dark-mode overrides miss users whose OS is set to dark (white text on light teal) | Theme | 🔴 |
| 2 | There's no doctor or team section, which is the biggest trust gap for a vet site | Content | 🔴 |
| 3 | No WhatsApp contact, though most Indian pet parents book that way | Content | 🔴 |
| 4 | Coral button and kicker text fall just short of WCAG AA contrast | Theme | 🔴 |
| 5 | Emoji icons render differently on every OS and clash with the SVG icons | Design | 🟠 |
| 6 | Vaccination, the most-searched vet service, isn't listed | Content | 🟠 |
| 7 | Reviews are anonymous, and one is weak ("Any time service available, staff and dr.") | Content | 🟠 |
| 8 | Cards reveal all at once; only the gallery staggers | Animation | 🟠 |
| 9 | FAQ, mobile menu and lightbox open and close with no transition | Animation | 🟠 |
| 10 | The Google Map iframe loads on every visit; a click-to-load facade would avoid that | Performance | 🟢 |

---

## 1. Theme

### 1.1 🔴 Dark-mode overrides only work with the toggle, not with the system setting

The dark tokens are defined twice: under `:root[data-theme="dark"]` and under `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }`. But five component overrides are written **only** for `[data-theme="dark"]`:

| Line | Rule | What breaks for a visitor whose OS is in dark mode |
|------|------|----------------------------------------------|
| `styles.css:70` | `.topbar` background | Top bar becomes `#3BA99D` with white text. Low contrast. |
| `styles.css:167` | `.facilities` background | Whole Facilities section becomes light teal `#4FC1B5` with **white text**. Hard to read. |
| `styles.css:210` | `.open-status.is-open` colour | "Open now" stays dark green on a dark background |
| `styles.css:224` | `.badge` text colour | "You are here" badge: white text on light teal |
| `styles.css:276` | `.chip.active` text colour | Active gallery filter: white text on light teal |

Most first-time visitors never press the toggle, so they get the broken version.

**Fix:** stop duplicating, and drive everything from tokens. Add the missing values as tokens so the components never need a dark-specific rule:

```css
:root {
  /* existing … */
  --on-teal: #FFFFFF;          /* text on teal fills */
  --band: #0E5E5A;             /* facilities band */
  --topbar: #0B4C49;
  --success: #1F8A55;
}
:root[data-theme="dark"] { /* existing … */ --on-teal: #0F1717; --band: #0F3B38; --topbar: #0B3533; --success: #5AD08F; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { /* same dark values */ }
}

.topbar { background: var(--topbar); }
.facilities { background: var(--band); }
.badge, .chip.active { color: var(--on-teal); }
.open-status.is-open { color: var(--success); }
```

To keep the two dark blocks from drifting apart again, keep the dark values in one place. For example, write a single block and leave a comment saying "keep in sync", or move to `light-dark()` once the browsers your visitors use support it (Chrome 123+, Safari 17.5+).

### 1.2 🔴 Contrast of coral

- `--coral #E4572E` with white button text is about **4.4:1**. That fails AA (4.5:1) at `.95rem` weight 600.
- `.kicker` coral at `.8rem` on `--bg #FBF8F3` is about **4.1:1**, which also fails.

**Fix:** keep the coral hue and darken it a little for text use:

```css
--coral: #D2491F;        /* buttons: about 5:1 with white */
--coral-hover: #B93E19;
--coral-text: #C2431C;   /* kickers, closed status, <em> in hero */
```

In dark mode, use a lighter coral for text (e.g. `#FF7A52`) so the kicker stays readable on `#0F1717`.

### 1.3 🟠 Hard-coded colours to tokenise

These skip the token system and won't follow theme changes:
`#CF4A23` (button hover), `#1F8A55` / `#22A565` (open status), `#D4EAE7` / `#C4DFDB` (facility text), `#0B2624` (footer), `#0E5E5A` in `.btn-light` and the CTA gradient, `rgb(30 42 42 / .06)` shadows on gallery tiles.

Gallery tile shadows (`styles.css:281-282`) use a light-mode shadow colour, so they almost vanish in dark mode. Use `var(--shadow)` or a `--shadow-lg` token.

### 1.4 🟢 Smaller theme items

- **`theme-color` meta** is light-only. Add `<meta name="theme-color" content="#0F1717" media="(prefers-color-scheme: dark)">`.
- **System theme changes** aren't followed live. If the visitor hasn't picked a theme, listen to `matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeBtn)` so the toggle icon and label stay correct.
- **Hero illustration** uses fixed colours. It looks fine in dark mode, but the ground shadow (`#0E5E5A` at `.12`) disappears. Use `currentColor` with `color: var(--teal)` on the SVG.
- **Type scale:** sizes like `.78rem`, `.8rem`, `.82rem`, `.85rem`, `.88rem`, `.9rem`, `.92rem`, `.93rem` and `.95rem` are all in use. Collapse them to a 5-step scale (`--fs-xs .8rem`, `--fs-sm .9rem`, `--fs-base 1rem`, `--fs-lg 1.125rem`, `--fs-xl 1.25rem`) for a calmer rhythm.
- **Radius scale:** 14, 16, 18, 20 and 28px are mixed. Use 3 tokens: `--r-sm 12px`, `--r 20px`, `--r-lg 28px`.

---

## 2. Design and layout

### 2.1 🟠 Replace emoji icons with one SVG icon set

The services (`index.html:186-226`) and hero float cards use emoji (🐶 🔬 🩻 ❤️ 🏥 📱 🦴). Windows, Android and iOS each draw them differently, and they sit next to clean stroked SVG icons in the strip and buttons. The result looks unplanned.

**Fix:** draw all nine service icons as 24×24 stroked SVGs (`stroke-width: 2`, round caps), the same style already used in `.strip-icon`. Colour them `var(--teal)` on the `--teal-50` tile. Add `aria-hidden="true"`. At the moment screen readers announce "dog face", "microscope" and so on before every heading.

### 2.2 🟠 Use the real photos higher up the page

The hero uses a cartoon dog and cat, and the first real photo appears only in Facilities. For a hospital, a real photo is the strongest proof the place exists and is clean.

Options, from least to most change:
1. Keep the illustration and add a small stacked-photo card (reception and OT) as a third float card.
2. Split the hero: a real photo (reception or examination room) in a rounded blob mask, with the illustrated pets peeking from the corner.
3. Use a full-bleed photo hero with a gradient overlay. This is the most "premium" option, but you lose the friendly tone.

Recommendation: **option 2**. It keeps the brand's warmth and adds credibility.

### 2.3 🟠 Section background rhythm at the bottom of the page

Top of the page alternates nicely (bg → surface → bg → teal band → surface → bg → surface-2). Then **Visit → Branches → FAQ** all sit on the same `--bg`, and Branches has `padding-top: 0`. The bottom third reads as one long block.

**Fix:** put Branches on `--surface-2` with normal padding, or merge Branches into the Visit section as a row under the map.

### 2.4 🟠 Facilities list: icons instead of 01–06

The numbers `01`–`06` suggest an order or steps that doesn't exist. Use small icons (X-ray, waveform, flask, heart-pulse, scalpel, bag) in sun-yellow on the teal band. Better still, give each facility a tiny photo thumbnail linking into the gallery lightbox.

### 2.5 🟢 Other layout items

- **Navigation:** seven links plus two buttons crowd at 900–1100px widths. Drop "Why us" from the nav (it's not a destination people look for) or switch to the hamburger at 1024px.
- **Active nav link (scrollspy):** highlight the section currently in view. You can reuse the existing IntersectionObserver.
- **Hero facts:** the three chips have unequal widths. Give them `flex: 1 1 0` and a minimum width, or use a 3-column grid on desktop.
- **Why-us cards:** cards 1 and 4 both use teal on top. Give card 4 a fourth accent, or use an icon plus a neutral border on all four for consistency.
- **Branch cards** are dead ends. Add a phone number and a "Directions" link to each [needs hospital input].
- **Footer** has no quick links. Add Services, Gallery, Visit and FAQ so long-scroll visitors can jump back.
- **Mobile sticky "Call now"** covers the bottom-centre of whatever is behind it, including the FAQ text and the map. Hide it while the CTA section or footer is on screen (IntersectionObserver), or make it a two-button bar: **Call | WhatsApp**.
- **Lightbox controls** use the text glyphs `×`, `‹` and `›`, which sit off-centre in some fonts. Use SVG chevrons and an X.
- **Back-to-top** button: add one for the long mobile scroll.

---

## 3. Animation and interaction

What's already good: the reduced-motion rule is global, the gallery stagger is well done, and hover lifts are consistent. The items below build on that.

### 3.1 🟠 Stagger the card reveals

Services (9 cards), Why-us (4), Reviews (3) and Branches (3) each have `.reveal` on every card, so a whole row fades in at once. Reuse the gallery's `--i` pattern:

```js
document.querySelectorAll(".services-grid, .why-grid, .review-grid, .branch-grid").forEach(function (g) {
  Array.prototype.forEach.call(g.children, function (el, i) { el.style.setProperty("--i", i % 3); });
});
```
```css
.js .reveal { transition-delay: calc(var(--i, 0) * 80ms); }
```
(`i % 3` restarts the delay on each row so the last card in a 9-card grid isn't kept waiting.)

### 3.2 🟠 Hero entrance on load

The hero is the only section without motion. Add a short one-time sequence: eyebrow, then h1, lead, buttons and fact chips, each offset 80ms, 500ms ease-out, translateY 12px. The illustration fades and scales in from 0.96. Keep the total under about 900ms so it never delays reading.

### 3.3 🟠 Smooth open/close for FAQ, menu and lightbox

- **FAQ `<details>`:** the content currently pops in. In modern Chromium you can use pure CSS:
  ```css
  :root { interpolate-size: allow-keywords; }
  .faq details::details-content { block-size: 0; overflow: hidden; transition: block-size .3s ease, content-visibility .3s allow-discrete; }
  .faq details[open]::details-content { block-size: auto; }
  ```
  Other browsers just snap open, which is fine as a fallback.
- **Mobile menu** toggles `display`. Switch to `opacity` plus `translateY(-8px)` with `visibility`, about 200ms.
- **Lightbox:** fade the backdrop in (200ms) and scale the image from .96. When you go to the next or previous photo, cross-fade instead of swapping `src` straight away. Preload the next and previous full-size images so the swap is instant.

### 3.4 🟢 Gallery

- **Filter exit:** hidden tiles disappear instantly and only the entering ones animate. Fade the outgoing tiles first (150ms), then hide them.
- **Swipe in the lightbox** on touch devices (pointer events, threshold of about 50px). Mobile users expect it.
- **Image load:** start each tile with a blurred low-quality placeholder colour (`background: var(--surface-2)` is already there) and fade the image in on `load`.

### 3.5 🟢 Micro-interactions

- **Theme toggle:** rotate the sun and moon icons (180° plus fade) when they swap, and use the View Transitions API (`document.startViewTransition`) for a smooth colour change across the whole page instead of only `body`.
- **Count-up** on the "4.9 ★ / 102 reviews" numbers when the hero facts first come into view. This is subtle and should run once.
- **Open-status dot:** make the green "Open now" dot pulse, reusing the existing `pulse` keyframes, so it feels live.
- **Phone buttons:** a small one-time "ring" wiggle on the phone icon when the button is hovered.
- **Pause infinite loops** (`morph`, `bob`, `pulse`) when the hero is off screen, using `animation-play-state: paused` from an observer. This saves battery on phones.

---

## 4. Content

### 4.1 🔴 Add the doctors and team [needs hospital input]

This is the most important missing piece. Pet parents choose a vet, not a building. Add a **"Meet the doctors"** section after Why-us with:
- A photo for each doctor (a real one, not stock)
- Name, qualification (B.V.Sc & A.H., M.V.Sc, …), years of experience and special interests (surgery, dermatology, …)
- One personal line ("Has two indie dogs of her own…")
- Optionally, a support-staff group photo

### 4.2 🔴 Add WhatsApp [needs hospital input: is 097128 07771 on WhatsApp?]

In India, WhatsApp is the default way to book and to send photos of a symptom. Add:
- A WhatsApp button next to every "Call" button in the hero, Visit and CTA sections
- A two-button mobile bar: **Call | WhatsApp**
- A pre-filled message link: `https://wa.me/919712807771?text=Hi%2C%20I%27d%20like%20to%20book%20a%20visit%20for%20my%20pet.`

### 4.3 🟠 Services: fill the gaps [needs hospital input for each]

Add only what the hospital really offers:
- **Vaccination & deworming**. This is the top vet search term and it's missing. Include a simple puppy and kitten vaccination schedule table, which is useful content for both visitors and search engines.
- **Spay & neuter (sterilisation)**
- **Dental care**, **grooming**, **boarding/hospitalisation (IPD)**, **pet microchipping** and **health certificates for travel**, where offered

Also fix the copy:
- "Puppy & kitten care": the description mentions only puppies. Change it to *"First check-ups, vaccinations, growth monitoring and guidance for new puppy and kitten parents."*
- Consider grouping 12+ services into tabs: **Preventive · Diagnostics · Surgery · At home & online**

### 4.4 🟠 Reviews: make them believable

- Add the **reviewer's first name and last initial**, **pet name or type**, and **month/year** for each, taken from the public Google review.
- Replace *"Any time service available, staff and dr."*. It's grammatically weak and suggests 24/7 service, which the hours don't support. Pick a longer, specific review that mentions a treatment outcome.
- Show 6 reviews in a horizontal scroll-snap carousel on mobile instead of 3 stacked cards.
- Add a "Write a review" link (the Google review URL from the Business Profile) for happy clients.

### 4.5 🟠 Clarify the emergency policy [needs hospital input]

The site sends mixed signals:
- Top bar: "Pet emergency? Call before you travel"
- One review: "Any time service available"
- Visit note: "For an emergency outside these hours, call first"
- FAQ doesn't answer "Do you handle emergencies at night?"

Decide on one clear statement (e.g. *"Emergencies during open hours: come straight in, calling ahead helps. After hours: call 097128 07771, and the on-call doctor will advise."*) and use it in the top bar, the Visit section and a new FAQ entry.

### 4.6 🟠 Visit information people actually need

- **Landmark:** "Near ___ / opposite ___". Ahmedabad directions are given by landmarks. [needs hospital input]
- **Parking** availability [needs hospital input]
- **Floor:** "103" suggests the first floor. Is there a lift? This matters for big or old dogs. [needs hospital input]
- **Consultation fee range** or "Call for fees" [needs hospital input]
- **What to bring:** previous reports, vaccination card, a leash or carrier for cats, a fasting note before surgery or blood tests

### 4.7 🟠 More FAQ entries

Suggested questions, with answers to come from the hospital:
- Do you handle emergencies at night?
- What is the consultation fee?
- What vaccinations does my puppy or kitten need, and when?
- Should my pet fast before a blood test or surgery?
- How long does recovery take after sterilisation?
- Can I stay with my pet during treatment?
- Which payment methods do you accept (UPI, card, cash)?

### 4.8 🟢 Language

Most Ahmedabad pet parents are comfortable in English, but adding **Gujarati** (and optionally Hindi) widens your reach, especially to older family members. Start small: a toggle that switches the hero, services headings, hours and FAQ. A full `/gu/` copy of the page is better for search.

### 4.9 🟢 Copy polish

- Hero button "Book a visit: 097128 07771". On desktop, where you can't tap to call, show "Call 097128 07771" and keep "Book a visit" for mobile, or add the WhatsApp option.
- "Ultramodern facilities, so you don't run between labs." "Ultramodern" is a cliché. Try *"Tests, imaging and surgery under one roof, so you don't run between labs."*
- The title tag says "Jodhpur" alone, which also names a city in Rajasthan. Use "Jodhpur, Ahmedabad" there too: `Om Veterinary Hospital | Dogs & Cats Hospital in Jodhpur, Ahmedabad`.
- Add a short **"Our story"** line: when the Ahmedabad branch opened and how many pets you've treated. [needs hospital input]
- The Instagram CTA could show the latest 4–6 posts as a strip (static images you update by hand, so there's no third-party script).

### 4.10 🟢 SEO and structured data

Add to the JSON-LD (`index.html:28-49`):
- `"url"`, `"image"` (social-preview and facility photos), `"logo"`, `"priceRange": "₹₹"`
- `"geo": { "@type": "GeoCoordinates", "latitude": …, "longitude": … }` [needs hospital input or Google Maps pin]
- `"hasMap"` with the Maps link
- `"medicalSpecialty"` / `"availableService"` list
- Add a separate **`FAQPage`** schema built from the FAQ section
- Don't add `aggregateRating` for your own business. Google ignores self-served review markup for local businesses and can treat it as spam.

---

## 5. Accessibility

- 🔴 **Service emoji** are read aloud. Add `aria-hidden="true"` (fixed automatically if you switch to SVGs as in 2.1).
- 🟠 **Star ratings** use `aria-label` on a plain `<div>` (`index.html:333`), which many screen readers ignore. Add `role="img"`.
- 🟠 **Lightbox is inside `<main>`** (`index.html:285`). Move it to just before `</body>`, then set `inert` on `<main>`, the header and the footer while it's open. That's more robust than the manual Tab trap in `script.js:143-147`.
- 🟠 **Mobile menu** doesn't close on an outside tap, and focus doesn't move into it when it opens. Focus the first link on open and close the menu on an outside click.
- 🟢 **Hours table** has `aria-label` but no `<caption>`. A visually hidden caption is better supported.
- 🟢 **Focus ring** is sun-yellow `#F2C14E`. On white surfaces it's only about 1.7:1. Add a dark inner ring: `outline: 3px solid var(--sun); box-shadow: 0 0 0 5px var(--text);`, or use teal on light surfaces.

---

## 6. Performance

- 🟢 **Map iframe** (`index.html:384`): Google Maps embeds weigh about 500KB+ of scripts even with lazy loading. Show a static map image or a styled placeholder with a "Show map" button that injects the iframe on click.
- 🟢 **Images:** serve WebP/AVIF via `<picture>` with a JPG fallback. That cuts about 30–50% from the gallery. Add `srcset` so phones get the thumbnail-sized image in the facilities block.
- 🟢 **Fonts:** Fraunces is loaded only for headings. Subset to Latin, and add `<link rel="preload">` for the heading font file to avoid a font swap flash in the hero h1.
- 🟢 **Cache-busting** with `?v=3` is manual. Bump it on every CSS/JS change, or rename files with a hash if a build step is ever added.

---

## 7. Suggested order of work

1. **Day 1, bugs and quick wins:** 1.1 dark-mode fix, 1.2 contrast, 5 accessibility fixes, the 4.9 copy edits.
2. **Collect from the hospital:** doctor details and photos, WhatsApp confirmation, the full service list, the emergency policy, landmark, parking, lift and fees. (One short call or a WhatsApp form will cover all of it.)
3. **Week 1, content:** doctors section (4.1), WhatsApp (4.2), services (4.3), reviews (4.4), visit info (4.6), FAQ (4.7), schema (4.10).
4. **Week 2, design:** SVG icons (2.1), hero photo (2.2), section rhythm (2.3), facilities icons (2.4), nav and footer (2.5).
5. **Week 2, animation:** staggers (3.1), hero entrance (3.2), smooth FAQ, menu and lightbox (3.3), then the polish items.
6. **Later:** Gujarati version (4.8), performance items (6).
