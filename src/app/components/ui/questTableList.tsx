'use client'

import { colors } from '@/app/colors'
import { MoreVertical, Eye, Trash2, CheckCircle, Copy } from 'lucide-react'
import { Dropdown, Label, toast } from '@heroui/react'
import { useState } from 'react'
import AppConfirmModal from './appConfirmModal'
import { useRouter } from 'next/navigation'
import { buildQuestionarioPublicUrl } from '@/app/service/questionarioPublicUrl'
import { nextClient } from '@/app/service/nextClient'
import type { QuestionarioStatusVariant } from '@/app/components/ui/questionarioStatusDisplay'
import QuestionarioStatusBadge from '@/app/components/ui/questionarioStatusBadge'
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
}

interface QuestTableListProps {
  quests: Questionario[]
  onVerRelatorio?: (q: Questionario) => void
  onApagarRelatorio?: (q: Questionario) => Promise<void> | void
  onFinalizar?: (q: Questionario) => void | Promise<void>
  onCopiarLink?: (q: Questionario) => void
}

const rowMenuOpenBg = '#e8f0fe'

const QUEST_TABLE_GRID_COLUMNS =
  'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.15fr) auto'

function QuestTableHeader() {
  return (
    <div
      className="grid items-center gap-3 px-4 py-3"
      style={{
        gridTemplateColumns: QUEST_TABLE_GRID_COLUMNS,
        color: colors.grayMuted,
      }}
    >
      <span className="text-xs font-medium uppercase tracking-wide">Nome relatório</span>
      <span className="text-xs font-medium uppercase tracking-wide">Lançamento</span>
      <span className="text-xs font-medium uppercase tracking-wide">Respostas</span>
      <span className="text-xs font-medium uppercase tracking-wide">Status</span>
      <span className="w-6 shrink-0" aria-hidden />
    </div>
  )
}

export function QuestTableEmptyState() {
  return (
    <>
      <QuestTableHeader />
      <div
        className="flex flex-col items-center justify-center border-t px-4 py-20 text-center"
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
    </>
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
      <QuestTableHeader />

      <div className="flex flex-col">
        {quests.map((q, i) => {
          const menuOpen = menuOpenId === q.id

          return (
            <div
              key={q.id}
              className="grid items-center gap-3 px-4 py-4 transition-colors duration-150"
              style={{
                gridTemplateColumns: QUEST_TABLE_GRID_COLUMNS,
                backgroundColor: menuOpen ? rowMenuOpenBg : 'transparent',
                borderTop: `1px solid ${colors.grayLight}`,
                borderBottom: i === quests.length - 1 ? `1px solid ${colors.grayLight}` : undefined,
              }}
            >
              <span className="font-bold text-[15px] min-w-0 truncate" style={{ color: colors.black }}>
                {q.nome}
              </span>

              <span className="text-[15px] min-w-0" style={{ color: colors.black }}>
                {q.lancamento}
              </span>

              <span className="text-[15px] min-w-0" style={{ color: colors.black }}>
                {q.respostasLabel}
              </span>

              <span className="min-w-0">
                <QuestionarioStatusBadge variant={q.statusVariant} label={q.statusLabel} />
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
                  <div className="p-2 rounded-full hover:bg-black/10 cursor-pointer" style={{ backgroundColor: colors.grayLight }}>
                    <MoreVertical size={16} color={colors.gray} />
                  </div>
                </Dropdown.Trigger>
                <Dropdown.Popover
                  placement="bottom end"
                  shouldFlip
                  className="max-h-none! overflow-y-visible!"
                >
                  <Dropdown.Menu>
                  <Dropdown.Item id="copiar" textValue="Copiar link do questionário">
                      <div className="flex items-center gap-2" onClick={() => void handleCopiarLink(q)}>
                        <div className="p-2 rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                          <Copy className="size-4 shrink-0" />
                        </div>
                        <Label className="font-medium" style={{ color: colors.black }}>Copiar link do questionário</Label>
                      </div>
                    </Dropdown.Item>
                    {q.isFinalizado ? (
                      <Dropdown.Item id="ver" textValue="Ver relatório">
                        <div className="flex items-center gap-2" onClick={() => handleVerRelatorio(q)}>
                          <div className="p-2 rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                            <Eye className="size-4 shrink-0" />
                          </div>
                          <Label className="font-medium" style={{ color: colors.black }}>Ver relatório</Label>
                        </div>
                      </Dropdown.Item>
                    ) : null}
                    {q.ativo ? (
                      <Dropdown.Item id="apagar" textValue="Apagar relatório" variant="danger">
                        <div className="flex items-center gap-2" onClick={() => setConfirmTarget(q)}>
                          <div className="p-2 rounded-full" style={{ backgroundColor: colors.grayLight, color: colors.grayText }}>
                            <Trash2 className="size-4 shrink-0" />
                          </div>
                          <Label className="font-medium" style={{ color: colors.black }}>Apagar relatório</Label>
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
                            <Label className="font-medium" style={{ color: colors.black }}>Finalizar questionário</Label>
                            <span className="text-xs w-50" style={{ color: colors.grayMuted }}>
                              *Após finalizado o questionário não aceita mais respostas dos colaboradores (mas os dados ficam)
                            </span>
                          </div>
                        </div>
                      </Dropdown.Item>
                    ) : null}
                    
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </div>
          )
        })}
      </div>

      <AppConfirmModal
        isOpen={!!confirmTarget}
        onOpenChange={(open) => { if (!open) setConfirmTarget(null) }}
        icon={Trash2}
        title="Deletar relatório!"
        description={<>Atenção! Deletar um relatório é uma ação permanente, isso resulta que todos os dados associados serão excluídos.</>}
        confirmText="Deletar relatório"
        confirmStyle={{
          backgroundColor: '#A3211D',
          padding: '25px 20px',
          fontWeight: '400',
          width: '100%',
        }}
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
