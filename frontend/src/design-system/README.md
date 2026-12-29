# Tracewell — Design System

**Tracewell** is a Playwright test-reporting dashboard (category: Currents.dev, Playwright HTML reporter, Sorry-Cypress). CI runs upload results — tests, retries, traces, screenshots — and Tracewell shows run history, failures, flaky tests and trends.

Brand direction: **2a** from `Brand Directions.dc.html` — the Tracewell trace-waterfall mark with a lowercase mono wordmark, on an editor-native charcoal palette (the "Passmark" palette). It's built to feel like part of the IDE that devs already use.

## Sources
- Exploration: `Brand Directions.dc.html` (turn 1: 1a Passmark / 1b Tracewell / 1c Shardline; turn 2: 2a / 2b). **2a approved.**
- Palette ancestry: the attached Yahya Qandel VS Code–style design system (`_ds/yahya-qandel-…`): charcoal surfaces, #007acc accent, syntax colors.
- No existing product codebase. Every component and screen here is an original design.

## Index
- `styles.css` — single entry point (only @imports). Link this one file.
- `tokens/` — `fonts.css`, `colors.css` (dark + `[data-theme="light"]`), `typography.css`, `spacing.css`, `effects.css`, `base.css` (`.tw-app`, `.tw-h1`…), `components.css` (`.tw-*` component classes)
- `assets/` — `logo-mark.svg`, `logo-mark-light.svg`, `logo-mark-mono-white.svg`, `logo-full-dark.svg`, `logo-full-light.svg`, `app-icon.svg`, `favicon.svg`
- `components/` — React primitives (see below)
- `guidelines/` — foundation specimen cards
- `ui_kits/dashboard/` — click-through app: runs → run detail → flaky
- `SKILL.md` — Agent Skill manifest for Claude Code

## Components
- **brand/** Logo
- **core/** Button, IconButton, Icon (Lucide), StatusBadge, StatusIcon, Tag, Keycap
- **forms/** Input, Select, Checkbox, Switch
- **data/** Card, Stat, RunBar, RunRow, TestRow
- **navigation/** AppHeader, SideNav (+ SideNavSection, NavItem), Tabs, StatusStrip (+ StatusStripItem)
- **feedback/** Tooltip, Toast, Dialog

Components are thin JSX wrappers over the `.tw-*` classes in `tokens/components.css`. In production you can port either one: the JSX API or the class names.

---

## Content fundamentals
- **Voice:** precise, calm, engineer-to-engineer. It reads like a good CI log or PR description, not marketing copy. No exclamation marks, no "Oops!", no hype.
- **Lead with facts.** Use numbers: "9 tests failed on main · 4m 12s", not "Some tests had issues".
- **Pronouns:** use "you" only in onboarding/empty states ("Run `npx tracewell init` to connect your first project"). Elsewhere, write impersonal labels.
- **Casing:**
  - lowercase for status words (`passed`, `failed`, `flaky`, `skipped`, `timed out`) and for the wordmark `tracewell`
  - Sentence case for headings and buttons ("Re-run failed", "Open trace")
  - UPPERCASE only for 11px chrome labels (card headers, tab labels, nav sections)
- **Separators:** a middle dot ` · ` between metadata. Durations look like `4m 12s` / `12.4s`. Relative times look like `3m ago`. Shas are 7 chars.
- **Identifiers are code.** Spec files, locators and CLI commands go in mono, e.g. `checkout.spec.ts`, `getByTestId('total')`.
- **Destructive copy names the object:** "Delete run #1284?" and say what's lost.
- **Emoji:** never.

## Visual foundations
- **Color:** dark-first. Five layered charcoal surfaces (#181818 → #333333), separated by 1px borders (#2b2b2b / #3c3c3c). Foreground is #cccccc, never pure white. One accent, **#007acc**, used for primary buttons, focus, active tab rule, checkbox/switch on-state and the status strip. Status colors carry all meaning: pass #4EC9B0, fail #F48771, flaky #DCDCAA, skipped #6B6B6B, running #75BEFF. Syntax colors code metadata: branch = yellow, commit = light blue, tag = magenta, env = orange. The light theme (`data-theme="light"`) is for docs, emails and printed reports.
- **Type:** JetBrains Mono everywhere in the app (UI, headings, numbers). Inter only for long-form prose (docs, release notes). Sizes are small and dense: 11 meta/labels, 12 buttons, 13 body, 14 code, 18/24 headings, 48 marketing display only. Headings are weight 600 with slight negative tracking.
- **Spacing:** dense 2–48px scale. Fixed chrome: header 35, tabs 35, row 28, control 26, status strip 22, side nav 220 wide.
- **Backgrounds:** flat solid surfaces only. No gradients, images, textures or patterns. Not even on the marketing hero — use the wordmark on #1e1e1e.
- **Borders over shadows.** Cards are flat, bordered and square. Shadows appear only on floating layers: md for menus/toasts/tooltips, lg for dialogs. Floating layers use a #454545 border.
- **Corner radii:** 0 for panels, tabs, cards and the status strip; 3px for badges, tags, inputs and keycaps; 5px for buttons; 8px for dialogs and standalone rounded cards; pill for the switch only.
- **Status dots are square** (8×8), echoing the square bars of the logo. Result bars are square-ended with 2px gaps.
- **Hover:** swap the background one step lighter (#2a2d2e) and lift muted text to fg. **Press:** one step darker (#37373d). **Selected:** blue wash #04395e. Never use opacity changes or scale transforms.
- **Focus:** 1px #007acc outline, 1px offset.
- **Motion:** 100ms linear for color/background changes; 200ms `cubic-bezier(.2,.8,.2,1)` for the switch knob and panels. No bounces or springs. Dialogs and toasts appear instantly. The only continuous motion: the running dot blinks (1s steps) and the running icon spins.
- **Transparency/blur:** none, except the 50% black modal scrim and the 12–15% status-soft fills.
- **Imagery:** product screenshots (test screenshots, trace frames) are the only images, shown inside a bordered sunken frame. No stock photos or illustrations.
- **Layout:** fixed header on top, side nav on the left, status strip at the bottom, scrollable content in between. Content maxes out at about 1200px. Lists live in `Card padded={false}`.

## Iconography
- **Lucide** (CDN, `lucide@0.460.0`) at 16px, stroke 1.5, `currentColor`, via the `<Icon name="…">` wrapper. Use 14px inside buttons, tags and small rows.
- Status glyphs are fixed: passed `check`, failed `x`, timed out `clock`, flaky `rotate-ccw`, skipped `minus`, running `loader-circle`, all at stroke 2.
- Metadata glyphs: `git-branch`, `git-commit-horizontal`, `tag`, `server`, `file-code`.
- No emoji. The only Unicode used is `·` as a separator, `×` in "retry ×2", `⌘` in keycaps and `/` in breadcrumbs.

## Logo
- The mark is three square-ended bars offset like a trace waterfall: **teal (pass) · gray (neutral) · coral (fail)**. The wordmark is lowercase **tracewell** in JetBrains Mono 600, tracking −0.02em.
- Variants: full / mark; themes: dark (canonical), light (#0e8a72/#3b3b3b/#c4452f), mono (single color, e.g. white on #007acc).
- At 18px and below, use the thicker favicon geometry (handled by `<Logo size>` automatically).
- Clear space: one bar height on every side. Don't round the bars, recolor them outside these themes, or set the wordmark in title case.

## Caveats
- Fonts are loaded from Google Fonts (JetBrains Mono, Inter). Self-host them in production.
- Icons come from the Lucide CDN.
