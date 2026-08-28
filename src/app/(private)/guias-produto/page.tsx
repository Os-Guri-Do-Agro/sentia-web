'use client'

import { colors } from '@/app/colors'
import Image from 'next/image'
import { GUIAS_PRODUTO } from './guiasProdutoData'
import { useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'

export default function GuiasProdutoPage() {
  useRegistrarUsoPlataformaMount('GUIAS_PRODUTO')
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-6 py-8 sm:px-10 sm:py-10">
      <div className="mb-10 flex flex-col items-center text-center">
        <Image
          src="/betaProfileMan2.png"
          alt=""
          width={58}
          height={58}
          className="mb-3 size-14 object-contain"
        />
        <h1 className="text-[30px] font-bold leading-tight text-black">Guias de produto</h1>
        <p className="mt-2 max-w-[500px] text-[18px] leading-snug" style={{ color: colors.grayMuted }}>
          Aprenda a usar as diferentes funcionalidades do produto Sentia.
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {GUIAS_PRODUTO.map((guia) => (
          <article
            key={guia.id}
            className="flex min-h-[240px] flex-col rounded-[8px] border border-neutral-200 bg-white p-4"
          >
            <span
              className="mb-4 inline-flex w-fit rounded-[4px] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide"
              style={{ backgroundColor: '#E5E5E5', color: colors.black }}
            >
              PDF
            </span>

            <div className="flex-1">
              <p className="text-sm font-medium text-black">Guias de produto</p>
              <p className="mt-1 text-lg font-bold leading-snug text-black">{guia.categoria}</p>
            </div>

            <a
              href={guia.pdfUrl}
              download={guia.nomeArquivo}
              className="mt-4 text-sm font-semibold transition-opacity hover:opacity-80"
              style={{ color: colors.blueButton }}
            >
              Baixar PDF
            </a>
          </article>
        ))}
      </div>
    </div>
  )
}
