# Updating the upstream version

Upstream is the [Orca](https://github.com/stablyai/orca) server tarball. Its pins are `ARG`s in `Dockerfile`, next to the GitHub CLI pins and the base image digest. The agent CLIs are pinned in `agent-clis/package.json` and its lockfile.

## Determining the upstream version

- **Orca**: `gh release view -R stablyai/orca --json tagName -q .tagName`. Mobile releases are tagged separately and marked pre-release.
- **Hashes**: `gh release download v<version> -R stablyai/orca -p orca-server-sha256sums.txt -O -`
- **GitHub CLI**: `gh release view -R cli/cli --json tagName -q .tagName`, with hashes from `gh release download v<version> -R cli/cli -p 'gh_*_checksums.txt' -O -`
- **Claude Code**: `npm view @anthropic-ai/claude-code version`
- **Codex**: `npm view @openai/codex version`
- **Base image**: `docker pull node:24-bookworm-slim && docker inspect --format '{{index .RepoDigests 0}}' node:24-bookworm-slim`

## Applying the bump

- **Orca**: set `ORCA_VERSION` without the leading `v`, `ORCA_SHA256_AMD64` (the `x64` line) and `ORCA_SHA256_ARM64` together.
- **GitHub CLI**: set `GH_VERSION` without the leading `v`, `GH_SHA256_AMD64` and `GH_SHA256_ARM64` together.
- **Agent CLIs**: `npm --prefix agent-clis install --package-lock-only --save-exact @anthropic-ai/claude-code@<version> @openai/codex@<version>`, then commit both files in `agent-clis/`. The lockfile must keep the `linux-x64` and `linux-arm64` entries.
- **Base image**: replace the digest on the `FROM` line.
