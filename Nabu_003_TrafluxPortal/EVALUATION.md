# nabu-vue evaluation log

This app is the first consumer of the nabu-vue stack (`@cubitec/nabu-core` + `@cubitec/nabu-ui`).
Every doc mismatch, SDK gap, or workaround found while building it is logged here.

**Package consumption:** started from the GitLab registry (0.1.0); switched to `link:` deps on the
local clone (`~/Projects/Nabu_002_Vue`) so SDK problems get fixed in the SDK instead of worked
around in the app. Fixes live on the local branch **`feat/portal-eval-fixes`** (not pushed — to be
turned into MRs later). The app's `vite.config.ts` dedupes vue/pinia/router/i18n and
`tsconfig.json` maps their types to the app copy, both required when linking.

## Findings

| # | Finding | Resolution |
|---|---------|------------|
| E1 | README lists `@cubitec/recub` (me/contexts store, context-settings, masterdata sources) but `packages/recub` does not exist in the repo | **Open (SDK gap).** Hand-rolled `src/stores/session.ts` |
| E2 | MIGRATION.md §3 calls `public/deployment.json` a "dev proxy target URL"; nabu-core actually fetches `/deployment.json` at runtime as an optional environment-parameters object. No Vite proxy guidance anywhere (the playground uses MSW) | **Open (docs).** Manual proxy in `vite.config.ts`; `public/deployment.json` = `{}` |
| E3 | No scaffolder/CLI; MIGRATION.md only covers migrating an existing Vite app, not greenfield creation | **Open (docs/tooling).** Copied the playground shape by hand |
| E4 | Core `EnvironmentService` called `GET /environment`, but Nabu serves `/environment.json`; the bare path hits the html5-fallback **with HTTP 200**, so masterdata/language preload broke silently | **Fixed upstream** (`fix: fetch environment from environment.json …`) |
| E5 | Core fetch runtime text-decoded every non-JSON body → binary downloads (PDFs) corrupted through the generated client | **Fixed upstream** (`fix: return blobs for binary responses …`); app downloads now use the generated client |
| E6 | Endpoints the old portal used that are NOT in the REST swagger: `invoice.get`, a report detail/get, `account.updatePassword`, `report/{product,sale,traject}/list` | **Open (backend asks).** Invoice detail travels via `history.state`. `updatePassword` verified 2026-06-12: the artifact exists (`portal.site.rest.security.account.updatePassword`) but is mounted in no web-module — there is NO live change-password endpoint; the legacy portal had no password UI on /profile either. Until the backend mounts one, the only path is forgot→reset |
| E7 | Registry read requires an auth token; docs never mention it for consumers | **Documented here.** PAT in `~/.npmrc`; now moot via `link:` |
| E8 | nabu-ui has no chart components (dashboard needs them) | **Open.** Chart lib to pick in the dashboard phase |
| E9 | `useServerList` assumes a `q` search param and a `{results}` array key; Nabu CRUD lists use named filters and domain array keys (`{invoices}`) | **Open (SDK DX).** Thin per-list adapter fetchers |
| E10 | nabu-core ships base locales for `en`/`nl` only while the backend advertises `fr` | **Open.** fr deferred |
| E11 | Platform client hardcodes `/api/otr/...` — an undocumented mount-path convention | **Open (docs).** Traflux already follows it |
| E12 | No logout control anywhere in the SDK layouts or playground; `sidebarFooter` contract only discoverable from source | **Open (SDK gap).** App `SidebarFooter.vue` |
| E13 | Backend swagger declares `contextId` as both path and query param on `/{contextId}/reportMission`; codegen emits invalid TS (duplicate identifier) | **Worked around** (`openapi/patch.mjs`); proper fix = backend swagger or codegen dedupe |
| E14 | Nearly all domain endpoints tagged `Component` → one 49-op `ComponentService` with very long names | **Accepted.** Thin app wrappers |
| E15 | `FormField` didn't associate labels with controls (a11y + testability), even in the SDK's own playground | **Fixed upstream** (`feat: associate form field labels …` — auto `useId` exposed as slot prop) |
| E16 | `AppLayout` root was `min-h-screen` → the window scrolled and the sidebar scrolled away | **Fixed upstream** (`feat: scroll the main area instead of the window …`); app fork removed |
| E17 | `AppLayout` hardcoded `mx-auto max-w-7xl` around the routed view with no opt-out | **Fixed upstream** (new `contentClass` prop, default unchanged); app passes `h-full` |
| E18 | `useResolvedNav` not exported; NabuRoot logic not reusable for custom shells | **Fixed upstream** (exported); fork no longer needed anyway |
| E19 | `Button` had no `loading` state | **Fixed upstream** (`feat: add loading state to button`); no `destructive` variant yet — still open |
| E20 | `Table` hardcoded its `overflow-auto` wrapper → self-scrolling sticky-header tables impossible | **Fixed upstream** (new `containerClass` prop) |
| E21 | Every list refetch (page/filter/sort) flipped `useAsync` status to `loading`, so `AsyncSection` unmounted the table → visible flicker | **Fixed upstream** (stale-while-revalidate in `useAsync` + `revalidating` dim on `AsyncSection`); guarded by an e2e test |
| E22 | The SDK's own playground LoginView hand-rolls a card with utility classes instead of using nabu-ui's `Card`, and binds no FormField ids — the reference app teaches the antipattern that ad-hoc class overrides are fine | **Fixed upstream** (playground now uses `Card`/`CardHeader`/`CardTitle`/`CardContent` + FormField slot ids) |
| E23 | No labeled-checkbox component — every consumer hand-builds `<label class="flex …"><Checkbox/>` (the playground-derived app did it twice with diverging classes) | **Fixed upstream** (new `CheckboxField` in nabu-ui: Checkbox + associated Label via `useId`) |
| E24 | Common data-table needs (bordered container, sticky header, clickable rows, in-row action buttons, tabular digits) had no standardized home, so each usage invented classes — unmanaged ad-hoc variants | **Fixed upstream**: `Table bordered`, `TableHeader sticky`, `TableRow interactive`, table-wide `tabular-nums`, Button `icon-sm` size for row actions, `TableCell` density aligned with shadcn (`py-2`). Convention: action column renders an (invisible-when-absent) icon button on every row so heights stay uniform |

| E25 | nabu-ui had no `components.json` — it was hand-copied, so the shadcn-vue CLI couldn't add or refresh components | **Fixed** (`components.json` at `packages/nabu-ui/`; canonical components now CLI-vendored) |
| E26 | nabu-ui was missing components real apps need: **DropdownMenu**, **Select**, **Spinner**, **Avatar**, Sheet, Tooltip, Separator | **Fixed upstream** (CLI-vendored from the new-york-v4 registry, exported from nabu-ui; `--sidebar-*` tokens + tw-animate-css added) |
| E27 | nabu-ui was a generation behind upstream: 6 components on frozen **radix-vue**, `lucide-vue-next` everywhere, missing canon subcomponents | **Fixed**: staged repull executed — all primitives now from the new-york-v4 registry (reka-ui), `radix-vue` and `lucide-vue-next` removed from both packages, date pickers recomposed on canonical Calendar/RangeCalendar/Popover, missing subcomponents (CardAction, Dialog extras, TableCaption/Footer, native-select) added. Explicit choices retained, marked `nabu adaptation`/`nabu addition` in-file: Button `loading`, TableHeader `sticky`, Table `containerClass`, Badge soft-tint status variants (incl. destructive — the unit test caught that one), carousel type annotations. HSL tokens kept deliberately (apps' brand-override contract; canon is OKLCH) |
| E28 | shadcn-vue ships a complete 23-part **Sidebar family** + blocks; nabu-core's `AppLayout` hand-rolled a weaker shell | **Fixed upstream**: AppLayout rebuilt on SidebarProvider/Sidebar/SidebarInset (same public API); app footer = canonical TeamSwitcher (context switcher) + NavUser (user menu with logout) patterns; cookie-persisted collapse, icon mode, mobile sheet, Cmd+B all free |
| E30 | `useAttachmentUpload`/`FileUpload` hardcode `POST /api/otr/attachments/{ownerId}/{attachmentType}` (nabu.frameworks.attachments) — this backend doesn't mount that framework; its avatar upload is the CMS `PUT /api/otr/account/{accountId}/{type}` with raw file bytes | **Fixed upstream** (`feat: support a custom upload transport in FileUpload` — optional `upload` prop swaps the transport, generic result type). The profile page passes the generated-client call; picker UI stays SDK-owned |
| E31 | Canon login-01/03 place the "Forgot your password?" link inline with the password label; `FormField` had no slot in its label row | **Fixed upstream** (`label-end` slot on FormField) |
| E32 | Canon blocks style inline links with bare anchor utility classes (`text-sm underline-offset-4 hover:underline`); the settled class policy forbids those at page level and nabu-ui had no link primitive | **Fixed upstream** (new `TextLink` in nabu-ui wrapping the canon anchor pattern; `as-child` wraps RouterLink) |
| E33 | `languageEntryLabel` existed in nabu-core's locale module but wasn't exported, while apps need it to label `language` masterdata entries (profile language select; legacy parity = `masterdata-category-language`, value `id`, label `name`) | **Fixed upstream** (exported from nabu-core) |
| E34 | The config-driven nav (`NavItem`) had no way to express context-dependent visibility, while the legacy skeleton hides menus by the active context type (Customers for project/group contexts, Groups for project only, Settings for customer contexts only — the settings endpoint 500s on any other type) | **Fixed upstream** (`visible?: () => boolean` hook on `NavItem`, evaluated reactively in AppLayout; empty sections collapse) |
| E35 | `useServerList` couldn't express an initial sort, while legacy pagebuilder repeats have `defaultOrderBy` (customer list defaults to `name asc`, group list to `customerGroupCode asc`) | **Fixed upstream** (`orderBy` option on `useServerList`, same `'field asc'` format `setOrderBy` cycles) |
| E36 | `useEditableForm.reload()` had no stale-call guard (unlike `useAsync`'s `latestCallId`), so overlapping reloads — e.g. the settings page reloading per context switch — could settle out of order and display (then save) the previous context's record | **Fixed upstream** (`latestCallId` guard in reload, `cancel()` also invalidates in-flight loads; covered by unit tests) |
| E37 | `useServerList`'s built-in 400ms-debounced `setQuery` can't compose with URL-persisted filters (`useRouteQuery`), so search-as-you-type views bypass it and would fire one backend query per keystroke | **Open (SDK gap).** Views debounce the filter watcher themselves (`watchDebounced`, 400ms); consider letting `useServerList` accept an external `q` ref |

| E38 | nabu-ui had no chart components; canon dashboard-01 uses `@unovis/vue` | **Resolved.** `@unovis/vue` + `@unovis/ts` added to the app; `--chart-1`…`--chart-5` CSS tokens defined in `style.css` (not in nabu-ui — app-level brand choice) |
| E39 | `DateRangePicker` had no way to disable past dates (vacation scheduling needs `minDate`) | **Fixed upstream** (`feat: add minDate prop to DateRangePicker` — passes through as `min-value` on RangeCalendar, matching the reka-ui primitive contract) |
| E40 | `GET /api/otr/masterdata/transportType` filters `WHERE priority IS NULL`, excluding basic transport types (R=WASTE, P=PAPER, SWILL=KITCHEN WASTE, PMD) that the waste distribution endpoint still references — the old portal resolves those via the generic Nabu masterdata resolver, not the transportType REST endpoint | **Resolved.** Using `useMasterdataStore().resolve(ids)` from nabu-core, which calls `GET /api/otr/masterdata/entry/resolve` (no priority filter); all transport type names now resolve correctly |
| E41 | `GET /api/otr/context/{contextId}/invoice/summary` returns `{total: null, totalOverdue: null}` for the project context — the invoice list endpoint returns the real counts via `page.totalRowCount` | **Worked around.** Dashboard invoice counts come from the paginated list endpoint, not the summary |
| E42 | `GET /api/otr/context/{contextId}/wasteMetrics` returns 500 when called without `startDate`/`endDate` (swagger marks them optional but the query hits a null `monthPeriod` without bounds) | **Worked around.** Dashboard always sends a 12-month date range |
| E43 | The legacy dashboard's "Documents" panel is a static list of PDF downloads served from `/api/otr/web/application/resources/documents/dashboard/`; there is no dynamic documents endpoint — the file list is baked into the page definition | **Accepted.** Document list hardcoded in the dashboard view; a CMS-backed document registry would be the proper replacement |

**Canon corrections to earlier choices (from `docs/shadcn-canon.md`):** `Table bordered` is NOT canon
(canon: consumer-side `rounded-md border` wrapper div); a sticky table header does not exist in canon
at all; `TableRow interactive`/row-click is not canon (canon: per-row dropdown actions, hover baked in);
canonical row-action trigger is `Button variant="ghost" class="h-8 w-8 p-0"` + `MoreHorizontal` in a
DropdownMenu on every row; canonical loading is a composable `Spinner` inside a disabled button (our
`loading` prop with width-lock + label-swap is an intentional divergence per product decision);
column alignment via `text-right` classes IS canon. These props are kept as documented divergences
unless ruled otherwise.

**Repull analysis (E29, 2026-06-12):** diffed every nabu-ui component against the canonical
new-york-v4 registry (vendored via CLI). Every shared component differs structurally (ours predate
reka-ui `Primitive`/`useVModel`/`data-slot` conventions). Inventory: 6 components on frozen
radix-vue; ours are missing `CardAction`, `DialogClose/Description/Overlay/ScrollContent/Trigger`,
`TableCaption/Footer/utils`, Button `destructive`/`link`/`as-child`. Recommended: **staged repull,
not blind nuke** — (1) `add --overwrite` the 13 primitives with canon equivalents, re-apply the two
deliberate patches (Button `loading`, TableHeader `sticky`) and keep the extras (SortableTableHead);
(2) port date pickers to reka Calendar, then drop radix-vue entirely; (3) keep the no-canon-equivalent
set (common/, FormField, PasswordField, CheckboxField, DateInput) as a clearly-separated extension
layer. A blind delete-everything-and-repull would silently lose the deliberate patches, the
extension components, vue-i18n integration, and the unit tests.

**Loading-state convention (settled):** a busy button shows only the spinner (label goes `sr-only`)
inside its locked pre-loading footprint; section-level staleness is the `AsyncSection` dim.

**Class policy (settled):** pages compose components and may only pass layout classes (widths,
flex placement, column alignment); look-and-feel variations live in nabu-ui/nabu-core as
variants/props — never as utility classes at usage sites.

## Behavior notes (not bugs)

- `applyInitialLocale` prefers the backend's `/environment.json` `currentLanguage` (here `en`)
  over the app's `defaultLanguage` option when no language is stored.
- Opaque bearer tokens only validate together with the `Device-*` cookie — browsers send it
  automatically (`WITH_CREDENTIALS`), but scripted API calls need a cookie jar.
- Reset/invite mails link to `/reset-password?id=<accountId>&secret=<one-time secret>` and
  `/invite/set-password?id=…&secret=…`; both POST `{authenticationId: <id>, secret, password}`
  (`portal.site.rest.security.account.resetPasswordInput`). Legacy rule: min 8 chars, repeat
  check client-side; an expired/used pair answers 401. The new app reuses the legacy paths so
  existing mail templates keep working.
- The account avatar attachment URL (`/api/otr/node/{nodeId}/attachment/{id}`) is publicly
  readable without auth — legacy parity; plain `<img>` tags depend on it.
- The HANDOFF "PasswordField hand-rolls its input" open thread was stale: it has composed canon
  `Input` + ghost icon `Button` since the initial import. Closed without changes.
- The dev backend silently drops idle keep-alive connections; Node's default agent then rides
  dead sockets and proxied requests hang (blank app on `/environment.json`). The Vite proxy now
  uses a `keepAlive: false` agent + `proxyTimeout` for both entries.
- `GET /api/otr/context/{contextId}/customer/configuration` lazily INSERTs the configuration row
  on first read. With a non-customer context the insert violates the `customer_id` foreign key
  and the endpoint answers 500 (HTML error page). The settings page therefore only loads for
  customer contexts (`activeContext.componentName === 'customer'`) and the nav hides the entry
  otherwise — never call that GET with the project context.
- Endpoints answer empty lists with **204 and no body** instead of 200 + empty array — seen on
  customer collections, the customer legend, the customer list for a zero-member group context,
  the customergroup list for non-project contexts, and the get-by-id endpoints for unknown ids.
  The client runtime resolves those to `undefined` even though the generated return types are
  non-optional — every adapter must guard (`output?.results ?? []`; detail fetchers return
  `T | undefined` and views render a not-found block).
- The configuration **update** keys the write on the body `id` (the path contextId is only the
  permission context), so a stale body silently writes another customer's row — the app clears
  the form on context switch (and E36 guards the reload race), but server-side validation that
  body `customerId` matches the context would be the real fix. Backend ticket material.
