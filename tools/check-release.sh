#!/usr/bin/env bash
# An HTTP redirect would silently strand players of the original offline app.
set -euo pipefail
case "$1" in hotel-orakulum.eu|hotel-orakulum.github.io) ;; *) exit 2 ;; esac
[[ "$2" =~ ^[0-9a-f]{40}$ ]]
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
get_file() {
  local code
  code="$(curl --silent --show-error --max-time 12 --output "$tmp/file" --write-out '%{http_code}' "https://$1/$2?release=$3")" && [[ "$code" == 200 ]]
}
for attempt in {1..40}; do
  if get_file "$1" version.json "$2" &&
     jq -e --arg sha "$2" '.commit == $sha and .domain == "hotel-orakulum.eu"' "$tmp/file" >/dev/null &&
     get_file "$1" sw.js "$2" && grep -Fq "orakulum-release-$2" "$tmp/file" &&
     get_file "$1" '' "$2" && grep -Fq 'src="app.js"' "$tmp/file" &&
     get_file "$1" share/sk/ "$2" && grep -Fq 'content="https://hotel-orakulum.eu/share/sk/"' "$tmp/file"; then
    echo "$1 serves $2"
    exit 0
  fi
  sleep 10
done
echo "::error::Could not verify $2 on $1"
exit 1
