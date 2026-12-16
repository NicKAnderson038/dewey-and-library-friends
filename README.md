<p align="center">
  <img src="docs/banner.svg" alt="Dewey and Library Friends" width="900" />
</p>

<p align="center">
  <strong>▶ <a href="https://dewey-and-library-friends.pages.dev">Play Dewey and Library Friends</a></strong>
  <br />
  <em>Placeholder link — swap in the real Cloudflare Pages URL once deployed.</em>
</p>

# Dewey and Library Friends

A fun, whimsical, **client-side-only** training app for library staff.
Dewey the snowshoe cat and six animal friends guide new staff through
story quests that teach everyday library-system tasks: cataloguing search
(including what to do when a title search comes up empty), check-out,
check-in, holds, and patron lookup.

- **No backend, no accounts, no patron data.** Everything runs in the
  browser; progress and theme live in `localStorage`.
- **Gentle by design.** Wrong choices earn a hint from your guide, never a
  fail. Finishing a quest earns stars and a badge.
- **Meet the friends.** Clickable biography cards for all seven animals.
- **Optional British voices.** A speaker toggle narrates with male/female
  British-accented English via the browser's built-in speech synthesis
  (exact voices depend on the visitor's device; it falls back gracefully).
- **Light/dark themes** that follow the device automatically, with a button
  to pin a choice.
- **Mobile-first**, bluish and cutesy, and installable as a PWA
  (`manifest.json` + service worker for offline use).

> This is an original training aid that simulates tasks and concepts. It is
> not affiliated with, and does not reproduce the interface of, any library
> system vendor.

## Tooling

- **Vite+ CLI (`vp`) is the main builder** — dev, build, preview, and test.
- **The Vite+ runtime uses pnpm**: installs and scripts run through pnpm
  (pinned via the `packageManager` field and `pnpm-lock.yaml`). No npm/yarn.
- **TypeScript** throughout, with quests/characters as typed data.
- **Vitest** behavior tests ship with the app (see below).
- **CSS Modules** for component styles; colors, fonts, spacing, and radii
  live as **global CSS variables** in `src/styles/tokens.css` (light and
  dark token sets). Modules reference variables only.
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

- quest integrity — every step link resolves, every quest is completable,
  exactly one correct choice per step, hints on wrong choices;
- cataloguing search — exact-title miss, keyword/author/ISBN rescue;
- progress save/load/reset in browser storage;
- theme auto-follow vs manual override persistence;
- British male/female voice selection and its fallback chain;
- all seven characters present with biographies and roles.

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

## Add a quest

Quests are typed data — no engine changes needed:

1. Open `src/data/quests.ts` and add a `Quest` object: `id`, `title`,
   `guideId` (a character id from `src/data/characters.ts`), `summary`,
   `badge`, and `steps`.
2. Each step has a `scene` (story text), a `prompt`, `choices` (exactly
   one `correct: true`; give wrong choices a gentle `hint`), and `next`
   (the following step's id, or `null` to complete the quest).
3. Run `pnpm test` — the integrity tests verify your step links resolve
   and the quest can be finished.
4. New guide? Add them to `src/data/characters.ts` with a biography, role,
   voice gender, and an `art` variant (add artwork in
   `src/components/Animal.tsx` if it's a new species).

## Project layout

```
src/
  App.tsx               screens: welcome/quest map, quest, done, bio modal
  components/Animal.tsx animated SVG friends (+ Animal.module.css)
  data/characters.ts    the seven friends and their biographies
  data/quests.ts        the five story quests (typed data)
  lib/search.ts         pretend catalogue + title/keyword/author/ISBN search
  lib/progress.ts       stars/badges in localStorage, start-fresh
  lib/theme.ts          auto/manual light-dark preference
  lib/voices.ts         British voice picking with fallback
  styles/tokens.css     global CSS variables (light + dark)
  styles/global.css     tiny global reset
public/
  manifest.json         PWA manifest (Dewey icons, incl. maskable)
  sw.js                 service worker (offline app shell)
  icons/                Dewey icon set
docs/banner.svg         animated README banner (SMIL, no JS)
tests/                  Vitest behavior suite
```
