# Flutter Docker Image

Builds, tests and publishes container images that ship a pinned Flutter SDK with its platform toolchains.

## Language

**Candidate image**:
The image built from the commit under test, before any release.
_Avoid_: PR image, handoff image

**Published image**:
An image released to the registries under a Flutter version tag.
_Avoid_: Release image, latest image
