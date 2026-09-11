import { colors } from '@/app/colors'
import type { AlternativaPersonalizadoOpcao } from './alternativaPersonalizado'

export type PerguntaRadioPersonalizadoProps = {
  alternativas: AlternativaPersonalizadoOpcao[]
  className?: string
  value?: string
  onChange?: (alternativaId: string) => void
  readOnly?: boolean
  name?: string
}

const MAX_ALTERNATIVAS_SEM_SCROLL = 8
const LISTA_SCROLL_HEIGHT_CLASS =
  'max-h-[calc(8*(1.25rem+0.625rem)-0.625rem)] shrink-0 overflow-y-auto overscroll-y-contain [contain:layout]'

/** Escolha única (radio) no questionário personalizado. */
export default function PerguntaRadioPersonalizado({
  alternativas,
  className = 'mt-4',
  value = '',
  onChange,
  readOnly = false,
  name = 'pers-radio',
}: PerguntaRadioPersonalizadoProps) {
  const listaComScroll = alternativas.length > MAX_ALTERNATIVAS_SEM_SCROLL
  const interativo = !readOnly && Boolean(onChange)

  return (
    <div
      role={interativo ? 'radiogroup' : 'presentation'}
      className={[
        className,
        'flex flex-col gap-2.5',
        listaComScroll ? `${LISTA_SCROLL_HEIGHT_CLASS} rounded-sm pr-1` : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={listaComScroll ? { backgroundColor: colors.white } : undefined}
    >
      {alternativas.map((alt) => {
        const selected = value === alt.id
        const inputId = `${name}-${alt.id}`
        return (
          <label
            key={alt.id}
            htmlFor={interativo ? inputId : undefined}
            className={`flex w-full shrink-0 items-center justify-start gap-2.5 text-[15px] leading-5 ${
              interativo ? 'cursor-pointer' : ''
            }`}
            style={{ color: colors.black }}
          >
            {interativo ? (
              <input
                id={inputId}
                type="radio"
                name={name}
                value={alt.id}
                checked={selected}
                onChange={() => onChange?.(alt.id)}
                className="sr-only"
              />
            ) : null}
            <span
              aria-hidden
              className="flex size-4 shrink-0 items-center justify-center rounded-full border-2"
              style={{
                borderColor: selected ? colors.blue : '#a3a3a3',
                backgroundColor: colors.white,
              }}
            >
              {selected ? (
                <span className="size-1.5 rounded-full" style={{ backgroundColor: colors.blue }} />
              ) : null}
            </span>
            <span>{alt.descricao}</span>
          </label>
        )
      })}
    </div>
  )
}
