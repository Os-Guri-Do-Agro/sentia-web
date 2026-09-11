import type { PerguntaPersonalizada } from '@/stores/questionarioPersonalizadoStore'
import {
  opcoesFromLabels,
  type AlternativaPersonalizadoOpcao,
} from './tipoPerguntasPersonalizado/alternativaPersonalizado'
import PerguntaRadioPersonalizado from './tipoPerguntasPersonalizado/perguntaRadioPersonalizado'
import PerguntaCheckboxPersonalizado from './tipoPerguntasPersonalizado/perguntaCheckboxPersonalizado'
import PerguntaEscalaNumericaPersonalizado from './tipoPerguntasPersonalizado/perguntaEscalaNumericaPersonalizado'
import PerguntaEscalaReacaoPersonalizado from './tipoPerguntasPersonalizado/perguntaEscalaReacaoPersonalizado'
import PerguntaTextoLivrePersonalizado from './tipoPerguntasPersonalizado/perguntaTextoLivrePersonalizado'
import type { TipoPerguntaPersonalizadoId } from '@/stores/questionarioPersonalizadoTipos'

export type PerguntaFieldPersonalizadoProps = {
  /** Prévia do editor (labels sem id de API). */
  pergunta?: PerguntaPersonalizada
  /** Resposta: tipo + opções com id da API. */
  tipo?: TipoPerguntaPersonalizadoId
  opcoes?: AlternativaPersonalizadoOpcao[]
  perguntaId?: string
  value?: string
  values?: string[]
  onChange?: (value: string) => void
  onChangeValues?: (values: string[]) => void
  readOnly?: boolean
  className?: string
  placeholder?: string
}

/**
 * Roteia tipo → componentes de `tipoPerguntasPersonalizado`.
 * Prévia (criar) ou resposta interativa (por-url PERSONALIZADO).
 */
export default function PerguntaFieldPersonalizado({
  pergunta,
  tipo: tipoProp,
  opcoes: opcoesProp,
  perguntaId,
  value = '',
  values = [],
  onChange,
  onChangeValues,
  readOnly = true,
  className,
  placeholder,
}: PerguntaFieldPersonalizadoProps) {
  const tipo = tipoProp ?? pergunta?.tipo
  if (!tipo) return null

  const opcoes =
    opcoesProp ??
    (pergunta ? opcoesFromLabels(pergunta.alternativas) : [])

  const name = perguntaId ?? pergunta?.id ?? 'pers'

  switch (tipo) {
    case 'radio':
      return (
        <PerguntaRadioPersonalizado
          name={`radio-${name}`}
          alternativas={opcoes}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          className={className}
        />
      )
    case 'checkbox':
      return (
        <PerguntaCheckboxPersonalizado
          name={`check-${name}`}
          alternativas={opcoes}
          value={values}
          onChange={onChangeValues}
          readOnly={readOnly}
          className={className}
        />
      )
    case 'escala-numerica':
      return (
        <PerguntaEscalaNumericaPersonalizado
          alternativas={opcoes.length > 0 ? opcoes : undefined}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          className={className}
        />
      )
    case 'escala-reacao':
      return (
        <PerguntaEscalaReacaoPersonalizado
          alternativas={opcoes.length > 0 ? opcoes : undefined}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          className={className}
        />
      )
    case 'texto-livre':
      return (
        <PerguntaTextoLivrePersonalizado
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          className={className}
          placeholder={placeholder}
        />
      )
    default: {
      const _exhaustive: never = tipo
      return _exhaustive
    }
  }
}
