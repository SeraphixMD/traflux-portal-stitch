# Per-app migration recipe

How to move a Pagebuilder-v2 frontend onto the shared stack. The app stays its own repo;
it depends on the published `@cubitec/*` packages and keeps only branding + its generated
client + domain code.

## What core gives you (don't re-implement)

- **UI** (`@cubitec/nabu-ui`): shadcn-vue primitives (`Button`, `Input`, `Table`, …),
  common components (`PageHeader`, `StatusTag`, `DetailField`, `PaginationBar`, …),
  `cn`, date helpers, and the Tailwind v4 token contract (`tokens.css`).
- **SDK** (`@cubitec/nabu-core`): the platform client (`@cubitec/nabu-core/client`),
  `auth`/`permissions`/`features`/`translations`/`environment`/`toast`/`app` stores,
  `v-can`/`v-feature` directives + `Can`/`Feature`, `AsyncSection`/`AsyncCombobox`/
  `Toaster`/`FileUpload`, the generic composables (`useAsync`, `useServerList`,
  `useEditableForm`, `useEnumeration`, `useAttachmentUpload`), the config-driven
  `AppLayout`/`GuestLayout`, i18n (`mergeMessages`), and `createNabuApp()`.

## Steps

### 1. Add dependencies

```bash
pnpm add @cubitec/nabu-ui @cubitec/nabu-core
pnpm add -D openapi-typescript-codegen
```

### 2. Generate the app's client

Copy `openapi/postprocess.mjs` from this repo into the app and wire the `generate:api`
scripts (see [`openapi/README.md`](../openapi/README.md)). Generate from the app's
swagger; the client reuses core's runtime, so all calls share the auth + 401 interceptor.

### 3. Theme

Replace the app's `style.css` with:

```css
@import 'tailwindcss';
@import '@cubitec/nabu-ui/tokens.css';
@source '../node_modules/@cubitec/nabu-ui/dist';
@source '../node_modules/@cubitec/nabu-core/dist';

:root {
  /* brand overrides only */
  --primary: <h s l>;
  --primary-foreground: 0 0% 100%;
  --ring: <h s l>;
  --font-sans-brand: 'Your Sans', ui-sans-serif, system-ui, sans-serif;
  --font-display-brand: 'Your Display', ui-sans-serif, system-ui, sans-serif;
}
```

Add `public/deployment.json` (dev proxy target URL), favicon, and `<title>`.

### 4. Declare nav + messages + brand

```ts
// nav.ts
import type { NavSection } from '@cubitec/nabu-core'
export const nav: NavSection[] = [
  { items: [
    { label: 'nav.dashboard', to: '/dashboard' },
    { label: 'nav.collections', to: '/collections', feature: 'COLLECTION', can: { name: 'collection.list' } },
  ] },
]
```

```ts
// messages.ts — merged on top of framework keys
import type { AppMessages } from '@cubitec/nabu-core'
export const messages: AppMessages = { en: { nav: { dashboard: 'Dashboard' } }, nl: { /* … */ } }
```

### 5. Bootstrap with `createNabuApp`

`main.ts` shrinks to:

```ts
import { createNabuApp } from '@cubitec/nabu-core'
import { router } from '@/router'
import { messages } from '@/messages'
import { nav } from '@/nav'
import SidebarFooter from '@/components/SidebarFooter.vue' // context switcher / user / logout
import './style.css'

await createNabuApp({
  router,
  messages,
  nav,
  brand: { title: 'app.title', to: '/dashboard' },
  sidebarFooter: SidebarFooter,
  onReady: async () => { /* app-specific: load me/contexts, etc. */ },
})
```

### 6. Replace imports

| Was (local) | Now |
| --- | --- |
| `@/components/ui/*`, `@/lib/utils`, `@/lib/date`, common UI components | `@cubitec/nabu-ui` |
| `@/stores/{auth,permissions,features,translations,environment,toast,app}` | `@cubitec/nabu-core` |
| `@/directives/{can,feature}`, `@/components/{Can,Feature}.vue` | `@cubitec/nabu-core` |
| `@/composables/{useAsync,useServerList,useEditableForm,useEnumeration,useAttachmentUpload}` | `@cubitec/nabu-core` |
| `@/components/common/{AsyncSection,AsyncCombobox,Toaster,FileUpload}` | `@cubitec/nabu-core` |
| `@/layouts/{AppLayout,GuestLayout}`, `@/plugins/i18n` | `@cubitec/nabu-core` |
| platform symbols from `@/api/generated` (`SecurityService`, `TranslationService`, `PagebuilderService`, `OpenAPI`, …) | `@cubitec/nabu-core/client` |
| app/domain symbols from `@/api/generated` (`ComponentService`, domain types) | stay in `@/api/generated` |

Then delete the now-duplicated local foundation files.

### 7. Decouple enumeration sources

Core's `useEnumeration` is dependency-injected (`kind: 'operation'`). Replace any legacy
`kind: 'context-masterdata' | 'masterdata'` sources with a thin app factory:

```ts
import type { EnumerationSource } from '@cubitec/nabu-core'
import { ComponentService } from '@/api/generated'

export function contextMasterdata(contextId: string, category: string): EnumerationSource {
  return {
    kind: 'operation',
    fetch: async (q, ids) => {
      const res = await ComponentService.recubSiteRestContextMasterdataList(contextId, category, 20, 0, undefined, q || undefined, true, ids)
      return (res.results ?? []).map((e) => ({ id: e.id, label: e.title || e.name }))
    },
  }
}
```

(These factories are good candidates for `@cubitec/recub`.)

### 8. Regression gate

```bash
pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e
```

The existing unit + e2e suites are the gate that validates the public API of the packages.
