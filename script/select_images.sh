#!/usr/bin/env bash
# Select the images a release.yml run publishes, at the version in
# config/version.json: the same source the builds install Flutter from, so an
# image's tag can't disagree with its content.
#
# Usage: select_images.sh <event> <images> <selected-manifest>
#   event:             push (Release: every image) or workflow_dispatch (Republish)
#   images:            comma-separated image names, read only on workflow_dispatch
#   selected-manifest: path to write config/images.json, narrowed to the selection
#
# Prints the step outputs as key=value lines. Needs GH_TOKEN and GITHUB_REF_NAME.
set -euo pipefail

event="${1:?event required (push|workflow_dispatch)}"
images="${2-}"
selected_manifest="${3:?selected manifest path required}"

version=$(jq -r '.flutter.version' config/version.json)

if [ "$event" = push ]; then
  if [ "$GITHUB_REF_NAME" != "$version" ]; then
    echo "::error::Tag $GITHUB_REF_NAME does not match flutter.version $version in config/version.json." >&2
    exit 1
  fi
  cp config/images.json "$selected_manifest"
  record_scout=true
else
  if ! gh release view "$version" >/dev/null; then
    echo "::error::No release exists for $version. A republish only publishes released versions." >&2
    exit 1
  fi
  jq --arg images "$images" '
    ($images | split(",") | map(gsub("^\\s+|\\s+$"; ""))) as $selected
    | ($selected - [.images[].name]) as $unknown
    | if ($unknown | length) > 0
      then error("Unknown images: \($unknown | join(", "))")
      else .images |= map(select(.name | IN($selected[])))
      end' config/images.json >"$selected_manifest"
  # Scout tracks the current release only, so a backfill isn't recorded.
  latest=$(gh release view --json tagName --jq '.tagName')
  record_scout=$([ "$latest" = "$version" ] && echo true || echo false)
fi

echo "version=$version"
echo "has_windows=$(jq 'any(.images[]; .dockerfile == "windows")' "$selected_manifest")"
echo "has_linux=$(jq 'any(.images[]; .dockerfile == "android")' "$selected_manifest")"
echo "has_scout=$(jq --argjson record "$record_scout" '$record and any(.images[]; .scout)' "$selected_manifest")"
