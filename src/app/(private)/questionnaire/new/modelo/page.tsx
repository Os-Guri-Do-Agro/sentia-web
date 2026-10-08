'use client'

import { colors } from '@/app/colors'
import AppLoading from '@/app/components/ui/appLoading'
import AppCheckbox from '@/app/components/ui/appCheckbox'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import Button from '@/app/components/ui/appButton'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import { extrairData } from '@/utils/extrairData'
import type {
  SubTemplateDepartamento,
  TemplateDepartamento,
  TemplateDepartamentoListResponse,
  TemplateDepartamentoOpcao,
} from '@/types/api/template-departamento'
import { toast } from '@heroui/react'
import { Check, Plus, Trash2, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  QUESTIONNAIRE_NEW_MODELO_KEY,
  type ModeloSelecionado,
} from '../constants'

function sortByOrdem<T extends { ordem: number | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
}

function idsMarcados(opcoes: TemplateDepartamentoOpcao[]): Set<string> {
  return new Set(opcoes.filter((op) => op.marcada === true).map((op) => op.id))
}

/** Personalizado do escopo logado. Global tem os dois nulos e não pode ser excluído. */
function templateEhPersonalizado(template: {
  empresaId?: string | null
  centroCustoId?: string | null
}): boolean {
  return Boolean(template.empresaId || template.centroCustoId)
}

const TEMPLATE_MESCLA_SUB = /sa[uú]de.*hospitalar|hospitalar.*sa[uú]de/i

function templatePermiteMesclarSubTemplates(template: TemplateDepartamento | null): boolean {
  return template != null && TEMPLATE_MESCLA_SUB.test(template.nome)
}

function getAllOpcoesDoTemplate(
  template: TemplateDepartamento,
): TemplateDepartamentoOpcao[] {
  const byId = new Map<string, TemplateDepartamentoOpcao>()
  for (const op of sortByOrdem(template.opcoes ?? [])) {
    byId.set(op.id, op)
  }
  for (const sub of sortByOrdem(template.subTemplates ?? [])) {
    for (const op of sortByOrdem(sub.opcoes ?? [])) {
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

/** Nomes marcados na tela, na ordem exibida. Inclui os de outras abas que continuam selecionados. */
function nomesOpcoesSelecionadas(
  template: TemplateDepartamento,
  visiveis: TemplateDepartamentoOpcao[],
  ids: Set<string>,
): string[] {
  const nomePorId = new Map<string, string>()
  for (const op of [...getAllOpcoesDoTemplate(template), ...visiveis]) {
    const nome = op.nome?.trim()
    if (op.id && nome && ids.has(op.id)) nomePorId.set(op.id, nome)
  }

  const idsNaTela = visiveis.filter((op) => ids.has(op.id)).map((op) => op.id)
  const idsForaDaTela = [...nomePorId.keys()].filter((id) => !idsNaTela.includes(id))

  return [...idsNaTela, ...idsForaDaTela]
    .map((id) => nomePorId.get(id) ?? '')
    .filter(Boolean)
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
    <AppCheckbox
      size="sm"
      checked={checked}
      onChange={onToggle}
      onClick={(event) => event.stopPropagation()}
    />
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
      <AppCheckbox size="sm" checked={checked} readOnly className="mt-0.5" />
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
  const [salvandoDepartamento, setSalvandoDepartamento] = useState(false)
  const [showSalvarModelo, setShowSalvarModelo] = useState(false)
  const [nomeModelo, setNomeModelo] = useState('')
  const [opcoesParaSalvar, setOpcoesParaSalvar] = useState<string[]>([])
  const [salvandoModelo, setSalvandoModelo] = useState(false)
  const [excluirTarget, setExcluirTarget] = useState<TemplateDepartamento | null>(null)
  const [continuando, setContinuando] = useState(false)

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
    setSelectedOpcaoIds(idsMarcados(opcoes))
  }, [])

  const selecionarTemplate = useCallback(
    (template: TemplateDepartamento) => {
      setTemplateId(template.id)
      if (template.subTemplates.length > 0) {
        const primeiro = sortByOrdem(template.subTemplates)[0]
        const idPrimeiro = primeiro?.id ?? null
        const nextSubTemplatesMesclados = idPrimeiro ? new Set([idPrimeiro]) : new Set<string>()
        const nextSelectedOpcaoIds = idsMarcados(
          primeiro ? sortByOrdem(primeiro.opcoes) : [],
        )

        setSubTemplateId(idPrimeiro)
        setSubTemplatesMesclados(nextSubTemplatesMesclados)
        setSelectedOpcaoIds(nextSelectedOpcaoIds)
      } else {
        const nextSelectedOpcaoIds = idsMarcados(sortByOrdem(template.opcoes ?? []))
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
        sortByOrdem(sub.opcoes).forEach((o) => {
          if (o.marcada === true) n.add(o.id)
        })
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

        const lista = res.data
        setTemplates(lista)

        const savedRaw = sessionStorage.getItem(QUESTIONNAIRE_NEW_MODELO_KEY)
        if (savedRaw) {
          try {
            const saved = JSON.parse(savedRaw) as ModeloSelecionado
            const templateBase = lista.find((t) => t.id === saved.templateId)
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

        if (lista[0]) selecionarTemplate(lista[0])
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

  function montarModeloSelecionado(): ModeloSelecionado | null {
    if (!templateAtivo) return null

    if (selectedOpcaoIds.size === 0) {
      toast.warning('Selecione pelo menos um departamento.')
      return null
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

    return {
      templateId: templateAtivo.id,
      templateNome: templateAtivo.nome,
      subTemplateId: sub?.id ?? null,
      subTemplateNome: sub?.nome ?? null,
      ...(permiteMesclarSub && subTemplatesMesclados.size > 0
        ? { subTemplateIdsMesclados: Array.from(subTemplatesMesclados) }
        : {}),
      descricoes: nomesOpcoesSelecionadas(templateAtivo, opcoesAtivas, selectedOpcaoIds),
      ...(customOpcoes.length > 0 ? { customOpcoes } : {}),
    }
  }

  function irParaPreview(payload: ModeloSelecionado) {
    sessionStorage.setItem(QUESTIONNAIRE_NEW_MODELO_KEY, JSON.stringify(payload))
    router.push('/questionnaire/new/preview')
  }

  async function handleConfirmar() {
    if (continuando) return
    const payload = montarModeloSelecionado()
    if (!payload || !templateAtivo) return

    if (templateEhPersonalizado(templateAtivo)) {
      const idsDoModelo = new Set(
        getAllOpcoesDoTemplate(templateAtivo).map((op) => op.id),
      )
      const opcaoIds = [...selectedOpcaoIds].filter(
        (id) => idsDoModelo.has(id) && !id.startsWith('custom-'),
      )
      setContinuando(true)
      try {
        await nextClient(
          `/api/template-departamento/personalizado/${encodeURIComponent(templateAtivo.id)}/marcadas`,
          {
            method: 'PUT',
            body: JSON.stringify({ opcaoIds }),
          },
        )
      } catch (error) {
        toast.danger(
          error instanceof NextClientError
            ? error.message
            : 'Não foi possível salvar os departamentos marcados.',
        )
        setContinuando(false)
        return
      }
      setContinuando(false)
    }

    irParaPreview(payload)
  }

  function handleAbrirSalvarModelo() {
    if (!templateAtivo) return
    const selecionadas = nomesOpcoesSelecionadas(
      templateAtivo,
      opcoesAtivas,
      selectedOpcaoIds,
    )
    if (selecionadas.length === 0) {
      toast.warning('Selecione pelo menos um departamento.')
      return
    }
    setOpcoesParaSalvar(selecionadas)
    setNomeModelo('')
    setShowSalvarModelo(true)
  }

  async function handleSalvarModeloEContinuar() {
    const nome = nomeModelo.trim()
    if (!nome || salvandoModelo || !templateAtivo) return

    const selecionadas = opcoesParaSalvar.length
      ? opcoesParaSalvar
      : nomesOpcoesSelecionadas(templateAtivo, opcoesAtivas, selectedOpcaoIds)
    if (selecionadas.length === 0) {
      toast.warning('Selecione pelo menos um departamento.')
      return
    }

    const sub =
      subTemplatesOrdenados.find((s) => s.id === subTemplateId) ?? null
    const customOpcoes = getAllOpcoesDoTemplate(templateAtivo)
      .filter((op) => op.id.startsWith('custom-') && selectedOpcaoIds.has(op.id))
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
      descricoes: selecionadas,
      ...(customOpcoes.length > 0 ? { customOpcoes } : {}),
    }

    if (nome.length > 200) {
      toast.warning('O nome do modelo deve ter no máximo 200 caracteres.')
      return
    }

    const opcoes = selecionadas.map((descricao, index) => ({
      nome: descricao.trim(),
      ordem: index + 1,
    }))
    if (opcoes.some((op) => !op.nome || op.nome.length > 200)) {
      toast.warning('Cada departamento deve ter um nome de até 200 caracteres.')
      return
    }

    setSalvandoModelo(true)
    try {
      await nextClient('/api/template-departamento/personalizado', {
        method: 'POST',
        body: JSON.stringify({ nome, opcoes }),
      })
      setShowSalvarModelo(false)
      irParaPreview(payload)
    } catch (error) {
      toast.danger(
        error instanceof NextClientError
          ? error.message
          : 'Não foi possível salvar o modelo.',
      )
    } finally {
      setSalvandoModelo(false)
    }
  }

  async function handleExcluirModelo() {
    if (!excluirTarget) return
    const id = excluirTarget.id
    try {
      await nextClient(
        `/api/template-departamento/personalizado/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      )
      const restantes = templates.filter((t) => t.id !== id)
      setTemplates(restantes)
      if (templateId === id) {
        if (restantes[0]) selecionarTemplate(restantes[0])
        else {
          setTemplateId(null)
          setSubTemplateId(null)
          setSubTemplatesMesclados(new Set())
          setSelectedOpcaoIds(new Set())
        }
      }
      toast.success('Modelo apagado.')
    } catch (error) {
      toast.danger(
        error instanceof NextClientError
          ? error.message
          : 'Não foi possível excluir o modelo.',
      )
      throw error
    }
  }

  function handleAdicionarNovo() {
    setNovoDepartamento('')
    setShowAddModal(true)
  }

  async function incluirOpcaoPersonalizada(nome: string) {
    if (!templateAtivo || salvandoDepartamento) return
    const templateIdAtual = templateAtivo.id
    const nomesMarcados = new Set(
      (templateAtivo.opcoes ?? [])
        .filter((op) => selectedOpcaoIds.has(op.id))
        .map((op) => op.nome.trim().toLowerCase()),
    )
    nomesMarcados.add(nome.toLowerCase())

    setSalvandoDepartamento(true)
    try {
      const raw = await nextClient<unknown>(
        `/api/template-departamento/personalizado/${encodeURIComponent(templateIdAtual)}/opcoes`,
        {
          method: 'POST',
          body: JSON.stringify({ nome }),
        },
      )
      const data = extrairData(raw)
      const template =
        data &&
          typeof data === 'object' &&
          'opcoes' in data &&
          Array.isArray((data as TemplateDepartamento).opcoes)
          ? (data as TemplateDepartamento)
          : null
      const opcao =
        !template &&
          data &&
          typeof data === 'object' &&
          typeof (data as TemplateDepartamentoOpcao).id === 'string' &&
          typeof (data as TemplateDepartamentoOpcao).nome === 'string'
          ? (data as TemplateDepartamentoOpcao)
          : null

      if (template) {
        const opcoes = template.opcoes ?? []
        setTemplates((prev) =>
          prev.map((t) =>
            t.id !== templateIdAtual
              ? t
              : {
                ...t,
                ...template,
                id: t.id,
                nome: t.nome,
                empresaId: template.empresaId ?? t.empresaId,
                centroCustoId: template.centroCustoId ?? t.centroCustoId,
                opcoes,
                subTemplates: template.subTemplates ?? t.subTemplates,
              },
          ),
        )
        setSelectedOpcaoIds(
          new Set(
            opcoes
              .filter((op) => nomesMarcados.has(op.nome.trim().toLowerCase()))
              .map((op) => op.id),
          ),
        )
      } else if (opcao) {
        setTemplates((prev) =>
          prev.map((t) => {
            if (t.id !== templateIdAtual) return t
            if (t.opcoes.some((item) => item.id === opcao.id)) return t
            return { ...t, opcoes: [...t.opcoes, opcao] }
          }),
        )
        setSelectedOpcaoIds((prev) => {
          const next = new Set(prev)
          next.add(opcao.id)
          return next
        })
      } else {
        throw new Error('Não foi possível incluir o departamento.')
      }

      setShowAddModal(false)
      setNovoDepartamento('')
      toast.success('Departamento adicionado com sucesso')
    } catch (error) {
      toast.danger(
        error instanceof NextClientError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Não foi possível incluir o departamento.',
      )
    } finally {
      setSalvandoDepartamento(false)
    }
  }

  function handleSalvarNovoDepartamento() {
    const nome = novoDepartamento.trim()
    if (!nome || !templateAtivo || salvandoDepartamento) return
    if (templateEhPersonalizado(templateAtivo)) {
      void incluirOpcaoPersonalizada(nome)
      return
    }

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
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1300px] flex-col px-6 py-6">
        {loading ? (
          <AppLoading
            text="Carregando modelos..."
            className="flex min-h-[min(70vh,520px)] w-full items-center justify-center gap-2"
            iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
          />
        ) : (
          <>
            <div className="mb-8 flex w-full shrink-0 flex-col text-start">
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
            <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-10">
              <aside className="flex min-h-0 w-full shrink-0 flex-col gap-2 overflow-y-auto pr-3 lg:mr-2 lg:w-[220px]">
                {templates.map((template) => {
                  const ativo = template.id === templateId
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => selecionarTemplate(template)}
                      className={`flex h-11 shrink-0 items-center justify-between rounded-[10px] border px-4 text-left ${FONT_SIDEBAR} transition-colors cursor-pointer ${ativo ? 'border-transparent text-white' : 'border-[#e5e7eb] bg-white text-black'
                        }`}
                      style={ativo ? { backgroundColor: '#047857' } : undefined}
                    >
                      <span className="truncate">{template.nome}</span>
                      {ativo ? <Check className="h-4 w-4 shrink-0 text-white" strokeWidth={2.5} /> : null}
                    </button>
                  )
                })}
              </aside>

              <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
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

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    text={continuando ? 'Continuando...' : 'Continuar'}
                    loading={continuando}
                    onPress={() => void handleConfirmar()}
                    className={`h-[46px] min-w-[140px] px-6 ${FONT_PANEL} cursor-pointer`}
                    style={{ backgroundColor: colors.blueButton }}
                  />
                  {templateAtivo && !templateEhPersonalizado(templateAtivo) ? (
                    <button
                      type="button"
                      onClick={handleAbrirSalvarModelo}
                      className={`h-[46px] min-w-[140px] rounded-[8px] border bg-white px-6 ${FONT_PANEL} cursor-pointer`}
                      style={{ borderColor: colors.blueButton, color: colors.blueButton }}
                    >
                      Salvar modelo
                    </button>
                  ) : null}
                  {templateAtivo && templateEhPersonalizado(templateAtivo) ? (
                    <button
                      type="button"
                      onClick={() => setExcluirTarget(templateAtivo)}
                      className={`inline-flex h-[46px] items-center gap-2 rounded-[8px] border border-black bg-white px-4 ${FONT_PANEL} cursor-pointer text-black`}
                    >
                      Apagar modelo
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {showAddModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => {
            if (!salvandoDepartamento) setShowAddModal(false)
          }}
        >
          <div
            className="relative w-full max-w-[380px] rounded-[14px] bg-white px-4 pb-4 pt-7 shadow-xl sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                if (!salvandoDepartamento) setShowAddModal(false)
              }}
              disabled={salvandoDepartamento}
              className="absolute right-3 top-3 rounded p-1 text-[#8f8f8f] transition-colors hover:bg-neutral-100 hover:text-black cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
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
              maxLength={200}
              disabled={salvandoDepartamento}
              className="h-11 w-full rounded-[10px] border px-4 text-[16px] text-black placeholder:text-[#9ca3af] outline-none focus-visible:ring-2 focus-visible:ring-black/10"
              style={{ borderColor: colors.blueButton }}
            />

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleSalvarNovoDepartamento}
                disabled={!novoDepartamento.trim() || salvandoDepartamento}
                className="h-11 flex-1 rounded-[8px] bg-black text-[16px] font-semibold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              >
                {salvandoDepartamento ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showSalvarModelo ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => {
            if (!salvandoModelo) setShowSalvarModelo(false)
          }}
        >
          <div
            className="relative w-full max-w-[380px] rounded-[14px] bg-white px-4 pb-4 pt-7 shadow-xl sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowSalvarModelo(false)}
              disabled={salvandoModelo}
              className="absolute right-3 top-3 rounded p-1 text-[#8f8f8f] transition-colors hover:bg-neutral-100 hover:text-black cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Fechar modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f5f5]">
              <Plus className="h-5 w-5 text-[#8f8f8f]" />
            </div>

            <h3 className="mt-3 text-[30px] font-semibold leading-none text-black">
              Salvar modelo
            </h3>
            <p className="mt-2 text-[14px] leading-tight" style={{ color: colors.gray }}>
              Adicione o nome do novo modelo.
              <br />
              <div className="text-[14px]" style={{ color: colors.black }}>* Esse modelo passará a constar na lista futuramente.</div>
            </p>

            <label className="mb-2 mt-3 block text-[13px] font-semibold text-black">
              Nome do novo modelo
            </label>
            <input
              type="text"
              value={nomeModelo}
              onChange={(e) => setNomeModelo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleSalvarModeloEContinuar()
              }}
              placeholder="Nome do modelo"
              maxLength={200}
              disabled={salvandoModelo}
              className="h-11 w-full rounded-[10px] border px-4 text-[16px] text-black placeholder:text-[#9ca3af] outline-none focus-visible:ring-2 focus-visible:ring-black/10 disabled:opacity-60"
              style={{ borderColor: colors.blueButton }}
            />

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => void handleSalvarModeloEContinuar()}
                disabled={!nomeModelo.trim() || salvandoModelo}
                className="h-11 flex-1 rounded-[8px] bg-black text-[16px] font-semibold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              >
                {salvandoModelo ? 'Salvando...' : 'Salvar e continuar'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <AppConfirmModal
        isOpen={Boolean(excluirTarget)}
        onOpenChange={(open) => {
          if (!open) setExcluirTarget(null)
        }}
        icon={Trash2}
        title="Apagar modelo?"
        description={
          <>
            Deseja apagar este modelo personalizado?
            <br />
            Esta ação é permanente
          </>
        }
        confirmText="Apagar"
        pendingText="Apagando..."
        confirmStyle={{ backgroundColor: '#C62828', padding: '24px' }}
        onConfirm={handleExcluirModelo}
      />
    </div>
  )
}
