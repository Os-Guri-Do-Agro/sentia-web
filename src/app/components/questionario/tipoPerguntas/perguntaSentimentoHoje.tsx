import { colors } from '@/app/colors'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'
import { Angry, Frown, Laugh, Meh, Smile, type LucideIcon } from 'lucide-react'

export type PerguntaSentimentoHojeProps = {
  pergunta: Pergunta
  alternativas: Alternativa[]
  value: string
  onChange: (alternativaId: string) => void
  centered?: boolean
  readOnly?: boolean
  /** Quando true, não renderiza o legend (útil se o título já aparece acima do componente). */
  hideLegend?: boolean
}

const MOOD_ICONS: LucideIcon[] = [Angry, Frown, Meh, Smile, Laugh]

export default function PerguntaSentimentoHoje({
  pergunta,
  alternativas,
  value,
  onChange,
  centered = false,
  readOnly = false,
  hideLegend = false,
}: PerguntaSentimentoHojeProps) {
  const name = `sentimento-${pergunta.id}`

  return (
    <fieldset
      className="min-w-0 border-0 p-0 m-0"
      aria-label={hideLegend && pergunta.descricao ? pergunta.descricao : undefined}
    >
      {!hideLegend ? (
        <legend
          className={`text-sm font-semibold mb-4 block w-full ${centered ? 'text-center' : 'text-center md:text-left'}`}
          style={{ color: colors.black }}
        >
          {pergunta.descricao}
        </legend>
      ) : null}
      <div
        className={`d-flex flex-wrap align-items-end gap-3 gap-md-4 ${centered ? 'justify-content-center' : 'justify-content-center justify-content-md-start'
          }`}
        role="presentation"
      >
        {alternativas.map((a, i) => {
          const Icon = MOOD_ICONS[Math.min(i, MOOD_ICONS.length - 1)] ?? Smile
          const selected = value === a.id
          return (
            <label
              key={a.id}
              className={`d-flex flex-column align-items-center gap-2 m-0 group ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
              style={{ minWidth: '4.25rem' }}
            >
              <input
                type="radio"
                name={name}
                value={a.id}
                checked={selected}
                onChange={() => {
                  if (!readOnly) onChange(a.id)
                }}
                disabled={readOnly}
                className="sr-only"
              />
              <span
                className={[
                  'd-flex align-items-center justify-content-center rounded-circle transition-all duration-200 size-14',
                  'border border-transparent',
                  selected
                    ? ' text-[#000000] border-[#000000]'
                    : 'text-[#B2B2B2] bg-transparent group-hover:bg-transparent group-hover:text-[#000000]',
                ].join(' ')}
              >
                <Icon size={36} strokeWidth={selected ? 2.25 : 2} aria-hidden />
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
