# Shared OpenAPI codegen

Every Nabu app generates **only its own domain swagger** and reuses the request runtime
shipped by `@cubitec/nabu-core/client` (auth header + 401 refresh + the single shared
`OpenAPI` config). The platform endpoints (security / pagebuilder / translation /
attachments) already live in core, so apps must not regenerate them.

## One-time setup in an app

Copy `postprocess.mjs` into the app's `openapi/` folder and add scripts:

```jsonc
{
  "scripts": {
    "generate:api": "openapi --input ./swagger.json --output ./src/api/generated --client fetch --useUnionTypes && node ./openapi/postprocess.mjs ./src/api/generated",
    "generate:api:url": "curl -fsSL \"$OPENAPI_URL\" -o ./.openapi-input.json && openapi --input ./.openapi-input.json --output ./src/api/generated --client fetch --useUnionTypes && rm -f ./.openapi-input.json && node ./openapi/postprocess.mjs ./src/api/generated"
  },
  "devDependencies": {
    "openapi-typescript-codegen": "^0.30.0"
  }
}
```

> Note: no `--request` template is needed. `postprocess.mjs` deletes the generated
> `core/` runtime and re-points all `../core/*` imports at `@cubitec/nabu-core/client`,
> so the generated services share core's interceptor.

## What postprocess does

1. Deletes `src/api/generated/core/` (core owns the runtime).
2. Rewrites generated `from '../core/*'` imports → `from '@cubitec/nabu-core/client'`.
3. Rewrites the generated `index.ts` runtime re-exports (`OpenAPI`, `ApiError`,
   `CancelablePromise`, …) to come from core.
4. Strips single-specifier unused imports (`noUnusedLocals` hygiene).

## Trimming the platform endpoints (optional)

If an app's swagger also contains the platform endpoints, they will be regenerated but
unused — the stores import them from core, not from the app client. That's harmless. If
you want a smaller client, prune those tags from the swagger before generating.
