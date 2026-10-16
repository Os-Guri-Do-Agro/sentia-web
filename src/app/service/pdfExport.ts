import { toCanvas } from 'html-to-image'
import { jsPDF } from 'jspdf'

const ATRIBUTO_PRINT_ATIVO = 'data-print-ativo'
const ATRIBUTO_PRINT_AREA = 'data-print-area'
const CLASSE_CAPTURE_ROOT = 'pdf-capture-root'
const LARGURA_CONTEUDO_PDF_PX = 1240
const MARGEM_PAGINA_MM = 12
const CSS_VAR_ESCALA = '--pdf-print-scale'

export type PdfExportOptions = {
  /** Nome do arquivo (sem extensão). */
  tituloDocumento?: string
  margemPaginaMm?: number
  jpegQuality?: number
  pixelRatio?: number
  /** Captura o elemento na largura da tela, sem o layout fixo de 1240px. */
  igualATela?: boolean
}

export function sanitizarNomeArquivoPdf(nome: string, maxLength = 80): string {
  const limpo = nome.replace(/[/\\?%*:|"<>]/g, '-').trim().slice(0, maxLength)
  return limpo || 'documento'
}

/** Escala o layout desktop (1240px) para caber na largura útil do A4. */
export function calcularEscalaImpressaoA4(margemPaginaMm = MARGEM_PAGINA_MM): number {
  const larguraUtilMm = 210 - margemPaginaMm * 2
  const larguraUtilPx = (larguraUtilMm * 96) / 25.4
  return Math.min(1, larguraUtilPx / LARGURA_CONTEUDO_PDF_PX)
}

function encontrarContainerImpressao(element: HTMLElement): HTMLElement {
  let atual: HTMLElement | null = element
  while (atual) {
    if ([...atual.classList].some((classe) => classe.includes('1240px'))) {
      return atual
    }
    atual = atual.parentElement
  }
  return element
}

function aguardarLayout(element: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      void element.offsetHeight
      requestAnimationFrame(() => resolve())
    })
  })
}

function sincronizarCanvasNoClone(origem: HTMLElement, clone: HTMLElement): void {
  const canvasOrigem = origem.querySelectorAll('canvas')
  const canvasClone = clone.querySelectorAll('canvas')
  canvasOrigem.forEach((orig, indice) => {
    const dest = canvasClone[indice]
    if (!(dest instanceof HTMLCanvasElement) || !(orig instanceof HTMLCanvasElement)) return
    dest.width = orig.width
    dest.height = orig.height
    dest.getContext('2d')?.drawImage(orig, 0, 0)
  })
}

function prepararCloneParaCaptura(container: HTMLElement, igualATela = false): {
  clone: HTMLElement
  remover: () => void
} {
  const root = document.createElement('div')
  root.className = CLASSE_CAPTURE_ROOT
  if (!igualATela) root.setAttribute(ATRIBUTO_PRINT_ATIVO, '')

  const clone = container.cloneNode(true) as HTMLElement
  if (igualATela) {
    clone.style.width = `${container.offsetWidth}px`
    clone.style.maxWidth = 'none'
  } else {
    clone.setAttribute(ATRIBUTO_PRINT_AREA, '')
  }
  clone.querySelectorAll('[data-pdf-exclude]').forEach((el) => el.remove())
  sincronizarCanvasNoClone(container, clone)

  root.appendChild(clone)
  document.body.appendChild(root)

  return {
    clone,
    remover: () => root.remove(),
  }
}

function recortarFaixaCanvas(
  fonte: HTMLCanvasElement,
  offsetYPx: number,
  alturaPx: number,
): HTMLCanvasElement {
  const faixa = document.createElement('canvas')
  faixa.width = fonte.width
  faixa.height = alturaPx
  const ctx = faixa.getContext('2d')
  if (ctx) {
    ctx.drawImage(fonte, 0, offsetYPx, fonte.width, alturaPx, 0, 0, fonte.width, alturaPx)
  }
  return faixa
}

export function salvarCanvasComoPdfA4(
  canvas: HTMLCanvasElement,
  nomeBase: string,
  options?: { jpegQuality?: number; margemPaginaMm?: number },
): void {
  const nome = sanitizarNomeArquivoPdf(nomeBase)
  const q = options?.jpegQuality ?? 0.92
  const margem = options?.margemPaginaMm ?? MARGEM_PAGINA_MM
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const imgRenderWidth = pageWidth - margem * 2
  const alturaUtilMm = pageHeight - margem * 2

  // px/mm na largura do PDF — cada faixa é recortada do canvas (sem sobrepor páginas)
  const pxPorMm = canvas.width / imgRenderWidth
  const alturaFaixaPx = Math.floor(alturaUtilMm * pxPorMm)

  let offsetYPx = 0
  let pagina = 0

  while (offsetYPx < canvas.height) {
    if (pagina > 0) pdf.addPage()

    const alturaPx = Math.min(alturaFaixaPx, canvas.height - offsetYPx)
    const faixa = recortarFaixaCanvas(canvas, offsetYPx, alturaPx)
    const faixaData = faixa.toDataURL('image/jpeg', q)
    const alturaFaixaMm = alturaPx / pxPorMm

    pdf.addImage(faixaData, 'JPEG', margem, margem, imgRenderWidth, alturaFaixaMm)

    offsetYPx += alturaPx
    pagina += 1
  }

  pdf.save(`${nome}.pdf`)
}

/**
 * Gera e baixa o PDF diretamente, sem diálogo de impressão e sem alterar a tela visível.
 */
export async function baixarElementoComoPdfA4(
  element: HTMLElement,
  nomeArquivoBase: string,
  options?: PdfExportOptions,
): Promise<void> {
  const { tituloDocumento, margemPaginaMm, jpegQuality, pixelRatio, igualATela } = options ?? {}
  const nome = sanitizarNomeArquivoPdf(tituloDocumento ?? nomeArquivoBase)
  const container = igualATela ? element : encontrarContainerImpressao(element)
  const larguraCaptura = igualATela
    ? element.offsetWidth
    : element.hasAttribute('data-relatorio-compliance-pdf') ||
        container.hasAttribute('data-relatorio-compliance-pdf')
      ? LARGURA_CONTEUDO_PDF_PX
      : container.scrollWidth
  const { clone, remover } = prepararCloneParaCaptura(container, igualATela === true)

  try {
    await (document.fonts?.ready ?? Promise.resolve())
    await aguardarLayout(clone)

    const canvas = await toCanvas(clone, {
      pixelRatio: pixelRatio ?? 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
      width: larguraCaptura,
      height: clone.scrollHeight,
    })

    salvarCanvasComoPdfA4(canvas, nome, { jpegQuality, margemPaginaMm })
  } finally {
    remover()
  }
}

/**
 * Gera PDF A4 com uma imagem por página HTML já paginada (sem slice vertical).
 * Cada elemento deve ser uma folha completa (ex.: `.laudo-pdf-page`).
 */
export async function baixarPaginasComoPdfA4(
  paginas: HTMLElement[],
  nomeArquivoBase: string,
  options?: PdfExportOptions,
): Promise<void> {
  if (paginas.length === 0) {
    throw new Error('Nenhuma página para exportar')
  }

  const { tituloDocumento, jpegQuality, pixelRatio } = options ?? {}
  const nome = sanitizarNomeArquivoPdf(tituloDocumento ?? nomeArquivoBase)
  const q = jpegQuality ?? 0.92
  const escalaPixels = pixelRatio ?? 2

  await (document.fonts?.ready ?? Promise.resolve())

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  for (let i = 0; i < paginas.length; i++) {
    const pagina = paginas[i]
    pagina.querySelectorAll('[data-pdf-exclude]').forEach((el) => el.remove())
    await aguardarLayout(pagina)

    const canvas = await toCanvas(pagina, {
      pixelRatio: escalaPixels,
      backgroundColor: '#ffffff',
      cacheBust: true,
      width: pagina.scrollWidth || LARGURA_CONTEUDO_PDF_PX,
      height: pagina.scrollHeight || Math.round((LARGURA_CONTEUDO_PDF_PX * 297) / 210),
    })

    if (i > 0) pdf.addPage()

    const data = canvas.toDataURL('image/jpeg', q)
    const proporcao = canvas.height / canvas.width
    let w = pageWidth
    let h = w * proporcao
    if (h > pageHeight) {
      h = pageHeight
      w = h / proporcao
    }
    const x = (pageWidth - w) / 2
    pdf.addImage(data, 'JPEG', x, 0, w, h)
  }

  pdf.save(`${nome}.pdf`)
}

/**
 * Captura um elemento e baixa como PDF paisagem 16:9 (uma página).
 * Usa clone em `.pdf-capture-root` — captura direta de nós com left negativo extremo sai em branco.
 */
export async function baixarElementoComoPdf16x9(
  element: HTMLElement,
  nomeArquivoBase: string,
  options?: {
    tituloDocumento?: string
    jpegQuality?: number
    pixelRatio?: number
    backgroundColor?: string
    larguraPx?: number
    alturaPx?: number
  },
): Promise<void> {
  const nome = sanitizarNomeArquivoPdf(options?.tituloDocumento ?? nomeArquivoBase)
  const q = options?.jpegQuality ?? 0.95
  const bg = options?.backgroundColor ?? '#EBEBEB'
  const largura = options?.larguraPx ?? 1920
  const altura = options?.alturaPx ?? 1080

  const root = document.createElement('div')
  root.className = `${CLASSE_CAPTURE_ROOT} pdf-capture-root--16x9`
  root.setAttribute(ATRIBUTO_PRINT_ATIVO, '')
  root.style.setProperty('width', `${largura}px`, 'important')
  root.style.setProperty('height', `${altura}px`, 'important')
  root.style.setProperty('background', bg, 'important')

  const clone = element.cloneNode(true) as HTMLElement
  clone.setAttribute(ATRIBUTO_PRINT_AREA, '')
  clone.querySelectorAll('[data-pdf-exclude]').forEach((el) => el.remove())
  clone.style.setProperty('position', 'relative', 'important')
  clone.style.setProperty('left', '0', 'important')
  clone.style.setProperty('top', '0', 'important')
  clone.style.setProperty('width', `${largura}px`, 'important')
  clone.style.setProperty('height', `${altura}px`, 'important')
  clone.style.setProperty('margin', '0', 'important')
  clone.style.setProperty('max-width', 'none', 'important')
  clone.style.setProperty('transform', 'none', 'important')
  clone.style.setProperty('opacity', '1', 'important')
  clone.style.setProperty('visibility', 'visible', 'important')
  clone.style.setProperty('pointer-events', 'none', 'important')

  root.appendChild(clone)
  document.body.appendChild(root)

  try {
    await (document.fonts?.ready ?? Promise.resolve())
    await aguardarLayout(clone)

    const imgs = [...clone.querySelectorAll('img')]
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.onload = () => resolve()
              img.onerror = () => resolve()
            }),
      ),
    )
    await aguardarLayout(clone)

    const canvas = await toCanvas(clone, {
      pixelRatio: options?.pixelRatio ?? 1,
      backgroundColor: bg,
      cacheBust: true,
      width: largura,
      height: altura,
      canvasWidth: largura,
      canvasHeight: altura,
      style: {
        transform: 'none',
        left: '0',
        top: '0',
        margin: '0',
        opacity: '1',
        visibility: 'visible',
      },
    })

    if (!canvas.width || !canvas.height) {
      throw new Error('Falha ao renderizar o certificado')
    }

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'in',
      format: [16, 9],
      compress: true,
    })
    pdf.addImage(canvas.toDataURL('image/jpeg', q), 'JPEG', 0, 0, 16, 9)
    pdf.save(`${nome}.pdf`)
  } finally {
    root.remove()
  }
}
