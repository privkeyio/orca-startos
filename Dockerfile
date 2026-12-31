# Orca's server-only tarball on Debian, plus git and the agent CLIs.
FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202

ARG TARGETARCH
# Bump together; see UPDATING.md.
ARG ORCA_VERSION=1.4.329
ARG ORCA_SHA256_AMD64=89c52084f26cd86fb73d9b83814c097b2831b7fbbf7f77461690c52ff1f2f9b9
ARG ORCA_SHA256_ARM64=dc1b5f2b71019f106ab02c471a9aca4e527b24a78bb16de4c975fcaf8ca77036

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl git openssh-client procps \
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
