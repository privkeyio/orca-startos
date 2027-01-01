<p align="center">
  <img src="icon.png" alt="Orca Logo" width="21%">
</p>

# Orca on StartOS

> Everything not listed in this document should behave the same as upstream
> Orca. If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section
> of `instructions.md` for links.

[Orca](https://github.com/stablyai/orca) runs coding agents, terminals and repositories on a server that the Orca desktop and mobile apps connect to. This package runs that server without a window.

- **Upstream repo:** <https://github.com/stablyai/orca>
- **Wrapper repo:** <https://github.com/privkeyio/orca-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

One image, built from this repository's `Dockerfile`: the pinned upstream headless server release on Debian, with git, the GitHub CLI (`gh`), an SSH client, Node, Python 3, Claude Code and Codex.

| Property      | Value                                                 |
| ------------- | ----------------------------------------------------- |
| Architectures | x86_64, aarch64                                       |
| Subcontainer  | `orca-sub`, running as the non-root user `orca`       |
| Command       | `orca-ide serve`, with the flags in `startos/main.ts` |

Orca does not update itself here. Telemetry and agent self-updates are turned off through the environment.

## Volume and Data Layout

One volume holds everything that persists, as the home directory of the service user.

| Volume | Mount Point  | Holds                                                |
| ------ | ------------ | ---------------------------------------------------- |
| `main` | `/home/orca` | Orca data and pairings, agent sign-ins, repositories |

A startup step gives the mount point to `orca`.

## File Models

None. The package writes no configuration files and keeps no settings of its own.

## Dependencies

None.

## Network Access and Interfaces

One interface serves the Orca apps over a WebSocket. There is no web page.

| Interface   | Id       | Type | Port | Protocol           |
| ----------- | -------- | ---- | ---- | ------------------ |
| Orca Server | `server` | api  | 6768 | WebSocket (ws/wss) |

Clients authenticate with a token from a pairing link, and Orca encrypts paired traffic itself.

## Installation and First-Run Flow

The server starts without offering any pairing link, so nothing can connect until **Create Pairing Link** is run. Agent sign-in and git identity are set up afterwards from an Orca terminal, because sign-in is interactive.

## Actions

All actions need the service running, because they talk to the running server. None of them restarts it.

**Create Pairing Link** (`create-pairing-link`): run it once for each device to be connected.

- Adds a pending pairing and returns its link, masked, with a QR code for phones.
- Running it again cancels any unused link of the same type, desktop or mobile. Paired devices are unaffected.
- A link does not expire on its own.

**List Paired Devices** (`list-devices`): run it to see who has access, or to find the entry to revoke.

- Read only, and safe to repeat.
- Unused desktop links are listed. Unused mobile links are not.
- Desktop pairings are all named by date, so each entry also shows its ID and pairing time.

**Revoke Device** (`revoke-device`): run it when a device or link should no longer have access.

- Removes that pairing. The device needs a new link to return.
- It does not undo anything the device did while paired.

## Tasks

None. The service is never held on a prompt.

## Health Checks

One check reports whether the server is accepting connections.

| Check                | Probes              | If it fails                                                                             |
| -------------------- | ------------------- | --------------------------------------------------------------------------------------- |
| `primary` ("Server") | Port 6768 listening | Within the first minute it is still starting. After that, read the service logs for why |

## Backups and Restore

The `main` volume is copied as it is, without the `.cache` and `.npm` directories at the top of the home directory. Directories with those names inside repositories are kept.

The backup contains agent sign-ins and pairing keys. After restoring over an uninstall, a public domain has to be added to the interface again.

## Limitations and Differences

1. No web client, browser panes or dictation: the server release does not include them.
2. No systemd in the container, so Orca's per-terminal memory limits do not apply.
3. Orca is told to refuse public addresses, but connections through the StartOS proxy are not recognized as public. Once a public address is enabled on this interface, only the pairing token protects the server.
4. Orca allows 64 unauthenticated connections per source address. Clients arriving through the StartOS proxy probably share one source address, and so that cap, unless a paired client from that address is connected.
5. A paired desktop has a shell as `orca`, with access to every sign-in and repository on the server. See `instructions.md` for what to do if one is compromised.
6. On `.local` and IP addresses the certificate comes from the StartOS Root CA, which the desktop app has needed to be given explicitly.

---

## Quick Reference for AI Consumers

```yaml
package_id: orca
image: orca
architectures: [x86_64, aarch64]
subcontainers: [orca-sub]
volumes:
  main: /home/orca
file_models: []
startos_managed_env_vars:
  - HOME
  - DO_NOT_TRACK
  - DISABLE_AUTOUPDATER
dependencies: none
interfaces:
  server: { type: api, port: 6768 }
actions:
  - create-pairing-link
  - list-devices
  - revoke-device
tasks: []
health_checks:
  - primary
```
