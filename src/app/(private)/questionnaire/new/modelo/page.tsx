'use client'

import { colors } from '@/app/colors'
import AppLoading from '@/app/components/ui/appLoading'
import Button from '@/app/components/ui/appButton'
import { nextClient } from '@/app/service/nextClient'
import type {
  SubTemplateDepartamento,
  TemplateDepartamento,
  TemplateDepartamentoListResponse,
  TemplateDepartamentoOpcao,
} from '@/types/api/template-departamento'
import { toast } from '@heroui/react'
import { ArrowRight, Check, Plus, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  QUESTIONNAIRE_NEW_MODELO_KEY,
  type ModeloSelecionado,
} from '../constants'

function sortByOrdem<T extends { ordem: number | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
}

const TEMPLATE_MESCLA_SUB = /sa[uú]de.*hospitalar|hospitalar.*sa[uú]de/i

function templatePermiteMesclarSubTemplates(template: TemplateDepartamento | null): boolean {
  return template != null && TEMPLATE_MESCLA_SUB.test(template.nome)
}

function getAllOpcoesDoTemplate(
  template: TemplateDepartamento,
): TemplateDepartamentoOpcao[] {
  const byId = new Map<string, TemplateDepartamentoOpcao>()
  for (const op of sortByOrdem(template.opcoes)) {
    byId.set(op.id, op)
  }
  for (const sub of sortByOrdem(template.subTemplates)) {
    for (const op of sortByOrdem(sub.opcoes)) {
      byId.set(op.id, op)
    }
  }
  return sortByOrdem(Array.from(byId.values()))
}

function descricoesParaIds(
  template: TemplateDepartamento,
  descricoes: string[],
): Set<string> {
  const porNome = new Map(
    getAllOpcoesDoTemplate(template).map((op) => [op.nome, op.id]),
  )
  const ids = new Set<string>()
  for (const nome of descricoes) {
    const id = porNome.get(nome)
    if (id) ids.add(id)
  }
  return ids
}

function idsParaDescricoes(
  template: TemplateDepartamento,
  ids: Set<string>,
): string[] {
  return getAllOpcoesDoTemplate(template)
    .filter((op) => ids.has(op.id))
    .map((op) => op.nome)
}

function appendCustomOpcoesNoTemplate(
  template: TemplateDepartamento,
  customOpcoes: Array<{ id: string; nome: string; subTemplateId: string | null }>,
): TemplateDepartamento {
  if (!customOpcoes.length) return template

  const base: TemplateDepartamento = {
    ...template,
    opcoes: [...template.opcoes],
    subTemplates: template.subTemplates.map((s) => ({
      ...s,
      opcoes: [...s.opcoes],
    })),
  }
  for (const custom of customOpcoes) {
    const novaOpcao: TemplateDepartamentoOpcao = {
      id: custom.id,
      nome: custom.nome,
      ordem: 9999,
      templateDepartamentoId: custom.subTemplateId ? null : base.id,
      subTemplateDepartamentoId: custom.subTemplateId,
      createdAt: new Date().toISOString(),
      updatedAt: null,
      createdBy: null,
      updatedBy: null,
    }

    if (custom.subTemplateId) {
      const sub = base.subTemplates.find((s) => s.id === custom.subTemplateId)
      if (!sub) continue
      if (!sub.opcoes.some((o) => o.id === novaOpcao.id)) {
        sub.opcoes.push(novaOpcao)
      }
    } else if (!base.opcoes.some((o) => o.id === novaOpcao.id)) {
      base.opcoes.push(novaOpcao)
    }
  }

  return base
}

function getOpcoesMescladas(
  subs: SubTemplateDepartamento[],
  mescladosIds: Set<string>,
): TemplateDepartamentoOpcao[] {
  const byId = new Map<string, TemplateDepartamentoOpcao>()
  for (const sub of sortByOrdem(subs)) {
    if (!mescladosIds.has(sub.id)) continue
    for (const op of sortByOrdem(sub.opcoes)) {
      byId.set(op.id, op)
    }
  }
  return sortByOrdem(Array.from(byId.values()))
}

function getOpcoesParaExibir(
  template: TemplateDepartamento | null,
  subTemplateId: string | null,
  subTemplatesMesclados: Set<string>,
): TemplateDepartamentoOpcao[] {
  if (!template) return []
  if (template.subTemplates.length > 0) {
    if (
      templatePermiteMesclarSubTemplates(template) &&
      subTemplatesMesclados.size > 1
    ) {
      return getOpcoesMescladas(template.subTemplates, subTemplatesMesclados)
    }
    const sub =
      template.subTemplates.find((s) => s.id === subTemplateId) ??
      sortByOrdem(template.subTemplates)[0]
    return sub ? sortByOrdem(sub.opcoes) : []
  }
  return sortByOrdem(template.opcoes)
}

function SubTemplateTabCheckbox({
  checked,
  onToggle,
}: {
  checked: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[3px] border"
      style={{
        borderColor: checked ? '#047857' : '#d1d5db',
        backgroundColor: checked ? '#047857' : '#fff',
      }}
      aria-checked={checked}
      role="checkbox"
    >
      {checked ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : null}
    </button>
  )
}

const FONT_PANEL = 'text-[16px] font-semibold leading-snug'
const FONT_PANEL_BODY = 'text-[16px] leading-snug'
const FONT_SIDEBAR = 'text-[14px] font-semibold'

function OpcaoCheckbox({
  nome,
  checked,
  onToggle,
}: {
  nome: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex items-start gap-2.5 text-left ${FONT_PANEL_BODY} text-black cursor-pointer`}
    >
      <span
        className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border"
        style={{
          borderColor: checked ? '#047857' : '#d1d5db',
          backgroundColor: checked ? '#047857' : '#fff',
        }}
      >
        {checked ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : null}
      </span>
      <span>{nome}</span>
    </button>
  )
}

export default function EscolherModeloPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState<TemplateDepartamento[]>([])
  const [loading, setLoading] = useState(true)
  const [templateId, setTemplateId] = useState<string | null>(null)
  const [subTemplateId, setSubTemplateId] = useState<string | null>(null)
  const [subTemplatesMesclados, setSubTemplatesMesclados] = useState<Set<string>>(
    () => new Set(),
  )
  const [selectedOpcaoIds, setSelectedOpcaoIds] = useState<Set<string>>(new Set())
  const [showAddModal, setShowAddModal] = useState(false)
  const [novoDepartamento, setNovoDepartamento] = useState('')

  const templateAtivo = useMemo(
    () => templates.find((t) => t.id === templateId) ?? null,
    [templates, templateId],
  )

  const permiteMesclarSub = templatePermiteMesclarSubTemplates(templateAtivo)

  const opcoesAtivas = useMemo(
    () =>
      getOpcoesParaExibir(templateAtivo, subTemplateId, subTemplatesMesclados),
    [templateAtivo, subTemplateId, subTemplatesMesclados],
  )

  const subTemplatesOrdenados = useMemo(
    () => (templateAtivo ? sortByOrdem(templateAtivo.subTemplates) : []),
    [templateAtivo],
  )

  const columnsClass =
    subTemplatesOrdenados.length > 0 || opcoesAtivas.length > 12
      ? 'columns-1 gap-x-8 sm:columns-2 lg:columns-3'
      : 'columns-1 gap-x-8 sm:columns-2'

  const aplicarOpcoesPadrao = useCallback((opcoes: TemplateDepartamentoOpcao[]) => {
    setSelectedOpcaoIds(new Set(opcoes.map((o) => o.id)))
  }, [])

  const selecionarTemplate = useCallback(
    (template: TemplateDepartamento) => {
      setTemplateId(template.id)
      if (template.subTemplates.length > 0) {
        const primeiro = sortByOrdem(template.subTemplates)[0]
        const idPrimeiro = primeiro?.id ?? null
        const nextSubTemplatesMesclados = idPrimeiro ? new Set([idPrimeiro]) : new Set<string>()
        const nextSelectedOpcaoIds = new Set(
          (primeiro ? sortByOrdem(primeiro.opcoes) : []).map((o) => o.id),
        )

        setSubTemplateId(idPrimeiro)
        setSubTemplatesMesclados(nextSubTemplatesMesclados)
        setSelectedOpcaoIds(nextSelectedOpcaoIds)
      } else {
        const nextSelectedOpcaoIds = new Set(sortByOrdem(template.opcoes).map((o) => o.id))
        setSubTemplateId(null)
        setSubTemplatesMesclados(new Set())
        setSelectedOpcaoIds(nextSelectedOpcaoIds)
      }
    },
    [],
  )

  const visualizarSubTemplate = useCallback((sub: SubTemplateDepartamento) => {
    setSubTemplateId(sub.id)
  }, [])

  const selecionarSubTemplate = useCallback(
    (sub: SubTemplateDepartamento) => {
      setSubTemplateId(sub.id)
      setSubTemplatesMesclados(new Set([sub.id]))
      aplicarOpcoesPadrao(sortByOrdem(sub.opcoes))
    },
    [aplicarOpcoesPadrao],
  )

  const toggleSubTemplateMesclado = useCallback((sub: SubTemplateDepartamento) => {
    setSubTemplatesMesclados((prev) => {
      if (prev.has(sub.id)) {
        if (prev.size <= 1) return prev
        const next = new Set(prev)
        next.delete(sub.id)
        const idsRemover = new Set(sub.opcoes.map((o) => o.id))
        setSelectedOpcaoIds((sel) => {
          const n = new Set(sel)
          idsRemover.forEach((id) => n.delete(id))
          return n
        })
        return next
      }
      const next = new Set(prev)
      next.add(sub.id)
      setSelectedOpcaoIds((sel) => {
        const n = new Set(sel)
        sortByOrdem(sub.opcoes).forEach((o) => n.add(o.id))
        return n
      })
      return next
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await nextClient<TemplateDepartamentoListResponse>(
          '/api/template-departamento',
        )
        if (cancelled || !res?.success || !Array.isArray(res.data)) return

        const ordenados = sortByOrdem(res.data)
        setTemplates(ordenados)

        const savedRaw = sessionStorage.getItem(QUESTIONNAIRE_NEW_MODELO_KEY)
        if (savedRaw) {
          try {
            const saved = JSON.parse(savedRaw) as ModeloSelecionado
            const templateBase = ordenados.find((t) => t.id === saved.templateId)
            const template = templateBase
              ? appendCustomOpcoesNoTemplate(templateBase, saved.customOpcoes ?? [])
              : null
            if (template) {
              setTemplates((prev) =>
                prev.map((t) => (t.id === template.id ? template : t)),
              )
              setTemplateId(template.id)
              const mescla = templatePermiteMesclarSubTemplates(template)
              if (template.subTemplates.length > 0 && saved.subTemplateId) {
                setSubTemplateId(saved.subTemplateId)
              } else if (template.subTemplates.length > 0) {
                const primeiro = sortByOrdem(template.subTemplates)[0]
                setSubTemplateId(primeiro?.id ?? null)
              } else {
                setSubTemplateId(null)
              }
              if (
                mescla &&
                saved.subTemplateIdsMesclados &&
                saved.subTemplateIdsMesclados.length > 0
              ) {
                setSubTemplatesMesclados(new Set(saved.subTemplateIdsMesclados))
              } else if (template.subTemplates.length > 0) {
                const id =
                  saved.subTemplateId ??
                  sortByOrdem(template.subTemplates)[0]?.id ??
                  null
                setSubTemplatesMesclados(id ? new Set([id]) : new Set())
              } else {
                setSubTemplatesMesclados(new Set())
              }
              if (saved.descricoes?.length) {
                setSelectedOpcaoIds(descricoesParaIds(template, saved.descricoes))
              } else {
                const legado = saved as ModeloSelecionado & { opcaoIds?: string[] }
                if (legado.opcaoIds?.length) {
                  setSelectedOpcaoIds(new Set(legado.opcaoIds))
                }
              }
              return
            }
          } catch {
            // ignora JSON inválido
          }
        }

        if (ordenados[0]) selecionarTemplate(ordenados[0])
      } catch (error) {
        console.error(error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [selecionarTemplate])

  function toggleOpcao(id: string) {
    setSelectedOpcaoIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleConfirmar() {
    if (!templateAtivo) return

    if (selectedOpcaoIds.size === 0) {
      toast.warning('Selecione pelo menos um departamento.')
      return
    }

    const sub =
      subTemplatesOrdenados.find((s) => s.id === subTemplateId) ?? null

    const customOpcoes = getAllOpcoesDoTemplate(templateAtivo)
      .filter((op) => op.id.startsWith('custom-'))
      .map((op) => ({
        id: op.id,
        nome: op.nome,
        subTemplateId: op.subTemplateDepartamentoId,
      }))

    const payload: ModeloSelecionado = {
      templateId: templateAtivo.id,
      templateNome: templateAtivo.nome,
      subTemplateId: sub?.id ?? null,
      subTemplateNome: sub?.nome ?? null,
      ...(permiteMesclarSub && subTemplatesMesclados.size > 0
        ? { subTemplateIdsMesclados: Array.from(subTemplatesMesclados) }
        : {}),
      descricoes: idsParaDescricoes(templateAtivo, selectedOpcaoIds),
      ...(customOpcoes.length > 0 ? { customOpcoes } : {}),
    }

    sessionStorage.setItem(QUESTIONNAIRE_NEW_MODELO_KEY, JSON.stringify(payload))
    router.push('/questionnaire/new/preview')
  }

  function handleAdicionarNovo() {
    setNovoDepartamento('')
    setShowAddModal(true)
  }

  function handleSalvarNovoDepartamento() {
    const nome = novoDepartamento.trim()
    if (!nome || !templateAtivo) return

    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const createdAt = new Date().toISOString()
    const novo: TemplateDepartamentoOpcao = {
      id,
      nome,
      ordem: 0,
      templateDepartamentoId:
        subTemplatesOrdenados.length > 0 ? null : templateAtivo.id,
      subTemplateDepartamentoId:
        subTemplatesOrdenados.length > 0 ? subTemplateId : null,
      createdAt,
      updatedAt: null,
      createdBy: null,
      updatedBy: null,
    }

    setTemplates((prev) =>
      prev.map((t) => {
        if (t.id !== templateAtivo.id) return t

        if (t.subTemplates.length > 0) {
          const subId =
            subTemplateId ?? sortByOrdem(t.subTemplates)[0]?.id ?? null
          if (!subId) return t

          return {
            ...t,
            subTemplates: t.subTemplates.map((sub) => {
              if (sub.id !== subId) return sub
              const proximaOrdem =
                (sub.opcoes.length
                  ? Math.max(...sub.opcoes.map((o) => o.ordem ?? 0))
                  : 0) + 1
              return {
                ...sub,
                opcoes: [...sub.opcoes, { ...novo, ordem: proximaOrdem }],
              }
            }),
          }
        }

        const proximaOrdem =
          (t.opcoes.length
            ? Math.max(...t.opcoes.map((o) => o.ordem ?? 0))
            : 0) + 1
        return {
          ...t,
          opcoes: [...t.opcoes, { ...novo, ordem: proximaOrdem }],
        }
      }),
    )

    setSelectedOpcaoIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      return next
    })

    setShowAddModal(false)
    setNovoDepartamento('')
    toast.success('Departamento adicionado com sucesso')
  }

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-white">
      <div className="mx-auto max-w-[1300px] px-6 py-6">
        {loading ? (
          <AppLoading
            text="Carregando modelos..."
            className="flex min-h-[min(70vh,520px)] w-full items-center justify-center gap-2"
            iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
          />
        ) : (
          <>
            <div className="mb-8 flex w-full flex-col text-start">
              <img className="mb-1 h-[34px] w-[34px]" src="/betaProfileMan2.png" alt="" />
              <h1 className="text-[32px] font-bold leading-tight" style={{ color: colors.black }}>
                Escolha um modelo ou personalize
              </h1>
              <p
                className="mt-2 max-w-[720px] text-[16px] leading-snug"
                style={{ color: colors.gray }}
              >
                Selecione abaixo o que vai fazer parte da seção &apos;Situação contratual&apos; onde
                seus Colaboradores responderão em que departamento trabalham.
              </p>
            </div>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              <aside className="flex w-full shrink-0 flex-col gap-2 lg:w-[220px]">
                {templates.map((template) => {
                  const ativo = template.id === templateId
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => selecionarTemplate(template)}
                      className={`flex h-11 items-center justify-between rounded-[10px] border px-4 text-left ${FONT_SIDEBAR} transition-colors cursor-pointer ${ativo ? 'border-transparent text-white' : 'border-[#e5e7eb] bg-white text-black'
                        }`}
                      style={ativo ? { backgroundColor: '#047857' } : undefined}
                    >
                      <span className="truncate">{template.nome}</span>
                      {ativo ? <Check className="h-4 w-4 shrink-0 text-white" strokeWidth={2.5} /> : null}
                    </button>
                  )
                })}
              </aside>

              <div className="min-w-0 flex-1">
                <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-6">
                  {templateAtivo ? (
                    <>
                      {subTemplatesOrdenados.length > 0 ? (
                        <div className="mb-6 flex flex-wrap items-end gap-6 border-b border-[#e5e7eb]">
                          {subTemplatesOrdenados.map((sub) => {
                            const abaAtiva = sub.id === subTemplateId
                            const mesclado = permiteMesclarSub
                              ? subTemplatesMesclados.has(sub.id)
                              : abaAtiva
                            return (
                              <div
                                key={sub.id}
                                className={`-mb-px flex items-center gap-2 border-b-[3px] pb-3 ${FONT_PANEL} ${abaAtiva
                                  ? 'border-black text-black'
                                  : 'border-transparent text-[#6b7280]'
                                  }`}
                              >
                                <SubTemplateTabCheckbox
                                  checked={mesclado}
                                  onToggle={() =>
                                    permiteMesclarSub
                                      ? toggleSubTemplateMesclado(sub)
                                      : selecionarSubTemplate(sub)
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    permiteMesclarSub
                                      ? visualizarSubTemplate(sub)
                                      : selecionarSubTemplate(sub)
                                  }
                                  className="cursor-pointer p-0 leading-none"
                                >
                                  {sub.nome}
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <div className={`mb-6 inline-block border-b-2 border-black pb-1 ${FONT_PANEL} text-black`}>
                          {templateAtivo.nome}
                        </div>
                      )}

                      {opcoesAtivas.length === 0 ? (
                        <p className="mb-3 text-[14px]" style={{ color: colors.grayMuted }}>
                          Nenhuma opção disponível para este modelo.
                        </p>
                      ) : null}

                      <div className={columnsClass}>
                        {opcoesAtivas.map((opcao) => (
                          <div key={opcao.id} className="mb-2 break-inside-avoid">
                            <OpcaoCheckbox
                              nome={opcao.nome}
                              checked={selectedOpcaoIds.has(opcao.id)}
                              onToggle={() => toggleOpcao(opcao.id)}
                            />
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={handleAdicionarNovo}
                          className={`mt-1 break-inside-avoid rounded-[8px] border px-4 py-2 ${FONT_PANEL} cursor-pointer`}
                          style={{ borderColor: colors.blueButton, color: colors.blueButton }}
                        >
                          Adicionar novo 👋
                        </button>
                      </div>
                    </>
                  ) : null}
                </div>

                <Button
                  text="Selecionar modelo"
                  icon={ArrowRight}
                  iconPosition="right"
                  onPress={handleConfirmar}
                  className={`mt-3 h-[46px] min-w-[180px] px-6 ${FONT_PANEL} cursor-pointer`}
                  style={{ backgroundColor: colors.blueButton }}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {showAddModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="relative w-full max-w-[380px] rounded-[14px] bg-white px-4 pb-4 pt-7 shadow-xl sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute right-3 top-3 rounded p-1 text-[#8f8f8f] transition-colors hover:bg-neutral-100 hover:text-black cursor-pointer"
              aria-label="Fechar modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f5f5]">
              <Plus className="h-5 w-5 text-[#8f8f8f]" />
            </div>

            <h3 className="text-[30px] font-semibold leading-none text-black mt-3">
              Adicionar novo 👋
            </h3>
            <p className="mt-2 text-[14px] leading-tight" style={{ color: colors.gray }}>
              Adicione agora o nome do departamento a fazer parte da lista.
            </p>

            <label className="mb-2 mt-3 block text-[13px] font-semibold text-black">
              Nome do departamento
            </label>
            <input
              type="text"
              value={novoDepartamento}
              onChange={(e) => setNovoDepartamento(e.target.value)}
              placeholder="Nome do departamento"
              className="h-11 w-full rounded-[10px] border px-4 text-[16px] text-black placeholder:text-[#9ca3af] outline-none focus-visible:ring-2 focus-visible:ring-black/10"
              style={{ borderColor: colors.blueButton }}
            />

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleSalvarNovoDepartamento}
                disabled={!novoDepartamento.trim()}
                className="h-11 flex-1 rounded-[8px] bg-black text-[16px] font-semibold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
