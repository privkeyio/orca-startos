import { sdk } from './sdk'

// The one volume is the service user's home: pairings, agent logins and repos.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('main').setOptions({
    exclude: ['/.cache/', '/.npm/'],
  }),
)
