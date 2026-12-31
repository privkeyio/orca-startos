import { i18n } from './i18n'
import { sdk } from './sdk'
import { serverPort } from './utils'

export const serverHostId = 'server-multi'
export const serverInterfaceId = 'server'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const multi = sdk.MultiHost.of(effects, serverHostId)
  // `ws` serves both ws:// and, through the StartOS proxy, wss://.
  const origin = await multi.bindPort(serverPort, {
    protocol: 'ws',
    preferredExternalPort: serverPort,
  })
  const server = sdk.createInterface(effects, {
    name: i18n('Orca Server'),
    id: serverInterfaceId,
    description: i18n('The address Orca desktop and mobile apps connect to'),
    type: 'api',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })

  return [await origin.export([server])]
})
