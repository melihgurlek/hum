#!/usr/bin/env bash
# Download counts per release asset, from GitHub. Needs `gh`. Drafts show 0 until published.
set -euo pipefail
gh api repos/melihgurlek/hum/releases --paginate --jq '
  .[] | .tag_name as $t | (.assets | map(.download_count) | add // 0) as $n
  | "\($t)\t\($n) total", (.assets[] | "  \(.name)\t\(.download_count)")' | column -t -s $'\t'
