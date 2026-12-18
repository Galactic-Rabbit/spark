import { Chrome, Desktop, Device, Smartphone } from '@shared/ui/icons'
import type { Session } from '../api/getSessions'

export const getSessionDisplayInfo = (session: Session, isCurrent: boolean) => {
  const browser = session.browserName?.trim()
  const device = session.deviceName?.trim()
  const os = session.osName?.trim()
  const name = (isCurrent ? browser || device : device || browser) || os || 'Unknown device'

  if (isCurrent && /^(chrome|google chrome)$/i.test(browser)) return { name, Icon: Chrome }

  const type = session.deviceType?.trim()
  const description = [device, os].join(' ')
  if (/mobile|tablet|phone/i.test(type) || /iphone|ipad|android|\bios\b/i.test(description)) {
    return { name, Icon: Smartphone }
  }
  if (/desktop|laptop/i.test(type) || /windows|mac|linux|chrome os/i.test(description)) {
    return { name, Icon: Desktop }
  }
  return { name, Icon: Device }
}
