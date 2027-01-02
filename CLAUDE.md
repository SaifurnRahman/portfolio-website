# SaifurHub portfolio — context for Claude Code

The website of SaifurHub, Saifur Rahman's ("Saif") brand studio, led by Saif with a small specialist team (video, UI/UX, motion). Never call it a one-person studio or say work is "built by one person". It sells launches for fashion & lifestyle brands (identity, website, AI ads). Visitors are international brand founders (US, UK, EU, AU, CA, UAE), so all site copy is in English.

## Before you start
1. Run `git pull origin main`. Work is also done from Claude on the web, which pushes straight to `main`.
2. Make sure `.env.local` exists. Copy `.env.example` to `.env.local` if it doesn't (the file is git-ignored).
3. Run `npm install`, then `npm run dev` (port 5173) and check every change in the browser.
4. When done, run `npm run build` (it must pass), then commit and `git push origin main`. Vercel deploys on its own.

## Current work
- The work-first redesign (`docs/REDESIGN.md`) is built. Home order: Hero → Showreel (studio intro film, `showreel` in portfolio.json) → ProofStrip → Cases (selected work, data `cases`) → Services (`offer`, `alsoFor` links to /studio) → Process (+ agency comparison) → About teaser (`#about`, `Studio.jsx` variant "teaser", links to /about) → Testimonials → Packages (quote only) → FAQ → Contact.
- Selected work lives in `portfolio.json` → `cases`. Add a case there; each has a cover and a `gallery` opened in the Lightbox. A case with `page` (e.g. `/work/lowtide`) links to its full case study instead.
- Case studies: route `/work/:slug` → `src/pages/CaseStudyPage.jsx`, content in `src/data/caseStudies.json`, assets in `public/work/<slug>/` (each image as .webp + .jpg, shown with <picture>). Each one gets its own HTML entry for SEO/OG (e.g. `lowtide.html`), a `vite.config.js` input, a `vercel.json` rewrite and a sitemap line. Lowtide's Snapshot timeline is `null` (hidden) until Saif gives the real number.
- **Lowtide Supply (the store), Fairish and Dalia Renwick are the three top projects and always stay above the samples** (Saif, 25 Dec 2026 and 2 Jan 2027). `components/FeaturedPair.jsx` sets the order per page: homepage = Lowtide full width, then Fairish + Dalia; `/work` All and Websites & apps = Dalia + Fairish, then Lowtide full width; "Fashion & lifestyle" = Lowtide + Fairish; /studio shows Dalia alone, after the showreel. Cards use `components/FeaturedCase.jsx`. Case pages: `/work/dalia-renwick` → `pages/DaliaCasePage.jsx` + `data/daliaCase.json`, `/work/fairish` → `pages/FairishCasePage.jsx` + `data/fairishCase.json`, `/work/lowtide-store` → `pages/LowtideStorePage.jsx` + `data/lowtideStore.json`; files in `public/work/<slug>/`, own HTML entries. `/work/lowtide` is the older brand case study (logo, labels, launch film); it is linked from the store page and its card is left out of the grids. All three are concepts: keep the Concept tag and the line that says the person, shop or brand is fictional. Live sites: https://lowtide-supply.vercel.app, https://fairish-dun.vercel.app and https://dalia-renwick.vercel.app.
- New logo is in the navbar and footer (`src/components/ui/Logo.jsx`). Old components (WhatIDo, SkillsSection, Marquee, About, ServicesSection) are no longer on the home page and can be deleted.
- `messages` also has `project_type`, `budget` and `brand_link` columns for the new contact form.

## Stack
- React 19 + Vite 7, Tailwind CSS 4 (`@tailwindcss/vite`), framer-motion, react-router 7, react-icons, lucide-react.
- Plain JavaScript (JSX), no TypeScript.
- Routes are in `src/Routes/Routes.jsx`: `/`, `/work`, `/work/:slug`, `/packages`, `/contact`, `/studio`, `/about`. `/contactSection` redirects to `/contact`.
- `/packages` (`PackagesPage.jsx`, data `packagesPage`) and `/contact` (`ContactPage.jsx`, data `contactPage`) serve both audiences with tabs (`?type=fashion|studio`, fashion is the default). Packages: the 3 fashion packages (`PackageCards` from `PricingSection.jsx`) or the 4 studio services as "Custom quote" (no studio prices exist yet; never invent them). Contact: the fashion form (`ContactSection` with `heading={false}`) or `StudioForm`. On /studio the nav and footer links for Work, Services, Process, Packages and Contact use each link's `studioHref` (`src/lib/navHref.js`), so they open the studio version. Own HTML entries `packages.html`, `contact.html` + rewrites.
- `/work` (`src/pages/WorkPage.jsx`, data `workPage`) is the full portfolio for both audiences: every `cases` item plus the `studioPage.work` projects not already in `cases`, with filter tabs All / Fashion & lifestyle / Websites & apps / Reels & video edits (`?type=fashion|web|reels`), then the "More work" archive (`Projects.jsx`, moved off the homepage in Dec 2026). The homepage work section links to `/work`, the /studio work section to `/work?type=web`. Own HTML entry `work.html` + `/work` rewrite. `/aboutSection` and `/team` redirect to `/about`.
- `/about` (`src/pages/AboutPage.jsx`, data `aboutPage`, `founder`, `team`) is the founder + team page, shared by both audiences. It has its own HTML entry `about.html` (wired in `vite.config.js`, `/about` rewrite in `vercel.json`). The homepage and /studio show a short teaser (`<Studio variant="teaser" />`) linking to it. Page SEO tags are set by `src/lib/useSeo.js`.
- `/studio` (`src/pages/StudioPage.jsx`, data `studioPage` in portfolio.json) is the page for speakers, coaches, creators, podcast hosts, gyms and growing brands. Every section pushes to one action: the free mockup form (`#free-mockup`, `components/studio/MockupForm.jsx`, saves to `messages` with source studio and emails). Sections: hero like the homepage (headline and buttons, then the film below in the shared `Showreel` player: `public/studio/showreel-16x9-sound.mp4`, phone `showreel-16x9-mobile-sound.mp4`, poster `showreel-poster.jpg`), who we work with, problems (strike-through), services (images `public/studio/work-*.webp/.jpg`, placeholders), packages (Website $300, Content Pack $150 for 5 reels, Monthly $400/month), how it works (terminal), FAQ, contact strip (Book a call, LinkedIn, email; no Instagram on this page). `studioPage.calendly` stays null: Saif does not use a booking calendar (confirmed Dec 2026), so "Book a call" opens WhatsApp. No fashion wording there. Own HTML entry `studio.html`. Navbar and footer CTAs go to `#free-mockup` on that page.
- /studio reels (`components/studio/ReelCarousel.jsx`, data `studioPage.reels`, after Dalia): a curved row that turns by itself, muted; tapping the front reel turns sound on, stops the turning and shows a timeline. Add a reel: `<name>.mp4` (540x960), `<name>-m.mp4` (360x640, phones), `<name>-hd.mp4` (720x1280, full screen), `<name>.webp/.jpg` in `public/studio/reels/` plus one line in `reels.items`. The same list fills the "Reels & video edits" tab on /work (`?type=reels`, `components/ReelGrid.jsx`), where a click opens a reel full screen. They are demo edits of other creators' footage: keep the note that says so.
- Navbar has a Brands / Studio switch (`components/ui/ModeSwitch.jsx`): two real links, `/` and `/studio`, the orange knob slides first, then the page changes with a view transition.
- Nav order: Work (`/work`) · Services · Process · Packages (`/packages`) · About (`/about`) · Studio (`/studio`) · Contact (`/contact`). Hash links go through the router; `HashScroller` in Root scrolls to them after navigation.

## Hosting (changed 30 Nov 2026)
- **Vercel** is the main host: project `saifurhub` → **https://saifurhub.com** (custom domain, Vercel DNS, verified 30 Nov 2026; also https://saifurhub.vercel.app). Every push to `main` deploys production.
- `vercel.json` sends every route to `index.html` so SPA routes work when opened directly. Keep it.
- The Vercel project has two environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- The old **Cloudflare Pages** site (saifurhub.pages.dev) still builds from `main`. It has no Supabase env vars, so it shows the JSON fallback data and the contact form falls back to WhatsApp. It is waiting to be retired.

## Data and database (Supabase, added 30 Nov 2026)
- Supabase project: `saifurhub-portfolio` (ref `eoidncwtqxgczwvjlrpi`, region eu-west-2).
- `src/lib/supabase.js` is a tiny REST client built on `fetch`, with no supabase-js dependency.
- `src/lib/useContent.js` provides the `useContent('projects' | 'testimonials')` hook. It loads rows from Supabase and caches them. If Supabase is unreachable, or the env vars are missing, it falls back to `src/data/portfolio.json`.

| Table | Used by | Access for visitors |
|---|---|---|
| `projects` (title, category, description, image, tech[], live_url, github_url, sort_order, published) | `WebProjects.jsx`, project counts in `Projects.jsx` and `pages/AboutSection.jsx` | read only, `published = true` |
| `testimonials` (name, role, content, rating, project, sort_order, published) | `TestimonialsSection.jsx` | read only, `published = true` |
| `messages` (name, email, subject, message, is_read, created_at, `source` fashion/studio, plus studio fields phone, company, industry, needs[], timeline, reference_links, heard_from) | contact form in `pages/ContactSection.jsx` (source fashion) and `components/studio/StudioForm.jsx` (source studio) | insert only (cannot read) |

- Row Level Security is on for all three tables. Never weaken it, and never put a service-role or secret key in frontend code. The publishable key is meant to be public.
- To add a project or review, add a row in Supabase. No code change is needed. Keep `portfolio.json` roughly in sync, because it is the fallback.
- The contact form saves the message to `messages` and, at the same time, emails it to `contact.email` through FormSubmit (`src/lib/notify.js`, no key needed). If both fail, it opens WhatsApp with the message already written, so no lead is lost.
- Everything else (studio, founder, team, services, pricing, faq, work/branding galleries, skills, socials, contact details) still comes from `src/data/portfolio.json`.

## Content rules
- Testimonials must be **real client reviews** (from Fiverr), quoted word for word with the original grammar, credited by handle and country as "Client · Country". The old fake reviews ("Alex Morgan", "Sarah Jenkins"…) were removed on purpose. Never add invented ones.
- Sell the outcome (a launched brand), never "AI" or the tools.
- Voice: confident, short, specific, founder-to-founder. No buzzwords ("synergy", "elevate", "cutting-edge").
- Email is `saifurrahman24to7@gmail.com` (letter "o", confirmed by Saif). Phone/WhatsApp: `+880 1822-690061`. Instagram: `@saifurhub` (DM the word "AUDIT" to start; not the personal saif_chowdhury02 account).
- Every case in `cases` that is self-initiated has `"concept": true` and shows a "Concept" tag. All current cases are concepts; only real client work may go without it.
- Prices: show **starting prices only** ("Starting from": Launch Kit $300, Brand Launch $900, Full Launch $1,500), always framed as flexible and negotiable. Never show floors or discounts.
- Don't link to Fiverr anywhere on the site (Saif's request). Stats can mention reviews, but not the platform.
- Stats (confirmed by Saif): 1,500+ projects delivered and 1,100+ client reviews on Fiverr, designing since 2021.

## Brand
- Colors: accent orange `#F97316`, background near-black `#130F0B` (depth `#1B120A`), headings cream `#F0EAE4`, body warm grey `#A39A92`, lines `#2B231E`.
- Default theme: phones (<768px) start in light, larger screens follow the system setting; a saved toggle choice always wins (inline script in `index.html`).
- Theme tokens live in `src/index.css` (`--color-accent`, `--color-fg`…). Use the tokens and Tailwind classes (`text-accent`, `bg-card`, `border-line`), not hard-coded hex values.
- Fonts: Instrument Serif for display headlines (italic + orange to highlight one word), Manrope for body and UI, JetBrains Mono for small labels and numbers. Bricolage Grotesque was tried for headings on 25 Dec 2026 and reverted the same day at Saif's request.
- Homepage hero: "your brand on a hoodie" (`Hero.jsx` + `hero/hoodieEngine.js`, plain WebGL, image `public/hero/hoodie.webp`, print fonts in `public/fonts/`). "Start with this look" fills the contact form via `lib/prefill.js`. Analytics events go through `lib/track.js` (Vercel Web Analytics script in every HTML entry).
- Style: dark, premium, editorial. Big serif headlines, one orange accent, pill buttons, thin lines, plenty of space. Light and dark themes both exist (`ThemeToggle`), so check both.

## Logo (final, Nov 2026)
- Symbol: an orange "S" made of one thick ribbon whose top end becomes an up-right arrow ("we launch brands").
- Lockup: the symbol, then "SAIFUR / HUB" stacked in Montserrat ExtraBold, a thin vertical divider, then "Brand Studio" in Montserrat Medium on two lines.
- Wordmark color: cream `#F0EAE4` on dark backgrounds, near-black `#130F0B` on light backgrounds. The symbol is always orange `#F97316`.
- Icon, favicon and profile picture: the S-arrow alone, orange on a near-black circle.
- Rules: never recolor the symbol, never add outlines, shadows or gradients, never stretch it, and keep clear space equal to the S stroke width on every side. The old swoosh logo (`src/assets/logo.png`, `saifurhub-icon.webp`) is retired.
- Logo kit files (each as SVG + PNG): `saifurhub-logo-dark`, `saifurhub-logo-light`, `saifurhub-logo-cream-transparent`, `saifurhub-logo-black-transparent`, `saifurhub-icon-profile`, `saifurhub-symbol-orange`. They are in `public/brand/`; use the SVGs. Switch the logo with the theme (cream version on dark, black version on light). Regenerate `public/favicon-32.png`, `favicon-64.png` and `apple-touch-icon.png` from the icon.

## Working rules
- Keep changes small and focused. Don't rewrite sections that work.
- Images for the portfolio galleries live in `public/work/{branding,motion,social,video,web}`.
- After visual changes, check mobile (≈375px) and desktop, in both themes.
- Write commit messages in plain English describing what changed.

## SEO
- `public/sitemap.xml` lists `/`, `/work`, `/packages`, `/contact`, `/studio`, `/about`, `/work/lowtide-store` and `/work/lowtide`; add new pages there. `public/robots.txt` points to it.
