import { colors } from '@/app/colors'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'

export type PerguntaRadioProps = {
  pergunta: Pergunta
  alternativas: Alternativa[]
  value: string
  onChange: (alternativaId: string) => void
  centered?: boolean
}

export default function PerguntaRadio({
  pergunta,
  alternativas,
  value,
  onChange,
  centered = false,
}: PerguntaRadioProps) {
  const name = `q-${pergunta.id}`
  return (
    <fieldset className={`min-w-0 border-0 p-0 m-0 ${centered ? 'text-center' : ''}`}>
      <legend className="text-sm font-semibold mb-3 block w-full" style={{ color: colors.black }}>
        {pergunta.descricao}
      </legend>
      <div className={`flex flex-col gap-2 ${centered ? 'mx-auto w-full max-w-md items-center' : ''}`}>
        {alternativas.map((a) => {
          const id = `${name}-${a.id}`
          const selected = value === a.id
          return (
            <label
              key={a.id}
              htmlFor={id}
              className="flex items-center gap-2 cursor-pointer text-sm leading-snug"
              style={{ color: selected ? colors.blue : colors.grayText }}
            >
              <input
                id={id}
                type="radio"
                name={name}
                value={a.id}
                checked={selected}
                onChange={() => onChange(a.id)}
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
