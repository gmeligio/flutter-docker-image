# Contributing

## Repository wiki

An AI-generated wiki for this repository is available at [deepwiki.com/gmeligio/flutter-docker-image](https://deepwiki.com/gmeligio/flutter-docker-image). It covers architecture, Dockerfile stages, the CI/release pipeline, and more.

The wiki is kept current automatically: DeepWiki re-indexes the repository whenever it detects the DeepWiki badge in `readme.md`. No manual action is required after merging to `main`.

## Tooling with mise

`mise.toml` pins the tools and the mise version itself (`min_version`); CI installs exactly that mise. Installs are locked, so they never rewrite `mise.lock`. Change a tool with `mise lock <tool>@<version>`, which updates both files. `tidy.yml` relocks `mise.lock` with the pinned mise on same-repo PRs; fork PRs must run `mise lock` and commit the result.

## Building the docs locally

The files below are code-generated from `config/` (the single source of truth). Do **not** edit those files by hand — edit the generators and regenerate:

- `readme.md` and `docs/dockerhub/<image>.md` — composed by `docs/build.mjs`; its header lists what each output is for.
- `examples/{github-actions,gitlab-ci,gitea-actions,forgejo-actions}.yml` — emitted from `docs/examples.cue` via `cue export`.
- `config/version.json` — the version values (Flutter, Fastlane, Gradle, NDK, build-tools, platforms) and the image tag injected into both.

`docs/contributing.md`, `docs/faq.md`, `docs/windows.md`, and `LICENSE.md` are static Markdown — edit them directly.

Regenerate everything with one task (`node` and `cue` are pinned in `mise.toml`):

```bash
mise run docs
```

CI enforces this: `tidy.yml` re-runs `mise run docs` and fails with `git diff --exit-code` if any committed generated file drifts from the generators. On same-repo PRs the regenerated output is committed back automatically; fork PRs must run `mise run docs` and commit the result.

## Building the images locally

The versions below are illustrative — the authoritative values live in `config/version.json` (validated by `config/schema.cue`).

`android.Dockerfile` expects a few build arguments:

- `flutter_version <string>`: the Flutter version to build. Example: `3.44.6`
- `android_cmdline_tools_version <string>`: the Android SDK Command-line Tools version. Example: `22.0`
- `android_build_tools_version <string>`: the Android SDK Build Tools version. Example: `36.0.0`
- `android_platform_versions <list>`: the Android SDK Platforms to install, space-separated. Example: `36`

```bash
# Android
docker build --target android --build-arg flutter_version=3.44.6 --build-arg fastlane_version=2.237.0 --build-arg android_cmdline_tools_version=22.0 --build-arg android_build_tools_version=36.0.0 --build-arg android_platform_versions="36" -t flutter-android:local -f android.Dockerfile .
```

The `linux` stage in `android.Dockerfile` installs the minimum Linux desktop toolchain: Clang, CMake/Ninja, pkg-config, and GTK development headers. It only expects the Flutter version:

```bash
# Linux desktop
docker build --target linux --build-arg flutter_version=3.44.6 -t flutter-linux:local -f android.Dockerfile .
```

`windows.Dockerfile` builds a Windows container (requires a Windows host with Docker in Windows-container mode) and expects:

- `flutter_version <string>`: the Flutter version to build. Example: `3.44.6`
- `git_version <string>`, `vs_cmake_version`, `vs_win11sdk_build`, `vs_vctools_version`: the Windows toolchain versions pinned under the `windows` block in `config/version.json`.

```powershell
# Windows (run on a Windows host in Windows-container mode)
docker build --target flutter --build-arg flutter_version=3.44.6 -t flutter-windows:local -f windows.Dockerfile .
```

## Editing GitHub Actions workflows

GitHub Actions versions are tracked with [gx](https://github.com/gmeligio/gx). The manifest at `.github/gx.toml` is the source of truth for version constraints, and `.github/gx.lock` records the resolved SHAs. Workflows must use SHA pins with a `# vX.Y.Z` comment.

When editing any file under `.github/workflows/` or `.github/actions/`:

1. Install `gx` locally: `brew install gmeligio/tap/gx`, `cargo install gx`, or grab a binary from [the GitHub Releases page](https://github.com/gmeligio/gx/releases).
2. Make your workflow edits.
3. Run `gx tidy` to sync `.github/gx.toml`, `.github/gx.lock`, and the workflow `uses:` lines.
4. Commit all three together (`.github/workflows/...`, `.github/gx.toml`, `.github/gx.lock`).

Adding a new action looks like adding a single line under `[actions]` in `.github/gx.toml`:

```toml
"some-org/some-action" = "^1"

```

…then `gx tidy` resolves the SHA, writes the lock entry, and rewrites the `uses:` line.

The `lint` job in `.github/workflows/tidy.yml` fails any pull request that introduces an unpinned `uses:` reference or a lock that disagrees with the workflows. The sibling `fix` job runs `gx tidy` and pushes a fixup commit on PRs from this repository if the lock is stale (forks must run `gx tidy` locally).

### Workflow security rules

Every workflow MUST satisfy:

1. **No `pull_request_target`.** It runs in the base repo's context with secrets; combined with `actions/checkout` of PR HEAD it is the "pwn request" attack class. The safe default is `on: pull_request`. Adding `pull_request_target` requires an ADR in `docs/adr/` documenting the threat model.
2. **No PR-HEAD checkout in privileged jobs.** A job with secrets or a write-scoped token checks out PR HEAD only behind a same-repo gate (`head.repo.full_name == github.repository`).
3. **SHA-pinned actions** with a `# vX.Y.Z` comment, one SHA per action across all workflows.
4. **GitHub App tokens, not PATs**, for cross-repo writes (use the `VERIFIED_COMMIT_*` secrets via `actions/create-github-app-token`).
5. **`step-security/harden-runner` first step of every job**, `egress-policy: audit`. A job that only calls a reusable workflow is covered by the called workflow's job.
6. **Top-level `permissions: contents: read`**, with broader scopes declared at the job that needs them. Reusable (`workflow_call`) workflows omit the block so the caller's grant flows through; each caller declares its scope.
7. **Top-level `concurrency:` on push-triggered shared-state workflows** — `cancel-in-progress: false` for release-path, `true` for CI.

`gx lint` enforces rules 1, 2, 3, 6 and 7 on every PR, configured in `.github/gx.toml`; review covers 4 and 5. A finding that is safe in context gets an `ignore` scoped to that workflow, with a comment saying why — never a global rule disable.

## Recovering a failed release

`release.yml` creates the GitHub release only after every image is published and verified, so a failed image leaves the tag movable. Each image's release job skips images already on all registries.

- **Transient failure** (network, runner, registry): "Re-run failed jobs".
- **Needs a code fix:** merge the fix, then move the tag to it. The new run builds only the missing images, verifies all, and creates the release.

  ```sh
  git push --delete origin 3.50.1
  git tag -s 3.50.1 <fix-sha> -m 3.50.1
  git push origin 3.50.1
  ```

- **Image on only some registries:** the job fails rather than overwrite a digest. Copy the existing digest to the missing registries (`docker buildx imagetools create --tag <missing-ref> <published-ref>`), then "Re-run failed jobs".

## Dockerfile stages

1. `flutter` stage has only the dependencies required to install flutter and common tools used by flutter internal commands, like `git`.
2. `fastlane` stage installs Ruby and the build tools fastlane needs, then installs the fastlane gem.
3. `android` stage has the dependencies required to install the Android SDK and to develop Flutter apps for Android.
4. `linux` stage installs the Linux desktop toolchain and pre-caches the Linux engine.
