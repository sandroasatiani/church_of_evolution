# Church of Evolution — Website

> *"Founded four billion years ago. Officially registered in 2023."*
> *"Rejected in the Darwin Year. Founded anyway."*
> **We are part of the current.**

A static-first, photorealistic, Three.js + GSAP ScrollTrigger website for **Church of Evolution**, an art project by **Dr. Karl Friehs**.

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Deploying to GitHub Pages (Demo for Karl)

This repository includes a ready-to-use GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically sets the correct `BASE_PATH` for your repository name.

1. Initialize Git and push to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial Church of Evolution site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow runs automatically and publishes your live demo at:
   `https://<your-username>.github.io/<your-repo-name>/`

---

## Replacing Karl's Portrait & Signature

- **Logo (already vectorized from Karl's business card):**
  - Dark background: `public/images/coe-logo.svg`
  - Light certificate paper: `public/images/coe-logo-light.svg`
- **Karl's Portrait Photo (Section 3.6):**
  - Replace `public/images/founder-karl.webp` with Karl's real portrait photo (recommended 4:5 portrait, ~960px wide). The site's golden lighthouse rim-lighting overlay applies automatically.
- **Karl's Scanned Signature (Section 3.5 Certificate):**
  - Replace `public/images/karl-signature.svg` (or update the filename in `src/scripts/certificate-pdf.ts`) with Karl's scanned transparent signature.

---

## Editing Texts & Adding Languages

All copy for **English (`en`)** and **German (`de`)** lives in a single file:

- `src/i18n/translations.ts`

### To edit existing text
Edit any string inside `translations.en` or `translations.de` in `src/i18n/translations.ts` and rebuild.

### To add a new language (e.g. Georgian `ka`)
1. In `src/i18n/translations.ts`, extend the type: `export type Lang = 'en' | 'de' | 'ka';` and duplicate the `en` block as `ka` with your translated copy.
2. In `src/pages/index.astro`, add a button inside `.lang-switch`:
   ```html
   <button type="button" class="lang-btn" data-lang="ka" aria-pressed="false">KA</button>
   ```
3. In `src/scripts/main.ts`, allow `'ka'` in the language switcher check and add a year-counter format rule in `formatYearCounter`.
*(Noto Sans already includes full Georgian, German, and Latin character coverage.)*

---

## Source Image Generation Prompts

All photorealistic assets in `public/images/` were generated with a unified 35mm documentary night aesthetic (deep navy `#0d1320`–`#141c2e`, warm golden light `#f2c230`, subtle film grain, 16:9, no text) and optimized to WebP:

- **`hero-lighthouse.webp`** (72 KB): *Photorealistic night photograph, lone white-and-dark striped lighthouse on a dark rocky headland, calm black sea, thin sea mist, a warm golden glow radiating from the lantern room and softly illuminating the mist, dense star field, deep navy sky (#0d1320), cinematic, 35mm lens, low key lighting, subtle film grain, 16:9, no text.*
- **`stage-1-human.webp`**: *Photorealistic profile portrait of an adult human standing in darkness, facing left, half lit by a warm golden light beam (#f2c230) from the right, deep navy background (#0d1320), cinematic low key lighting, Gregory Crewdson twilight mood, documentary realism, 35mm lens, subtle film grain, 16:9, no text.*
- **`stage-2-ancestor.webp`**: *Photorealistic chimpanzee-like early hominid ancestor in profile facing left, knuckle-walking pose, standing in darkness, half lit by a warm golden light beam (#f2c230) from the right, deep navy background (#0d1320), nature documentary realism, 35mm lens, subtle film grain, 16:9, no text.*
- **`stage-3-tetrapod.webp`**: *Photorealistic early tetrapod like Tiktaalik crawling out of shallow dark water onto a wet muddy shore at night, lit by a warm golden light beam (#f2c230) from the right, low mist on the water, deep navy darkness (#0d1320), paleontology nature documentary realism, 35mm lens, subtle film grain, 16:9, no text.*
- **`stage-4-cell.webp`**: *Photorealistic microscope-style photograph of a single glowing primordial living cell floating in dark deep-sea water, warm golden bioluminescent light (#f2c230) glowing at its centre, tiny suspended organic particles around it, deep navy background (#0d1320), scientific macro documentary realism, shallow depth of field, subtle film grain, 16:9, no text.*
- **`stage-5-tree-of-life.webp`**: *Photorealistic dark-field cinematic scientific visualization of a vast luminous Tree of Life emerging from a single glowing point at the bottom and branching outward into delicate golden light filaments (#f2c230) like bioluminescent mycelium and cosmic rivers against deep navy darkness (#0d1320), subtle volumetric mist, awe-inspiring, 35mm cinematic look, subtle film grain, 16:9, no text.*
- **`faith-worldview.webp`**: *Photorealistic night nature documentary photograph of an ancient moss-covered oak tree root and a cluster of quiet wild forest mushrooms with a blackbird perched nearby in shadow, illuminated by a single warm golden beam of light (#f2c230) cutting through dark twilight mist, deep navy shadows (#0d1320), 35mm lens, shallow depth of field, subtle film grain, 16:9, no text.*
- **`faith-dao.webp`**: *Photorealistic flowing mountain stream and low mist drifting over dark mountains at deep blue hour, a warm golden light (#f2c230) gently touching the moving water, calm and meditative, deep navy shadows (#0d1320), 35mm lens, subtle film grain, 16:9, no text.*
- **`faith-ethics.webp`**: *Photorealistic close-up documentary photograph of an open human hand gently cradling a fresh green oak leaf in deep twilight darkness, illuminated by a warm golden beam of light (#f2c230) from the side, everything outside the light falling into deep navy shadow (#0d1320), shallow depth of field, 35mm lens, subtle film grain, 16:9, no text.*
- **`faith-ritual.webp`**: *Photorealistic cinematic night photograph of a glowing brass-and-glass lighthouse Fresnel lens casting a warm golden beam (#f2c230) across a quiet dark stone observatory overlooking a calm navy-black sea, Gregory Crewdson twilight mood, deep navy shadows (#0d1320), 35mm lens, subtle film grain, 16:9, no text.*
- **`certificate-paper.webp`**: *Photorealistic flat overhead scan of warm off-white archival cotton paper (#f7f2e7), very subtle natural paper fibres and deckle grain, completely even flat lighting, no shadows, no vignette, no borders, no text, landscape A4 aspect ratio.*
