export const DEFAULT_LANG = 'en_US'

const dict = {
  'Starting Orca': 0,
  Server: 1,
  'The Orca server is ready': 2,
  'The Orca server is not responding': 3,
  'Orca Server': 4,
  'The address Orca desktop and mobile apps connect to': 5,
  Device: 6,
  'What will open the link': 7,
  'Orca desktop app': 8,
  'Orca mobile app': 9,
  Address: 10,
  'The address the device will use to reach this server': 11,
  'Create Pairing Link': 12,
  'Create a link that lets a device connect to this server. Replaces any unused link of the same type': 13,
  'Pairing Link': 14,
  'Anyone with this link can control this server. Paste it into Orca under Settings, Remote hosts, Add server, or scan it with the Orca mobile app.': 15,
  'List Paired Devices': 16,
  'Show paired devices and unused desktop links': 17,
  'Paired Devices': 18,
  'No paired devices or links': 19,
  'Never connected': 20,
  'Revoke Device': 21,
  'Disconnect a device and remove its access': 22,
  'Access revoked': 23,
  'Paired ${time}': 24,
  'Paired ${time}. The time above is the last connection.': 25,
  Mobile: 26,
  Desktop: 27,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
