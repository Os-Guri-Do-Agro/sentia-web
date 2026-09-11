import { colors } from '@/app/colors'
import type { AlternativaPersonalizadoOpcao } from './alternativaPersonalizado'

export type PerguntaCheckboxPersonalizadoProps = {
  alternativas: AlternativaPersonalizadoOpcao[]
  className?: string
  value?: string[]
  onChange?: (alternativaIds: string[]) => void
  readOnly?: boolean
  name?: string
}

const MAX_ALTERNATIVAS_SEM_SCROLL = 8
const LISTA_SCROLL_HEIGHT_CLASS =
  'max-h-[calc(8*(1.25rem+0.625rem)-0.625rem)] shrink-0 overflow-y-auto overscroll-y-contain [contain:layout]'

const CHECK_GREEN = '#2F9E5B'

/** Múltipla escolha (checkbox) no questionário personalizado. */
export default function PerguntaCheckboxPersonalizado({
  alternativas,
  className = 'mt-4',
  value = [],
  onChange,
  readOnly = false,
  name = 'pers-checkbox',
}: PerguntaCheckboxPersonalizadoProps) {
  const listaComScroll = alternativas.length > MAX_ALTERNATIVAS_SEM_SCROLL
  const interativo = !readOnly && Boolean(onChange)
  const selected = new Set(value)

  function toggle(id: string) {
    if (!onChange) return
    if (selected.has(id)) {
      onChange(value.filter((v) => v !== id))
    } else {
      onChange([...value, id])
    }
  }

  return (
    <div
      role={interativo ? 'group' : 'presentation'}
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
        const isOn = selected.has(alt.id)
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
                type="checkbox"
                name={name}
                value={alt.id}
                checked={isOn}
                onChange={() => toggle(alt.id)}
                className="sr-only"
              />
            ) : null}
            <span
              aria-hidden
              className="flex size-4 shrink-0 items-center justify-center rounded-[3px] border-2"
              style={{
                borderColor: isOn ? CHECK_GREEN : '#a3a3a3',
                backgroundColor: isOn ? CHECK_GREEN : colors.white,
              }}
            >
              {isOn ? (
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden>
                  <path
                    d="M1 4L3.5 6.5L9 1"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </span>
            <span>{alt.descricao}</span>
          </label>
        )
      })}
    </div>
  )
}
