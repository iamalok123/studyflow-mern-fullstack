# StudyFlow UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every StudyFlow page on shadcn/ui with one consistent theme, a new streak card, Cloudflare Turnstile on login and sign-up, and a single-agent security pass.

**Architecture:** shadcn primitives live in `frontend/src/components/ui/`; existing shared components (`common/Button`, `common/Modal`, `common/ConfirmDialog`, `common/Tabs`) keep their props and delegate to them, so pages and tests keep working while the look changes. Turnstile is a backend middleware plus one frontend widget, both inert when keys are missing.

**Tech Stack:** React 19, Vite 7, Tailwind 4, TypeScript, shadcn/ui (Radix), lucide-react, Express 5, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-27-ui-redesign-design.md`

## Global Constraints
- Theme: white and airy, brand green `#10B981`/`#059669`; type colours doc `#059669`, card `#6366F1`, quiz `#D97706`, focus `#DB2777`.
- Motion: short (≤400 ms), eased, once per view, disabled under `prefers-reduced-motion`.
- Turnstile is skipped when `TURNSTILE_SECRET_KEY` (backend) / `VITE_TURNSTILE_SITE_KEY` (frontend) is unset.
- Local test keys only: site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`.
- Ports: frontend 5174, backend 5050. Never touch 5000 or 5173.
- One agent; at most one helper, only if really needed.
- Every existing test keeps passing; no secrets in commits.

## Review Focus
- A failed login must reset the Turnstile widget, or the next attempt sends a used token → test in Task 4.
- Google sign-in must not require Turnstile (Google already verified the person) → test in Task 3.
- Turnstile script blocked or Cloudflare unreachable: the form shows a clear error, never hangs → Tasks 3 and 4.
- Reduced motion: no animation runs when the OS asks for less motion → Task 1 CSS rule, checked in Task 9.
- 375 px phones: no sideways scroll on any page → checked in Task 9.

---

### Task 1: shadcn foundation and theme tokens
**Files:** Create `frontend/components.json`, `frontend/src/lib/utils.ts`, shadcn files under `frontend/src/components/ui/`. Modify `frontend/vite.config.ts`, `frontend/tsconfig.json`, `frontend/tsconfig.app.json`, `frontend/src/index.css`.

**Produces:** `cn(...inputs: ClassValue[]): string` in `@/lib/utils`; shadcn `button, input, label, card, badge, dialog, alert-dialog, tabs, tooltip, dropdown-menu, avatar, scroll-area, separator, sheet, textarea, skeleton, progress, sonner`-free set (keep react-hot-toast); `@/` alias to `src/`.

- [ ] Add `@/*` → `./src/*` to both tsconfigs and `resolve.alias` in Vite.
- [ ] Run `npx shadcn@latest init` (Tailwind 4, neutral base) then `npx shadcn@latest add` the list above.
- [ ] Map shadcn CSS variables in `index.css` to the theme (primary = brand green, radius 0.875rem) and add a global `@media (prefers-reduced-motion: reduce)` rule that stops animations and transitions.
- [ ] Run `npx tsc -b && npx vitest run --maxWorkers=3 && npx vite build`; expect all green.
- [ ] Commit `feat(frontend): add shadcn/ui and theme tokens`.

### Task 2: shared components on shadcn
**Files:** Modify `common/Button.tsx`, `Modal.tsx`, `ConfirmDialog.tsx`, `Tabs.tsx`, `EmptyState.tsx`, `PageHeader.tsx`, `Spinner.tsx`, `LoadError.tsx`, `ListToolbar.tsx`, `GenerateQuantityModal.tsx`.

**Consumes:** Task 1 primitives. **Produces:** unchanged props for every file listed.

- [ ] Re-implement each on the matching shadcn primitive (Button→`ui/button`, Modal→`ui/dialog`, ConfirmDialog→`ui/alert-dialog`, Tabs→`ui/tabs`), keeping props, roles and accessible names the tests query.
- [ ] Run all frontend tests; expect 84+ passing.
- [ ] Commit `refactor(frontend): build shared components on shadcn`.

### Task 3: Turnstile on the backend
**Files:** Create `backend/utils/turnstile.ts`, `backend/middlewares/turnstile.ts`, `backend/test/turnstile.test.ts`. Modify `backend/routes/authRoutes.ts`, `backend/middlewares/securityHeaders.ts` if it sets a CSP.

**Produces:** `verifyTurnstile(token: string, ip?: string): Promise<boolean>`; `requireTurnstile: RequestHandler` reading `req.body.turnstileToken`.

- [ ] Write tests: `passes through when TURNSTILE_SECRET_KEY is unset`; `400 "Please complete the security check" when the key is set and the token is missing`; `next() when siteverify returns success:true`; `403 when success:false`; `503 "Security check unavailable, try again" when fetch throws`; `POST /google does not use requireTurnstile`.
- [ ] Run them; expect failures.
- [ ] Implement: POST to `https://challenges.cloudflare.com/turnstile/v0/siteverify` with `secret`, `response`, `remoteip`, 5 s timeout; mount on `/register` and `/login` only.
- [ ] Run backend tests (`--maxWorkers=3`) and `tsc --noEmit`; expect green.
- [ ] Add local test keys to the gitignored `.env` files. Commit `feat(security): verify Cloudflare Turnstile on login and sign-up`.

### Task 4: auth pages redesign with Turnstile widget
**Files:** Create `frontend/src/components/auth/AuthLayout.tsx`, `frontend/src/components/auth/TurnstileWidget.tsx`, `frontend/test/AuthPages.test.tsx`. Modify `pages/Auth/LoginPage.tsx`, `RegisterPage.tsx`, `services/authService.ts`.

**Produces:** `TurnstileWidget({ onToken(token: string|null), resetKey: number })` rendering nothing when `VITE_TURNSTILE_SITE_KEY` is unset; `authService.login(email, password, turnstileToken?)`, `register(username, email, password, turnstileToken?)`.

- [ ] Tests: `login sends turnstileToken`; `submit disabled until the token arrives when a site key is set`; `a failed login bumps resetKey`; `widget script failure shows "Security check could not load"`.
- [ ] Implement a split layout: form card (shadcn Card, Input, Label, Button) on the left, a calm brand panel with study stats on the right (hidden under `lg`).
- [ ] Run frontend tests; commit `feat(frontend): redesign login and sign-up`.

### Task 5: home and public pages
**Files:** Modify `components/homeSection/*`, `components/homeComponents/*`, `pages/Home/Home.tsx`, `pages/Legal/*`, `pages/NotFoundPage.tsx`.

- [ ] Rebuild nav, hero (product preview of the real app), how-it-works, pastel feature cards per study type, AI section, testimonials, CTA and footer with shadcn Card/Badge/Button; one subtle spotlight/grid accent in the Aceternity style; remove dead `#` links or point them to real sections.
- [ ] Legal and 404 pages use the same header, width and type scale.
- [ ] Build and check in the browser at 1440 and 375 px; commit `feat(frontend): redesign home and public pages`.

### Task 6: app shell, dashboard and streak card
**Files:** Modify `layout/Sidebar.tsx`, `SidebarNav.tsx`, `Header.tsx`, `AppLayout.tsx`, `dashboard/*`. Create `dashboard/ActivityCard.tsx`. Test `frontend/test/streak.test.ts`.

**Produces:** `streakSummary(activity: { date: string; count: number }[], current: number): { current: number; best: number; week: { date: string; studied: boolean }[]; studiedToday: boolean }` in `dashboard/activity.ts`.

- [ ] Tests: `best is the longest run of consecutive studied days`; `week has the last 7 days ending today`; `studiedToday false when today's count is 0`; `best is at least current`.
- [ ] Implement, then build `ActivityCard` (count, seven-day row, best, hint "Study today to keep your streak" / "Done for today"); move it out of the hero.
- [ ] Re-skin sidebar (shadcn Tooltip when collapsed, Sheet on mobile), header (DropdownMenu for the account), stat tiles and panels on Card.
- [ ] Run tests; commit `feat(frontend): new app shell, dashboard and streak card`.

### Task 7: chat panel and study pages on shadcn
**Files:** Modify `components/chat/*`, `components/ai/AnswerPanel.tsx`, `documents/*`, `workspaces/*`, `workspace-detail/*`, `flashcards/*`, `quizzes/*`, `study/*`, `focus/*`, `command/*`, and pages under `Documents, Workspaces, Flashcards, Quizzes, Review, Profile`.

- [ ] Chat: ScrollArea message list, Avatar per role, Textarea composer with Button, Badge source chips; keep streaming, stop/retry and the roles `ChatInterface.test.tsx` uses.
- [ ] List and detail pages: Card grids with pastel type accents, Badge statuses, Input search, DropdownMenu actions; quizzes and flashcards use Progress.
- [ ] Run all frontend tests and build; commit `feat(frontend): move chat and study pages to shadcn`.

### Task 8: single-agent security pass (Cloudflare security-audit method)
**Files:** Create `docs/security/2026-12-27-audit.md`; code fixes where findings are confirmed, each with a test.

- [ ] Recon (trust boundaries: auth, uploads, AI prompts, CORS, rate limits), hunt with the skill's web/auth, client-side, AI/LLM and cloud classes, try to disprove each candidate, record confirmed / needs-validation / rejected.
- [ ] Fix confirmed issues with tests; run backend tests; commit `fix(security): ...` per fix and `docs(security): audit report`.

### Task 9: verification
- [ ] Frontend: `tsc -b`, `eslint .`, `vitest run`, `vite build`. Backend: `tsc --noEmit`, `vitest run --maxWorkers=3`.
- [ ] Browser: every public and signed-in page at 1440, 1024, 768, 375 px with a temporary local account; no console errors, no sideways scroll; reduced motion honoured; test account removed afterwards.
- [ ] Leave dev servers running. Report what changed; push only when the owner asks.
