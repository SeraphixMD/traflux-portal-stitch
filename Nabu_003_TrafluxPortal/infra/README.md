# Deployment

The hosting infrastructure (S3 bucket, ALB Lambda file-server, listener rules,
deploy IAM) lives in
[infra/instances/aws/traflux-portal-spa](https://gitlab.cubitec.be/infra/instances/aws/traflux-portal-spa)
— see its README for the architecture, ownership split and rollout order.

This repo only builds the SPA and uploads it:

```sh
pnpm build
infra/scripts/deploy.sh <dev|qlty|prd> [dist-dir]
```

`deploy.sh` gzips text assets, **fails if any file could breach the ALB→Lambda
1 MB response cap** (700 KB compressed guard — split the chunk, never raise the
limit), and uploads hashed assets before `index.html` so a half-finished deploy
never serves an index referencing missing files. Uploads never delete: bucket
versioning + lifecycle handle cleanup, and rollback is redeploying an older
build.

CI (`.gitlab-ci.yml`) runs the same script; credentials are the
`traflux-portal-deploy` IAM user via `AWS_ACCESS_KEY_ID` /
`AWS_SECRET_ACCESS_KEY` project variables.
