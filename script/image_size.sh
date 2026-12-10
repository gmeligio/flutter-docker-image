#!/usr/bin/env bash
# Prints the compressed size in bytes of an image's runnable platform on GHCR.
# Usage: image_size.sh <owner/name> <tag>
set -euo pipefail

repository=$1
tag=$2
accept='application/vnd.oci.image.index.v1+json,application/vnd.docker.distribution.manifest.list.v2+json,application/vnd.oci.image.manifest.v1+json,application/vnd.docker.distribution.manifest.v2+json'
token=$(curl -fsS "https://ghcr.io/token?scope=repository:$repository:pull" | jq -r .token)
manifest() { curl -fsS -H "Authorization: Bearer $token" -H "Accept: $accept" "https://ghcr.io/v2/$repository/manifests/$1"; }

image=$(manifest "$tag")
# An index also lists attestations, as platform unknown/unknown.
digest=$(jq -r '[.manifests[]? | select(.platform.os != "unknown")][0].digest // empty' <<<"$image")
[ -n "$digest" ] && image=$(manifest "$digest")
jq '[.layers[].size] | add' <<<"$image"
