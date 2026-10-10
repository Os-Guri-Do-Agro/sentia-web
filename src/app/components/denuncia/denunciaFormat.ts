import type {
  DenunciaComunicacaoPrevia,
  DenunciaForm,
  DenunciaFrequencia,
} from '@/types/denunciaCanal'

export const ETAPAS_RELATO = [
  'Tipo de relato',
  'Identificação',
  'Descrição da ocorrência',
  'Evidências',
  'Revisão',
  'Confirmação',
] as const

export const FREQUENCIA_OPCOES: { value: DenunciaFrequencia; label: string }[] = [
  { value: 'UMA_VEZ', label: 'Aconteceu uma vez' },
  { value: 'COM_FREQUENCIA', label: 'Acontece com frequência' },
  { value: 'NO_PASSADO', label: 'Aconteceu no passado' },
  { value: 'EM_ANDAMENTO', label: 'Situação em andamento' },
]

export const COMUNICACAO_OPCOES: { value: DenunciaComunicacaoPrevia; label: string }[] = [
  { value: 'NAO_COMUNIQUEI', label: 'Não comuniquei' },
  { value: 'GESTOR_DIRETO', label: 'Sim, ao meu gestor direto' },
  { value: 'RH', label: 'Sim, ao RH' },
  { value: 'OUTRO_COLEGA', label: 'Sim, a outro colega' },
  { value: 'TENTEI_SEM_RESPOSTA', label: 'Tentei, mas não obtive resposta' },
]

export const PASSOS_ACOMPANHAMENTO = [
  {
    status: 'RECEBIDA',
    titulo: 'Denúncia recebida',
    mensagem: 'Seu relato foi registrado com sucesso no sistema.',
  },
  {
    status: 'TRIAGEM_CONCLUIDA',
    titulo: 'Triagem concluída',
    mensagem: 'A denúncia foi classificada e encaminhada à equipe responsável pela apuração.',
  },
  {
    status: 'INVESTIGACAO',
    titulo: 'Investigação em curso',
    mensagem:
      'A equipe de conformidade está apurando os fatos relatados. Você será notificado ao final desta etapa.',
  },
  {
    status: 'DEVOLUTIVA',
    titulo: 'Encaminhamento',
    mensagem:
      'A investigação foi concluída. Os resultados foram encaminhados à direção responsável e ao RH para deliberação. Poderá ser contactado(a) por e-mail para prestação de informações complementares, caso necessário, antes da decisão final.',
  },
  {
    status: 'CONCLUSAO',
    titulo: 'Conclusão e retorno',
    mensagem:
      'Sua denúncia foi analisada e encerrada. As medidas disciplinares e/ou corretivas pertinentes foram aplicadas conforme os procedimentos internos da empresa. Em breve você receberá um retorno formal por e-mail da equipe de compliance com o resumo do desfecho do caso.',
  },
] as const

const MENSAGEM_ANONIMA = {
  DEVOLUTIVA:
    'A investigação foi concluída e os resultados foram encaminhados à direção responsável para deliberação. Por ser um relato anônimo, não é possível solicitar informações adicionais. As medidas necessárias estão sendo avaliadas internamente.',
  CONCLUSAO:
    'Sua denúncia foi analisada e encerrada. As medidas cabíveis foram adotadas internamente. Por respeito à confidencialidade de todos os envolvidos e em conformidade com a LGPD, não é possível detalhar as ações tomadas. O canal permanece disponível para novos relatos.',
} as const

export function mensagemAcompanhamento(status: string, anonima: boolean) {
  if (anonima && status in MENSAGEM_ANONIMA) {
    return MENSAGEM_ANONIMA[status as keyof typeof MENSAGEM_ANONIMA]
  }
  return PASSOS_ACOMPANHAMENTO.find((passo) => passo.status === status)?.mensagem ?? ''
}

const MESES = [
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
]

const MESES_CURTOS = [
  'jan.',
  'fev.',
  'mar.',
  'abr.',
  'mai.',
  'jun.',
  'jul.',
  'ago.',
  'set.',
  'out.',
  'nov.',
  'dez.',
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATA_RE = /^(\d{2})\/(\d{2})\/(\d{4})$/

export const LIMITE_ARQUIVOS = 5
export const LIMITE_ARQUIVO_BYTES = 10 * 1024 * 1024

export function rotuloFrequencia(valor: string) {
  return FREQUENCIA_OPCOES.find((item) => item.value === valor)?.label ?? valor
}

export function rotuloComunicacao(valor: string) {
  return COMUNICACAO_OPCOES.find((item) => item.value === valor)?.label ?? valor
}

export function mascaraData(valor: string) {
  const digitos = valor.replace(/\D/g, '').slice(0, 8)
  const dia = digitos.slice(0, 2)
  const mes = digitos.slice(2, 4)
  const ano = digitos.slice(4, 8)
  if (digitos.length <= 2) return dia
  if (digitos.length <= 4) return `${dia}/${mes}`
  return `${dia}/${mes}/${ano}`
}

export function dataValida(valor: string) {
  const match = DATA_RE.exec(valor)
  if (!match) return false
  const dia = Number(match[1])
  const mes = Number(match[2])
  const ano = Number(match[3])
  if (ano < 1900 || ano > 2100) return false
  const data = new Date(ano, mes - 1, dia)
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia
}

export function dataParaInputNativo(valor: string) {
  const match = DATA_RE.exec(valor)
  if (!match || !dataValida(valor)) return ''
  return `${match[3]}-${match[2]}-${match[1]}`
}

export function dataDoInputNativo(valor: string) {
  const [ano, mes, dia] = valor.split('-')
  if (!ano || !mes || !dia) return ''
  return `${dia}/${mes}/${ano}`
}

export function formatarDataExtenso(valor: string) {
  const match = DATA_RE.exec(valor)
  if (!match) return valor
  const mes = MESES[Number(match[2]) - 1]
  if (!mes) return valor
  return `${Number(match[1])} ${mes} ${match[3]}`
}

type PartesData = {
  day: string
  month: string
  year: string
  hour: string
  minute: string
}

function partesEmSaoPaulo(iso: string): PartesData | null {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return null
  const mapa = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(data)
      .map((parte) => [parte.type, parte.value]),
  )
  if (!mapa.day || !mapa.month || !mapa.year) return null
  return {
    day: mapa.day,
    month: mapa.month,
    year: mapa.year,
    hour: mapa.hour ?? '00',
    minute: mapa.minute ?? '00',
  }
}

export function formatarDataCurta(iso: string) {
  const partes = partesEmSaoPaulo(iso)
  if (!partes) return ''
  return `${partes.day}/${partes.month}/${partes.year}`
}

export function formatarDataTimeline(iso: string) {
  const partes = partesEmSaoPaulo(iso)
  if (!partes) return ''
  const mes = MESES_CURTOS[Number(partes.month) - 1] ?? partes.month
  return `${Number(partes.day)} ${mes} ${partes.year} · ${partes.hour}:${partes.minute}`
}

export function formatarPrazoCurto(iso: string) {
  const partes = partesEmSaoPaulo(iso)
  if (!partes) return ''
  const mes = MESES_CURTOS[Number(partes.month) - 1] ?? partes.month
  return `${Number(partes.day)} ${mes} ${partes.year}`
}

export function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const kb = Math.max(1, Math.round(bytes / 1024))
  if (kb < 1024) return `${kb}K`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function arquivoPermitido(arquivo: File) {
  const tipo = arquivo.type.toLowerCase()
  const mimeOk = tipo === 'image/png' || tipo === 'image/jpeg' || tipo === 'application/pdf'
  const extensaoOk = /\.(png|jpe?g|pdf)$/i.test(arquivo.name)
  return (mimeOk || (tipo === '' && extensaoOk)) && extensaoOk
}

export function validarEtapa(etapa: number, form: DenunciaForm) {
  const erros: Record<string, string> = {}

  if (etapa === 1 && !form.categoriaId) {
    erros.categoria = 'Selecione o tipo de situação.'
  }

  if (etapa === 2) {
    if (form.anonima === null) erros.anonima = 'Escolha como quer se identificar.'
    if (form.anonima === false) {
      const nome = form.nome.trim()
      const email = form.email.trim()
      if (!nome) erros.nome = 'Informe seu nome completo.'
      else if (nome.length > 200) erros.nome = 'O nome pode ter no máximo 200 caracteres.'
      if (!email) erros.email = 'Informe um e-mail pessoal.'
      else if (!EMAIL_RE.test(email)) erros.email = 'Informe um e-mail válido.'
    }
  }

  if (etapa === 3) {
    const descricao = form.descricao.trim()
    const local = form.local.trim()
    if (!descricao) erros.descricao = 'Descreva o que aconteceu.'
    else if (descricao.length > 500) erros.descricao = 'A descrição pode ter no máximo 500 caracteres.'
    if (!dataValida(form.dataOcorrencia)) erros.data = 'Informe uma data válida (DD/MM/AAAA).'
    if (!form.frequencia) erros.frequencia = 'Selecione a frequência.'
    if (!local) erros.local = 'Informe onde ocorreu.'
    else if (local.length > 200) erros.local = 'O local pode ter no máximo 200 caracteres.'
    if (form.pessoas.trim().length > 300) {
      erros.pessoas = 'Este campo pode ter no máximo 300 caracteres.'
    }
    if (!form.comunicacao) erros.comunicacao = 'Informe se você já comunicou alguém na empresa.'
  }

  return erros
}

/** Máscara STX-2026-60555: 3 letras, ano com 4 dígitos e sequência com 5 dígitos. */
export function mascararProtocolo(valor: string): string {
  const limpo = valor.toUpperCase().replace(/[^A-Z0-9]/g, '')
  let letras = ''
  let numeros = ''
  for (const char of limpo) {
    if (letras.length < 3 && /[A-Z]/.test(char)) letras += char
    else if (letras.length === 3 && numeros.length < 9 && /\d/.test(char)) numeros += char
  }
  const ano = numeros.slice(0, 4)
  const sequencia = numeros.slice(4, 9)
  if (!ano) return letras
  if (!sequencia) return `${letras}-${ano}`
  return `${letras}-${ano}-${sequencia}`
}
