# StudyFlow UI redesign: shadcn, one theme, safer login

Approved 2026-12-27.

## Intent
StudyFlow is a study app: students upload PDFs, then chat with them, summarise them, and practise with
flashcards, quizzes, Daily Review and a focus timer. The owner wants every page (home, login, sign-up,
legal, and every page after login) to share one polished, durable look, built mostly from mature UI
libraries rather than hand-made parts, with subtle motion. Login should be harder to abuse.

## Goals
- One theme everywhere: white and airy, one green brand colour, soft pastel cards per study type
  (documents green, flashcards indigo, quizzes amber, focus pink; the existing colour tokens).
- shadcn/ui is the base for buttons, inputs, cards, dialogs, tabs, tooltips, dropdowns, badges,
  avatars, scroll areas, separators, sheets and the chat panel. Aceternity / Magic UI patterns
  (built on the same stack) for a few accents only.
- Redesigned home page, split-screen login and sign-up, a cleaner app shell and dashboard.
- The streak becomes its own Activity card: day count, seven-day row, best streak, today's hint.
- Cloudflare Turnstile on login and sign-up; off until keys are configured, so nothing breaks.
- A security pass following Cloudflare's security-audit method, run by one agent.
- Dev servers stay running for the owner (frontend 5174, backend 5050).

## Non-goals
- No new features or backend data changes beyond what the streak card and Turnstile need.
- No copying of the Dribbble shots; they are inspiration (pastel course cards, Mondly's activity card).

## Anti-goals
- Heavy or constant motion. Motion is short, eased, once per view, and respects reduced motion.
- Breaking existing behaviour: all tests keep passing, streaming chat keeps working.
- Exposing secrets or enabling Turnstile in production without keys.

## Constraints
- React 19, Vite 7, Tailwind 4, TypeScript; shadcn's Tailwind 4 setup with an `@/` alias.
- At most one helper agent, used only if really needed (token limits).
- Ports 5000 and 5173 belong to other projects.

## Approaches
1. **shadcn as the base, existing components re-skinned onto it (chosen).** Add shadcn primitives,
   map current tokens to shadcn CSS variables, then rebuild pages on them. Keeps behaviour and tests.
2. A full rewrite of pages from scratch on shadcn blocks: more uniform, but loses tested behaviour
   and costs far more.
3. Only restyle with Tailwind: cheap, but ignores the owner's wish for library components.

## Builder's calls
- shadcn components are added through the shadcn CLI into `src/components/ui/` (existing custom
  ui files keep their names). Accent effects are written in the Aceternity/Magic UI style locally,
  without heavy dependencies.
- Turnstile: Cloudflare's always-pass test keys in local development; production reads
  `VITE_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` and skips the check when unset.
- "ComfyUI" is an image tool, not a web library, so it is not used.
