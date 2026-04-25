'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCookies } from 'react-cookie'
import { toast } from '@heroui/react'
import Button from '@/app/components/ui/appButton'
import { nextClient } from '@/app/service/nextClient'
import { colors } from '@/app/colors'
import Image from 'next/image'

type MotivoInativacaoItem = {
  id: string | number
  descricao?: string
  nome?: string
  motivo?: string
  texto?: string
}

function textoMotivo(item: MotivoInativacaoItem): string {
  const t =
    item.descricao ?? item.nome ?? item.motivo ?? item.texto ?? String(item.id)
  return String(t)
}

function extrairListaMotivos(payload: unknown): MotivoInativacaoItem[] {
  if (Array.isArray(payload)) {
    return payload.filter((x): x is MotivoInativacaoItem => x != null && typeof x === 'object' && 'id' in x)
  }
  if (payload && typeof payload === 'object') {
    const data = (payload as { data?: unknown }).data
    if (Array.isArray(data)) {
      return data.filter((x): x is MotivoInativacaoItem => x != null && typeof x === 'object' && 'id' in x)
    }
  }
  return []
}

export default function DesativarContaPage() {
  const router = useRouter()
  const [, setCookie] = useCookies(['token'])
  const [motivos, setMotivos] = useState<MotivoInativacaoItem[]>([])
  const [motivosLoading, setMotivosLoading] = useState(true)
  const [motivoId, setMotivoId] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const carregarMotivos = useCallback(async () => {
    setMotivosLoading(true)
    try {
      const res = await nextClient<unknown>('/api/motivo-inativacao')
      const lista = extrairListaMotivos(res)
      setMotivos(lista)
      if (lista.length === 0) {
        toast.danger('Não foi possível carregar os motivos de desativação.')
      }
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Falha ao carregar motivos.')
      setMotivos([])
    } finally {
      setMotivosLoading(false)
    }
  }, [])

  useEffect(() => {
    void carregarMotivos()
  }, [carregarMotivos])

  async function handleDesativarConta() {
    if (!motivoId || loading) return
    setLoading(true)
    try {
      await nextClient(`/api/usuario/inativar?motivoInativacaoId=${encodeURIComponent(motivoId)}`, {
        method: 'PUT',
      })
      setCookie('token', '', {
        path: '/',
        maxAge: 0,
        sameSite: 'lax',
      })
      toast.success('Conta desativada com sucesso.')
      router.push('/')
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : 'Não foi possível desativar a conta.')
    } finally {
      setLoading(false)
    }
  }

  const podeDesativar = Boolean(motivoId) && !motivosLoading && motivos.length > 0

  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-[#D8D8D8]">
      <header className="relative z-50 w-full shrink-0" style={{ backgroundColor: colors.white }}>
        <div
          className="mx-auto grid h-[72px] w-full max-w-screen-2xl items-center gap-x-3 px-8 sm:px-10 md:px-14 lg:px-16 xl:px-20 2xl:px-28"
          style={{
            gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)',
          }}
        >
          <div className="min-w-0 justify-self-start">
            <Image
              src="/logoSentiaBlack.png"
              alt="Sentia"
              width={150}
              height={48}
              className="w-[90px] object-contain"
              priority
            />
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex min-h-0 flex-1 items-center justify-center px-2">
            <div className="flex w-full max-w-sm flex-col items-start text-start">
              <img src="/betaProfileManSad.png" alt="Conta" width={56} height={56} className="mb-2 h-12 w-12 shrink-0 sm:mb-3 sm:h-14 sm:w-14" />
              <h1 className="shrink-0 text-[62px] font-bold leading-[0.95] text-white ">
                Desativar
                <br />
                sua conta?
              </h1>
              <p className="mt-2 w-full shrink-0 text-[20px] font-semibold text-black">
                Nos ajude a atender um pouco mais sobre o motivo de desativar conta.
              </p>
              <p className="mt-1.5 w-full shrink-0 text-[16px] text-black/80">
                Selecione abaixo o motivo que mais se ajusta para que possamos melhorar.
              </p>

              <div className="mt-3 flex w-full min-h-0 flex-col gap-1 overflow-hidden text-start">
                {motivosLoading ? (
                  <p className="shrink-0 text-sm text-black/70">Carregando motivos…</p>
                ) : (
                  motivos.map((item) => {
                    const idStr = String(item.id)
                    return (
                      <label
                        key={idStr}
                        className="flex w-full shrink-0 cursor-pointer items-center gap-2 rounded-md px-2 py-[2px] text-sm font-normal text-black hover:bg-black/5 "
                      >
                        <input
                          type="radio"
                          name="motivo-desativacao"
                          value={idStr}
                          checked={motivoId === idStr}
                          onChange={() => setMotivoId(idStr)}
                          className="h-4 w-4 accent-blue-600"
                          disabled={loading}
                        />
                        <span>{textoMotivo(item)}</span>
                      </label>
                    )
                  })
                )}
              </div>

              <div className="mt-4 flex w-full shrink-0 gap-3 sm:mt-5">
                <Button
                  text={loading ? 'Desativando conta...' : 'Desativar'}
                  loading={loading}
                  isDisabled={!podeDesativar || loading}
                  onPress={handleDesativarConta}
                  className="h-11 flex-1 p-0 cursor-pointer"
                  style={{ backgroundColor: colors.black }}
                />
                <Button
                  text="Voltar"
                  onPress={() => router.back()}
                  isDisabled={loading}
                  className="h-11 flex-1 p-0 cursor-pointer"
                  style={{ backgroundColor: '#fff', color: '#000', border: '1px solid #E4E4E7' }}
                />
              </div>

              <p className="mt-6 w-full shrink-0 pb-1 text-start text-xs text-black/80 sm:text-sm">
                Fale com nosso suporte:{' '}
                <a href="mailto:ola@wearesentia.com.br" className="font-medium text-[#1DA1F2] underline">
                  ola@wearesentia.com.br
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
