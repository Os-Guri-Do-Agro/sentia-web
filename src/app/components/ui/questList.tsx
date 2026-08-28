'use client'

import { colors } from '@/app/colors'
import { MoreVertical, Eye, CheckCircle, Copy, Plus, User, EyeOff } from "lucide-react"
import AppCheckbox from '@/app/components/ui/appCheckbox'
import { Dropdown, Label, toast } from "@heroui/react"
import { useState } from "react"
import { useRouter } from 'next/navigation'
import Button from '@/app/components/ui/appButton'
import AppConfirmModal from "./appConfirmModal"
import { buildQuestionarioPublicUrl } from '@/app/service/questionarioPublicUrl'
import { nextClient } from '@/app/service/nextClient'
import { registrarCtaNovoQuestionario } from '@/app/service/registrarUsoPlataforma'
import type { QuestionarioStatusVariant } from '@/app/components/ui/questionarioStatusDisplay'
import QuestionarioStatusBadge from '@/app/components/ui/questionarioStatusBadge'
import QuestionarioCreatedByBadge from '@/app/components/ui/questionarioCreatedByBadge'
import QuestionarioMenuInformacoes from '@/app/components/ui/questionarioMenuInformacoes'
import { IconeAguardandoFinalizar } from '@/icons/icons'

export type QuestListItem = {
    id: string
    title: string
    data: string
    respostasLabel: string
    statusLabel: string
    statusVariant: QuestionarioStatusVariant
    isFinalizado: boolean
    urlPersonalizada: string
    ativo: boolean
    createdBy: string | null
    createdAt: string | null
}

interface QuestListProps {
    quests: QuestListItem[]
    ativoTab?: boolean
    onAtivoTabChange?: (ativo: boolean) => void
    hideTabBar?: boolean
    showVerTodosLink?: boolean
    onVerRelatorio?: (q: QuestListItem) => void
    onApagarRelatorio?: (q: QuestListItem) => Promise<void> | void
    onFinalizar?: (q: QuestListItem) => void | Promise<void>
    onCopiarLink?: (q: QuestListItem) => void
}

export function QuestionarioAtivoTabBar({
    ativo,
    onChange,
    className = '',
}: {
    ativo: boolean
    onChange: (ativo: boolean) => void
    className?: string
}) {
    const tabBase =
        'relative inline-flex items-center gap-2 pb-3 pt-1 text-sm transition-colors border-b-2 -mb-px bg-transparent cursor-pointer'
    return (
        <div className={`w-full ${className}`}>
            <div
                className="flex w-full gap-10 border-b"
                style={{ borderColor: colors.grayLight }}
            >
                <button
                    type="button"
                    className={tabBase}
                    style={{
                        color: ativo ? colors.black : colors.grayMuted,
                        fontWeight: ativo ? 700 : 400,
                        borderBottomColor: ativo ? colors.black : 'transparent',
                    }}
                    onClick={() => onChange(true)}
                >
                    {ativo ? <AppCheckbox checked readOnly size="sm" /> : null}
                    Ativos
                </button>
                <button
                    type="button"
                    className={tabBase}
                    style={{
                        color: !ativo ? colors.black : colors.grayMuted,
                        fontWeight: !ativo ? 700 : 400,
                        borderBottomColor: !ativo ? colors.black : 'transparent',
                    }}
                    onClick={() => onChange(false)}
                >
                    {!ativo ? <AppCheckbox checked readOnly size="sm" /> : null}
                    Arquivados
                </button>
            </div>
        </div>
    )
}

const rowBgDefault = '#f0f4ff'
const rowBgUnfinished = '#F5F5F5'
const rowBgUnfinishedMenuOpen = '#EEEEEE'
const rowBgMenuOpen = '#e8f0fe'
const rowBorderTransparent = '1px solid transparent'
const rowHighlightBlue = '#306ED0'
const rowTriggerOpenBg = 'rgba(48, 110, 208, 0.15)'

/** Badge | título | data/lançamento | respostas | status | menu */
const QUEST_LIST_GRID_CLASS =
    'grid grid-cols-1 gap-3 sm:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]'

const QUEST_ROW_GRID_CLASS =
    'col-span-full grid grid-cols-1 gap-y-3 rounded-xl py-6 pl-3 pr-6 sm:grid-cols-subgrid sm:items-center sm:gap-x-6 sm:gap-y-0'

export default function QuestList({
    quests,
    ativoTab = true,
    onAtivoTabChange,
    hideTabBar = false,
    showVerTodosLink = false,
    onVerRelatorio,
    onApagarRelatorio,
    onFinalizar,
    onCopiarLink,
}: QuestListProps) {
    const [confirmTarget, setConfirmTarget] = useState<QuestListItem | null>(null)
    const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
    const router = useRouter()
    const showTabs = Boolean(onAtivoTabChange) && !hideTabBar

    function handleVerRelatorio(q: QuestListItem) {
        if (!q.isFinalizado) return
        if (onVerRelatorio) {
            onVerRelatorio(q)
            return
        }
        router.push(`/relatorio/${q.id}`)
    }

    async function handleCopiarLink(q: QuestListItem) {
        const slug = q.urlPersonalizada?.trim()
        if (!slug) {
            toast.danger('Este questionário não tem URL personalizada.')
            return
        }
        const url = buildQuestionarioPublicUrl(slug)
        if (!url) {
            toast.danger('Não foi possível montar o link.')
            return
        }
        try {
            await navigator.clipboard.writeText(url)
            toast.success('Link copiado para a área de transferência.')
            onCopiarLink?.(q)
        } catch {
            toast.danger('Não foi possível copiar o link.')
        }
    }

    async function handleFinalizar(q: QuestListItem) {
        try {
            await nextClient<unknown>(
                `/api/questionario/${encodeURIComponent(q.id)}/finalizar-questionario`,
                { method: 'POST' },
            )
            toast.success('Questionário finalizado.')
            await onFinalizar?.(q)
        } catch (e) {
            toast.danger(e instanceof Error ? e.message : 'Falha ao finalizar o questionário.')
        }
    }

    return (
        <>
            {showTabs ? (
                <QuestionarioAtivoTabBar
                    ativo={ativoTab}
                    onChange={onAtivoTabChange!}
                    className="mb-2"
                />
            ) : null}

            {quests.length === 0 ? (
                ativoTab ? (
                    <div className="flex flex-col items-center py-6">
                        <img className="w-[64px] h-[64px] mb-4" src="/betaProfileMan2.png" />

                        <h3 className="text-black font-bold text-2xl text-center">Ainda sem <br /> Questionários</h3>
                        <p className="text-[#888888] text-sm font-medium mt-1">Vamos criar agora? É super simples!</p>
                        <Button
                            className="mt-4"
                            text="Novo questionário"
                            icon={Plus}
                            onPress={() => {
                              registrarCtaNovoQuestionario()
                              router.push('/questionnaire/new')
                            }}
                            style={{ backgroundColor: colors.blueButton, color: colors.white }}
                        />
                    </div>
                ) : (
                    <p className="text-sm font-medium text-center py-8" style={{ color: colors.grayMuted }}>
                        Nenhum questionário inativo.
                    </p>
                )
            ) : (
                <>
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="text-sm font-medium" style={{ color: colors.black }}>
                            {ativoTab ? 'Últimos questionários lançados:' : 'Questionários inativos:'}
                        </p>
                        {showVerTodosLink ? (
                            <button
                                type="button"
                                className="shrink-0 text-sm font-medium hover:cursor-pointer"
                                style={{ color: colors.blueButton }}
                                onClick={() => router.push('/questionnaire/list')}
                            >
                                Ver todos 👋
                            </button>
                        ) : null}
                    </div>
                    <div className={QUEST_LIST_GRID_CLASS}>
                        {quests.map((q) => {
                            const menuOpen = menuOpenId === q.id
                            const rowTextColor = menuOpen ? rowHighlightBlue : colors.black
                            const rowMetaColor = menuOpen ? rowHighlightBlue : colors.grayText

                            if (!q.isFinalizado) {
                                const bgUnfinished = menuOpen ? rowBgUnfinishedMenuOpen : rowBgUnfinished
                                const titleColor = menuOpen ? rowHighlightBlue : colors.black
                                const subtleColor = menuOpen ? rowHighlightBlue : '#737373'

                                return (
                                    <div
                                        key={q.id}
                                        className={`${QUEST_ROW_GRID_CLASS} transition-[background-color] duration-150`}
                                        style={{
                                            backgroundColor: bgUnfinished,
                                            border: menuOpen ? `1px solid ${rowHighlightBlue}` : rowBorderTransparent,
                                        }}
                                    >
                                        <div className="flex min-w-0 items-center gap-4 sm:contents">
                                            <QuestionarioCreatedByBadge name={q.createdBy} className="shrink-0 sm:justify-self-start" />
                                            <span
                                                className="min-w-0 truncate font-semibold text-base sm:min-w-0"
                                                style={{ color: titleColor }}
                                            >
                                                &ldquo;{q.title}&rdquo;
                                            </span>
                                        </div>

                                        <div className="flex min-w-0 items-center justify-center gap-2 text-center text-sm">
                                            <IconeAguardandoFinalizar className="size-5 shrink-0" style={{ color: subtleColor }} aria-hidden />
                                            <span className="min-w-0 font-normal leading-snug" style={{ color: subtleColor }}>
                                                Aguardando finalizar questionário...
                                            </span>
                                        </div>

                                        <span className="min-w-0 text-sm text-center" style={{ color: subtleColor }}>
                                            {q.respostasLabel}
                                        </span>

                                        <span className="whitespace-nowrap text-sm font-normal sm:justify-self-start" style={{ color: subtleColor }}>
                                            {q.statusLabel}
                                        </span>

                                        <div className="flex justify-end justify-self-end sm:justify-self-end">
                                            <Dropdown
                                                onOpenChange={(open) => {
                                                    setMenuOpenId((prev) => {
                                                        if (open) return q.id
                                                        if (prev === q.id) return null
                                                        return prev
                                                    })
                                                }}
                                            >
                                                <Dropdown.Trigger className="rounded-full">
                                                    <div
                                                        className={`cursor-pointer rounded-full p-1 ${menuOpen ? '' : 'hover:bg-black/10'}`}
                                                        style={menuOpen ? { backgroundColor: rowTriggerOpenBg } : undefined}
                                                    >
                                                        <MoreVertical size={16} color={menuOpen ? rowHighlightBlue : colors.gray} />
                                                    </div>
                                                </Dropdown.Trigger>
                                                <Dropdown.Popover
                                                    placement="bottom end"
                                                    shouldFlip
                                                    className="max-h-none! overflow-y-visible! min-w-[280px] rounded-xl p-1.5"
                                                >
                                                    <Dropdown.Menu className="gap-0 p-0">
                                                        <Dropdown.Item id="copiar" textValue="Copiar link do questionário" className="cursor-pointer rounded-lg px-2 py-1.5">
                                                            <div className="flex min-w-0 items-center gap-2.5 py-0.5" onClick={() => void handleCopiarLink(q)}>
                                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                                                                    <Copy className="size-4 shrink-0" />
                                                                </div>
                                                                <Label className="font-medium" style={{ color: colors.black }}>Copiar link do questionário</Label>
                                                            </div>
                                                        </Dropdown.Item>
                                                        <Dropdown.Item id="finalizar" textValue="Finalizar questionário" className="cursor-pointer rounded-lg px-2 py-1.5">
                                                            <div className="flex min-w-0 items-start gap-2.5 py-0.5" onClick={() => void handleFinalizar(q)}>
                                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                                                                    <CheckCircle className="size-4 shrink-0" />
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="font-medium" style={{ color: colors.black }}>Finalizar questionário</Label>
                                                                    <span className="w-50 text-xs" style={{ color: colors.grayMuted }}>
                                                                        Após finalizado o questionário não aceita mais respostas dos colaboradores
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </Dropdown.Item>
                                                        {q.ativo ? (
                                                            <Dropdown.Item id="apagar" textValue="Arquivar questionário" variant="danger" className="cursor-pointer rounded-lg px-2 py-1.5">
                                                                <div className="flex min-w-0 items-center gap-2.5 py-0.5" onClick={() => setConfirmTarget(q)}>
                                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                                                                        <EyeOff className="size-4 shrink-0" />
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="font-medium" style={{ color: colors.black }}>Arquivar questionário</Label>
                                                                        <span className="w-50 text-xs" style={{ color: colors.grayMuted }}>
                                                                            Coloca questionários na seção inativados, este passo não apaga o questionário
                                                                        </span>
                                                                    </div>

                                                                </div>
                                                            </Dropdown.Item>
                                                        ) : null}



                                                    </Dropdown.Menu>
                                                    <QuestionarioMenuInformacoes
                                                        createdBy={q.createdBy}
                                                        createdAt={q.createdAt}
                                                    />
                                                </Dropdown.Popover>
                                            </Dropdown>
                                        </div>
                                    </div>
                                )
                            }

                            return (
                                <div
                                    key={q.id}
                                    className={`${QUEST_ROW_GRID_CLASS} transition-[background-color,border-color,color] duration-150`}
                                    style={{
                                        backgroundColor: menuOpen ? rowBgMenuOpen : rowBgDefault,
                                        border: menuOpen ? `1px solid ${rowHighlightBlue}` : rowBorderTransparent,
                                    }}
                                >
                                    <div className="flex min-w-0 items-center gap-4 sm:contents">
                                        <QuestionarioCreatedByBadge name={q.createdBy} className="shrink-0 sm:justify-self-start" />
                                        <span className="min-w-0 truncate font-semibold text-base sm:min-w-0" style={{ color: rowTextColor }}>
                                            &ldquo;{q.title}&rdquo;
                                        </span>
                                    </div>
                                    <span className="min-w-0 text-sm text-center" style={{ color: rowMetaColor }}>{q.data}</span>
                                    <span className="min-w-0 text-sm text-center" style={{ color: rowMetaColor }}>{q.respostasLabel}</span>
                                    <span className="min-w-0 justify-self-start">
                                        <QuestionarioStatusBadge
                                            variant={q.statusVariant}
                                            label={q.statusLabel}
                                            rowHighlighted={menuOpen}
                                        />
                                    </span>

                                    <div className="flex justify-end justify-self-end">
                                        <Dropdown
                                            onOpenChange={(open) => {
                                                setMenuOpenId((prev) => {
                                                    if (open) return q.id
                                                    if (prev === q.id) return null
                                                    return prev
                                                })
                                            }}
                                        >
                                            <Dropdown.Trigger className="rounded-full">
                                                <div
                                                    className={`p-1 rounded cursor-pointer ${menuOpen ? '' : 'hover:bg-black/10'}`}
                                                    style={menuOpen ? { backgroundColor: rowTriggerOpenBg } : undefined}
                                                >
                                                    <MoreVertical size={16} color={menuOpen ? rowHighlightBlue : colors.gray} />
                                                </div>
                                            </Dropdown.Trigger>
                                            <Dropdown.Popover
                                                placement="bottom end"
                                                shouldFlip
                                                className="max-h-none! overflow-y-visible! min-w-[280px] rounded-xl p-1.5"
                                            >
                                                <Dropdown.Menu className="gap-0 p-0">
                                                    {q.isFinalizado ? (
                                                        <Dropdown.Item id="ver" textValue="Ver relatório" className="cursor-pointer rounded-lg px-2 py-1.5">
                                                            <div className="flex min-w-0 items-center gap-2.5 py-0.5" onClick={() => handleVerRelatorio(q)}>
                                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                                                                    <Eye className="size-4 shrink-0" />
                                                                </div>
                                                                <Label className='font-medium' style={{ color: colors.black }}>Ver relatório</Label>
                                                            </div>
                                                        </Dropdown.Item>
                                                    ) : null}
                                                    {!q.isFinalizado ? (
                                                    <Dropdown.Item id="copiar" textValue="Copiar link do questionário" className="cursor-pointer rounded-lg px-2 py-1.5">
                                                        <div className="flex min-w-0 items-center gap-2.5 py-0.5" onClick={() => void handleCopiarLink(q)}>
                                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                                                                <Copy className="size-4 shrink-0" />
                                                            </div>
                                                            <Label className='font-medium' style={{ color: colors.black }}>Copiar link do questionário</Label>
                                                        </div>
                                                    </Dropdown.Item>
                                                    ) : null}
                                                    {q.ativo ? (
                                                        <Dropdown.Item id="apagar" textValue="Arquivar questionário" variant="danger" className="cursor-pointer rounded-lg px-2 py-1.5">
                                                            <div className="flex min-w-0 items-center gap-2.5 py-0.5" onClick={() => setConfirmTarget(q)}>
                                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                                                                    <EyeOff className="size-4 shrink-0" />
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className='font-medium' style={{ color: colors.black }}>Arquivar questionário</Label>
                                                                    <span className="w-50 text-xs" style={{ color: colors.grayMuted }}>
                                                                        Coloca questionários na seção inativados, este passo não apaga o questionário
                                                                    </span>
                                                                </div>

                                                            </div>
                                                        </Dropdown.Item>
                                                    ) : null}
                                                    {!q.isFinalizado ? (
                                                        <Dropdown.Item id="finalizar" textValue="Finalizar questionário" className="cursor-pointer rounded-lg px-2 py-1.5">
                                                            <div className="flex min-w-0 items-start gap-2.5 py-0.5" onClick={() => void handleFinalizar(q)}>
                                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                                                                    <CheckCircle className="size-4 shrink-0" />
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className='font-medium' style={{ color: colors.black }}>Finalizar questionário</Label>
                                                                    <span className="text-xs w-50" style={{ color: colors.grayMuted }}>
                                                                        Após finalizado o questionário não aceita mais respostas dos colaboradores
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </Dropdown.Item>
                                                    ) : null}

                                                </Dropdown.Menu>
                                                <QuestionarioMenuInformacoes
                                                    createdBy={q.createdBy}
                                                    createdAt={q.createdAt}
                                                />
                                            </Dropdown.Popover>
                                        </Dropdown>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </>
            )}

            <AppConfirmModal
                isOpen={!!confirmTarget}
                onOpenChange={(open) => { if (!open) setConfirmTarget(null) }}
                icon={EyeOff}
                title="Arquivar questionário!"
                description={<>O questionário será movido para a seção de inativados. Esta ação não apaga os dados — você poderá consultá-lo posteriormente.</>}
                confirmText="Arquivar questionário"
                pendingText="Arquivando..."
                confirmStyle={{
                    backgroundColor: colors.black,
                    padding: '25px 20px',
                    fontWeight: '400',
                    width: '100%',
                }}
                onConfirm={async () => {
                    try {
                        if (confirmTarget) await onApagarRelatorio?.(confirmTarget)
                        setConfirmTarget(null)
                        toast.success('Questionário arquivado.')
                    } catch (e) {
                        toast.danger(e instanceof Error ? e.message : 'Falha ao arquivar questionário')
                    }
                }}
            />
        </>
    )
}
