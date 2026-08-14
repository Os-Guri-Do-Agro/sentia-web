'use client'

import { Dropdown } from '@heroui/react'
import { Folder, Loader2, MoreVertical, Paperclip, Pencil, Trash2 } from 'lucide-react'
import {
  acaoSemStatusIniciado,
  classesBadgeStatus,
  labelBadgeStatus,
} from '@/app/(private)/relatorio/[questionarioId]/planos/planosUtils'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

export type PlanoAcaoLinhaMenuProps = {
  disabled?: boolean
  anexando?: boolean
  mostrarExcluir?: boolean
  mostrarIrParaPagina?: boolean
  mostrarAnexar?: boolean
  pdfExclude?: boolean
  onEditar: () => void
  onExcluir?: () => void
  onIrParaPagina?: () => void
  onAnexar?: () => void
}

function ItemLinha({
  icone: Icone,
  label,
}: {
  icone: typeof Pencil
  label: string
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 py-0.5">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: '#F5F5F5' }}
        aria-hidden
      >
        <Icone className="size-4 text-black" />
      </span>
      <span className="text-sm font-medium text-slate-800">{label}</span>
    </div>
  )
}

export default function PlanoAcaoLinhaMenu({
  disabled = false,
  anexando = false,
  mostrarExcluir = false,
  mostrarIrParaPagina = true,
  mostrarAnexar = true,
  pdfExclude = false,
  onEditar,
  onExcluir,
  onIrParaPagina,
  onAnexar,
}: PlanoAcaoLinhaMenuProps) {
  if (anexando) {
    return (
      <span
        className="inline-flex rounded p-1 text-slate-500"
        data-pdf-exclude={pdfExclude ? true : undefined}
        role="status"
        aria-label="Enviando documento"
      >
        <Loader2 className="size-4 animate-spin" aria-hidden />
      </span>
    )
  }
  return (
    <Dropdown>
      <Dropdown.Trigger
        isDisabled={disabled}
        className="rounded p-1 text-slate-500 hover:cursor-pointer hover:bg-slate-100 disabled:opacity-50"
        aria-label="Mais ações"
      >
        <span data-pdf-exclude={pdfExclude ? true : undefined} className="inline-flex">
          <MoreVertical className="size-4" aria-hidden />
        </span>
      </Dropdown.Trigger>
      <Dropdown.Popover
        placement="bottom end"
        className="min-w-[280px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
      >
        <Dropdown.Menu
          className="gap-0 p-0"
          onAction={(key) => {
            const k = String(key)
            if (k === 'editar') onEditar()
            if (k === 'apagar') onExcluir?.()
            if (k === 'pagina') onIrParaPagina?.()
            if (k === 'anexar') onAnexar?.()
          }}
        >
          <Dropdown.Item id="editar" textValue="Editar ação" className="cursor-pointer rounded-lg px-2 py-1.5">
            <ItemLinha icone={Pencil} label="Editar ação" />
          </Dropdown.Item>
          {mostrarExcluir ? (
            <Dropdown.Item id="apagar" textValue="Apagar ação" className="cursor-pointer rounded-lg px-2 py-1.5">
              <ItemLinha icone={Trash2} label="Apagar ação" />
            </Dropdown.Item>
          ) : null}
          {mostrarIrParaPagina ? (
            <Dropdown.Item
              id="pagina"
              textValue="Ir para página da ação"
              className="cursor-pointer rounded-lg px-2 py-1.5"
            >
              <ItemLinha icone={Folder} label="Ir para página da ação" />
            </Dropdown.Item>
          ) : null}
          {mostrarAnexar ? (
            <Dropdown.Item
              id="anexar"
              textValue="Anexar documento à ação"
              className="cursor-pointer rounded-lg px-2 py-1.5"
            >
              <ItemLinha icone={Paperclip} label="Anexar documento à ação" />
            </Dropdown.Item>
          ) : null}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

export function PlanoAcaoStatusEMenu({
  status,
  salvando,
  anexando,
  mostrarExcluir,
  mostrarIrParaPagina = true,
  mostrarAnexar = true,
  pdfExclude = false,
  onIniciar,
  onEditar,
  onExcluir,
  onIrParaPagina,
  onAnexar,
}: {
  status: StatusPlanoAcaoAcao | null
  salvando?: boolean
  anexando?: boolean
  mostrarExcluir?: boolean
  mostrarIrParaPagina?: boolean
  mostrarAnexar?: boolean
  pdfExclude?: boolean
  onIniciar: () => void
  onEditar: () => void
  onExcluir?: () => void
  onIrParaPagina?: () => void
  onAnexar?: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      {acaoSemStatusIniciado(status) ? (
        <button
          type="button"
          disabled={salvando || anexando}
          onClick={onIniciar}
          className={`${classesBadgeStatus(status)} hover:cursor-pointer disabled:opacity-50`}
          aria-label="Iniciar ação"
        >
          {labelBadgeStatus(status)}
        </button>
      ) : (
        <span className={classesBadgeStatus(status)}>{labelBadgeStatus(status)}</span>
      )}
      <PlanoAcaoLinhaMenu
        disabled={salvando || anexando}
        anexando={anexando}
        mostrarExcluir={mostrarExcluir}
        mostrarIrParaPagina={mostrarIrParaPagina}
        mostrarAnexar={mostrarAnexar}
        pdfExclude={pdfExclude}
        onEditar={onEditar}
        onExcluir={onExcluir}
        onIrParaPagina={onIrParaPagina}
        onAnexar={onAnexar}
      />
    </div>
  )
}
