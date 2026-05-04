'use client'

import { useCallback, useEffect, useState } from 'react'
import { colors } from '@/app/colors'
import AppLoading from '@/app/components/ui/appLoading'
import { nextClient } from '@/app/service/nextClient'
import type { EnvioMeItem } from '@/types/models/envio-me'

type ApiEnvelope<T> = {
  success?: boolean
  data?: T
}

function empresaOuCentroLabel(questionario: EnvioMeItem['questionario'] | undefined): string {
  if (!questionario) return '—'
  const centro = questionario.centroCusto?.nome?.trim()
  if (centro) return centro
  const empresa = questionario.empresa
  if (!empresa) return '—'
  const nome = empresa.nomeFantasia?.trim()
  const razao = empresa.razaoSocial?.trim()
  return nome || razao || '—'
}

function formatEnvioDate(iso: string): string {
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '—'
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
    }).format(d)
  } catch {
    return '—'
  }
}

export default function UsuarioHomeClient() {
  const [envios, setEnvios] = useState<EnvioMeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await nextClient<ApiEnvelope<EnvioMeItem[]>>('/api/envio/me')
      const list = Array.isArray(res.data) ? res.data : []
      setEnvios(list)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível carregar seus envios.')
      setEnvios([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const listaVazia = !loading && !error && envios.length === 0

  return (
    <div
      className="flex h-full min-h-0 w-full flex-col overflow-hidden"
      style={{ backgroundColor: colors.white }}
    >
      <div className="flex min-h-0 flex-1 w-full flex-col items-center justify-start overflow-y-auto overflow-x-hidden p-15">
        {!loading && !listaVazia ? (
          <div className="mb-8 w-full max-w-6xl shrink-0">
            <h2 className="text-3xl font-bold" style={{ color: colors.black }}>
              Suas respostas
            </h2>
            <span style={{ color: colors.gray }}>
              Questionários que você já respondeu.
            </span>
          </div>
        ) : null}

        <div
          className={`w-full max-w-6xl ${
            loading || listaVazia
              ? 'flex min-h-0 flex-1 flex-col items-center justify-center'
              : 'pb-[72px]'
          }`}
        >
          {error ? (
            <p className="mb-4 text-sm" style={{ color: '#b91c1c' }}>
              {error}
            </p>
          ) : null}

          {loading ? (
            <AppLoading text="Carregando envios..." />
          ) : listaVazia ? (
            <div className="flex flex-col items-center justify-center px-4 py-8">
              <div className="flex max-w-md flex-col items-center text-center">
                <img className="mb-4 h-[64px] w-[64px]" src="/betaProfileMan2.png" alt="" />
                <h3 className="text-center text-2xl font-bold text-black">
                  Ainda sem envios
                </h3>
                <p className="mt-1 text-sm font-medium text-[#888888]">
                  Quando você responder um questionário pelo link compartilhado pela sua empresa, ele
                  aparecerá aqui.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div
                className="mb-1 grid items-center gap-3 px-4 py-3"
                style={{
                  gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1.4fr) minmax(0, 1fr)',
                  color: colors.grayMuted,
                }}
              >
                <span className="text-xs font-medium uppercase tracking-wide">Questionário</span>
                <span className="text-xs font-medium uppercase tracking-wide">Empresa</span>
                <span className="text-xs font-medium uppercase tracking-wide">Enviado em</span>
              </div>

              <div className="flex flex-col">
                {envios.map((row, i) => {
                  const origem = empresaOuCentroLabel(row.questionario)
                  return (
                    <div
                      key={row.id}
                      className="grid items-center gap-3 px-4 py-4"
                      style={{
                        gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1.4fr) minmax(0, 1fr)',
                        borderTop: `1px solid ${colors.grayLight}`,
                        borderBottom:
                          i === envios.length - 1 ? `1px solid ${colors.grayLight}` : undefined,
                      }}
                    >
                      <span
                        className="min-w-0 truncate text-[15px] font-bold"
                        style={{ color: colors.black }}
                        title={row.questionario?.titulo ?? ''}
                      >
                        {row.questionario?.titulo?.trim() || 'Questionário'}
                      </span>
                      <span
                        className="min-w-0 truncate text-[15px]"
                        style={{ color: colors.black }}
                        title={origem}
                      >
                        {origem}
                      </span>
                      <span className="min-w-0 text-[15px]" style={{ color: colors.black }}>
                        {formatEnvioDate(row.createdAt)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
