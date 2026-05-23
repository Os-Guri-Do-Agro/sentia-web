function parseQuestionarioDataCalendario(value: string): Date | null {
  const s = value.trim()
  if (!s) return null

  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  if (m) {
    const y = Number(m[1])
    const month = Number(m[2])
    const day = Number(m[3])
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const afterYmd = s.slice(m[0].length)
      const isSoDiaOuMeiaNoite =
        afterYmd === '' ||
        /^T00:00:00(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/i.test(afterYmd)

      if (isSoDiaOuMeiaNoite) {
        const d = new Date(y, month - 1, day)
        return Number.isNaN(d.getTime()) ? null : d
      }
    }
  }

  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

/** Data de hoje (fuso local) à meia-noite, no formato enviado à API de questionário. */
export function dataEmissaoRelatorioHoje(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}T00:00:00`
}

export function formatQuestionarioDataListaPtBR(value: string | null | undefined): string {
  if (value == null || !String(value).trim()) return '—'
  const d = parseQuestionarioDataCalendario(String(value))
  if (!d) return '—'
  return d
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase()
}

export function formatQuestionarioDataDiaMesAnoPtBR(value: string | null | undefined): string {
  if (value == null || !String(value).trim()) return ''
  const d = parseQuestionarioDataCalendario(String(value))
  if (!d) return ''
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatQuestionarioDataCurtaPtBR(value: string | null | undefined): string {
  if (value == null || !String(value).trim()) return ''
  const d = parseQuestionarioDataCalendario(String(value))
  if (!d) return ''
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })
}
