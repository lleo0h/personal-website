import 'server-only'
import { readViewCount, incrementViewCount } from './db'

const TTL = 600_000
const cooldown = new Map<string, number>()

setInterval(() => {
  const now = Date.now()
  for (const [ip, timestamp] of cooldown) {
    if (now >= timestamp + TTL) cooldown.delete(ip)
  }
}, 60_000)

export async function trackView(headers: Headers) {
  const ip = headers.get('cf-connecting-ip')?.trim()
  if (!ip) return readViewCount()
  const now = Date.now()
  const timestamp = cooldown.get(ip)
  if (timestamp && now < timestamp + TTL) return readViewCount()
  cooldown.set(ip, now)
  return incrementViewCount()
}
