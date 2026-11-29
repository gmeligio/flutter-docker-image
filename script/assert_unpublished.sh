#!/usr/bin/env bash
# Fail if any image in the manifest is already published at the version, on any
# registry, so a release run never overwrites a published digest.
#
# Usage: assert_unpublished.sh <owner> <version> <manifest>
#   e.g. assert_unpublished.sh gmeligio 3.50.1 selected-images.json
set -euo pipefail

owner="${1:?owner required}"
version="${2:?version required}"
manifest="${3:?manifest required}"

published=()
for image in $(jq -r '.images[].name' "$manifest"); do
  for registry in docker.io ghcr.io quay.io; do
    ref="$registry/$owner/$image:$version"
    if result=$("$(dirname "$0")/verify_published_image.sh" "$registry" "$owner/$image" "$version" 2>&1); then
      published+=("$ref")
    # 404: missing tag. 401: repository not created yet.
    elif ! grep -qE 'HTTP (404|401) ' <<<"$result"; then
      echo "::error::Can't tell whether $ref exists: $result" >&2
      exit 1
    fi
  done
done

if [ ${#published[@]} -gt 0 ]; then
  echo "::error::Already published, delete these tags to publish them again: ${published[*]}" >&2
  exit 1
fi
