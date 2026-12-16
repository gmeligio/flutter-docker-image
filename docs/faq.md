# FAQ

## Why the images are not published in the AWS ECR Public registry?

The storage of the images starts to cost after 50 GB and increases with every pushed image because the AWS Free Tier covers up to 50 GB of total storage for free in ECR Public.

## Why there is no dynamic tag like `latest`?

There is no `latest` Docker tag on purpose. You need to specify the version of the image you want to use. The reason for that is that `latest` can cause unexpected behavior when rerunning a past CI job that was expected to use the old build of the `latest` tag. There are multiple articles explaining more about this reasoning like [What's Wrong With The Docker :latest Tag?](https://vsupalov.com/docker-latest-tag/) and [The misunderstood Docker tag: latest](https://medium.com/@mccode/the-misunderstood-docker-tag-latest-af3babfd6375).

## How do I get the SBOM of an image?

Linux images carry an Image SBOM attached in the registries, next to their build provenance. Images released before it was enabled, and the Windows image ([#661](https://github.com/gmeligio/flutter-docker-image/issues/661)), have none. Docker Scout uses it automatically. To read it, with `<image>` being `flutter-linux`, `flutter-android` or `flutter-web`:

```sh
docker scout sbom registry://gmeligio/<image>:<version>  # needs a Docker Hub login
docker buildx imagetools inspect gmeligio/<image>:<version> --format '{{ json .SBOM.SPDX }}'
```

It lists the Debian packages and what is detected by language (Java archives, Ruby gems, Python packages), but not the Flutter SDK, Android SDK components or NDK as products. trivy skips its Debian packages when given the SPDX file, so scan the image itself with trivy.

## Why there is no iOS or macOS image?

Flutter builds iOS and macOS apps only on macOS ([`build ios`](https://github.com/flutter/flutter/blob/master/packages/flutter_tools/lib/src/commands/build_ios.dart), [`build macos`](https://github.com/flutter/flutter/blob/master/packages/flutter_tools/lib/src/commands/build_macos.dart)). Apple licenses Xcode and macOS for Apple hardware only and forbids redistributing them ([Apple software licenses](https://www.apple.com/legal/sla/)), so neither can ship in a container image. `flutter test` runs in every image; use a macOS runner such as GitHub's `macos-latest` for iOS and macOS builds.

## Why do the Linux images need Docker Engine 23 or newer?

The Linux images are published with zstd-compressed layers, which pulled about 30% faster than gzip in [our test](https://github.com/gmeligio/flutter-docker-image/issues/675#issuecomment-7749784419) ([decision](adr/0002-zstd-layers-set-the-minimum-container-runtime.md)). Pulling them needs a container runtime that reads zstd:

| Runtime | Pulls zstd since | Released |
| --- | --- | --- |
| containerd | [1.5.0](https://github.com/containerd/containerd/releases/tag/v1.5.0) | 2021-05 |
| Docker Engine | [23.0.0](https://github.com/moby/moby/releases/tag/v23.0.0) | 2023-02 |
| Podman | [5.1.0](https://github.com/containers/podman/releases/tag/v5.1.0) or earlier | 2024-05 |
| Bitbucket Pipelines | Docker-in-Docker on Engine 25.0.5 ([since 2025-01](https://support.atlassian.com/bitbucket-cloud/kb/infrastructure-changes-in-bitbucket-pipelines/)) | 2024-03 |

kaniko 1.24.0 builds `FROM` them too. Docker Engine 20.10 and older fail with:

```text
failed to register layer: ApplyLayer exit status 1 stdout:  stderr: archive/tar: invalid tar header
```

Upgrade the runtime, or pin a tag published before the switch: those keep gzip layers. The Windows image keeps gzip layers.
