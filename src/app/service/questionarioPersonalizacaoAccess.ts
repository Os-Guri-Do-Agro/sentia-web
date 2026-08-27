import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'

/** UserId liberado para a prévia/editor legado de personalização do questionário. */
export function questionarioPersonalizacaoUserIdFromEnv(): string | null {
  const raw = process.env.USER_ID
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  return trimmed || null
}

export function canAccessQuestionarioPersonalizacao(
  token: string | undefined | null,
): boolean {
  const allowedUserId = questionarioPersonalizacaoUserIdFromEnv()
  if (!allowedUserId) return false
  const { userId } = getUserClaimsFromToken(token)
  return Boolean(userId && userId === allowedUserId)
}

export function questionarioPreviewPersonalizarPath(urlPersonalizada: string): string {
  const slug = encodeURIComponent(urlPersonalizada.trim())
  return `/questionario/preview/${slug}/personalizar`
}
