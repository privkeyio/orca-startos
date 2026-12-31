import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { deviceLabel, formatTime, listDevices } from '../utils'

export const listPairedDevices = sdk.Action.withoutInput(
  'list-devices',
  async () => ({
    name: i18n('List Paired Devices'),
    description: i18n('Show paired devices and unused desktop links'),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const devices = await listDevices(effects)
    return {
      version: '1' as const,
      title: i18n('Paired Devices'),
      message: devices.length ? null : i18n('No paired devices or links'),
      result: devices.length
        ? {
            type: 'group' as const,
            value: devices.map((d) => ({
              type: 'single' as const,
              name: deviceLabel(d),
              description: `${d.scope === 'mobile' ? i18n('Mobile') : i18n('Desktop')}. ${i18n(
                'Paired ${time}. The time above is the last connection.',
                { time: formatTime(d.pairedAt) },
              )}`,
              value: d.lastSeenAt
                ? formatTime(d.lastSeenAt)
                : i18n('Never connected'),
              masked: false,
              copyable: false,
              qr: false,
              launchable: false,
            })),
          }
        : null,
    }
  },
)
