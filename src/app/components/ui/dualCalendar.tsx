'use client'

import { RangeCalendar } from '@heroui/react'
import { getLocalTimeZone, today, type DateValue } from '@internationalized/date'
import React, { useRef, useEffect } from 'react'
import { RangeCalendarStateContext, useLocale } from 'react-aria-components'
import { colors } from '@/app/colors'

function CalendarMonthHeading({ offset = 0 }: { offset?: number }) {
    const state = React.useContext(RangeCalendarStateContext)!
    const { locale } = useLocale()
    const startDate = state.visibleRange.start
    const monthDate = startDate.add({ months: offset })
    const dateObj = monthDate.toDate(getLocalTimeZone())
    const monthYear = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(dateObj)

    return <span className="text-sm font-medium capitalize">{monthYear}</span>
}

interface DualCalendarProps {
    isOpen: boolean
    onClose: () => void
    onSelect: (start: DateValue, end: DateValue) => void
}

export default function DualCalendar({ isOpen, onClose, onSelect }: DualCalendarProps) {
    const [value, setValue] = React.useState<{ start: DateValue; end: DateValue } | null>(null)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) onClose()
        }
        if (isOpen) document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [isOpen, onClose])

    if (!isOpen) return null

    const handleClear = () => setValue(null)

    const handleSave = () => {
        if (value) {
            onSelect(value.start, value.end)
        }
    }

    return (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/20 p-4">
            <div ref={ref} className="dual-calendar rounded-2xl border border-gray-200 bg-white p-4 shadow-xl flex flex-col gap-4">
                <RangeCalendar
                    aria-label="Selecionar duração"
                    className="@container-normal w-auto overflow-x-auto"
                    visibleDuration={{ months: 2 }}
                    minValue={today(getLocalTimeZone())}
                    value={value}
                    onChange={setValue}
                >
                    <RangeCalendar.Heading className="sr-only" />
                    <div className="flex w-max gap-8">
                        <div className="w-64">
                            <RangeCalendar.Header className='font-bold' style={{ color: colors.gray}}>
                                <RangeCalendar.NavButton className="text-black" slot="previous" />
                                <CalendarMonthHeading offset={0}  />
                                <div className="size-6" />
                            </RangeCalendar.Header>
                            <RangeCalendar.Grid>
                                <RangeCalendar.GridHeader className='bg-black'>
                                    {(day) => <RangeCalendar.HeaderCell className='font-bold' style={{ color: colors.gray}}>{day}</RangeCalendar.HeaderCell>}
                                </RangeCalendar.GridHeader>
                                <RangeCalendar.GridBody>
                                    {(date) => <RangeCalendar.Cell date={date} />}
                                </RangeCalendar.GridBody>
                            </RangeCalendar.Grid>
                        </div>
                        <div className="w-64">
                            <RangeCalendar.Header className='font-bold' style={{ color: colors.gray}}>
                                <div className="size-6" />
                                <CalendarMonthHeading offset={1} />
                                <RangeCalendar.NavButton className="text-black" slot="next" />
                            </RangeCalendar.Header>
                            <RangeCalendar.Grid  offset={{ months: 1 }}>
                                <RangeCalendar.GridHeader >
                                    {(day) => <RangeCalendar.HeaderCell className='font-bold' style={{ color: colors.gray}}>{day}</RangeCalendar.HeaderCell>}
                                </RangeCalendar.GridHeader>
                                <RangeCalendar.GridBody >
                                    {(date) => <RangeCalendar.Cell className='text-black' style={{ color: colors.black }}  date={date} />}
                                </RangeCalendar.GridBody>
                            </RangeCalendar.Grid>
                        </div>
                    </div>
                </RangeCalendar>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-2">
                    <button
                        type="button"
                        onClick={handleClear}
                        className="px-4 py-2 text-sm font-medium rounded-lg cursor-pointer"
                        style={{ color: colors.grayMuted }}
                    >
                        Limpar
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={!value}
                        className="px-4 py-2 text-sm font-medium rounded-lg text-white cursor-pointer disabled:opacity-50"
                        style={{ backgroundColor: colors.blue }}
                    >
                        Salvar
                    </button>
                </div>
            </div>
        </div>
    )
}
