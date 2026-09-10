'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Dropdown, toast } from '@heroui/react'
import { MoreVertical, Pencil, Trash2, TriangleAlert } from 'lucide-react'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import QuestionarioMenuInformacoes from '@/app/components/ui/questionarioMenuInformacoes'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import AppLoading from '@/app/components/ui/appLoading'
import { IconePublicarQuestionario } from '@/icons/icons'
import { formatQuestionarioDataCurtaPtBR } from '@/app/service/questionarioDataFormat'
import { NextClientError } from '@/app/service/nextClient'
import {
  useQuestionarioPersonalizadoStore,
  type ModeloPersonalizado,
} from '@/stores/questionarioPersonalizadoStore'
import { QUESTIONNAIRE_TEMPLATES_PREDEFINIDOS } from '../constants'
import PublicarQuestionarioPersonalizadoModal from './PublicarQuestionarioPersonalizadoModal'

export default function QuestionariosPersonalizadosPage() {
  const router = useRouter()
  const hydrate = useQuestionarioPersonalizadoStore((s) => s.hydrate)
  const hydrated = useQuestionarioPersonalizadoStore((s) => s.hydrated)
  const modelos = useQuestionarioPersonalizadoStore((s) => s.modelos)
  const loadingModelos = useQuestionarioPersonalizadoStore((s) => s.loadingModelos)
  const carregarModelos = useQuestionarioPersonalizadoStore((s) => s.carregarModelos)
  const iniciarNovo = useQuestionarioPersonalizadoStore((s) => s.iniciarNovo)
  const descartarRascunho = useQuestionarioPersonalizadoStore((s) => s.descartarRascunho)
  const carregarModeloParaEdicao = useQuestionarioPersonalizadoStore((s) => s.carregarModeloParaEdicao)
  const apagarModelo = useQuestionarioPersonalizadoStore((s) => s.apagarModelo)
  const publicarModelo = useQuestionarioPersonalizadoStore((s) => s.publicarModelo)

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [publicarTarget, setPublicarTarget] = useState<ModeloPersonalizado | null>(null)
  const [apagarTarget, setApagarTarget] = useState<ModeloPersonalizado | null>(null)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [publicando, setPublicando] = useState(false)
  const [erroLista, setErroLista] = useState<string | null>(null)

  useEffect(() => {
    if (!hydrated) hydrate()
  }, [hydrate, hydrated])

  /** Limpa rascunho do editor ao voltar para a lista (evita flash da tela Criar questão). */
  useEffect(() => {
    descartarRascunho()
  }, [descartarRascunho])

  useEffect(() => {
    if (!hydrated) return
    let cancelled = false
      ; (async () => {
        setErroLista(null)
        try {
          await carregarModelos()
        } catch (e) {
          if (cancelled) return
          const msg =
            e instanceof NextClientError
              ? e.message
              : e instanceof Error
                ? e.message
                : 'Não foi possível carregar os modelos.'
          setErroLista(msg)
        }
      })()
    return () => {
      cancelled = true
    }
  }, [hydrated, carregarModelos])

  function handleComecarNovo() {
    iniciarNovo()
    router.push('/questionnaire/new/personalizado/criar')
  }

  async function handleEditar(modelo: ModeloPersonalizado) {
    setEditandoId(modelo.id)
    try {
      const ok = await carregarModeloParaEdicao(modelo.id)
      if (!ok) {
        toast.danger('Modelo não encontrado.')
        return
      }
      router.push('/questionnaire/new/personalizado/criar')
    } finally {
      setEditandoId(null)
    }
  }

  async function handlePublicar(payload: { titulo: string; dataInicio: string; dataFim: string }) {
    if (!publicarTarget) return
    setPublicando(true)
    try {
      await publicarModelo(publicarTarget.id, payload)
      toast.success(`“${payload.titulo}” publicado.`)
      setPublicarTarget(null)
    } catch (e) {
      toast.danger(
        e instanceof Error ? e.message : 'Não foi possível publicar o questionário.',
      )
    } finally {
      setPublicando(false)
    }
  }

  if (!hydrated || loadingModelos) {
    return (
      <div className="flex min-h-[40vh] w-full items-center justify-center bg-white">
        <AppLoading />
      </div>
    )
  }

  return (
    <div className="min-h-full w-full bg-white px-10 py-4 lg:px-14">
      <header
        className="mb-6 flex items-center justify-center gap-7 text-[15px] font-bold"
        style={{ color: colors.grayMuted }}
      >
        <button type="button" className="cursor-not-allowed rounded px-2 py-1 opacity-40">
          Rascunho
        </button>
        <button type="button" className="cursor-not-allowed rounded px-2 py-1 opacity-40">
          Visualizar
        </button>
      </header>

      <div className="flex w-full flex-col items-start text-left">
        <img className="mb-3 h-[45px] w-[45px]" src="/betaProfileMan2.png" alt="" />
        <h1 className="text-[32px] font-bold leading-tight" style={{ color: colors.black }}>
          Templates
        </h1>
        <p
          className="mt-2 text-[15px] font-medium leading-snug"
          style={{ color: colors.black }}
        >
          Escolha um template ou personalize :D
        </p>

        <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          {QUESTIONNAIRE_TEMPLATES_PREDEFINIDOS.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => router.push(`/questionnaire/new/template/${template.id}`)}
              className="flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-[4px] px-4 py-4 text-left transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#DDF1FD' }}
            >
              <span
                className="min-w-0 truncate text-[15px] font-semibold"
                style={{ color: '#1DA1F2' }}
              >
                {template.titulo}
              </span>
              <span className="rounded-full p-1.5" aria-hidden>
                <MoreVertical size={16} color={colors.black} />
              </span>
            </button>
          ))}
        </div>

        <h2
          className="mt-10 text-[28px] font-bold leading-tight"
          style={{ color: colors.black }}
        >
          Questionários personalizados
        </h2>
        <p
          className="mt-2 text-[15px] font-medium leading-snug"
          style={{ color: colors.black }}
        >
          Veja abaixo os seus modelos salvos ou comece um novo
        </p>
        <Button
          text="Começar novo"
          className="mt-4 h-[46px] min-w-[160px] text-[16px] font-medium"
          style={{ backgroundColor: colors.blueButton }}
          onPress={handleComecarNovo}
        />

        {erroLista ? (
          <p className="mt-6 text-[14px]" style={{ color: colors.pink }}>
            {erroLista}
          </p>
        ) : null}

        {modelos.length > 0 ? (
          <div className="mt-8 grid w-full grid-cols-2 gap-3">
            {modelos.map((modelo) => {
              const menuOpen = menuOpenId === modelo.id
              return (
                <div
                  key={modelo.id}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-[4px] px-3 py-3"
                  style={{ backgroundColor: '#F5F5F5' }}
                >
                  <span className="min-w-0 truncate text-[15px] font-semibold" style={{ color: colors.black }}>
                    {modelo.titulo}
                  </span>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="text-[14px] tabular-nums" style={{ color: colors.grayMuted }}>
                      {formatQuestionarioDataCurtaPtBR(modelo.createdAt) || '—'}
                    </span>

                    <Dropdown
                      onOpenChange={(open) => {
                        setMenuOpenId((prev) => {
                          if (open) return modelo.id
                          if (prev === modelo.id) return null
                          return prev
                        })
                      }}
                    >
                      <Dropdown.Trigger className="rounded-full">
                        <div
                          className={`cursor-pointer rounded-full p-1.5 ${menuOpen ? 'bg-black/10' : 'hover:bg-black/10'}`}
                        >
                          <MoreVertical size={16} color={colors.gray} />
                        </div>
                      </Dropdown.Trigger>
                      <Dropdown.Popover
                        placement="bottom end"
                        shouldFlip
                        className="max-h-none! overflow-y-visible! min-w-[300px] rounded-xl p-3!"
                      >
                        <Dropdown.Menu
                          className="gap-1 p-0"
                          onAction={(key) => {
                            const k = String(key)
                            if (k === 'publicar') setPublicarTarget(modelo)
                            if (k === 'editar') void handleEditar(modelo)
                            if (k === 'apagar') setApagarTarget(modelo)
                          }}
                        >
                          <Dropdown.Item
                            id="publicar"
                            textValue="Publicar questionário"
                            className="cursor-pointer rounded-lg px-2 py-2"
                          >
                            <div className="flex w-full min-w-0 items-center gap-2.5">
                              <div
                                className="flex size-9 shrink-0 items-center justify-center rounded-full"
                                style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}
                              >
                                <IconePublicarQuestionario className="size-4 shrink-0" />
                              </div>
                              <span className="font-medium" style={{ color: colors.black }}>
                                Publicar questionário
                              </span>
                            </div>
                          </Dropdown.Item>
                          <Dropdown.Item
                            id="editar"
                            textValue="Editar modelo"
                            className="cursor-pointer rounded-lg px-2 py-2"
                          >
                            <div className="flex w-full min-w-0 items-center gap-2.5">
                              <div
                                className="flex size-9 shrink-0 items-center justify-center rounded-full"
                                style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}
                              >
                                <Pencil className="size-4 shrink-0" />
                              </div>
                              <span className="font-medium" style={{ color: colors.black }}>
                                {editandoId === modelo.id ? 'Carregando…' : 'Editar modelo'}
                              </span>
                            </div>
                          </Dropdown.Item>
                          <Dropdown.Item
                            id="apagar"
                            textValue="Apagar modelo"
                            variant="danger"
                            className="cursor-pointer rounded-lg px-2 py-2"
                          >
                            <div className="flex w-full min-w-0 items-center gap-2.5">
                              <div
                                className="flex size-9 shrink-0 items-center justify-center rounded-full"
                                style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}
                              >
                                <Trash2 className="size-4 shrink-0" />
                              </div>
                              <span className="font-medium" style={{ color: colors.black }}>
                                Apagar modelo
                              </span>
                            </div>
                          </Dropdown.Item>
                        </Dropdown.Menu>
                        <QuestionarioMenuInformacoes
                          createdBy={modelo.createdBy}
                          createdAt={modelo.createdAt}
                        />
                      </Dropdown.Popover>
                    </Dropdown>
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}
      </div>

      <PublicarQuestionarioPersonalizadoModal
        isOpen={Boolean(publicarTarget)}
        isPending={publicando}
        onClose={() => {
          if (!publicando) setPublicarTarget(null)
        }}
        onPublicar={handlePublicar}
      />

      <AppConfirmModal
        isOpen={Boolean(apagarTarget)}
        onOpenChange={(open) => {
          if (!open) setApagarTarget(null)
        }}
        icon={TriangleAlert}
        title="Apagar modelo"
        description="Deseja mesmo apagar este modelo? Esta ação é permanente."
        confirmText="Apagar modelo"
        pendingText="Apagando..."
        confirmStyle={{
          backgroundColor: colors.black,
          padding: '25px 20px',
          fontWeight: '400',
          width: '100%',
        }}
        onConfirm={async () => {
          if (apagarTarget) {
            try {
              await apagarModelo(apagarTarget.id)
              toast.success('Modelo apagado.')
            } catch (e) {
              toast.danger(e instanceof Error ? e.message : 'Não foi possível apagar o modelo.')
              throw e
            }
          }
          setApagarTarget(null)
        }}
      />
    </div>
  )
}
