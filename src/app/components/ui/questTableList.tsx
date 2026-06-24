'use client'

import { colors } from '@/app/colors'
import { MoreVertical, Eye, CheckCircle, Copy, EyeOff } from 'lucide-react'
import { Dropdown, Label, toast } from '@heroui/react'
import { useState, type ReactNode } from 'react'
import AppConfirmModal from './appConfirmModal'
import { useRouter } from 'next/navigation'
import { buildQuestionarioPublicUrl } from '@/app/service/questionarioPublicUrl'
import { nextClient } from '@/app/service/nextClient'
import type { QuestionarioStatusVariant } from '@/app/components/ui/questionarioStatusDisplay'
import QuestionarioStatusBadge from '@/app/components/ui/questionarioStatusBadge'
import QuestionarioCreatedByBadge from '@/app/components/ui/questionarioCreatedByBadge'
import QuestionarioMenuInformacoes from '@/app/components/ui/questionarioMenuInformacoes'
import { IconeOndeEstaRisco } from '@/icons/icons'

export type Questionario = {
  id: string
  nome: string
  lancamento: string
  respostasLabel: string
  statusLabel: string
  statusVariant: QuestionarioStatusVariant
  isFinalizado: boolean
  urlPersonalizada: string
  ativo: boolean
  createdBy: string | null
  createdAt: string | null
}

interface QuestTableListProps {
  quests: Questionario[]
  onVerRelatorio?: (q: Questionario) => void
  onApagarRelatorio?: (q: Questionario) => Promise<void> | void
  onFinalizar?: (q: Questionario) => void | Promise<void>
  onCopiarLink?: (q: Questionario) => void
}

const rowMenuOpenBg = '#e8f0fe'

/** Badge (2.25rem) + espaço até o nome (1.25rem) */
const QUEST_TABLE_GRID_COLUMNS =
  '3.5rem minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 9rem) auto'

const QUEST_TABLE_SHELL_CLASS = 'grid px-4'
const QUEST_TABLE_ROW_CLASS = 'col-span-full grid grid-cols-subgrid items-center gap-3'

const CREATED_BY_BADGE_SLOT_CLASS = 'size-9 shrink-0'

function QuestTableCreatedBySlot({ name }: { name?: string | null }) {
  return (
    <div className="flex items-center">
      {name?.trim() ? (
        <QuestionarioCreatedByBadge name={name} />
      ) : (
        <span className={CREATED_BY_BADGE_SLOT_CLASS} aria-hidden />
      )}
    </div>
  )
}

function QuestTableHeader() {
  return (
    <div
      className={`${QUEST_TABLE_ROW_CLASS} py-3`}
      style={{ color: colors.grayMuted }}
    >
      <span aria-hidden />
      <span className="text-xs font-medium uppercase tracking-wide">Nome relatório</span>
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

export default function QuestTableList({
  quests,
  onVerRelatorio,
  onApagarRelatorio,
  onFinalizar,
  onCopiarLink,
}: QuestTableListProps) {
  const [confirmTarget, setConfirmTarget] = useState<Questionario | null>(null)
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const router = useRouter()

  function handleVerRelatorio(q: Questionario) {
    if (!q.isFinalizado) return
    if (onVerRelatorio) {
      onVerRelatorio(q)
      return
    }
    router.push(`/relatorio/${q.id}`)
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

  return (
    <>
      <QuestTableShell>
        <QuestTableHeader />

        {quests.map((q, i) => {
          const menuOpen = menuOpenId === q.id

          return (
            <div
              key={q.id}
              className={`${QUEST_TABLE_ROW_CLASS} py-4 transition-colors duration-150`}
              style={{
                backgroundColor: menuOpen ? rowMenuOpenBg : 'transparent',
                borderTop: `1px solid ${colors.grayLight}`,
                borderBottom: i === quests.length - 1 ? `1px solid ${colors.grayLight}` : undefined,
              }}
            >
              <QuestTableCreatedBySlot name={q.createdBy} />
              <span className="min-w-0 truncate font-bold text-[15px]" style={{ color: colors.black }}>
                {q.nome}
              </span>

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
                    className="max-h-none! overflow-y-visible! p-3 pt-3.5 pb-2.5"
                  >
                    <Dropdown.Menu className="gap-0.5 p-0 [&_.menu-item]:!pl-0">
                      {!q.isFinalizado ? (
                        <Dropdown.Item id="copiar" textValue="Copiar link do questionário">
                        <div className="flex min-w-0 items-center gap-2" onClick={() => void handleCopiarLink(q)}>
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                            <Copy className="size-4 shrink-0" />
                          </div>
                          <Label className="font-medium" style={{ color: colors.black }}>Copiar link do questionário</Label>
                        </div>
                      </Dropdown.Item>
                      ) : null}
                      {q.isFinalizado ? (
                        <Dropdown.Item id="ver" textValue="Ver relatório">
                          <div className="flex min-w-0 items-center gap-2" onClick={() => handleVerRelatorio(q)}>
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                              <Eye className="size-4 shrink-0" />
                            </div>
                            <Label className="font-medium" style={{ color: colors.black }}>Ver relatório</Label>
                          </div>
                        </Dropdown.Item>
                      ) : null}
                      {!q.isFinalizado ? (
                        <Dropdown.Item id="finalizar" textValue="Finalizar questionário">
                          <div className="flex min-w-0 items-start gap-2" onClick={() => void handleFinalizar(q)}>
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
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
                        <Dropdown.Item id="apagar" textValue="Arquivar questionário" variant="danger">
                          <div className="flex min-w-0 items-center gap-2" onClick={() => setConfirmTarget(q)}>
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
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
