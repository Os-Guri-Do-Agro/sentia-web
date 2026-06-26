'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { colors } from '@/app/colors'
import AppLoading from '@/app/components/ui/appLoading'
import PaginationControls from '@/app/(private)/questionnaire/list/PaginationControls'
import { PaginatedResponse } from '@/app/service/paginetedResponse'
import { nextClient } from '@/app/service/nextClient'
import type { EnvioMeItem } from '@/types/models/envio-me'
import { IconInstagram, IconLinkedIn } from '@/icons/icons'

const PAGE_SIZE = 5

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
  const [page, setPage] = useState(1)
  const [envios, setEnvios] = useState<EnvioMeItem[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await nextClient<PaginatedResponse<EnvioMeItem>>(
        `/api/envio/me?page=${page}&pageSize=${PAGE_SIZE}`,
      )
      const itens = res.data?.itens ?? []
      const total = typeof res.data?.total === 'number' ? res.data.total : itens.length
      setEnvios(itens)
      setTotalPages(Math.max(1, res.data?.totalPages ?? 1))
      setTotalCount(total)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível carregar seus envios.')
      setEnvios([])
      setTotalPages(1)
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    void load()
  }, [load])

  const listaVazia = !loading && !error && totalCount === 0
  const temEnvios = totalCount > 0

  return (
    <div
      className="flex min-h-full w-full flex-col items-center overflow-x-hidden px-15 pt-15 pb-2"
      style={{ backgroundColor: colors.white }}
    >
      <div className="flex w-full max-w-6xl flex-1 flex-col">
        {temEnvios ? (
          <div className="mb-8 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <img
                className="mb-2 h-10 w-10"
                src="/betaProfileMan2.png"
                alt=""
                aria-hidden
              />
              <h2 className="text-3xl font-bold" style={{ color: colors.black }}>
                Suas respostas
              </h2>
              <span style={{ color: colors.gray }}>
                Questionários que você já respondeu.
              </span>
            </div>
            <Link
              href="/privacidade-respostas"
              className="inline-flex self-end shrink-0 items-center justify-center rounded-[8px] px-6 py-2.5 text-base font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: colors.blueButton }}
            >
              Privacidade das respostas
            </Link>
          </div>
        ) : null}

        <div
          className={`flex w-full flex-1 flex-col ${(loading && !temEnvios) || listaVazia ? 'items-center justify-center' : ''
            }`}
        >
          {error ? (
            <p className="mb-4 text-sm" style={{ color: '#b91c1c' }}>
              {error}
            </p>
          ) : null}

          {loading && !temEnvios ? (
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
          ) : loading ? (
            <AppLoading
              text="Carregando envios..."
              className="flex w-full flex-col items-center justify-center gap-3 py-16"
            />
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

              {totalPages > 1 ? (
                <PaginationControls
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              ) : null}
            </>
          )}
        </div>
      </div>

      <footer className="mt-auto w-full shrink-0 px-4 pb-6 pt-6">
        <div className="relative mx-auto flex w-full max-w-screen-2xl flex-col items-center">
          <div className="flex items-center gap-6 text-black">
            <a
              href="https://www.instagram.com/sentia.health/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black transition-opacity hover:opacity-80"
              aria-label="Instagram"
            >
              <IconInstagram className="h-7 w-7" />
            </a>
            <a
              href="https://www.linkedin.com/company/wearesentia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black transition-opacity hover:opacity-80"
              aria-label="LinkedIn"
            >
              <IconLinkedIn className="h-7 w-7" />
            </a>
          </div>
          <p className="mt-2 max-w-3xl text-center text-sm font-bold leading-relaxed text-black">
            Copyright ©{new Date().getFullYear()} Sentia
          </p>
        </div>
      </footer>
    </div>
  )
}
