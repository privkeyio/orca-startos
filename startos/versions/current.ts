import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.4.329:0',
  releaseNotes: {
    en_US: 'Initial release of the Orca server for StartOS.',
    es_ES: 'Primera versión del servidor Orca para StartOS.',
    de_DE: 'Erste Veröffentlichung des Orca-Servers für StartOS.',
    pl_PL: 'Pierwsze wydanie serwera Orca dla StartOS.',
    fr_FR: 'Première version du serveur Orca pour StartOS.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
