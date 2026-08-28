'use client'

import { useRef, useState } from 'react'
import { toast } from '@heroui/react'
import type { PlanoAcaoContexto } from '@/app/components/plano-acao/planoAcaoPaths'
import { urlArquivosPlanoAcao } from '@/app/components/plano-acao/planoAcaoPaths'
import AppLoading from '@/app/components/ui/appLoading'
import { extrairMensagemErro } from '@/app/service/error'
import { registrarCtaAnexarDocumentos } from '@/app/service/registrarUsoPlataforma'

import { nextClient } from '@/app/service/nextClient'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const EXTENSOES_PERMITIDAS = new Set(['.pdf', '.png', '.jpg', '.jpeg'])
const FILE_INPUT_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'

function extensaoArquivo(nome: string): string {
  const ponto = nome.lastIndexOf('.')
  return ponto >= 0 ? nome.slice(ponto).toLowerCase() : ''
}

export function usePlanoAcaoAnexarArquivo(contextoPadrao?: PlanoAcaoContexto) {
  const inputRef = useRef<HTMLInputElement>(null)
  const acaoIdRef = useRef<string | null>(null)
  const contextoRef = useRef<PlanoAcaoContexto | null>(contextoPadrao ?? null)
  const [anexandoId, setAnexandoId] = useState<string | null>(null)
  const anexando = Boolean(anexandoId)

  function solicitarAnexar(acaoId: string, contexto?: PlanoAcaoContexto) {
    const ctx = contexto ?? contextoPadrao
    if (!ctx) return
    registrarCtaAnexarDocumentos()
    contextoRef.current = ctx
    acaoIdRef.current = acaoId
    inputRef.current?.click()
  }

  async function onArquivoSelecionado(files: FileList | null) {
    const file = files?.[0]
    const acaoId = acaoIdRef.current
    const contexto = contextoRef.current
    if (inputRef.current) inputRef.current.value = ''
    acaoIdRef.current = null
    if (!file || !acaoId || !contexto) return

    if (!EXTENSOES_PERMITIDAS.has(extensaoArquivo(file.name))) {
      toast.danger(`"${file.name}" não é permitido. Use PDF, PNG, JPG ou JPEG.`)
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.danger(`"${file.name}" excede o limite de 10 MB.`)
      return
    }

    setAnexandoId(acaoId)
    try {
      const formData = new FormData()
      formData.append('arquivo', file)
      await nextClient(urlArquivosPlanoAcao(contexto, acaoId), {
        method: 'POST',
        body: formData,
      })
      toast.success('Documento anexado.')
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao anexar documento'))
    } finally {
      setAnexandoId(null)
    }
  }

  const input = (
    <>
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        accept={FILE_INPUT_ACCEPT}
        onChange={(e) => void onArquivoSelecionado(e.target.files)}
      />
      {anexando ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70">
          <AppLoading text="Enviando documento..." />
        </div>
      ) : null}
    </>
  )

  return { input, solicitarAnexar, anexando, anexandoId }
}
