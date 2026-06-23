'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { nextClient } from '@/app/service/nextClient'
import { colors } from '@/app/colors'
import { ArrowLeft, Check, Clock, Loader2, Pencil, Search, Trash2, X } from 'lucide-react'
import { Avatar, toast } from '@heroui/react'
import { useCookies } from 'react-cookie'
import { getUserClaimsFromToken, initialsFromName } from '@/app/service/decodeJwtPayload'
import { privateHomePathForToken } from '@/app/service/auth'
import type { Secao } from '@/types/models/secao'
import type { Pergunta } from '@/types/models/pergunta'
import type { Alternativa } from '@/types/models/alternativa'
import { sortAlternativas, sortByOrdem } from '@/app/components/questionario/questionarioRespostaUtils'
import PerguntaField from '@/app/components/questionario/perguntaField'
import Button from '@/app/components/ui/appButton'
import PerguntaSentimentoHoje from '@/app/components/questionario/tipoPerguntas/perguntaSentimentoHoje'
import { SENTIMENTO_HOJE_LABELS } from '@/app/components/questionario/tipoPerguntas/sentimentoHoje'
import Image from 'next/image'
import materialIconNames from '@/icons/icones.json'
import {
  formatReferenciaIconeMaterial,
  materialIconClassName,
  MATERIAL_ICON_STYLES,
  parseReferenciaIconeMaterial,
  type MaterialIconStyleId,
} from '@/app/components/questionario/secaoIconeMaterial'

const MATERIAL_ICON_LIST = materialIconNames as string[]
const MATERIAL_ICONS_PAGE_SIZE = 30
const MATERIAL_ICONS_PAGE_SIZE_INCREMENT = 80

type QuestionarioPreviewPayload = {
  id?: string
  titulo?: string
  questionario?: { titulo?: string }
  secoes?: Secao[]
  secaos?: Secao[]
  data?: {
    id?: string
    titulo?: string
    questionario?: { titulo?: string }
    secoes?: Secao[]
    secaos?: Secao[]
  }
}

function sanitizeSvg(svg: string) {
  return svg
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}

function normalizeSvgMarkup(svg: string) {
  return sanitizeSvg(svg)
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .trim()
}

function normalizeTipo(tipo: string | null | undefined): string {
  return String(tipo ?? '').trim().toLowerCase().replace(/[\s_-]/g, '')
}

type EditTarget =
  | { kind: 'title' }
  | { kind: 'pergunta'; secaoId: string; perguntaId: string }
  | { kind: 'alternativa'; secaoId: string; perguntaId: string; alternativaId: string }

type EditableAlternativa = Alternativa & { id: string }
type EditablePergunta = Pergunta & { id: string; alternativas?: EditableAlternativa[] }
type EditableSecao = Secao & { id: string; perguntas?: EditablePergunta[] }
type CreateSectionForm = {
  nome: string
  descricao: string
  ordem: string
  icone: string
  iconeEstilo: MaterialIconStyleId
}
type CreateQuestionForm = {
  secaoId: string
  perguntaId?: string
  descricao: string
  ordem: string
  tipo: string
  colWidth: string
  subTitulo: string
  maxLength: string
}
type QuestionAlternativeFormItem = {
  id: string
  descricao: string
  ordem: string
  score: string
}

const QUESTION_TYPE_OPTIONS = [
  { value: 'radio', label: 'Radio', tipo: 'radio' },
  { value: 'sugestao', label: 'Sugestão', tipo: 'sugestao' },
  { value: 'departamento', label: 'Departamento', tipo: 'departamento' },
  { value: 'sentimentoHoje', label: 'Sentimento Hoje', tipo: 'sentimentoHoje' },
] as const

function tipoApiFromSelect(selectValue: string): string {
  const opt = QUESTION_TYPE_OPTIONS.find((o) => o.value === selectValue)
  return opt?.tipo ?? selectValue
}

function sanitizeOrdemIntInput(raw: string): string {
  if (raw === '') return ''
  const digits = raw.replace(/\D/g, '')
  if (digits === '') return ''
  return String(parseInt(digits, 10))
}

/** 5 níveis alinhados aos ícones em PerguntaSentimentoHoje (Angry → Laugh). */
const SENTIMENTO_HOJE_ALTERNATIVAS_API: { descricao: string; score?: number | null; ordem: number }[] =
  SENTIMENTO_HOJE_LABELS.map((descricao, i) => ({
    descricao: i === 4 ? 'Muito Bem' : descricao,
    score: null,
    ordem: i + 1,
  }))

function alternativasSentimentoParaPreview(pergunta: Pergunta): Alternativa[] {
  const alts = pergunta.alternativas ?? []
  if (alts.length > 0) return sortAlternativas(alts as Alternativa[])
  return SENTIMENTO_HOJE_ALTERNATIVAS_API.map((row, i) => ({
    id: `__preview-sentimento-${pergunta.id}-${i}`,
    descricao: row.descricao,
    perguntaId: pergunta.id,
    score: row.score ?? null,
    ordem: row.ordem,
    createdAt: new Date(),
    updatedAt: null,
    createdBy: null,
    updatedBy: null,
  }))
}

function normalizePreviewPayload(raw: unknown): { id: string | null; titulo: string; secoes: Secao[] } {
  const p = (raw ?? {}) as QuestionarioPreviewPayload
  const root = (p.data ?? p) as QuestionarioPreviewPayload['data'] & QuestionarioPreviewPayload
  const id = typeof root.id === 'string' && root.id.trim() ? root.id.trim() : null
  const secoesRaw = Array.isArray(root.secaos)
    ? root.secaos
    : Array.isArray(root.secoes)
      ? root.secoes
      : []
  const secoes = sortByOrdem(secoesRaw)
  const titulo =
    root.titulo?.trim() ||
    root.questionario?.titulo?.trim() ||
    secoes[0]?.questionario?.titulo?.trim() ||
    'Prévia questionário'
  return { id, titulo, secoes }
}

export default function QuestionarioPreviewPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const readonlyMode = searchParams.get('readonly') === '1'
  const [cookies] = useCookies(['token'])
  const [titulo, setTitulo] = useState('Prévia questionário')
  const [questionarioId, setQuestionarioId] = useState<string | null>(null)
  const [secoes, setSecoes] = useState<EditableSecao[]>([])
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null)
  const [draftValue, setDraftValue] = useState('')
  const [showCreateSectionModal, setShowCreateSectionModal] = useState(false)
  const [sectionModalMode, setSectionModalMode] = useState<'create' | 'edit'>('create')
  const [editingSecaoId, setEditingSecaoId] = useState<string | null>(null)
  const [showCreateQuestionModal, setShowCreateQuestionModal] = useState(false)
  const [questionModalMode, setQuestionModalMode] = useState<'create' | 'edit'>('create')
  const [sectionForm, setSectionForm] = useState<CreateSectionForm>({
    nome: '',
    descricao: '',
    ordem: '',
    icone: '',
    iconeEstilo: 'filled',
  })
  const [materialIconCount, setMaterialIconCount] = useState(MATERIAL_ICONS_PAGE_SIZE)
  const [materialIconBusca, setMaterialIconBusca] = useState('')
  const materialIconCandidatos = useMemo(() => {
    const q = materialIconBusca.trim().toLowerCase()
    if (!q) return MATERIAL_ICON_LIST
    return MATERIAL_ICON_LIST.filter((nome) => nome.toLowerCase().includes(q))
  }, [materialIconBusca])
  const iconsVisiveis = useMemo(
    () => materialIconCandidatos.slice(0, materialIconCount),
    [materialIconCandidatos, materialIconCount],
  )
  const podeCarregarMaisIcones = materialIconCount < materialIconCandidatos.length
  const [questionForm, setQuestionForm] = useState<CreateQuestionForm>({
    secaoId: '',
    perguntaId: '',
    descricao: '',
    ordem: '',
    tipo: 'radio',
    colWidth: '6',
    subTitulo: '',
    maxLength: '',
  })
  const [questionAlternativesForm, setQuestionAlternativesForm] = useState<QuestionAlternativeFormItem[]>([])
  const [savingSection, setSavingSection] = useState(false)
  const [savingQuestion, setSavingQuestion] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(null)
  const [deletingAlternativeId, setDeletingAlternativeId] = useState<string | null>(null)
  const [deletingSecaoId, setDeletingSecaoId] = useState<string | null>(null)

  const tipoFormNorm = normalizeTipo(questionForm.tipo)
  const questionTypeIsTextual = tipoFormNorm === 'sugestao'
  const questionTypeSupportsAlternatives =
    tipoFormNorm === 'radio' || tipoFormNorm === 'departamento'

  const urlPersonalizada = useMemo(
    () => decodeURIComponent(typeof params.urlPersonalizada === 'string' ? params.urlPersonalizada : ''),
    [params.urlPersonalizada],
  )

  const { name: claimName, email: claimEmail } = useMemo(
    () => getUserClaimsFromToken(cookies.token),
    [cookies.token],
  )
  const displayUserName =
    claimName?.trim() || (claimEmail?.includes('@') ? claimEmail.split('@')[0] : claimEmail)?.trim() || 'Usuário'
  const initials = initialsFromName(claimName || displayUserName)

  const loadPreview = useCallback(async () => {
    if (!urlPersonalizada) {
      throw new Error('URL personalizada inválida.')
    }
    const raw = await nextClient<unknown>(`/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}`)
    const parsed = normalizePreviewPayload(raw)
    setQuestionarioId(parsed.id)
    setTitulo(parsed.titulo)
    setSecoes(parsed.secoes as EditableSecao[])
  }, [urlPersonalizada])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        await loadPreview()
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Não foi possível carregar a prévia.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [loadPreview])

  async function handlePublicar() {
    if (!questionarioId || publishing) return
    setPublishing(true)
    try {
      await nextClient(`/api/questionario/${encodeURIComponent(questionarioId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'publicado' }),
      })
      toast.success('Questionário publicado com sucesso!')
      router.push(privateHomePathForToken(cookies.token))
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível publicar o questionário.')
    } finally {
      setPublishing(false)
    }
  }

  function startEdit(target: EditTarget, currentValue: string) {
    setEditTarget(target)
    setDraftValue(currentValue)
  }

  function cancelEdit() {
    setEditTarget(null)
    setDraftValue('')
  }

  async function saveEdit() {
    if (!editTarget || savingEdit) return
    const nextValue = draftValue.trim()
    if (!nextValue) {
      toast.danger('O campo não pode ficar vazio.')
      return
    }

    try {
      if (editTarget.kind === 'title') {
        setTitulo(nextValue)
        cancelEdit()
        return
      }

      setSavingEdit(true)
      if (editTarget.kind === 'pergunta') {
        await nextClient(`/api/pergunta/${encodeURIComponent(editTarget.perguntaId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ descricao: nextValue }),
        })
      } else if (editTarget.kind === 'alternativa') {
        await nextClient(`/api/alternativa/${encodeURIComponent(editTarget.alternativaId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ descricao: nextValue }),
        })
      }

      await loadPreview()
      cancelEdit()
      toast.success('Alteração salva.')
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível salvar a alteração.')
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleDeleteQuestion(secaoId: string, perguntaId: string) {
    if (deletingQuestionId || deletingAlternativeId || deletingSecaoId) return
    setDeletingQuestionId(perguntaId)
    try {
      await nextClient(`/api/pergunta/${encodeURIComponent(perguntaId)}`, {
        method: 'DELETE',
      })
      if (
        editTarget?.kind === 'pergunta' &&
        editTarget.secaoId === secaoId &&
        editTarget.perguntaId === perguntaId
      ) {
        cancelEdit()
      }
      await loadPreview()
      toast.success('Pergunta removida.')
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível remover a pergunta.')
    } finally {
      setDeletingQuestionId(null)
    }
  }

  async function handleDeleteSecao(secaoId: string) {
    if (
      savingSection ||
      savingQuestion ||
      deletingSecaoId ||
      deletingQuestionId ||
      deletingAlternativeId
    )
      return
    setDeletingSecaoId(secaoId)
    try {
      await nextClient(`/api/secao/${encodeURIComponent(secaoId)}`, { method: 'DELETE' })
      if (editingSecaoId === secaoId) {
        closeSectionModal()
      }
      await loadPreview()
      toast.success('Seção removida.')
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível remover a seção.')
    } finally {
      setDeletingSecaoId(null)
    }
  }

  async function handleDeleteAlternative(secaoId: string, perguntaId: string, alternativaId: string) {
    if (deletingQuestionId || deletingAlternativeId || deletingSecaoId) return
    setDeletingAlternativeId(alternativaId)
    try {
      await nextClient(`/api/alternativa/${encodeURIComponent(alternativaId)}`, {
        method: 'DELETE',
      })
      if (
        editTarget?.kind === 'alternativa' &&
        editTarget.secaoId === secaoId &&
        editTarget.perguntaId === perguntaId &&
        editTarget.alternativaId === alternativaId
      ) {
        cancelEdit()
      }
      await loadPreview()
      toast.success('Alternativa removida.')
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível remover a alternativa.')
    } finally {
      setDeletingAlternativeId(null)
    }
  }

  function closeSectionModal() {
    setShowCreateSectionModal(false)
    setEditingSecaoId(null)
    setSectionModalMode('create')
    setMaterialIconCount(MATERIAL_ICONS_PAGE_SIZE)
    setMaterialIconBusca('')
  }

  function openCreateSectionModal() {
    setSectionModalMode('create')
    setEditingSecaoId(null)
    setSectionForm({ nome: '', descricao: '', ordem: '', icone: '', iconeEstilo: 'filled' })
    setMaterialIconCount(MATERIAL_ICONS_PAGE_SIZE)
    setMaterialIconBusca('')
    setShowCreateSectionModal(true)
  }

  function openEditSectionModal(secao: EditableSecao, secaoIdx: number) {
    setSectionModalMode('edit')
    setEditingSecaoId(secao.id)
    const material = parseReferenciaIconeMaterial(secao.icone)
    setSectionForm({
      nome: secao.nome?.trim() || `Seção ${secaoIdx + 1}`,
      descricao: secao.descricao?.trim() ?? '',
      ordem: secao.ordem != null ? String(secao.ordem) : '',
      icone: material?.glyphName ?? '',
      iconeEstilo: material?.style ?? 'filled',
    })
    setMaterialIconCount(MATERIAL_ICONS_PAGE_SIZE)
    setMaterialIconBusca('')
    setShowCreateSectionModal(true)
  }

  function selecionarIcone(descricaoIcone: string) {
    setSectionForm((prev) => ({ ...prev, icone: descricaoIcone }))
  }

  function verMaisIconesMaterial() {
    setMaterialIconCount((n) =>
      Math.min(n + MATERIAL_ICONS_PAGE_SIZE_INCREMENT, materialIconCandidatos.length),
    )
  }

  async function handleSaveSection() {
    if (savingSection) return
    const nome = sectionForm.nome.trim()
    if (!nome) {
      toast.danger('Informe o nome da seção.')
      return
    }
    if (!questionarioId) {
      toast.danger('Questionário inválido para salvar a seção.')
      return
    }
    const ordemRaw = Number(sectionForm.ordem)
    const secaoEmEdicao =
      sectionModalMode === 'edit' && editingSecaoId
        ? secoes.find((s) => s.id === editingSecaoId)
        : undefined
    const ordemFallback =
      secaoEmEdicao?.ordem != null && Number.isFinite(secaoEmEdicao.ordem)
        ? secaoEmEdicao.ordem
        : secoes.length + 1
    const ordem =
      sectionForm.ordem.trim() && !Number.isNaN(ordemRaw) && Number.isFinite(ordemRaw)
        ? ordemRaw
        : ordemFallback
    const glyph = sectionForm.icone.trim()
    const iconePayload = glyph
      ? formatReferenciaIconeMaterial(sectionForm.iconeEstilo, glyph)
      : null
    setSavingSection(true)
    try {
      if (sectionModalMode === 'edit' && editingSecaoId) {
        await nextClient(`/api/secao/${encodeURIComponent(editingSecaoId)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            nome,
            descricao: sectionForm.descricao.trim() || nome,
            ordem,
            icone: iconePayload,
          }),
        })
        toast.success('Seção atualizada.')
      } else {
        await nextClient('/api/secao', {
          method: 'POST',
          body: JSON.stringify({
            nome,
            descricao: sectionForm.descricao.trim() || nome,
            ordem,
            questionarioId,
            icone: iconePayload,
          }),
        })
        toast.success('Seção criada.')
      }
      await loadPreview()
      closeSectionModal()
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível salvar a seção.')
    } finally {
      setSavingSection(false)
    }
  }

  function openCreateQuestionModal(secaoId: string) {
    setQuestionModalMode('create')
    setQuestionForm({
      secaoId,
      perguntaId: '',
      descricao: '',
      ordem: '',
      tipo: 'radio',
      colWidth: '6',
      subTitulo: '',
      maxLength: '',
    })
    setQuestionAlternativesForm([
      { id: crypto.randomUUID(), descricao: '', ordem: '1', score: '' },
    ])
    setShowCreateQuestionModal(true)
  }

  function openEditQuestionModal(secaoId: string, pergunta: Pergunta) {
    setQuestionModalMode('edit')
    setQuestionForm({
      secaoId,
      perguntaId: pergunta.id,
      descricao: pergunta.descricao ?? '',
      ordem: pergunta.ordem != null ? String(pergunta.ordem) : '',
      tipo: pergunta.tipo ?? 'radio',
      colWidth: pergunta.colWidth != null ? String(pergunta.colWidth) : '6',
      subTitulo: pergunta.subTitulo ?? '',
      maxLength: pergunta.maxLength != null ? String(pergunta.maxLength) : '',
    })
    const tOpen = normalizeTipo(pergunta.tipo)
    if (tOpen === 'sentimentohoje') {
      setQuestionAlternativesForm([])
    } else {
      const alternativas = sortAlternativas((pergunta.alternativas ?? []) as EditableAlternativa[])
      setQuestionAlternativesForm(
        alternativas.length > 0
          ? alternativas.map((alt, idx) => ({
            id: alt.id || crypto.randomUUID(),
            descricao: alt.descricao ?? '',
            ordem: alt.ordem != null ? String(Math.trunc(alt.ordem)) : String(idx + 1),
            score: alt.score != null ? String(alt.score) : '',
          }))
          : [
            { id: crypto.randomUUID(), descricao: '', ordem: '1', score: '' },
          ],
      )
    }
    setShowCreateQuestionModal(true)
  }

  function addAlternativeField() {
    setQuestionAlternativesForm((prev) => [
      ...prev,
      { id: crypto.randomUUID(), descricao: '', ordem: String(prev.length + 1), score: '' },
    ])
  }

  function updateAlternativeField(id: string, patch: Partial<QuestionAlternativeFormItem>) {
    setQuestionAlternativesForm((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function removeAlternativeField(id: string) {
    setQuestionAlternativesForm((prev) => prev.filter((item) => item.id !== id))
  }

  async function handleCreateQuestion() {
    if (savingQuestion) return
    const descricao = questionForm.descricao.trim()
    if (!questionForm.secaoId) {
      toast.danger('Selecione uma seção.')
      return
    }
    if (!descricao) {
      toast.danger('Informe a descrição da pergunta.')
      return
    }

    const ordemPerguntaInt = (() => {
      const t = questionForm.ordem.trim()
      if (!t) return 1
      const n = parseInt(t, 10)
      return Number.isFinite(n) ? n : 1
    })()
    const colWidthRaw = Number(questionForm.colWidth)
    const maxLengthRaw = Number(questionForm.maxLength)
    const normalizedAlternativas: EditableAlternativa[] = questionTypeSupportsAlternatives
      ? questionAlternativesForm
        .map((item, idx) => {
          const ordemItemRaw = parseInt(item.ordem.trim(), 10)
          const scoreItemRaw = Number(item.score)
          return {
            id: item.id || crypto.randomUUID(),
            descricao: item.descricao.trim(),
            perguntaId: questionForm.perguntaId || '',
            score:
              item.score.trim() && !Number.isNaN(scoreItemRaw) && Number.isFinite(scoreItemRaw)
                ? scoreItemRaw
                : null,
            ordem:
              item.ordem.trim() && Number.isFinite(ordemItemRaw)
                ? ordemItemRaw
                : idx + 1,
            createdAt: new Date(),
            updatedAt: null,
            createdBy: null,
            updatedBy: null,
          } as EditableAlternativa
        })
        .filter((item) => item.descricao)
      : []

    if (questionTypeSupportsAlternatives && normalizedAlternativas.length === 0) {
      toast.danger('Adicione pelo menos uma alternativa para esse tipo de pergunta.')
      return
    }

    if (!questionarioId) {
      toast.danger('Questionário inválido para salvar a pergunta.')
      return
    }

    const tipoApi = tipoApiFromSelect(questionForm.tipo)
    const payloadBase = {
      descricao,
      questionarioId,
      secaoId: questionForm.secaoId,
      ordem: ordemPerguntaInt,
      tipo: tipoApi,
      subTitulo: questionForm.subTitulo.trim() || null,
      colWidth:
        questionForm.colWidth.trim() && !Number.isNaN(colWidthRaw) && Number.isFinite(colWidthRaw)
          ? Math.trunc(colWidthRaw)
          : 6,
      maxLength: questionTypeIsTextual
        ? questionForm.maxLength.trim() && !Number.isNaN(maxLengthRaw) && Number.isFinite(maxLengthRaw)
          ? Math.trunc(maxLengthRaw)
          : null
        : null,
    }
    const payload =
      questionTypeSupportsAlternatives
        ? {
          ...payloadBase,
          alternativas: normalizedAlternativas.map((alt) => ({
            descricao: alt.descricao,
            score: alt.score,
            ordem: alt.ordem != null ? Math.trunc(alt.ordem) : alt.ordem,
          })),
        }
        : tipoFormNorm === 'sentimentohoje'
          ? {
            ...payloadBase,
            alternativas: SENTIMENTO_HOJE_ALTERNATIVAS_API,
          }
          : payloadBase

    setSavingQuestion(true)
    try {
      if (questionModalMode === 'edit' && questionForm.perguntaId) {
        await nextClient(`/api/pergunta/${encodeURIComponent(questionForm.perguntaId)}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
      } else {
        await nextClient('/api/pergunta', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }

      await loadPreview()
      setShowCreateQuestionModal(false)
      toast.success(questionModalMode === 'edit' ? 'Pergunta atualizada.' : 'Pergunta criada.')
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível salvar a pergunta.')
    } finally {
      setSavingQuestion(false)
    }
  }

  if (loading) {
    return <div className="min-h-dvh bg-white" />
  }

  if (error) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-white px-6 text-center" style={{ color: colors.grayText }}>
        {error}
      </div>
    )
  }

  const totalSecoesReadonly = secoes.length
  const showLoggedUserReadonly =
    !!cookies.token?.trim() && (!!claimName?.trim() || !!claimEmail?.trim())

  if (readonlyMode) {
    return (
      <div className="flex min-h-dvh flex-col" style={{ backgroundColor: colors.white }}>
        <header
          className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b pl-6 pr-4 sm:pl-8 sm:pr-6"
          style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
        >
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex cursor-pointer items-center gap-2 justify-self-start rounded-md py-1 pl-1 text-[18px] font-medium hover:opacity-80"
            style={{ color: colors.grayText }}
            aria-label="Voltar"
          >
            <ArrowLeft size={22} aria-hidden />
            Voltar
          </button>
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            <Image
              src="/logoSentiaBlack.png"
              alt="Sentia"
              width={150}
              height={48}
              className="w-[80px] shrink-0 object-contain"
              priority
            />
            <p
              className="min-w-0 max-w-[45vw] truncate text-[16px] font-semibold leading-tight sm:max-w-none sm:text-[22px] md:text-[26px]"
              style={{ color: colors.grayMuted }}
            >
              Prévia do questionário
            </p>
          </div>
          <span className="hidden sm:block" aria-hidden />
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex w-full min-w-0 flex-1 flex-col justify-center px-3 py-4 md:px-4 md:py-6">
            <div className="mx-auto w-full max-w-[min(100%,60vw)] min-w-0 sm:max-w-[60vw]">
              <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                <h1 className="min-w-0 text-xl font-bold md:text-2xl" style={{ color: colors.black }}>
                  {titulo}
                </h1>
                {showLoggedUserReadonly ? (
                  <div
                    className="flex shrink-0 items-center gap-3 sm:max-w-[min(100%,280px)]"
                    aria-label="Usuário logado"
                  >
                    <Avatar size="sm" className="shrink-0">
                      <Avatar.Fallback className="text-xs font-semibold" delayMs={0}>
                        {initials}
                      </Avatar.Fallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold" style={{ color: colors.black }}>
                        {displayUserName}
                      </p>
                      {claimEmail?.trim() ? (
                        <p
                          className="truncate text-xs font-normal"
                          style={{ color: colors.grayMuted }}
                          title={claimEmail.trim()}
                        >
                          {claimEmail.trim()}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-8">
                {sortByOrdem(secoes).map((secao, secaoIdx) => {
                  const perguntas = sortByOrdem(secao.perguntas ?? []).map((p) => ({
                    ...p,
                    alternativas:
                      normalizeTipo(p.tipo) === 'sentimentohoje'
                        ? alternativasSentimentoParaPreview(p)
                        : sortAlternativas(p.alternativas ?? []),
                  }))
                  const secaoUmaPergunta = perguntas.length === 1
                  const secaoDuasOuTresPerguntas =
                    perguntas.length === 2 || perguntas.length === 3
                  const justifyClass = secaoUmaPergunta
                    ? ' justify-content-center'
                    : secaoDuasOuTresPerguntas
                      ? ' justify-content-between'
                      : ''
                  const secaoMaterialIcon = parseReferenciaIconeMaterial(secao.icone)
                  const secaoIconeMarkup =
                    secao.icone && !secaoMaterialIcon ? normalizeSvgMarkup(secao.icone) : ''
                  const secaoIconeEhSvg = secaoIconeMarkup.toLowerCase().includes('<svg')

                  return (
                    <div
                      key={secao.id || `${secao.nome}-${secaoIdx}`}
                      className="rounded-2xl border p-5 shadow-sm md:p-5"
                      style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
                    >
                      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className="flex size-10 shrink-0 items-center justify-center rounded-full"
                            style={{ backgroundColor: colors.pinkLight }}
                          >
                            {secaoMaterialIcon ? (
                              <i
                                className={`${materialIconClassName(secaoMaterialIcon.style)} text-[20px] leading-none`}
                                style={{ color: colors.pink }}
                                aria-hidden
                              >
                                {secaoMaterialIcon.glyphName}
                              </i>
                            ) : secaoIconeEhSvg ? (
                              <div
                                className="size-5 [&>svg]:h-full [&>svg]:w-full"
                                aria-hidden
                                dangerouslySetInnerHTML={{ __html: secaoIconeMarkup }}
                              />
                            ) : (
                              <Clock className="size-5" style={{ color: colors.pink }} aria-hidden />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h2 className="truncate text-lg font-semibold" style={{ color: colors.black }}>
                              {secao.nome || `Seção ${secaoIdx + 1}`}
                            </h2>
                          </div>
                        </div>
                        <p className="shrink-0 text-sm font-medium" style={{ color: colors.grayMuted }}>
                          {secaoIdx + 1} de {totalSecoesReadonly}
                        </p>
                      </div>

                      <div className={`row gy-5 gx-3 gx-md-4${justifyClass}`}>
                        {perguntas.map((p) => (
                          <div
                            key={p.id}
                            className={
                              secaoUmaPergunta
                                ? 'col-12 col-md-10 col-lg-8'
                                : `col-12 col-md-${p.colWidth ?? 6}`
                            }
                          >
                            <PerguntaField
                              pergunta={p}
                              alternativas={p.alternativas ?? []}
                              value=""
                              onChange={() => {}}
                              singleQuestionInSection={secaoUmaPergunta}
                              readOnly
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header
        className="relative flex h-14 shrink-0 items-center justify-center border-b px-6"
        style={{ borderColor: colors.grayLight }}
      >
        <button
          type="button"
          onClick={() => router.back()}
          className="absolute left-6 inline-flex items-center gap-2 rounded-md py-1 pl-1 text-[16px] font-medium cursor-pointer hover:opacity-80"
          style={{ color: colors.black }}
        >
          <ArrowLeft size={18} />
          Voltar
        </button>
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <Image
            src="/logoSentiaBlack.png"
            alt="Sentia"
            width={90}
            height={36}
            className="w-[90px] shrink-0 object-contain"
          />
          <p
            className="min-w-0 truncate text-[18px] font-semibold leading-tight sm:text-[22px] md:text-[28px]"
            style={{ color: colors.grayMuted }}
          >
            Prévia do questionário
          </p>
        </div>
      </header>

      <main className="mx-auto min-h-0 w-full max-w-[1220px] flex-1 overflow-y-auto px-6 py-6">
        <div className="mb-5 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h1 className="truncate text-3xl font-bold" style={{ color: colors.black }}>{titulo}</h1>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-3">
              <Avatar size="sm">
                <Avatar.Fallback>{initials}</Avatar.Fallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold" style={{ color: colors.black }}>{displayUserName}</p>
                {claimEmail ? <p className="text-xs" style={{ color: colors.grayMuted }}>{claimEmail}</p> : null}
              </div>
            </div>
            <Button
              text="Criar seção"
              onPress={openCreateSectionModal}
              isDisabled={savingSection || savingQuestion || publishing || deletingSecaoId !== null}
              className="h-10 min-w-[160px] cursor-pointer p-0 text-sm"
              style={{ backgroundColor: colors.black, color: colors.white }}
            />
          </div>
        </div>

        <div className="space-y-5">
          {secoes.map((secao, secaoIdx) => {
            const perguntas = sortByOrdem(secao.perguntas ?? [])
            const secaoUmaPergunta = perguntas.length === 1
            const secaoDuasOuTresPerguntas = perguntas.length === 2 || perguntas.length === 3
            const secaoMaterialIcon = parseReferenciaIconeMaterial(secao.icone)
            const secaoIconeMarkup =
              secao.icone && !secaoMaterialIcon ? normalizeSvgMarkup(secao.icone) : ''
            const secaoIconeEhSvg = secaoIconeMarkup.toLowerCase().includes('<svg')
            const justifyClass = secaoUmaPergunta
              ? ' justify-content-center'
              : secaoDuasOuTresPerguntas
                ? ' justify-content-between'
                : ''
            return (
              <section key={secao.id || `${secao.nome}-${secaoIdx}`} className="rounded-2xl border p-5" style={{ borderColor: colors.grayLight }}>
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div
                      className="size-10 shrink-0 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: colors.pinkLight }}
                    >
                      {secaoMaterialIcon ? (
                        <i
                          className={`${materialIconClassName(secaoMaterialIcon.style)} text-[20px] leading-none`}
                          style={{ color: colors.pink }}
                          aria-hidden
                        >
                          {secaoMaterialIcon.glyphName}
                        </i>
                      ) : secaoIconeEhSvg ? (
                        <div
                          className="size-5 [&>svg]:w-full [&>svg]:h-full"
                          aria-hidden
                          dangerouslySetInnerHTML={{ __html: secaoIconeMarkup }}
                        />
                      ) : (
                        <Clock className="size-5" style={{ color: colors.pink }} aria-hidden />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h2 className="text-xl font-semibold leading-snug" style={{ color: colors.black }}>
                            {secao.nome || `Seção ${secaoIdx + 1}`}
                          </h2>
                          {secao.descricao?.trim() ? (
                            <p className="mt-1.5 text-sm font-normal leading-relaxed" style={{ color: colors.grayMuted }}>
                              {secao.descricao.trim()}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => openEditSectionModal(secao, secaoIdx)}
                              disabled={
                                savingEdit ||
                                deletingQuestionId !== null ||
                                deletingAlternativeId !== null ||
                                deletingSecaoId !== null ||
                                savingQuestion ||
                                savingSection ||
                                publishing
                              }
                              className="cursor-pointer rounded p-1 hover:bg-black/5 disabled:pointer-events-none disabled:opacity-40"
                              aria-label="Editar seção"
                            >
                              <Pencil className="size-4" style={{ color: colors.grayText }} />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteSecao(secao.id)}
                              disabled={
                                savingEdit ||
                                deletingQuestionId !== null ||
                                deletingAlternativeId !== null ||
                                deletingSecaoId !== null ||
                                savingQuestion ||
                                savingSection ||
                                publishing
                              }
                              className="cursor-pointer rounded p-1 hover:bg-red-50 disabled:pointer-events-none disabled:opacity-40"
                              aria-label="Excluir seção"
                            >
                              {deletingSecaoId === secao.id ? (
                                <Loader2 className="size-4 animate-spin" style={{ color: '#b91c1c' }} />
                              ) : (
                                <Trash2 className="size-4" style={{ color: '#b91c1c' }} />
                              )}
                            </button>
                          </div>
                      </div>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm" style={{ color: colors.grayMuted }}>Introdução {secaoIdx + 1} de {secoes.length}</p>
                </div>
                <div className="mb-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => openCreateQuestionModal(secao.id)}
                    disabled={savingQuestion || savingSection || publishing || deletingSecaoId !== null}
                    className="cursor-pointer rounded-md px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: colors.black }}
                  >
                    Criar pergunta
                  </button>
                </div>

                <div className={`row gy-5 gx-3 gx-md-4${justifyClass}`}>
                  {perguntas.map((pergunta: Pergunta) => (
                    <div
                      key={pergunta.id}
                      className={
                        secaoUmaPergunta
                          ? 'col-12 col-md-10 col-lg-8'
                          : `col-12 col-md-${pergunta.colWidth ?? 6}`
                      }
                    >
                      <div className="rounded-xl border p-4" style={{ borderColor: colors.grayLight }}>
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold" style={{ color: colors.black }}>
                              {pergunta.descricao || 'Pergunta sem descrição'}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditQuestionModal(secao.id, pergunta)}
                                disabled={savingQuestion || deletingQuestionId !== null || deletingAlternativeId !== null || savingEdit || deletingSecaoId !== null}
                                className="cursor-pointer rounded p-1 hover:bg-black/5 disabled:pointer-events-none disabled:opacity-40"
                                aria-label="Editar pergunta"
                              >
                                <Pencil className="size-4" style={{ color: colors.grayText }} />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteQuestion(secao.id, pergunta.id)}
                                disabled={deletingQuestionId !== null || deletingAlternativeId !== null || savingQuestion || deletingSecaoId !== null}
                                className="cursor-pointer rounded p-1 hover:bg-red-50 disabled:pointer-events-none disabled:opacity-40"
                                aria-label="Excluir pergunta"
                              >
                                {deletingQuestionId === pergunta.id ? (
                                  <Loader2 className="size-4 animate-spin" style={{ color: '#b91c1c' }} />
                                ) : (
                                  <Trash2 className="size-4" style={{ color: '#b91c1c' }} />
                                )}
                              </button>
                            </div>
                        </div>

                        {normalizeTipo(pergunta.tipo) === 'sentimentohoje' ? (
                          <PerguntaSentimentoHoje
                            pergunta={pergunta}
                            alternativas={alternativasSentimentoParaPreview(pergunta)}
                            value=""
                            onChange={() => { }}
                            readOnly
                            centered={secaoUmaPergunta}
                            hideLegend
                          />
                        ) : normalizeTipo(pergunta.tipo) === 'textarea' || normalizeTipo(pergunta.tipo) === 'text' || normalizeTipo(pergunta.tipo) === 'sugestao' ? (
                          <textarea
                            disabled
                            placeholder="Campo de texto (somente visualização)"
                            className="h-[92px] w-full resize-none rounded-xl border px-3 py-2 text-sm outline-none"
                            style={{ borderColor: colors.grayLight, color: colors.grayText }}
                          />
                        ) : (
                          <div className="space-y-2">
                            {sortAlternativas(pergunta.alternativas ?? []).map((alternativa) => {
                              const isEditingAlt =
                                editTarget?.kind === 'alternativa' &&
                                editTarget.secaoId === secao.id &&
                                editTarget.perguntaId === pergunta.id &&
                                editTarget.alternativaId === alternativa.id
                              return (
                                <div key={alternativa.id} className="flex items-center justify-between gap-2">
                                  <div className="flex min-w-0 flex-1 items-center gap-2">
                                    <span className="size-4 rounded-full border" style={{ borderColor: colors.grayLight }} />
                                    {isEditingAlt ? (
                                      <div className="flex w-full items-center gap-1">
                                        <input
                                          value={draftValue}
                                          onChange={(e) => setDraftValue(e.target.value)}
                                          disabled={savingEdit}
                                          className="w-full rounded-md border px-2 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                                          style={{ borderColor: colors.grayLight, color: colors.black }}
                                        />
                                        <button
                                          type="button"
                                          onClick={() => void saveEdit()}
                                          disabled={savingEdit}
                                          className="cursor-pointer rounded p-1 hover:bg-black/5 disabled:pointer-events-none disabled:opacity-50"
                                          aria-label="Salvar alternativa"
                                        >
                                          {savingEdit ? <Loader2 className="size-4 animate-spin" style={{ color: colors.black }} /> : <Check className="size-4" style={{ color: colors.black }} />}
                                        </button>
                                        <button type="button" onClick={cancelEdit} disabled={savingEdit} className="cursor-pointer rounded p-1 hover:bg-black/5 disabled:opacity-50" aria-label="Cancelar edição da alternativa">
                                          <X className="size-4" style={{ color: colors.grayText }} />
                                        </button>
                                      </div>
                                    ) : (
                                      <>
                                        <span className="truncate text-sm" style={{ color: colors.grayText }}>
                                          {alternativa.descricao}
                                        </span>
                                        <span
                                          className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                                          style={{
                                            color: colors.black,
                                            backgroundColor: '#eef3fb',
                                          }}
                                        >
                                          Score: {alternativa.score ?? 0}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  {!isEditingAlt ? (
                                    <div className="flex shrink-0 items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          startEdit(
                                            {
                                              kind: 'alternativa',
                                              secaoId: secao.id,
                                              perguntaId: pergunta.id,
                                              alternativaId: alternativa.id,
                                            },
                                            alternativa.descricao || '',
                                          )}
                                        disabled={deletingQuestionId !== null || deletingAlternativeId !== null || savingEdit || deletingSecaoId !== null}
                                        className="cursor-pointer rounded p-1 hover:bg-black/5 disabled:pointer-events-none disabled:opacity-40"
                                        aria-label="Editar alternativa"
                                      >
                                        <Pencil className="size-4" style={{ color: colors.grayText }} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void handleDeleteAlternative(secao.id, pergunta.id, alternativa.id)}
                                        disabled={deletingQuestionId !== null || deletingAlternativeId !== null || savingQuestion || deletingSecaoId !== null}
                                        className="cursor-pointer rounded p-1 hover:bg-red-50 disabled:pointer-events-none disabled:opacity-40"
                                        aria-label="Excluir alternativa"
                                      >
                                        {deletingAlternativeId === alternativa.id ? (
                                          <Loader2 className="size-4 animate-spin" style={{ color: '#b91c1c' }} />
                                        ) : (
                                          <Trash2 className="size-4" style={{ color: '#b91c1c' }} />
                                        )}
                                      </button>
                                    </div>
                                  ) : null}
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            text={publishing ? 'Publicando...' : 'Publicar'}
            loading={publishing}
            isDisabled={!questionarioId || publishing}
            onPress={handlePublicar}
            className="h-11 min-w-[180px] cursor-pointer p-0"
            style={{ backgroundColor: colors.blueButton, color: colors.white }}
          />
        </div>
      </main>

      {showCreateSectionModal ? (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/35 p-4 sm:p-6"
          onClick={() => { if (!savingSection) closeSectionModal() }}
        >
          <div
            className="flex max-h-[min(94vh,920px)] w-full max-w-[880px] flex-col overflow-hidden rounded-xl bg-white px-7 py-7 shadow-xl sm:px-10 sm:py-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-semibold shrink-0" style={{ color: colors.black }}>
              {sectionModalMode === 'edit' ? 'Editar seção' : 'Criar seção'}
            </h3>
            <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden py-0.5 pl-2 pr-5 [scrollbar-gutter:stable] [-webkit-overflow-scrolling:touch] sm:pr-7">
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Nome</label>
                <input
                  value={sectionForm.nome}
                  onChange={(e) => setSectionForm((prev) => ({ ...prev, nome: e.target.value }))}
                  disabled={savingSection}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Descrição</label>
                <textarea
                  value={sectionForm.descricao}
                  onChange={(e) => setSectionForm((prev) => ({ ...prev, descricao: e.target.value }))}
                  disabled={savingSection}
                  className="h-20 w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Ordem</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={sectionForm.ordem}
                  onChange={(e) =>
                    setSectionForm((prev) => ({ ...prev, ordem: sanitizeOrdemIntInput(e.target.value) }))
                  }
                  disabled={savingSection}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>
                  Ícone
                </label>
                <div className="relative mb-3">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
                    style={{ color: colors.grayMuted }}
                    aria-hidden
                  />
                  <input
                    type="search"
                    value={materialIconBusca}
                    onChange={(e) => {
                      setMaterialIconBusca(e.target.value)
                      setMaterialIconCount(MATERIAL_ICONS_PAGE_SIZE)
                    }}
                    placeholder="Buscar por nome do ícone (ex.: home, school)"
                    disabled={savingSection}
                    autoComplete="off"
                    className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{ borderColor: colors.grayLight, color: colors.black }}
                    aria-label="Filtrar ícones pelo nome"
                  />
                </div>
                {materialIconBusca.trim() && materialIconCandidatos.length > 0 ? (
                  <p className="mb-3 text-xs" style={{ color: colors.grayMuted }}>
                    {materialIconCandidatos.length} ícone{materialIconCandidatos.length === 1 ? '' : 's'} encontrado
                    {materialIconCandidatos.length === 1 ? '' : 's'}
                  </p>
                ) : null}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
                  <fieldset
                    className="shrink-0 rounded-lg border px-3 py-2.5 lg:w-48"
                    style={{ borderColor: colors.grayLight }}
                  >
                    <legend className="px-1 text-xs font-medium" style={{ color: colors.grayMuted }}>
                      Estilo
                    </legend>
                    <div className="mt-1 space-y-1.5">
                      {MATERIAL_ICON_STYLES.map((opt) => (
                        <label
                          key={opt.id}
                          className="flex cursor-pointer items-center gap-2 text-sm"
                          style={{ color: colors.black }}
                        >
                          <input
                            type="radio"
                            name="section-material-icon-style"
                            value={opt.id}
                            checked={sectionForm.iconeEstilo === opt.id}
                            onChange={() =>
                              setSectionForm((prev) => ({ ...prev, iconeEstilo: opt.id }))
                            }
                            disabled={savingSection}
                            className="size-4 shrink-0 accent-black"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="min-w-0 flex-1 overflow-hidden rounded-lg border" style={{ borderColor: colors.grayLight }}>
                    <div className="max-h-[min(320px,50vh)] overflow-y-auto p-3">
                      {materialIconCandidatos.length === 0 ? (
                        <p className="py-8 text-center text-sm" style={{ color: colors.grayMuted }}>
                          Nenhum ícone com esse nome. Tente outro termo.
                        </p>
                      ) : (
                        <div className="grid grid-cols-6 gap-2.5 sm:grid-cols-8 md:grid-cols-9">
                          {iconsVisiveis.map((descricaoIcone, idx) => (
                            <button
                              type="button"
                              key={`${descricaoIcone}-${idx}`}
                              className={`flex h-11 min-w-[2.75rem] items-center justify-center rounded-md border bg-white transition-colors hover:bg-black/4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-50 ${
                                sectionForm.icone === descricaoIcone
                                  ? 'ring-2 ring-black ring-offset-2 ring-offset-white'
                                  : ''
                              }`}
                              style={{ borderColor: colors.grayLight }}
                              onClick={() => selecionarIcone(descricaoIcone)}
                              disabled={savingSection}
                              title={descricaoIcone}
                              aria-label={`Selecionar ícone ${descricaoIcone}`}
                            >
                              <i
                                className={`${materialIconClassName(sectionForm.iconeEstilo)} text-xl leading-none`}
                                style={{ color: colors.black }}
                              >
                                {descricaoIcone}
                              </i>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {podeCarregarMaisIcones ? (
                      <div className="border-t px-2 py-2" style={{ borderColor: colors.grayLight }}>
                        <button
                          type="button"
                          onClick={verMaisIconesMaterial}
                          disabled={savingSection}
                          className="w-full cursor-pointer rounded-md py-2 text-sm font-medium transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
                          style={{ color: colors.black }}
                        >
                          Ver mais
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
                {sectionForm.icone ? (
                  <p className="mt-1.5 text-xs" style={{ color: colors.grayMuted }}>
                    Selecionado:{' '}
                    <span style={{ color: colors.black }}>
                      {MATERIAL_ICON_STYLES.find((s) => s.id === sectionForm.iconeEstilo)?.label ?? 'Preenchido'} —{' '}
                      {sectionForm.icone}
                    </span>
                  </p>
                ) : null}
              </div>
            </div>
            <div className="mt-5 flex shrink-0 justify-end gap-2 border-t pt-5 sm:pt-6" style={{ borderColor: colors.grayLight }}>
              <button
                type="button"
                onClick={() => closeSectionModal()}
                disabled={savingSection}
                className="cursor-pointer rounded-md px-3 py-1.5 text-sm hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
                style={{ color: colors.grayText }}
              >
                Cancelar
              </button>
              <Button
                text={
                  savingSection
                    ? 'Salvando...'
                    : sectionModalMode === 'edit'
                      ? 'Salvar'
                      : 'Criar seção'
                }
                loading={savingSection}
                isDisabled={savingSection}
                onPress={() => void handleSaveSection()}
                className="min-w-[120px] cursor-pointer px-4 py-2 text-sm"
                style={{ backgroundColor: colors.black, color: colors.white }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {showCreateQuestionModal ? (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/35 p-4"
          onClick={() => { if (!savingQuestion) setShowCreateQuestionModal(false) }}
        >
          <div
            className="w-full max-w-[540px] rounded-xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-semibold" style={{ color: colors.black }}>
              {questionModalMode === 'edit' ? 'Editar pergunta' : 'Criar pergunta'}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Descrição</label>
                <input
                  value={questionForm.descricao}
                  onChange={(e) => setQuestionForm((prev) => ({ ...prev, descricao: e.target.value }))}
                  disabled={savingQuestion}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Ordem</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={questionForm.ordem}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({ ...prev, ordem: sanitizeOrdemIntInput(e.target.value) }))
                  }
                  disabled={savingQuestion}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Tipo</label>
                <select
                  value={questionForm.tipo}
                  onChange={(e) => {
                    const nextTipo = e.target.value
                    setQuestionForm((prev) => ({ ...prev, tipo: nextTipo }))
                    const nt = normalizeTipo(nextTipo)
                    if (nt === 'sugestao' || nt === 'sentimentohoje') {
                      setQuestionAlternativesForm([])
                      return
                    }
                    if (nt === 'radio' || nt === 'departamento') {
                      setQuestionAlternativesForm((prev) =>
                        prev.length > 0
                          ? prev
                          : [
                            { id: crypto.randomUUID(), descricao: '', ordem: '1', score: '' },
                          ],
                      )
                    }
                  }}
                  disabled={savingQuestion}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                >
                  {QUESTION_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Tamanho da coluna</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={questionForm.colWidth}
                  onChange={(e) => setQuestionForm((prev) => ({ ...prev, colWidth: e.target.value }))}
                  disabled={savingQuestion}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>Subtítulo</label>
                <input
                  value={questionForm.subTitulo}
                  onChange={(e) => setQuestionForm((prev) => ({ ...prev, subTitulo: e.target.value }))}
                  disabled={savingQuestion}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ borderColor: colors.grayLight, color: colors.black }}
                />
              </div>
              {questionTypeIsTextual ? (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium" style={{ color: colors.black }}>MaxLength</label>
                  <input
                    type="number"
                    min={1}
                    value={questionForm.maxLength}
                    onChange={(e) => setQuestionForm((prev) => ({ ...prev, maxLength: e.target.value }))}
                    disabled={savingQuestion}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{ borderColor: colors.grayLight, color: colors.black }}
                  />
                </div>
              ) : null}
              {questionTypeSupportsAlternatives ? (
                <div className="sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-sm font-medium" style={{ color: colors.black }}>Alternativas</label>
                    <button
                      type="button"
                      onClick={addAlternativeField}
                      disabled={savingQuestion}
                      className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs text-white disabled:cursor-not-allowed disabled:opacity-50"
                      style={{ backgroundColor: colors.black }}
                    >
                      Adicionar alternativa
                    </button>
                  </div>
                  <div className="space-y-2">
                    {questionAlternativesForm.map((item, idx) => (
                      <div key={item.id} className="grid grid-cols-12 gap-2">
                        <input
                          value={item.descricao}
                          onChange={(e) => updateAlternativeField(item.id, { descricao: e.target.value })}
                          placeholder={`Alternativa ${idx + 1}`}
                          disabled={savingQuestion}
                          className="col-span-7 rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                          style={{ borderColor: colors.grayLight, color: colors.black }}
                        />
                        <input
                          type="number"
                          value={item.score}
                          onChange={(e) => updateAlternativeField(item.id, { score: e.target.value })}
                          placeholder="Score"
                          disabled={savingQuestion}
                          className="col-span-2 rounded-lg border px-2 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                          style={{ borderColor: colors.grayLight, color: colors.black }}
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.ordem}
                          onChange={(e) =>
                            updateAlternativeField(item.id, { ordem: sanitizeOrdemIntInput(e.target.value) })
                          }
                          disabled={savingQuestion}
                          className="col-span-2 rounded-lg border px-2 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-black/15 disabled:cursor-not-allowed disabled:opacity-60"
                          style={{ borderColor: colors.grayLight, color: colors.black }}
                        />
                        <button
                          type="button"
                          onClick={() => removeAlternativeField(item.id)}
                          disabled={savingQuestion}
                          className="col-span-1 cursor-pointer rounded-md border text-xs hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          style={{ borderColor: '#fecaca', color: '#b91c1c' }}
                          aria-label={`Excluir alternativa ${idx + 1}`}
                        >
                          <Trash2 className="mx-auto size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateQuestionModal(false)}
                disabled={savingQuestion}
                className="cursor-pointer rounded-md px-3 py-1.5 text-sm hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
                style={{ color: colors.grayText }}
              >
                Cancelar
              </button>
              <Button
                text={
                  savingQuestion
                    ? 'Salvando...'
                    : questionModalMode === 'edit'
                      ? 'Salvar pergunta'
                      : 'Criar pergunta'
                }
                loading={savingQuestion}
                isDisabled={savingQuestion}
                onPress={() => void handleCreateQuestion()}
                className="min-w-[140px] cursor-pointer px-4 py-2 text-sm"
                style={{ backgroundColor: colors.black, color: colors.white }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
