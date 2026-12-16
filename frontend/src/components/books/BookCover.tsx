import type { Book } from '../../types/book'

interface BookCoverProps {
  book: Pick<Book, 'id' | 'title' | 'author' | 'coverColor'> & { coverUrl?: string }
  className?: string
}

function BookCover({ book, className = '' }: BookCoverProps) {
  return (
    <div
      className={`relative flex aspect-[3/4] flex-col justify-between overflow-hidden p-4 shadow-[5px_6px_0_#e0ddd3] ${book.coverColor} ${className}`}
      role="img"
      aria-label={`${book.title} by ${book.author}`}
    >
      {book.coverUrl && (
        <img className="absolute inset-0 size-full object-cover" src={book.coverUrl} alt="" />
      )}
      <span className={`relative z-[1] text-[9px] font-semibold uppercase tracking-[1px] opacity-75 ${book.coverUrl ? 'self-start bg-black/55 px-2 py-1 text-white' : ''}`}>
        {book.coverUrl ? 'BookHouse' : 'BookHouse preview'}
      </span>
     
      <span className={`relative z-[1] text-[10px] ${book.coverUrl ? 'self-start bg-black/55 px-2 py-1 text-white' : ''}`}>{book.author}</span>
    </div>
  )
}

export default BookCover
