'use client'

import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { colors } from '../../../colors'

interface PaginationControlsProps {
  page: number
  totalPages: number
}

export default function PaginationControls({ page, totalPages }: PaginationControlsProps) {
  return (
    <div className="flex items-center justify-end gap-3 mt-6">
      {page > 1 ? (
        <Link href={`?page=${page - 1}`} className="p-1 rounded hover:bg-black/10">
          <ChevronLeft size={18} color={colors.gray} />
        </Link>
      ) : (
        <span className="p-1 opacity-30">
          <ChevronLeft size={18} color={colors.gray} />
        </span>
      )}

      <span className="text-sm" style={{ color: colors.grayText }}>
        {page} / {totalPages}
      </span>

      {page < totalPages ? (
        <Link href={`?page=${page + 1}`} className="p-1 rounded hover:bg-black/10">
          <ChevronRight size={18} color={colors.gray} />
        </Link>
      ) : (
        <span className="p-1 opacity-30">
          <ChevronRight size={18} color={colors.gray} />
        </span>
      )}
    </div>
  )
}
