export type PaginatedResponse<T> = {
    success: boolean
    data: {
      itens: T[]
      total: number
      page: number
      pageSize: number
      totalPages: number
    }
  }