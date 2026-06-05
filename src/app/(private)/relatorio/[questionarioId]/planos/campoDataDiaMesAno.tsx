'use client'

import { Calendar, Pencil } from 'lucide-react'
import { useRef } from 'react'
import {
  DATA_INPUT_MAX,
  DATA_INPUT_MIN,
  dataDiaMesAnoParaInputDate,
  isoParaDataDiaMesAno,
  mascaraDataDiaMesAno,
} from './planosUtils'

type CampoDataDiaMesAnoProps = {
  id: string
  value: string
  onChange: (valor: string) => void
  className?: string
  required?: boolean
  placeholder?: string
}

export default function CampoDataDiaMesAno({
  id,
  value,
  onChange,
  className,
  required,
  placeholder = 'DD/MM/AAAA',
}: CampoDataDiaMesAnoProps) {
  const inputCalendarioRef = useRef<HTMLInputElement>(null)

  function abrirCalendario() {
    const input = inputCalendarioRef.current
    if (!input) return
    if (typeof input.showPicker === 'function') {
      input.showPicker()
      return
    }
    input.click()
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        maxLength={10}
        required={required}
        className={className ? `${className} pr-16` : 'pr-16'}
        value={value}
        onChange={(e) => onChange(mascaraDataDiaMesAno(e.target.value))}
      />
      <input
        ref={inputCalendarioRef}
        type="date"
        tabIndex={-1}
        aria-hidden
        min={DATA_INPUT_MIN}
        max={DATA_INPUT_MAX}
        className="pointer-events-none absolute h-0 w-0 opacity-0"
        value={dataDiaMesAnoParaInputDate(value)}
        onChange={(e) => {
          const iso = e.target.value
          if (iso) onChange(isoParaDataDiaMesAno(iso))
        }}
      />
      <button
        type="button"
        onClick={abrirCalendario}
        className="absolute right-9 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-500 transition-colors hover:cursor-pointer hover:text-slate-700"
        aria-label="Abrir calendário"
      >
        <Calendar className="size-4" aria-hidden />
      </button>
      <Pencil
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
        aria-hidden
      />
    </div>
  )
}
