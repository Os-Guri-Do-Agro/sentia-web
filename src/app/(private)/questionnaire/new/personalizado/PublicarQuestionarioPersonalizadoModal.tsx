'use client'

import { useEffect, useState } from 'react'
import { getLocalTimeZone, type DateValue } from '@internationalized/date'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import DualCalendar from '@/app/components/ui/dualCalendar'

type PublicarQuestionarioPersonalizadoModalProps = {
  isOpen: boolean
  isPending?: boolean
  /** Prefill do título ao abrir (ex.: título do template). */
  defaultTitulo?: string
  tituloModal?: string
  descricaoModal?: string
  onClose: () => void
  onPublicar: (payload: {
    titulo: string
    dataInicio: string
    dataFim: string
  }) => void | Promise<void>
}

function dataCalendarioIso(d: DateValue): string {
  const y = d.year
  const m = String(d.month).padStart(2, '0')
  const day = String(d.day).padStart(2, '0')
  return `${y}-${m}-${day}T00:00:00`
}

export default function PublicarQuestionarioPersonalizadoModal({
  isOpen,
  isPending = false,
  defaultTitulo = '',
  tituloModal = 'Questionário personalizado',
  descricaoModal = 'Defina nome e duração do novo questionário baseado no modelo salvo',
  onClose,
  onPublicar,
}: PublicarQuestionarioPersonalizadoModalProps) {
  const [titulo, setTitulo] = useState('')
  const [duracao, setDuracao] = useState('')
  const [dataInicio, setDataInicio] = useState<string | null>(null)
  const [dataFim, setDataFim] = useState<string | null>(null)
  const [calendarOpen, setCalendarOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setTitulo(defaultTitulo.trim())
    setDuracao('')
    setDataInicio(null)
    setDataFim(null)
    setCalendarOpen(false)
  }, [isOpen, defaultTitulo])

  if (!isOpen) return null

  const tituloTrim = titulo.trim()
  const podePublicar = Boolean(tituloTrim && dataInicio && dataFim)

  const inputBase =
    'h-11 w-full rounded-[10px] border bg-white px-4 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10'

  function handleDateSelect(start: DateValue, end: DateValue) {
    const tz = getLocalTimeZone()
    const fmt = (d: DateValue) => d.toDate(tz).toLocaleDateString('pt-BR')
    setDuracao(`${fmt(start)} - ${fmt(end)}`)
    setDataInicio(dataCalendarioIso(start))
    setDataFim(dataCalendarioIso(end))
    setCalendarOpen(false)
  }

  function handlePublicar() {
    if (!tituloTrim || !dataInicio || !dataFim || isPending) return
    void onPublicar({
      titulo: tituloTrim,
      dataInicio,
      dataFim,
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
              {tituloModal}
            </h2>
            <p
              className="mt-2 max-w-[300px] text-[15px] font-medium leading-snug"
              style={{ color: colors.black }}
            >
              {descricaoModal}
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
                onClick={() => setCalendarOpen(true)}
                className={`${inputBase} cursor-pointer text-left`}
                style={{
                  borderColor: '#d7dbe1',
                  color: duracao ? colors.black : colors.grayMuted,
                }}
              >
                {duracao || 'Duração aqui'}
              </button>
            </div>

            <Button
              text={isPending ? 'Publicando…' : 'Publicar'}
              isDisabled={!podePublicar || isPending}
              onPress={handlePublicar}
              className="mt-2 h-[46px] w-full text-[16px] font-medium"
              style={{ backgroundColor: colors.black }}
            />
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
