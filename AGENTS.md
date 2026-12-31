# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS. Packaging guide: <https://docs.start9.com/packaging>.

## This repo

- **Don't pass `--supervise` to `orca-ide serve`.** It turns on Orca's self-update, which would replace the pinned version.
- **Actions reach the running server through its home volume** (`orcaCli` in `startos/utils.ts`); they only work while it is running.
- **Default branch is `main`, not `master`.** The CI workflows name `main`.
