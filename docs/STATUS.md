# ARC status

The only handoff between Cursor and Claude Code (the old `LOCAL-HANDOFF.md` and `BARAKAT-CLAUDE-TASK.md` are gone). Whoever finishes a task updates this file in the same pull request. GitHub is newer than this file: check open pull requests and unmerged branches before trusting it.

Last updated 3 Dec 2026, by Claude.

## Now: bright shop in review (#49, `claude/hallmark-hero`); pixel-art prototype next

`https://arcfilmrental.com` serves `/rent` through the Cloudflare tunnel (`arc-rent` → Barakat `127.0.0.1:3001`). Porkbun NS → Cloudflare (`ace` / `haley`).

**Shop (merged in #32):** signed-out `/` → `/rent`; full-viewport hero (Lighting Equipment lockup, one Arabic headline, CTA smooth-scrolls to `#camera`); three chapter screens (camera / lighting / grip); full list at `/rent/gear`; logo PNGs in `public/lighting-*.png`; `presentPublicGear` + `kitRank` prefer kit/package leads. Hold copy/code is 10 minutes.

**Live DB (Barakat only, not a migration):** kit id `130` = **Grip package** (Stingers, clamps, and flags.). Deploy folder is **not** a git checkout — rsync, then `docker compose build app && up -d --no-deps app` (use `--no-cache` if COPY layers look stale).

| Area | Status |
|---|---|
| Phase 1–2 + security + Arabic/Thmanyah | Live |
| Shop hero + chapters + logo lockup | Merged (#32, `d2f640c`); live |
| Bright shop (Hallmark redesign, #49) | Whole `/rent` on daylight paper (nav stays dark); hero R is the original drawing (3D block model dropped on 2 Dec) with a moving light; gear photos whole in a white 4:3 frame on chapters and kit page. In review, not deployed |
| Junk photo filter | Merged (#33); live |
| Chapter leads with a photo | Merged (#34); live |
| CI (lint, tsc, tests, build) | Merged (#35, `8ce8f32`); runs on every PR and push to `main` |
| Grip package rename (id 130) | Live in Barakat Postgres |
| Photos for LGT-0080, GRP-0018, GRP-0031, CAM-0019 | Live in Barakat Postgres (hotlinked vendor images) |
| Brag video | `brag-output/brag.mp4` on `main` |
| Official domain / HTTPS | `arcfilmrental.com` live via Cloudflare tunnel |
| Public brand string | `ARC` in hero, screen-reader logo label, and page titles, both locales (#41). Needs a Barakat redeploy to go live |
| Business WhatsApp | Set in live `rental_settings` (`9665…68`); reserve shows the wa.me button |
| Owner alert on hold | Customer's WhatsApp button only. Omar chose WhatsApp over email/Telegram; no automatic alert |

## Open work

1. (#40) Real photos for the last 3 pieces: GRP-0005 Grip package (own bundle), LGT-0079 Barkan (`/equipment/barkan.jpg` does not exist), LGT-0081 "Pipelight Pank 88" (real product name unclear). CAM-0019 uses a DZOFilm family shot; swap for a photo of the actual kit. Then chapter polish.
2. (#46) Owner photo upload from Edit: private bucket, served at `/rent/photo/<name>` through the app. `ready-for-agent`; unblocks #40.
3. (#42) Optional: automatic WhatsApp alert to Omar on every hold (Meta WhatsApp Cloud API: business verification, approved template, per-message fee). Not started; only if Omar asks.
4. (#43) PCA gaps: durable rate limits (both limiters are in-process `Map`s), reserve idempotency, decimal money, audit trail.
5. (#44) Hosting gaps (see `docs/HOSTING-BACKEND-PLAN.md`): HSTS, nightly offsite backup, uptime check, fix `scripts/barakat-redeploy-app.sh`.

## Next up, in order

1. Build #46 (photo upload), then Omar's own photos for #40; chapter polish.
2. Redeploy Barakat so `ARC` goes live.
3. PCA and hosting hardening.

## Waiting on the user

- Photos for the 4 pieces in #40.

## Known problems

- Login limiter shared-bucket risk behind `tailscale serve` if no per-client IP. Clear: `docker compose restart app` on Barakat.
- CSP still allows `'unsafe-inline'` / `'unsafe-eval'` until nonces.
- Barakat deploy folder is **not** a git checkout — rsync from a Tailscale machine, then rebuild app. `scripts/barakat-redeploy-app.sh` `git pull` fails until that is fixed.
- `npm run lint` may still flag an unescaped apostrophe in `components/rent/kit-booking.tsx`.
- Cloud agents cannot reach Barakat Tailscale; deploy/verify from Omar’s laptop (`ssh barakat`).
- `WEBAUTHN_RP_ID` / `WEBAUTHN_RP_ORIGINS` on Barakat's `.env` not checked against `arcfilmrental.com`.

## Log

- 24 Nov, 4:18 AM: Security live @ `d559aef`.
- 24 Nov, 4:38 AM: #28 merged (`7719ed7`).
- 24 Nov, 12:12 PM Riyadh: Rsync `7719ed7` → Barakat; rebuild; `/` `/login` `/rent` `/rent/CAM-0005` 200; `data-locale=ar`. Domain purchased (hostname TBD).
- 24 Nov, 1:46 PM Riyadh: `/` for a signed-out visitor redirects to `/rent`. Staff sign-in stays at `/login`.
- 24 Nov, 2:05 PM Riyadh: `/rent` gear is a product grid (picture, English name, day rate). Barcode rows are gone. Admin link points at the current `/login`.
- 24 Nov, 2:30 PM Riyadh: Each category is a full-screen chapter. Pieces slide sideways as large posters, photo first.
- 24 Nov, 2:28 PM Riyadh: A new reserve holds the dates for 10 minutes. Confirm still clears the clock. Live kit page shows ١٠ دقائق.
- 24 Nov, evening: Cloudflare tunnel + Porkbun NS → CF; domain live.
- 25 Nov, ~6:20 PM Riyadh: Hero (lockup + Arabic + smooth `#camera` CTA) + **Grip package** rename deployed to Barakat via rsync/`--no-cache` rebuild. GitHub still behind.
- 26 Nov, 10:05 PM Riyadh: STATUS rewritten for Claude handoff. Uncommitted shop files remain on `cursor/public-home-is-shop`.
- 26 Nov, 10:05 PM Riyadh: #32 merged (`d2f640c`).
- 26 Nov, 10:31 PM Riyadh: Shop and stock search now skip `.ico`/`.svg`/`.gif`, logo, icon, diagram and spinner URLs (`lib/photo-url.ts`). Found 7 bad pieces by scanning all 67 live kit pages.
- 26 Nov, ~10:40 PM Riyadh: #33 deployed (rsync without deletes; app rebuilt). Grip chapter went blank: its lead had only the junk GIF.
- 26 Nov, 10:55 PM Riyadh: #34 each chapter leads with its top piece that has a photo; deployed.
- 26 Nov, 11:10 PM Riyadh: CI added (lint, tsc, `npm test`, placeholder build) on PRs and `main`.
- 27 Nov, 4:29 PM Riyadh: #35 merged (`8ce8f32`); first CI run green.
- 27 Nov, 7:55 PM Riyadh: Docs drift check. Removed the stale Cursor/Barakat handoff docs; hosting plan status refreshed.
- 27 Nov, 9:10 PM Riyadh: PR #31 closed. Live DB photos set for LGT-0080 (Antari), GRP-0018 (Matthews flag), GRP-0031 (bounce board, replaces trampoline), CAM-0019 (DZO family shot). All 4 kit pages show them; image URLs return 200.
- 29 Nov: Business WhatsApp saved in live `rental_settings`. Read fresh on every reserve (`getPublicBusinessWhatsapp`), so no redeploy. Not tested with a real hold.
- 30 Nov: Matt Pocock engineering skills set up: `docs/agents/` (GitHub Issues tracker, default triage labels, single-context domain docs) plus an `## Agent skills` block in `CLAUDE.md`. Labels `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human` created on GitHub.
- 30 Nov: Open work filed as GitHub issues #40–#44 (`needs-triage`, `enhancement`).
- 30 Nov: Public brand is `ARC` (#41); replaced `[YOUR BRAND]` in `lib/rent/i18n.ts`. #40 triaged `ready-for-human`; #46 (photo upload) filed and triaged `ready-for-agent`.
- 1 Dec: Hero redesigned with Hallmark at Omar's request: bright daylight paper, the R mark alone (no wordmark), tungsten pool under it, support sentence now shown. Nav shows the `ARC` wordmark and its logo link uses `me-auto` (was `mr-auto`, which pushed it the wrong way in Arabic). Chapters below unchanged. Local dev DB needed migrations 0011–0013 to render `/rent`.
- 1 Dec: Omar asked for the whole shop bright: `.rent` tokens are now light, `.rent-nav` keeps the dark slate. `text-primary` on paper uses `--primary-ink` (#9a5200). Chapters and the kit page show gear as product on paper (white 4:3 frame, `object-contain`), which fixes the black bars on the square Apple Box. Hero R is now a 3D CSS model (`components/rent/logo-3d.tsx`, hand-built from the flat logo) turning every 18s; hover pauses, reduced motion keeps it still.
- 2 Dec: Omar: the 3D block R lost the logo's geometry. Hero now shows `public/lighting-mark.png` untouched; a masked light sweep, a slow float and the amber pool's breathing make it feel lit. `components/rent/logo-3d.tsx` removed. A true spin needs the designer's 3D or vector source.
- 2 Dec: Omar saw soft, stepped edges on the R at hero size: `lighting-mark.png` is only 400x541. Traced it into `public/lighting-mark.svg` (12 face polygons with gradient stops sampled from the PNG; difference against the PNG is near zero apart from edge hairlines). Hero, nav and the light-sweep mask now use the SVG.
- 2 Dec: Hero R gets a switcher (Original / Sun / Arcade, `components/rent/hero-mark.tsx`). Sun relights each traced face (`lib/rent/mark-svg.ts`, face = top/x/y) as a sun orbits; Arcade floats the R over a neon grid. The camera chapter shows the Alexa cut out of its photo (`public/gear/CAM-0005.png`), floating with its own shadow; other chapters keep the white frame until they get cutouts.
- 3 Dec: Omar picked the Sun: the hero R is now only the sun view (`components/rent/hero-mark.tsx`). Switcher, Original light-sweep and Arcade removed, with their styles and copy.
- 3 Dec: SkyPanel (LGT-0069) and Apple Box (GRP-0006) cut out with macOS Vision and float like the Alexa (`public/gear/<barcode>.png`). Chapters give the gear two-thirds of a wider stage (up to 68% of screen height). All shop numbers are English digits (0-9) in Arabic too. Header "WhatsApp us" is now a real wa.me link to the business number; the customer's post-hold WhatsApp message is now written in the customer's voice (`holdRequestText`). All three cutouts share one 16:9 stage so they read the same size. Shop footer shows rakan@arcfilmrental.com and WhatsApp.
- 3 Dec: Omar chose VAT-inclusive prices: `quote()` total = rate x days + fee, VAT shown as the 15% already inside it; footer says so in Arabic and English. SkyPanel re-cut from a 2000px white-background product shot (front view, pole faded); Alexa re-cut with Vision (no baked shadow line), upscaled 2x. Next: a cart (one dates for all pieces, one hold, one WhatsApp message).
- 3 Dec: Cart (`/rent/cart`). Pieces are added from the kit page ("أضف للسلة"); the cart is a `rent_cart` cookie of barcodes (max 10) and the nav shows its count. One form books every piece on the same dates: `reserveGear` takes many `barcode` fields and inserts one `bookings` row per piece in a single statement (all held or none), delivery fee on the first row only, one WhatsApp message listing all pieces. After the hold the cart empties and a `rent_last_hold` cookie keeps the WhatsApp button on the cart page. Rows of one cart share customer, dates and hold time but have no cart id yet.
- 3 Dec: Omar: the shop showed one piece per chapter and no way to the other 64. Nav now has "كل المعدات" and each chapter ends with "شوف الكل (N)" to its section of `/rent/gear` (#58). Checked locally: all 67 kit links reachable from `/rent`.
- 3 Dec: `GLOSSARY.md` added (shop, price, booking and warehouse terms). Cart tests (#60) at four seams agreed with Omar: cart price (`quoteCart` in `lib/rent/cart-rules.ts`, now used by both the booking form and `reserveGear`), cart cookie parsing, the hold message and last-hold link safety. 14 tests pass. The all-or-none insert is not unit-tested (needs Postgres). Omar judged the "see all" list a fail; per-category photo pages are #61.
- 3 Dec: Omar judged the "see all" text list a UX fail and picked a page per category (#61). `/rent/gear/camera|lighting|grip` are photo grids (white 4:3 frame, name, day rate, ×count, add to cart) with category tabs; `/rent/gear` redirects to cameras. Chapter buttons read "كل الكاميرات (14)" etc. Photo links stored as `http://` were blocked by the CSP everywhere (`img-src https:`); the catalog now upgrades them to `https://`. Dead vendor photos show a faint ARC mark (`components/rent/gear-photo.tsx`).
- 4 Dec: Omar's review of #63: cart remove is a red trash can; the native date fields are replaced by an inline shadcn calendar (Arabic, English digits, RTL, booked days struck out). Shop photos are now hosted in `public/gear/photos/` (55 webp files, 2.2 MB) and mapped per barcode in `lib/rent/hosted-photos.ts`; the catalog prefers them over the stored vendor URL. Wrong photos replaced with the real product: Monitor 19" = Atomos Sumo 19, SmallHD = Ultra 7, ARRI Signature Prime, DZOFilm Vespid, amaran Lantern for F22 (the "balloon" for 22c), amaran F21c, Aputure LS C120d II, Nanlux Evoke 2400B, Nanlite PavoTube II 60X, Astera Titan kit, Manfrotto Magic Arm, Matthews flag. Hidden (ARC mark): Grip package, Pipelight. Still vendor-linked (vendors time out): EZFX EZ Jib, Godox FL1600R, Godox FL400R, Barkan.
- 5 Dec: #62, #63, #64 merged and deployed. Live DB: CAM-0024/25 renamed `Sumo Monitor 19"`. Kit page: free days in the 14-day strip are solid green; each piece has a short Riyadh-Arabic blurb and a specs table. Specs list only what the product name settles; Barkan, Pipelight, Hollyland, Dedolight, T1 and generator have a blurb only.
- 5 Dec: Omar asked to edit these from the owner page. Migration `0014_shop_text.sql`: Arabic line lives in `public_description` (added in 0007, unused until now), specs in a new `specs` jsonb list of `{label, value}`; the migration fills all 140 live pieces by barcode. Inventory Edit dialog has Arabic and English description fields and spec rows; saving refreshes `/rent`. Spec labels are stored in Arabic; the English shop translates the 11 standard ones (`specLabel`). Migration not yet applied on Barakat. Edit dialog not clicked through locally (no local owner PIN).
- 5 Dec: Omar found no active order after his test holds: both lapsed after 10 minutes unconfirmed, and web holds only showed on `/owner/bookings`. Booking flow rebuilt (#66): web holds last 2 hours; reserve button reads احجزها. Migration `0015_staff_bookings.sql`: `order_ref` groups a cart into one order, `source` (web/staff), `note`, `checkout_order_id`; staff (owner and manager) may update and add bookings; `hand_over_booking` RPC puts a confirmed order out on one desk checkout; `return_by_barcode` marks the booking returned; `create_checkout` refuses a piece a live booking needs before the due date. Manager home is now **Today** (to confirm, pickups, out, coming up), plus **Calendar** (free days link to Add booking) and **Add booking** (gear, dates, customer, optional agreed total, note). Owner Bookings shows the same board above the history. Checked locally end to end: add → hand over → return → Returned. Local owner PIN is now `DEV_OWNER_PIN` in `.env`.
