# Flutter Docker Image

Builds, tests and publishes container images that ship a pinned Flutter SDK with its platform toolchains.

## Language

**Candidate image**:
The image built from the commit under test, before any release.
_Avoid_: PR image, handoff image

**Published image**:
An image released to the registries under a Flutter version tag. Never deleted.
_Avoid_: Release image, latest image

**Image SBOM**:
The inventory of packages inside an image, attached to it in the registries.
_Avoid_: Bill of materials, release SBOM

**Release**:
The GitHub release and tag for a Flutter version, plus a **Published image** for every image in the **Image Set** at that version.
_Avoid_: Version bump, tag push

**Image Set**:
The images published for every **Release**, one per kind of Flutter CI environment.
_Avoid_: Platforms, targets

**Bundled toolchain**:
Everything a build for an image's platforms needs before any app exists, shipped inside the image so a build fetches none of it.
_Avoid_: Precached, prebaked, offline image

**Platform toolchain**:
The part of an image's **Bundled toolchain** that does not depend on Flutter, such as the JDK and Android SDK for Android. Each image has its own; the web image has none.
_Avoid_: Toolchain layers, non-Flutter dependencies

**Cache source**:
The **Published image** a build reuses layers from: the highest **Release** at or below the version being built.
_Avoid_: buildcache, previous image

**App dependency**:
A package an app declares and fetches at build time, outside the image's **Bundled toolchain**.
_Avoid_: Precached package

**CI build time**:
Wall time from when a CI job starts setting up Flutter until its first `flutter build` of a new app finishes: pulling the image or installing the toolchain, then creating and building the app.
_Avoid_: Time to first build, build time, setup time, speedup

**Empty runner**:
A CI runner that starts with no Flutter or platform toolchain, so a job without an image installs all of it.
_Avoid_: Bare runner, clean runner, vanilla runner

**Image already pulled**:
The state of a runner that already holds the image from an earlier job, so a job skips the pull.
_Avoid_: Warm runner, cached image, pre-pulled image

**Baseline**:
A CI job that installs Flutter and its toolchain itself instead of using an image; what the images are compared against.
_Avoid_: Control, vanilla build

**Hosted baseline**:
A **Baseline** on a GitHub-hosted runner, which ships the platform toolchains, that installs the Flutter SDK with its cache restored.
_Avoid_: flutter-action baseline, hosted runner benchmark

**Republish**:
Producing a **Published image** for chosen images of the **Image Set** at a version that already has a **Release**, without creating a GitHub release.
_Avoid_: Re-release, re-tag, rebuild

**Backfill**:
A **Republish** of a version that is not the latest **Release**.
_Avoid_: Old release

**Java floor**:
The lowest Java major that Flutter accepts for Android builds.
_Avoid_: Required Java version

**Image JDK**:
The JDK major that the Android image of the **Image Set** ships, at or above the **Java floor**.
_Avoid_: Installed Java version
