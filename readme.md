<!--- This markdown file was auto-generated from docs/build.mjs -->

[![openssf scorecard](https://api.scorecard.dev/projects/github.com/gmeligio/flutter-docker-image/badge)](https://scorecard.dev/viewer/?uri=github.com/gmeligio/flutter-docker-image) [![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/gmeligio/flutter-docker-image) [![version](https://img.shields.io/static/v1?label=version&message=3.50.3&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![channel](https://img.shields.io/static/v1?label=channel&message=stable&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![flutter-android pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-android?label=flutter-android%20pulls)](https://hub.docker.com/r/gmeligio/flutter-android/tags) [![flutter-web pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-web?label=flutter-web%20pulls)](https://hub.docker.com/r/gmeligio/flutter-web/tags) [![flutter-linux pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-linux?label=flutter-linux%20pulls)](https://hub.docker.com/r/gmeligio/flutter-linux/tags) [![flutter-windows pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-windows?label=flutter-windows%20pulls)](https://hub.docker.com/r/gmeligio/flutter-windows/tags)

# Flutter Docker Image

Minimal Docker images for building Flutter apps in Continuous Integration (CI), for Android, Web, Linux, and Windows platforms, with the SDK and toolchain predownloaded so `flutter` runs without extra downloads. Images track the Flutter **stable** channel and the current version is **3.50.3**.

On GitHub-hosted runners, as fast as `subosito/flutter-action` or up to 1.5× faster, with a pinned toolchain (except Windows). On a bare runner, 1.5× to 3.6× faster on first pull and up to 18× on a warm runner.

```bash
docker run --rm -it ghcr.io/gmeligio/flutter-android:3.50.3 flutter build apk
```

The Linux images have zstd-compressed layers, which need Docker Engine 23+ or containerd 1.5+ to pull ([supported runtimes](docs/faq.md#why-do-the-linux-images-need-docker-engine-23-or-newer)).

Each image is tagged with the Flutter version it ships (`:3.50.3`), there is no `latest` tag ([see more on the why](docs/faq.md#why-there-is-no-dynamic-tag-like-latest)). A new tag is published within a few days of each Flutter stable release; [watch releases](https://github.com/gmeligio/flutter-docker-image/releases) (Watch → Custom → Releases) to get notified. All tools running in the image have analytics disabled and opt-in with `ENABLE_ANALYTICS=true`, and a rootless `flutter:flutter` user.

[`config/version.json`](config/version.json) contains the versions of the tools included in the images like Android SDK, Fastlane and Windows toolchain.

## Running on CI

### flutter-android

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

### flutter-web

```yaml
jobs:
  build:
    runs-on: ubuntu-22.04
    container:
      image: ghcr.io/gmeligio/flutter-web:3.50.3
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
      image: ghcr.io/gmeligio/flutter-linux:3.50.3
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
        run: docker run --rm -v ${{ github.workspace }}:C:\app -w C:\app ghcr.io/gmeligio/flutter-windows:3.50.3 flutter build windows
```

See example workflows for GitHub Actions, GitLab CI, Gitea, and Forgejo in [`examples/`](examples).

## Time to first build

From setting up Flutter (pulling the image or installing the toolchain) until `flutter create` and the build command finish. Median of 3 runs on GitHub-hosted runners, measured on Flutter 3.50.3 ([run](https://github.com/gmeligio/flutter-docker-image/actions/runs/49391118896)).

### GitHub-hosted runners

`ubuntu-26.04` and `windows-2025`, which ship the Android SDK, a JDK and Visual Studio. The baseline is a [trimmed copy](.github/actions/setup-flutter/action.yml) of [`subosito/flutter-action`](https://github.com/subosito/flutter-action) v2.23.0 with a warm cache.

| Image | `subosito/flutter-action` | First pull |
| --- | --- | --- |
| flutter-android | 3m43s | 3m42s |
| flutter-web | 1m13s | **1m5s (1.1× faster)** |
| flutter-linux | 1m22s | **53s (1.5× faster)** |
| flutter-windows | 3m3s | 15m19s (5.0× slower) |

### Self-hosted, GitLab, Gitea, Forgejo

No Flutter, Android SDK, JDK or Visual Studio installed, as on a self-hosted runner or in a GitLab, Gitea or Forgejo container job.

| Image | Bare runner | First pull | Warm runner |
| --- | --- | --- | --- |
| flutter-android | 10m24s | 3m42s (2.8× faster) | **2m47s (3.7× faster)** |
| flutter-web | 2m42s | 1m5s (2.5× faster) | **50s (3.2× faster)** |
| flutter-linux | 3m13s | 53s (3.6× faster) | **29s (6.7× faster)** |
| flutter-windows | 22m58s¹ | 15m19s (1.5× faster) | **1m16s (18× faster)** |

* **Warm runner**: the runner already holds the image from an earlier job, so the job skips the pull. Its time is the image run minus the pull.
* ¹ flutter-windows on a bare runner is the release's own cold image build, not a median of 3: reinstalling Visual Studio Build Tools takes 11 to 17 minutes per run.

Every [release note](https://github.com/gmeligio/flutter-docker-image/releases/latest) lists the image sizes and time to first build of that release.

## Registries

Published to three registries:

| Registry | flutter-android | flutter-web | flutter-linux | flutter-windows |
| --- | --- | --- | --- | --- |
| Docker Hub | [gmeligio/flutter-android:3.50.3](https://hub.docker.com/r/gmeligio/flutter-android) | [gmeligio/flutter-web:3.50.3](https://hub.docker.com/r/gmeligio/flutter-web) | [gmeligio/flutter-linux:3.50.3](https://hub.docker.com/r/gmeligio/flutter-linux) | [gmeligio/flutter-windows:3.50.3](https://hub.docker.com/r/gmeligio/flutter-windows) |
| GitHub Container Registry | [ghcr.io/gmeligio/flutter-android:3.50.3](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-android) | [ghcr.io/gmeligio/flutter-web:3.50.3](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-web) | [ghcr.io/gmeligio/flutter-linux:3.50.3](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-linux) | [ghcr.io/gmeligio/flutter-windows:3.50.3](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-windows) |
| Quay | [quay.io/gmeligio/flutter-android:3.50.3](https://quay.io/repository/gmeligio/flutter-android) | [quay.io/gmeligio/flutter-web:3.50.3](https://quay.io/repository/gmeligio/flutter-web) | [quay.io/gmeligio/flutter-linux:3.50.3](https://quay.io/repository/gmeligio/flutter-linux) | [quay.io/gmeligio/flutter-windows:3.50.3](https://quay.io/repository/gmeligio/flutter-windows) |

## More

* [Building the images locally](docs/contributing.md#building-the-images-locally)
* [FAQ](docs/faq.md)
* [Contributing](docs/contributing.md)

## License

Flutter is licensed under [BSD 3-Clause "New" or "Revised" license](https://github.com/flutter/flutter/blob/master/LICENSE).

As with all Docker images, these likely also contain other software which may be under other licenses (such as Bash, etc from the base distribution, along with any direct or indirect dependencies of the primary software being contained).

As for any pre-built image usage, it is the image user's responsibility to ensure that any use of this image complies with any relevant licenses for all software contained within.

The [sources](.) for producing these Docker images are licensed under [MIT License](LICENSE.md).
