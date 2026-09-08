import { colors } from '@/app/colors'
import { ESCALA_REACAO_LABELS } from './escalaReacaoPersonalizado'
import type { AlternativaPersonalizadoOpcao } from './alternativaPersonalizado'

export type PerguntaEscalaReacaoPersonalizadoProps = {
  className?: string
  alternativas?: AlternativaPersonalizadoOpcao[]
  value?: string
  onChange?: (alternativaId: string) => void
  readOnly?: boolean
}

const STROKE_FADED = 1.6
const STROKE_SELECTED = 2.35
const COLOR_FADED = '#C5C9D1'

/**
 * Ícones na mesma ordem de `ESCALA_REACAO_LABELS` (esquerda → direita).
 * Usam `currentColor`; o stroke engrossa quando selecionado.
 */
function IconeReacao({ index, selected }: { index: number; selected?: boolean }) {
  const sw = selected ? STROKE_SELECTED : STROKE_FADED
  const common = {
    width: 42,
    height: 42,
    viewBox: '0 0 42 42',
    fill: 'none' as const,
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true as const,
  }

  switch (index) {
    case 0:
      return (
        <svg {...common}>
          <path d="M14.7607 27.7842C14.7607 27.7842 17.0408 25.5059 20.8386 25.5059C24.6382 25.5059 26.9165 27.7842 26.9165 27.7842" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31.89 9.78755C37.9935 15.891 37.9935 25.7866 31.89 31.89C25.7866 37.9935 15.891 37.9935 9.78755 31.89C3.6841 25.7866 3.6841 15.891 9.78755 9.78755C15.891 3.6841 25.7866 3.6841 31.89 9.78755" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.1558 17.3651C12.8417 16.5228 13.7794 16.0453 14.7606 16.0453C15.7417 16.0453 16.6534 16.5228 17.3654 17.3651" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24.3115 17.3651C24.9975 16.5228 25.9352 16.0453 26.9163 16.0453C27.8975 16.0453 28.8092 16.5228 29.5211 17.3651" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 1:
      return (
        <svg {...common}>
          <path d="M36.4672 20.8388C36.4672 12.2221 29.455 5.20996 20.8383 5.20996C12.2199 5.20996 5.20947 12.2204 5.20947 20.8388" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.20947 20.8389C5.20947 29.4573 12.2199 36.4677 20.8383 36.4677C29.4568 36.4677 36.4672 29.4556 36.4672 20.8389" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26.6175 16.5318C26.3779 16.5318 26.1834 16.7263 26.1851 16.9659C26.1851 17.2056 26.3796 17.4001 26.6193 17.4001C26.8589 17.4001 27.0534 17.2056 27.0534 16.9659C27.0534 16.7263 26.8589 16.5318 26.6175 16.5318" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.6289 26.048H26.0481" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.0018 16.4966C14.7622 16.4966 14.5677 16.6911 14.5694 16.9308C14.5694 17.1704 14.7639 17.3649 15.0035 17.3649C15.2432 17.3649 15.4377 17.1704 15.4377 16.9308C15.4377 16.6911 15.2432 16.4966 15.0018 16.4966" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 2:
      return (
        <svg {...common}>
          <path d="M31.89 9.78755C37.9935 15.891 37.9935 25.7866 31.89 31.89C25.7866 37.9935 15.891 37.9935 9.78755 31.89C3.6841 25.7866 3.6841 15.891 9.78755 9.78755C15.891 3.6841 25.7866 3.6841 31.89 9.78755" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20.8382 29.2292C17.8792 29.2431 14.8715 27.5969 13.8921 24.5684" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M29.5211 16.0453C28.8352 16.8875 27.8975 17.3651 26.9163 17.3651C25.9352 17.3651 25.0235 16.8875 24.3115 16.0453" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.3654 16.0453C16.6794 16.8875 15.7417 17.3651 14.7606 17.3651C13.7794 17.3651 12.8677 16.8875 12.1558 16.0453" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 3:
      return (
        <svg {...common}>
          <path d="M5.20947 20.8388C5.20947 12.2065 12.206 5.20996 20.8383 5.20996C29.4707 5.20996 36.4672 12.2065 36.4672 20.8388" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36.4672 20.8389C36.4672 29.4712 29.4707 36.4677 20.8383 36.4677C12.206 36.4677 5.20947 29.4712 5.20947 20.8389" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.7604 15.6289V17.3654" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26.9161 15.6289V17.3654" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26.9165 25.5059C26.9165 25.5059 24.6364 27.7842 20.8386 27.7842C17.0391 27.7842 14.7607 25.5059 14.7607 25.5059" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <path d="M36.4672 20.8388C36.4672 12.2221 29.455 5.20996 20.8383 5.20996C12.2199 5.20996 5.20947 12.2204 5.20947 20.8388" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.20947 20.8389C5.20947 29.4573 12.2199 36.4677 20.8383 36.4677C29.4568 36.4677 36.4672 29.4556 36.4672 20.8389" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26.6175 16.4966C26.3779 16.4966 26.1834 16.6911 26.1851 16.9308C26.1851 17.1704 26.3796 17.3649 26.6193 17.3649C26.8589 17.3649 27.0534 17.1704 27.0534 16.9308C27.0534 16.6911 26.8589 16.4966 26.6175 16.4966" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.0018 16.4966C14.7622 16.4966 14.5677 16.6911 14.5694 16.9308C14.5694 17.1704 14.7639 17.3649 15.0035 17.3649C15.2432 17.3649 15.4377 17.1704 15.4377 16.9308C15.4377 16.6911 15.2432 16.4966 15.0018 16.4966" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path fillRule="evenodd" clipRule="evenodd" d="M20.8385 29.5211C23.7333 29.5211 26.0481 27.2063 26.0481 24.3115H15.6289C15.6289 27.2063 17.9437 29.5211 20.8385 29.5211V29.5211Z" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}

function matchOpcaoPorIndice(
  alternativas: AlternativaPersonalizadoOpcao[],
  index: number,
): AlternativaPersonalizadoOpcao | undefined {
  const label = ESCALA_REACAO_LABELS[index]
  const byLabel = alternativas.find(
    (a) => a.descricao.trim().toLowerCase() === label.toLowerCase(),
  )
  if (byLabel) return byLabel
  const ordered = [...alternativas].sort((a, b) => (a.descricao > b.descricao ? 1 : -1))
  if (alternativas.length === 5) {
    return [...alternativas][index]
  }
  return ordered[index]
}

/** Escala de reação (5 smiles) no questionário personalizado. */
export default function PerguntaEscalaReacaoPersonalizado({
  className = 'mt-4 flex flex-wrap items-center justify-center gap-4',
  alternativas,
  value = '',
  onChange,
  readOnly = false,
}: PerguntaEscalaReacaoPersonalizadoProps) {
  const interativo = !readOnly && Boolean(onChange) && Boolean(alternativas?.length)

  if (interativo && alternativas) {
    const ordered =
      alternativas.length === 5
        ? [...alternativas].sort((a, b) => {
            const ia = ESCALA_REACAO_LABELS.findIndex(
              (l) => l.toLowerCase() === a.descricao.trim().toLowerCase(),
            )
            const ib = ESCALA_REACAO_LABELS.findIndex(
              (l) => l.toLowerCase() === b.descricao.trim().toLowerCase(),
            )
            if (ia >= 0 && ib >= 0) return ia - ib
            return 0
          })
        : ESCALA_REACAO_LABELS.map((_, i) => matchOpcaoPorIndice(alternativas, i)).filter(
            (a): a is AlternativaPersonalizadoOpcao => Boolean(a),
          )

    return (
      <div className={className} role="radiogroup" aria-label="Escala de reação">
        {ordered.map((alt, index) => {
          const selected = value === alt.id
          return (
            <button
              key={alt.id}
              type="button"
              title={ESCALA_REACAO_LABELS[index] ?? alt.descricao}
              onClick={() => onChange?.(alt.id)}
              className="flex size-[42px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
              style={{ color: selected ? colors.black : COLOR_FADED }}
              aria-pressed={selected}
            >
              <IconeReacao index={index} selected={selected} />
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className={className} role="presentation" aria-hidden>
      {ESCALA_REACAO_LABELS.map((label, index) => (
        <span
          key={label}
          className="flex size-[42px] shrink-0 items-center justify-center"
          style={{ color: COLOR_FADED }}
          title={label}
        >
          <IconeReacao index={index} />
        </span>
      ))}
    </div>
  )
}
