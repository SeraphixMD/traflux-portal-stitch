# nabu-vue

GitLab: [libraries/javascript/nabu-vue](https://gitlab.cubitec.be/libraries/javascript/nabu-vue)

Shared Vue 3 frontend stack for Nabu Pagebuilder-v2 applications.

This monorepo publishes the versioned core SDK that every Nabu app consumes, so each
app repo stays a thin shell of branding + its own generated API client + domain code.

## Packages

| Package | What it is |
| --- | --- |
| [`@cubitec/nabu-ui`](packages/nabu-ui) | Tenant-agnostic UI: shadcn-vue primitives, common components, `cn` helper, the Tailwind v4 token contract. Zero Nabu coupling. |
| [`@cubitec/nabu-core`](packages/nabu-core) | The migration SDK: platform API client (security / pagebuilder / translation / attachments), auth/permissions/features/translations/environment/toast stores, `v-can` / `v-feature` directives, i18n, config-driven layouts, and the `createNabuApp()` bootstrap. |
| [`@cubitec/recub`](packages/recub) | Optional recub tenant-family layer: `me`/contexts store, context-settings injection, and masterdata enumeration sources, wired to an app-injected recub client. Builds on `@cubitec/nabu-core`. |

## Apps

| App | What it is |
| --- | --- |
| [`apps/playground`](apps/playground) | Base-runner: a real Vite app importing the packages with **MSW** stubbing the platform endpoints, so core is developed and visually tested without a live backend. |
| [`apps/storybook`](apps/storybook) | Component catalog for `@cubitec/nabu-ui`: isolated stories with Tailwind v4 theming and i18n, colocated under `packages/nabu-ui/src`. |

## Develop

```bash
pnpm install
pnpm build          # build both packages (dist + types)
pnpm build:watch    # rebuild packages on change
pnpm dev            # run the playground against the built packages
pnpm storybook      # component catalog (no build required — imports source)
```

Storybook is published to **GitLab Pages** on pushes to `development` (see `pages` job in `.gitlab-ci.yml`). After the first deploy, the URL appears under **Deploy → Pages** in the GitLab project.
```

## Publish

Versioning + publishing is handled with [Changesets](https://github.com/changesets/changesets)
against the GitLab package registry (see `.npmrc`).

After merge to `main`, CI runs automatically:

1. `release_version` — auto-generates a changeset from conventional commits when none was
   added manually, bumps versions, writes `CHANGELOG.md`, commits `chore: version packages`,
   pushes version tags, and publishes to gitlab.cubitec.be
2. `release_publish` (manual tag pipeline on `@cubitec/nabu-ui@*` or `@cubitec/nabu-core@*`) —
   retry publish on an existing version tag

Optional: add a changeset in an MR for a custom changelog summary or explicit bump:

```bash
pnpm changeset
```

For a local preview of version bumps and changelogs:

```bash
pnpm version-packages
```

Local publish (requires `NPM_TOKEN` in `.env` — see `.env.example`):

```bash
pnpm release
```

## Migrating an app

See [`docs/MIGRATION.md`](docs/MIGRATION.md) for the per-app recipe used to roll the
remaining Pagebuilder-v2 apps onto this stack.
