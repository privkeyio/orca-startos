import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'orca',
  title: 'Orca',
  license: 'MIT',
  packageRepo: 'https://github.com/privkeyio/orca-startos',
  upstreamRepo: 'https://github.com/stablyai/orca',
  marketingUrl: 'https://orca.dev',
  donationUrl: null,
  description: {
    short,
    long,
  },
  volumes: ['main'],
  images: {
    orca: {
      source: {
        dockerBuild: {
          workdir: '.',
          dockerfile: './Dockerfile',
        },
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
