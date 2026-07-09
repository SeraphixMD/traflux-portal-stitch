# shadcn-vue Sidebar — Complete Reference

Sources: docs page `https://www.shadcn-vue.com/docs/components/sidebar` (raw markdown `apps/v4/content/docs/components/sidebar.md` in `unovue/shadcn-vue@dev`, 926 lines, read in full) + the actual v4 registry component source (`apps/v4/registry/new-york-v4/ui/sidebar/`, all 26 files read) + `apps/v4/assets/css/main.css`. Where docs and source disagree, both are reported and flagged.

Install: `npx shadcn-vue@latest add sidebar`. Built on **reka-ui** (`Primitive`, `createContext`, `TooltipProvider`) + `@vueuse/core` + cva. Composes with shadcn-vue `Sheet`, `Tooltip`, `Button`, `Input`, `Separator`, `Skeleton`, `DropdownMenu`, `Collapsible`.

## 1. Constants (utils.ts)

```ts
SIDEBAR_COOKIE_NAME = "sidebar_state"
SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7   // 7 days
SIDEBAR_WIDTH = "16rem"
SIDEBAR_WIDTH_MOBILE = "18rem"
SIDEBAR_WIDTH_ICON = "3rem"
SIDEBAR_KEYBOARD_SHORTCUT = "b"
```

`useSidebar` / `provideSidebarContext` are created with reka-ui `createContext<...>("Sidebar")` — calling `useSidebar()` outside a `SidebarProvider` throws.

## 2. Complete component list (index.ts exports)

Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger, plus `useSidebar`, `sidebarMenuButtonVariants` (cva), types `SidebarProps`, `SidebarMenuButtonVariants`. There is also an internal **SidebarMenuButtonChild.vue** (not exported) used by SidebarMenuButton for the tooltip wrapping. Every component takes a `class` prop merged via `cn()`; all have a default slot only (no named slots anywhere).

### SidebarProvider
Props: `defaultOpen?: boolean` (default = `!document.cookie.includes("sidebar_state=false")` — i.e. cookie-driven), `open?: boolean` (controlled, works with `v-model:open` via `useVModel`), `class`. Emits `update:open`. Provides context; `setOpen` writes the cookie: `document.cookie = "sidebar_state=${open}; path=/; max-age=604800"`. Registers a window `keydown` listener: `cmd+b` / `ctrl+b` → `toggleSidebar()` (preventDefault). `isMobile = useMediaQuery("(max-width: 768px)")`. `state = computed(open ? "expanded" : "collapsed")`. Renders `<TooltipProvider :delay-duration="0">` wrapping a div with `data-slot="sidebar-wrapper"`, inline style `--sidebar-width: 16rem; --sidebar-width-icon: 3rem`, class `group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full`.
⚠️ Docs discrepancy: the docs' "Persisted State" section shows a `storage-key` prop (`<SidebarProvider storage-key="sidebar">`) — **the v4 source has no `storageKey` prop**; persistence is automatic via the `sidebar_state` cookie. Also the docs' "Props" tables under SidebarProvider/Sidebar are empty placeholders, and the "Width" heading mistakenly contains the open-state text. Trust the source.

### Sidebar
Props (defaults): `side: "left" | "right"` = "left"; `variant: "sidebar" | "floating" | "inset"` = "sidebar"; `collapsible: "offcanvas" | "icon" | "none"` = "offcanvas"; `class`. `inheritAttrs: false`. Three render branches:
1. `collapsible === "none"` → plain `<div data-slot="sidebar" class="bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col">`.
2. **Mobile** (`isMobile`) → `<Sheet :open="openMobile" @update:open="setOpenMobile">` with `<SheetContent data-sidebar="sidebar" data-slot="sidebar" data-mobile="true" :side="side" class="bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden" :style="{'--sidebar-width': '18rem'}">`, an `sr-only` SheetHeader (SheetTitle "Sidebar", SheetDescription "Displays the mobile sidebar") for a11y, and slot inside `div.flex.h-full.w-full.flex-col`.
3. **Desktop** → outer `<div class="group peer text-sidebar-foreground hidden md:block" data-slot="sidebar" :data-state="state" :data-collapsible="state==='collapsed' ? collapsible : ''" :data-variant="variant" :data-side="side">` containing (a) a **gap div** `relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear group-data-[collapsible=offcanvas]:w-0 group-data-[side=right]:rotate-180`, icon-collapsed width `w-(--sidebar-width-icon)` or, for floating/inset, `w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]`; (b) the **fixed container** `fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex`, `left-0`/`right-0` with offcanvas slide-out `left-[calc(var(--sidebar-width)*-1)]`; floating/inset get `p-2` and icon width `+ --spacing(4) + 2px`, plain variant gets `group-data-[side=left]:border-r group-data-[side=right]:border-l`; inside that, inner `div[data-sidebar=sidebar]` `bg-sidebar flex h-full w-full flex-col` plus floating-only `rounded-lg border border-sidebar-border shadow-sm`.

### useSidebar (composable)
Returns `{ state: ComputedRef<"expanded"|"collapsed">, open: Ref<boolean>, setOpen(v), isMobile: Ref<boolean>, openMobile: Ref<boolean>, setOpenMobile(v), toggleSidebar() }`. `toggleSidebar` toggles `openMobile` on mobile, else `setOpen` (which persists to cookie). Docs "Custom Trigger": `const { toggleSidebar } = useSidebar()` then `<Button @click="toggleSidebar">`.

### Structural pieces
- **SidebarHeader / SidebarFooter** — `<div data-slot="sidebar-header|sidebar-footer" data-sidebar="header|footer" class="flex flex-col gap-2 p-2">`. Sticky top/bottom by virtue of column flex layout.
- **SidebarContent** — `<div data-slot="sidebar-content" data-sidebar="content" class="flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden">` (the scrollable area).
- **SidebarGroup** — `<div data-sidebar="group" class="relative flex w-full min-w-0 flex-col p-2">`.
- **SidebarGroupLabel** — reka `Primitive` (`as`/`asChild` props), `data-sidebar="group-label"`, class `text-sidebar-foreground/70 ring-sidebar-ring flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium outline-hidden transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0` + icon-collapse hide `group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0`.
- **SidebarGroupAction** — Primitive (`as`/`asChild`), `data-sidebar="group-action"`, absolutely positioned `top-3.5 right-3 aspect-square w-5`, hover bg/text sidebar-accent, mobile hit-area expander `after:absolute after:-inset-2 md:after:hidden`, hidden in icon mode. Docs example: `<SidebarGroupAction><Plus /><span class="sr-only">Add Project</span></SidebarGroupAction>` inside SidebarGroupLabel.
- **SidebarGroupContent** — `<div data-sidebar="group-content" class="w-full text-sm">`.
- **SidebarInput** — wraps ui `Input`, `data-sidebar="input"`, class `bg-background h-8 w-full shadow-none`.
- **SidebarSeparator** — wraps ui `Separator`, `data-sidebar="separator"`, class `bg-sidebar-border mx-2 w-auto`.
- **SidebarInset** — renders `<main data-slot="sidebar-inset" class="bg-background relative flex w-full flex-1 flex-col md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2">`. Pairs with `variant="inset"` (sidebar is `peer`, wrapper gets `has-data-[variant=inset]:bg-sidebar`).
- **SidebarTrigger** — ui `Button variant="ghost" size="icon"`, `data-sidebar="trigger"`, class `h-7 w-7`, `PanelLeft` lucide icon + `<span class="sr-only">Toggle Sidebar</span>`, `@click="toggleSidebar"`.
- **SidebarRail** — `<button data-sidebar="rail" aria-label="Toggle Sidebar" title="Toggle Sidebar" tabindex="-1" @click="toggleSidebar">`; invisible 4px-wide edge strip: `hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 ... sm:flex` with cursor direction logic (`cursor-w-resize`/`e-resize` flipping by `data-side` and `data-state=collapsed`) and offcanvas repositioning. Place as last child of `<Sidebar>`.

### Menu pieces
- **SidebarMenu** — `<ul data-sidebar="menu" class="flex w-full min-w-0 flex-col gap-1">`.
- **SidebarMenuItem** — `<li data-sidebar="menu-item" class="group/menu-item relative">`.
- **SidebarMenuAction** — Primitive (`as` default "button", `asChild`), props `showOnHover?: boolean`; `data-sidebar="menu-action"`, absolute `top-1.5 right-1 aspect-square w-5`, top offset adapts to sibling button size via `peer-data-[size=sm|default|lg]/menu-button:top-1|1.5|2.5`, hidden in icon mode; with `showOnHover`: `md:opacity-0` until `group-hover/menu-item`, `group-focus-within/menu-item`, or `data-[state=open]`. (The menu button reserves room via `group-has-data-[sidebar=menu-action]/menu-item:pr-8`.)
- **SidebarMenuBadge** — `<div data-sidebar="menu-badge" class="text-sidebar-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums select-none ...">`, same size-based top offsets, hidden in icon mode.
- **SidebarMenuSkeleton** — props `showIcon?: boolean`; `data-sidebar="menu-skeleton"`, row `flex h-8 items-center gap-2 rounded-md px-2`; optional `Skeleton.size-4` icon (`data-sidebar="menu-skeleton-icon"`) + text skeleton `h-4 max-w-(--skeleton-width) flex-1` with random width `50–90%` set as `--skeleton-width`.
- **SidebarMenuSub** — `<ul data-slot="sidebar-menu-sub" class="border-sidebar-border mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l px-2.5 py-0.5 group-data-[collapsible=icon]:hidden">`. ⚠️ Source bug: its `data-sidebar` attr is `"menu-badge"` (copy-paste error), only `data-slot` says `sidebar-menu-sub`.
- **SidebarMenuSubItem** — `<li data-sidebar="menu-sub-item" class="group/menu-sub-item relative">`.
- **SidebarMenuSubButton** — Primitive, **default `as: "a"`**, props `size?: "sm" | "md"` (default "md" → text-sm; sm → text-xs), `isActive?: boolean` → `data-active`, `data-size`; class `text-sidebar-foreground ... flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 outline-hidden focus-visible:ring-2 ... [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0` + `data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground`, hidden in icon mode. (Docs examples lazily reuse SidebarMenuItem/Button inside SidebarMenuSub; the dedicated Sub* components exist and are preferred.)

## 3. SidebarMenuButton (full detail)

Two-layer design: exported **SidebarMenuButton.vue** handles tooltip, delegates everything else (via `reactiveOmit(props, "tooltip")` + `$attrs`) to **SidebarMenuButtonChild.vue**, which renders a reka `Primitive`.

Props: `PrimitiveProps` (`as` default `"button"`, `asChild`) + `variant?: "default" | "outline"`, `size?: "default" | "sm" | "lg"`, `isActive?: boolean`, `class`, `tooltip?: string | Component`.

Rendered attributes: `data-slot="sidebar-menu-button"`, `data-sidebar="menu-button"`, `data-size="{size}"`, `data-active="{isActive}"`.

cva (`sidebarMenuButtonVariants`) base: `peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0`.
Variants — `variant`: default = `hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`; outline = `bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]`. `size`: default = `h-8 text-sm`; sm = `h-7 text-xs`; lg = `h-12 text-sm group-data-[collapsible=icon]:p-0!` (lg is the canonical header/footer "team switcher / user" button size).

- **Link rendering**: `<SidebarMenuButton as-child><a :href="url"><Icon /><span>Label</span></a></SidebarMenuButton>` (docs-canonical), or `:as="'a'"`/router-link via `as`/`asChild` (reka Primitive semantics).
- **Active state**: `:is-active="true"` → `data-active="true"` → accent bg + `font-medium` + accent foreground. No router integration — you compute it.
- **Tooltip**: pass `tooltip` (string or component). Button gets wrapped in `Tooltip > TooltipTrigger as-child`; `TooltipContent side="right" align="center" :hidden="state !== 'collapsed' || isMobile"` — i.e. tooltip only shows when sidebar is icon-collapsed on desktop. TooltipProvider (delay 0) comes from SidebarProvider.
- In icon-collapse mode the button forces `size-8!`/`p-2!` so only the (first) icon shows; `[&>span:last-child]:truncate` handles label overflow; icons are normalized `size-4 shrink-0`.

## 4. Recommended app shell & behavior

Canonical layout (docs "Usage"):

```
SidebarProvider
├── Sidebar (side/variant/collapsible)
│   ├── SidebarHeader  → SidebarMenu > SidebarMenuItem > SidebarMenuButton size="lg" (logo/team)
│   ├── SidebarContent → SidebarGroup > SidebarGroupLabel + SidebarGroupContent > SidebarMenu > SidebarMenuItem > SidebarMenuButton
│   ├── SidebarFooter  (user menu)
│   └── SidebarRail
└── SidebarInset (<main>)
    └── header with SidebarTrigger class="-ml-1" … + page content
```

Minimal variant: `SidebarProvider > AppSidebar + <main><SidebarTrigger /><slot /></main>`. Inset header example uses `flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12`.

- **Mobile**: automatic — below 768px the Sidebar renders as a Sheet (18rem wide, default close button hidden, sr-only title/description), controlled by `openMobile`/`setOpenMobile`; `toggleSidebar`/SidebarTrigger work transparently.
- **Persistence**: cookie `sidebar_state=true|false; path=/; max-age=604800`, written on every `setOpen`; `defaultOpen` default reads it back (SSR frameworks can read the cookie server-side). No localStorage.
- **Keyboard**: `⌘B`/`Ctrl+B` global toggle, constant `SIDEBAR_KEYBOARD_SHORTCUT = "b"`.
- **Controlled**: `<SidebarProvider :open="open" @update:open="open = $event">` (or `v-model:open`).
- **Collapsible groups/menus**: wrap in `Collapsible default-open class="group/collapsible"`; trigger chevron rotates via `group-data-[state=open]/collapsible:rotate-90`; for groups, `SidebarGroupLabel as-child > CollapsibleTrigger`; for menus, `CollapsibleTrigger as-child > SidebarMenuButton`, sub-items in `CollapsibleContent > SidebarMenuSub`.

**data-\* attributes** (styling hooks, per docs "use `data-sidebar` and `data-state`"): on desktop Sidebar root: `data-state="expanded|collapsed"`, `data-collapsible="offcanvas|icon|''"` (set only while collapsed), `data-variant`, `data-side`, `data-slot="sidebar"`; mobile adds `data-mobile="true"`. Every part carries `data-sidebar="sidebar|header|footer|content|group|group-label|group-action|group-content|input|separator|trigger|rail|menu|menu-item|menu-button|menu-action|menu-badge|menu-skeleton|menu-skeleton-icon|menu-skeleton-text|menu-sub-item|menu-sub-button"` and most have a matching `data-slot`. Menu buttons add `data-size`, `data-active`. Named Tailwind groups/peers: `group/sidebar-wrapper`, `group` + `peer` (sidebar root), `group/menu-item`, `peer/menu-button`, `group/menu-sub-item`, `group/collapsible` (user-supplied).

**Layout CSS vars**: `--sidebar-width` (16rem; 18rem mobile override), `--sidebar-width-icon` (3rem), set by SidebarProvider/Sidebar — docs: "The sidebar automatically sets the --sidebar-width CSS variable. You can use this to adjust the layout of your main content." Also `--skeleton-width` (skeleton only).

**Theme color vars** — two generations:
- Docs page (Installation + Theming sections) lists HSL vars: `--sidebar-background`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring` (with `:root` and `.dark` values, e.g. `--sidebar-background: 0 0% 98%` / dark `240 5.9% 10%`).
- **Actual Tailwind v4 setup** (main.css, what the v4 registry components use): plain `--sidebar` (NOT `--sidebar-background`) + the same other 7 names, defined in **oklch** (`:root --sidebar: oklch(0.985 0 0)`, `.dark --sidebar: oklch(0.205 0 0)`, `--sidebar-border` dark: `oklch(1 0 0 / 10%)`), mapped in `@theme inline` as `--color-sidebar: var(--sidebar)` … `--color-sidebar-ring: var(--sidebar-ring)`, yielding utilities used throughout the components: `bg-sidebar`, `text-sidebar-foreground`, `bg-sidebar-primary`, `text-sidebar-primary-foreground`, `bg-sidebar-accent`, `text-sidebar-accent-foreground`, `border-sidebar-border`, `ring-sidebar-ring`. For a Tailwind v4 SDK, implement the v4 set; treat the docs' `--sidebar-background` HSL block as stale.

## 5. Canonical footer user/account menu (docs "SidebarFooter")

```vue
<SidebarFooter>
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton>
            <User2 /> Username
            <ChevronUp class="ml-auto" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" class="w-(--reka-popper-anchor-width)">
          <DropdownMenuItem><span>Account</span></DropdownMenuItem>
          <DropdownMenuItem><span>Billing</span></DropdownMenuItem>
          <DropdownMenuItem><span>Sign out</span></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</SidebarFooter>
```

Key conventions: trigger is a `SidebarMenuButton` via `DropdownMenuTrigger as-child` (open state styled by the button's `data-[state=open]:hover:*` classes); menu opens `side="top"`; width matches the button via reka-ui popper var `w-(--reka-popper-anchor-width)`. Per-item row menus use the same pattern with `SidebarMenuAction` as trigger and `DropdownMenuContent side="right" align="start"`. Header brand/team-switcher uses `SidebarMenuButton size="lg"` with an icon tile `flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground` + two-line text block.

## Gotchas to carry into nabu-vue
1. `storage-key` prop is documented but unimplemented; persistence = hardcoded `sidebar_state` cookie.
2. Docs prop tables are empty in the published page; values above come from source.
3. `SidebarMenuSub` ships with wrong `data-sidebar="menu-badge"`.
4. Tooltip on SidebarMenuButton requires the implicit `TooltipProvider` from SidebarProvider and only displays when `state === 'collapsed' && !isMobile`.
5. Mobile breakpoint is hardcoded at 768px (`useMediaQuery`), not a Tailwind token.
6. `variant="inset"` only looks right when content lives in `SidebarInset` (peer-based margins) and the wrapper picks up `has-data-[variant=inset]:bg-sidebar`.
7. Icon-collapse hides: group labels, group/menu actions, badges, and all submenus; only `SidebarMenuButton` (forced 32×32) remains.

=====

# shadcn-vue BLOCKS — exhaustive research notes

Source of truth: https://www.shadcn-vue.com/blocks (+ /blocks/sidebar), registry JSON served at `https://www.shadcn-vue.com/r/styles/new-york-v4/{block-name}.json` (NOTE: `new-york-v4`, not `new-york` — `/r/styles/new-york/...` and `/r/{name}.json` both 404). Repo source: `github.com/unovue/shadcn-vue`, branch `dev`, path `apps/v4/registry/new-york-v4/blocks/`. Block descriptions live in `apps/v4/registry/new-york-v4/blocks/_meta.ts` and `_registry.ts`.

## 1. COMPLETE BLOCK ENUMERATION

Install command pattern: `npx shadcn-vue add <block-id>`. Preview at `/view/<block-id>`. Categories on the site: featured, sidebar, login, signup, otp, calendar.

**Sidebar (categories: ["sidebar","dashboard"]):**
- sidebar-01 — A simple sidebar with navigation grouped by section.
- sidebar-02 — A sidebar with collapsible sections.
- sidebar-03 — A sidebar with submenus.
- sidebar-04 — A floating sidebar with submenus.
- sidebar-05 — A sidebar with collapsible submenus.
- sidebar-06 — A sidebar with submenus as dropdowns.
- sidebar-07 — A sidebar that collapses to icons.
- sidebar-08 — An inset sidebar with secondary navigation.
- sidebar-09 — Collapsible nested sidebars.
- sidebar-10 — A sidebar in a popover.
- sidebar-11 — A sidebar with a collapsible file tree.
- sidebar-12 — A sidebar with a calendar.
- sidebar-13 — A sidebar in a dialog.
- sidebar-14 — A sidebar on the right.
- sidebar-15 — A left and right sidebar.
- sidebar-16 — A sidebar with a sticky site header.

**Dashboard:** dashboard-01 — "A dashboard with sidebar, charts and data table." deps: `@unovis/vue`, `@unovis/ts`, `@tanstack/vue-table`, `@tabler/icons-vue`; registryDeps: sidebar, chart, card, select, badge, button, checkbox, dropdown-menu, label, table, tabs, avatar, separator. Files: page.vue + components/{AppSidebar, ChartAreaInteractive, DataTable, DragHandle, DraggableRow, NavDocuments, NavMain, NavSecondary, NavUser, SectionCards, SiteHeader}.vue

**Login (["authentication","login"]):** login-01 — A simple login form. login-02 — A two column login page with a cover image. login-03 — A login page with a muted background color. login-04 — A login page with form and image. login-05 — A simple email-only login page.

**Signup (["authentication","signup"]):** signup-01 — A simple signup form. signup-02 — Two column with cover image. signup-03 — Muted background. signup-04 — Form and image. signup-05 — Simple signup form with social providers.

**OTP (["authentication","otp"]):** otp-01 — A simple OTP verification form. otp-02 — Two column with cover image. otp-03 — Muted background. otp-04 — Form and image. otp-05 — Simple OTP form with social providers.

**Products:** products-01 (exists in registry dir; not in `_meta.ts`; a product table block).

**Calendar (["calendar","date"]), calendar-01..32** (these are component-level examples, `mobile:"component"`): 01 simple calendar; 02 multiple months/single selection; 03 multiple months/multiple selection; 04 single month range; 05 multiple months range; 06 range w/ min days; 07 range w/ min+max days; 08 disabled days; 09 disabled weekends; 10 Today button; 11 start/end of month; 12 localized; 13 month+year dropdown; 14 booked/unavailable days; 15 week numbers; 16 time picker; 17 time picker inline; 18 variable size; 19 presets; 20 time presets; 21 custom days/formatters; 22 date picker; 23 date range picker; 24 date+time picker; 25 date+time range picker; 26 date range picker w/ time; 27 chart filter; 28 input w/ date picker; 29 natural language date picker; 30 little-date; 31 event slots; 32 date picker in drawer.

Also in registry: `sidebar-demo` and `demo-sidebar*` items (docs demos: demo-sidebar, demo-sidebar-header, demo-sidebar-footer, demo-sidebar-group, demo-sidebar-group-collapsible, demo-sidebar-group-action, demo-sidebar-menu, demo-sidebar-menu-action, demo-sidebar-menu-sub, demo-sidebar-menu-collapsible, demo-sidebar-menu-badge, demo-sidebar-controlled).

## 2. SIDEBAR-07 (collapsible icon sidebar + footer user menu) — FULL DETAIL

Registry JSON meta: `name: "sidebar-07"`, `type: "registry:block"`, `description: "A sidebar that collapses to icons"`, registryDependencies: `["breadcrumb","separator","sidebar","collapsible","dropdown-menu","avatar"]`, no npm dependencies.

**File structure** (page is `registry:page` with `target: "pages/sidebar/index.vue"`; components are `registry:component`, no target):
```
sidebar-07/
  page.vue
  components/AppSidebar.vue
  components/NavMain.vue
  components/NavProjects.vue
  components/NavUser.vue
  components/TeamSwitcher.vue
```

**page.vue** — two `<script>` blocks: a plain `<script lang="ts">` exporting block metadata (`export const description`, `export const iframeHeight = "800px"`, `export const containerClass = "w-full h-full"`) and `<script setup lang="ts">` importing AppSidebar + ui pieces. Template verbatim shape:
```html
<SidebarProvider>
  <AppSidebar />
  <SidebarInset>
    <header class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div class="flex items-center gap-2 px-4">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4" />
        <Breadcrumb><BreadcrumbList>
          <BreadcrumbItem class="hidden md:block"><BreadcrumbLink href="#">Building Your Application</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator class="hidden md:block" />
          <BreadcrumbItem><BreadcrumbPage>Data Fetching</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList></Breadcrumb>
      </div>
    </header>
    <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div class="grid auto-rows-min gap-4 md:grid-cols-3">
        <div class="bg-muted/50 aspect-video rounded-xl" /> <!-- x3 -->
      </div>
      <div class="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
    </div>
  </SidebarInset>
</SidebarProvider>
```
Key conventions: SidebarProvider wraps everything; AppSidebar is a sibling of SidebarInset; SidebarInset holds header + content. Header height collapse reacts via `group-has-data-[collapsible=icon]/sidebar-wrapper:h-12` (the provider renders a `group/sidebar-wrapper`). Placeholder content uses only `bg-muted/50 aspect-video rounded-xl`.

**AppSidebar.vue** — props: `withDefaults(defineProps<SidebarProps>(), { collapsible: "icon" })` (SidebarProps type imported from the ui/sidebar index), then `<Sidebar v-bind="props">`. Sample `data` object defined inline in script (user{name,email,avatar}, teams[{name,logo:LucideComponent,plan}], navMain[{title,url,icon,isActive?,items:[{title,url}]}], projects[{name,url,icon}]). Template:
```html
<Sidebar v-bind="props">
  <SidebarHeader><TeamSwitcher :teams="data.teams" /></SidebarHeader>
  <SidebarContent>
    <NavMain :items="data.navMain" />
    <NavProjects :projects="data.projects" />
  </SidebarContent>
  <SidebarFooter><NavUser :user="data.user" /></SidebarFooter>
  <SidebarRail />
</Sidebar>
```
ZERO ad-hoc classes at this level — pure component composition. Icons from `@lucide/vue`.

**NavMain.vue** — `defineProps<{ items: {title,url,icon?:LucideIcon,isActive?:boolean,items?:{title,url}[]}[] }>()`. Composition: `SidebarGroup > SidebarGroupLabel("Platform") + SidebarMenu`, then per item a `Collapsible as-child :default-open="item.isActive" class="group/collapsible"` wrapping `SidebarMenuItem`; inside: `CollapsibleTrigger as-child > SidebarMenuButton :tooltip="item.title"` containing `<component :is="item.icon" v-if="item.icon" /> <span>{{ item.title }}</span> <ChevronRight class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />`; then `CollapsibleContent > SidebarMenuSub > SidebarMenuSubItem > SidebarMenuSubButton as-child > <a :href="subItem.url"><span>...</span></a>`. **Active wiring**: data-driven `isActive` flag → `:default-open` on Collapsible (sidebar-07 style). In flat sidebars (sidebar-01) it's `<SidebarMenuButton as-child :is-active="childItem.isActive"><a :href="...">` — `is-active` prop on SidebarMenuButton renders the active state. `:tooltip` on SidebarMenuButton is what shows the label when collapsed to icon.

**NavProjects.vue** — `SidebarGroup class="group-data-[collapsible=icon]:hidden"` (whole group hides in icon mode — the canonical way). `useSidebar()` gives `{ isMobile }`. Each `SidebarMenuItem`: `SidebarMenuButton as-child > a` + `DropdownMenu` whose `DropdownMenuTrigger as-child` wraps `SidebarMenuAction show-on-hover` (`MoreHorizontal` icon + `<span class="sr-only">More</span>`). `DropdownMenuContent class="w-48 rounded-lg" :side="isMobile ? 'bottom' : 'right'" :align="isMobile ? 'end' : 'start'"`. Items have icon with `class="text-muted-foreground"`. Trailing static item: `SidebarMenuButton class="text-sidebar-foreground/70"`.

**NavUser.vue (footer user dropdown)** — `defineProps<{ user: {name,email,avatar} }>()`, `const { isMobile } = useSidebar()`. Composition: `SidebarMenu > SidebarMenuItem > DropdownMenu`; trigger: `DropdownMenuTrigger as-child > SidebarMenuButton size="lg" class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"` containing `Avatar class="h-8 w-8 rounded-lg"` (AvatarImage + `AvatarFallback class="rounded-lg"`>CN), then `<div class="grid flex-1 text-left text-sm leading-tight"><span class="truncate font-medium">{{user.name}}</span><span class="truncate text-xs">{{user.email}}</span></div>`, then `ChevronsUpDown class="ml-auto size-4"`. Content: `DropdownMenuContent class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg" :side="isMobile ? 'bottom' : 'right'" align="end" :side-offset="4"` — note the Reka UI CSS var `--reka-dropdown-menu-trigger-width` for matching trigger width. Inside: `DropdownMenuLabel class="p-0 font-normal"` repeating the avatar row (`div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm"`), `DropdownMenuSeparator`, `DropdownMenuGroup`(Sparkles "Upgrade to Pro"), separator, `DropdownMenuGroup`(BadgeCheck Account / CreditCard Billing / Bell Notifications), separator, LogOut item. Icons placed bare inside DropdownMenuItem (no classes — item styles icons via data-slot).

**TeamSwitcher.vue** — `defineProps<{ teams: {name,logo:Component,plan}[] }>()`, `const activeTeam = ref(props.teams[0]!)`. Trigger same pattern as NavUser (`SidebarMenuButton size="lg"` + open-state classes); logo tile: `div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"` with `<component :is="activeTeam.logo" class="size-4" />`. Content `class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg" align="start" :side="isMobile ? 'bottom' : 'right'" :side-offset="4"`; `DropdownMenuLabel class="text-xs text-muted-foreground"`; per-team `DropdownMenuItem class="gap-2 p-2" @click="activeTeam = team"` with `div class="flex size-6 items-center justify-center rounded-sm border"` + `DropdownMenuShortcut>⌘{{index+1}}`; "Add team" item with `rounded-md border bg-transparent` tile and `font-medium text-muted-foreground` text.

## 3. LOGIN-01 — FULL DETAIL

Meta: `name: login-01`, `type: registry:block`, description "A simple login form.", registryDependencies `["button","card","field","input"]` (NOTE: uses the **field** component — Field/FieldGroup/FieldLabel/FieldDescription — not raw Label), categories ["authentication","login"]. Files: `page.vue` (target `pages/login/index.vue`) + `components/LoginForm.vue`.

**page.vue** (entire template):
```html
<div class="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
  <div class="w-full max-w-sm">
    <LoginForm />
  </div>
</div>
```

**LoginForm.vue** — class passthrough pattern: `defineProps<{ class?: HTMLAttributes["class"] }>()` + root `<div :class="cn('flex flex-col gap-6', props.class)">` using `cn` from lib/utils. Card composition verbatim:
```html
<Card>
  <CardHeader>
    <CardTitle>Login to your account</CardTitle>
    <CardDescription>Enter your email below to login to your account</CardDescription>
  </CardHeader>
  <CardContent>
    <form>
      <FieldGroup>
        <Field>
          <FieldLabel for="email">Email</FieldLabel>
          <Input id="email" type="email" placeholder="m@example.com" required />
        </Field>
        <Field>
          <div class="flex items-center">
            <FieldLabel for="password">Password</FieldLabel>
            <a href="#" class="ml-auto inline-block text-sm underline-offset-4 hover:underline">Forgot your password?</a>
          </div>
          <Input id="password" type="password" required />
        </Field>
        <Field>
          <Button type="submit">Login</Button>
          <Button variant="outline" type="button">Login with Google</Button>
          <FieldDescription class="text-center">Don't have an account? <a href="#">Sign up</a></FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  </CardContent>
</Card>
```
No widths/spacing on Card/Inputs/Buttons — FieldGroup/Field own vertical rhythm; buttons stack full-width inside a Field.

**login-03 variant** (muted background): page wrapper `div class="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10"` > `div class="flex w-full max-w-sm flex-col gap-6"` > brand link (`a class="flex items-center gap-2 self-center font-medium"` with logo tile `bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md` + `GalleryVerticalEnd class="size-4"`) > LoginForm. Its form adds `CardHeader class="text-center"`, `CardTitle class="text-xl"`, social buttons with inline SVG, and `FieldSeparator`.

## 4. DASHBOARD-01 COMPOSITION HIGHLIGHTS

page.vue: provider gets sizing via CSS vars, sidebar gets `variant="inset"`:
```html
<SidebarProvider :style="{ '--sidebar-width': 'calc(var(--spacing) * 72)', '--header-height': 'calc(var(--spacing) * 12)' }">
  <AppSidebar variant="inset" />
  <SidebarInset>
    <SiteHeader />
    <div class="flex flex-1 flex-col">
      <div class="@container/main flex flex-1 flex-col gap-2">
        <div class="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />
          <div class="px-4 lg:px-6"><ChartAreaInteractive /></div>
          <DataTable :data="data" />
        </div>
      </div>
    </div>
  </SidebarInset>
</SidebarProvider>
```
AppSidebar here uses `collapsible="offcanvas"`, header brand via `SidebarMenuButton as-child class="data-[slot=sidebar-menu-button]:!p-1.5"`, `NavSecondary ... class="mt-auto"` to pin to bottom, same `SidebarFooter > NavUser`. SiteHeader: `header class="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)"` with `SidebarTrigger class="-ml-1"` + vertical Separator `class="mx-2 data-[orientation=vertical]:h-4"`. SectionCards shows parent-styling-children convention: grid wrapper `*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4`; each `Card class="@container/card"` with `CardHeader > CardDescription + CardTitle class="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl" + CardAction > Badge variant="outline"` and `CardFooter class="flex-col items-start gap-1.5 text-sm"`.

## 5. CROSS-CUTTING CONVENTIONS ("no ad-hoc classes" rules observed)

1. **Page level**: only layout primitives (flex/grid/gap/p-*/min-h-svh/max-w-sm) and `bg-muted/50` placeholders. Never colors/borders/typography on ui components except documented slots.
2. **Composition skeleton is always**: `SidebarProvider > (AppSidebar + SidebarInset)`; AppSidebar always = `Sidebar > SidebarHeader + SidebarContent + SidebarFooter + SidebarRail`; content sections are extracted into NavXxx.vue components taking plain data props (`items`, `projects`, `user`, `teams`), sample data lives in AppSidebar script.
3. **Recurring exact class strings**: trigger open-state `data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground`; dropdown width `w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg`; icon-mode hiding `group-data-[collapsible=icon]:hidden`; collapse-reactive header `group-has-data-[collapsible=icon]/sidebar-wrapper:h-12`; chevron rotation `group-data-[state=open]/collapsible:rotate-90` paired with `class="group/collapsible"` on Collapsible; `SidebarTrigger class="-ml-1"`; Separator `data-[orientation=vertical]:h-4`; avatar `h-8 w-8 rounded-lg`; text stack `grid flex-1 text-left text-sm leading-tight` + `truncate font-medium`/`truncate text-xs`.
4. **Reka UI specifics** (vs React shadcn): `as-child` kebab-case, `:side-offset`, CSS var is `--reka-dropdown-menu-trigger-width` (not `--radix-...`); Tailwind v4 arbitrary-var syntax `w-(--var)` / `h-(--header-height)`.
5. **Responsiveness**: `const { isMobile } = useSidebar()` drives dropdown `:side`/`:align` (bottom/end on mobile, right/start on desktop).
6. **Class passthrough on leaf form components**: `defineProps<{ class?: HTMLAttributes['class'] }>()` + `cn('defaults', props.class)` on the root element.
7. **Icons**: `@lucide/vue` (LucideIcon type for props; `Component` type for logo props); dashboard-01 uses `@tabler/icons-vue`.
8. **Registry file targets**: pages map to `pages/{category}/index.vue`; components have no target (CLI default → components dir).

=====

NOTES: shadcn-vue Table + Data Table (canon, from www.shadcn-vue.com current docs = repo `unovue/shadcn-vue` branch `dev`, `apps/v4` — Tailwind v4 / new-york-v4 registry; component sources verified from registry files, docs verified from page markdown + live demos)

================================================================
1. TABLE PRIMITIVES — EXACT DEFAULT CLASSES (registry `new-york-v4/ui/table/`)
================================================================
All are thin wrappers: `defineProps<{ class?: HTMLAttributes['class'] }>()`, classes merged via `cn(defaults, props.class)`, each carries a `data-slot` attribute. No other props (no bordered, no sticky, no variant props exist in canon).

- **Table** (`Table.vue`): renders a WRAPPER DIV — `<div data-slot="table-container" class="relative w-full overflow-auto">` containing `<table data-slot="table" class="w-full caption-bottom text-sm">`. The wrapper div IS part of the component; it is the scroll container. It has NO border/rounding. The `class` prop goes on the `<table>`, not the wrapper.
- **TableHeader**: `<thead data-slot="table-header" class="[&_tr]:border-b">`
- **TableBody**: `<tbody data-slot="table-body" class="[&_tr:last-child]:border-0">`
- **TableFooter**: `<tfoot data-slot="table-footer" class="bg-muted/50 border-t font-medium [&>tr]:last:border-b-0">`
- **TableRow**: `<tr data-slot="table-row" class="hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors">` — hover state and selected-state styling are baked into the primitive on every row.
- **TableHead**: `<th data-slot="table-head" class="text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 *:[[role=checkbox]]:translate-y-0.5">` — header height is **h-10**, padding **px-2**.
- **TableCell**: `<td data-slot="table-cell" class="p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 *:[[role=checkbox]]:translate-y-0.5">` — cell padding is **p-2** (uniform, not px-4). `whitespace-nowrap` is default on both head and cell. Checkbox-bearing cells lose right padding and nudge the checkbox down 0.5.
- **TableCaption**: `<caption data-slot="table-caption" class="text-muted-foreground mt-4 text-sm">`
- **TableEmpty** (`TableEmpty.vue` — Vue-port extra, exported but NOT used in any docs example): props `{ class?, colspan?: number }` (colspan default 1, v-bound onto the cell); renders `<TableRow><TableCell class="p-4 whitespace-nowrap align-middle text-sm text-foreground" :colspan><div class="flex items-center justify-center py-10"><slot/></div></TableCell></TableRow>`.
- **index.ts** exports: Table, TableBody, TableCaption, TableCell, TableEmpty, TableFooter, TableHead, TableHeader, TableRow.
- **ui/table/utils.ts** (registry): `valueUpdater<T>(updaterOrValue: Updater<T>, ref: Ref<T>)` — `ref.value = isFunction(updaterOrValue) ? updaterOrValue(ref.value) : updaterOrValue`. Docs import it from `@/components/ui/table/utils`; the live demo imports from `@/lib/utils` (both exist in the wild).

================================================================
2. BORDERED CONTAINER — OUTSIDE the component
================================================================
Canon: the border is NOT a prop and NOT inside Table. The data-table guide always wraps the consumer-side markup: `<div class="rounded-md border"><Table>…</Table></div>` (docs prose snippets write it `class="border rounded-md"`, the live demo writes `class="rounded-md border"` — same thing). The plain Table page demo (invoices) has NO border wrapper at all — bare `<Table>` with caption/header/body/footer. So: basic table = borderless; data table = externally wrapped bordered box. There is no `bordered` prop in canon.

================================================================
3. TABLE PAGE (docs/components/table) — full content
================================================================
- Title "Table", description "A responsive table component."
- Install: CLI `npx shadcn-vue@latest add table`; Manual = copy GitHub source of the ui/table dir, fix import paths.
- Usage example (verbatim structure): `<Table>` > `<TableCaption>A list of your recent invoices.</TableCaption>` > TableHeader > TableRow > `<TableHead class="w-[100px]">Invoice` / `<TableHead>Status` / `<TableHead>Method` / `<TableHead class="text-right">Amount`; TableBody > TableRow > `<TableCell class="font-medium">INV001` / Paid / Credit Card / `<TableCell class="text-right">$250.00`.
- Live demo additionally has 7 invoice rows and a `<TableFooter><TableRow><TableCell colspan="3">Total</TableCell><TableCell class="text-right">$2,500.00</TableCell></TableRow></TableFooter>`.
- **Column alignment** is done with per-cell utility classes: `text-right` on BOTH the TableHead and the TableCell of the numeric column; `w-[100px]` to fix a column width on TableHead; `font-medium` on the key cell. No align prop.
- That's the entire page. No mention of sticky headers, scrolling, heights, or borders.

================================================================
4. DATA TABLE PAGE (docs/components/data-table) — full content
================================================================
Title "Data Table", desc "Powerful table and datagrids built using TanStack Table." Philosophy section: every data table is unique; a monolithic data-table component loses headless-UI flexibility, so the docs are a build-your-own guide starting from `<Table />`. Callout: extract to a reusable component if reused.

**Install**: `npx shadcn-vue@latest add table` + `npm install @tanstack/vue-table`.

**Data**: `interface Payment { id: string; amount: number; status: 'pending'|'processing'|'success'|'failed'; email: string }`.

**Project structure**: `components/payments/columns.ts`, `data-table.vue`, `data-table-dropdown.vue`, plus `app.vue` that fetches data (`onMounted`, `data = ref<Payment[]>([])`) and renders `<DataTable :columns="columns" :data="data" />` inside `<div class="container py-10 mx-auto">`.

**Column defs** (`columns.ts`): `import { h } from 'vue'`; `export const columns: ColumnDef<Payment>[]`; `header` can be a string, or a render fn `() => h('div', { class: 'text-right' }, 'Amount')`; `cell: ({ row }) => …` using `row.getValue('amount')`, `Intl.NumberFormat('en-US', { style:'currency', currency:'USD' })`, returning `h('div', { class: 'text-right font-medium' }, formatted)`. Status cell: `h('div', { class: 'capitalize' }, row.getValue('status'))`; email cell: `h('div', { class: 'lowercase' }, …)`.

**DataTable.vue core**: `<script setup lang="ts" generic="TData, TValue">`; props `{ columns: ColumnDef<TData, TValue>[]; data: TData[] }`; `useVueTable({ get data() { return props.data }, get columns() { return props.columns }, getCoreRowModel: getCoreRowModel() })` (getter syntax for reactivity). Template:
```
<div class="border rounded-md">
  <Table>
    <TableHeader>
      <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
        <TableHead v-for="header in headerGroup.headers" :key="header.id">
          <FlexRender v-if="!header.isPlaceholder" :render="header.column.columnDef.header" :props="header.getContext()" />
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <template v-if="table.getRowModel().rows?.length">
        <TableRow v-for="row in table.getRowModel().rows" :key="row.id"
          :data-state="row.getIsSelected() ? 'selected' : undefined">
          <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
            <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
          </TableCell>
        </TableRow>
      </template>
      <template v-else>
        <TableRow><TableCell :colspan="columns.length" class="h-24 text-center">No results.</TableCell></TableRow>
      </template>
    </TableBody>
  </Table>
</div>
```
**Empty state** = single row, `colspan = columns.length`, classes `h-24 text-center`, text "No results.". **No loading state is covered anywhere** in either page.

**ROW ACTIONS (exact)**: separate `DataTableDropDown.vue`. Trigger: `<DropdownMenuTrigger as-child><Button variant="ghost" class="w-8 h-8 p-0"><span class="sr-only">Open menu</span><MoreHorizontal class="w-4 h-4" /></Button></DropdownMenuTrigger>` — i.e. **ghost-variant Button, square via explicit `h-8 w-8 p-0` classes (NOT `size="icon"`), lucide `MoreHorizontal` at `h-4 w-4`, with an sr-only label**. Icons import from `@lucide/vue`. Content: `<DropdownMenuContent align="end">` > `<DropdownMenuLabel>Actions</DropdownMenuLabel>` > item "Copy payment ID" (`navigator.clipboard.writeText(id)`) > `<DropdownMenuSeparator />` > "View customer" > "View payment details". Column def: `{ id: 'actions', enableHiding: false, cell: ({ row }) => { const payment = row.original; return h('div', { class: 'relative' }, h(DropdownAction, { payment })) } }` — rendered in **every row**, last column, no header. Docs note: use `row.original` for row data (e.g. id for a DELETE call). The live demo implements the same dropdown via VueUse `createReusableTemplate` instead of a child component, passing `onExpand: row.toggleExpanded`.

**PAGINATION**: add `getPaginationRowModel: getPaginationRowModel()` → auto pages of 10. Controls BELOW the bordered div: `<div class="flex items-center justify-end py-4 space-x-2">` with two buttons: `<Button variant="outline" size="sm" :disabled="!table.getCanPreviousPage()" @click="table.previousPage()">Previous</Button>` and same with `getCanNextPage()/nextPage()` for "Next". That's the canonical simple composition.

**SORTING**: state `const sorting = ref<SortingState>([])`; table opts add `getSortedRowModel: getSortedRowModel()`, `onSortingChange: updaterOrValue => valueUpdater(updaterOrValue, sorting)`, `state: { get sorting() { return sorting.value } }`. Sortable header = **ghost Button rendered IN the header cell** via column def:
```ts
header: ({ column }) => h(Button, {
  variant: 'ghost',
  onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
}, () => ['Email', h(ArrowUpDown, { class: 'ml-2 h-4 w-4' })])
```
(`ArrowUpDown` from `@lucide/vue`; the simple version always shows ArrowUpDown, no direction-aware icon). Page also defines `cn` (clsx+twMerge) and explains `valueUpdater` semantics.

**FILTERING**: toolbar `<div class="flex items-center py-4">` with `<Input class="max-w-sm" placeholder="Filter emails..." :model-value="table.getColumn('email')?.getFilterValue() as string" @update:model-value="table.getColumn('email')?.setFilterValue($event)" />`; add `getFilteredRowModel()`, `columnFilters = ref<ColumnFiltersState>([])`, `onColumnFiltersChange` via valueUpdater, state getter.

**VISIBILITY**: `columnVisibility = ref<VisibilityState>({})`, `onColumnVisibilityChange`; toolbar gains `<DropdownMenu>` with trigger `<Button variant="outline" class="ml-auto">Columns <ChevronDown class="w-4 h-4 ml-2" /></Button>`; content `align="end"` lists `<DropdownMenuCheckboxItem v-for="column in table.getAllColumns().filter((column) => column.getCanHide())" class="capitalize" :modelValue="column.getIsVisible()" @update:modelValue="(value) => column.toggleVisibility(!!value)">{{ column.id }}</DropdownMenuCheckboxItem>`.

**ROW SELECTION**: column def `{ id: 'select', header: ({ table }) => h(Checkbox, { modelValue: table.getIsAllPageRowsSelected(), 'onUpdate:modelValue': v => table.toggleAllPageRowsSelected(!!v), ariaLabel: 'Select all' }), cell: ({ row }) => h(Checkbox, { modelValue: row.getIsSelected(), 'onUpdate:modelValue': v => row.toggleSelected(!!v), ariaLabel: 'Select row' }), enableSorting: false, enableHiding: false }` — demo header adds indeterminate: `table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')`. State `rowSelection = ref({})` + `onRowSelectionChange`. Selected styling: consumer sets `:data-state="row.getIsSelected() ? 'selected' : undefined"` (demo: `row.getIsSelected() && 'selected'`) on TableRow → primitive's `data-[state=selected]:bg-muted` kicks in. Count display: `<div class="flex-1 text-sm text-muted-foreground">{{ table.getFilteredSelectedRowModel().rows.length }} of {{ table.getFilteredRowModel().rows.length }} row(s) selected.</div>` inside the `flex items-center justify-end space-x-2 py-4` footer row alongside the pagination buttons.

**EXPANDING**: `expanded = ref<ExpandedState>({})`, `getExpandedRowModel()`, `onExpandedChange`; body iterates `<template v-for="row">` rendering the normal TableRow plus `<TableRow v-if="row.getIsExpanded()"><TableCell :colspan="row.getAllCells().length">{{ JSON.stringify(row.original) }}</TableCell></TableRow>`; dropdown gains "Expand" item emitting `expand`; actions cell passes `onExpand: row.toggleExpanded`.

**REUSABLE COMPONENTS section** (from Tasks example; icons via `~icons/radix-icons/*`):
- `DataTableColumnHeader` (sortable+hideable header): props `{ column: Column<Task, any>, title: string }`, `inheritAttrs: false`. If `column.getCanSort()`: wrapper `cn('flex items-center space-x-2', $attrs.class)`, DropdownMenu trigger `<Button variant="ghost" size="sm" class="-ml-3 h-8 data-[state=open]:bg-accent">` showing title + direction icon (`ArrowDownIcon` if `getIsSorted()==='desc'`, `ArrowUpIcon` if `'asc'`, else `CaretSortIcon`, all `w-4 h-4 ml-2`); content `align="start"` with items Asc (`toggleSorting(false)`), Desc (`toggleSorting(true)`), separator, Hide (`toggleVisibility(false)`), each item icon `mr-2 h-3.5 w-3.5 text-muted-foreground/70` (EyeNoneIcon for Hide). Else: plain `<div :class="$attrs.class">{{ title }}</div>`. Used as `header: ({ column }) => h(DataTableColumnHeader, { column, title: 'Email' })`.
- `DataTablePagination` (advanced): root `<div class="flex items-center justify-between px-2">`; left = selected-count text (`flex-1 text-sm text-muted-foreground`); right `flex items-center space-x-6 lg:space-x-8` containing: "Rows per page" (`text-sm font-medium`) + `<Select>` (`SelectTrigger class="h-8 w-[70px]"`, `SelectContent side="top"`, items 10/20/30/40/50, `@update:model-value="table.setPageSize"`); page indicator `<div class="flex w-[100px] items-center justify-center text-sm font-medium">Page {{ pageIndex + 1 }} of {{ table.getPageCount() }}</div>`; four icon buttons all `variant="outline"` `class="w-8 h-8 p-0"` with `w-4 h-4` icons and sr-only labels — first page (`DoubleArrowLeftIcon`, `hidden … lg:flex`, `setPageIndex(0)`), prev (`ChevronLeftIcon`, `previousPage()`), next (`ChevronRightIcon`, `nextPage()`), last (`DoubleArrowRightIcon`, `hidden … lg:flex`, `setPageIndex(getPageCount()-1)`), prev/first disabled on `!getCanPreviousPage()`, next/last on `!getCanNextPage()`. Usage `<DataTablePagination :table="table" />`.
- `DataTableViewOptions` (column toggle): computed `table.getAllColumns().filter(c => typeof c.accessorFn !== 'undefined' && c.getCanHide())`; trigger `<Button variant="outline" size="sm" class="hidden h-8 ml-auto lg:flex"><MixerHorizontalIcon class="w-4 h-4 mr-2" />View</Button>`; content `align="end" class="w-[150px]"` with label "Toggle columns", separator, capitalize checkbox items.

================================================================
5. STICKY HEADERS / SCROLLING / FIXED HEIGHTS
================================================================
**Neither page mentions sticky headers, scrollable bodies, or fixed/max heights at all.** No sticky prop, no example. The only related facts in canon: (a) the Table primitive's built-in wrapper `div.relative.w-full.overflow-auto` is the designated scroll container (horizontal responsiveness comes from it); (b) `whitespace-nowrap` defaults on TableHead/TableCell; (c) the only fixed height anywhere is `h-24` on the empty-state cell and `h-10` head height; (d) demo root is `<div class="w-full">`.

================================================================
6. VERDICT vs. nabu-vue conventions
================================================================
- **bordered prop**: NOT canon. Canon = consumer-side `<div class="rounded-md border">` wrapper, used only in data-table contexts; plain tables ship borderless.
- **sticky header prop**: NOT canon. No sticky support exists in shadcn-vue tables.
- **interactive rows**: canon bakes `hover:bg-muted/50` + `data-[state=selected]:bg-muted` + `transition-colors` into TableRow itself, always on; selection is signaled by the consumer setting `data-state="selected"`. No row click handling shown in docs (actions go through the dropdown, not row clicks).
- **icon-button row actions**: canon = `Button variant="ghost"` with explicit `h-8 w-8 p-0` (not size="icon"), `MoreHorizontal` (lucide, `@lucide/vue`) at `h-4 w-4`, `<span class="sr-only">Open menu</span>`, wrapped in DropdownMenu (`as-child` trigger, content `align="end"`), present on every row as the last column with `id: 'actions', enableHiding: false`.

=====

# shadcn-vue docs research — buttons, forms, form-adjacent (full notes)

Source: www.shadcn-vue.com docs (current, v4-era registry "new-york-v4"). All pages resolve WITHOUT `.html` too; both work.

## 1. Button (/docs/components/button)

Install: `pnpm dlx shadcn-vue@latest add button`. Import: `import { Button } from '@/components/ui/button'`.

Props:
- `variant`: `"default" | "outline" | "ghost" | "destructive" | "secondary" | "link"` (default `"default"`)
- `size`: `"default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg"` (default `"default"`)
- `asChild` / `as-child`: boolean (default false) — renders child element with button styling.

Doc notes: "The spacing between the icon and the text is automatically adjusted based on the size of the button." Tailwind v4 defaults buttons to `cursor: default`; docs show CSS to restore `cursor: pointer` if wanted.

**Loading pattern — CHANGED from the old docs.** The old `<Button disabled><Loader2 class="animate-spin" /> Please wait</Button>` is gone. Current docs use the new **Spinner** component (`@/components/ui/spinner`), verbatim:

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
</script>
<template>
  <Button size="sm" variant="outline" disabled>
    <Spinner class="animate-spin" />
    Submit
  </Button>
</template>
```

Icon button: `<Button variant="outline" size="icon" aria-label="Submit"><CircleFadingArrowUpIcon /></Button>` (icons from `@lucide/vue`). Rounded: `<Button variant="outline" size="icon" class="rounded-full">`. Link/as-child: `<Button as-child><a href="/login">Login</a></Button>`.

## 2. Card (/docs/components/card)

Subcomponents: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, **`CardAction`** (action slot inside header — newer addition), `CardContent`, `CardFooter`.

Canonical login demo (as shown on page; inner spacing classes reproduced by fetch, minor risk of drift on the inner div classes):

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
</script>
<template>
  <Card class="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Login to your account</CardTitle>
      <CardDescription>Enter your email below to login to your account</CardDescription>
      <CardAction><Button variant="link">Sign Up</Button></CardAction>
    </CardHeader>
    <CardContent>
      <form>
        <div class="grid w-full items-center gap-4">
          <div class="flex flex-col space-y-1.5">
            <Label for="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" />
          </div>
          <div class="flex flex-col space-y-1.5">
            <div class="flex items-center">
              <Label for="password">Password</Label>
              <a href="#" class="ml-auto inline-block text-sm underline">Forgot your password?</a>
            </div>
            <Input id="password" type="password" />
          </div>
        </div>
      </form>
    </CardContent>
    <CardFooter class="flex flex-col gap-2">
      <Button class="w-full">Login</Button>
      <Button variant="outline" class="w-full">Login with Google</Button>
    </CardFooter>
  </Card>
</template>
```

## 3. Checkbox (/docs/components/checkbox)

Reka UI port. Install `add checkbox`. Basic: `<Checkbox />`. Props seen: `:default-value="true"` (pre-checked), `disabled`, `id`, class binding. Canonical label markup is **div + Label** (current convention uses `gap-3`, not the older `space-x-2`):

```vue
<div class="flex items-center gap-3">
  <Checkbox id="terms" />
  <Label for="terms">Accept terms and conditions</Label>
</div>
```

With description: `<div class="flex items-start gap-3"><Checkbox id="terms-2" :default-value="true" /><div class="grid gap-2"><Label for="terms-2">…</Label><p class="text-muted-foreground text-sm">…</p></div></div>`.
Disabled: `<Checkbox id="toggle" disabled />` + Label.
Custom-styled card variant wraps everything in a `<Label>` with `has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 …` and styles the Checkbox via `data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 data-[state=checked]:text-white` (plus dark: variants).

## 4. Label (/docs/components/label)

Reka UI Label wrapper. "Renders an accessible label associated with controls." Usage: `<Label for="email">Your email address</Label>`. The Label page still shows the older pairing markup `<div class="flex items-center space-x-2"><Checkbox id="terms" /><Label for="terms">Accept terms and conditions</Label></div>` (note: checkbox page uses `gap-3`; both appear in docs).

## 5. Input (/docs/components/input)

Install `add input`. Passes through native attrs: `type`, `placeholder`, `disabled`, `id`. Examples: `<Input type="email" placeholder="Email" />`; file: `<Input id="picture" type="file" />` with Label; disabled: `<Input disabled type="email" placeholder="Email" />`; with-label: Label `for` + Input `id`; with-button: Input + Button in flex row (subscribe pattern). Supports `v-model`/`defaultValue` (standard shadcn-vue input).

## 6. Form — vee-validate family (/docs/components/form)

**DEPRECATION NOTICE (quote verbatim):** "We are not actively developing this component anymore. The Form component is an abstraction over the `vee-validate` library. Going forward, we recommend using the [`<Field />`](/docs/components/field) component to build forms." — Important strategic input for nabu-vue: shadcn-vue is moving AWAY from the vee-validate Form family toward the validator-agnostic **Field** family.

Provides: `Form` (wrapper around vee-validate), `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`. Anatomy:

```
<Form>
  <FormField>
    <FormItem>
      <FormLabel />
      <FormControl><!-- any form input --></FormControl>
      <FormDescription />
      <FormMessage />
    </FormItem>
  </FormField>
</Form>
```

Features claimed by docs: composable components; controlled form fields via `<FormField />`; Zod schema validation via `toTypedSchema` ("makes the form values and submitted values typed automatically"); "Applies the correct `aria` attributes to form fields based on states, handle unique IDs"; full markup control. So yes — **id/aria wiring (aria-describedby to description+message, aria-invalid, unique ids) is automatic**; the docs state it as a feature but don't document the mechanism (it's provide/inject + useId inside FormItem/useFormField in the shipped code).

Steps documented: 1. Create a form schema, 2. Define a form, 3. Build your form, 4. Done. Canonical example (verbatim):

```vue
<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'

const formSchema = toTypedSchema(z.object({
  username: z.string().min(2, { message: 'Username must be at least 2 characters.' }),
}))
const form = useForm({ validationSchema: formSchema })
const onSubmit = form.handleSubmit((values) => { console.log('Form submitted!', values) })
</script>
<template>
  <form class="w-2/3 space-y-6" @submit="onSubmit">
    <FormField v-slot="{ componentField }" name="username">
      <FormItem>
        <FormLabel>Username</FormLabel>
        <FormControl>
          <Input type="text" placeholder="shadcn" v-bind="componentField" />
        </FormControl>
        <FormDescription>This is your public display name.</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>
    <Button type="submit">Submit</Button>
  </form>
</template>
```

Key conventions: native `<form @submit="onSubmit">` (not a `<Form>` component) + `useForm` composable; `FormField v-slot="{ componentField }" name="…"` and `v-bind="componentField"` onto the input. Install: `pnpm dlx shadcn-vue@latest add form` (docs page does not show the separate `npm i vee-validate @vee-validate/zod zod` step on the visible portion).

### 6b. Field family (/docs/components/field) — the recommended replacement

Validator-agnostic layout primitives: `Field` (wrapper, `orientation`: `vertical` default | `horizontal` | `responsive` via `@container/field-group`; renders `role="group"`), `FieldLabel`, `FieldDescription`, `FieldError` (accepts error arrays from Zod/Valibot/ArkType or vee-validate), `FieldGroup` (container-query layout wrapper), `FieldSet`, `FieldLegend` (variants `legend` | `label`), `FieldContent` (flex column for control+descriptions), `FieldTitle`, `FieldSeparator`. Error state is manual: `data-invalid` attribute + `aria-invalid`. Labels connect via `for`/`id`. Pairs with Input, Textarea, Select, Checkbox, Radio, Switch. Install `add field`. Example: `<Field><FieldLabel for="username">Username</FieldLabel><Input id="username" placeholder="Max Leiter" /><FieldDescription>Choose a unique username for your account.</FieldDescription></Field>`.

## 7. DropdownMenu (/docs/components/dropdown-menu)

Full subcomponent set (docs page + registry source `apps/v4/registry/new-york-v4/ui/dropdown-menu/`): `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuGroup`, `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`, `DropdownMenuPortal`, plus (in registry source, not shown on the current docs page) `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`. Basic usage: `DropdownMenu > DropdownMenuTrigger("Open") + DropdownMenuContent > DropdownMenuLabel("My Account") + DropdownMenuSeparator + DropdownMenuItem×n`. Full example conventions: `<DropdownMenuTrigger as-child><Button variant="outline">Open</Button></DropdownMenuTrigger>`, `<DropdownMenuContent class="w-56" align="start">`, `disabled` on DropdownMenuItem, submenu = `DropdownMenuSub > DropdownMenuSubTrigger + DropdownMenuPortal > DropdownMenuSubContent`.

## 8. Select (/docs/components/select)

Docs-visible subcomponents: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectItem`, `SelectLabel`. Registry source additionally ships: `SelectItemText`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton`. Basic:

```vue
<Select>
  <SelectTrigger><SelectValue placeholder="Select a fruit" /></SelectTrigger>
  <SelectContent>
    <SelectItem value="apple">Apple</SelectItem>
    …
  </SelectContent>
</Select>
```

Grouping: `SelectContent > SelectGroup > SelectLabel + SelectItem×n`. Scrollable example: timezone picker with multiple SelectGroups (North America, Europe & Africa, Asia, Australia & Pacific, South America). Supports `multiple` attribute. SelectTrigger (registry source) has `size?: "sm" | "default"` (default `"default"`), emitting `:data-size="size"` with `data-[size=default]:h-9 data-[size=sm]:h-8` classes — relevant for a compact context switcher.

## 9. nabu-vue gap analysis (packages/nabu-ui/src/components/ui in Nabu_002_Vue)

Present: badge, button, card, carousel, checkbox, checkbox-field, date-input, date-picker, date-range-picker, dialog, form-field, input, label, password-field, skeleton, stepper, switch, table, textarea.

- **DropdownMenu: MISSING entirely.** Needed for user menus / row actions.
- **Select: MISSING entirely.** Needed for context switcher. (No combobox/popover either.)
- **vee-validate Form family: MISSING.** nabu-vue has its own unrelated `FormField.vue` (/home/developer/Projects/Nabu_002_Vue/packages/nabu-ui/src/components/ui/form-field/FormField.vue): a slot-based wrapper with props `label/error/helper/required/id/class`, `useId()` for label association, slot receives `{ id }`, error `<p role="alert">`. It is closer in spirit to shadcn's new **Field** component than to the vee-validate family — given upstream deprecated Form in favor of Field, adopting/aligning with Field is the docs-sanctioned direction rather than porting FormField/FormItem/FormControl.
- **Spinner: MISSING** as a component; nabu-vue Button instead has a built-in `loading` prop (locks width, swaps label for spinner, sets `aria-busy`, force-disables) — a deliberate divergence from upstream's compose-a-Spinner pattern.
- **Button divergences:** nabu-vue variants = default/outline/secondary/ghost — lacks `destructive` and `link`; sizes = default/sm/lg/icon/icon-sm — lacks `icon-lg`; no `asChild`.
- **Card divergence:** nabu-vue lacks `CardAction` (has Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter).
- Checkbox/Label/Input exist; verify checkbox-with-label spacing convention (`gap-3` current upstream) and Checkbox `default-value` support against upstream examples above.

=====

NOTES: shadcn-vue project mechanics (fetched 2026-06-12 from www.shadcn-vue.com — current docs, post-restructure)

=== 1. INSTALLATION (Vite variant, /docs/installation/vite) ===
Steps, Tailwind v4 era:
1. `pnpm create vite@latest my-vue-app --template vue-ts`
2. `pnpm add tailwindcss @tailwindcss/vite` (NO tailwind.config.js, no postcss step)
3. Replace src/style.css with exactly: `@import "tailwindcss";`
4. tsconfig.json (root, project-references layout) — add to BOTH tsconfig.json and tsconfig.app.json:
```json
"compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"] } }
```
(tsconfig.json keeps `"files": []` + references to ./tsconfig.app.json and ./tsconfig.node.json)
5. `pnpm add -D @types/node`, then vite.config.ts:
```ts
import path from 'node:path'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
})
```
6. `pnpm dlx shadcn-vue@latest init` (prompts for base color etc.)
7. `pnpm dlx shadcn-vue@latest add button`

The CLI reads the `paths` from tsconfig/jsconfig to resolve where aliases physically point — docs stress aliases in components.json MUST match tsconfig paths (include `./src/*` mapping if you use a src dir).

Manual-install dependency set (what every component env needs): `class-variance-authority clsx tailwind-merge @lucide/vue tw-animate-css` plus a `cn` helper at lib/utils.ts:
```ts
import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }
```
Default icon library is lucide (`"iconLibrary": "lucide"`); dark-mode doc example optionally uses @iconify/vue + @iconify-json/radix-icons instead.

=== 2. components.json (/docs/components-json + live schema.json) ===
Only required if you use the CLI; lives at the root the CLI runs in (use `-c/--cwd` to point elsewhere — for a package at packages/nabu-ui, put components.json at packages/nabu-ui/ and run the CLI with cwd there).

Documented keys:
- `$schema`: "https://shadcn-vue.com/schema.json"
- `style`: "new-york" — "default" style is DEPRECATED. Cannot change after init (delete+reinstall components to switch). Schema enum also allows: default, new-york, reka-vega, reka-nova, reka-maia, reka-lyra, reka-mira, reka-luma (the reka-* are the new preset styles).
- `tailwind.config`: path to tailwind.config.js/ts — **"For Tailwind CSS v4, leave this blank"** (empty string "").
- `tailwind.css`: path to the CSS file that imports Tailwind (e.g. "src/styles/globals.css"). This is where init/add inject cssVars.
- `tailwind.baseColor`: one of gray|neutral|slate|stone|zinc. Cannot change after init.
- `tailwind.cssVariables`: true = CSS-variable theming (default), false = utility-class theming. Cannot change after init without delete+reinstall.
- `tailwind.prefix`: optional utility prefix e.g. "tw-".
- `typescript`: true|false (false emits JS in .vue files).
- `aliases.utils` (required), `aliases.components` (required), `aliases.ui` (optional — "the CLI will use the aliases.ui value to determine where to place your ui components"; this is the knob for custom install dirs), `aliases.lib` (cn/valueUpdater), `aliases.composables` (useMediaQuery/useToast).
- Extra keys in live schema.json (some undocumented on the page): `iconLibrary` (string), `base` (string), `font` (string), `menuColor` (enum default|inverted|default-translucent|inverted-translucent), `menuAccent` (enum subtle|bold), `rtl` (bool), `pointer` (bool — pointer cursor on buttons), `registries` (object; keys must match `^@`; value = URL string containing `{name}` placeholder OR object {url (required, with {name}), params, headers}) — i.e. namespaced third-party registries `@acme/thing` are supported.
- Schema required-at-root: `style`, `tailwind`, `aliases`. tailwind requires config, css, baseColor, cssVariables.

Canonical manual-install example (Tailwind v4):
```json
{
  "$schema": "https://shadcn-vue.com/schema.json",
  "style": "new-york",
  "typescript": true,
  "tailwind": { "config": "", "css": "src/styles/globals.css", "baseColor": "neutral", "cssVariables": true, "prefix": "" },
  "aliases": { "components": "@/components", "composables": "@/composables", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib" },
  "iconLibrary": "lucide",
  "pointer": false,
  "rtl": false
}
```

For nabu-ui (source in packages/nabu-ui/src, `@/` → src): components.json at packages/nabu-ui/components.json with tailwind.config:"", tailwind.css pointing at the package CSS entry (e.g. "src/styles/index.css" — must contain `@import "tailwindcss"` + the :root/.dark/@theme blocks), aliases like utils:"@/lib/utils", components:"@/components", ui:"@/components/ui", lib:"@/lib", composables:"@/composables" — and a tsconfig in that package with baseUrl "." + `"@/*": ["./src/*"]` so the CLI resolves @ to src. Then run add from packages/nabu-ui (or `npx shadcn-vue@latest add sidebar -c packages/nabu-ui`).

=== 3. CLI (/docs/cli) ===
Commands (verbatim option lists confirmed): **There is NO `diff` and NO `update` command anywhere on the page.** Update path = re-run `add <component> --overwrite` (and `init --reinstall` to re-install existing UI components).

- `init [components...]` (alias `create`) — opts: -p/--preset <preset|URL>, -t/--template (nuxt, vite, astro, laravel), --base <component library base>, --style, --icon-library, --font, -b/--base-color, -n/--name, -d/--defaults, -y/--yes, -f/--force (force overwrite existing configuration), -c/--cwd, -s/--silent, --src-dir/--no-src-dir, --reinstall/--no-reinstall (re-install existing UI components), --rtl/--no-rtl, --pointer/--no-pointer, --css-variables/--no-css-variables, --no-base-style.
- `add [components...]` — components = "names, url or local path to component". Opts: -y/--yes, -o/--overwrite (overwrite existing files), -c/--cwd, -a/--all, -p/--path <path>, -s/--silent.
- `apply [preset]` — apply a visual preset to an existing project (`apply --preset nova`).
- `view <items...>` — print registry items before installing (supports multiple + namespaced).
- `search|list <registries...>` — -q/--query, -l/--limit, -o/--offset (e.g. `search @shadcn-vue -q "button"`).
- `build [registry]` — build registry JSON from registry.json; -o/--output (default public/r/[NAME].json).
- `docs <components...>` — docs/API/usage; -b/--base, --json.
- `info` — project config + environment; --json.
- `migrate [migration] [path]` — -l/--list, -y; e.g. `migrate rtl` (rewrites components.json, converts physical→logical CSS props ml→ms etc.), also icon-library migrations.

=== 4. TAILWIND v4 SPECIFICS ===
There is no /docs/tailwind-v4 page (404 — both with and without .html); v4 is simply the default throughout current docs. Differences vs v3 embedded everywhere:
- No tailwind.config.* — `tailwind.config: ""` in components.json; plugin via `@tailwindcss/vite`.
- CSS entry: `@import "tailwindcss";` + `@import "tw-animate-css";` (replaces tailwindcss-animate plugin).
- Dark variant declared in CSS: `@custom-variant dark (&:is(.dark *));`
- Theme tokens exposed to Tailwind via `@theme inline { --color-background: var(--background); ... }` — every semantic var is mapped to a `--color-*` (or `--radius-*`) theme key, which is what generates `bg-background`, `text-foreground`, `border-border`, `ring-ring`, `bg-sidebar`, etc.
- Base layer the init writes:
```css
@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
}
```

=== 5. THEMING (/docs/theming) ===
- Colors are **OKLCH** in current docs (HSL is legacy/v3-era; FAQ's registry color example still shows HSL inside cssVars, but the shipped theme is oklch).
- Convention: background/foreground pairs; base token = surface, `-foreground` = text/icons on it.
- Full variable list: --background/--foreground, --card/--card-foreground, --popover/--popover-foreground, --primary/--primary-foreground, --secondary/--secondary-foreground, --muted/--muted-foreground, --accent/--accent-foreground, --destructive (+ --destructive-foreground in manual CSS), --border, --input, --ring, --chart-1..--chart-5, --radius, --sidebar, --sidebar-foreground, --sidebar-primary, --sidebar-primary-foreground, --sidebar-accent, --sidebar-accent-foreground, --sidebar-border, --sidebar-ring.
- Default light values (neutral base): --radius: 0.625rem; --background: oklch(1 0 0); --foreground: oklch(0.145 0 0); --primary: oklch(0.205 0 0); --primary-foreground: oklch(0.985 0 0); --secondary/--muted/--accent: oklch(0.97 0 0); --muted-foreground: oklch(0.556 0 0); --destructive: oklch(0.577 0.245 27.325); --border/--input: oklch(0.922 0 0); --ring: oklch(0.708 0 0); charts: oklch(0.646 0.222 41.116) / (0.6 0.118 184.704) / (0.398 0.07 227.392) / (0.828 0.189 84.429) / (0.769 0.188 70.08); --sidebar: oklch(0.985 0 0), --sidebar-primary: oklch(0.205 0 0), --sidebar-accent: oklch(0.97 0 0), --sidebar-border: oklch(0.922 0 0), --sidebar-ring: oklch(0.708 0 0).
- Dark (.dark): --background: oklch(0.145 0 0); --foreground: oklch(0.985 0 0); --card/--popover: oklch(0.205 0 0) (theming page; manual page shows 0.145); --primary: oklch(0.922 0 0) (theming page; manual page 0.985); --secondary/--muted/--accent: oklch(0.269 0 0); --muted-foreground: oklch(0.708 0 0); --destructive: oklch(0.704 0.191 22.216) (theming) / oklch(0.396 0.141 25.723) (manual); --border: oklch(1 0 0 / 10%) and --input: oklch(1 0 0 / 15%) on theming page (manual: both oklch(0.269 0 0)); --ring: oklch(0.556 0 0) (manual 0.439); --sidebar: oklch(0.205 0 0); --sidebar-primary: oklch(0.488 0.243 264.376); --sidebar-border: oklch(1 0 0 / 10%). NOTE: theming page and manual-install page carry slightly different dark palettes — theming page appears newer (alpha borders); pick one source and stick to it.
- Radius scale: theming page documents a multiplier scale (--radius-sm: calc(var(--radius)*0.6), -md *0.8, -lg = var(--radius), -xl *1.4, -2xl *1.8, -3xl *2.2, -4xl *2.6); manual install CSS uses the older offset scale (-sm: calc(var(--radius) - 4px), -md: -2px, -lg: var(--radius), -xl: +4px). Another doc-internal inconsistency to be aware of.
- Adding custom tokens (v4 pattern): define in :root and .dark, then `@theme inline { --color-warning: var(--warning); --color-warning-foreground: var(--warning-foreground); }` → gives bg-warning/text-warning-foreground.
- Base colors available: neutral, gray, zinc, stone, slate. Non-CSS-variable mode: `init --no-css-variables` → components use literal utilities (bg-zinc-950 dark:bg-white); switching modes requires reinstalling components.

=== 6. DARK MODE (Vite, /docs/dark-mode/vite) ===
No framework plugin; mechanism = `.dark` class on an ancestor + `@custom-variant dark (&:is(.dark *))` in CSS. Doc recipe: `pnpm add @vueuse/core`; optional `pnpm add -D @iconify/vue @iconify-json/radix-icons`. ModeToggle.vue verbatim:
```vue
<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useColorMode } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
// Pass { disableTransition: false } to enable transitions
const mode = useColorMode()
</script>
<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline">
        <Icon icon="radix-icons:moon" class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Icon icon="radix-icons:sun" class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        <span class="sr-only">Toggle theme</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem @click="mode = 'light'">Light</DropdownMenuItem>
      <DropdownMenuItem @click="mode = 'dark'">Dark</DropdownMenuItem>
      <DropdownMenuItem @click="mode = 'auto'">System</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```
useColorMode persists choice automatically; 'auto' = system.

=== 7. REGISTRY SYSTEM (/docs/registry/*) — experimental ===
- registry.json (project root of the registry repo): `{ "$schema": "https://shadcn-vue.com/schema/registry.json", "name": "acme", "homepage": "https://acme.com", "items": [...] }`. Each item conforms to registry-item schema.
- registry-item.json properties: name, title, description, type (enums: registry:block, registry:component, registry:ui, registry:lib, registry:hook [composables], registry:page, registry:file), author ("Name <email>"), dependencies (npm, version pin via name@1.0.2), registryDependencies (other item names like "button" OR full URLs "https://example.com/r/editor.json"), files [{path, type, target}] — target required for registry:page and registry:file, `~` = project root; cssVars (per light/dark theme), css (@layer/@utility/@keyframes injections), tailwind (theme.extend — v3-style, for v3 consumers), docs (custom install message), categories, meta.
- Source layout convention: `registry/new-york/HelloWorld/HelloWorld.vue`; build with dev-dep `shadcn-vue` + script `"registry:build": "shadcn-vue build"` → emits public/r/<name>.json (override with --output). Serve statically.
- Consumption: `pnpm dlx shadcn-vue@latest add https://host/r/hello-world.json` (any URL), or configure components.json `"registries": { "@acme": "https://host/r/{name}.json" }` (or object form {url, params, headers}) then `add @acme/hello-world`; auth via headers or `?token=` param (server returns 401 on bad token). `view`/`search` work against namespaced registries.

=== 8. ANSWERS TO THE GOAL QUESTIONS ===
1. **CLI-manageable nabu-ui**: create packages/nabu-ui/components.json (template in §2), ensure package tsconfig has baseUrl+`"@/*": ["./src/*"]`, ensure tailwind.css points to a real CSS file containing the v4 blocks (@import "tailwindcss", @custom-variant dark, :root/.dark vars, @theme inline). Install class-variance-authority, clsx, tailwind-merge, @lucide/vue, tw-animate-css and have aliases.utils resolve to a cn() module. Then `npx shadcn-vue@latest add sidebar` run with cwd = packages/nabu-ui (or -c flag) drops files into the aliases.ui dir and auto-installs registryDependencies (sidebar pulls button, separator, sheet, tooltip, input, skeleton + use-mobile composable + sidebar cssVars, which the CLI writes into tailwind.css).
2. **Match the canonical choices or you can't ever switch**: style ("new-york"), baseColor, cssVariables:true are locked after init. Since nabu-ui was hand-copied from shadcn-vue defaults, declare style "new-york", cssVariables true, baseColor whichever palette the hand-copied CSS matches (likely neutral). Alternatively skip `init` entirely and hand-write components.json (manual-install path) — fully supported.
3. **No update/diff**: the CLI cannot diff local components against the registry (no `diff`, no `update` command exists). Updating = `add <name> --overwrite` (clobbers local modifications — diff via git afterwards) or `init --reinstall`. `view <item>` and `docs <item>` let you inspect canonical source/docs without writing files; `info` dumps detected project config.
4. **Tailwind v4 deltas**: tailwind.config stays "" in components.json; theming is CSS-file-only (@theme inline maps --color-* tokens); oklch everywhere; tw-animate-css replaces the animate plugin; dark mode via @custom-variant + .dark class; registry items can still ship v3 `tailwind.theme.extend` config but v4 consumers receive cssVars/css injections instead.
5. **Caveats found**: docs carry two slightly divergent dark palettes and two radius-scale formulas (theming page vs manual-install page; theming page looks newer). The schema.json contains more keys than the components.json doc page documents (registries, menuColor/menuAccent, base, font, rtl, pointer, iconLibrary).