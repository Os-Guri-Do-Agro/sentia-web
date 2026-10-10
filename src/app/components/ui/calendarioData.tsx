'use client'

import { Calendar } from '@heroui/react'
import type { DateValue } from '@internationalized/date'
import React from 'react'
import { colors } from '@/app/colors'

interface CalendarioDataProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (data: DateValue) => void
  valor?: DateValue | null
}

export default function CalendarioData({ isOpen, onClose, onSelect, valor = null }: CalendarioDataProps) {
  const [value, setValue] = React.useState<DateValue | null>(valor)

  React.useEffect(() => {
    if (isOpen) setValue(valor ?? null)
  }, [isOpen, valor])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/20 p-4"
      onClick={onClose}
    >
      <div
        className="dual-calendar calendario-data flex w-[320px] flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <Calendar aria-label="Selecionar data" value={value} onChange={setValue}>
          <Calendar.Header>
            <Calendar.NavButton className="text-black" slot="previous" />
            <Calendar.Heading className="text-sm font-medium capitalize" />
            <Calendar.NavButton className="text-black" slot="next" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => (
                <Calendar.HeaderCell className="font-bold" style={{ color: colors.gray }}>
                  {day}
                </Calendar.HeaderCell>
              )}
            </Calendar.GridHeader>
            <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-2">
          <button
            type="button"
            onClick={() => setValue(null)}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium"
            style={{ color: colors.grayMuted }}
          >
            Limpar
          </button>
          <button
            type="button"
            onClick={() => {
              if (value) onSelect(value)
            }}
            disabled={!value}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            style={{ backgroundColor: colors.blue }}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  )
}
