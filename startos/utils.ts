import { T } from '@start9labs/start-sdk'
import { sdk } from './sdk'

export const serverPort = 6768
export const home = '/home/orca'

export const mounts = () =>
  sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.main,
    subpath: null,
    mountpoint: home,
    readonly: false,
  })

/**
 * Runs the Orca CLI against the running server. The CLI finds it through the
 * socket and metadata in the service user's home, so a temporary subcontainer
 * with that volume is enough.
 */
export async function orcaCli<R>(effects: T.Effects, args: string[]) {
  const { stdout, stderr, exitCode, exitSignal, timedOutAfter } =
    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'orca' },
      mounts(),
      'orca-cli',
      (sub) => sub.exec(['orca-ide', ...args, '--json'], { user: 'orca' }),
    )
  let reply: CliReply<R>
  try {
    reply = JSON.parse(String(stdout))
  } catch {
    const output = String(stderr).trim() || String(stdout).trim()
    // A timeout is reported first so a stray warning cannot hide it.
    const reason =
      timedOutAfter !== null
        ? `The Orca CLI timed out after ${timedOutAfter / 1000} seconds`
        : output
          ? ''
          : `The Orca CLI returned no output (${exitSignal ? `signal ${exitSignal}` : `exit code ${exitCode}`})`
    throw new Error([reason, output].filter(Boolean).join(': '))
  }
  if (!reply.ok) throw new Error(reply.error.message)
  return reply.result
}

type CliReply<R> =
  | { ok: true; result: R }
  | { ok: false; error: { message: string } }

export type PairingDevice = {
  deviceId: string
  name: string
  scope: 'runtime' | 'mobile'
  pairedAt: number
  lastSeenAt: number | null
}

export const listDevices = async (effects: T.Effects) =>
  (await orcaCli<{ devices: PairingDevice[] }>(effects, ['pair', 'devices']))
    .devices

/** Desktop pairings are all named by date, so the ID is what tells them apart. */
export const deviceLabel = (d: PairingDevice) =>
  `${d.name} (${d.deviceId.slice(0, 8)})`

export const formatTime = (ms: number) =>
  `${new Date(ms).toISOString().slice(0, 16).replace('T', ' ')} UTC`
