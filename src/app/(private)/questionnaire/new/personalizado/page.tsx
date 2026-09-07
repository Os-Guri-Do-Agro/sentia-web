'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Dropdown, Label, toast } from '@heroui/react'
import { MoreVertical, Pencil, Trash2, TriangleAlert } from 'lucide-react'
import type { DateValue } from '@internationalized/date'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import DualCalendar from '@/app/components/ui/dualCalendar'
import QuestionarioMenuInformacoes from '@/app/components/ui/questionarioMenuInformacoes'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import { IconePublicarQuestionario } from '@/icons/icons'
import { formatQuestionarioDataCurtaPtBR } from '@/app/service/questionarioDataFormat'
import {
  useQuestionarioPersonalizadoStore,
  type ModeloPersonalizado,
} from '@/stores/questionarioPersonalizadoStore'

function dataCalendarioIso(d: DateValue): string {
  const y = d.year
  const m = String(d.month).padStart(2, '0')
  const day = String(d.day).padStart(2, '0')
  return `${y}-${m}-${day}T00:00:00`
}

export default function QuestionariosPersonalizadosPage() {
  const router = useRouter()
  const hydrate = useQuestionarioPersonalizadoStore((s) => s.hydrate)
  const hydrated = useQuestionarioPersonalizadoStore((s) => s.hydrated)
  const modelos = useQuestionarioPersonalizadoStore((s) => s.modelos)
  const iniciarNovo = useQuestionarioPersonalizadoStore((s) => s.iniciarNovo)
  const carregarModeloParaEdicao = useQuestionarioPersonalizadoStore((s) => s.carregarModeloParaEdicao)
  const apagarModelo = useQuestionarioPersonalizadoStore((s) => s.apagarModelo)
  const publicarModelo = useQuestionarioPersonalizadoStore((s) => s.publicarModelo)

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [publicarTarget, setPublicarTarget] = useState<ModeloPersonalizado | null>(null)
  const [apagarTarget, setApagarTarget] = useState<ModeloPersonalizado | null>(null)

  useEffect(() => {
    if (!hydrated) hydrate()
  }, [hydrate, hydrated])

  function handleComecarNovo() {
    iniciarNovo()
    router.push('/questionnaire/new/personalizado/criar')
  }

  function handleEditar(modelo: ModeloPersonalizado) {
    if (!carregarModeloParaEdicao(modelo.id)) {
      toast.danger('Modelo não encontrado.')
      return
    }
    router.push('/questionnaire/new/personalizado/criar')
  }

  function handlePublicarSalvar(start: DateValue, end: DateValue) {
    if (!publicarTarget) return
    publicarModelo(publicarTarget.id, dataCalendarioIso(start), dataCalendarioIso(end))
    toast.success(`“${publicarTarget.titulo}” publicado.`)
    setPublicarTarget(null)
  }

  if (!hydrated) return null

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
          Questionários personalizados
        </h1>
        <p
          className="mt-2 text-[15px] font-medium leading-snug"
          style={{ color: colors.black }}
        >
          Veja abaixo os seus modelos salvos ou comece um novo
        </p>
        <Button
          text="Começar novo"
          className="mt-5 h-[46px] min-w-[160px] text-[16px] font-medium"
          style={{ backgroundColor: colors.blueButton }}
          onPress={handleComecarNovo}
        />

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
                    {modelo.publicado ? (
                      <span className="ml-2 text-xs font-medium" style={{ color: colors.grayMuted }}>
                        · Publicado
                      </span>
                    ) : null}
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
                        <Dropdown.Menu className="gap-1 p-0">
                          <Dropdown.Item
                            id="publicar"
                            textValue="Publicar questionário"
                            className="cursor-pointer rounded-lg p-0!"
                          >
                            <div
                              className="flex min-w-0 items-center gap-2.5 px-2 py-2"
                              onClick={() => setPublicarTarget(modelo)}
                            >
                              <div
                                className="flex size-9 shrink-0 items-center justify-center rounded-full"
                                style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}
                              >
                                <IconePublicarQuestionario className="size-4 shrink-0" />
                              </div>
                              <Label className="font-medium" style={{ color: colors.black }}>
                                Publicar questionário
                              </Label>
                            </div>
                          </Dropdown.Item>
                          <Dropdown.Item
                            id="editar"
                            textValue="Editar modelo"
                            className="cursor-pointer rounded-lg p-0!"
                          >
                            <div
                              className="flex min-w-0 items-center gap-2.5 px-2 py-2"
                              onClick={() => handleEditar(modelo)}
                            >
                              <div
                                className="flex size-9 shrink-0 items-center justify-center rounded-full"
                                style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}
                              >
                                <Pencil className="size-4 shrink-0" />
                              </div>
                              <Label className="font-medium" style={{ color: colors.black }}>
                                Editar modelo
                              </Label>
                            </div>
                          </Dropdown.Item>
                          <Dropdown.Item
                            id="apagar"
                            textValue="Apagar modelo"
                            variant="danger"
                            className="cursor-pointer rounded-lg p-0!"
                          >
                            <div
                              className="flex min-w-0 items-center gap-2.5 px-2 py-2"
                              onClick={() => setApagarTarget(modelo)}
                            >
                              <div
                                className="flex size-9 shrink-0 items-center justify-center rounded-full"
                                style={{ backgroundColor: '#F5F5F5', color: colors.grayText }}
                              >
                                <Trash2 className="size-4 shrink-0" />
                              </div>
                              <Label className="font-medium" style={{ color: colors.black }}>
                                Apagar modelo
                              </Label>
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

      <DualCalendar
        isOpen={Boolean(publicarTarget)}
        onClose={() => setPublicarTarget(null)}
        onSelect={handlePublicarSalvar}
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
            apagarModelo(apagarTarget.id)
            toast.success('Modelo apagado.')
          }
          setApagarTarget(null)
        }}
      />
    </div>
  )
}
