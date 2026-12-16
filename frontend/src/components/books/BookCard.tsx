import { Link } from 'react-router-dom'
import type { CatalogBook } from '../../types/book'
import BookCover from './BookCover'

function BookCard({ book }: { book: CatalogBook }) {
  return (
    <article className="min-w-0">
      <Link
        className="group block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-4"
        to={`/books/${book.id}`}
        
      >
        <BookCover book={book} className="transition-transform group-hover:-translate-y-1" />
        <div className="pt-4">
          <div className="mb-1 flex items-start justify-between gap-3">
            <h2 className="mb-0 font-display text-lg font-medium leading-snug">{book.title}</h2>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${book.availableCopies > 0 ? 'bg-[#e9f1e9] text-green' : 'bg-[#f3e7e5] text-[#913f35]'}`}>
              {book.availableCopies > 0 ? 'Available' : 'Unavailable'}
            </span>
          </div>
          <p className="mb-2 text-xs text-muted">by {book.author}</p>
          <div className="flex flex-wrap gap-2 text-[10px] text-muted">
            <span>{book.category}</span>
            <span aria-hidden="true">·</span>
            <span>{book.formats.join(', ')}</span>
          </div>
        </div>
      </Link>
    </article>
  )
}

export default BookCard
