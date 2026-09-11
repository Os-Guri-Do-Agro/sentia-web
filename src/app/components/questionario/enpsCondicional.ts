import type { Pergunta } from '@/types/models/pergunta'
import type { Secao } from '@/types/models/secao'

export type EnpsFaixa = '0-6' | '7-8' | '9-10'

/** Faixa eNPS a partir da nota 0–10. */
export function enpsFaixaFromScore(score: number): EnpsFaixa | null {
  if (!Number.isFinite(score)) return null
  if (score >= 0 && score <= 6) return '0-6'
  if (score === 7 || score === 8) return '7-8'
  if (score === 9 || score === 10) return '9-10'
  return null
}

/**
 * Detecta faixa pela descrição/nome da seção do modelo
 * (ex.: "Condicional — resposta 0 a 6").
 */
export function enpsFaixaFromSecao(
  secao: Pick<Secao, 'descricao' | 'nome'> | null | undefined,
): EnpsFaixa | null {
  const t = `${secao?.descricao ?? ''} ${secao?.nome ?? ''}`.toLowerCase()
  if (/0\s*a\s*6|0\s*[-–—]\s*6/.test(t)) return '0-6'
  if (/7\s*e\s*8|7\s*[-–—]\s*8/.test(t)) return '7-8'
  if (/9\s*e\s*10|9\s*[-–—]\s*10/.test(t)) return '9-10'
  return null
}

export function isEnpsSecaoCondicional(
  secao: Pick<Secao, 'descricao' | 'nome'> | null | undefined,
): boolean {
  return enpsFaixaFromSecao(secao) != null
}

/** Índice da seção principal (primeira que não é condicional). */
export function enpsMainSectionIndex(sections: Secao[]): number {
  const idx = sections.findIndex((s) => !isEnpsSecaoCondicional(s))
  return idx >= 0 ? idx : 0
}

/** Índice da seção condicional da faixa, ou -1. */
export function enpsConditionalSectionIndex(
  sections: Secao[],
  faixa: EnpsFaixa,
): number {
  return sections.findIndex((s) => enpsFaixaFromSecao(s) === faixa)
}

/** Nota da escala a partir das respostas da seção atual (alternativaId → número). */
export function enpsScoreFromPerguntas(
  perguntas: Pergunta[],
  answers: Record<string, string>,
): number | null {
  for (const p of perguntas) {
    const raw = answers[p.id]
    if (!raw?.trim()) continue
    const alt = (p.alternativas ?? []).find((a) => a.id === raw)
    if (alt) {
      const n = Number(String(alt.descricao).trim())
      if (Number.isFinite(n)) return n
    }
    const asNum = Number(raw.trim())
    if (Number.isFinite(asNum)) return asNum
  }
  return null
}

/** Ids de perguntas das seções condicionais que NÃO batem com a faixa. */
export function enpsPerguntaIdsForaDaFaixa(
  sections: Secao[],
  faixa: EnpsFaixa | null,
  perguntaIdsBySecaoId?: Record<string, string[]>,
): string[] {
  const ids: string[] = []
  for (const secao of sections) {
    const f = enpsFaixaFromSecao(secao)
    if (!f) continue
    if (faixa && f === faixa) continue
    const fromMap = perguntaIdsBySecaoId?.[secao.id]
    if (fromMap?.length) {
      ids.push(...fromMap)
      continue
    }
    for (const p of secao.perguntas ?? []) ids.push(p.id)
  }
  return ids
}
