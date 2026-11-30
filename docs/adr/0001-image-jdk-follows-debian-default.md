# Image JDK follows the Debian release default

The **Image JDK** is the default JDK of the base image's Debian release (21 on trixie), not Flutter's **Java floor** (17). Trixie ships no openjdk-17 by design ([Debian #1102113](https://bugs.debian.org/1102113)), so tracking the floor meant installing from bookworm, whose support ends with Debian LTS in June 2028. Pinning a major that Debian ships drops that dependency and avoids JDK-21 API leaks in the Android toolchain, like the AGP 9.3.0–9.3.1 lint crash ([#612](https://github.com/gmeligio/flutter-docker-image/issues/612), [issuetracker 522845800](https://issuetracker.google.com/issues/522845800)).

## Considered Options

- **Java floor (17).** Every official Flutter and Android source names 17 (`flutter doctor`, the AGP compatibility table), but only bookworm still ships it.
- **Latest LTS (25).** What Flutter's own CI uses, but Flutter Android builds on 25 have no upstream support statement ([flutter/flutter#187223](https://github.com/flutter/flutter/issues/187223)).
- **Variant tags per JDK.** They double the Android entries in the **Image Set** for no requirement that a single JDK cannot meet.

## Consequences

- The major changes only when the base image moves to a new Debian release. The exact `openjdk-<major>-jdk-headless` pin then stops resolving and fails the build, which is the cue to move to the new default.
- A Flutter bump fails if the **Java floor** rises above the **Image JDK**.
- Tags published before the switch keep JDK 17. They are not republished.
