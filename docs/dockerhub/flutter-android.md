<!--- This markdown file was auto-generated from docs/build.mjs -->

[![openssf scorecard](https://api.scorecard.dev/projects/github.com/gmeligio/flutter-docker-image/badge)](https://scorecard.dev/viewer/?uri=github.com/gmeligio/flutter-docker-image) [![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/gmeligio/flutter-docker-image) [![version](https://img.shields.io/static/v1?label=version&message=3.50.3&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![channel](https://img.shields.io/static/v1?label=channel&message=stable&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![flutter-android pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-android?label=flutter-android%20pulls)](https://hub.docker.com/r/gmeligio/flutter-android/tags)

# flutter-android

Flutter SDK with Android SDK for building Android apps in CI, with the toolchain bundled so `flutter` runs without extra downloads. Images track the Flutter **stable** channel and the current version is **3.50.3**.

On GitHub-hosted runners, as fast as `subosito/flutter-action`, with a pinned toolchain. On an empty runner, 2.8× faster pulling the image and 3.7× with the image already pulled.

```bash
docker run --rm -it ghcr.io/gmeligio/flutter-android:3.50.3 flutter build apk
```

This image has zstd-compressed layers, which need Docker Engine 23+ or containerd 1.5+ to pull ([supported runtimes](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/faq.md#why-do-the-linux-images-need-docker-engine-23-or-newer)).

Each image is tagged with the Flutter version it ships (`:3.50.3`), there is no `latest` tag ([see more on the why](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/faq.md#why-there-is-no-dynamic-tag-like-latest)). A new tag is published within a few days of each Flutter stable release; [watch releases](https://github.com/gmeligio/flutter-docker-image/releases) (Watch → Custom → Releases) to get notified. All tools in the image have analytics disabled; set `ENABLE_ANALYTICS=true` to opt in. Images run as a non-root user: `flutter` on Linux, `ContainerUser` on Windows.

[`config/version.json`](https://github.com/gmeligio/flutter-docker-image/blob/main/config/version.json) contains the versions of the tools included in the images like Android SDK, Fastlane and Windows toolchain.

## Running on CI

```yaml
jobs:
  build:
    runs-on: ubuntu-22.04
    container:
      image: ghcr.io/gmeligio/flutter-android:3.50.3
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Build
        run: flutter build apk
```

See example workflows for GitHub Actions, GitLab CI, Gitea, and Forgejo in [`examples/`](https://github.com/gmeligio/flutter-docker-image/tree/main/examples).

## CI build time

* **GitHub-hosted runner**: 3m42s, as fast as `subosito/flutter-action` (3m43s).
* **Empty runner**: 3m42s pulling the image, 2m47s with the image already pulled, 3.7× faster than installing the toolchain (10m24s).

From setting up Flutter (pulling the image or installing the toolchain) until `flutter create` and the build command finish. Median of 3 runs on GitHub-hosted runners, measured on Flutter 3.50.3 ([run](https://github.com/gmeligio/flutter-docker-image/actions/runs/49391118896)).

* **GitHub-hosted runner**: `ubuntu-26.04` and `windows-2025`, which ship the Android SDK, a JDK and Visual Studio. The baseline is a [trimmed copy](https://github.com/gmeligio/flutter-docker-image/blob/main/.github/actions/setup-flutter/action.yml) of [`subosito/flutter-action`](https://github.com/subosito/flutter-action) v2.23.0 with its cache restored.
* **Empty runner**: No Flutter, Android SDK, JDK or Visual Studio installed, as on a self-hosted runner or in a GitLab, Gitea or Forgejo container job.
* **Image already pulled**: an earlier job on the same runner already pulled the image, so this time leaves out the pull.

Every [release note](https://github.com/gmeligio/flutter-docker-image/releases/latest) lists the image sizes and CI build time of that release.

## Registries

Published to three registries:

| Registry | flutter-android |
| --- | --- |
| Docker Hub | [gmeligio/flutter-android:3.50.3](https://hub.docker.com/r/gmeligio/flutter-android) |
| GitHub Container Registry | [ghcr.io/gmeligio/flutter-android:3.50.3](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-android) |
| Quay | [quay.io/gmeligio/flutter-android:3.50.3](https://quay.io/repository/gmeligio/flutter-android) |

Other images: [flutter-web](https://hub.docker.com/r/gmeligio/flutter-web), [flutter-linux](https://hub.docker.com/r/gmeligio/flutter-linux), [flutter-windows](https://hub.docker.com/r/gmeligio/flutter-windows)

## More

* [Building the images locally](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/contributing.md#building-the-images-locally)
* [FAQ](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/faq.md)
* [Contributing](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/contributing.md)

## License

Flutter is licensed under [BSD 3-Clause "New" or "Revised" license](https://github.com/flutter/flutter/blob/master/LICENSE).

As with all Docker images, these likely also contain other software which may be under other licenses (such as Bash, etc from the base distribution, along with any direct or indirect dependencies of the primary software being contained).

As for any pre-built image usage, it is the image user's responsibility to ensure that any use of this image complies with any relevant licenses for all software contained within.

The [sources](https://github.com/gmeligio/flutter-docker-image) for producing these Docker images are licensed under [MIT License](https://github.com/gmeligio/flutter-docker-image/blob/main/LICENSE.md).
