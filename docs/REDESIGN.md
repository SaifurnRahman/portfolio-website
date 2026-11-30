# Redesign plan: work-first site for fashion & lifestyle brands

Status: approved direction, not built yet. Build it in the phases below, one phase per commit. Run `npm run build` and check mobile (≈375px) and desktop, in both themes, before every push.

## Goal
A founder opens the site and within 10 seconds knows three things:
1. SaifurHub launches fashion & lifestyle brands (identity, website, ads).
2. This is what the output looks like (real work, big, up front).
3. How to start (one clear "Start a project" action).

Inspired by topzid.com: a one-line promise, a proof strip high on the page, numbered services with "Best for", a 4-step process, a comparison table, a repeated CTA, and a typed contact form. Keep **our** dark brand. Do not copy their light theme, copy or layout one-to-one.

## Principles
- **Minimal:** fewer sections, more space, one orange accent, no decoration that doesn't help someone judge the work.
- **Work first:** visuals do the selling. Copy stays short.
- **Niche first, door open:** fashion & lifestyle is the focus (clothing, streetwear, sneakers, accessories, beauty, lifestyle products). Other product brands (food & beverage, creators, events) should still feel welcome. Show this in one short strip, not a separate offer.
- **Honest:** real clients, real reviews, real numbers only. Leave a `TODO(saif)` where a number or permission is missing. Never invent one.

## New home page, top to bottom

| # | Section | Component | Notes |
|---|---|---|---|
| 1 | Nav | `Navbar.jsx` | New logo (see Phase 1). Links: Work, Services, Process, Pricing, Contact. Orange pill button "Start a project" → `#contact`. Move About and Team to the footer. |
| 2 | Hero | `Hero.jsx` (rewrite) | Eyebrow: "Brand studio for fashion & lifestyle". H1: "We launch fashion & lifestyle *brands.*" (italic orange on "brands."). Sub: "Identity, website and launch ads, ready in 14 days." CTAs: "Start a project →" and "See the work". Remove the typewriter, the rotating words and the keyword marquee. |
| 3 | Showreel | new `Showreel.jsx` | Full-width, muted, looping `SaifurHub Studio Reel` (from `work` → video-editing) with a play/sound toggle. This is the "featured film" slot. |
| 4 | Proof strip | new `ProofStrip.jsx` | 3–4 stats + a row of client names set as text wordmarks (not their logos). Data: `portfolio.json` → `proof`. See the open questions below. |
| 5 | Selected work | `Projects.jsx` + new `CaseCard.jsx` | **The main section.** 6 large case cards, 2 columns on desktop, 1 on mobile. Each card: cover image or carousel, brand name, niche tag (Streetwear / Luxury / Sneakers…), "What we did" chips (Identity · Website · Ad), and a one-line outcome. Click opens the existing `Lightbox` with all slides. Below the cards: filter tabs (All · Identity · Websites · Social · Motion) for the rest of the work. |
| 6 | Services | `WhatIDo.jsx` → rename `Services.jsx` | 3 numbered cards (01–03). Each card has a one-line promise, 4 deliverables, a "Best for" line and a "from $" price. See the services table. |
| 7 | Process | new `Process.jsx` | 4 steps on a 14-day line: 01 Brief (day 1), 02 Direction (days 2–4), 03 Build (days 5–12), 04 Launch (days 13–14). One sentence each. |
| 8 | Comparison | new `Compare.jsx` | "Agency vs SaifurHub". Rows: timeline, who you talk to, revisions, price range, what you get. Only claims we can keep. |
| 9 | Also for | new `AlsoFor.jsx` | One line + chips: "Not fashion? We launch any product brand the same way:" Food & beverage · Beauty & skincare · Creators & merch · Events & clubs · Cafés & restaurants. Link to contact. |
| 10 | Testimonials | `TestimonialsSection.jsx` | Keep as is (real Fiverr reviews from Supabase). Add a small line: "5.0 on Fiverr" + a link to the profile. |
| 11 | Pricing | `PricingSection.jsx` | 3 packages from `saifurhub-pricing.md`: Launch Kit (from $600), Brand Launch (from $1,800, mark "Most popular"), Full Launch (from $3,000). Note: "Custom quote in USD or BDT." Show "from" prices only, never floors or discounts. |
| 12 | FAQ | `FaqSection.jsx` | Cut to 5 questions about timeline, revisions, payment (50/50, Payoneer/Wise), Shopify, and working across time zones. |
| 13 | Contact | `pages/ContactSection.jsx` | Also render it on the home page at `#contact`. See Phase 4. |
| 14 | Footer | `Footer.jsx` | New logo, short bio, links (Work, Services, Pricing, About, Team, Contact), socials, email. |

**Remove from the home page:** `SkillsSection` (tools & expertise), `TeamSection` (keep the `/team` page and link it in the footer), the `Journey` timeline, and the hero marquee. Also remove `BackgroundAnimation` and `CustomCursor` if they add noise. Check with Saif first if unsure.

## Services (3 cards)

| # | Service | Deliverables | Best for | From |
|---|---|---|---|---|
| 01 | Brand Identity | Logo & lettering, colour + type system, 9 social templates, mockups (tees, tags, packaging) | New labels before their first drop, or brands that look smaller than they are | $600 |
| 02 | Website & Shopify | 6-page site or Shopify store, mobile-first, product pages, launch-ready copy | Brands selling on Instagram DMs that need a real store | $1,800 (with identity) |
| 03 | Launch Ads & Content | 15–30s product commercial, reels, drop campaign graphics | Brands with a drop coming and no video | $800 |

Service names follow the brand rule: sell the outcome, not "AI". Saying the ads are AI-made is fine in the FAQ.

## Selected work (6 cases, in this order)
Use existing assets in `public/work/` and data in `portfolio.json` → `work`.
1. **Motion Co.**: 70s lettering wordmark and full streetwear identity (15 slides). Chips: Identity.
2. **Void × Kraken: Drop 04**: drop campaign (feed, carousel, stories). Chips: Social · Campaign.
3. **Digital Angel**: streetwear brand, logo, merch, packaging. Chips: Identity · Merch.
4. **Northwell**: streetwear store (live site). Chips: Website · E-commerce.
5. **Street Dreams**: graffiti identity and merch. Chips: Identity.
6. **Logo animations reel**: Motion Co, Stay Laced, Novair, Mutate in one card. Chips: Motion.

`TODO(saif)`: add Nightshift Club and RENÂCE assets to `public/work/branding/` when ready. They should go to the top of the list.

**Hide from the home page** (keep them in data, but show them only under the "All" filter or not at all): Bangla web projects (kobul-counter, amar-shoishob, Rifat Organic, DentalCareBD, UniCircleBD, NiyogBangla), the old "Portfolio Site" entry, "AI Productivity Explainer", and the SaifurHub-promo carousels (7 Mistakes, Free Brand Review Week, Meet the Founder…). They are good marketing, but they are not client output. For web projects, set `published = false` in Supabase instead of deleting.

## Phases

### Phase 1: new logo (assets already in the repo)
- `public/brand/` has all logo kit SVGs. Favicons are already regenerated (`favicon.svg`, `favicon-32.png`, `favicon-64.png`, `apple-touch-icon.png`).
- Navbar and footer: use `saifurhub-logo-cream-transparent.svg` in the dark theme and `saifurhub-logo-black-transparent.svg` in the light theme. Height ≈ 32–36px desktop, 28px mobile. Keep clear space; never stretch or recolor.
- Remove every use of `src/assets/logo.png` and `src/assets/saifurhub-icon.webp`, then delete those files.
- Update `portfolio.json` → `studio`: `label` "Brand studio for fashion & lifestyle"; `tagline` "SaifurHub launches fashion and lifestyle brands: identity, website and launch ads, ready in 14 days."; drop `rotating` and `keywords` once the hero no longer uses them.
- Update `<title>` and the meta description in `index.html` to match.

### Phase 2: hero, showreel, proof strip
- Build `Hero`, `Showreel` and `ProofStrip` as described above. Content goes in `portfolio.json` (`hero`, `proof`), not hard-coded in components.

### Phase 3: selected work
- `CaseCard` plus the new Projects layout. Lazy-load images and videos (`loading="lazy"`, and play videos only when in view, as `LoopVideo` already does).

### Phase 4: services, process, compare, also-for, pricing, FAQ, contact
- Contact form: add a **project type** pill selector (Brand identity · Website / Shopify · Launch ads · Full launch · Something else), a **budget** select (Under $1k · $1–2.5k · $2.5–5k · $5k+ · Not sure yet), and a **brand link** field (Instagram or website, optional). Send them as `project_type`, `budget` and `brand_link`. These columns already exist in Supabase `messages`, and anonymous insert is allowed for them.
- Keep the WhatsApp fallback.

### Phase 5: clean-up
- Delete unused components and data (SkillsSection, Journey, marquee words…) after confirming nothing imports them.
- Update the nav and footer links and `navLinks` in `portfolio.json`.
- Update `CLAUDE.md` if any structure changed.

## Copy style
- Short and specific. Founder-to-founder. No buzzwords ("elevate", "synergy", "cutting-edge"). No emoji.
- English only.
- Highlight one word per headline in italic orange.

## Open questions for Saif (ask before filling)
1. **Stats:** real numbers for: projects delivered, brands worked with, countries, Fiverr rating / number of reviews, years in design (since 2021).
2. **Client names in the proof strip:** OK to show Duvalazo Exotics, ROAM Studios UK, RETRO FIT by AK, Eat Chicago Thin Crust, Rowfest, Obsidian Cognac by name? (They were Fiverr clients, so get their OK or show "Clients in the US, UK, Australia, Spain" instead.)
3. **Email:** is it `saifurrahman24to7@gmail.com` or `saifurrahman24t07@gmail.com`?
4. **Show prices on the site** ("from $600") or quote only?
5. **Domain:** connect `saifurhub.com` to Vercel now?
