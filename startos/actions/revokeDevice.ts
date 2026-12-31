import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { deviceLabel, formatTime, listDevices, orcaCli } from '../utils'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  device: Value.dynamicSelect(async ({ effects }) => {
    const devices = await listDevices(effects)
    const values = Object.fromEntries(
      devices.map((d) => [
        d.deviceId,
        `${deviceLabel(d)}, ${i18n('Paired ${time}', { time: formatTime(d.pairedAt) })}`,
      ]),
    )
    return {
      name: i18n('Device'),
      default: devices[0]?.deviceId ?? '',
      values,
      disabled: devices.length ? false : i18n('No paired devices or links'),
    }
  }),
})

export const revokeDevice = sdk.Action.withInput(
  'revoke-device',
  async () => ({
    name: i18n('Revoke Device'),
    description: i18n('Disconnect a device and remove its access'),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => null,
  async ({ effects, input }) => {
    await orcaCli(effects, ['pair', 'revoke', input.device])
    return {
      version: '1' as const,
      title: i18n('Access revoked'),
      message: null,
      result: null,
    }
  },
)
