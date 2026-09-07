import type { PerguntaPersonalizada } from '@/stores/questionarioPersonalizadoStore'
import PerguntaRadioPersonalizado from './tipoPerguntasPersonalizado/perguntaRadioPersonalizado'
import PerguntaCheckboxPersonalizado from './tipoPerguntasPersonalizado/perguntaCheckboxPersonalizado'
import PerguntaEscalaNumericaPersonalizado from './tipoPerguntasPersonalizado/perguntaEscalaNumericaPersonalizado'
import PerguntaEscalaReacaoPersonalizado from './tipoPerguntasPersonalizado/perguntaEscalaReacaoPersonalizado'
import PerguntaTextoLivrePersonalizado from './tipoPerguntasPersonalizado/perguntaTextoLivrePersonalizado'

export type PerguntaFieldPersonalizadoProps = {
  pergunta: PerguntaPersonalizada
  /** Prévia / resposta futura. */
  value?: string
  onChange?: (value: string) => void
  readOnly?: boolean
}

/**
 * Roteia `pergunta.tipo` → componentes de `tipoPerguntasPersonalizado`.
 * Usar na prévia e, depois, no fluxo de resposta do questionário personalizado
 * (não misturar com `PerguntaField` dos tipos NR1/COPSOQ).
 */
export default function PerguntaFieldPersonalizado({
  pergunta,
  value = '',
  onChange,
  readOnly = true,
}: PerguntaFieldPersonalizadoProps) {
  switch (pergunta.tipo) {
    case 'radio':
      return <PerguntaRadioPersonalizado alternativas={pergunta.alternativas} />
    case 'checkbox':
      return <PerguntaCheckboxPersonalizado alternativas={pergunta.alternativas} />
    case 'escala-numerica':
      return <PerguntaEscalaNumericaPersonalizado />
    case 'escala-reacao':
      return <PerguntaEscalaReacaoPersonalizado />
    case 'texto-livre':
      return (
        <PerguntaTextoLivrePersonalizado
          value={value}
          onChange={onChange}
          readOnly={readOnly}
        />
      )
    default: {
      const _exhaustive: never = pergunta.tipo
      return _exhaustive
    }
  }
}
