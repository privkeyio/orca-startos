import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.4.329:1',
  releaseNotes: {
    en_US: 'Adds the GitHub CLI (gh) and Python 3 for agents and terminals.',
    es_ES: 'Añade GitHub CLI (gh) y Python 3 para agentes y terminales.',
    de_DE:
      'Ergänzt die GitHub CLI (gh) und Python 3 für Agenten und Terminals.',
    pl_PL: 'Dodaje GitHub CLI (gh) i Pythona 3 dla agentów i terminali.',
    fr_FR:
      'Ajoute GitHub CLI (gh) et Python 3 pour les agents et les terminaux.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
