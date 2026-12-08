#!/usr/bin/env bash
# Tell a release leg whether its image tag is already published, so a resumed or
# rerun release skips it instead of overwriting its digest. An image published on
# only some registries fails: rebuilding would overwrite those digests.
#
# Usage: publish_state.sh <repository> <tag>
#   e.g. publish_state.sh gmeligio/flutter-android 3.50.1
# Prints published=true|false for $GITHUB_OUTPUT.
set -euo pipefail

repository="${1:?repository required (e.g. owner/image)}"
tag="${2:?tag required}"

published=()
missing=()
for registry in docker.io ghcr.io quay.io; do
  ref="$registry/$repository:$tag"
  if result=$("$(dirname "$0")/verify_published_image.sh" "$registry" "$repository" "$tag" 2>&1); then
    published+=("$ref")
  # 404: missing tag. 401: repository not created yet.
  elif grep -qE 'HTTP (404|401) ' <<<"$result"; then
    missing+=("$ref")
  else
    echo "::error::Can't tell whether $ref exists: $result" >&2
    exit 1
  fi
done

if [ ${#published[@]} -eq 0 ]; then
  echo "published=false"
elif [ ${#missing[@]} -eq 0 ]; then
  echo "::notice::Skipped: $repository:$tag is already published." >&2
  echo "published=true"
else
  echo "::error::Published on only some registries, rebuilding would overwrite their digests: ${published[*]}. Copy that digest to ${missing[*]} (e.g. docker buildx imagetools create), then rerun." >&2
  exit 1
fi
