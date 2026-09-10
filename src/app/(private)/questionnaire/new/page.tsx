'use client'

import { colors } from '@/app/colors'
import { useEffect, useState } from 'react'
import Button from '@/app/components/ui/appButton'
import {
    QUESTIONNAIRE_NEW_DRAFT_KEY,
    QUESTIONNAIRE_NEW_HYDRATE_KEY,
    QUESTIONNAIRE_NEW_MODELO_KEY,
    QUESTIONNAIRE_NEW_TIPOS,
    QUESTIONNAIRE_NEW_TIPO_DEFAULT,
    formatModeloSelecionadoLabel,
    isQuestionnaireNewTipoId,
    type ModeloSelecionado,
    type QuestionnaireNewDraft,
    type QuestionnaireNewTipoId,
} from './constants'
import DualCalendar from '@/app/components/ui/dualCalendar'
import { getLocalTimeZone, type DateValue } from '@internationalized/date'
import { nextClient } from '@/app/service/nextClient'
import { buildQuestionarioPublicUrl } from '@/app/service/questionarioPublicUrl'
import {
    canAccessQuestionarioPersonalizacao,
    questionarioPreviewPersonalizarPath,
} from '@/app/service/questionarioPersonalizacaoAccess'
import { Copy } from 'lucide-react'
import { toast } from '@heroui/react'
import { useCookies } from 'react-cookie'
import { usePathname, useRouter } from 'next/navigation'

function dataCalendarioMeiaNoite(d: DateValue): string {
    const y = d.year
    const m = String(d.month).padStart(2, '0')
    const day = String(d.day).padStart(2, '0')
    return `${y}-${m}-${day}T00:00:00`
}

function readStoredModeloLabel(): string {
    try {
        const modeloRaw = sessionStorage.getItem(QUESTIONNAIRE_NEW_MODELO_KEY)
        if (!modeloRaw) return ''
        const modelo = JSON.parse(modeloRaw) as ModeloSelecionado
        return formatModeloSelecionadoLabel(modelo)
    } catch {
        return ''
    }
}

export default function NovoQuestionario() {
    const router = useRouter()
    const pathname = usePathname()
    const [cookies] = useCookies(['token'])
    const [titulo, setTitulo] = useState('')
    const [duracao, setDuracao] = useState('')
    const [dataInicio, setDataInicio] = useState<string | null>(null)
    const [dataFim, setDataFim] = useState<string | null>(null)
    const [calendarOpen, setCalendarOpen] = useState(false)
    const [showTutorialModal, setShowTutorialModal] = useState(false)
    const [loading, setLoading] = useState(false)
    const [urlPersonalizada, setUrlPersonalizada] = useState('')
    const [modeloLabel, setModeloLabel] = useState('')
    const [tipoSelecionado, setTipoSelecionado] = useState<QuestionnaireNewTipoId>(
        QUESTIONNAIRE_NEW_TIPO_DEFAULT,
    )

    useEffect(() => {
        if (pathname !== '/questionnaire/new') return
        try {
            const deveHidratarEClear =
                sessionStorage.getItem(QUESTIONNAIRE_NEW_HYDRATE_KEY) === '1'

            const draftRaw = sessionStorage.getItem(QUESTIONNAIRE_NEW_DRAFT_KEY)
            if (draftRaw) {
                const draft = JSON.parse(draftRaw) as QuestionnaireNewDraft
                if (draft.titulo) setTitulo(draft.titulo)
                if (draft.duracao) setDuracao(draft.duracao)
                if (draft.dataInicio) setDataInicio(draft.dataInicio)
                if (draft.dataFim) setDataFim(draft.dataFim)
                if (draft.urlPersonalizada) setUrlPersonalizada(draft.urlPersonalizada)
                if (isQuestionnaireNewTipoId(draft.tipo)) setTipoSelecionado(draft.tipo)
                const labelModelo = draft.modeloLabel || readStoredModeloLabel()
                if (labelModelo) setModeloLabel(labelModelo)
            } else {
                const labelModelo = readStoredModeloLabel()
                if (labelModelo) setModeloLabel(labelModelo)
            }

            if (deveHidratarEClear) {
                sessionStorage.removeItem(QUESTIONNAIRE_NEW_DRAFT_KEY)
                sessionStorage.removeItem(QUESTIONNAIRE_NEW_MODELO_KEY)
                sessionStorage.removeItem(QUESTIONNAIRE_NEW_HYDRATE_KEY)
            }
        } catch {
            // ignora storage inválido
        }
    }, [pathname])

    function saveDraft() {
        const draft: QuestionnaireNewDraft = {
            titulo,
            duracao,
            dataInicio,
            dataFim,
            urlPersonalizada,
            tipo: tipoSelecionado,
            ...(modeloLabel ? { modeloLabel } : {}),
        }
        sessionStorage.setItem(QUESTIONNAIRE_NEW_DRAFT_KEY, JSON.stringify(draft))
    }

    const questionarioCriado = Boolean(titulo.trim() && dataInicio && dataFim)
    const podeVisualizar = Boolean(urlPersonalizada?.trim())
    const formularioBloqueado = podeVisualizar

    function handleAbrirModelo() {
        if (formularioBloqueado || !duracao || !titulo.trim()) return
        saveDraft()
        router.push('/questionnaire/new/modelo')
    }

    function handleSelecionarTipo(tipoId: QuestionnaireNewTipoId) {
        if (formularioBloqueado) return
        if (tipoId === 'personalizado' || tipoId === 'templates') {
            router.push('/questionnaire/new/personalizado')
            return
        }
        setTipoSelecionado(tipoId)
    }

    const handleDateSelect = (start: DateValue, end: DateValue) => {
        const tz = getLocalTimeZone()
        const fmt = (d: DateValue) => d.toDate(tz).toLocaleDateString('pt-BR')
        setDuracao(`${fmt(start)} - ${fmt(end)}`)
        setDataInicio(dataCalendarioMeiaNoite(start))
        setDataFim(dataCalendarioMeiaNoite(end))
        setCalendarOpen(false)
    }

    useEffect(() => {
        if (formularioBloqueado) setCalendarOpen(false)
    }, [formularioBloqueado])
    const inputBaseClasses = 'h-11 font-bold w-full rounded-[10px] border bg-white px-4 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10'
    const inputBloqueadoClasses = `${inputBaseClasses} cursor-not-allowed opacity-70 focus-visible:border-[#d7dbe1] focus-visible:ring-0`

    function getQuestionarioSlug(value: string): string {
        const raw = value.trim()
        if (!raw) return ''

        try {
            const parsed = new URL(raw)
            const fromPath = parsed.pathname.match(/\/questionario\/([^/?#]+)/i)?.[1]
            if (fromPath) return decodeURIComponent(fromPath).trim()
        } catch {
            // não é URL completa; segue fluxo abaixo
        }

        const withoutPrefix = raw.replace(/^\/+/, '').replace(/^questionario\//i, '')
        return decodeURIComponent(withoutPrefix).trim()
    }

    async function handleSave() {
        setLoading(true)
        try {
            const response = await nextClient<any>('/api/questionario/create', {
                method: 'POST',
                body: JSON.stringify({ titulo, dataInicio, dataFim }),
            })

            if (response?.success) {
                const novaUrl =
                    typeof response?.data?.urlPersonalizada === 'string'
                        ? response.data.urlPersonalizada
                        : ''
                setUrlPersonalizada(novaUrl)
                toast.success('Questionário criado com sucesso!')
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    function handleCopyLink() {
        const url = buildQuestionarioPublicUrl(urlPersonalizada)
        if (!url) return
        void navigator.clipboard.writeText(url)
        toast.success('Link copiado para área de transferência!')
    }

    function handleVisualizar() {
        const slug = getQuestionarioSlug(urlPersonalizada)
        if (!slug) return
        if (canAccessQuestionarioPersonalizacao(cookies.token)) {
            router.push(questionarioPreviewPersonalizarPath(slug))
            return
        }
        router.push(`/questionario/preview/${encodeURIComponent(slug)}?readonly=1`)
    }

    return (
        <div className="h-full min-h-0 w-full overflow-hidden bg-white">
            <div className="mx-auto flex h-full min-h-0 max-w-[980px] flex-col overflow-hidden px-6">
                <header className="flex h-16 items-center justify-center gap-7 text-[15px] font-bold" style={{ color: colors.grayMuted }}>
                    <button
                        type="button"
                        disabled={!questionarioCriado}
                        className={`rounded px-2 py-1 transition-colors  ${questionarioCriado ? ' cursor-pointer bg-[#1DA1F2] text-white' : 'bg-[#F5F5F5] cursor-not-allowed opacity-40'}`}
                    >
                        Rascunho
                    </button>
                    <button
                        type="button"
                        disabled={!podeVisualizar}
                        onClick={handleVisualizar}
                        className={`rounded px-2 py-1 transition-colors ${podeVisualizar ? 'hover:text-black cursor-pointer' : 'cursor-not-allowed opacity-40'}`}
                    >
                        Visualizar
                    </button>
                </header>

                <div className="flex flex-1 items-center justify-center">
                    <div className="w-full max-w-[520px]">
                        <div className="mb-7 flex flex-col items-center">
                            <img className="mb-2 h-[64px] w-[64px]" src="/betaProfileMan2.png" alt="Questionário" />
                            <h1 className="text-[32px] font-bold leading-none" style={{ color: colors.black }}>
                                Questionário
                            </h1>
                            <div className="mt-1 flex items-center gap-2 text-[20px] font-medium" style={{ color: colors.gray }}>
                                <p>Passo a passo como fazer</p>
                                <button
                                    type="button"
                                    onClick={() => setShowTutorialModal(true)}
                                    className="font-extrabold text-[#1DA1F2] cursor-pointer"
                                >
                                    AQUI 👋
                                </button>
                            </div>

                            <div
                                className="mt-4 flex flex-wrap items-center justify-center gap-2"
                                role="tablist"
                                aria-label="Tipo de questionário"
                            >
                                {QUESTIONNAIRE_NEW_TIPOS.map((tipo) => {
                                    const ativo = tipoSelecionado === tipo.id
                                    return (
                                        <button
                                            key={tipo.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={ativo}
                                            disabled={formularioBloqueado}
                                            onClick={() => handleSelecionarTipo(tipo.id)}
                                            className={`rounded-full px-4 py-2 text-[13px] font-semibold tracking-wide transition-colors ${formularioBloqueado
                                                    ? 'cursor-not-allowed opacity-60'
                                                    : 'cursor-pointer'
                                                }`}
                                            style={{
                                                backgroundColor: ativo ? colors.black : '#F3F4F6',
                                                color: ativo ? colors.white : colors.black,
                                            }}
                                        >
                                            {tipo.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="mx-auto max-w-[420px] space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-[14px] font-medium" style={{ color: colors.black }}>
                                    Título
                                </label>
                                <input
                                    type="text"
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                    placeholder="Título aqui"
                                    disabled={formularioBloqueado}
                                    readOnly={formularioBloqueado}
                                    className={formularioBloqueado ? inputBloqueadoClasses : inputBaseClasses}
                                    style={{ borderColor: '#d7dbe1', color: colors.black }}
                                />
                            </div>

                            <div className="relative space-y-1.5">
                                <label className="block text-[14px] font-medium" style={{ color: colors.black }}>
                                    Duração
                                </label>
                                <button
                                    type="button"
                                    disabled={formularioBloqueado}
                                    onClick={() => {
                                        if (formularioBloqueado) return
                                        setCalendarOpen(!calendarOpen)
                                    }}
                                    className={`${formularioBloqueado ? inputBloqueadoClasses : inputBaseClasses} text-left disabled:pointer-events-none`}
                                    style={{
                                        borderColor: '#d7dbe1',
                                        color: duracao ? colors.black : colors.grayMuted,
                                    }}
                                >
                                    {duracao || 'Duração aqui'}
                                </button>
                                {!formularioBloqueado ? (
                                    <DualCalendar
                                        isOpen={calendarOpen}
                                        onClose={() => setCalendarOpen(false)}
                                        onSelect={handleDateSelect}
                                    />
                                ) : null}
                            </div>
                            <div className="space-y-1.5">
                                <label className="block text-[14px] font-medium" style={{ color: colors.black }}>
                                    Modelo
                                </label>
                                <button
                                    type="button"
                                    onClick={handleAbrirModelo}
                                    disabled={formularioBloqueado || !duracao || !titulo.trim()}
                                    className={`${formularioBloqueado ? inputBloqueadoClasses : inputBaseClasses} text-left disabled:cursor-not-allowed disabled:pointer-events-none`}
                                    style={{
                                        borderColor: '#d7dbe1',
                                        color: modeloLabel ? colors.black : colors.grayMuted,
                                    }}
                                >
                                    {modeloLabel || 'Modelo'}
                                </button>
                            </div>
                            <div className="flex justify-center">
                                {urlPersonalizada && (
                                    <Button
                                        icon={Copy}
                                        iconPosition='right'
                                        text="Copiar link"
                                        className="mt-3 h-[46px] w-[200px] text-[16px] font-medium cursor-pointer"
                                        style={{ backgroundColor: colors.blueButton }}
                                        onPress={handleCopyLink}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showTutorialModal ? (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
                    onClick={() => setShowTutorialModal(false)}
                >
                    <div
                        className="w-full max-w-[490px] rounded-md bg-white px-6 pb-4 pt-4 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-2 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setShowTutorialModal(false)}
                                className="text-[14px] transition-opacity hover:opacity-80 cursor-pointer"
                                style={{ color: colors.grayMuted }}
                            >
                                Fechar
                            </button>
                        </div>

                        <h2 className="text-center text-[24px] font-semibold leading-none" style={{ color: colors.black }}>
                            Como fazer
                        </h2>
                        <p className="mb-4 text-center text-[24px] font-semibold leading-none" style={{ color: colors.black }}>
                            o seu Questionário:
                        </p>

                        <div className="space-y-1 text-[16px] text-black">
                            <p><span className="font-bold"> 1) Crie um título</span> para o seu Questionário</p>
                            <p><span className="font-bold">2) Defina uma janela de duração</span> de início e fim para respostas (pode deixar programado)</p>
                            <p><span className="font-bold"> 3) Defina seu modelo</span> (pode editar e ajustar à realidade da sua empresa)</p>
                            <p><span className="font-bold">4) Copie o link</span> para questionário fornecido no botão abaixo &ldquo;Copiar link&rdquo;</p>
                            <p><span className="font-bold">5) Envie o link</span> para os seus colaboradores</p>
                            <p><span className="font-bold">6)</span> Já está 💪</p>
                        </div>

                        <Button
                            text="Ok, entendi"
                            className="mt-4 w-full text-[15px]"
                            onPress={() => setShowTutorialModal(false)}
                        />
                    </div>
                </div>
            ) : null}
        </div>
    )
}
