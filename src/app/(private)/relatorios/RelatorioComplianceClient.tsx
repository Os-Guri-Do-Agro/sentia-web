'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useCookies } from 'react-cookie'
import { Download, Loader2 } from 'lucide-react'
import AppLoading from '@/app/components/ui/appLoading'
import Button from '@/app/components/ui/appButton'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import type { RelatorioComplianceData } from '@/types/api/relatorio-compliance'
import type { CentroCusto } from '@/types/models/centro-custo'
import type { Empresa } from '@/types/models/empresa'
import { extrairData } from '@/utils/extrairData'
import {
  displayNomeEscopo,
  subtituloRelatorioCompliance,
} from '@/utils/rotuloClienteEscopo'
import {
  apiPathRelatorioCompliance,
  metaRelatorioCompliance,
  type RelatorioComplianceTipo,
} from './constants'
import { colors } from '@/app/colors'

const HEADER_BG = '#4A0380'
const TITULO_ACCENT = '#D5A0FB'

type Props = {
  tipo: RelatorioComplianceTipo
}

function textoComNegrito(texto: string): ReactNode {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g)
  return partes.map((parte, i) => {
    if (parte.startsWith('**') && parte.endsWith('**')) {
      return <strong key={i}>{parte.slice(2, -2)}</strong>
    }
    return <span key={i}>{parte}</span>
  })
}

export default function RelatorioComplianceClient({ tipo }: Props) {
  const meta = metaRelatorioCompliance(tipo)
  const [cookies] = useCookies(['token'])
  const { empresaId, centroCustoId } = useMemo(
    () => getUserClaimsFromToken(cookies.token),
    [cookies.token],
  )

  const capturaRef = useRef<HTMLDivElement>(null)
  const [subtitulo, setSubtitulo] = useState('—')
  const [loadingEscopo, setLoadingEscopo] = useState(true)
  const [loadingRelatorio, setLoadingRelatorio] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [dados, setDados] = useState<RelatorioComplianceData | null>(null)
  const [gerandoPdf, setGerandoPdf] = useState(false)

  const carregarEscopo = useCallback(async () => {
    setLoadingEscopo(true)
    try {
      let nomeEmpresa: string | null = null
      let nomeCentro: string | null = null

      if (centroCustoId?.trim()) {
        const raw = await nextClient<CentroCusto | { data: CentroCusto }>(
          `/api/centro-custo/${encodeURIComponent(centroCustoId)}`,
        )
        const centro = extrairData(raw)
        nomeCentro = displayNomeEscopo(centro.nomeFantasia, centro.razaoSocial)
        nomeEmpresa = displayNomeEscopo(
          centro.empresa?.nomeFantasia,
          centro.empresa?.razaoSocial,
        )

        if (!nomeEmpresa && centro.empresaId) {
          try {
            const empRaw = await nextClient<Empresa | { data: Empresa }>(
              `/api/empresa/${encodeURIComponent(centro.empresaId)}`,
            )
            const empresa = extrairData(empRaw)
            nomeEmpresa = displayNomeEscopo(empresa.nomeFantasia, empresa.razaoSocial)
          } catch {
            // Mantém o que já temos do centro
          }
        }
      } else if (empresaId?.trim()) {
        const raw = await nextClient<Empresa | { data: Empresa }>(
          `/api/empresa/${encodeURIComponent(empresaId)}`,
        )
        const empresa = extrairData(raw)
        nomeEmpresa = displayNomeEscopo(empresa.nomeFantasia, empresa.razaoSocial)
      }

      setSubtitulo(subtituloRelatorioCompliance(nomeEmpresa, nomeCentro))
    } catch {
      setSubtitulo(subtituloRelatorioCompliance(null, null))
    } finally {
      setLoadingEscopo(false)
    }
  }, [centroCustoId, empresaId])

  const carregarRelatorio = useCallback(async () => {
    setLoadingRelatorio(true)
    setErro(null)
    try {
      const raw = await nextClient<RelatorioComplianceData | { data: RelatorioComplianceData }>(
        apiPathRelatorioCompliance(tipo),
      )
      setDados(extrairData(raw))
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar o relatório'))
      setDados(null)
    } finally {
      setLoadingRelatorio(false)
    }
  }, [tipo])

  useEffect(() => {
    void carregarEscopo()
  }, [carregarEscopo])

  useEffect(() => {
    void carregarRelatorio()
  }, [carregarRelatorio])

  async function baixarPdf() {
    if (!capturaRef.current || gerandoPdf || !dados) return
    setGerandoPdf(true)
    try {
      await baixarElementoComoPdfA4(
        capturaRef.current,
        `relatorio-${meta.tipo}`,
        {
          tituloDocumento: `Relatorio ${meta.nomeTitulo}`,
          margemPaginaMm: 0,
          jpegQuality: 0.95,
          pixelRatio: 2,
        },
      )
    } finally {
      setGerandoPdf(false)
    }
  }

  const loading = loadingEscopo || loadingRelatorio

  return (
    <div className="relative bg-white">
      <div ref={capturaRef} data-relatorio-compliance-pdf className="w-full bg-white">
        <section
          className="relatorio-compliance-hero w-full py-8 sm:py-10"
          style={{ backgroundColor: HEADER_BG }}
        >
          <div className="mx-auto w-full max-w-[1240px] px-6 sm:px-10">
            <div className="flex w-full items-center gap-3">
              <img
                src="/betaProfileMan2.png"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 object-contain"
                aria-hidden
              />
              <img
                src="/logoSentiaWhite.png"
                alt="Sentia"
                width={120}
                height={28}
                className="h-7 w-auto shrink-0 object-contain"
              />
              <button
                type="button"
                data-pdf-exclude
                disabled={gerandoPdf || loading || !dados}
                onClick={() => void baixarPdf()}
                className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md border border-white bg-white px-3 py-1.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                style={{ color: colors.blueButton }}
              >
                {gerandoPdf ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden />
                ) : (
                  <>
                    Baixar PDF
                    <Download size={16} aria-hidden />
                  </>
                )}
              </button>
            </div>

            <h1
              className="mt-3 text-[2rem] font-bold leading-tight sm:text-[2.5rem]"
              style={{ lineHeight: 1.15 }}
            >
              <span className="font-semibold" style={{ color: '#ffffff' }}>
                Relatório:{' '}
              </span>
              <span style={{ color: TITULO_ACCENT }}>{meta.nomeTitulo}</span>
            </h1>
            <p
              className="mt-3 text-sm font-medium sm:text-base"
              style={{ color: '#ffffff' }}
            >
              {loadingEscopo ? '…' : subtitulo}
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1240px] px-6 py-8 sm:px-10 sm:py-10">
          {loading ? (
            <div className="flex min-h-[40vh] items-center justify-center">
              <AppLoading />
            </div>
          ) : erro ? (
            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4">
              <p className="text-center text-sm text-red-600">{erro}</p>
              <Button text="Tentar novamente" onClick={() => void carregarRelatorio()} />
            </div>
          ) : dados ? (
            <div className="relatorio-compliance-corpo space-y-8 text-black">
              {dados.secoes.map((secao) => (
                <div key={secao.titulo} className="space-y-3">
                  <h2 className="text-lg font-bold sm:text-xl">{secao.titulo}</h2>
                  {secao.intro?.trim() ? (
                    <p className="text-[15px] leading-relaxed text-black">
                      {textoComNegrito(secao.intro)}
                    </p>
                  ) : null}
                  {secao.itens.length > 0 ? (
                    <ul className="list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed">
                      {secao.itens.map((item, idx) => (
                        <li key={`${secao.titulo}-${idx}`}>{textoComNegrito(item)}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
              {dados.rodape?.trim() ? (
                <p className="pt-2 text-sm leading-relaxed text-slate-700">{dados.rodape}</p>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}
