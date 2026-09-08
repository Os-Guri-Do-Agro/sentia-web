'use client'

import { useEffect, useState } from 'react'
import { getLocalTimeZone, type DateValue } from '@internationalized/date'
import { toast } from '@heroui/react'
import { colors } from '@/app/colors'
import DualCalendar from '@/app/components/ui/dualCalendar'

type PublicarQuestionarioPersonalizadoModalProps = {
  isOpen: boolean
  tituloInicial?: string
  onClose: () => void
  onPublicar: (payload: {
    titulo: string
    dataInicio: string
    dataFim: string
  }) => void
}

function dataCalendarioIso(d: DateValue): string {
  const y = d.year
  const m = String(d.month).padStart(2, '0')
  const day = String(d.day).padStart(2, '0')
  return `${y}-${m}-${day}T00:00:00`
}

export default function PublicarQuestionarioPersonalizadoModal({
  isOpen,
  tituloInicial = '',
  onClose,
  onPublicar,
}: PublicarQuestionarioPersonalizadoModalProps) {
  const [titulo, setTitulo] = useState(tituloInicial)
  const [duracao, setDuracao] = useState('')
  const [dataInicio, setDataInicio] = useState<string | null>(null)
  const [dataFim, setDataFim] = useState<string | null>(null)
  const [calendarOpen, setCalendarOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setTitulo(tituloInicial)
    setDuracao('')
    setDataInicio(null)
    setDataFim(null)
    setCalendarOpen(false)
  }, [isOpen, tituloInicial])

  if (!isOpen) return null

  const inputBase =
    'h-11 w-full rounded-[10px] border bg-white px-4 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10'

  function handleDateSelect(start: DateValue, end: DateValue) {
    const tz = getLocalTimeZone()
    const fmt = (d: DateValue) => d.toDate(tz).toLocaleDateString('pt-BR')
    const inicio = dataCalendarioIso(start)
    const fim = dataCalendarioIso(end)
    setDuracao(`${fmt(start)} - ${fmt(end)}`)
    setDataInicio(inicio)
    setDataFim(fim)
    setCalendarOpen(false)

    const tituloTrim = titulo.trim()
    if (!tituloTrim) return

    onPublicar({
      titulo: tituloTrim,
      dataInicio: inicio,
      dataFim: fim,
    })
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget && !calendarOpen) onClose()
        }}
      >
        <div
          className="w-full max-w-[420px] rounded-[14px] bg-white px-8 py-8 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-6 flex flex-col items-center text-center">
            <img className="mb-3 h-[56px] w-[56px]" src="/betaProfileMan2.png" alt="" />
            <h2 className="text-[24px] font-bold leading-tight" style={{ color: colors.black }}>
              Questionário personalizado
            </h2>
            <p
              className="mt-2 max-w-[300px] text-[15px] font-medium leading-snug"
              style={{ color: colors.black }}
            >
              Defina nome e duração do novo questionário baseado no modelo salvo
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[14px] font-medium" style={{ color: colors.black }}>
                Título
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Título aqui"
                className={inputBase}
                style={{ borderColor: '#d7dbe1', color: colors.black }}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-medium" style={{ color: colors.black }}>
                Duração
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!titulo.trim()) {
                    toast.warning('Informe o título antes de definir a duração.')
                    return
                  }
                  setCalendarOpen(true)
                }}
                className={`${inputBase} cursor-pointer text-left`}
                style={{
                  borderColor: '#d7dbe1',
                  color: duracao ? colors.black : colors.grayMuted,
                }}
              >
                {duracao || 'Duração aqui'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <DualCalendar
        isOpen={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        onSelect={handleDateSelect}
      />
    </>
  )
}
