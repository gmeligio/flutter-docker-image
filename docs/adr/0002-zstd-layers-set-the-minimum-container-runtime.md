# zstd layers set the minimum container runtime

Linux images are published with zstd-compressed layers, which requires [Docker Engine 23+](https://github.com/moby/moby/releases/tag/v23.0.0) (Feb 2023) or [containerd 1.5+](https://github.com/containerd/containerd/releases/tag/v1.5.0) (May 2021) to pull. On `ubuntu-26.04`, a 3.01 GB gzip flutter-android pulled in a median 57.1 s; the same image as zstd (2.89 GB) pulled in 39.6 s, 31% faster over 3 runs, almost all of it from faster unpacking ([measurement](https://github.com/gmeligio/flutter-docker-image/issues/675#issuecomment-7749784419)).

## Considered Options

- **Keep gzip.** Every runtime pulls it, at the cost of the 31%.
- **gzip on the tag, zstd on a `-zstd` tag.** A second tag scheme on every image and double the pushes and attestations, for the sake of Docker 20.10 and older.
- **One index listing a gzip and a zstd image.** Old clients pick the first entry and keep working, but storage doubles in every registry ([Konflux ADR 0070](https://konflux-ci.dev/architecture/ADR/0070-dual-compression-for-container-builds/)). Kept as the fallback if a supported runtime fails.
- **zstd level 19.** 2.68 GB, but no faster to pull than the default level and twice as slow to push (210 s vs 113 s, same measurement).

## Consequences

- Pulling with Docker 20.10 fails with `failed to register layer: ApplyLayer exit status 1 stdout:  stderr: archive/tar: invalid tar header`.
- Upstream containerd 1.5.0 and 1.7.0, Docker 23.0, and kaniko 1.24.0 building `FROM` an image were tested and work. Some distributions build containerd without zstd, such as an AKS containerd 1.7.29 ([report](https://medium.com/@kartikvr20/when-container-images-fail-to-pull-on-aks-the-hidden-zstd-containerd-mismatch-fb04492ef385)).
- Quay.io has an open bug where zstd pushes return 403 ([PROJQUAY-9710](https://issues.redhat.com/browse/PROJQUAY-9710)). Four fresh zstd pushes passed ([test](https://github.com/gmeligio/flutter-docker-image/issues/675#issuecomment-7750682607)); `verify-published` catches it on a release.
- Tags published before the switch keep gzip layers. They are not republished.
- The first zstd **Release** shares no layer digest with the gzip one before it, so it reuses none of its layers, users pull it in full once, and its layer reuse report warns.
- The Windows image keeps gzip layers.
