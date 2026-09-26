'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import { colors } from '@/app/colors'
import TreinamentoFlowHeader from '@/app/components/layout/treinamentoFlowHeader'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import type { ApiSuccess, TreinamentoDetalhe } from '@/types/api/treinamento'
import { unwrapApiData } from '../treinamentosUtils'

export default function TreinamentoLandingPage() {
  const params = useParams()
  const router = useRouter()
  const id = typeof params.id === 'string' ? params.id : ''

  const [data, setData] = useState<TreinamentoDetalhe | null>(null)
  const [loading, setLoading] = useState(true)
  const [iniciando, setIniciando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    async function load() {
      setLoading(true)
      setErro(null)
      try {
        const raw = await nextClient<TreinamentoDetalhe | ApiSuccess<TreinamentoDetalhe>>(
          `/api/treinamento/${encodeURIComponent(id)}`,
        )
        if (!cancelled) setData(unwrapApiData(raw))
      } catch (e) {
        if (!cancelled) {
          setErro(
            e instanceof NextClientError
              ? e.message
              : 'Não foi possível carregar o treinamento.',
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [id])

  async function comecar() {
    if (!id || iniciando) return
    setIniciando(true)
    setErro(null)
    try {
      await nextClient(`/api/treinamento/${encodeURIComponent(id)}/iniciar`, {
        method: 'POST',
      })
      router.push(`/treinamentos/${encodeURIComponent(id)}/conteudo`)
    } catch (e) {
      setErro(
        e instanceof NextClientError
          ? e.message
          : 'Não foi possível iniciar o treinamento.',
      )
      setIniciando(false)
    }
  }

  const percentual = data?.progresso.percentual ?? 0
  const concluido = data?.progresso.status === 'CONCLUIDO'
  const ctaLabel =
    data?.progresso.status === 'EM_CURSO'
      ? 'Continuar o treinamento'
      : data?.progresso.status === 'CONCLUIDO'
        ? 'Revisar o treinamento'
        : 'Começar o treinamento'

  return (
    <div className="flex min-h-full flex-col bg-white">
      <TreinamentoFlowHeader
        percentual={percentual}
        concluido={concluido}
        onBack={() => router.push('/treinamentos?aba=meus-treinamentos')}
      />

      {loading ? (
        <p className="p-8 text-sm" style={{ color: colors.grayMuted }}>
          Carregando…
        </p>
      ) : erro && !data ? (
        <p className="p-8 text-sm text-red-600">{erro}</p>
      ) : data ? (
        <>
          <section className="w-full px-5 py-8 sm:px-8" style={{ backgroundColor: colors.blueLight }}>
            <div className="mx-auto w-full max-w-[1200px]">
              <Image
                src="/betaProfileMan2.png"
                alt=""
                width={48}
                height={48}
                className="mb-2 size-12 rounded-full"
              />
              <p className="text-[18px]" style={{ color: colors.white }}>
                Público-alvo: {data.publicoAlvo}
              </p>
              <h1 className="max-w-3xl text-[28px] font-bold leading-tight text-black sm:text-[32px]">
                {data.titulo}
              </h1>
              <p className="text-[16px] leading-relaxed" style={{ color: colors.black }}>
                {data.descricao}
              </p>
            </div>
          </section>

          <section className="w-full flex-1 bg-white px-5 py-8 sm:px-8">
            <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
              <div className="flex flex-col gap-5">
                <article
                  className="rounded-[12px] bg-white p-4 sm:p-6"
                  style={{ border: `1px solid ${colors.grayBackground}` }}
                >
                  <h2 className="mb-3 text-lg font-bold text-black">O que você aprenderá:</h2>
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(data.aprendizados ?? []).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-black">
                        <Check
                          size={16}
                          className="mt-0.5 shrink-0"
                          style={{ color: colors.black }}
                          aria-hidden
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>

                <article
                  className="rounded-[12px] bg-white p-4 sm:p-6"
                  style={{ border: `1px solid ${colors.grayBackground}` }}
                >
                  <h2 className="mb-3 text-lg font-bold text-black">Este curso inclui:</h2>
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <li className="flex items-start gap-2 text-sm text-black">
                      <Check
                        size={16}
                        className="mt-0.5 shrink-0"
                        style={{ color: colors.black }}
                        aria-hidden
                      />
                      <span>{data.duracaoMinutos} min de conteúdos sob demanda</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-black">
                      <Check
                        size={16}
                        className="mt-0.5 shrink-0"
                        style={{ color: colors.black }}
                        aria-hidden
                      />
                      <span>Certificado de conclusão</span>
                    </li>
                  </ul>
                </article>
              </div>

              <div className="flex flex-col gap-5">
                <article
                  className="rounded-[12px] bg-white p-4 sm:p-6"
                  style={{ border: `1px solid ${colors.grayBackground}` }}
                >
                  <h2 className="mb-3 text-lg font-bold text-black">Habilidades a desenvolver:</h2>
                  <div className="flex flex-wrap gap-2">
                    {(data.habilidades ?? []).map((hab) => (
                      <span
                        key={hab}
                        className="rounded-[6px] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide"
                        style={{ backgroundColor: '#F4F1FE', color: '#6E25D1' }}
                      >
                        {hab}
                      </span>
                    ))}
                  </div>
                </article>

                <article
                  className="rounded-[12px] bg-white p-4 sm:p-6"
                  style={{ border: `1px solid ${colors.grayBackground}` }}
                >
                  <h2 className="mb-3 text-lg font-bold text-black">Supervisão profissional:</h2>
                  <p className="text-sm leading-relaxed" style={{ color: colors.grayText }}>
                    {data.textoSupervisao}
                  </p>
                </article>

                {erro ? <p className="text-sm text-red-600">{erro}</p> : null}

                <button
                  type="button"
                  onClick={() => void comecar()}
                  disabled={iniciando}
                  className="w-fit shrink-0 self-start cursor-pointer rounded-[8px] px-3 py-2 text-sm font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundColor: colors.blueButton }}
                >
                  {iniciando ? 'Iniciando...' : ctaLabel}
                </button>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}
