import { toCanvas } from 'html-to-image'
import { jsPDF } from 'jspdf'

type HtmlToImageOptions = NonNullable<Parameters<typeof toCanvas>[1]>

export type PdfDomCaptureOptions = {
  pixelRatio?: number
  jpegQuality?: number
  backgroundColor?: string
  atributoExcluir?: string
  toImageOptions?: Partial<HtmlToImageOptions>
}

export function sanitizarNomeArquivoPdf(nome: string, maxLength = 80): string {
  const limpo = nome.replace(/[/\\?%*:|"<>]/g, '-').trim().slice(0, maxLength)
  return limpo || 'documento'
}

export function salvarCanvasComoPdfA4(
  canvas: HTMLCanvasElement,
  nomeBase: string,
  options?: { jpegQuality?: number },
): void {
  const nome = sanitizarNomeArquivoPdf(nomeBase)
  const q = options?.jpegQuality ?? 0.82
  const imgData = canvas.toDataURL('image/jpeg', q)
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const imgProps = pdf.getImageProperties(imgData)
  const imgRenderWidth = pageWidth
  const imgRenderHeight = (imgProps.height * imgRenderWidth) / imgProps.width

  let heightLeft = imgRenderHeight
  let position = 0

  pdf.addImage(imgData, 'JPEG', 0, position, imgRenderWidth, imgRenderHeight)
  heightLeft -= pageHeight

  while (heightLeft > 0) {
    position = heightLeft - imgRenderHeight
    pdf.addPage()
    pdf.addImage(imgData, 'JPEG', 0, position, imgRenderWidth, imgRenderHeight)
    heightLeft -= pageHeight
  }

  pdf.save(`${nome}.pdf`)
}

export async function elementoParaCanvas(
  element: HTMLElement,
  options?: PdfDomCaptureOptions,
): Promise<HTMLCanvasElement> {
  const {
    pixelRatio = 1.5,
    backgroundColor = '#ffffff',
    atributoExcluir = 'data-pdf-exclude',
    toImageOptions = {},
  } = options ?? {}

  return toCanvas(element, {
    pixelRatio,
    backgroundColor,
    cacheBust: true,
    filter: (node) =>
      !(node instanceof HTMLElement && node.hasAttribute(atributoExcluir)),
    ...toImageOptions,
  })
}

export async function baixarElementoComoPdfA4(
  element: HTMLElement,
  nomeArquivoBase: string,
  options?: PdfDomCaptureOptions,
): Promise<void> {
  const { jpegQuality, ...captureOpts } = options ?? {}
  const canvas = await elementoParaCanvas(element, captureOpts)
  salvarCanvasComoPdfA4(canvas, nomeArquivoBase, { jpegQuality })
}
