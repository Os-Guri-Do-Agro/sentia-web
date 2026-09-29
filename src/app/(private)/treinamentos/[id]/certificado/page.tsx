'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { colors } from '@/app/colors'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import {
  baixarElementoComoPdf16x9,
  sanitizarNomeArquivoPdf,
} from '@/app/service/pdfExport'
import type { ApiSuccess, TreinamentoCertificado } from '@/types/api/treinamento'
import { unwrapApiData } from '../../treinamentosUtils'

const MESES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const

const FUNDO_CERTIFICADO = '#E1E1E1'
const EXPORT_W = 1920
const EXPORT_H = 1080
const MARCA_DAGUA_SRC = '/certificado-marca-dagua.png'

function MarcaDaguaCertificado({ exportacao = false }: { exportacao?: boolean }) {
  const src =
    exportacao && typeof window !== 'undefined'
      ? `${window.location.origin}${MARCA_DAGUA_SRC}`
      : MARCA_DAGUA_SRC

  // Imagem preta com linhas claras → screen faz o preto sumir e deixa as linhas como marca d'água
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden
      crossOrigin={exportacao ? 'anonymous' : undefined}
      className={
        exportacao
          ? undefined
          : 'pointer-events-none absolute inset-0 z-0 h-full w-full object-cover mix-blend-screen opacity-40'
      }
      style={
        exportacao
          ? {
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            mixBlendMode: 'screen',
            opacity: 0.4,
            pointerEvents: 'none',
            zIndex: 0,
          }
          : undefined
      }
    />
  )
}

function formatarDataCertificado(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const dia = String(d.getDate()).padStart(2, '0')
  return `${dia} ${MESES_PT[d.getMonth()]} ${d.getFullYear()}`
}

function descricaoCertificado(cert: TreinamentoCertificado): string {
  const texto = cert.treinamento.descricao?.trim().replace(/\.+$/, '') || null
  // Espaços inseparáveis: a duração (e o •) não quebra no meio / sozinha
  const duracao = cert.treinamento.duracaoMinutos
    ? `${cert.treinamento.duracaoMinutos}min\u00A0de\u00A0conteúdo`
    : null
  if (texto && duracao) return `${texto}\u00A0•\u00A0${duracao}`
  return texto || duracao || ''
}

/** Layout exclusivo do PDF (não altera a tela). */
function CertificadoExportInline({ cert }: { cert: TreinamentoCertificado }) {
  const descricao = descricaoCertificado(cert)
  const preto = '#000000'
  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        width: '100%',
        height: '100%',
        /* Margens da página no PDF (html-to-image captura o padding) */
        padding: '100px 140px',
        color: preto,
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
        zIndex: 1,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${origin}/betaProfileMan2.png`}
          alt=""
          width={64}
          height={64}
          style={{
            width: 64,
            height: 64,
            objectFit: 'contain',
            flexShrink: 0,
            marginTop: 2,
            mixBlendMode: 'multiply',
          }}
          crossOrigin="anonymous"
        />
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 40,
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: '-0.025em',
              color: preto,
            }}
          >
            SENTIA
          </p>
          <p style={{ margin: '6px 0 0', fontSize: 20, color: preto }}>
            Certificado de conclusão |{' '}
            <span style={{ fontWeight: 700 }}>ID validação: {cert.codigoValidacao}</span>
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
        <div>
          <p style={{ margin: 0, fontSize: 26, color: preto }}>Certificamos que</p>
          <h1
            style={{
              margin: '6px 0 0',
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.1,
              color: preto,
            }}
          >
            {cert.participante.nome}
          </h1>
          {cert.organizacao.nome ? (
            <p style={{ margin: '8px 0 0', fontSize: 24, color: preto }}>{cert.organizacao.nome}</p>
          ) : null}
        </div>

        <div style={{ maxWidth: 1050 }}>
          <p style={{ margin: 0, fontSize: 26, color: preto }}>
            Concluiu com sucesso o treinamento:
          </p>
          <h2
            style={{
              margin: '6px 0 0',
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.15,
              color: preto,
            }}
          >
            {cert.treinamento.titulo}
          </h2>
          {descricao ? (
            <p
              style={{
                margin: '12px 0 0',
                fontSize: 24,
                lineHeight: 1.4,
                color: preto,
              }}
            >
              {descricao}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <p style={{ margin: 0, fontSize: 24, fontWeight: 400, color: preto }}>
          {formatarDataCertificado(cert.emitidoEm)}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${origin}/assinatura-joel-lopes.svg`}
          alt="Assinatura de Joel Lopes"
          width={300}
          height={70}
          style={{ display: 'block', marginTop: 12, width: 300, height: 'auto' }}
          crossOrigin="anonymous"
        />
        <p style={{ margin: '8px 0 0 20px', fontSize: 18, fontWeight: 700, color: preto }}>
          Joel Lopes, CEO Sentia
        </p>
        <p style={{ margin: '2px 0 0 40px', fontSize: 16, color: preto }}>
          Founder e CEO Sentia
        </p>
      </div>
    </div>
  )
}

/** Layout do certificado na tela. */
function CertificadoBody({
  cert,
  acoes,
}: {
  cert: TreinamentoCertificado
  acoes?: ReactNode
}) {
  const descricao = descricaoCertificado(cert)

  return (
    <div className="relative mx-auto flex h-full w-full max-w-[1600px] flex-col px-12 py-10 sm:px-16 sm:py-12 lg:px-20 xl:px-24">
      <div className="relative z-[1] flex h-full w-full flex-col justify-between">
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Image
              src="/betaProfileMan2.png"
              alt=""
              width={54}
              height={54}
              className="mt-0.5 size-[54px] shrink-0 object-contain mix-blend-multiply"
            />
            <div className="min-w-0">
              <p className="text-[28px] font-extrabold leading-none tracking-tight text-black sm:text-[32px]">
                SENTIA
              </p>
              <p className="mt-1 text-base text-black">
                Certificado de conclusão |{' '}
                <span className="font-bold">ID validação: {cert.codigoValidacao}</span>
              </p>
            </div>
          </div>
          {acoes}
        </div>

        <div className="flex min-h-0 shrink flex-col" style={{ gap: 44 }}>
          <div>
            <p className="text-lg text-black">Certificamos que</p>
            <h1 className="text-[clamp(2.25rem,5.5vh,4rem)] font-extrabold leading-tight text-black">
              {cert.participante.nome}
            </h1>
            {cert.organizacao.nome ? (
              <p className="text-base text-black">{cert.organizacao.nome}</p>
            ) : null}
          </div>

          <div>
            <p className="text-lg text-black">Concluiu com sucesso o treinamento:</p>
            <h2 className="max-w-[36ch] text-[clamp(2rem,5vh,3.75rem)] font-extrabold leading-tight text-black">
              {cert.treinamento.titulo}
            </h2>
            {descricao ? (
              <p className="mt-2 line-clamp-3 max-w-[72ch] text-base leading-snug text-black">
                {descricao}
              </p>
            ) : null}
          </div>
        </div>

        <div className="shrink-0">
          <p className="text-base font-normal text-black">
            {formatarDataCertificado(cert.emitidoEm)}
          </p>
          <Image
            src="/assinatura-joel-lopes.svg"
            alt="Assinatura de Joel Lopes"
            width={220}
            height={50}
            className="mt-2 h-auto w-[180px] sm:w-[220px]"
            unoptimized
          />
          <p className="ml-5 mt-1 text-base font-bold text-black">Joel Lopes, CEO Sentia</p>
          <p className="ml-10 text-[12px] text-black">Founder e CEO Sentia</p>
        </div>
      </div>
    </div>
  )
}

export default function TreinamentoCertificadoPage() {
  const params = useParams()
  const router = useRouter()
  const id = typeof params.id === 'string' ? params.id : ''
  const exportRef = useRef<HTMLDivElement>(null)

  const [cert, setCert] = useState<TreinamentoCertificado | null>(null)
  const [loading, setLoading] = useState(true)
  const [baixando, setBaixando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [erroDownload, setErroDownload] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setErro(null)
    try {
      let raw: TreinamentoCertificado | ApiSuccess<TreinamentoCertificado>
      try {
        raw = await nextClient<TreinamentoCertificado | ApiSuccess<TreinamentoCertificado>>(
          `/api/treinamento/${encodeURIComponent(id)}/certificado`,
        )
      } catch (e) {
        if (e instanceof NextClientError && e.status === 404) {
          raw = await nextClient<TreinamentoCertificado | ApiSuccess<TreinamentoCertificado>>(
            `/api/treinamento/${encodeURIComponent(id)}/certificado`,
            { method: 'POST' },
          )
        } else {
          throw e
        }
      }
      setCert(unwrapApiData(raw))
    } catch (e) {
      setErro(
        e instanceof NextClientError
          ? e.message
          : 'Não foi possível carregar o certificado.',
      )
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void carregar()
  }, [carregar])

  function voltarAoModulo() {
    router.push(`/treinamentos/${encodeURIComponent(id)}`)
  }

  async function baixarCertificado() {
    const el = exportRef.current
    if (!el || !cert || baixando) return
    setBaixando(true)
    setErroDownload(null)
    try {
      const nome = sanitizarNomeArquivoPdf(
        `certificado-${cert.codigoValidacao || cert.participante.nome}`,
      )
      await baixarElementoComoPdf16x9(el, nome, {
        backgroundColor: FUNDO_CERTIFICADO,
        larguraPx: EXPORT_W,
        alturaPx: EXPORT_H,
        jpegQuality: 0.95,
        pixelRatio: 1,
      })
    } catch {
      setErroDownload('Não foi possível baixar o certificado. Tente novamente.')
    } finally {
      setBaixando(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#E1E1E1] p-6">
        <p className="text-sm" style={{ color: colors.grayMuted }}>
          Carregando certificado…
        </p>
      </div>
    )
  }

  if (erro || !cert) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#E1E1E1] p-6">
        <p className="text-sm text-red-600">{erro ?? 'Certificado indisponível.'}</p>
        <button
          type="button"
          onClick={voltarAoModulo}
          className="cursor-pointer rounded-[8px] border border-neutral-200 bg-white px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-black"
        >
          Voltar ao módulo
        </button>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#E1E1E1]">
      <MarcaDaguaCertificado />
      <div className="relative z-[1] flex h-full min-h-0 w-full flex-col">
        <CertificadoBody
          cert={cert}
          acoes={
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={voltarAoModulo}
                className="cursor-pointer rounded-[8px] border border-neutral-200 bg-white px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-black transition-opacity hover:opacity-80"
              >
                Voltar ao módulo
              </button>
              <button
                type="button"
                onClick={() => void baixarCertificado()}
                disabled={baixando}
                className="cursor-pointer rounded-[8px] px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                style={{ backgroundColor: colors.blueButton }}
              >
                {baixando ? 'Gerando…' : 'Baixar certificado'}
              </button>
            </div>
          }
        />
      </div>

      {/* Fonte da captura — clonada no download via pdf-capture-root */}
      <div
        ref={exportRef}
        aria-hidden
        className="pointer-events-none fixed top-0 box-border overflow-hidden"
        style={{
          left: -20000,
          width: EXPORT_W,
          height: EXPORT_H,
          backgroundColor: FUNDO_CERTIFICADO,
          color: '#000',
        }}
      >
        <MarcaDaguaCertificado exportacao />
        <CertificadoExportInline cert={cert} />
      </div>

      {erroDownload ? (
        <p className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded bg-white px-3 py-2 text-sm text-red-600 shadow">
          {erroDownload}
        </p>
      ) : null}
    </div>
  )
}
