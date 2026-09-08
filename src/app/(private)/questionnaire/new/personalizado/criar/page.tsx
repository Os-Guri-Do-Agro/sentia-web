'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Trash2 } from 'lucide-react'
import { Avatar, toast } from '@heroui/react'
import { useCookies } from 'react-cookie'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import {
  getUserClaimsFromToken,
  initialsFromName,
} from '@/app/service/decodeJwtPayload'
import PerguntaFieldPersonalizado from '@/app/components/questionario/perguntaFieldPersonalizado'
import {
  useQuestionarioPersonalizadoStore,
  type PerguntaPersonalizada,
} from '@/stores/questionarioPersonalizadoStore'
import CriarQuestaoForm, { type CriarQuestaoPayload } from '../CriarQuestaoModal'

export default function PreviaQuestionarioPersonalizadoPage() {
  const router = useRouter()
  const [cookies] = useCookies(['token'])
  const hydrate = useQuestionarioPersonalizadoStore((s) => s.hydrate)
  const hydrated = useQuestionarioPersonalizadoStore((s) => s.hydrated)
  const rascunho = useQuestionarioPersonalizadoStore((s) => s.rascunho)
  const setTituloRascunho = useQuestionarioPersonalizadoStore((s) => s.setTituloRascunho)
  const upsertPergunta = useQuestionarioPersonalizadoStore((s) => s.upsertPergunta)
  const removerPergunta = useQuestionarioPersonalizadoStore((s) => s.removerPergunta)
  const salvarModelo = useQuestionarioPersonalizadoStore((s) => s.salvarModelo)

  const [modalAberta, setModalAberta] = useState(false)
  const [editando, setEditando] = useState<PerguntaPersonalizada | null>(null)
  const [editandoTitulo, setEditandoTitulo] = useState(false)
  const [excluirTarget, setExcluirTarget] = useState<PerguntaPersonalizada | null>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!hydrated) hydrate()
  }, [hydrate, hydrated])

  const semPerguntas = rascunho.perguntas.length === 0

  function abrirNovaQuestao() {
    if (semPerguntas) return
    setEditando(null)
    setModalAberta(true)
  }

  function abrirEditar(pergunta: PerguntaPersonalizada) {
    setEditando(pergunta)
    setModalAberta(true)
  }

  function handleSalvarPergunta(payload: CriarQuestaoPayload) {
    if (!rascunho.titulo.trim()) {
      toast.warning('Informe o título do modelo.')
      return
    }
    upsertPergunta(payload)
    setModalAberta(false)
    setEditando(null)
    toast.success(payload.id ? 'Questão atualizada.' : 'Questão adicionada.')
  }

  async function handleSalvarQuestionario() {
    if (salvando) return
    if (!rascunho.titulo.trim()) {
      toast.warning('Informe o título do modelo.')
      return
    }
    if (rascunho.perguntas.length === 0) {
      toast.warning('Adicione pelo menos uma questão.')
      return
    }
    setSalvando(true)
    try {
      const modelo = await salvarModelo()
      if (!modelo) {
        toast.danger('Não foi possível salvar o questionário.')
        return
      }
      toast.success('Questionário salvo.')
      router.push('/questionnaire/new/personalizado')
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível salvar o questionário.')
    } finally {
      setSalvando(false)
    }
  }

  if (!hydrated) return null

  const claims = getUserClaimsFromToken(cookies.token)
  const nomeUsuario = claims.name?.trim() || 'Usuário'
  const emailUsuario = claims.email?.trim() || ''
  const iniciais = initialsFromName(claims.name)

  if (semPerguntas) {
    return (
      <CriarQuestaoForm
        variant="page"
        formKey="primeira"
        tituloModelo={rascunho.titulo}
        onTituloModeloChange={setTituloRascunho}
        onClose={() => router.push('/questionnaire/new/personalizado')}
        onSalvar={handleSalvarPergunta}
      />
    )
  }

  return (
    <div className="min-h-full w-full bg-white px-6 py-8 md:px-10 lg:px-12">
      <div className="mx-auto w-full max-w-[1100px]">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {editandoTitulo ? (
              <input
                autoFocus
                type="text"
                value={rascunho.titulo}
                onChange={(e) => setTituloRascunho(e.target.value)}
                onBlur={() => setEditandoTitulo(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setEditandoTitulo(false)
                }}
                className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-[28px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-black/10"
                style={{ borderColor: '#d7dbe1', color: colors.black }}
                placeholder="Título do questionário"
              />
            ) : (
              <h1 className="min-w-0 text-[28px] font-bold leading-tight md:text-[32px]" style={{ color: colors.black }}>
                {rascunho.titulo.trim() || 'Sem título'}
              </h1>
            )}
            <button
              type="button"
              aria-label="Editar título"
              onClick={() => setEditandoTitulo(true)}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F5F5F5] transition-opacity hover:opacity-80"
            >
              <Pencil className="size-4" style={{ color: colors.grayText }} />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-3" aria-label="Usuário logado">
            <Avatar size="sm">
              <Avatar.Fallback className="text-xs font-semibold" delayMs={0}>
                {iniciais}
              </Avatar.Fallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold leading-tight" style={{ color: colors.black }}>
                {nomeUsuario}
              </p>
              {emailUsuario ? (
                <p className="truncate text-[13px] leading-tight" style={{ color: colors.grayMuted }}>
                  {emailUsuario}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {rascunho.perguntas.map((pergunta) => (
            <div
              key={pergunta.id}
              className="relative rounded-[12px] border bg-white px-5 py-5 pr-14"
              style={{ borderColor: '#e5e7eb' }}
            >
              <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
                <button
                  type="button"
                  aria-label="Editar questão"
                  onClick={() => abrirEditar(pergunta)}
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#F5F5F5] transition-opacity hover:opacity-80"
                >
                  <Pencil className="size-4" style={{ color: colors.grayText }} />
                </button>
                <button
                  type="button"
                  aria-label="Excluir questão"
                  onClick={() => setExcluirTarget(pergunta)}
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#F5F5F5] transition-opacity hover:opacity-80"
                >
                  <Trash2 className="size-4" style={{ color: colors.grayText }} />
                </button>
              </div>

              <div className="mx-auto w-full max-w-[560px]">
                <h2 className="text-[18px] font-bold leading-snug" style={{ color: colors.black }}>
                  {pergunta.questao}
                  {pergunta.obrigatoria ? (
                    '*'
                  ) : (
                    <span className="ml-1 font-normal" style={{ color: colors.grayMuted }}>
                      (opcional)
                    </span>
                  )}
                </h2>
                {pergunta.descricao ? (
                  <p className="mt-1 text-[14px] leading-snug" style={{ color: colors.grayMuted }}>
                    {pergunta.descricao}
                  </p>
                ) : null}
                <PerguntaFieldPersonalizado pergunta={pergunta} readOnly />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            text="Nova questão"
            className="h-[46px] min-w-[150px] text-[15px] font-medium"
            style={{ backgroundColor: colors.blueButton }}
            isDisabled={salvando}
            onPress={abrirNovaQuestao}
          />
          <Button
            text={salvando ? 'Salvando…' : 'Salvar Questionário'}
            loading={salvando}
            className="h-[46px] min-w-[180px] text-[15px] font-medium"
            style={{ backgroundColor: colors.black }}
            onPress={() => void handleSalvarQuestionario()}
          />
        </div>
      </div>

      {modalAberta ? (
        <CriarQuestaoForm
          variant="modal"
          formKey={editando?.id ?? 'nova'}
          tituloModelo={rascunho.titulo}
          onTituloModeloChange={setTituloRascunho}
          perguntaInicial={editando}
          onClose={() => {
            setModalAberta(false)
            setEditando(null)
          }}
          onSalvar={handleSalvarPergunta}
        />
      ) : null}

      <AppConfirmModal
        isOpen={Boolean(excluirTarget)}
        onOpenChange={(open) => {
          if (!open) setExcluirTarget(null)
        }}
        icon={Trash2}
        title="Excluir questão!"
        description={
          <>
            A questão &ldquo;{excluirTarget?.questao}&rdquo; será removida deste questionário.
          </>
        }
        confirmText="Excluir questão"
        pendingText="Excluindo..."
        confirmStyle={{
          backgroundColor: colors.black,
          padding: '25px 20px',
          fontWeight: '400',
          width: '100%',
        }}
        onConfirm={async () => {
          if (excluirTarget) {
            removerPergunta(excluirTarget.id)
            toast.success('Questão removida.')
          }
          setExcluirTarget(null)
        }}
      />
    </div>
  )
}
