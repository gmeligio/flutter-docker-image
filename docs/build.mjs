#!/usr/bin/env node
// Code-generates readme.md and docs/dockerhub/<image>.md from
// config/version.json (tool versions), config/images.json (the published
// image set) and config/benchmark.json (time to first build, once measured).
// Node standard library only (no dependencies). Run via `mise run docs`; CI
// re-runs it and fails if the committed output drifts.
//
// readme.md is the GitHub README and covers the whole image set.
// docs/dockerhub/<image>.md is the Docker Hub description of one image.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { bareTable, headline, hostedTable, imageHeadline, imageSummary, readBenchmark, WINDOWS_NOTE } from '../script/benchmark.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const v = JSON.parse(readFileSync(resolve(root, 'config/version.json'), 'utf8'))
const { images } = JSON.parse(
  readFileSync(resolve(root, 'config/images.json'), 'utf8')
)

// ---- values mapped from version.json (single source of truth) --------------
const owner = 'gmeligio'
const flutter = v.flutter.version
const channel = v.flutter.channel
const channelColor = { stable: 'blue', beta: 'orange', dev: 'red', master: 'red' }[channel] ?? 'blue'

const repo = (name) => `${owner}/${name}`
const tag = (name) => `${repo(name)}:${flutter}`
const ghcr = (name) => `ghcr.io/${tag(name)}`
const dockerHubUrl = (name) => `https://hub.docker.com/r/${repo(name)}`

// Relative links do not resolve on Docker Hub, so its descriptions point at
// github.com. `blob` for files, `tree` for directories.
const ghUrl = `https://github.com/${owner}/flutter-docker-image`
const relativeLinks = { repo: '.', blob: (path) => path, tree: (path) => path }
const absoluteLinks = {
  repo: ghUrl,
  blob: (path) => `${ghUrl}/blob/main/${path}`,
  tree: (path) => `${ghUrl}/tree/main/${path}`,
}

// ---- helpers ---------------------------------------------------------------
const pullsBadge = (name) =>
  `[![${name} pulls](https://img.shields.io/docker/pulls/${repo(name)}?label=${encodeURIComponent(`${name} pulls`)})](${dockerHubUrl(name)}/tags)`

const badges = (imgs) => [
  `[![openssf scorecard](https://api.scorecard.dev/projects/github.com/${owner}/flutter-docker-image/badge)](https://scorecard.dev/viewer/?uri=github.com/${owner}/flutter-docker-image)`,
  `[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/${owner}/flutter-docker-image)`,
  `[![version](https://img.shields.io/static/v1?label=version&message=${flutter}&color=blue)](https://docs.flutter.dev/release/archive?tab=linux)`,
  `[![channel](https://img.shields.io/static/v1?label=channel&message=${channel}&color=${channelColor})](https://docs.flutter.dev/release/archive?tab=linux)`,
  ...imgs.map((image) => pullsBadge(image.name)),
].join(' ')

// Rows are registries, columns are the images.
const registryTable = (imgs) => {
  const names = imgs.map((image) => image.name)
  const dockerHub = (name) => `[${tag(name)}](${dockerHubUrl(name)})`
  const githubCR = (name) => `[${ghcr(name)}](${ghUrl}/pkgs/container/${name})`
  const quay = (name) => `[quay.io/${tag(name)}](https://quay.io/repository/${repo(name)})`
  const row = (label, cell) => `| ${label} | ${names.map(cell).join(' | ')} |`
  return [
    `| Registry | ${names.join(' | ')} |`,
    `| --- | ${names.map(() => '---').join(' | ')} |`,
    row('Docker Hub', dockerHub),
    row('GitHub Container Registry', githubCR),
    row('Quay', quay),
  ].join('\n')
}

const runExample = (image) =>
  ['```bash', `docker run --rm -it ${ghcr(image.name)} ${image.buildCommand}`, '```'].join('\n')

// Windows containers cannot run under the Linux `container:` field, so the
// Windows job runs on a windows-2025 runner and invokes docker directly.
const ciSnippet = (image) =>
  image.dockerfile === 'windows'
    ? ['```yaml', 'jobs:', '  build:', '    runs-on: windows-2025', '    steps:',
       '      - name: Checkout', '        uses: actions/checkout@v4', '      - name: Build',
       `        run: docker run --rm -v \${{ github.workspace }}:C:\\app -w C:\\app ${ghcr(image.name)} ${image.buildCommand}`,
       '```'].join('\n')
    : ['```yaml', 'jobs:', '  build:', '    runs-on: ubuntu-22.04', '    container:',
       `      image: ${ghcr(image.name)}`, '    steps:', '      - name: Checkout',
       '        uses: actions/checkout@v4', '      - name: Build', `        run: ${image.buildCommand}`, '```'].join('\n')

const runtime = (subject, link) =>
  `${subject} zstd-compressed layers, which need Docker Engine 23+ or containerd 1.5+ to pull ([supported runtimes](${link.blob('docs/faq.md')}#why-do-the-linux-images-need-docker-engine-23-or-newer)).`

const about = (link) => `Each image is tagged with the Flutter version it ships (\`:${flutter}\`), there is no \`latest\` tag ([see more on the why](${link.blob('docs/faq.md')}#why-there-is-no-dynamic-tag-like-latest)). A new tag is published within a few days of each Flutter stable release; [watch releases](${ghUrl}/releases) (Watch → Custom → Releases) to get notified. All tools running in the image have analytics disabled and opt-in with \`ENABLE_ANALYTICS=true\`, and a rootless \`flutter:flutter\` user.

[\`config/version.json\`](${link.blob('config/version.json')}) contains the versions of the tools included in the images like Android SDK, Fastlane and Windows toolchain.`

const benchmark = readBenchmark()

const hostedRunners = (link) =>
  `\`ubuntu-26.04\` and \`windows-2025\`, which ship the Android SDK, a JDK and Visual Studio. The baseline is a [trimmed copy](${link.blob('.github/actions/setup-flutter/action.yml')}) of [\`subosito/flutter-action\`](https://github.com/subosito/flutter-action) v2.23.0 with a warm cache.`

const bareRunners = 'No Flutter, Android SDK, JDK or Visual Studio installed, as on a self-hosted runner or in a GitLab, Gitea or Forgejo container job.'

const warmRunnerNote = '**Warm runner**: the runner already holds the image from an earlier job, so the job skips the pull. Its time is the image run minus the pull.'

const windowsNote = `${WINDOWS_NOTE} flutter-windows on a bare runner is the release's own cold image build, not a median of 3: reinstalling Visual Studio Build Tools takes 11 to 17 minutes per run.`

const measured = () => `From setting up Flutter (pulling the image or installing the toolchain) until \`flutter create\` and the build command finish. Median of 3 runs on GitHub-hosted runners, measured on Flutter ${benchmark.version} ([run](${benchmark.runUrl})).`

const releaseNotes = `Every [release note](${ghUrl}/releases/latest) lists the image sizes and time to first build of that release.`

const savings = (imgs, link) => {
  if (!benchmark) return null
  const names = imgs.map((image) => image.name)
  const notes = [warmRunnerNote, ...(names.includes('flutter-windows') ? [windowsNote] : [])]
  return `## Time to first build

${measured()}

### GitHub-hosted runners

${hostedRunners(link)}

${hostedTable(benchmark, names)}

### Self-hosted, GitLab, Gitea, Forgejo

${bareRunners}

${bareTable(benchmark, names)}

${notes.map((note) => `* ${note}`).join('\n')}

${releaseNotes}`
}

const imageSavings = (image, link) => {
  if (!benchmark?.images[image.name]) return null
  return `## Time to first build

${imageSummary(benchmark, image.name)}

${measured()}

* **GitHub-hosted runner**: ${hostedRunners(link)}
* **Bare runner**: ${bareRunners}
* ${warmRunnerNote}${image.name === 'flutter-windows' ? `\n* ${windowsNote}` : ''}

${releaseNotes}`
}

const tracking = `Images track the Flutter **${channel}** channel and the current version is **${flutter}**.`

const registries = (imgs) => `## Registries

Published to three registries:

${registryTable(imgs)}`

const moreExamples = (link) => `See example workflows for GitHub Actions, GitLab CI, Gitea, and Forgejo in [\`examples/\`](${link.tree('examples')}).`

const more = (link) => `## More

* [Building the images locally](${link.blob('docs/contributing.md')}#building-the-images-locally)
* [FAQ](${link.blob('docs/faq.md')})
* [Contributing](${link.blob('docs/contributing.md')})`

const license = (link) => `## License

Flutter is licensed under [BSD 3-Clause "New" or "Revised" license](https://github.com/flutter/flutter/blob/master/LICENSE).

As with all Docker images, these likely also contain other software which may be under other licenses (such as Bash, etc from the base distribution, along with any direct or indirect dependencies of the primary software being contained).

As for any pre-built image usage, it is the image user's responsibility to ensure that any use of this image complies with any relevant licenses for all software contained within.

The [sources](${link.repo}) for producing these Docker images are licensed under [MIT License](${link.blob('LICENSE.md')}).`

const page = (imgs, title, sections) => `<!--- This markdown file was auto-generated from docs/build.mjs -->

${badges(imgs)}

# ${title}

${sections.filter(Boolean).join('\n\n')}
`

// ---- readme.md: the whole image set ----------------------------------------
const readme = page(images, 'Flutter Docker Image', [
  `Minimal Docker images for building Flutter apps in Continuous Integration (CI), for Android, Web, Linux, and Windows platforms, with the SDK and toolchain predownloaded so \`flutter\` runs without extra downloads. ${tracking}`,
  benchmark && headline(benchmark, images.map((image) => image.name)),
  runExample(images[0]),
  runtime('The Linux images have', relativeLinks),
  about(relativeLinks),
  ['## Running on CI', ...images.map((image) => `### ${image.name}\n\n${ciSnippet(image)}`), moreExamples(relativeLinks)].join('\n\n'),
  savings(images, relativeLinks),
  registries(images),
  more(relativeLinks),
  license(relativeLinks),
])

writeFileSync(resolve(root, 'readme.md'), readme)
console.log('📝 readme.md')

// ---- docs/dockerhub/<image>.md: one image each -----------------------------
const dockerHubDir = resolve(root, 'docs/dockerhub')
rmSync(dockerHubDir, { recursive: true, force: true })
mkdirSync(dockerHubDir)

for (const image of images) {
  const others = images
    .filter((other) => other !== image)
    .map((other) => `[${other.name}](${dockerHubUrl(other.name)})`)
    .join(', ')
  const description = page([image], image.name, [
    `${image.shortDescription}, with the toolchain predownloaded so \`flutter\` runs without extra downloads. ${tracking}`,
    benchmark?.images[image.name] && imageHeadline(benchmark, image.name),
    runExample(image),
    image.dockerfile !== 'windows' && runtime('This image has', absoluteLinks),
    about(absoluteLinks),
    `## Running on CI\n\n${ciSnippet(image)}\n\n${moreExamples(absoluteLinks)}`,
    imageSavings(image, absoluteLinks),
    registries([image]),
    `Other images: ${others}`,
    more(absoluteLinks),
    license(absoluteLinks),
  ])
  writeFileSync(resolve(dockerHubDir, `${image.name}.md`), description)
  console.log(`📝 docs/dockerhub/${image.name}.md`)
}
