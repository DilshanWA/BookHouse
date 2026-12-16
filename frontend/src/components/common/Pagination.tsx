interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Catalog pages">
      <button
        className="min-h-10 rounded border border-line bg-white px-4 text-sm text-ink transition-colors hover:border-green disabled:cursor-not-allowed disabled:opacity-50"
        type="button"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span className="text-sm text-muted" aria-live="polite">
        Page {page} of {totalPages}
      </span>
      <button
        className="min-h-10 rounded border border-line bg-white px-4 text-sm text-ink transition-colors hover:border-green disabled:cursor-not-allowed disabled:opacity-50"
        type="button"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  )
}

export default Pagination
