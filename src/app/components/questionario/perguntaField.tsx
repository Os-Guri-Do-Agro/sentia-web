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

export function isPerguntaAnswered(
  pergunta: Pergunta,
  alternativas: Alternativa[],
  raw: string | undefined,
): boolean {
  const v = raw ?? ''
  if (pergunta.tipo === 'textarea') {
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

  switch (pergunta.tipo) {
    case 'textarea':
    case 'sugestao':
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
    case 'departamento':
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
      const _exhaustive: never = pergunta.tipo as never
      return _exhaustive
    }
  }
}
