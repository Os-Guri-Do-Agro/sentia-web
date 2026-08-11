'use client'

import { createRoot, type Root } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { baixarPaginasComoPdfA4 } from '@/app/service/pdfExport'
import {
  LaudoPdfDocument,
  type LaudoPdfDocumentProps,
} from './LaudoPdfDocument'

function aguardarFrames(n = 2): Promise<void> {
  return new Promise((resolve) => {
    const step = (restante: number) => {
      if (restante <= 0) {
        resolve()
        return
      }
      requestAnimationFrame(() => step(restante - 1))
    }
    step(n)
  })
}

function aguardarImagens(container: HTMLElement): Promise<void> {
  const imgs = [...container.querySelectorAll('img')]
  if (imgs.length === 0) return Promise.resolve()
  return Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve()
            return
          }
          img.addEventListener('load', () => resolve(), { once: true })
          img.addEventListener('error', () => resolve(), { once: true })
        }),
    ),
  ).then(() => undefined)
}

/**
 * Monta o documento paginado off-screen, exporta e desmonta.
 */
export async function baixarLaudoNr1Pdf(
  props: LaudoPdfDocumentProps,
  nomeArquivoBase: string,
): Promise<void> {
  const host = document.createElement('div')
  host.className = 'pdf-capture-root'
  host.setAttribute('data-laudo-pdf-host', '')
  host.setAttribute('data-print-ativo', '')
  document.body.appendChild(host)

  let root: Root | null = null
  try {
    root = createRoot(host)
    flushSync(() => {
      root!.render(<LaudoPdfDocument {...props} />)
    })

    await (document.fonts?.ready ?? Promise.resolve())
    await aguardarFrames(3)
    await aguardarImagens(host)

    const paginas = [...host.querySelectorAll<HTMLElement>('[data-laudo-pdf-page]')]
    if (paginas.length === 0) {
      throw new Error('Falha ao montar páginas do laudo para PDF')
    }

    await baixarPaginasComoPdfA4(paginas, nomeArquivoBase)
  } finally {
    root?.unmount()
    host.remove()
  }
}
