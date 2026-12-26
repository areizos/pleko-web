# pleko-web

Static bilingual site (Spanish at `/`, English at `/en/`) on GitHub Pages.

## Tracking Redirects & Analytics (/v/)

- **Stack & philosophy:** pleko.es runs on GitHub Pages with cookieless Umami analytics (no GA4, no cookie banners). All campaign/channel attribution uses static HTML redirects inside `/v/` with UTM parameters, sessionStorage form injection (in `site.js`), and granular Umami events.
- **Protection:** Never delete or move the `/v/` folder during repository cleanups or refactors. `robots.txt` must NOT disallow `/v/`: Google can only obey the `noindex, nofollow` tag on each redirect page if it is allowed to read it. No page may link to `/v/` except the outbound `/v/areizos/` link.
- **Link maintenance:** Whenever any page slug or route on pleko.es or pleko.es/en/ is renamed or restructured, automatically check `/v/` and update any redirect `index.html` pointing to the old URL.
- **Proactive tracking suggestions:** Whenever we build a new page, campaign, lead magnet, external integration, or outbound/inbound link that isn't covered by the existing `/v/` slugs, proactively suggest adding a new `/v/` redirect category (and matching UTM tags) so we don't miss attribution data.
- **Naming convention for new links:** Always generate a static HTML redirect using the standard meta noindex + meta refresh + `window.location.replace` template (copy any existing `/v/*/index.html`):
  - Spanish destinations: `/v/<slug>/index.html` -> `https://pleko.es/...`
  - English destinations: `/v/en/<slug>/index.html` -> `https://pleko.es/en/...`
  - Outbound destinations: `/v/<slug>/index.html` -> `https://...`
- **Umami events** (all in `site.js`): `click-diagnostico`, `click-contacto`, `click-whatsapp` (each with a `location` property: header, hero, services, case-study, contact, faq, footer…), `toggle-language`, `expand-faq`, `click-founder-bio`, `scroll-depth` (50% / 90%). Any link to areizos.com must go through `/v/areizos/` with `target="_blank" rel="noopener"`.
- **Cache-busting:** bump `site.js?v=N` on every page when `site.js` changes.
- **Business-card pop-up:** `/card-popup/` (css, js, qr.svg) is loaded only on `/` and `/en/`. It opens when the URL has `utm_source=business_card` (printed QR → `/v/bc/` → homepage with those UTMs), spins the card and unwinds the ring text. Shown once per browser for 30 days (localStorage `pleko-card-seen`; test with `?tarjeta=ya`, reset with `?tarjeta=reset`). The `/hola/` and `/en/hello/` pages are an older hidden fallback and can be deleted. If the QR image in `/card-popup/qr.svg` changes, re-scan it before printing.
- **WhatsApp link pages:** `/whatsapp/` and `/en/whatsapp/` are hidden on purpose (noindex, not in `sitemap.xml`, not linked from the site). One button to the AI assistant's number (`wa.me/34747008490`), Umami `click-whatsapp` with location `whatsapp-page`. Shared via `/v/wa-assistant/` and `/v/en/wa-assistant/`. Preview cards: `node _og/whatsapp-card.js` (no prices). Avatar: `/whatsapp-avatar.png`.

## The pleko ruler (sizes)

- Since 13 Dec 2026 every size in `style.css` comes from one ladder: text 12/14/16/18/20/28/44 px, space 4/8/12/16/24/32/48 px, corners 6/12/16/24 px plus pills, line spacing 1.1/1.25/1.5/1.6. Tokens `--text-1..7`, `--space-1..7`, `--radius-sm..xl` sit in `:root`.
- New CSS must use those steps (no in-between values). Only the page headline and the fluid section gap are exempt; graphics stylesheets keep their own inner sizes.
- After editing `style.css`, run `python3 _ruler/snap.py --check` (`python3 _ruler/snap.py` fixes it) and bump `style.css?v=N` on every page. Reference page: `/lab/graphics/regla/`.

## The voice (italic in headlines)

- Since 13 Dec 2026 each page's main headline (h1) has exactly one italic phrase, the human bit: `<em class="voice">…</em>`. Never two. Section headings (h2) stay upright; at most one may carry a short `.voice` phrase per page. No fully italic headings (`.h2--italic` is retired, do not use it on new pages).
- It never changes the words, only which ones lean. New pages need Alex's OK on which phrase leans, in ES and EN.

## Orange (the spark)

- Burnt orange `#cc5500` (`--color-signal`) is always small: a dot or a short stroke. Never a fill, button, background or body text.
- One orange accent per element, never more. Every feature icon (`.card__icon`, `.pain__icon`) carries exactly one `<circle class="dot" r="1.6">`, placed at a stroke end or where the drawing's point is. The logo, each section label and each promise number have their one.
- In moving graphics, orange marks what is live or running.
- **Animations may use more orange** (Alex, 24 Dec 2026: "Don't be afraid of orange in animations"). In a moving graphic orange can appear several times and as a fill on small moving parts (marbles, pulses, live paths, flags). The one-dot rule above still holds for static icons, the logo, labels, buttons and text.
- **The aura** (`.aura` in `style.css`): a soft orange glow behind one icon dot, breathing on a 6 s cycle, to say "look here first". Maximum ONE per screen. Markup: `<circle class="aura" cx cy r="1.6"/>` right before that icon's `.dot`, same `cx`/`cy`. Live on the first homepage service card (ES + EN). Ask Alex before adding it anywhere else. Options compared at `/lab/graphics/aura/` (C chosen).

## Plum and honey (added colours)

- Since 26 Dec 2026 (Alex: use them on top of the colours we already have). **Plum** `#8A3A73`, soft `#DDBFD3`. **Honey** `#D9A21B`, soft `#F3DFAC`.
- Teal still leads and burnt orange keeps its own rules. Plum and honey are for telling things apart: charts, categories, illustrations, moving graphics. One colour, one meaning per screen.
- Plum can carry text on light backgrounds. Honey is for shapes only, never text: it is too faint on white.
- They do not go on the logo, main buttons or links. Since 26 Dec 2026 (evening) Alex wants them on pleko.es too: use `--color-plum`, `--color-plum-soft`, `--color-honey`, `--color-honey-soft` from `style.css`. A change to a live page is still shown to Alex before and after.

## The calm rhythm (motion)

- Since 13 Dec 2026 anything that moves by itself loops on a 6 s beat (`--beat`) or a whole multiple (12 s): the aura, hero layers (`hero-live.css`, `unisono.js`), laptop ring and live dot, `gx-pulse` live dots, `pf-drift`. No faster ambient loops.
- Reactions use two speeds only: 0.2 s (`--quick`, hovers) and 0.4 s (`--enter`, things that appear).
- Exempt: text cursors and typing dots (they copy real devices), one-off draw or hint animations, and the arrow nudge while pointed at.
- Every animation must stop under `prefers-reduced-motion`; big graphics keep their pause button.

## The gap kit (dark logo, frames, LinkedIn)

- Since 13 Dec 2026. **Dark backgrounds = the brand teal `#006565` itself** for anything new (social posts, slides, dark blocks). Do not use the night tone `#0b3d3d` on large areas: Alex reads it as forest green.
- **Logo on dark:** `/pleko-logo-dark.svg` (off-white letters, thread fades to mint, orange dot kept). Never recolour the logo any other way.
- **Frames** (in `style.css`): photos use `<figure class="frame"><div class="frame__im"><img></div><figcaption class="frame__cap">…</figcaption></figure>` (paper mat). Real build screenshots add `frame--window` and a `<div class="frame__bar">name</div>` before the image. The caption's orange dot comes from CSS.
- **Share cards and downloads** follow the same rules since 13 Dec 2026: the generators in `_og/` draw in Source Sans 3, the dark card backgrounds (`noche`, `noche-rejilla`) are the brand teal, and the guide PDFs in `/descargas/` are ES v25 / EN v10 (sources in the project files, `lead-magnets/guia-7-hilos/`; no blurred box-shadows in them, Safari draws those as grey blocks). After redrawing any card, bump its `og:image` `?v=N` (now 3; `OG_V` in `_blog/build.py` for posts) and refresh it in LinkedIn Post Inspector.
- **LinkedIn post picture** (1200 × 1200, paper or dark): `node _og/linkedin-card.js "<label>" "<upright line>" "<italic line>" paper|dark <out.png>`. One italic phrase only. Reference: `/lab/graphics/kit/`.

## Fonts

- Since 13 Dec 2026 the body font is **Source Sans 3** (`--font-sans`), self-hosted in `/fonts/source-sans-3-*.woff2`, drawn at `size-adjust: 106%` so the ruler's sizes stay as they are. Headlines stay Literata. Inter is retired (Alex: "cheap", too generic); its files remain only for the business-card pop-up, which copies the printed card.
- Never write `Inter` in new CSS or graphics. Use `var(--font-sans)`, or `"Source Sans 3",system-ui,sans-serif` where variables are not available. New pages preload `/fonts/source-sans-3-latin.woff2`. Compare page: `/lab/graphics/fuente/`.
- The top menu (links, the Recursos button and its drop-down) is set in Literata upright, weight 500, since 13 Dec 2026. Never italic there: italic belongs to the logo and the voice.

## The Greek layer

- Since 13 Dec 2026 the only Greek touches are the "πλέκω" card on the About page and a very pale, very large "πλέκω" watermark on the 404 page. The watermark is drawn by CSS only (`.not-found::before` in `style.css`), never typed into the page, so search engines and screen readers do not see it.
- Alex rejected a kappa end mark on blog posts (13 Dec): Greek letters inside or next to reading text are distracting, and a lone "κ" is not the name. Never sign with a κ. Never add Greek letters to page text, titles or meta tags for decoration. The logo mark is the p with the dot, nothing else gets that dot.

## Needs check (adaptive form)

- Since 15 Dec 2026: `/en/needs-check/` is a form page (noindex, not in `sitemap.xml`; only the `?lite=1` version is linked). One question per screen; `?p=1` is the short version for pioneer partners. `?lite=1` is the 2-minute version: since 24 Dec 2026 it is the public "2-minute test" on the homepage and pricing pages (ES + EN, links marked `data-needs-check`), in place of Tally; its last screen can carry on into the full one. Tally is gone from `site.js`. Every version opens with "What do you keep doing by hand?". Shared via `/v/en/needs/` and `/v/en/welcome/`. The Spanish is at `/cuentame/` (same `?p=1` and `?lite=1`), shared via `/v/needs/` and `/v/welcome/`; its email button goes through `/v/needs-call/`.
- Every question lives in `en/needs-check/questions.js`. After changing it, run `node _needs/build-n8n.js` and paste the output into the "Check and build" step of the n8n flow "pleko needs check – save and summarise", then bump `questions.js?v=N`.
- Spanish: `cuentame/questions.js` has the same ids plus `ui`, the fixed texts keyed by their English in the shared `needs.js`. After changing either language run `node _needs/check-es.js`. The Spanish email and thank-you lines are made by the n8n step "Say it in Spanish": rebuild it with `node _needs/build-n8n.js es` after changing areas, scale, sign-off or call text.
- Privacy rules: ask for kinds of things, never content (no passwords, client names, amounts, health data). Only first name and email are required; sensitive questions carry "Prefer not to say". No AI in the flow: the summary is fixed text chosen by rules, signed "pleko ⚡ Alex's assistant (automatic message)".
- Limits in the n8n flow: 30 answers an hour, 3 a day per email, 5 a day per connection (scrambled, cleared daily). Umami events: `needs-more`, `needs-start`, `needs-area` (area + scale), `needs-finish`. Never answers.
- The n8n flow emails the person a fixed-text copy of their list (Brevo SMTP, from alex@pleko.es, signed by the assistant, reply-to hello@pleko.es); its call button goes through `/v/en/needs-call/`. The consent screen has an unticked box for the guide: when ticked, the page posts to the same Brevo form as the guide page (double opt-in). Extra events: `needs-pdf`, `signup-guia`.

## Not Claude-made (anti "AI look")

- Since 19 Dec 2026 (from Alex's UI-library video notes + site audit). Warm paper, a serif headline with one italic phrase and a teal accent sit close to Claude's own house style, so every page must also carry what only pleko has: the thread drawings, the orange dot, the ruler, real proof.
- No "not X, it's Y" sentences ("The hard part isn't…, it's…"). Say the thing directly. At most one per page.
- No lists of exactly three (cards, benefits, FAQs) unless the real content is three. Vary section shapes: a page may not repeat "numbered label + h2 + card row" more than twice.
- No AI landing-page verbs: unlock, elevate, streamline, seamless, supercharge, leverage, empower; ES potencia, desbloquea, eleva, sin fisuras, impulsa.
- Em dashes: none in running copy. Section labels carry no numbers ("¿Te suena?", not "01 — ¿Te suena?").
- One standout motion per page; anything else holds still until hovered.
- Every new page needs one thing only pleko would have: a real number, a real screenshot (`.frame--window`) or a real example. Nothing that could sit on any consultant's site.
