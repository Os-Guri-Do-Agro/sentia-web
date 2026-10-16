'use client'

import {
  arquivoPermitido,
  COMUNICACAO_OPCOES,
  formatarDataExtenso,
  formatarTamanho,
  FREQUENCIA_OPCOES,
  LIMITE_ARQUIVO_BYTES,
  LIMITE_ARQUIVOS,
  mascaraData,
  dataValida,
  rotuloComunicacao,
  rotuloFrequencia,
  validarEtapa,
} from '@/app/components/denuncia/denunciaFormat'
import {
  BarraLateral,
  BotaoPrimario,
  BotaoSecundario,
  MensagemErro,
  RodapeSeguro,
  SelectCanal,
} from '@/app/components/denuncia/canalUi'
import { IconeCadeado, IconeEmail } from '@/icons/icons'
import CalendarioData from '@/app/components/ui/calendarioData'
import { CalendarDate } from '@internationalized/date'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import type {
  ApiEnvelope,
  DenunciaCategoria,
  DenunciaComunicacaoPrevia,
  DenunciaCriada,
  DenunciaForm,
  DenunciaFrequencia,
} from '@/types/denunciaCanal'
import { Calendar, Check, Copy, Eye, Paperclip, Pencil, X } from 'lucide-react'
import { useRef, useState, type ReactNode, type RefObject } from 'react'

type Props = {
  slug: string
  categorias: DenunciaCategoria[]
  form: DenunciaForm
  onChange: (form: DenunciaForm | ((atual: DenunciaForm) => DenunciaForm)) => void
  etapa: number
  onEtapa: (etapa: number) => void
  protocolo: string | null
  onEnviado: (data: DenunciaCriada) => void
  onInicio: () => void
}

export default function CanalRelato({
  slug,
  categorias,
  form,
  onChange,
  etapa,
  onEtapa,
  protocolo,
  onEnviado,
  onInicio,
}: Props) {
  const [erros, setErros] = useState<Record<string, string>>({})
  const [erroEnvio, setErroEnvio] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [preview, setPreview] = useState<{ url: string; nome: string; pdf: boolean } | null>(null)
  const arquivoRef = useRef<HTMLInputElement>(null)

  function patch(parcial: Partial<DenunciaForm>) {
    onChange((atual) => ({ ...atual, ...parcial }))
    setErros({})
    setErroEnvio(null)
  }

  function abrirPreview(arquivo: File) {
    const url = URL.createObjectURL(arquivo)
    setPreview({ url, nome: arquivo.name, pdf: arquivo.type === 'application/pdf' || /\.pdf$/i.test(arquivo.name) })
  }

  function fecharPreview() {
    if (preview) URL.revokeObjectURL(preview.url)
    setPreview(null)
  }

  function adicionarArquivos(lista: FileList | null) {
    if (!lista?.length) return
    const atuais = [...form.arquivos]
    const avisos: string[] = []
    for (const arquivo of Array.from(lista)) {
      if (atuais.length >= LIMITE_ARQUIVOS) {
        avisos.push(`É possível anexar no máximo ${LIMITE_ARQUIVOS} arquivos.`)
        break
      }
      if (!arquivoPermitido(arquivo)) {
        avisos.push(`${arquivo.name}: use PNG, JPEG ou PDF.`)
        continue
      }
      if (arquivo.size > LIMITE_ARQUIVO_BYTES) {
        avisos.push(`${arquivo.name}: o limite é 10 MB.`)
        continue
      }
      atuais.push(arquivo)
    }
    patch({ arquivos: atuais })
    if (avisos.length) setErros({ arquivos: avisos[0] ?? '' })
    if (arquivoRef.current) arquivoRef.current.value = ''
  }

  async function continuar() {
    if (etapa === 6) return
    const falhas = validarEtapa(etapa, form)
    if (Object.keys(falhas).length) {
      setErros(falhas)
      return
    }
    if (etapa < 5) {
      onEtapa(etapa + 1)
      return
    }
    await enviar()
  }

  async function enviar() {
    setEnviando(true)
    setErroEnvio(null)
    try {
      const corpo = new FormData()
      corpo.set('denunciaCategoriaId', form.categoriaId)
      corpo.set('anonima', form.anonima ? 'true' : 'false')
      if (!form.anonima) {
        corpo.set('denuncianteNome', form.nome.trim())
        corpo.set('denuncianteEmail', form.email.trim())
      }
      corpo.set('descricao', form.descricao.trim())
      corpo.set('dataOcorrencia', form.dataOcorrencia)
      corpo.set('frequencia', form.frequencia)
      corpo.set('localOcorrencia', form.local.trim())
      if (form.pessoas.trim()) corpo.set('pessoasEnvolvidas', form.pessoas.trim())
      corpo.set('comunicacaoPrevia', form.comunicacao)
      for (const arquivo of form.arquivos) corpo.append('arquivos', arquivo)

      const resposta = await nextClient<ApiEnvelope<DenunciaCriada>>(
        `/api/denuncia/canal/${encodeURIComponent(slug)}`,
        { method: 'POST', body: corpo },
      )
      onEnviado(resposta.data)
      onEtapa(6)
    } catch (error) {
      setErroEnvio(
        error instanceof NextClientError && error.message
          ? error.message
          : 'Não foi possível registrar a denúncia.',
      )
    } finally {
      setEnviando(false)
    }
  }

  function voltar() {
    if (etapa === 6) {
      onInicio()
      return
    }
    if (etapa === 1) {
      onInicio()
      return
    }
    onEtapa(etapa - 1)
  }

  async function copiarProtocolo() {
    if (!protocolo) return
    try {
      await navigator.clipboard.writeText(protocolo)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  const categoria = categorias.find((item) => item.id === form.categoriaId)

  return (
    <div className="flex min-h-dvh flex-col bg-white lg:flex-row">
      <BarraLateral etapa={etapa} bloqueada={etapa === 6} onIrPara={onEtapa} />
      <div className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[980px] px-3 py-6 lg:px-6 lg:py-8 2xl:px-12 2xl:py-10">
          <Cabecalho etapa={etapa} />
          <div className="mt-8">
            {etapa === 1 ? (
              <EtapaCategoria
                categorias={categorias}
                selecionada={form.categoriaId}
                onSelecionar={(categoriaId) => patch({ categoriaId })}
                erro={erros.categoria}
              />
            ) : null}
            {etapa === 2 ? (
              <EtapaIdentificacao form={form} onChange={patch} erros={erros} />
            ) : null}
            {etapa === 3 ? (
              <EtapaDescricao form={form} onChange={patch} erros={erros} />
            ) : null}
            {etapa === 4 ? (
              <EtapaEvidencias
                arquivos={form.arquivos}
                erro={erros.arquivos}
                inputRef={arquivoRef}
                onAdicionar={adicionarArquivos}
                onRemover={(indice) => patch({ arquivos: form.arquivos.filter((_, i) => i !== indice) })}
                onVer={abrirPreview}
              />
            ) : null}
            {etapa === 5 ? (
              <EtapaRevisao
                form={form}
                categoria={categoria?.titulo ?? '—'}
                onEditar={onEtapa}
                onRemoverArquivo={(indice) => patch({ arquivos: form.arquivos.filter((_, i) => i !== indice) })}
                onVer={abrirPreview}
              />
            ) : null}
            {etapa === 6 ? (
              <EtapaConfirmacao
                protocolo={protocolo}
                copiado={copiado}
                onCopiar={copiarProtocolo}
              />
            ) : null}
          </div>

          {erroEnvio ? <p className="mt-4 text-sm text-red-600">{erroEnvio}</p> : null}

          <div className="mt-8 flex items-center gap-3">
            <BotaoSecundario onClick={voltar}>Voltar</BotaoSecundario>
            {etapa < 6 ? (
              <BotaoPrimario onClick={continuar} disabled={enviando}>
                {enviando ? 'Enviando...' : 'Continuar'}
              </BotaoPrimario>
            ) : null}
          </div>
          <RodapeSeguro />
        </div>
      </div>

      {preview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label={preview.nome}>
          <button type="button" className="absolute inset-0 cursor-default" aria-label="Fechar pré-visualização" onClick={fecharPreview} />
          <div className="relative z-10 max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
              <p className="truncate text-sm font-medium">{preview.nome}</p>
              <button type="button" onClick={fecharPreview} className="cursor-pointer rounded-md p-1 hover:bg-neutral-100" aria-label="Fechar">
                <X className="size-4" />
              </button>
            </div>
            {preview.pdf ? (
              <iframe title={preview.nome} src={preview.url} className="h-[75vh] w-full" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview.url} alt={preview.nome} className="max-h-[75vh] w-full object-contain" />
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function Cabecalho({ etapa }: { etapa: number }) {
  const conteudo = [
    {
      titulo: 'Qual é o tipo de situação?',
      texto: 'Selecione a categoria que melhor descreve o que aconteceu. Você poderá detalhar na próxima etapa.',
    },
    {
      titulo: 'Como quer se identificar?',
      texto: 'Você pode relatar de forma completamente anônima. Caso se identifique, poderemos solicitar informações adicionais durante a investigação.',
    },
    {
      titulo: 'O que aconteceu?',
      texto: 'Descreva os fatos com o máximo de detalhes que se lembrar. Quanto mais informações, mais eficaz será a investigação.',
    },
    {
      titulo: 'Tem alguma evidência?',
      texto: 'Adicionar arquivos pode fortalecer a investigação. É opcional — a denúncia será investigada mesmo sem evidências.',
    },
    {
      titulo: 'Revise seu relato',
      texto: 'Confirme as informações antes de enviar. Após a confirmação, será gerado um número de protocolo.',
    },
    {
      titulo: 'Recebemos seu relato',
      texto: 'Sua denúncia foi registrada e será tratada com total sigilo. Anote o número de protocolo abaixo para acompanhar o andamento.',
    },
  ][etapa - 1]

  if (!conteudo) return null

  return (
    <div>
      <div className="flex items-start gap-2 flex-col">
        <img className="h-8 w-8 shrink-0" src="/betaProfileMan2.png" alt="" aria-hidden />
        <p className="text-sm font-medium text-black">Etapa {etapa} de 6</p>
      </div>
      <h1 className="mt-2 flex items-center gap-2.5 text-[34px] leading-none font-bold tracking-tight text-black md:text-[40px]">
        {conteudo.titulo}
        {etapa === 6 ? (
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
            <Check className="size-4" strokeWidth={3} aria-hidden />
          </span>
        ) : null}
      </h1>
      {etapa === 6 ? (
        <p className="mt-1 text-[28px] leading-none font-bold tracking-tight text-black md:text-[32px]">
          Obrigado pela coragem!
        </p>
      ) : null}
      <p className={`max-w-[640px] text-base leading-snug text-black ${etapa === 6 ? 'mt-3' : 'mt-2 leading-[1.1]'}`}>{conteudo.texto}</p>
    </div>
  )
}

function EtapaCategoria({
  categorias,
  selecionada,
  onSelecionar,
  erro,
}: {
  categorias: DenunciaCategoria[]
  selecionada: string
  onSelecionar: (id: string) => void
  erro?: string
}) {
  if (!categorias.length) {
    return <p className="text-sm text-neutral-600">Nenhuma categoria disponível neste momento.</p>
  }
  return (
    <div>
      <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categorias.map((categoria) => {
          const ativa = categoria.id === selecionada
          return (
            <button
              key={categoria.id}
              type="button"
              aria-pressed={ativa}
              onClick={() => onSelecionar(categoria.id)}
              className={`h-full cursor-pointer rounded-xl border px-4 py-3 text-left transition-colors ${ativa ? 'border-transparent bg-[#DDF1FD]' : 'border-[#CCCCCC] bg-white'
                }`}
            >
              <p className="text-base font-bold text-black">{categoria.titulo}</p>
              <p className="mt-1 text-sm leading-snug text-neutral-500">{categoria.descricao}</p>
            </button>
          )
        })}
      </div>
      <MensagemErro>{erro}</MensagemErro>
    </div>
  )
}

function EtapaIdentificacao({
  form,
  onChange,
  erros,
}: {
  form: DenunciaForm
  onChange: (parcial: Partial<DenunciaForm>) => void
  erros: Record<string, string>
}) {
  return (
    <div>
      <p className="mb-3 text-sm text-black font-semibold">Sobre as denuncias neste canal:</p>
      <div className="grid items-stretch gap-3 md:grid-cols-2">
        <CartaoEscolha
          ativo={form.anonima === true}
          titulo="Relato anônimo"
          texto="Nenhuma informação sua será registrada. A denúncia é investigada com base apenas no conteúdo informado. Você não poderá receber atualizações por e-mail."
          selo="Identidade não revelada"
          icone="lock"
          onClick={() => onChange({ anonima: true, nome: '', email: '' })}
        />
        <CartaoEscolha
          ativo={form.anonima === false}
          titulo="Relato identificado"
          texto="Seu nome será registrado de forma segura. Você pode acompanhar o andamento da investigação e será contatado, se necessário."
          selo="Recebe atualizações"
          icone="mail"
          onClick={() => onChange({ anonima: false })}
        />
      </div>
      <MensagemErro>{erros.anonima}</MensagemErro>

      {form.anonima === false ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Campo
            id="denunciante-nome"
            label="Nome completo *"
            value={form.nome}
            placeholder="Seu nome"
            maxLength={200}
            erro={erros.nome}
            borda="border-black"
            onChange={(nome) => onChange({ nome })}
          />
          <div>
            <Campo
              id="denunciante-email"
              label="E-mail pessoal para contato *"
              value={form.email}
              placeholder="Seu Email pessoal"
              maxLength={200}
              type="email"
              erro={erros.email}
              borda="border-black"
              onChange={(email) => onChange({ email })}
            />
            <p className="mt-2 text-[12px] leading-[1.1] text-black">
              * <span className="font-semibold">Atenção:</span> Use um e-mail pessoal (não corporativo) para garantir
              a confidencialidade das comunicações sobre esta denúncia.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function CartaoEscolha({
  ativo,
  titulo,
  texto,
  selo,
  icone,
  onClick,
}: {
  ativo: boolean
  titulo: string
  texto: string
  selo: string
  icone: 'lock' | 'mail'
  onClick: () => void
}) {
  const Icone = icone === 'lock' ? IconeCadeado : IconeEmail

  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`flex h-full cursor-pointer flex-col rounded-xl border p-4 text-left ${ativo ? 'border-transparent bg-[#DDF1FD]' : 'border-[#D4D4D4] bg-white hover:border-[#BFBFBF]'
        }`}
    >
      <p className="text-[22px] leading-tight font-extrabold text-black">{titulo}</p>
      <p className="mt-2 text-sm leading-snug text-black">{texto}</p>
      <p className="mt-auto flex items-center gap-2 pt-3 text-sm font-bold text-black">
        <span className="inline-flex size-[36px] shrink-0 items-center justify-center rounded-full bg-[#F5F5F5] text-[#323232]" aria-hidden>
          <Icone className="size-[22px]" />
        </span>
        {selo}
      </p>
    </button>
  )
}

function dataCampoParaCalendario(valor: string) {
  if (!dataValida(valor)) return null
  const [dia, mes, ano] = valor.split('/').map(Number)
  return new CalendarDate(ano, mes, dia)
}

function EtapaDescricao({
  form,
  onChange,
  erros,
}: {
  form: DenunciaForm
  onChange: (parcial: Partial<DenunciaForm>) => void
  erros: Record<string, string>
}) {
  const [calendarioAberto, setCalendarioAberto] = useState(false)

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="descricao" className="mb-1.5 block text-sm font-semibold text-neutral-900">
          Descrição do ocorrido *
        </label>
        <div className={`rounded-xl bg-neutral-100 px-3 pt-3 pb-2 ${erros.descricao ? 'ring-1 ring-red-400' : ''}`}>
          <textarea
            id="descricao"
            value={form.descricao}
            maxLength={500}
            rows={6}
            placeholder="Descreva o que aconteceu, como aconteceu e qual impacto causou."
            onChange={(event) => onChange({ descricao: event.target.value.slice(0, 500) })}
            className="w-full resize-y bg-transparent text-sm leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400"
          />
          <p className="text-right text-xs text-neutral-400">{form.descricao.length}/500</p>
        </div>
        <p className="mt-1.5 text-xs text-black">Seja específico sobre datas, locais e o que foi dito ou feito.</p>
        <MensagemErro>{erros.descricao}</MensagemErro>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="data-ocorrencia" className="mb-1.5 block text-sm font-semibold text-neutral-900">
            Data aproximada *
          </label>
          <div className={`flex items-center rounded-lg border bg-white ${erros.data ? 'border-red-400' : 'border-black'}`}>
            <input
              id="data-ocorrencia"
              inputMode="numeric"
              placeholder="DD/MM/AAAA"
              value={form.dataOcorrencia}
              onClick={() => setCalendarioAberto(true)}
              onChange={(event) => onChange({ dataOcorrencia: mascaraData(event.target.value) })}
              className="w-full cursor-pointer bg-transparent px-3 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
            />
            <button
              type="button"
              className="cursor-pointer px-3 text-neutral-500"
              aria-label="Abrir calendário"
              onClick={() => setCalendarioAberto(true)}
            >
              <Calendar className="size-4" aria-hidden />
            </button>
          </div>
          <CalendarioData
            isOpen={calendarioAberto}
            valor={dataCampoParaCalendario(form.dataOcorrencia)}
            onClose={() => setCalendarioAberto(false)}
            onSelect={(data) => {
              const dia = String(data.day).padStart(2, '0')
              const mes = String(data.month).padStart(2, '0')
              onChange({ dataOcorrencia: `${dia}/${mes}/${data.year}` })
              setCalendarioAberto(false)
            }}
          />
          <MensagemErro>{erros.data}</MensagemErro>
        </div>
        <SelectCanal
          id="frequencia"
          label="Frequência"
          obrigatorio
          value={form.frequencia}
          options={FREQUENCIA_OPCOES}
          erro={erros.frequencia}
          borda="border-black"
          onChange={(frequencia) => onChange({ frequencia: frequencia as DenunciaFrequencia })}
        />
      </div>

      <Campo
        id="local"
        label="Local onde ocorreu *"
        value={form.local}
        placeholder="Ex: Sala de reuniões, Slack, outro.."
        maxLength={200}
        erro={erros.local}
        borda="border-black"
        onChange={(local) => onChange({ local })}
      />
      <Campo
        id="pessoas"
        label="Pessoas envolvidas / testemunhas (Opcional)"
        value={form.pessoas}
        placeholder="Cargos ou nomes (evite apelidos)"
        maxLength={300}
        erro={erros.pessoas}
        borda="border-black"
        onChange={(pessoas) => onChange({ pessoas })}
      />
      <SelectCanal
        id="comunicacao"
        label="Já comunicou a alguém na empresa?"
        obrigatorio
        value={form.comunicacao}
        options={COMUNICACAO_OPCOES}
        erro={erros.comunicacao}
        borda="border-black"
        abrirParaCima
        onChange={(comunicacao) => onChange({ comunicacao: comunicacao as DenunciaComunicacaoPrevia })}
      />
    </div>
  )
}

function Campo({
  id,
  label,
  value,
  onChange,
  placeholder,
  erro,
  maxLength,
  type = 'text',
  borda = 'border-neutral-300',
}: {
  id: string
  label: string
  value: string
  onChange: (valor: string) => void
  placeholder?: string
  erro?: string
  maxLength?: number
  type?: string
  borda?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-neutral-900">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 ${erro ? 'border-red-400' : borda
          }`}
      />
      <MensagemErro>{erro}</MensagemErro>
    </div>
  )
}

function EtapaEvidencias({
  arquivos,
  erro,
  inputRef,
  onAdicionar,
  onRemover,
  onVer,
}: {
  arquivos: File[]
  erro?: string
  inputRef: RefObject<HTMLInputElement | null>
  onAdicionar: (lista: FileList | null) => void
  onRemover: (indice: number) => void
  onVer: (arquivo: File) => void
}) {
  return (
    <div>
      <p className="text-sm text-black mt-[-20px]">
        * <span className="font-semibold">Atenção:</span> Se não tem evidências a adicionar pode pular esta etapa
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,application/pdf,.png,.jpg,.jpeg,.pdf"
        multiple
        className="sr-only"
        onChange={(event) => onAdicionar(event.target.files)}
      />
      <BotaoPrimario className="mt-8" onClick={() => inputRef.current?.click()} disabled={arquivos.length >= LIMITE_ARQUIVOS}>
        Anexar documentos
        <Paperclip className="size-4" aria-hidden />
      </BotaoPrimario>
      <MensagemErro>{erro}</MensagemErro>
      <ListaArquivos arquivos={arquivos} onRemover={onRemover} onVer={onVer} className="mt-4" />
    </div>
  )
}

function ListaArquivos({
  arquivos,
  onRemover,
  onVer,
  className = '',
}: {
  arquivos: File[]
  onRemover: (indice: number) => void
  onVer: (arquivo: File) => void
  className?: string
}) {
  if (!arquivos.length) return null
  return (
    <ul className={`grid w-full grid-cols-1 gap-3 sm:grid-cols-2 ${className}`}>
      {arquivos.map((arquivo, indice) => (
        <li key={`${arquivo.name}-${arquivo.size}-${indice}`} className="flex min-w-0 items-center gap-3 rounded-[5px] bg-[#F5F5F5] px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#0874A9]">
            {arquivo.name} <span className="text-black">({formatarTamanho(arquivo.size)})</span>
          </span>
          <button type="button" className="shrink-0 cursor-pointer rounded p-1 text-[#323232] transition-colors hover:bg-neutral-200" aria-label={`Ver ${arquivo.name}`} onClick={() => onVer(arquivo)}>
            <Eye aria-hidden size={18} strokeWidth={1.5} />
          </button>
          <button type="button" className="shrink-0 cursor-pointer rounded p-1 text-[#323232] transition-colors hover:bg-neutral-200" aria-label={`Remover ${arquivo.name}`} onClick={() => onRemover(indice)}>
            <X aria-hidden size={17} strokeWidth={1.5} />
          </button>
        </li>
      ))}
    </ul>
  )
}

function EtapaRevisao({
  form,
  categoria,
  onEditar,
  onRemoverArquivo,
  onVer,
}: {
  form: DenunciaForm
  categoria: string
  onEditar: (etapa: number) => void
  onRemoverArquivo: (indice: number) => void
  onVer: (arquivo: File) => void
}) {
  return (
    <div className="space-y-4">
      <Bloco titulo="Tipo de situação" onEditar={() => onEditar(1)}>
        <Linha rotulo="Categoria" valor={categoria} />
      </Bloco>
      <Bloco titulo="Identificação" onEditar={() => onEditar(2)}>
        <Linha rotulo="Modalidade" valor={form.anonima ? 'Anônimo' : 'Identificado'} />
        {form.anonima === false ? (
          <>
            <Linha rotulo="Nome" valor={form.nome.trim() || '—'} />
            <Linha rotulo="E-mail" valor={form.email.trim() || '—'} />
          </>
        ) : null}
      </Bloco>
      <Bloco titulo="Descrição" onEditar={() => onEditar(3)}>
        <Linha rotulo="Data" valor={formatarDataExtenso(form.dataOcorrencia)} />
        <Linha rotulo="Local" valor={form.local.trim()} />
        <Linha rotulo="Descrição" valor={form.descricao.trim()} longo />
        <Linha rotulo="Frequência" valor={rotuloFrequencia(form.frequencia)} />
        <Linha rotulo="Já comunicou?" valor={rotuloComunicacao(form.comunicacao)} />
        <Linha rotulo="Envolvidos" valor={form.pessoas.trim() || 'Sem resposta'} />
      </Bloco>
      <Bloco titulo="Evidências" onEditar={() => onEditar(4)}>
        <div className="grid gap-3 px-4 py-3 sm:grid-cols-[120px_1fr]">
          <p className="text-sm text-neutral-500">Arquivos</p>
          {form.arquivos.length ? (
            <ListaArquivos arquivos={form.arquivos} onRemover={onRemoverArquivo} onVer={onVer} className="mt-0" />
          ) : (
            <p className="text-sm text-neutral-900">Nenhum arquivo anexado</p>
          )}
        </div>
      </Bloco>
    </div>
  )
}

function Bloco({
  titulo,
  onEditar,
  children,
}: {
  titulo: string
  onEditar: () => void
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-neutral-200">
      <header className="flex items-center justify-between px-4 pt-3">
        <p className="text-[11px] font-medium tracking-[0.08em] text-[#222222] uppercase">{titulo}</p>
        <button type="button" onClick={onEditar} className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold tracking-wide text-[#222222] uppercase">
          Editar <Pencil className="size-3.5" aria-hidden />
        </button>
      </header>
      <div className="mx-4 mt-3 border-t border-neutral-100" />
      <div>
        {children}
      </div>
    </section>
  )
}

function Linha({ rotulo, valor, longo = false }: { rotulo: string; valor: string; longo?: boolean }) {
  return (
    <div className={`mx-4 grid gap-1 border-b border-neutral-100 py-3 last:border-b-0 sm:grid-cols-[120px_1fr] sm:gap-3 ${longo ? 'items-start' : 'items-center'}`}>
      <p className="text-sm text-[#AAAAAA]">{rotulo}</p>
      <p className={`text-sm font-semibold text-black ${longo ? 'whitespace-pre-wrap' : ''}`}>{valor}</p>
    </div>
  )
}

function EtapaConfirmacao({
  protocolo,
  copiado,
  onCopiar,
}: {
  protocolo: string | null
  copiado: boolean
  onCopiar: () => void
}) {
  return (
    <div>
      <div className="rounded-[15px] bg-black px-2 py-4 text-center text-white w-[600px]">
        <p className="text-sm font-bold tracking-wide text-neutral-300">Número do protocolo:</p>
        <p className="mt-4 text-4xl font-bold tracking-[0.04em] md:text-5xl">{protocolo ?? '—'}</p>
        <button
          type="button"
          onClick={onCopiar}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-white px-4 py-2 text-sm font-medium text-black"
        >
          <Copy className="size-3.5" aria-hidden />
          {copiado ? 'Copiado' : 'Copiar número'}
        </button>
      </div>

      <p className="mt-10 text-sm font-medium text-black">O que acontece agora:</p>
      <div className="mt-4 space-y-4">
        <PassoFuturo
          numero="1"
          titulo="Investigação iniciada"
          texto="Uma equipe especializada revisará seu relato em até 5 dias úteis e dará início à apuração."
        />
        <PassoFuturo
          numero="2"
          titulo="Acompanhamento"
          texto="Use seu número de protocolo para consultar o status a qualquer momento no portal. Denúncias identificadas recebem notificações por e-mail."
        />
        <PassoFuturo
          numero="3"
          titulo="Resposta em até 30 dias"
          texto="Você receberá um retorno sobre os encaminhamentos tomados, conforme previsto pela Lei 14.457/22 e NR-1."
        />
      </div>
    </div>
  )
}

function PassoFuturo({ numero, titulo, texto }: { numero: string; titulo: string; texto: string }) {
  return (
    <article className="rounded-[10px] bg-[#F5F5F5] px-7 py-4">
      <h2 className="flex items-center gap-3 text-base text-black">
        <span className="inline-flex size-[28px] shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold">
          {numero}
        </span>
        <span className="font-extrabold">{titulo}</span>
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-black">{texto}</p>
    </article>
  )
}
