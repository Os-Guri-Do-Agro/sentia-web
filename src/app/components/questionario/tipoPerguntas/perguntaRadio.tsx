import { colors } from '@/app/colors'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'

export type PerguntaRadioProps = {
  pergunta: Pergunta
  alternativas: Alternativa[]
  value: string
  onChange: (alternativaId: string) => void
  centered?: boolean
  readOnly?: boolean
}

const MAX_ALTERNATIVAS_SEM_SCROLL = 14

const LISTA_SCROLL_HEIGHT_CLASS =
  'h-[calc(14*(1.25rem+0.25rem)-0.25rem)] sm:h-[calc(14*(1.25rem+0.5rem)-0.5rem)] shrink-0 overflow-y-auto [contain:layout]'

export default function PerguntaRadio({
  pergunta,
  alternativas,
  value,
  onChange,
  centered = false,
  readOnly = false,
}: PerguntaRadioProps) {
  const name = `q-${pergunta.id}`
  const listaComScroll = alternativas.length > MAX_ALTERNATIVAS_SEM_SCROLL
  return (
    <fieldset
      className={`min-w-0 min-h-0 border-0 p-0 m-0 ${centered ? 'text-center' : ''}`}
    >
      <legend className="mb-2 block w-full text-sm font-semibold leading-snug wrap-break-word sm:mb-3" style={{ color: colors.black }}>
        {pergunta.descricao}
      </legend>
      <div
        className={[
          'flex flex-col gap-1 sm:gap-2',
          centered ? 'mx-auto w-full max-w-md items-center' : '',
          listaComScroll
            ? `${LISTA_SCROLL_HEIGHT_CLASS} overscroll-y-contain rounded-sm pr-1`
            : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={listaComScroll ? { backgroundColor: colors.white } : undefined}
      >
        {alternativas.map((a) => {
          const id = `${name}-${a.id}`
          const selected = value === a.id
          return (
            <label
              key={a.id}
              htmlFor={id}
              className={`flex min-h-8 items-center gap-2 py-0.5 text-sm leading-snug sm:min-h-0 sm:py-0 ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
              style={{ color: selected ? colors.blue : colors.grayText }}
            >
              <input
                id={id}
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
                aria-hidden
                className={[
                  'size-4 shrink-0 rounded-full border flex items-center justify-center',
                  selected ? 'border-[#306ED0]' : 'border-gray-300',
                ].join(' ')}
              >
                {selected ? <span className="size-2 rounded-full bg-[#306ED0]" /> : null}
              </span>
              <span>{a.descricao}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
