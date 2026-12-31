import { i18n } from '../i18n'
import { serverHostId, serverInterfaceId } from '../interfaces'
import { sdk } from '../sdk'
import { orcaCli } from '../utils'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  device: Value.select({
    name: i18n('Device'),
    description: i18n('What will open the link'),
    default: 'desktop',
    values: {
      desktop: i18n('Orca desktop app'),
      mobile: i18n('Orca mobile app'),
    },
  }),
  address: Value.dynamicSelect(async ({ effects }) => {
    const urls = await sdk.host
      .getOwn(effects, serverHostId, (host) =>
        Object.values(host?.bindings ?? {})
          .flatMap((b) => Object.values(b.interfaces))
          .filter((i) => i.id === serverInterfaceId)
          .flatMap((i) => i.addressInfo.nonLocal.format()),
      )
      .once()
    // Plain ws:// first: Orca encrypts paired traffic itself, and it works
    // without the client trusting this server's certificate.
    const sorted = [...urls].sort(
      (a, b) => Number(a.startsWith('wss:')) - Number(b.startsWith('wss:')),
    )
    return {
      name: i18n('Address'),
      description: i18n('The address the device will use to reach this server'),
      default: sorted[0] ?? '',
      values: Object.fromEntries(sorted.map((url) => [url, url])),
    }
  }),
})

export const createPairingLink = sdk.Action.withInput(
  'create-pairing-link',
  async () => ({
    name: i18n('Create Pairing Link'),
    description: i18n(
      'Create a link that lets a device connect to this server. Replaces any unused link of the same type',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => null,
  async ({ effects, input }) => {
    const mobile = input.device === 'mobile'
    const offer = await orcaCli<
      | { available: true; pairingUrl: string }
      | { available: false; guidance: string }
    >(effects, [
      'pair',
      '--address',
      input.address,
      '--rotate',
      ...(mobile ? ['--mobile'] : []),
    ])
    if (!offer.available) throw new Error(offer.guidance)
    return {
      version: '1' as const,
      title: i18n('Pairing Link'),
      message: i18n(
        'Anyone with this link can control this server. Paste it into Orca under Settings, Remote hosts, Add server, or scan it with the Orca mobile app.',
      ),
      result: {
        type: 'single' as const,
        value: offer.pairingUrl,
        masked: true,
        copyable: true,
        qr: mobile,
        launchable: false,
      },
    }
  },
)
