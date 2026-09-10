import { colors } from '@/app/colors'
import type { AlternativaPersonalizadoOpcao } from './alternativaPersonalizado'

export type PerguntaEscalaNumericaPersonalizadoProps = {
  className?: string
  /** Opções da API (ex.: 0–10 ou 1–10). Se omitido, usa `min`/`max`. */
  alternativas?: AlternativaPersonalizadoOpcao[]
  value?: string
  onChange?: (alternativaId: string) => void
  readOnly?: boolean
  min?: number
  max?: number
}

/** Escala numérica no questionário personalizado. */
export default function PerguntaEscalaNumericaPersonalizado({
  className = 'mt-4 flex w-full flex-wrap justify-between gap-y-2',
  alternativas,
  value = '',
  onChange,
  readOnly = false,
  min = 1,
  max = 10,
}: PerguntaEscalaNumericaPersonalizadoProps) {
  const orderedAlternativas = alternativas?.length
    ? [...alternativas].sort((a, b) => {
        const na = Number(a.descricao)
        const nb = Number(b.descricao)
        if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb
        return a.descricao.localeCompare(b.descricao)
      })
    : null

  if (orderedAlternativas) {
    const interativo = !readOnly && Boolean(onChange)
    return (
      <div
        className={className}
        role={interativo ? 'radiogroup' : 'presentation'}
        aria-label="Escala numérica"
        aria-hidden={!interativo}
      >
        {orderedAlternativas.map((alt) => {
          const selected = value === alt.id
          if (!interativo) {
            return (
              <span
                key={alt.id}
                className="flex size-10 items-center justify-center rounded-[8px] border text-[15px] font-medium"
                style={{ borderColor: colors.black, color: colors.black, backgroundColor: colors.white }}
              >
                {alt.descricao}
              </span>
            )
          }
          return (
            <button
              key={alt.id}
              type="button"
              onClick={() => onChange?.(alt.id)}
              className="flex size-10 cursor-pointer items-center justify-center rounded-[8px] border text-[15px] font-medium transition-colors"
              style={{
                borderColor: colors.black,
                color: selected ? colors.white : colors.black,
                backgroundColor: selected ? colors.black : colors.white,
              }}
              aria-pressed={selected}
            >
              {alt.descricao}
            </button>
          )
        })}
      </div>
    )
  }

  const valores = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  return (
    <div className={className} role="presentation" aria-hidden>
      {valores.map((n) => (
        <span
          key={n}
          className="flex size-10 items-center justify-center rounded-[8px] border text-[15px] font-medium"
          style={{ borderColor: colors.black, color: colors.black, backgroundColor: colors.white }}
        >
          {n}
        </span>
      ))}
    </div>
  )
}
