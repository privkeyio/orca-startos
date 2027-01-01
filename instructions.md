# Orca

## Documentation

- [Remote Orca Servers](https://github.com/stablyai/orca/blob/main/docs/site/content/docs/remote-servers.mdx) — pairing, accounts and using a headless server.

## What you get on StartOS

An **Orca Server** interface that the Orca desktop and mobile apps connect to. There is no web page to open. Your repositories, terminals and agent sessions live on this server, and Claude Code, Codex, git, the GitHub CLI (`gh`) and Python 3 are already installed.

## Getting set up

1. Run **Create Pairing Link**. Choose the device and an address it can reach.
2. In Orca on your computer, open **Settings → Remote hosts → Add server** and paste the link. On a phone, scan the code in Orca Mobile.
   A `.local` or IP address uses a certificate from your StartOS Root CA, and the desktop app reports **Host unavailable** without it. Download the Root CA from StartOS and start Orca with it (Linux shown):

   ```
   NODE_EXTRA_CA_CERTS=/path/to/root-ca.crt stably-orca
   ```

   Quit Orca completely first. A public domain with a publicly trusted certificate does not need this.

3. A terminal belongs to a project, so add one first: choose **Add project**, pick this server, then **Clone from URL**, or create a new project of the **Folder** type.
4. Open a terminal in that project and set your git name and email. Without them, Orca cannot create a new git project.

   ```
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```

5. Sign in the agents you use:

   ```
   orca account add --agent claude
   ```

   ```
   orca account add --agent codex
   ```

6. Make the new account the active one. Take its ID from the list:

   ```
   orca account list
   orca account select --agent claude --account <id>
   ```

7. To let agents work with GitHub pull requests and issues, sign in the GitHub CLI. Anyone with a paired device can use this sign-in.

   ```
   gh auth login
   ```

## Using Orca

### Actions

- **Create Pairing Link** — gives one device access. Anyone who has the link can control the server, so treat it like a password. An unused link does not expire: it works until a device uses it, you create another link of the same type (desktop or mobile), or you revoke it. Use each link before creating the next one of that type. An older Orca app can leave its link working after pairing, until you revoke that device.
- **List Paired Devices** — shows paired devices and unused desktop links (an unused mobile link is not listed; create another mobile link to cancel it), each entry's ID, and when it paired and last connected. **Revoke Device** shows the same ID and pairing time.
- **Revoke Device** — disconnects a device and removes its access.

### If a link or device was compromised

A paired device has a shell on this server as the `orca` user, and revoking it does not undo what it did. It could have read your repositories and sign-ins, or left something running.

1. Revoke the device.
2. Run **List Paired Devices** and revoke any entry you do not recognize, including unused links. Then create a new mobile link and do not use it, which cancels any unused mobile link you cannot see.
3. Revoke your Claude, Codex, GitHub CLI and git credentials with each provider.
4. Before signing in again, restart this service, then check the home folder for changes you did not make, such as shell startup files, git settings and hooks, and agent settings. If you cannot be sure, uninstall and install fresh, which deletes everything on this server.

## Limitations

- Keep the Orca Server interface off public addresses. Reach it over your LAN or a VPN.
- Orca does not update itself here; new versions arrive as updates to this service.
- There is no browser pane or dictation, which need the Orca desktop app on the host.
- Backups include your agent sign-ins and pairing keys, and anyone who can read a backup can use them.
- If you restore after uninstalling and used a public domain, add it to the Orca Server interface again. Your paired devices then reconnect without new links.
