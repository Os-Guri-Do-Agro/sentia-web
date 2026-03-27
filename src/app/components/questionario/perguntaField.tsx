import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'
import PerguntaRadio from './tipoPerguntas/perguntaRadio'
import PerguntaSentimentoHoje from './tipoPerguntas/perguntaSentimentoHoje'
import PerguntaTextarea from './tipoPerguntas/perguntaTextarea'

export type PerguntaFieldProps = {
  pergunta: Pergunta
  alternativas: Alternativa[]
  value: string
  onChange: (value: string) => void
  singleQuestionInSection?: boolean
}

export function resolvePerguntaKind(
  tipo: string | null,
  alternativasCount: number,
): 'radio' | 'textarea' | 'sentimentoHoje' {
  const raw = (tipo ?? '').trim().toLowerCase().replace(/[\s_-]/g, '')
  if (raw === 'textarea' || raw === 'text') return 'textarea'
  if (raw === 'sentimentohoje') return 'sentimentoHoje'
  if (raw === 'radio') return 'radio'
  if (alternativasCount > 0) return 'radio'
  return 'textarea'
}

export function isPerguntaAnswered(
  pergunta: Pergunta,
  alternativas: Alternativa[],
  raw: string | undefined,
): boolean {
  const v = raw ?? ''
  const kind = resolvePerguntaKind(pergunta.tipo, alternativas.length)
  if (kind === 'textarea') {
    return v.trim().length > 0
  }
  return v.length > 0
}

export default function PerguntaField({
  pergunta,
  alternativas,
  value,
  onChange,
  singleQuestionInSection = false,
}: PerguntaFieldProps) {
  const kind = resolvePerguntaKind(pergunta.tipo, alternativas.length)

  switch (kind) {
    case 'textarea':
      return (
        <PerguntaTextarea
          pergunta={pergunta}
          value={value}
          onChange={onChange}
          centered={singleQuestionInSection}
        />
      )
    case 'sentimentoHoje':
      return (
        <PerguntaSentimentoHoje
          pergunta={pergunta}
          alternativas={alternativas}
          value={value}
          onChange={onChange}
          centered={singleQuestionInSection}
        />
      )
    case 'radio':
      return (
        <PerguntaRadio
          pergunta={pergunta}
          alternativas={alternativas}
          value={value}
          onChange={onChange}
          centered={singleQuestionInSection}
        />
      )
    default: {
      const _exhaustive: never = kind
      return _exhaustive
    }
  }
}
