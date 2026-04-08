'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { colors } from '../../../colors'

interface PaginationControlsProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function PaginationControls({ page, totalPages, onPageChange }: PaginationControlsProps) {
  return (
    <div className="flex items-center justify-end gap-3 mt-6">
      {page > 1 ? (
        <button
          type="button"
          className="p-1 rounded hover:bg-black/10"
          aria-label="Página anterior"
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={18} color={colors.gray} />
        </button>
      ) : (
        <span className="p-1 opacity-30" aria-hidden>
          <ChevronLeft size={18} color={colors.gray} />
        </span>
      )}

      <span className="text-sm" style={{ color: colors.grayText }}>
        {page} / {totalPages}
      </span>

      {page < totalPages ? (
        <button
          type="button"
          className="p-1 rounded hover:bg-black/10"
          aria-label="Próxima página"
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight size={18} color={colors.gray} />
        </button>
      ) : (
        <span className="p-1 opacity-30" aria-hidden>
          <ChevronRight size={18} color={colors.gray} />
        </span>
      )}
    </div>
  )
}
