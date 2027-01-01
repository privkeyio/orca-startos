# Orca's server-only tarball on Debian, plus git, gh, Python and the agent CLIs.
FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202

ARG TARGETARCH
# Bump together; see UPDATING.md.
ARG ORCA_VERSION=1.4.329
ARG ORCA_SHA256_AMD64=89c52084f26cd86fb73d9b83814c097b2831b7fbbf7f77461690c52ff1f2f9b9
ARG ORCA_SHA256_ARM64=dc1b5f2b71019f106ab02c471a9aca4e527b24a78bb16de4c975fcaf8ca77036
ARG GH_VERSION=2.108.0
ARG GH_SHA256_AMD64=09e70fd99387e52be0194131aafbac111d3404970ccc0a936f77654bba5f691e
ARG GH_SHA256_ARM64=46bb1b078dc84ce817b6a14dc1eeb3e1d7c7e6c16f61a84b73ed8a2f4466df02

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl git openssh-client procps python3 \
  && rm -rf /var/lib/apt/lists/*

RUN case "$TARGETARCH" in \
      amd64) arch=x64; sha="$ORCA_SHA256_AMD64" ;; \
      arm64) arch=arm64; sha="$ORCA_SHA256_ARM64" ;; \
      *) echo "unsupported architecture: $TARGETARCH" >&2; exit 1 ;; \
    esac \
  && curl -fsSL -o /tmp/orca.tar.gz "https://github.com/stablyai/orca/releases/download/v${ORCA_VERSION}/orca-server-linux-${arch}.tar.gz" \
  && echo "$sha  /tmp/orca.tar.gz" | sha256sum -c - \
  && mkdir /opt/orca-server \
  && tar -xzf /tmp/orca.tar.gz -C /opt/orca-server --strip-components=1 \
  && rm /tmp/orca.tar.gz \
  && ln -s /opt/orca-server/bin/orca-ide /usr/local/bin/orca-ide \
  && ln -s /opt/orca-server/bin/orca-ide /usr/local/bin/orca

RUN case "$TARGETARCH" in \
      amd64) sha="$GH_SHA256_AMD64" ;; \
      arm64) sha="$GH_SHA256_ARM64" ;; \
    esac \
  && curl -fsSL -o /tmp/gh.tar.gz "https://github.com/cli/cli/releases/download/v${GH_VERSION}/gh_${GH_VERSION}_linux_${TARGETARCH}.tar.gz" \
  && echo "$sha  /tmp/gh.tar.gz" | sha256sum -c - \
  && tar -xzf /tmp/gh.tar.gz -C /usr/local/bin --strip-components=2 "gh_${GH_VERSION}_linux_${TARGETARCH}/bin/gh" \
  && rm /tmp/gh.tar.gz

COPY agent-clis/package.json agent-clis/package-lock.json /opt/agent-clis/
RUN npm ci --prefix /opt/agent-clis --no-fund --no-audit \
  && npm cache clean --force \
  && ln -s /opt/agent-clis/node_modules/.bin/claude /usr/local/bin/claude \
  && ln -s /opt/agent-clis/node_modules/.bin/codex /usr/local/bin/codex

# The base image's uid 1000, renamed. Its home is the service volume.
RUN usermod --login orca --home /home/orca --move-home --shell /bin/bash node \
  && groupmod --new-name orca node

# The agent CLIs are root-owned and move with the image, so they must not self-update.
ENV HOME=/home/orca \
    DO_NOT_TRACK=1 \
    DISABLE_AUTOUPDATER=1

USER orca
WORKDIR /home/orca
