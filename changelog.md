## [3.50.4] - 2026-12-22

### 🐛 Bug Fixes

- *(android)* Bundle the Gradle build classpath in the image (#685)

### 📚 Documentation

- *(benchmark)* Split time to first build by runner type (#684)
- *(readme)* Lead with time to first build (#691)
- *(agents)* Set an issue type on every issue (#692)
- *(faq)* Explain why there is no iOS or macOS image (#693)
- *(readme)* State when new tags are published (#694)
- Replace benchmark jargon with plain terms (#702)

### ⚡ Performance

- *(image)* Reuse toolchain layers across releases (#695)
- *(image)* Reuse the Published image's layers across releases (#705)

### ⚙️ Miscellaneous Tasks

- Log in to Docker Hub before setting up Buildx (#699)
## [3.50.3] - 2026-12-14

### 🚀 Features

- *(docs)* Give each image its own Docker Hub description (#652)
- *(release)* Attach an SBOM to published images (#662)
- *(benchmark)* Measure time to first build against bare and GitHub-hosted runners (#659)

### 🐛 Bug Fixes

- *(release)* Create the GitHub release only once every image is verified (#656)
- *(benchmark)* Vendor a SHA-pinned Flutter SDK install for the hosted baseline (#679)

### 📚 Documentation

- *(glossary)* Published images are never deleted (#654)

### ⚙️ Miscellaneous Tasks

- *(renovate)* Track cmdline-tools from Google's repository XML (#653)
- *(release)* Sync Docker Hub descriptions from main (#664)
- *(windows)* Declare token permissions in the Windows image workflow (#670)
- *(release)* Upgrade flutter to 3.50.3 (#680)
## [3.50.2] - 2026-12-07

### 🚀 Features

- *(ci)* Republish chosen images of a released version (#617)
- *(android)* Ship Debian trixie's default JDK 21 (#627)

### 🐛 Bug Fixes

- *(deps)* Pin ca-certificates to 20250419+deb13u1 (#613)
- *(test)* Detect bundled toolchain downloads by tool signature (#640)
- *(android)* Pin cmdline-tools via version.json (#649)

### 📚 Documentation

- *(agents)* Configure agent skills setup (#619)
- *(agents)* Cut renovate/reconfigure fresh from main (#635)

### 🚜 Refactor

- *(config)* Drop CUE embeddings for 0.18 strict embedding (#622)
- *(ci)* Consolidate gx and docs autofix into tidy.yml (#631)

### ⚙️ Miscellaneous Tasks

- *(openspec)* Remove OpenSpec workflow (#620)
- *(renovate)* Drop the bookworm openjdk-17 rule (#628)
- *(mise)* Pin the mise version and keep mise.lock in sync (#632)
- *(renovate)* Track the mise min_version pin (#633)
- *(renovate)* Give the mise version pin its own group (#638)
- *(release)* Upgrade flutter to 3.50.2 (#637)
## [3.50.1] - 2026-11-21

### 🐛 Bug Fixes

- *(deps)* Update all non-major dependencies (#606)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.50.1 (#608)
## [3.50.0] - 2026-11-12

### 🐛 Bug Fixes

- *(deps)* Update all non-major dependencies (#594)
- *(ci)* Post one Docker Scout PR comment per image (#595)

### 📚 Documentation

- *(openspec)* Refresh image-pipeline specs and validate specs in CI (#600)

### ⚙️ Miscellaneous Tasks

- *(renovate)* Keep gx.toml range precision and trust the tidy bot (#590)
- *(release)* Upgrade flutter to 3.50.0 (#604)
## [3.47.9] - 2026-10-30

### 🐛 Bug Fixes

- *(deps)* Update all non-major dependencies (#585)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.47.9 (#588)
## [3.47.8] - 2026-10-27

### 🐛 Bug Fixes

- *(deps)* Update all non-major dependencies to v1.14.1 (#577)
- *(ci)* Drop unsupported exe option from container-structure-test (#583)
- *(deps)* Update all non-major dependencies (#582)
- *(android)* Bump pinned curl to 8.14.1-2+deb13u7 (#586)

### ⚙️ Miscellaneous Tasks

- Run Linux workflows on ubuntu-26.04 runners (#578)
- Remove Entire configuration (#579)
- Remove remaining Entire Claude hooks (#580)
- *(release)* Upgrade flutter to 3.47.8 (#587)
## [3.47.7] - 2026-10-11

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.47.7 (#575)
## [3.47.6] - 2026-10-05

### 🐛 Bug Fixes

- *(deps)* Update all non-major dependencies to v1.14.0 (#571)

### 📚 Documentation

- Simplify README platform examples (#573)

### ⚙️ Miscellaneous Tasks

- *(.claude)* Use personal workflows and project-owned CLI (#570)
- Remove dead version-update machinery (#574)
- *(release)* Upgrade flutter to 3.47.6 (#572)
## [3.47.5] - 2026-09-21

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.47.5 (#569)
## [3.47.4] - 2026-09-15

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.47.4 (#567)
## [3.47.3] - 2026-09-10

### 🐛 Bug Fixes

- *(ci)* Sync published image descriptions from a declared image set (#554)

### ⚙️ Miscellaneous Tasks

- *(renovate)* Drop unfetchable -updates registryUrls (#559)
- *(release)* Upgrade flutter to 3.47.3 (#564)
## [3.47.2] - 2026-08-29

### 🚀 Features

- Add Flutter Linux image (#551)
- *(ci)* Merge the version-bump PR on approval (#548)

### 🐛 Bug Fixes

- *(android)* Repin openjdk to the installable bookworm-security version (#558)

### 📚 Documentation

- *(openspec)* Archive pr-tag-cleanup-all-images (#549)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.47.2 (#557)
## [3.47.1] - 2026-08-20

### 🐛 Bug Fixes

- *(ci)* Clean handoff tags on every image that produces them (#546)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.47.1 (#552)
## [3.47.0] - 2026-08-13

### 🚀 Features

- *(android)* Derive the Java major from Flutter's enforced floor (#537)

### 🐛 Bug Fixes

- *(renovate)* Set mode=full and document the reconfigure convention (#538)
- *(renovate)* Resolve apt pins against every suite the image enables (#531)

### 🚜 Refactor

- *(ci)* Share one Linux image build step across the four build legs (#540)

### ⚙️ Miscellaneous Tasks

- *(openspec)* Retire spent Renovate research docs (#543)
- *(release)* Upgrade flutter to 3.47.0 (#547)
## [3.44.9] - 2026-08-07

### 🐛 Bug Fixes

- *(android)* Bump pinned openjdk-17-jdk-headless to 17.0.20+8-1~deb12u1 (#529)

### 📚 Documentation

- *(.entire)* Enable entire (#526)
- *(openspec)* Add research phase to explore mode (#527)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.44.9 (#530)
## [3.44.8] - 2026-07-24

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.44.8 (#524)
## [3.44.7] - 2026-07-21

### 🚀 Features

- *(ci)* Adopt create-github-app-token v3 client-id input (#515)

### 📚 Documentation

- *(readme)* Quick-start covering android, web, and windows (#522)

### 🧪 Testing

- *(windows)* Add flutter build windows gate (#518)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.44.7 (#523)
## [3.44.6] - 2026-07-10

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.44.6 (#511)
## [3.44.5] - 2026-07-08

### 🚀 Features

- *(docs)* Code-generate README + CI examples from version.json (closes #493) (#502)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.44.5 (#510)
## [3.44.4] - 2026-06-25

### 📚 Documentation

- Drop outdated fastlane usage block from readme (#505)
- Correct fastlane stage description in contributing (#507)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.44.4 (#508)
## [3.44.3] - 2026-06-23

### 🚀 Features

- *(web)* Add minimal flutter-web image (#489)

### 📚 Documentation

- Archive single-version-source-of-truth (#500)
- Per-image "Main tools" lists in README with tracked Java version (#503)

### 🚜 Refactor

- *(ci)* Build the Windows image in one reusable workflow (#501)

### 🧪 Testing

- *(release)* Verify released images are anonymously pullable (#492) (#499)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.44.3 (#504)
## [3.44.2] - 2026-06-18

### 🚀 Features

- *(ci)* Route main writes through PRs + enable Renovate automerge (p10) (#478)

### 🐛 Bug Fixes

- *(android)* Install multi_json explicitly so fastlane runs (#490) (#491)
- *(renovate)* Match android.Dockerfile + correct package pin annotations (#488)
- *(ci)* Make config/version.json the single version source of truth (#498)

### 📚 Documentation

- Archive p10-strengthen-branch-protection (#481)
- Archive scout sbom provenance (#485)

### 🚜 Refactor

- *(ci)* Hoist Setup mise tools into the setup block across all jobs (#497)

### ⚙️ Miscellaneous Tasks

- *(update-version)* Make platform updaters symmetric via single compose-manifest job (#483)
- *(update-version)* Gate compose-manifest on Flutter change, not job success (#487)
- *(update-version)* Provide jq via mise in android job container (#494)
- *(release)* Upgrade flutter to 3.44.2 (#496)
## [3.44.1] - 2026-06-02

### 🚀 Features

- *(ci)* Scan PR images via SBOM attestation, compare to release tag (p13) (#475)
- *(ci)* Enforce workflow security policy via gx lint (#476)

### 🐛 Bug Fixes

- *(docs)* Bump transitive uuid to patched 11.1.1 (CVE-2026-41907) (#474)
- *(ci)* Tolerate locked files in Windows disk cleanup (#479)

### ⚙️ Miscellaneous Tasks

- Consolidate workflows — readable names, kebab job ids, prepare-release merge (p9) (#477)
- *(release)* Upgrade flutter to 3.44.1 (#480)
## [3.44.0] - 2026-05-28

### 🚀 Features

- *(ci)* Adopt gx for GitHub Actions version tracking (#439)
- *(renovate)* Manage GitHub Actions through gx.toml (#441)
- *(release)* Publish flutter-windows image; archive p1 (#443)
- Implement p2 image handoff (#451)
- Pin Windows toolchain versions in config/version.json (#456)
- Migrate docs/src from npm to pnpm (#460)
- *(clean-runner-disk)* Drop apt-get remove on Linux, rely on rm -rf + freed-bytes assertion (#464)
- *(ci)* Harden workflow permissions, concurrency, action SHAs, runner egress audit (#467)
- *(ci)* Swap plexsystems action for mise-installed container-structure-test (#473)

### 🐛 Bug Fixes

- *(ci)* Handle multi-version build-tools line in packages.txt (#459)
- *(ci)* Unblock monthly upgrade PRs when Microsoft VS manifest drifts (p11) (#470)
- *(ci)* Resolve Android build-tools from AGP instead of packages.txt (#472)

### 📚 Documentation

- Add openspec config (#440)
- Update windows docs (#442)
- Add DeepWiki integration (#444)
- *(openspec)* Add p2-p5 CI speedup proposals (#450)
- Archive p2-image-handoff-via-pr-tag (#452)
- Archive p2-release-windows-image (#455)
- Archive p3-parallelize-image-validation (#454)
- Update openspec skills (#461)
- Archive p4-cleanup-pr-image-tags (#462)
- Archive p4-unify-runner-disk-cleanup (#463)
- Update openspec model (#466)
- Archive p7-harden-workflow-permissions (#468)
- *(openspec)* Replace p8 composites with gx lint policy enforcement (#469)

### ⚙️ Miscellaneous Tasks

- Add openspec Claude Code skills and commands (#438)
- Update version.json from a single place (#375)
- Test windows image (#339)
- Skip secret-dependent steps on fork PRs (#446)
- Update fastlane version to 2.234.0 (#445)
- Make workflows fork-PR friendly by removing vars.FLUTTER_VERSION (#447)
- Unify runner disk cleanup across Linux and Windows (#448)
- Switch build cache to GHCR registry backend (#449)
- Parallelize image validation (#453)
- Archive p3, implement p4-cleanup, propose p6 (#457)
- Migrate CUE/Node/gx/git-cliff installs to jdx/mise-action (#458)
- Drop p6-prune-untagged-ghcr-versions proposal (#465)
- *(release)* Upgrade flutter to 3.44.0 (#471)
## [3.41.9] - 2026-05-01

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.9 (#437)
## [3.41.8] - 2026-05-01

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.8 (#436)
## [3.41.7] - 2026-05-01

### 🐛 Bug Fixes

- *(deps)* Bump yaml from 2.8.2 to 2.8.3 (#432)

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.7 (#434)
## [3.41.6] - 2026-03-27

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.6 (#431)
## [3.41.5] - 2026-03-21

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.5 (#430)
## [3.41.4] - 2026-03-19

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.4 (#429)
## [3.41.2] - 2026-02-20

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.2 (#427)
## [3.41.1] - 2026-02-16

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.1 (#426)
## [3.41.0] - 2026-02-12

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.41.0 (#424)
## [3.38.9] - 2026-01-30

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.9 (#420)
## [3.38.8] - 2026-01-28

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.8 (#419)

### 💼 Other

- Run npm update (#418)
## [3.38.7] - 2026-01-15

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.7 (#416)
## [3.38.6] - 2026-01-09

### ⚙️ Miscellaneous Tasks

- Clean runner disk (#412)
- Clean runner disk on ci.yml (#413)
- *(release)* Upgrade flutter to 3.38.6 (#415)
## [3.38.5] - 2025-12-22

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.5 (#408)
## [3.38.4] - 2025-12-08

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.4 (#406)
## [3.38.3] - 2025-11-24

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.3 (#401)
## [3.38.2] - 2025-11-19

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.2 (#400)
## [3.38.1] - 2025-11-17

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.1 (#399)
## [3.38.0] - 2025-11-12

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.38.0 (#397)
## [3.35.7] - 2025-11-02

### ⚙️ Miscellaneous Tasks

- Use merge-multiple for multiple artifact IDs (#394)
- *(release)* Upgrade flutter to 3.35.7 (#395)
## [3.35.5] - 2025-09-30

### ⚙️ Miscellaneous Tasks

- *(release)* Upgrade flutter to 3.35.5 (#383)
## [3.35.4] - 2025-09-20

### ⚙️ Miscellaneous Tasks

- *(release)* Update flutter dependencies in version.json for 3.35.4 (#381)
## [3.35.3] - 2025-09-05

### ⚙️ Miscellaneous Tasks

- *(release)* Update flutter dependencies in version.json for 3.35.3 (#379)
## [3.35.2] - 2025-08-29

### 📚 Documentation

- Add issue templates (#376)

### ⚙️ Miscellaneous Tasks

- Create CODE_OF_CONDUCT.md (#374)
- *(release)* Update flutter dependencies in version.json for 3.35.2 (#378)
## [3.35.1] - 2025-08-17

### 🐛 Bug Fixes

- *(deps)* Update react monorepo to v19.1.1 (#369)

### ⚙️ Miscellaneous Tasks

- *(release)* Update flutter dependencies in version.json for 3.35.1 (#371)
## [3.32.8] - 2025-07-29

### 🐛 Bug Fixes

- *(deps)* Update dependency cross-env to v10 (#367)

### ⚙️ Miscellaneous Tasks

- *(release)* Update flutter dependencies in version.json for 3.32.8 (#365)
## [3.32.7] - 2025-07-17

### ⚙️ Miscellaneous Tasks

- Build image path to solve "skip output since it may contain secret" (#362)
- *(release)* Update flutter dependencies in version.json for 3.32.7 (#364)
## [3.32.6] - 2025-07-13

### ⚙️ Miscellaneous Tasks

- *(release)* Update flutter dependencies in version.json for 3.32.6 (#361)
## [3.32.5] - 2025-06-26

### ⚙️ Miscellaneous Tasks

- Parse json before output (#354)
- *(release)* Update flutter dependencies in version.json for 3.32.5 (#357)
## [3.32.4] - 2025-06-14

### ⚙️ Miscellaneous Tasks

- Split release workflow into jobs (#352)
- *(release)* Update flutter dependencies in version.json for 3.32.4 (#353)
## [3.32.3] - 2025-06-12

### ⚙️ Miscellaneous Tasks

- Add VERSION_MANIFEST to tag workflow (#349)
- *(release)* Update flutter dependencies in version.json for 3.32.2 (#350)
- *(release)* Update flutter dependencies in version.json for 3.32.3 (#351)
## [3.32.2] - 2025-06-05

### ⚙️ Miscellaneous Tasks

- Split  into tag.yml and changelog.yml workflows (#347)
- *(release)* Update flutter dependencies in version.json for 3.32.2 (#348)
## [3.32.1] - 2025-05-30

### ⚙️ Miscellaneous Tasks

- *(release)* Update flutter dependencies in version.json for 3.32.1 (#345)
## [3.32.0] - 2025-05-23

### ⚙️ Miscellaneous Tasks

- Generate changelog with git-cliff (#330)
- Set tools digest to verify integrity (#331)
- Download immutable artifact by id (#337)
- Update artifact download configuration (#342)
- *(release)* Update flutter dependencies in version.json for 3.32.0 (#343)
## [3.29.3] - 2025-04-17

### 🚀 Features

- Build windows image (#314)

### 🐛 Bug Fixes

- *(deps)* Update dependency mdx-to-md to ^0.5.0 (#324)

### 📚 Documentation

- Add table of contents and image table (#323)

### ⚙️ Miscellaneous Tasks

- Single workflow to update versions (#311)
- Get version from parsed JSON (#313)
- Schedule GitHub Actions updates on the first day of the month (#318)
- Upgrade artifact actions to use digest (#319)
- Grant app token only  current repository (#320)
- Download-artifact can not overwrite existing files (#327)
- Path is a folder in download-artifact (#328)
- Update flutter dependencies in version.json for 3.29.3 (#329)

### 💼 Other

- *(deps)* Bump @babel/runtime (#312)
- Update windows image to ltsc2025 (#317)
- *(deps)* Bump estree-util-value-to-estree from 3.3.2 to 3.3.3 in /docs/src in the npm_and_yarn group across 1 directory (#325)
## [3.29.2] - 2025-03-15

### ⚙️ Miscellaneous Tasks

- Generate tag with Github App token to trigger Actions (#305)
- Run pr build only from latest commit (#306)
- Upgrade actions only for new major or minor versions (#308)
- Update flutter version in flutter_version.json to 3.29.2 (#309)
- Update flutter dependencies in version.json for 3.29.2 (#310)
## [3.29.1] - 2025-03-09

### 🐛 Bug Fixes

- Use github context because octokit is not available (#293)

### 📚 Documentation

- Mention Flutter license (#301)

### ⚙️ Miscellaneous Tasks

- Split ci and release workflows (#291)
- Checkout repository (#292)
- Read environment variables in create_git_tag (#294)
- Define VERSION_MANIFEST at workflow level (#295)
- Replace jq with cue to reduce tool dependencies (#297)
- Use deb renovate datasource instead of repology (#300)
- Update flutter version in flutter_version.json to 3.29.1 (#302)
- Discard changes to flutter source code when switching tags (#303)
- Update flutter dependencies in version.json for 3.29.1 (#304)

### 💼 Other

- Replace yq with cue to reduce tool dependencies (#296)
## [3.29.0] - 2025-02-17

### 🐛 Bug Fixes

- Update version.json path
- Remove annotation CompileDynamic
- Remove ecr registry
- Don't print message on entrypoint to allow initial calls from CI systems (#155)

### 📚 Documentation

- Add todo to get latest versions
- Clarify readme
- Leave registry link only
- Add mdx readme
- Update readme.mdx
- Add license
- Add url to badges
- Delete images.json
- Reorganize readme
- Mention gitlab ci yaml
- Render docs
- Update tool versions
- Rename usage to getting started
- Add source repository
- Reorganize readme
- Add interpolating expressions and className to code blocks
- Replace triple backtick with pre code block to remove exceeding line
- Delete unused sha from readme
- Explain more why not latest
- Split readme and ecr about
- Add fastlane related project
- Change wording of related projects
- Remove todo URLs from Dockerfile
- Add command to render both docs
- Add channel badge
- Update android badges
- Add space after first badge
- Use .com github domain
- Group sections related to features (#42)
- Update documents (#233)
- Update license path (#234)
- Add a security policy (#238)
- Add openssf scorecard (#241)
- Reorganize sections in readme.md (#264)

### 🚜 Refactor

- Format version.json with prettier
- Update renovate according to validator (#122)
- Migrate Android version update script to Kotlin DSL and remove Groovy version (#288)

### 🧪 Testing

- Add test_app
- Add test commands for downloads
- Increase timeout to 4m
- Verify analytics are disabled
- Check dart and flutter analytics are disabled
- Fastlane can run lanes
- Update expected android sdk command line tools to version 11.0 (#38)
- Gradle can have a patch version
- Platforms can have multiple versions

### ⚙️ Miscellaneous Tasks

- Add example workflow
- Sync after commit in vscode
- Move scripts to a new directory
- Build and push to ecr
- Add variable IMAGE_REPOSITORY_TAG
- Update scripts
- Give write permission to packages to github token
- Give read permission to contents to github token
- Use variables for container registries
- Use kaniko to build and push
- Upgrade flutter to 3.7.3
- Add --use-new-run to kaniko
- Use --snapshotMode=redo in kaniko
- Upgrade flutter to 3.7.4
- Add env variables FLUTTER_VERSION and ANDROID_BUILD_TOOLS_VERSION
- Add env variable PLATFORMS_VERSIONS
- Read version json
- Read version.json
- Add outputs
- Format echo
- Use release version in action zoexx/github-action-json-file-properties
- Echo all outputs
- Print all outputs
- Output only flutter
- FromJson version and commit
- Use fromJson in flutter_version
- Add github action for graphql
- Updating github-token to GH_API_TOKEN
- Log more output
- Keep only latest tag
- Unescape regex
- Write latest tag to file
- Add property node
- Read current version json
- Create pull request
- Add permissions for create pull request
- Add flutter version to tag
- Add variable env.FLUTTER_VERSION
- Setup flutter
- Use fromJson
- Create test app
- Running gradlew
- Add extension to updateAndroidPlatform.gradle
- Use forward slash for path separator
- Restore create pull request
- Clean test app
- Run on every day
- Push to docker hub
- Push to quay
- Load image metadata with docker/metadata-action
- Use raw tags in metadata
- Get last 20 tags to increase change of matching regex
- Add renovate
- Change ENV to ARG in renovate
- Disable docker major updates
- Disable docker minor update
- Pin version of ca-certificates
- Add version epoch to git ubuntu version
- Add environment variable GITHUB_SHORT_SHA
- Use snapshotMode redo in kaniko
- Update openjdk-11-jre-headless in renovate annotation
- Update gradle version
- Rename gradle script to updateAndroidVersions
- Delete unused test_app
- Show platform versions
- Use jq to extract variables from version.json
- Add xargs to convert multiline string to string with spaces
- Migrate to docker/build-push-action to allow testing image
- Setup buildx with docker/setup-buildx-action
- Use ghcr for image cache
- Test image structure
- Add build args and cache to local docker image
- Setup docker buildx before testing image
- Add target android
- Change path triggers
- Update docs after version
- Set the docs path to docs/src
- Add npm cache to documentation update job
- Change setup-node path
- Change working directory for update android versions
- Update docker hub description
- Fix gradle script path
- Update ecr repository description
- Use preinstalled jq in github actions
- Remove exceeding single quote
- Remove sha from tag
- Export flutter version from javascript
- Check in which channel the tag exists
- Remove semicolon
- Move github script to script directory
- Fix typo in script directory
- Reorganize files to clean root directory
- Add variable CACHE_REPOSITORY_PATH
- Rename android test to bundle test
- Update fastlane version
- Log version
- Await json
- Initialize data in js
- Require fs
- Increase tags returned from query to 60
- Add flutter-version to renovate.json
- Add flutter regex to renovate
- Use recursive matchStringsStrategy for flutter-version
- Escape dot in fileMatch regex
- Set config directory for flutter version
- Remove recursive strategy from renovate
- Split update workflow into flutter and dependencies
- Declare version variable
- Add workflow_dispatch trigger
- Correct flutter version to 3.10.6
- Update trigger to flutter_version
- Run update_flutter_dependencies after pr is merged
- Change automatic pr title
- Add other trigger to job if
- Move paths to pull request event (#31)
- Override version json with flutter version (#32)
- Use gitsign to sign commits in github workflows (#34)
- Add tag chainguard-dev/actions/setup-gitsign@main (#35)
- Update openjdk11 to 11.0.20+8-1~deb11u1 (#36)
- Use commit sha for github action versions (#39)
- Trigger workflow on push to main instead of pr closed (#41)
- Search in releases json file instead of github query (#43)
- LinuxReleasesResponse variable (#44)
- Use volta to reproduce nodejs version (#45)
- Get node version from package.json (#47)
- Merge old and new maps in gradle (#48)
- Use putAll to merge maps (#49)
- Validate json schema with cue (#50)
- Update dependencies versions in manifest with flutter 3.13.1 (#51)
- Update dependencies versions in manifest with flutter 3.13.1 (#54)
- Remove quote from pr title (#53)
- Update dependencies versions in manifest with flutter 3.13.2 (#57)
- Update dependencies versions in manifest with flutter 3.13.2 (#58)
- Update dependencies versions in manifest with flutter 3.13.3 (#62)
- Update dependencies versions in manifest with flutter 3.13.3 (#64)
- Pin cue-lang/setup-cue action to digest (#66)
- Update dependencies versions in manifest with flutter 3.13.4 (#72)
- Update dependencies versions in manifest with flutter 3.13.4 (#73)
- Add workflow for changes that affect the dockerfile (#77)
- Automerge chainguard digest changes (#79)
- Update dependencies versions in manifest with flutter 3.13.4 (#80)
- Change action host os to ubuntu-22.04 (#81)
- Change setup-flutter action to follow tag v2.2 (#82)
- Update dependencies versions in manifest with flutter 3.13.5 (#86)
- Update dependencies versions in manifest with flutter 3.13.5 (#87)
- Ignore .vscode folder (#89)
- Add renovate groups (#94)
- Update dependencies versions in manifest with flutter 3.13.6 (#95)
- Update dependencies versions in manifest with flutter 3.13.6 (#96)
- Rename jobs to separate status checks (#97)
- Update path of readme.md (#100)
- Update dependencies versions in manifest with flutter 3.13.7 (#101)
- Update dependencies versions in manifest with flutter 3.13.7 (#102)
- Update pull request titles created with action (#103)
- Update flutter version in flutter_version.json to 3.13.8 (#107)
- Use GH_APP_TOKEN to trigger workflows on created pull requests (#109)
- Update flutter dependencies in version.json for 3.13.8 (#108)
- Update flutter version in flutter_version.json to 3.13.9 (#112)
- Update flutter dependencies in version.json for 3.13.9 (#113)
- Update flutter version in flutter_version.json to 3.16.0 (#120)
- Update flutter dependencies in version.json for 3.16.0 (#121)
- Update flutter version in flutter_version.json to 3.16.1 (#129)
- Update flutter dependencies in version.json for 3.16.1 (#130)
- Update flutter version in flutter_version.json to 3.16.2 (#131)
- Update flutter dependencies in version.json for 3.16.2 (#132)
- Run renovate monthly (#134)
- Update flutter version in flutter_version.json to 3.16.3 (#135)
- Update flutter dependencies in version.json for 3.16.3 (#136)
- Update flutter version in flutter_version.json to 3.16.4 (#137)
- Update flutter dependencies in version.json for 3.16.4 (#138)
- Update flutter version in flutter_version.json to 3.16.5 (#139)
- Update flutter dependencies in version.json for 3.16.5 (#140)
- Update flutter version in flutter_version.json to 3.16.6 (#143)
- Update flutter dependencies in version.json for 3.16.6 (#144)
- Update flutter version in flutter_version.json to 3.16.7 (#145)
- Update flutter dependencies in version.json for 3.16.7 (#146)
- Update flutter version in flutter_version.json to 3.16.8 (#147)
- Update flutter dependencies in version.json for 3.16.8 (#148)
- Update flutter version in flutter_version.json to 3.16.9 (#149)
- Update flutter dependencies in version.json for 3.16.9 (#150)
- Run build if entrypoint changes (#156)
- Split config validation (#157)
- Check if files were changed (#159)
- Update flutter version in flutter_version.json to 3.19.0 (#160)
- Update flutter dependencies in version.json for 3.19.0 (#163)
- Update flutter version in flutter_version.json to 3.19.1 (#165)
- Update flutter dependencies in version.json for 3.19.1 (#166)
- Update flutter version in flutter_version.json to 3.19.2 (#167)
- Update flutter dependencies in version.json for 3.19.2 (#168)
- Update cron schedule to run only on weekdays (#173)
- Update flutter version in flutter_version.json to 3.19.3 (#174)
- Update flutter dependencies in version.json for 3.19.3 (#175)
- Update flutter version in flutter_version.json to 3.19.4 (#176)
- Update flutter dependencies in version.json for 3.19.4 (#177)
- Update flutter version in flutter_version.json to 3.19.5 (#178)
- Update flutter dependencies in version.json for 3.19.5 (#179)
- Update flutter version in flutter_version.json to 3.19.6 (#182)
- Update flutter dependencies in version.json for 3.19.6 (#183)
- Update flutter version in flutter_version.json to 3.22.0 (#186)
- Update flutter dependencies in version.json for 3.22.0 (#187)
- Update flutter version in flutter_version.json to 3.22.1 (#188)
- Update flutter dependencies in version.json for 3.22.1 (#189)
- Update flutter version in flutter_version.json to 3.22.2 (#192)
- Update flutter dependencies in version.json for 3.22.2 (#193)
- Update flutter dependencies in version.json for 3.22.2 (#197)
- Update flutter version in flutter_version.json to 3.22.3 (#202)
- Update flutter dependencies in version.json for 3.22.3 (#203)
- Update fastlane in version.json for 3.22.3 (#206)
- Upgrade peter-evans/create-pull-request to v6 (#207)
- Upgrade cue-lang/setup-cue to v1.0.1 (#208)
- Upgrade cue-lang/setup-cue to v1.0.1 in other workflows (#209)
- Update flutter version in flutter_version.json to 3.24.0 (#210)
- Update flutter dependencies in version.json for 3.24.0 (#211)
- Update flutter version in flutter_version.json to 3.24.1 (#212)
- Update flutter dependencies in version.json for 3.24.1 (#213)
- Use github integration for docker buildx cache (#218)
- Add docker/scout-action to compare differences (#219)
- Record only docker hub image (#220)
- Scout compare (#221)
- Pin docker/scount-action (#226)
- Update flutter version in flutter_version.json to 3.24.2 (#227)
- Run job in ghcr.io/gmeligio/flutter-android image (#228)
- Update flutter dependencies in version.json for 3.24.2 (#229)
- Update repo flutter version after pushing new image (#230)
- Update flutter version in flutter_version.json to 3.24.3 (#231)
- Update flutter dependencies in version.json for 3.24.3 (#232)
- Add scorecard (#235)
- Set default permission to contents:read (#236)
- Add CODEOWNERS (#237)
- Upload docker hub CVEs to code scanning (#239)
- Pin yq action with sha (#240)
- Show only fixable CVEs (#242)
- Update flutter dependencies in version.json for 3.24.3 (#247)
- Unify PR workflows into build.yml (#248)
- Rename build_and_push workflow to release (#249)
- Update flutter dependencies in version.json for 3.24.3 (#250)
- Update flutter version in flutter_version.json to 3.24.4 (#251)
- Update flutter dependencies in version.json for 3.24.4 (#252)
- Run renovate weekly to keep low noise with prHourlyLimit 2 (#255)
- Update flutter version in flutter_version.json to 3.24.5 (#262)
- Update flutter dependencies in version.json for 3.24.5 (#263)
- Update flutter version in flutter_version.json to 3.27.0 (#270)
- Update flutter dependencies in version.json for 3.27.0 (#271)
- Update flutter version in flutter_version.json to 3.27.1 (#272)
- Update flutter dependencies in version.json for 3.27.1 (#273)
- Update flutter version in flutter_version.json to 3.27.2 (#276)
- Update flutter dependencies in version.json for 3.27.2 (#277)
- Update flutter version in flutter_version.json to 3.27.3 (#279)
- Update flutter dependencies in version.json for 3.27.3 (#280)
- Update flutter version in flutter_version.json to 3.27.4 (#282)
- Update flutter dependencies in version.json for 3.27.4 (#283)
- Update flutter version in flutter_version.json to 3.29.0 (#286)
- Update flutter dependencies in version.json for 3.29.0 (#289)

### 💼 Other

- Move Dockerfile to root
- Remove locale env and update regex and update git version
- Create flutter base image and then android
- Set non-root user as flutter
- Flutter downloads obsolete Android SDK Tools (revision: 26.1.1)
- Add entrypoint to change ownership of CI_PROJECT_DIR
- Leave sudo but remove entrypoint
- Add logical and before modifying sudoers
- Add pattern /builds/* to sudoers
- Add image opencontainers labels
- Set JAVA_HOME
- Explicitly set java home
- Join env statements
- Add multiple platform versions
- Use platforms_versions
- Do not quote array of arguments in build args
- Upgrade curl to 7.81.0-1ubuntu1.8
- Upgrade openjdk-11-jdk to 11.0.18+10-0ubuntu1~22.04 and sudo to 1.9.9-1ubuntu2.2
- Add ENABLE_ANALYTICS to entrypoint
- Upgrade curl to 7.81.0-1ubuntu1.10
- Update sudo to 1.9.9-1ubuntu2.4
- Add repology source ubuntu 22:04
- Remove os specifc versioning
- Fix typo between curl and git
- Fix ubuntu package names
- Upgrade git to 2.34.1-1ubuntu1.8
- Add args for openjdk and sudo
- Make entrypoint executable
- Copy entrypoint with flutter user permissions
- Upgrade openjdk-11-jdk to 11.0.19+7~us1-0ubuntu1~22.04.1
- Chmod entrypoint
- Migrate to openjdk-11-jdk-headless
- Migrate to JRE with openjdk-11-jre-headless
- Restore openjdk-11-jdk-headless
- Uncomment flutter installation
- Switch to debian/debian:11-slim
- Add cross-env
- Add fastlane stage
- Install fastlane with bundler
- Update dependencies versions in manifest with flutter 3.13.0' (#33)
- Upgrade to openjdk 17 to 17.0.7+7-1~deb11u1 (#37)
- Upgrade to debian 12 (#78)
- Change debian registry to docker hub (#90)
- Upgrade openjdk-17-jdk-headless to 17.0.10+7-1~deb12u1 (#158)
- Join parsed platform versions with space
- *(deps)* Bump braces (#196)
- *(deps)* Bump cross-spawn from 7.0.3 to 7.0.6 in /docs/src in the npm_and_yarn group across 1 directory (#267)
- *(deps)* Bump esbuild (#285)
- Remove --depth 1 from git clone in Dockerfile (#287)
