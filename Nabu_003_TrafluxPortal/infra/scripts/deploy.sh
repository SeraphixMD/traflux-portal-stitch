#!/usr/bin/env bash
set -euo pipefail

# Deploy a built SPA (dist/) to the portal hosting bucket for one environment.
#
#   usage: infra/scripts/deploy.sh <dev|qlty|prd> [dist-dir]
#   env:   SPA_BUCKET (default: cubitec-traflux-portal-spa)
#
# What it does, in order:
#   1. gzip -9 all text assets (the Lambda passes Content-Encoding through)
#   2. HARD-FAIL if any file could breach the ALB->Lambda 1 MB response cap
#   3. upload hashed assets first, index.html last, so a half-finished deploy
#      never serves an index that references missing files
#
# Superseded objects are intentionally NOT deleted: still-cached index.html
# versions keep resolving their assets, and bucket versioning + lifecycle
# handle cleanup. Rollback = re-run this script from an older build.

ENVIRONMENT="${1:?usage: deploy.sh <dev|qlty|prd> [dist-dir]}"
DIST_DIR="${2:-dist}"
BUCKET="${SPA_BUCKET:-cubitec-traflux-portal-spa}"

# ALB caps Lambda responses at 1 MB of base64-encoded body (~786 KB raw).
# 700 KB leaves headroom for headers and future drift.
MAX_BYTES=$((700 * 1024))

case "$ENVIRONMENT" in
	dev|qlty|prd) ;;
	*) echo "ERROR: unknown environment '$ENVIRONMENT'" >&2; exit 1 ;;
esac

for tool in aws gzip; do
	command -v "$tool" >/dev/null || {
		echo "ERROR: required tool '$tool' not found on PATH" >&2
		exit 1
	}
done

[[ -f "$DIST_DIR/index.html" ]] || {
	echo "ERROR: $DIST_DIR/index.html missing - run 'pnpm build' first" >&2
	exit 1
}

is_text() {
	case "$1" in
		*.js|*.mjs|*.css|*.html|*.json|*.svg|*.map|*.txt|*.webmanifest) return 0 ;;
		*) return 1 ;;
	esac
}

content_type() {
	case "$1" in
		*.html)        echo "text/html; charset=utf-8" ;;
		*.js|*.mjs)    echo "text/javascript; charset=utf-8" ;;
		*.css)         echo "text/css; charset=utf-8" ;;
		*.json|*.map)  echo "application/json" ;;
		*.svg)         echo "image/svg+xml" ;;
		*.png)         echo "image/png" ;;
		*.jpg|*.jpeg)  echo "image/jpeg" ;;
		*.webp)        echo "image/webp" ;;
		*.ico)         echo "image/x-icon" ;;
		*.woff2)       echo "font/woff2" ;;
		*.woff)        echo "font/woff" ;;
		*.txt)         echo "text/plain; charset=utf-8" ;;
		*.webmanifest) echo "application/manifest+json" ;;
		*)             echo "application/octet-stream" ;;
	esac
}

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
cp -R "$DIST_DIR/." "$STAGE/"

# 1. Pre-compress text assets in place (same key, Content-Encoding: gzip).
while IFS= read -r f; do
	if is_text "$f"; then
		gzip -9 -c "$f" > "$f.gz.tmp"
		mv "$f.gz.tmp" "$f"
	fi
done < <(find "$STAGE" -type f)

# 2. Size guard against the ALB->Lambda response cap.
oversized=0
while IFS= read -r f; do
	size=$(wc -c < "$f")
	if (( size > MAX_BYTES )); then
		echo "ERROR: ${f#"$STAGE"/} is ${size} bytes (limit ${MAX_BYTES})." >&2
		oversized=1
	fi
done < <(find "$STAGE" -type f)
if (( oversized )); then
	cat >&2 <<-'EOF'
	Files above the limit would exceed the ALB->Lambda 1 MB response cap and
	502 in production. Split the offending chunk (Vite manualChunks / dynamic
	imports) - do NOT raise this limit.
	EOF
	exit 1
fi

# 3. Upload: assets first, other root files next, index.html strictly last.
upload() {
	local f="$1" rel args
	rel="${f#"$STAGE"/}"
	args=(--content-type "$(content_type "$rel")")
	if is_text "$rel"; then
		args+=(--content-encoding gzip)
	fi
	aws s3 cp "$f" "s3://$BUCKET/$ENVIRONMENT/$rel" "${args[@]}" --only-show-errors
}

while IFS= read -r f; do
	upload "$f"
done < <(find "$STAGE" -type f ! -name index.html | sort)

upload "$STAGE/index.html"

echo "Deployed $DIST_DIR to s3://$BUCKET/$ENVIRONMENT/"
