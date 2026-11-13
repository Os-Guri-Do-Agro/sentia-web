'use client'

import { colors } from '@/app/colors'
import { MoreVertical, Eye, CheckCircle, Copy, EyeOff, Check } from 'lucide-react'
import { IconeCombinarRelatorio } from '@/icons/icons'
import { Dropdown, Label, toast } from '@heroui/react'
import { useState, type ReactNode } from 'react'
import CombinarRelatoriosModal from '@/app/(private)/questionnaire/list/CombinarRelatoriosModal'
import CombinarRelatorioAvisoModal from '@/app/(private)/questionnaire/list/CombinarRelatorioAvisoModal'
import AppConfirmModal from './appConfirmModal'
import { useRouter } from 'next/navigation'
import { buildQuestionarioPublicUrl } from '@/app/service/questionarioPublicUrl'
import { hrefRelatorioQuestionario } from '@/app/service/relatorioQuestionarioHref'
import { nextClient } from '@/app/service/nextClient'
import type { QuestionarioStatusVariant } from '@/app/components/ui/questionarioStatusDisplay'
import QuestionarioStatusBadge from '@/app/components/ui/questionarioStatusBadge'
import QuestionarioCreatedByBadge from '@/app/components/ui/questionarioCreatedByBadge'
import QuestionarioMenuInformacoes from '@/app/components/ui/questionarioMenuInformacoes'
import { IconeOndeEstaRisco } from '@/icons/icons'
import type { TipoQuestionario } from '@/types/models/questionario'

export type Questionario = {
  id: string
  nome: string
  /** Label de exibição (ex.: NR-1). */
  tipo: string
  /** Valor do enum na API. */
  tipoApi: TipoQuestionario
  lancamento: string
  respostasLabel: string
  statusLabel: string
  statusVariant: QuestionarioStatusVariant
  isFinalizado: boolean
  urlPersonalizada: string
  ativo: boolean
  createdBy: string | null
  createdAt: string | null
  ehCombinado?: boolean
}

function podeSelecionarParaCombinar(q: Questionario): boolean {
  return q.isFinalizado && q.tipoApi === 'NR1_COPSOQ'
}

interface QuestTableListProps {
  quests: Questionario[]
  onVerRelatorio?: (q: Questionario) => void
  onApagarRelatorio?: (q: Questionario) => Promise<void> | void
  onFinalizar?: (q: Questionario) => void | Promise<void>
  onCopiarLink?: (q: Questionario) => void
  onCombinarSuccess?: () => void | Promise<void>
}

const rowMenuOpenBg = '#e8f0fe'
const rowSelectedBg = '#e8f0fe'
const selectionBarBg = '#e8f0fe'
const combinarButtonColor = '#098DDE'

/** Checkbox | badge | nome | tipo | lançamento | respostas | status | menu */
const QUEST_TABLE_GRID_COLUMNS =
  'auto 3.5rem minmax(0, 1.35fr) 4.5rem minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 9rem) auto'


const QUEST_TABLE_SHELL_CLASS = 'grid'
const QUEST_TABLE_ROW_CLASS = 'col-span-full grid grid-cols-subgrid items-center gap-x-5 gap-y-3 pl-4 pr-4'

const CREATED_BY_BADGE_SLOT_CLASS = 'size-9 shrink-0'

function QuestTableCheckbox({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean
  onChange: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled && !checked}
      onClick={onChange}
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border transition-colors ${disabled && !checked ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'
        }`}
      style={{
        backgroundColor: checked ? colors.blue : colors.white,
        borderColor: checked ? colors.blue : '#CBD5E1',
      }}
    >
      {checked ? <Check size={12} strokeWidth={3} className="text-white" aria-hidden /> : null}
    </button>
  )
}

function QuestTableCreatedBySlot({
  name,
  ehCombinado,
}: {
  name?: string | null
  ehCombinado?: boolean
}) {
  return (
    <div className="flex items-center">
      {ehCombinado ? (
        <span
          className={`inline-flex ${CREATED_BY_BADGE_SLOT_CLASS} items-center justify-center rounded-full border-[#3C70ED] border-1`}
          style={{ backgroundColor: '#F5F5F5', color: colors.black }}
          title="Questionário combinado"
          aria-label="Questionário combinado"
        >
          <IconeCombinarRelatorio className="size-6 shrink-0 text-[#3C70ED]" aria-hidden />
        </span>
      ) : name?.trim() ? (
        <QuestionarioCreatedByBadge name={name} />
      ) : (
        <span className={CREATED_BY_BADGE_SLOT_CLASS} aria-hidden />
      )}
    </div>
  )
}

function QuestionarioTipoTag({ tipo = 'NR-1' }: { tipo?: string }) {
  return (
    <span
      className="inline-flex w-fit max-w-16 shrink-0 items-center justify-center justify-self-center rounded border px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap"
      style={{
        borderColor: colors.black,
        color: colors.black,
      }}
    >
      {tipo}
    </span>
  )
}

function QuestTableHeader() {
  return (
    <div
      className={`${QUEST_TABLE_ROW_CLASS} py-3`}
      style={{ color: colors.grayMuted }}
    >
      <span aria-hidden />
      <span aria-hidden />
      <span className="text-xs font-medium uppercase tracking-wide">Nome questionário</span>
      <span className="text-xs font-medium uppercase tracking-wide">Tipo</span>
      <span className="text-xs font-medium uppercase tracking-wide">Lançamento</span>
      <span className="text-xs font-medium uppercase tracking-wide">Respostas</span>
      <span className="text-xs font-medium uppercase tracking-wide">Status</span>
      <span className="w-10 shrink-0 justify-self-end" aria-hidden />
    </div>
  )
}

function QuestTableShell({ children }: { children: ReactNode }) {
  return (
    <div
      className={QUEST_TABLE_SHELL_CLASS}
      style={{ gridTemplateColumns: QUEST_TABLE_GRID_COLUMNS }}
    >
      {children}
    </div>
  )
}

export function QuestTableEmptyState() {
  return (
    <QuestTableShell>
      <QuestTableHeader />
      <div
        className="col-span-full flex flex-col items-center justify-center border-t py-20 text-center"
        style={{ borderColor: colors.grayLight }}
      >
        <div
          className="mb-2 flex h-[50px] w-[50px] items-center justify-center rounded-full"
          style={{ backgroundColor: '#f3f4f6' }}
        >
          <IconeOndeEstaRisco className="size-6" aria-hidden />
        </div>
        <h3 className="text-xl font-bold" style={{ color: colors.black }}>
          Nenhum resultado
        </h3>
        <p className="mt-1 text-sm font-medium" style={{ color: colors.grayMuted }}>
          Ops.. parece que não tem nada aqui
        </p>
      </div>
    </QuestTableShell>
  )
}

function QuestTableSelectionBar({
  selectedCount,
  onCombinar,
}: {
  selectedCount: number
  onCombinar: () => void
}) {
  const label =
    selectedCount === 1
      ? '1 Questionário selecionado'
      : `${selectedCount} Questionários selecionados`
  const podeCombinar = selectedCount > 1

  return (
    <div
      className="col-span-full mb-1 flex items-center justify-between gap-4 py-3 pl-4 pr-4 rounded-[8px]"
      style={{ backgroundColor: selectionBarBg }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          style={{ color: '#1DA1F2' }}
          aria-hidden
        >
          <Check size={16} strokeWidth={3} />
        </span>
        <p className="min-w-0 text-sm text-[#1DA1F2]">
          {label}
          <span className="font-normal">
            {' '}
            — Selecione outro para combinar
          </span>
        </p>
      </div>
      <button
        type="button"
        onClick={podeCombinar ? onCombinar : undefined}
        disabled={!podeCombinar}
        className={`inline-flex shrink-0 items-center gap-2 rounded-[5px] border bg-white px-4 py-2 text-sm font-medium transition-colors ${podeCombinar
          ? 'cursor-pointer hover:bg-white/80'
          : 'cursor-not-allowed opacity-50'
          }`}
        style={{ borderColor: combinarButtonColor, color: combinarButtonColor }}
      >
        <IconeCombinarRelatorio className="size-5 shrink-0" aria-hidden />
        Combinar selecionados
      </button>
    </div>
  )
}

export default function QuestTableList({
  quests,
  onVerRelatorio,
  onApagarRelatorio,
  onFinalizar,
  onCopiarLink,
  onCombinarSuccess,
}: QuestTableListProps) {
  const [confirmTarget, setConfirmTarget] = useState<Questionario | null>(null)
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [combinarModalOpen, setCombinarModalOpen] = useState(false)
  const [combinarAvisoModalOpen, setCombinarAvisoModalOpen] = useState(false)
  const router = useRouter()

  function toggleSelected(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleToggleSelected(q: Questionario) {
    if (selectedIds.has(q.id)) {
      toggleSelected(q.id)
      return
    }
    if (!podeSelecionarParaCombinar(q)) {
      setCombinarAvisoModalOpen(true)
      return
    }
    toggleSelected(q.id)
  }

  function handleVerRelatorio(q: Questionario) {
    if (!q.isFinalizado) return
    if (onVerRelatorio) {
      onVerRelatorio(q)
      return
    }
    router.push(hrefRelatorioQuestionario(q.id, q.tipoApi))
  }

  async function handleCopiarLink(q: Questionario) {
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

  async function handleFinalizar(q: Questionario) {
    try {
      await nextClient<unknown>(
        `/api/questionario/${encodeURIComponent(q.id)}/finalizar-questionario`,
        { method: 'POST' },
      )
      toast.success('Questionário finalizado com sucesso.')
      await onFinalizar?.(q)
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Falha ao finalizar o questionário.')
    }
  }

  async function handleCombinar(titulo: string) {
    const questionarioIds = Array.from(selectedIds)
    if (questionarioIds.length < 2) {
      toast.danger('Selecione ao menos dois questionários para combinar.')
      throw new Error('Seleção insuficiente')
    }

    try {
      await nextClient<unknown>('/api/questionario/combinar', {
        method: 'POST',
        body: JSON.stringify({ titulo, questionarioIds }),
      })
      setSelectedIds(new Set())
      await onCombinarSuccess?.()
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Falha ao combinar os questionários.')
      throw e
    }
  }

  const selectedCount = selectedIds.size

  return (
    <>
      <QuestTableShell>
        {selectedCount > 0 ? (
          <QuestTableSelectionBar
            selectedCount={selectedCount}
            onCombinar={() => {
              if (selectedCount > 1) setCombinarModalOpen(true)
            }}
          />
        ) : null}
        <QuestTableHeader />

        {quests.map((q, i) => {
          const menuOpen = menuOpenId === q.id
          const isSelected = selectedIds.has(q.id)

          return (
            <div
              key={q.id}
              className={`${QUEST_TABLE_ROW_CLASS} py-4 transition-colors duration-150`}
              style={{
                backgroundColor: isSelected ? rowSelectedBg : menuOpen ? rowMenuOpenBg : 'transparent',
                borderTop: `1px solid ${colors.grayLight}`,
                borderBottom: i === quests.length - 1 ? `1px solid ${colors.grayLight}` : undefined,
              }}
            >
              <QuestTableCheckbox
                checked={isSelected}
                disabled={!podeSelecionarParaCombinar(q)}
                onChange={() => handleToggleSelected(q)}
                label={`Selecionar ${q.nome}`}
              />
              <QuestTableCreatedBySlot name={q.createdBy} ehCombinado={q.ehCombinado} />
              <span className="min-w-0 truncate font-bold text-[15px]" style={{ color: colors.black }}>
                {q.nome}
              </span>

              <QuestionarioTipoTag tipo={q.tipo} />

              <span className="min-w-0 text-[15px]" style={{ color: colors.black }}>
                {q.lancamento}
              </span>

              <span className="min-w-0 text-[15px]" style={{ color: colors.black }}>
                {q.respostasLabel}
              </span>

              <span className="min-w-0">
                <QuestionarioStatusBadge variant={q.statusVariant} label={q.statusLabel} />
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
                    <div className="p-2 rounded-full hover:bg-black/10 cursor-pointer" style={{ backgroundColor: colors.grayLight }}>
                      <MoreVertical size={16} color={colors.gray} />
                    </div>
                  </Dropdown.Trigger>
                  <Dropdown.Popover
                    placement="bottom end"
                    shouldFlip
                    className="max-h-none! overflow-y-visible! min-w-[300px] rounded-xl p-3!"
                  >
                    <Dropdown.Menu
                      className="gap-0 p-0"
                      onAction={(key) => {
                        const k = String(key)
                        if (k === 'ver') handleVerRelatorio(q)
                        if (k === 'copiar') void handleCopiarLink(q)
                        if (k === 'finalizar') void handleFinalizar(q)
                        if (k === 'apagar') setConfirmTarget(q)
                      }}
                    >
                      {!q.isFinalizado ? (
                        <Dropdown.Item id="copiar" textValue="Copiar link do questionário" className="cursor-pointer rounded-lg px-2 py-1.5">
                          <div className="flex w-full min-w-0 items-center gap-2.5 py-0.5">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                              <Copy className="size-4 shrink-0" />
                            </div>
                            <Label className="font-medium" style={{ color: colors.black }}>Copiar link do questionário</Label>
                          </div>
                        </Dropdown.Item>
                      ) : null}
                      {q.isFinalizado ? (
                        <Dropdown.Item id="ver" textValue="Ver relatório" className="cursor-pointer rounded-lg px-2 py-1.5">
                          <div className="flex w-full min-w-0 items-center gap-2.5 py-0.5">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                              <Eye className="size-4 shrink-0" />
                            </div>
                            <Label className="font-medium" style={{ color: colors.black }}>Ver relatório</Label>
                          </div>
                        </Dropdown.Item>
                      ) : null}
                      {!q.isFinalizado ? (
                        <Dropdown.Item id="finalizar" textValue="Finalizar questionário" className="cursor-pointer rounded-lg px-2 py-1.5">
                          <div className="flex w-full min-w-0 items-start gap-2.5 py-0.5">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}>
                              <CheckCircle className="size-4 shrink-0" />
                            </div>
                            <div className="flex min-w-0 flex-col">
                              <Label className="font-medium" style={{ color: colors.black }}>Finalizar questionário</Label>
                              <span className="text-xs w-50" style={{ color: colors.grayMuted }}>
                                Após finalizado o questionário não aceita mais respostas dos colaboradores
                              </span>
                            </div>
                          </div>
                        </Dropdown.Item>
                      ) : null}
                      {q.ativo ? (
                        <Dropdown.Item id="apagar" textValue="Arquivar questionário" variant="danger" className="cursor-pointer rounded-lg px-2 py-1.5">
                          <div className="flex w-full min-w-0 items-center gap-2.5 py-0.5">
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
        })}
      </QuestTableShell>

      <CombinarRelatoriosModal
        isOpen={combinarModalOpen}
        onOpenChange={setCombinarModalOpen}
        onCombinar={handleCombinar}
      />

      <CombinarRelatorioAvisoModal
        isOpen={combinarAvisoModalOpen}
        onOpenChange={setCombinarAvisoModalOpen}
      />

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
