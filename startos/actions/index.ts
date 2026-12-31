import { sdk } from '../sdk'
import { createPairingLink } from './createPairingLink'
import { listPairedDevices } from './listDevices'
import { revokeDevice } from './revokeDevice'

export const actions = sdk.Actions.of()
  .addAction(createPairingLink)
  .addAction(listPairedDevices)
  .addAction(revokeDevice)
