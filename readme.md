<!--- This markdown file was auto-generated from docs/build.mjs -->

[![openssf scorecard](https://api.scorecard.dev/projects/github.com/gmeligio/flutter-docker-image/badge)](https://scorecard.dev/viewer/?uri=github.com/gmeligio/flutter-docker-image) [![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/gmeligio/flutter-docker-image) [![version](https://img.shields.io/static/v1?label=version&message=3.50.2&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![channel](https://img.shields.io/static/v1?label=channel&message=stable&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![flutter-android pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-android?label=flutter-android%20pulls)](https://hub.docker.com/r/gmeligio/flutter-android/tags) [![flutter-web pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-web?label=flutter-web%20pulls)](https://hub.docker.com/r/gmeligio/flutter-web/tags) [![flutter-linux pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-linux?label=flutter-linux%20pulls)](https://hub.docker.com/r/gmeligio/flutter-linux/tags) [![flutter-windows pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-windows?label=flutter-windows%20pulls)](https://hub.docker.com/r/gmeligio/flutter-windows/tags)

# Flutter Docker Image

Minimal Docker images for building Flutter apps in Continuous Integration (CI), for Android, Web, Linux, and Windows platforms, with the SDK and toolchain predownloaded so `flutter` runs without extra downloads. Images track the Flutter **stable** channel and the current version is **3.50.2**.

```bash
docker run --rm -it ghcr.io/gmeligio/flutter-android:3.50.2 flutter build apk
```

Each image is tagged with the Flutter version it ships (`:3.50.2`), there is no `latest` tag ([see more on the why](docs/faq.md#why-there-is-no-dynamic-tag-like-latest)). All tools running in the image have analytics disabled and opt-in with `ENABLE_ANALYTICS=true`, and a rootless `flutter:flutter` user.

[`config/version.json`](config/version.json) contains the versions of the tools included in the images like Android SDK, Fastlane and Windows toolchain.

## How much time it saves

**Time to first build**, from setting up Flutter (pulling the image or installing the toolchain) until `flutter create` and the build command finish, median of 3 runs on GitHub-hosted runners, measured on Flutter 3.50.2 ([run](https://github.com/gmeligio/flutter-docker-image/actions/runs/48998376362)):

| Image | With the image | Of which pull | Saved vs bare runner | Saved vs GitHub-hosted runner |
| --- | --- | --- | --- | --- |
| flutter-android | 3m48s | 1m3s | 3m42s | 9s slower |
| flutter-web | 1m13s | 21s | 1m32s | 3s slower |
| flutter-linux | 55s | 26s | 2m41s | 25s |
| flutter-windows | 12m29s | 11m19s | 21m17s | 9m24s slower |

* **Bare runner**: starts with no Flutter or toolchain, as a self-hosted runner or a GitLab, Gitea or Forgejo container job does.
* **GitHub-hosted runner**: `ubuntu-26.04` or `windows-2025` with [`subosito/flutter-action`](https://github.com/subosito/flutter-action) and a warm cache. These runners already ship the Android SDK, a JDK and Visual Studio.
* A host that already has the image cached also saves the pull.
* flutter-windows on a bare runner is the release's own cold image build, not a median of 3: reinstalling Visual Studio Build Tools takes 11 to 17 minutes per run.

Every [release note](https://github.com/gmeligio/flutter-docker-image/releases/latest) lists the image sizes and time to first build of that release.

## Registries

Published to three registries:

| Registry | flutter-android | flutter-web | flutter-linux | flutter-windows |
| --- | --- | --- | --- | --- |
| Docker Hub | [gmeligio/flutter-android:3.50.2](https://hub.docker.com/r/gmeligio/flutter-android) | [gmeligio/flutter-web:3.50.2](https://hub.docker.com/r/gmeligio/flutter-web) | [gmeligio/flutter-linux:3.50.2](https://hub.docker.com/r/gmeligio/flutter-linux) | [gmeligio/flutter-windows:3.50.2](https://hub.docker.com/r/gmeligio/flutter-windows) |
| GitHub Container Registry | [ghcr.io/gmeligio/flutter-android:3.50.2](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-android) | [ghcr.io/gmeligio/flutter-web:3.50.2](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-web) | [ghcr.io/gmeligio/flutter-linux:3.50.2](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-linux) | [ghcr.io/gmeligio/flutter-windows:3.50.2](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-windows) |
| Quay | [quay.io/gmeligio/flutter-android:3.50.2](https://quay.io/repository/gmeligio/flutter-android) | [quay.io/gmeligio/flutter-web:3.50.2](https://quay.io/repository/gmeligio/flutter-web) | [quay.io/gmeligio/flutter-linux:3.50.2](https://quay.io/repository/gmeligio/flutter-linux) | [quay.io/gmeligio/flutter-windows:3.50.2](https://quay.io/repository/gmeligio/flutter-windows) |

## Running on CI

### flutter-android

```yaml
jobs:
  build:
    runs-on: ubuntu-22.04
    container:
      image: ghcr.io/gmeligio/flutter-android:3.50.2
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Build
        run: flutter build apk
```

### flutter-web

```yaml
jobs:
  build:
    runs-on: ubuntu-22.04
    container:
      image: ghcr.io/gmeligio/flutter-web:3.50.2
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Build
        run: flutter build web
```

### flutter-linux

```yaml
jobs:
  build:
    runs-on: ubuntu-22.04
    container:
      image: ghcr.io/gmeligio/flutter-linux:3.50.2
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Build
        run: flutter build linux
```

### flutter-windows

```yaml
jobs:
  build:
    runs-on: windows-2025
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Build
        run: docker run --rm -v ${{ github.workspace }}:C:\app -w C:\app ghcr.io/gmeligio/flutter-windows:3.50.2 flutter build windows
```

See example workflows for GitHub Actions, GitLab CI, Gitea, and Forgejo in [`examples/`](examples).

## More

* [Building the images locally](docs/contributing.md#building-the-images-locally)
* [FAQ](docs/faq.md)
* [Contributing](docs/contributing.md)

## License

Flutter is licensed under [BSD 3-Clause "New" or "Revised" license](https://github.com/flutter/flutter/blob/master/LICENSE).

As with all Docker images, these likely also contain other software which may be under other licenses (such as Bash, etc from the base distribution, along with any direct or indirect dependencies of the primary software being contained).

As for any pre-built image usage, it is the image user's responsibility to ensure that any use of this image complies with any relevant licenses for all software contained within.

The [sources](.) for producing these Docker images are licensed under [MIT License](LICENSE.md).
