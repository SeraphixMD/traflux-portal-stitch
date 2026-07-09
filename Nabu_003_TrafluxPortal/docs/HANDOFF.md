# Hand-off — Traflux Portal (nabu-vue rebuild)

Last updated: 2026-06-16. Written for an agent picking up the next feature slice.

## What this project is

Greenfield Vue 3 SPA at `~/Projects/Nabu_003_TrafluxPortal` replacing the legacy Traflux
customer portal (Nabu pagebuilder JSON under `portal.site.application` — still live,
untouched). Built on the **nabu-vue SDK** (`~/Projects/Nabu_002_Vue`, local clone,
branch `feat/portal-eval-fixes`, ~27 local commits, **never pushed** — MRs later, user's
call). This doubles as the first-ever evaluation of nabu-vue: every doc mismatch, SDK
gap, or workaround MUST be surfaced to the user and logged in `EVALUATION.md` (E1–E37
so far). The original phased plan is at
`~/.claude/plans/git-gitlab-cubitec-be-libraries-javascri-sleepy-milner.md`.

## Non-negotiable working agreements (user-set, learned the hard way)

1. **Canon first, stop guessing.** Before building anything UI: check how shadcn-vue does
   it — docs, components, AND blocks (full compositions). Read them fully. Dense research
   notes from a full doc read live in `docs/shadcn-canon.md` (sidebar family, blocks,
   table/data-table, forms, CLI/components.json mechanics).
2. **Two-bucket rule for divergence from canon:** *explicit choices* (deliberate API/design
   decisions) are retained and marked `// nabu adaptation` / `// nabu addition` in the
   component files; *drift* (outdated/incomplete copies) is replaced by repulling canon.
3. **Fix problems in the SDK, not the app.** App pages are layout-only composition: no
   variant-overriding classes, no raw divs mimicking components. Allowed at page level:
   widths, flex placement, `text-right` column alignment, conditional `invisible`.
4. **Loading conventions:** busy Button shows ONLY a centered spinner (label sr-only)
   in its locked pre-loading footprint; section staleness = `AsyncSection` dim
   (stale-while-revalidate, `revalidating` prop). PaginationBar spins the clicked side.
5. **Commits:** conventional, single line, no body/footer/trailers (NO Co-Authored-By).
   Git identity in BOTH repos is repo-local `Milan Dierick <milan.dierick@cubitec.be>`.
   Never set global git config. Never push. Commit per coherent step in each repo.
6. **Test checkpoints:** after every slice run typecheck + build + the Playwright suite;
   pause for the user to test in the browser. Verify visuals yourself with headless
   screenshots (see Verification below) — don't claim what you haven't seen.

## Environment

- **App**: `~/Projects/Nabu_003_TrafluxPortal`. `pnpm dev` → http://localhost:5173 (run
  in background; restart it after SDK rebuilds). pnpm 9.15.9 lives at `~/.local/bin/pnpm`
  (corepack is gone from node 26).
- **SDK**: `~/Projects/Nabu_002_Vue` (pnpm workspace). After ANY edit there:
  `pnpm build` (and `pnpm test`, `pnpm typecheck`). The app consumes it via `link:` deps;
  Vite `resolve.dedupe` + tsconfig `paths` handle the duplicate-instance hazards.
- **Backend**: existing dev portal `https://portal.dev.traflux.cubitec.be`, reached only
  through the Vite proxy (`/api`, `/environment.json`). No Nabu deployment yet (decided).
  Swagger 2.0: `pnpm generate:api:url` refetches + regenerates `src/api/generated`
  (patch step dedupes colliding params, postprocess re-points runtime to
  `@cubitec/nabu-core/client`).
- **Credentials**: `.env.local` (gitignored) → dev-login button + Playwright. Login
  admin@cubitec.be (3 contexts: traflux ≈11.7k invoices, A.A.B. Bvba, Stad Antwerpen).
- **Shell quirk**: the Bash tool runs zsh — `echo ===` breaks (`== not found`); quote it.
- **curl against the API**: opaque bearer tokens only validate together with the
  `Device-*` cookie → use a cookie jar + bearer (see CLAUDE.md-style examples in
  EVALUATION.md behavior notes).

## Architecture conventions already established (reuse, don't reinvent)

- **Shell**: nabu-core `AppLayout` = canonical Sidebar family (icon-collapse, mobile
  sheet, Cmd+B). Header = SidebarTrigger + **Breadcrumb** (parents from
  `route.meta.breadcrumb: [{label: i18nKey, to}]`, clickable, returning to the target's
  last-visited URL incl. query) + current page title (`route.meta.title` i18n key, or
  dynamic via `usePageTitle().setPageTitle(...)` from nabu-core) + a
  `#page-header-actions` teleport target for page-level action buttons.
- **Sidebar footer** (`src/components/SidebarFooter.vue`): canonical TeamSwitcher-style
  context switcher (testid `context-switcher`, options `context-option`) + NavUser-style
  user menu (testid `user-menu`, logout inside, testid `logout`).
- **Session**: `src/stores/session.ts` (me/contexts/activeContextId, localStorage-
  persisted). Most domain endpoints need `session.activeContextId`. List views watch it
  and reset to offset 0.
- **Lists**: `useServerList` + thin adapter fetchers in `src/api/*.ts` (map domain array
  key → `{results, page}`; convert date filters to `${iso}T00:00:00` / `T23:59:59` —
  backend wants xmlschema dateTime). Filters + offset persist in the URL via
  `useRouteQuery` (`@vueuse/router`) with `mode: 'replace'`. Self-scrolling table:
  `<Table container-class="min-h-0 flex-1 rounded-md border bg-background">` +
  `<TableHeader sticky>` inside `<AsyncSection class="flex min-h-0 flex-1 flex-col gap-3"
  :revalidating="list.isRevalidating.value">`; PaginationBar below with
  `:loading="list.isRevalidating.value"`. Row actions: ghost `icon-sm` Button on EVERY
  row (`invisible` when N/A) so row heights stay uniform.
- **Detail pages**: no list→get endpoint for invoices (E6) — record travels via
  `history.state`; deep-link shows a fallback notice. `setPageTitle()` for the dynamic
  crumb; actions teleport to `#page-header-actions`.
- **Downloads**: generated client returns Blob (runtime fixed); `src/api/download.ts`
  saves it. e2e verifies `%PDF-` magic bytes.
- **Forms**: `FormField` auto-id via `v-slot="{ id }"`; `CheckboxField` for labeled
  checkboxes; `DatePicker`/`DateRangePicker` use ISO-string models, display dd/MM/yyyy.
- **i18n**: `src/messages.ts` en + nl (fr deferred, E10). All labels through `t()`.

## Verification recipe

```bash
# SDK (after edits there)
cd ~/Projects/Nabu_002_Vue && pnpm typecheck && pnpm test && pnpm build
# App
cd ~/Projects/Nabu_003_TrafluxPortal && pnpm typecheck && pnpm exec playwright test --reporter=line
```
31 e2e tests currently green (login/session/logout, list, SWR no-flicker, date filter
wire-format, URL filter persistence, breadcrumb-with-filters, context switch, PDF bytes,
forgot/reset/invite guest flows incl. validation + bogus-token 401, profile load/edit/
cancel/save round-trip, avatar upload, customers list/search/deep-link detail, dead
deep-link not-found, login-redirect deep link, group detail members, context-dependent
nav, settings save round-trip). The avatar e2e leaves a 1x1 red-pixel avatar on the dev
admin account (harmless, overwritten each run); the settings e2e toggles the last plan
group of A.A.B. Bvba and restores it (a mid-run failure can leave it flipped). The
invoices "filters persist" test can flake under parallel load (passes in isolation).
The guest-password "bogus token" test can flake when the backend is slow to respond.
Visual check: use the Playwright MCP plugin (headed mode) to step through pages
interactively, or write a temporary `shot.local.mjs` (see git history for the pattern).
Note: Playwright MCP's `.click()` on reka-ui Switch components double-fires — use the
real browser for verifying role toggles.

## Current functional state

Done: login (+dev 1-click, forgot-password link), session restore/logout, invoices list
(filters, sort, pagination, downloads), invoice detail, context switcher, user menu (with
profile entry + avatar), breadcrumbs, URL-persisted filters, guest flows (`/forgot-password`,
`/reset-password?id&secret`, `/invite/set-password?id&secret` — legacy paths kept so mail
links work; shared `SetPasswordCard`), `/profile` (GET/PUT `/api/otr/account` via
`useEditableForm`, language select from preloaded `language` masterdata, avatar via CMS
`PUT /api/otr/account/{accountId}/avatar` through FileUpload's new `upload` prop),
customers list/detail (branches + collections + **users** with role management + invite),
customer groups list/detail (with group members), customer settings (plan-group toggles,
customer contexts only), **users list** (`/users` — context-scoped, search, role
management dialog with per-role switches, invite/reinvite/uninvite, session refresh after
mutations), **access requests** (`/access-requests` — global list with confirm/deny,
pending-only filter). Both nav items use `can:` permission gating (`account.list`,
`accessRequest.list`). Permission infrastructure wired: `getPermissionContext` in
`createNabuApp`, cache cleared on logout + context switch. Boot resilience: loading
spinner → Dutch maintenance message after 15s timeout (instead of blank page when backend
is down). There is NO live change-password endpoint (E6) — backend ask. Old-portal route
map for parity and the remaining phases live in the plan file; EVALUATION.md holds all
findings + statuses.
Dev-proxy note: both proxy entries use a `keepAlive: false` agent — the backend drops idle
keep-alive sockets and the app boots blank without it (see EVALUATION behavior notes).

## Next feature slices (in intended order, from the approved plan)

1. **Customers & groups** — DONE (2026-06-12). `/customers` (+`/:customerId`),
   `/customer-groups` (+`/:customerGroupId`), `/customer-settings`; adapters
   `src/api/customers.ts`, `customerGroups.ts`, `customerSettings.ts`. Notes:
   - Detail pages deep-link via the real GET endpoints (no history.state).
   - Customer detail shows branches + collections sub-lists per the plan; the LEGACY
     detail instead embeds invoice/report/user lists scoped to the customer — revisit
     when the reports & users slices land. Group detail includes the legacy "members"
     list (customer list with `contextId = groupId`).
   - Nav is context-dependent (legacy skeleton rules) via the new NavItem `visible`
     hook (E34): Customers for project/customerGroup contexts, Groups for project,
     Settings for customer contexts only — the configuration GET lazily INSERTs and
     500s on non-customer contexts (see EVALUATION behavior notes).
   - Settings diverges deliberately from legacy auto-save-per-toggle: ProfileView-style
     view/edit + Save (one PUT), per the approved plan.
   - Group list `q` only matches `customerGroupCode` server-side (legacy placeholder
     said "Name" — a lie); the filter is labeled "Code".
   - Unused for now: `…/customer/code` helper list and `GET /api/otr/customer/legend`
     (legend serves dashboard/planning; empty on dev).
2. **Users & access** — DONE (2026-06-16). `/users` (context-scoped list + role
   management + invite/reinvite/uninvite), `/access-requests` (global list + confirm/deny),
   customer detail users sub-list with role management + invite; `can:` permission gating
   on nav items via `POST /api/otr/security/can`; `getPermissionContext` wired;
   permission cache cleared on logout + context switch; boot timeout → maintenance screen.
   Notes:
   - Admin account privileges: no backend bypass — `admin@cubitec.be` is powerful because
     of a global `Administrator` role with NULL context (applies everywhere). Removing
     customer-level roles does not block the admin. Regular users ARE blocked.
   - Session re-fetched after role mutations + uninvite so the context switcher stays
     current (stale-session fix).
   - Roles are independent (a user can be both Manager and Member — legacy parity).
   - Access requests `confirmed:boolean` = processed, `status:boolean` = outcome
     (true=approved, false=denied). `isNotProcessed` filter = pending only.
   - i18n: `@` in message strings must be escaped as `{'@'}` (vue-i18n linked format).
   - Playwright MCP double-fires click events on reka-ui Switch — Playwright artifact,
     not a real browser bug.
3. **Dashboard** ← NEXT — container overview, wasteMetrics/wasteDistributionMetrics (needs a
   chart lib — E8, none in nabu-ui; check canon: dashboard-01 uses @unovis/vue), invoice
   summary card. Read old `dashboard.json` + memory note re: container "Frequency".
4. **Reports/planning/containers** — report list shape is `GET /api/otr/{contextId}/report`
   (NO `/context/` segment — traflux.interactions style); reuse download helper for
   report requests; planning + print view; container vacation/emptying forms.

## Open threads (small)

- Context-restricted routes have no route guard: switching to a customer context while ON
  `/customer-groups` now degrades to an empty list (adapters tolerate the 204), but a
  meta.contextTypes guard + redirect (mirroring the no-context redirect) would be cleaner.
  Users + access-requests use `can:` gating (permission-based) rather than context-type;
  decide whether to add route guards or keep degrading gracefully.
- Backend hardening ticket: `PUT …/customer/configuration` keys the write on body `id`
  (path contextId is only the permission context) — see EVALUATION behavior notes (IDOR-ish).
- `tsconfig.tsbuildinfo` is tracked (committed once in the scaffold) and dirties on every
  build — should probably be gitignored.
- Lime `--accent` token makes open/hover states loud (e.g. date-picker trigger) — if the
  user complains, remap tokens (accent→muted; lime as separate brand token), don't touch
  components.
- Old portal hides invoice download for two journalCodes — business rule unconfirmed,
  ask the user when polishing invoices.
- `docs/shadcn-canon.md` notes doc/source discrepancies in shadcn-vue itself (e.g.
  SidebarProvider `storage-key` doc'd but not in source) — trust source.
