'use client'

import { colors } from '@/app/colors'
import { MoreVertical, Eye, Trash2, CheckCircle, Copy, Plus } from "lucide-react"
import { Dropdown, Label, toast } from "@heroui/react"
import { useState } from "react"
import { useRouter } from 'next/navigation'
import Button from '@/app/components/ui/appButton'
import AppConfirmModal from "./appConfirmModal"
import { buildQuestionarioPublicUrl } from '@/app/service/questionarioPublicUrl'
import { nextClient } from '@/app/service/nextClient'
import type { QuestionarioStatusVariant } from '@/app/components/ui/questionarioStatusDisplay'
import QuestionarioStatusBadge from '@/app/components/ui/questionarioStatusBadge'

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
}

interface QuestListProps {
    quests: QuestListItem[]
    ativoTab?: boolean
    onAtivoTabChange?: (ativo: boolean) => void
    hideTabBar?: boolean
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
    const tabBase = 'relative pb-3 pt-1 text-sm transition-colors border-b-2 -mb-px bg-transparent cursor-pointer'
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
                    Inativos
                </button>
            </div>
        </div>
    )
}

const rowBgDefault = '#f0f4ff'
const rowBgMenuOpen = '#e8f0fe'
const rowBorderTransparent = '1px solid transparent'
const rowHighlightBlue = '#306ED0'
const rowTriggerOpenBg = 'rgba(48, 110, 208, 0.15)'

export default function QuestList({
    quests,
    ativoTab = true,
    onAtivoTabChange,
    hideTabBar = false,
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
                    className="mb-6"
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
                            onPress={() => router.push('/questionnaire/new')}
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
                    <p className="text-sm font-medium mb-2" style={{ color: colors.black }}>
                        {ativoTab ? 'Últimos questionários lançados:' : 'Questionários inativos:'}
                    </p>
                    <div className="flex flex-col gap-1">
                        {quests.map((q) => {
                            const menuOpen = menuOpenId === q.id
                            const rowTextColor = menuOpen ? rowHighlightBlue : colors.black
                            const rowMetaColor = menuOpen ? rowHighlightBlue : colors.grayText

                            return (
                                <div
                                    key={q.id}
                                    className="flex items-center justify-between px-4 py-7 rounded-lg transition-[background-color,border-color,color] duration-150"
                                    style={{
                                        backgroundColor: menuOpen ? rowBgMenuOpen : rowBgDefault,
                                        border: menuOpen ? `1px solid ${rowHighlightBlue}` : rowBorderTransparent,
                                    }}
                                >
                                    <span className="font-semibold text-md w-45 truncate" style={{ color: rowTextColor }}>
                                        &ldquo;{q.title}&rdquo;
                                    </span>
                                    <span className="text-sm shrink-0" style={{ color: rowMetaColor }}>{q.data}</span>
                                    <span className="text-sm shrink-0" style={{ color: rowMetaColor }}>{q.respostasLabel}</span>
                                    <span className="shrink-0">
                                        <QuestionarioStatusBadge
                                            variant={q.statusVariant}
                                            label={q.statusLabel}
                                            rowHighlighted={menuOpen}
                                        />
                                    </span>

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
                                            className="max-h-none! overflow-y-visible!"
                                        >
                                            <Dropdown.Menu>
                                                {q.isFinalizado ? (
                                                    <Dropdown.Item id="ver" textValue="Ver relatório">
                                                        <div className="flex items-center gap-2" onClick={() => handleVerRelatorio(q)}>
                                                            <div className="p-2 rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                                                                <Eye className="size-4 shrink-0" />
                                                            </div>
                                                            <Label className='font-medium' style={{ color: colors.black }}>Ver relatório</Label>
                                                        </div>
                                                    </Dropdown.Item>
                                                ) : null}
                                                {q.ativo ? (
                                                    <Dropdown.Item id="apagar" textValue="Apagar relatório" variant="danger">
                                                        <div className="flex items-center gap-2" onClick={() => setConfirmTarget(q)}>
                                                            <div className="p-2 rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                                                                <Trash2 className="size-4 shrink-0" />
                                                            </div>
                                                            <Label className='font-medium' style={{ color: colors.black }}>Apagar relatório</Label>
                                                        </div>
                                                    </Dropdown.Item>
                                                ) : null}
                                                {!q.isFinalizado ? (
                                                    <Dropdown.Item id="finalizar" textValue="Finalizar questionário">
                                                        <div className="flex items-start gap-2" onClick={() => void handleFinalizar(q)}>
                                                            <div className="p-2 rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                                                                <CheckCircle className="size-4 shrink-0 mt-0.5" />
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <Label className='font-medium' style={{ color: colors.black }}>Finalizar questionário</Label>
                                                                <span className="text-xs w-50" style={{ color: colors.grayMuted }}>
                                                                    *Após finalizado o questionário não aceita mais respostas dos colaboradores (mas os dados ficam)
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </Dropdown.Item>
                                                ) : null}
                                                <Dropdown.Item id="copiar" textValue="Copiar link do questionário">
                                                    <div className="flex items-center gap-2" onClick={() => void handleCopiarLink(q)}>
                                                        <div className="p-2 rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                                                            <Copy className="size-4 shrink-0" />
                                                        </div>
                                                        <Label className='font-medium' style={{ color: colors.black }}>Copiar link do questionário</Label>
                                                    </div>
                                                </Dropdown.Item>
                                            </Dropdown.Menu>
                                        </Dropdown.Popover>
                                    </Dropdown>
                                </div>
                            )
                        })}
                    </div>
                </>
            )}

            <AppConfirmModal
                isOpen={!!confirmTarget}
                onOpenChange={(open) => { if (!open) setConfirmTarget(null) }}
                icon={Trash2}
                title="Deletar relatório!"
                description={<>Atenção! Deletar um relatório é uma ação permanente, isso resulta que todos os dados associados serão excluídos.</>}
                confirmText="Deletar relatório"
                onConfirm={async () => {
                    try {
                        if (confirmTarget) await onApagarRelatorio?.(confirmTarget)
                        setConfirmTarget(null)
                        toast.success('Relatório excluído.')
                    } catch (e) {
                        toast.danger(e instanceof Error ? e.message : 'Falha ao excluir relatório')
                    }
                }}
            />
        </>
    )
}
