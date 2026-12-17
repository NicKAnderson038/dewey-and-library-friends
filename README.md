<p align="center">
  <img src="docs/banner.svg" alt="Dewey and Library Friends" width="900" />
</p>

<p align="center">
  <strong>▶ <a href="https://dewey-and-library-friends.pages.dev">Play Dewey and Library Friends</a></strong>
</p>

# Dewey and Library Friends

A fun, whimsical, **client-side-only** muscle-memory training app for
library staff. Dewey the snowshoe cat and six animal friends run a gym
for your fingers: repeat the same desk routines over and over inside
replica staff-client windows until your paws know the way by heart.

- **27 ten-rep drills** covering the training guide's whole scenario
  list — desk-critical first (checkout, placing holds, check-in,
  renewals, paying bills), then user records (register, copy user,
  modify user, confirm address, lost card, renew privilege, bar user,
  remove user), items (brief title, change item ID, mark missing/lost,
  claims returned), special functions (mark used, ephemeral, in
  transit, circulation sets), and cash management (cash/ad hoc sales,
  refunds/voids/no sale, till summary, refunding paid bills).
- **Fading focus ring.** Reps 1–3 are guided (ring always on your next
  step), reps 4–6 show the ring only after a pause or slip, reps 7–8
  mostly leave you alone, and reps 9–10 are timed with no ring.
  Patrons, books, and barcodes change every rep; the steps never do.
  Gentle hints, slips, streaks, timers, saved bests, and a session
  summary keep it kind — never a fail.
- **Replica windows.** Plain gray-beige staff-client windows in the
  style of the 2015 training-guide screenshots: thin title bar, small
  toolbar helper icons, red Notes, blue section labels, beige table
  headers, beveled bottom buttons, Basic/Demographics/Addresses/
  Privilege tabs, calendar gadget, modal dialogs. Original icons and
  wording; functional labels only.
- **Boss challenge + story quests.** "The Lost Card & the Long-Awaited
  Book" combines patron lookup, card blocking, catalogue rescue, and
  holds; five story quests teach the same jobs as little adventures.
  Stars and badges throughout (18 stars in the jar).
- **Meet the friends.** Clickable biography cards for all seven animals,
  each with drill/quest shortcuts.
- **No backend, no accounts, no patron data.** Everything runs in the
  browser; progress, metrics, voices, and theme live in `localStorage`,
  with a start-fresh option.
- **Optional British voices.** A speaker toggle narrates every line —
  welcome, bios, quest/challenge narration, drill instructions and hints,
  summaries — with pre-rendered MP3s in natural British voices (female
  characters: Piper `en_GB-cori`; male characters: Piper `en_GB-alan`),
  so it sounds the same on iPhone, Android, and desktop. Lines whose
  names/titles/dates change per rep are rendered once with fixed generic
  phrasing ("your patron", "the book", "the date shown"); the on-screen
  text always shows the exact values. Audio loads lazily per line (never
  preloaded) and is runtime-cached by the service worker after first
  play. Anything not in the narration manifest falls back to the
  device's British speech-synthesis voice, with the iOS tap-to-unlock
  fix so voices work on iPhone.
- **Light/dark themes** that follow the device automatically, with a
  button to pin a choice.
- **Mobile-first**, bluish and cutesy outside the replica windows, and
  installable as a PWA (`manifest.json` + network-first service worker).

> This is an original training aid with pretend patrons and pretend
> books. It is not affiliated with any library system vendor; replica
> windows use original icons and wording with functional labels only —
> no vendor logos, artwork, or copied guide text.

## Tooling

- **Vite+ CLI (`vp`) is the main builder** — dev, build, preview, and test.
- **The Vite+ runtime uses pnpm**: installs and scripts run through pnpm
  (pinned via the `packageManager` field and `pnpm-lock.yaml`). No npm/yarn.
- **TypeScript** throughout, with characters/quests/drills as typed data
  and a typed public surface for the drill engine (`src/drills/types.ts`).
  The queue builders and replica-window HTML generators are a faithful
  port of the prototype's data-driven builders, so those files carry
  `// @ts-nocheck` with behavior pinned by tests instead.
- **Vitest** behavior tests ship with the app (see below).
- **CSS**: colors, fonts, spacing, and radii live as **global CSS
  variables** in `src/styles/tokens.css`; the ported prototype
  stylesheet (`src/styles/prototype.css`) carries the cute landing/gym
  theme and the plain replica-window styling, both driven by tokens.
- **Node**: use the current LTS — `.nvmrc` says `lts/*`, and `engines` is a
  permissive floor, so an older LTS works too. Nobody is forced onto a
  specific Node version.

## Run it

```bash
pnpm install        # installs everything (pnpm, per packageManager)
pnpm dev            # Vite+ dev server
pnpm build          # Vite+ production build into dist/
pnpm preview        # preview the production build
pnpm typecheck      # tsc --noEmit
```

Escape hatch: `pnpm test:plain` runs Vitest directly. (There is no plain
`vite` binary in this setup — pnpm aliases `vite` to the Vite+ core build,
which is driven through `vp`. To drop Vite+ entirely, remove the
`pnpm.overrides` block and the `vite-plus` devDependency, then point the
scripts at `vite`/`vitest`.)

## Test it

```bash
pnpm test           # Vitest via Vite+
```

The suite in `tests/` confirms behavior, including:

- drill catalogue — 27 gym cards (checkout + 26 generic drills), batches
  cover every card exactly once, desk-critical first;
- rep generation — every generic drill builds 10 well-formed reps,
  exactly one correct option per choice step, hints on wrong options,
  scan/entry/amount expectations present, data varies between sessions;
- checkout queue — item counts, traps on reps 4/7/9 (blocked card, hold,
  special due date), unique barcodes;
- fading ring phases — guided → fading → solo → timed ring delays;
- boss challenge — 15 steps, correct options with hints on wrong picks;
- progress/metrics persistence — save/load/reset, prototype-shaped saved
  state carries over, rep/session metric folding;
- content integrity — seven friends with bios, five quests, exactly one
  correct choice per quest step;
- British male/female voice selection and its fallback chain;
- narration manifest — every inventoried spoken line (welcome, bios,
  quests, challenge, drill instructions/shorts/hints, summaries) has a
  real MP3 on disk in its guide's gender, templated lines rendered with
  generic phrasing and no placeholders left;
- service worker — navigations network-first (cache `dewey-v4`) so a new
  deploy reaches returning visitors, cached shell as offline fallback.

## Regenerating narration audio

After changing any spoken copy:

```sh
node scripts/narration-inventory.mjs   # rewrites scripts/narration-lines.json
pip install piper-tts lameenc          # once
python3 scripts/generate-narration.py  # renders only new/changed lines
```

The inventory enumerates every spoken line (drill queues are built many
times so every rep/trap surfaces), masks dynamic values to placeholders,
and classifies fixed vs templated lines. Generation synthesises each
line in its guide character's British voice and rewrites
`public/audio/manifest.json`. Kokoro (`bf_emma`/`bm_george`) was tried
first for this and sounds lovely, but at ~14 chars/sec here the full
inventory would take ~9 hours per voice; Piper renders the same text
~10x faster, so Piper is what ships.

## Deploy to Cloudflare Pages (free, public)

The app is a static site, so Cloudflare Pages' free plan covers it, and the
resulting link is public — anyone with the link can play, no login, no
Access gate needed (there is nothing sensitive in it).

Option A — connect the GitHub repo (recommended):

1. Push this repo to GitHub (see below).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages →
   Connect to Git**, pick the repo.
3. Build settings: framework preset **None/Vite**, build command
   `pnpm build`, output directory `dist`. Cloudflare detects pnpm from
   `packageManager`/`pnpm-lock.yaml`.
4. Deploy, then replace the placeholder link at the top of this README with
   the real `*.pages.dev` URL.

Option B — direct upload with Wrangler (no global install needed):

```bash
pnpm build
pnpm dlx wrangler pages deploy dist --project-name dewey-and-library-friends
```

(First run prompts a one-time Cloudflare login in your browser.)

GitHub Pages also works if the repo is public; Cloudflare Pages works with
a private repo too, which is why it's the default here.

## Project layout

```
src/
  App.tsx                  landing, gym, quest map, friends, routing, modals
  components/
    critter.ts             animated SVG animal artwork
    DrillChrome.tsx        drill header, guide bubble, focus ring, metrics
    GenericDrill.tsx       engine for the 26 generic drills
    CheckoutDrill.tsx      bespoke checkout drill state machine
    Story.tsx              quest player + lost-card boss challenge
  data/content.ts          characters and quests (typed data)
  drills/
    types.ts               typed drill-engine public surface
    builders.ts            queue builders for the 26 generic drills
    checkout.ts            checkout queue + due-date helpers
    cards.ts               gym cards and batches
    replica.ts             replica staff-window HTML generators
    genericShell.ts        generic toolbar/tabs/calendar/shell
    challenge.ts           boss-challenge scenarios and steps
  lib/progress.ts          unified state in localStorage, start-fresh
  lib/speak.ts             narration entry point per character
  lib/narration.ts         MP3 manifest player + iOS unlock + fallback
  lib/voices.ts            British voice picking for the fallback
  styles/tokens.css        global CSS variables (light + dark)
  styles/prototype.css     landing/gym theme + replica-window styling
  styles/global.css        imports + tiny global reset
public/
  audio/                   pre-rendered narration MP3s + manifest.json
  manifest.json            PWA manifest (Dewey icons, incl. maskable)
  sw.js                    service worker (network-first, cache dewey-v4)
  icons/                   Dewey icon set
docs/banner.svg            animated README banner (SMIL, no JS)
tests/                     Vitest behavior suite
```
