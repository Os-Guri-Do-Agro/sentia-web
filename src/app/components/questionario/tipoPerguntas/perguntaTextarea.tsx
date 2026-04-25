import { colors } from '@/app/colors'
import type { CSSProperties } from 'react'
import type { Pergunta } from '@/types/models/pergunta'

const TEXTAREA_BG = '#f5f5f5'

export type PerguntaTextareaProps = {
  pergunta: Pergunta
  value: string
  onChange: (text: string) => void
  rows?: number
  placeholder?: string
  centered?: boolean
  readOnly?: boolean
}

export default function PerguntaTextarea({
  pergunta,
  value,
  onChange,
  rows = 6,
  placeholder = 'Insira sugestão (opcional)',
  centered = false,
  readOnly = false,
}: PerguntaTextareaProps) {
  const id = `q-text-${pergunta.id}`
  const subTitulo = pergunta.subTitulo?.trim()
  const maxLength = pergunta.maxLength ?? 500
  return (
    <div
      className={`min-w-0 flex flex-col gap-2 ${centered ? 'items-center text-center' : ''}`}
    >
      <div
        className={`flex w-full flex-col gap-2 text-left ${centered ? 'max-w-2xl' : ''}`}
      >
        {subTitulo ? (
          <p
            className="w-full text-left text-base font-normal leading-relaxed md:text-lg"
            style={{ color: colors.gray }}
          >
            {subTitulo}
          </p>
        ) : null}
        <label htmlFor={id} className="block text-base font-bold w-full text-left" style={{ color: colors.black }}>
          {pergunta.descricao}
        </label>
      </div>

      <div className={`relative w-full rounded-2xl ${centered ? 'max-w-2xl' : ''}`} style={{ backgroundColor: TEXTAREA_BG }}>
        <textarea
          id={id}
          name={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          readOnly={readOnly}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          className="w-full min-h-[168px] resize-y rounded-2xl border-0 bg-transparent px-5 pt-5 pb-11 pr-5 text-sm outline-none transition-shadow placeholder:text-(--textarea-ph) focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:ring-black/10"
          style={
            {
              color: colors.black,
              '--textarea-ph': colors.grayPlaceholder,
            } as CSSProperties
          }
        />
        <span
          className="pointer-events-none absolute bottom-3 right-4 text-xs tabular-nums select-none"
          style={{ color: colors.grayMuted }}
          aria-live="polite"
        >
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  )
}
