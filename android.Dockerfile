FROM debian:13.8-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS base

SHELL ["/bin/bash", "-euxo", "pipefail", "-c"]

ENV LANG=C.UTF-8

# renovate: depName=curl
ARG CURL_VERSION="8.14.1-2+deb13u7"
# renovate: depName=git
ARG GIT_VERSION="1:2.47.3-0+deb13u1"
# renovate: depName=lcov
ARG LCOV_VERSION="2.3.1-1"
# renovate: depName=ca-certificates
ARG CA_CERTIFICATES_VERSION="20250419+deb13u1"
# renovate: depName=unzip
ARG UNZIP_VERSION="6.0-29+deb13u1"

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
    # Flutter dependencies
    # bc=1.07.1-3build1 \
    # build-essential=12.9ubuntu3 \
    # For downloading Dart SDK
    curl="$CURL_VERSION" \
    git="$GIT_VERSION" \
    # For generating coverage reports
    lcov="$LCOV_VERSION" \
    # libglu1-mesa=9.0.2-1 \
    # libsqlite3-0=3.37.2-2ubuntu0.1 \
    # libstdc++6=12.1.0-2ubuntu1~22.04 \
    # libpulse0=1:15.99.1+dfsg1-1ubuntu2 \
    # locales=2.35-0ubuntu3.1 \
    # openssh-client=1:8.9p1-3ubuntu0.1 \
    # software-properties-common=0.99.22.5 \
    # zip=3.0-12build2 \
    ca-certificates="$CA_CERTIFICATES_VERSION" \
    unzip="$UNZIP_VERSION" \
    && rm -rf /var/lib/apt/lists/*

# After finishing with root user, set the HOME folder for the non-root user
ENV HOME=/home/flutter

# The Github runner clones the repository with uid 1001 and gid 1001. This uid 1001 needs to be the set to the container user to give ownership to the repository folder.
# See https://github.com/actions/checkout/issues/766
RUN groupadd --gid 1001 flutter \
    && useradd --create-home \
    --shell /bin/bash \
    --uid 1001 \
    --gid flutter \
    flutter
USER flutter:flutter
WORKDIR "$HOME"

ENV SDK_ROOT="$HOME/sdks"
ENV FLUTTER_ROOT="$SDK_ROOT/flutter"
ENV PATH="$PATH:$FLUTTER_ROOT/bin:$FLUTTER_ROOT/bin/cache/dart-sdk/bin"

COPY --chown=flutter:flutter ./script/docker_linux_entrypoint.sh "$HOME/docker_entrypoint.sh"
RUN chmod +x "$HOME/docker_entrypoint.sh"

ENTRYPOINT [ "/home/flutter/docker_entrypoint.sh" ]

#-----------------------------------------------
#-----------------------------------------------
#-----------------------------------------------

# Flutter writes its settings, telemetry config and tool packages to $HOME, so
# images copy all of it. COPY --link keeps that layer's digest when a Platform
# toolchain below it changes.
FROM base AS flutter-sdk

SHELL ["/bin/bash", "-euxo", "pipefail", "-c"]

ARG flutter_version

RUN git clone \
    --depth 1 \
    --branch "$flutter_version" \
    https://github.com/flutter/flutter.git \
    "$FLUTTER_ROOT" \
    # Cloning a tag leaves HEAD detached. Flutter takes its channel from the branch name, and without one
    # it uses the feature defaults of master instead of stable (flutter/flutter#196916).
    && git -C "$FLUTTER_ROOT" switch --create stable \
    && chown -R flutter:flutter "$FLUTTER_ROOT" \
    && flutter --version \
    && flutter config --no-cli-animations \
    && dart --disable-analytics \
    && flutter config \
    --no-cli-animations \
    --no-analytics \
    --no-enable-android \
    --no-enable-web \
    --no-enable-linux-desktop \
    --no-enable-windows-desktop \
    --no-enable-fuchsia \
    --no-enable-custom-devices \
    --no-enable-ios \
    --no-enable-macos-desktop \
    && flutter doctor

#-----------------------------------------------
#-----------------------------------------------
#-----------------------------------------------

# The Platform toolchain comes first, lowest churn first, so a Flutter bump
# re-pulls only the Flutter copy and the layers after it.
FROM base AS android

SHELL ["/bin/bash", "-euxo", "pipefail", "-c"]

# Passed in rather than discovered at runtime, which moby/moby#29110 still blocks.
ARG android_java_version
ENV ANDROID_HOME="$SDK_ROOT/android-sdk" \
    JAVA_HOME="/usr/lib/jvm/java-${android_java_version}-openjdk-amd64"
ENV PATH="$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$HOME/.local/bin"

# renovate: depName=openjdk-21-jdk-headless
ARG OPENJDK_21_JDK_HEADLESS_VERSION="21.0.13.1+2-1~deb13u1"
# renovate: depName=sudo
ARG SUDO_VERSION="1.9.16p2-3+deb13u5"

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
    # JDK, not JRE: the Android build needs jlink
    "openjdk-${android_java_version}-jdk-headless=$OPENJDK_21_JDK_HEADLESS_VERSION" \
    # To allow changing ownership in GitLab CI /builds
    sudo="$SUDO_VERSION" \
    && rm -rf /var/lib/apt/lists/* \
    && echo "flutter ALL= NOPASSWD:/bin/chown -R flutter /builds, /bin/chown -R flutter /builds/*" >> /etc/sudoers.d/flutter

# renovate: depName=ruby-full
ARG RUBY_VERSION="1:3.3"
# renovate: depName=build-essential
ARG BUILD_ESSENTIAL_VERSION="12.12"

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
    # Fastlane dependencies
    ruby-full="$RUBY_VERSION" \
    build-essential="$BUILD_ESSENTIAL_VERSION" \
    && rm -rf /var/lib/apt/lists/*

USER flutter:flutter
WORKDIR "$HOME"

ARG android_cmdline_tools_version

# Only provides an sdkmanager to install the pinned version; never shipped.
ARG bootstrap_cmdline_tools_url="https://dl.google.com/android/repository/commandlinetools-linux-15859902_latest.zip"
ARG bootstrap_cmdline_tools_sha1="040d3996a65543d22ec4bf73e4c37aa37a8d4af4"

RUN mkdir -p "$ANDROID_HOME" "$HOME/.android" \
    && touch "$HOME/.android/repositories.cfg" \
    && bootstrap_dir="$(mktemp -d)" \
    && curl -fsSLo "$bootstrap_dir/cmdline-tools.zip" "$bootstrap_cmdline_tools_url" \
    && echo "$bootstrap_cmdline_tools_sha1  $bootstrap_dir/cmdline-tools.zip" | sha1sum -c - \
    && unzip -q "$bootstrap_dir/cmdline-tools.zip" -d "$bootstrap_dir" \
    && (yes || true) | "$bootstrap_dir/cmdline-tools/bin/sdkmanager" --sdk_root="$ANDROID_HOME" --licenses \
    && "$bootstrap_dir/cmdline-tools/bin/sdkmanager" --sdk_root="$ANDROID_HOME" "cmdline-tools;$android_cmdline_tools_version" \
    && rm -r "$bootstrap_dir" \
    && mv "$ANDROID_HOME/cmdline-tools/$android_cmdline_tools_version" "$ANDROID_HOME/cmdline-tools/latest" \
    # Without this, every sdkmanager run warns that cmdline-tools sits in an inconsistent location.
    && rm "$ANDROID_HOME/cmdline-tools/latest/package.xml" \
    && sdkmanager --update

# One layer per SDK package, so a bump re-pulls only its own layer.
ARG android_ndk_version
RUN sdkmanager "ndk;$android_ndk_version"

ARG cmake_version
RUN sdkmanager "cmake;$cmake_version"

ARG android_build_tools_version
RUN sdkmanager "build-tools;$android_build_tools_version"

ARG android_platform_versions
RUN for version in $android_platform_versions; do sdkmanager "platforms;android-$version"; done

RUN sdkmanager "platform-tools"

ENV RUBY_ROOT="$SDK_ROOT/ruby"
ENV GEM_HOME="$RUBY_ROOT"
ENV GEM_PATH="$GEM_HOME"
ENV PATH="$PATH:$GEM_HOME/bin"

# Fastlane configuration
ENV FASTLANE_OPT_OUT_USAGE="YES"
ENV FASTLANE_SKIP_UPDATE_CHECK="YES"
ENV FASTLANE_HIDE_CHANGELOG="YES"

ARG fastlane_version

# Fastlane needs multi_json at runtime, but no gem lists it as a dependency,
# so we have to install it ourselves (#490).
RUN gem install --no-document --version "$fastlane_version" fastlane \
    && gem install --no-document multi_json

COPY --link --from=flutter-sdk --chown=1001:1001 /home/flutter /home/flutter

RUN flutter config --enable-android \
    && (yes || true) | flutter doctor --android-licenses \
    && flutter precache --android

# Build the generated app once so the Gradle build classpath ships in
# ~/.gradle and an app's first build fetches none of it. Transforms and
# generated Gradle API jars are rebuilt offline, so they are not worth their
# ~1.1 GB.
RUN flutter create build_app \
    && cd build_app \
    && flutter build apk \
    && flutter build appbundle \
    && cd .. \
    && rm -rf build_app ~/.gradle/caches/*/transforms ~/.gradle/caches/*/generated-gradle-jars

#-----------------------------------------------
#-----------------------------------------------
#-----------------------------------------------

# Minimal web image: carries no Ruby, JDK, or Android SDK. Opts into web,
# mirroring how the `android` stage opts into Android.
FROM base AS web

SHELL ["/bin/bash", "-euxo", "pipefail", "-c"]

COPY --link --from=flutter-sdk --chown=1001:1001 /home/flutter /home/flutter

# Enable web and predownload the web engine artifacts so `flutter build web`
# runs in the container without any runtime download.
RUN flutter config --enable-web \
    && flutter precache --web

#-----------------------------------------------
#-----------------------------------------------
#-----------------------------------------------

FROM base AS linux

SHELL ["/bin/bash", "-euxo", "pipefail", "-c"]

# renovate: depName=clang
ARG CLANG_VERSION="1:19.0-63"
# renovate: depName=cmake
ARG LINUX_CMAKE_VERSION="3.31.6-2"
# renovate: depName=ninja-build
ARG NINJA_BUILD_VERSION="1.12.1-1"
# renovate: depName=pkg-config
ARG PKG_CONFIG_VERSION="1.8.1-4"
# renovate: depName=libgtk-3-dev
ARG LIBGTK_3_DEV_VERSION="3.24.49-3"

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
    clang="$CLANG_VERSION" \
    cmake="$LINUX_CMAKE_VERSION" \
    ninja-build="$NINJA_BUILD_VERSION" \
    pkg-config="$PKG_CONFIG_VERSION" \
    libgtk-3-dev="$LIBGTK_3_DEV_VERSION" \
    && rm -rf /var/lib/apt/lists/*

USER flutter:flutter
WORKDIR "$HOME"

COPY --link --from=flutter-sdk --chown=1001:1001 /home/flutter /home/flutter

# Predownload the Linux engine and compile the generated app once so a broken
# or incomplete desktop toolchain fails while the image is built.
RUN flutter config --enable-linux-desktop \
    && flutter precache --linux \
    && flutter create build_app \
    && cd build_app \
    && flutter build linux \
    && cd .. \
    && rm -rf build_app
