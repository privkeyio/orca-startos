import { i18n } from './i18n'
import { sdk } from './sdk'
import { home, mounts, serverPort } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Orca'))

  const orcaSub = sdk.SubContainer.of(
    effects,
    { imageId: 'orca' },
    mounts(),
    'orca-sub',
  )

  return (
    sdk.Daemons.of(effects)
      // A fresh volume is root-owned, and the server refuses a data root it
      // does not own.
      .addOneshot('chown', {
        subcontainer: orcaSub,
        exec: { command: ['chown', 'orca:orca', home], user: 'root' },
        requires: [],
      })
      .addDaemon('primary', {
        subcontainer: orcaSub,
        exec: {
          // No --supervise: that is what turns on Orca's self-update, and the
          // version here is the one pinned in the image. StartOS restarts it.
          command: [
            'orca-ide',
            'serve',
            '--no-pairing',
            '--bind',
            '0.0.0.0',
            '--port',
            String(serverPort),
            '--refuse-public',
          ],
        },
        ready: {
          display: i18n('Server'),
          gracePeriod: 60000,
          fn: () =>
            sdk.healthCheck.checkPortListening(effects, serverPort, {
              successMessage: i18n('The Orca server is ready'),
              errorMessage: i18n('The Orca server is not responding'),
            }),
        },
        requires: ['chown'],
      })
  )
})
