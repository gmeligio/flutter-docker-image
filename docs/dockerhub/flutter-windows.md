<!--- This markdown file was auto-generated from docs/build.mjs -->

[![openssf scorecard](https://api.scorecard.dev/projects/github.com/gmeligio/flutter-docker-image/badge)](https://scorecard.dev/viewer/?uri=github.com/gmeligio/flutter-docker-image) [![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/gmeligio/flutter-docker-image) [![version](https://img.shields.io/static/v1?label=version&message=3.50.3&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![channel](https://img.shields.io/static/v1?label=channel&message=stable&color=blue)](https://docs.flutter.dev/release/archive?tab=linux) [![flutter-windows pulls](https://img.shields.io/docker/pulls/gmeligio/flutter-windows?label=flutter-windows%20pulls)](https://hub.docker.com/r/gmeligio/flutter-windows/tags)

# flutter-windows

Flutter SDK with Visual Studio Build Tools for building Windows apps in CI, with the toolchain predownloaded so `flutter` runs without extra downloads. Images track the Flutter **stable** channel and the current version is **3.50.3**.

On a bare runner, 1.5× faster on first pull and 18× on a warm runner. On GitHub-hosted runners, 5.0× slower than `subosito/flutter-action` because of the 7.7 GiB pull.

```bash
docker run --rm -it ghcr.io/gmeligio/flutter-windows:3.50.3 flutter build windows
```

Each image is tagged with the Flutter version it ships (`:3.50.3`), there is no `latest` tag ([see more on the why](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/faq.md#why-there-is-no-dynamic-tag-like-latest)). A new tag is published within a few days of each Flutter stable release; [watch releases](https://github.com/gmeligio/flutter-docker-image/releases) (Watch → Custom → Releases) to get notified. All tools running in the image have analytics disabled and opt-in with `ENABLE_ANALYTICS=true`, and a rootless `flutter:flutter` user.

[`config/version.json`](https://github.com/gmeligio/flutter-docker-image/blob/main/config/version.json) contains the versions of the tools included in the images like Android SDK, Fastlane and Windows toolchain.

## Running on CI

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

See example workflows for GitHub Actions, GitLab CI, Gitea, and Forgejo in [`examples/`](https://github.com/gmeligio/flutter-docker-image/tree/main/examples).

## Time to first build

* **GitHub-hosted runner**: 15m19s, 5.0× slower than `subosito/flutter-action` (3m3s).
* **Bare runner**: 15m19s pulling the image, 1m16s on a warm runner, 18× faster than installing the toolchain (22m58s)¹.

From setting up Flutter (pulling the image or installing the toolchain) until `flutter create` and the build command finish. Median of 3 runs on GitHub-hosted runners, measured on Flutter 3.50.3 ([run](https://github.com/gmeligio/flutter-docker-image/actions/runs/49391118896)).

* **GitHub-hosted runner**: `ubuntu-26.04` and `windows-2025`, which ship the Android SDK, a JDK and Visual Studio. The baseline is a [trimmed copy](https://github.com/gmeligio/flutter-docker-image/blob/main/.github/actions/setup-flutter/action.yml) of [`subosito/flutter-action`](https://github.com/subosito/flutter-action) v2.23.0 with a warm cache.
* **Bare runner**: No Flutter, Android SDK, JDK or Visual Studio installed, as on a self-hosted runner or in a GitLab, Gitea or Forgejo container job.
* **Warm runner**: the runner already holds the image from an earlier job, so the job skips the pull. Its time is the image run minus the pull.
* ¹ flutter-windows on a bare runner is the release's own cold image build, not a median of 3: reinstalling Visual Studio Build Tools takes 11 to 17 minutes per run.

Every [release note](https://github.com/gmeligio/flutter-docker-image/releases/latest) lists the image sizes and time to first build of that release.

## Registries

Published to three registries:

| Registry | flutter-windows |
| --- | --- |
| Docker Hub | [gmeligio/flutter-windows:3.50.3](https://hub.docker.com/r/gmeligio/flutter-windows) |
| GitHub Container Registry | [ghcr.io/gmeligio/flutter-windows:3.50.3](https://github.com/gmeligio/flutter-docker-image/pkgs/container/flutter-windows) |
| Quay | [quay.io/gmeligio/flutter-windows:3.50.3](https://quay.io/repository/gmeligio/flutter-windows) |

Other images: [flutter-android](https://hub.docker.com/r/gmeligio/flutter-android), [flutter-web](https://hub.docker.com/r/gmeligio/flutter-web), [flutter-linux](https://hub.docker.com/r/gmeligio/flutter-linux)

## More

* [Building the images locally](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/contributing.md#building-the-images-locally)
* [FAQ](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/faq.md)
* [Contributing](https://github.com/gmeligio/flutter-docker-image/blob/main/docs/contributing.md)

## License

Flutter is licensed under [BSD 3-Clause "New" or "Revised" license](https://github.com/flutter/flutter/blob/master/LICENSE).

As with all Docker images, these likely also contain other software which may be under other licenses (such as Bash, etc from the base distribution, along with any direct or indirect dependencies of the primary software being contained).

As for any pre-built image usage, it is the image user's responsibility to ensure that any use of this image complies with any relevant licenses for all software contained within.

The [sources](https://github.com/gmeligio/flutter-docker-image) for producing these Docker images are licensed under [MIT License](https://github.com/gmeligio/flutter-docker-image/blob/main/LICENSE.md).
