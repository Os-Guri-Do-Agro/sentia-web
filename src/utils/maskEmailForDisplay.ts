export function maskEmailForDisplay(email: string): string {
  const trimmed = email.trim()
  const at = trimmed.indexOf('@')
  if (at < 1) return trimmed || '***'

  const rawLocal = trimmed.slice(0, at)
  const rawDomainFull = trimmed.slice(at + 1)
  const lastDot = rawDomainFull.lastIndexOf('.')
  const rawDomainName = lastDot > 0 ? rawDomainFull.slice(0, lastDot) : rawDomainFull
  const rawTld = lastDot > 0 ? rawDomainFull.slice(lastDot) : ''

  const stars = (n: number) => '*'.repeat(Math.max(1, n))

  const maskSegment = (segment: string, maxStars: number) => {
    if (segment.length <= 2) {
      return `${segment.slice(0, 1)}${stars(1)}`
    }
    const inner = Math.min(maxStars, Math.max(1, segment.length - 2))
    return `${segment.slice(0, 1)}${stars(inner)}${segment.slice(-1)}`
  }

  const displayLocal = maskSegment(rawLocal, 3)
  const displayDomain = maskSegment(rawDomainName, 2)

  return `${displayLocal}@${displayDomain}${rawTld}`
}
