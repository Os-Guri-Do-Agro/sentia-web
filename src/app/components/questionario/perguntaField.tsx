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
  /** Somente visualização (mesmo visual do respondente, sem interação). */
  readOnly?: boolean
}

export function isPerguntaAnswered(
  pergunta: Pergunta,
  _alternativas: Alternativa[],
  raw: string | undefined,
): boolean {
  if (pergunta.obrigatorio === false) {
    return true
  }

  const v = raw ?? ''
  const tipo = (pergunta.tipo ?? '').trim().toLowerCase().replace(/_/g, '-')
  if (
    tipo === 'textarea' ||
    tipo === 'text' ||
    tipo === 'texto' ||
    tipo === 'texto-livre' ||
    tipo === 'sugestao'
  ) {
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
  readOnly = false,
}: PerguntaFieldProps) {

  switch (pergunta.tipo) {
    case 'textarea':
    case 'text':
    case 'sugestao':
      return (
        <PerguntaTextarea
          pergunta={pergunta}
          value={value}
          onChange={onChange}
          centered={singleQuestionInSection}
          readOnly={readOnly}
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
          readOnly={readOnly}
        />
      )
    case 'radio':
    case 'departamento':
    case 'genero':
    case 'orientacaoSexual':
    case 'raca':
    case 'deficiencia':
    case 'faixaEtaria':
    case 'escolaridade':
    case 'deslocamento':
    case 'dependentes':
    case 'faixaSalarial':
    case 'tipoContrato':
      return (
        <PerguntaRadio
          pergunta={pergunta}
          alternativas={alternativas}
          value={value}
          onChange={onChange}
          centered={singleQuestionInSection}
          readOnly={readOnly}
        />
      )
    default: {
      const _exhaustive: never = pergunta.tipo as never
      return _exhaustive
    }
  }
}
