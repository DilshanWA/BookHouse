import axios from 'axios'
import { useEffect, useState } from 'react'
import BookCover from '../components/books/BookCover'
import { getBooks, uploadBookCover } from '../../actions/books.actions'
import type { CatalogBook } from '../types/book'

const pageSize = 50

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: unknown }>(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function CoverDashboard() {
  const [books, setBooks] = useState<CatalogBook[]>([])
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File | undefined>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [uploadingBookId, setUploadingBookId] = useState('')
  const [feedback, setFeedback] = useState<{ bookId: string; message: string; isError: boolean } | null>(null)

  useEffect(() => {
    let isCurrentRequest = true

    async function loadBooks() {
      try {
        const firstPage = await getBooks({ page: 1, limit: pageSize })
        const pages = await Promise.all(
          Array.from({ length: Math.max(0, firstPage.pagination.totalPages - 1) }, (_, index) =>
            getBooks({ page: index + 2, limit: pageSize }),
          ),
        )
        if (isCurrentRequest) {
          setBooks([ ...firstPage.books, ...pages.flatMap((page) => page.books) ])
          setLoadError('')
        }
      } catch (error: unknown) {
        if (isCurrentRequest) setLoadError(getErrorMessage(error))
      } finally {
        if (isCurrentRequest) setIsLoading(false)
      }
    }

    void loadBooks()
    return () => {
      isCurrentRequest = false
    }
  }, [])

  async function handleUpload(book: CatalogBook) {
    const file = selectedFiles[book.id]
    if (!file) {
      setFeedback({ bookId: book.id, message: 'Choose an image before uploading.', isError: true })
      return
    }

    setUploadingBookId(book.id)
    setFeedback(null)
    try {
      await uploadBookCover(book.id, file)
      setBooks((currentBooks) => currentBooks.map((currentBook) =>
        currentBook.id === book.id
          ? {
              ...currentBook,
              coverUrl: `${import.meta.env.VITE_API_URL}/books/${book.id}/cover?v=${Date.now()}`,
            }
          : currentBook,
      ))
      setSelectedFiles((currentFiles) => {
        const nextFiles = { ...currentFiles }
        delete nextFiles[book.id]
        return nextFiles
      })
      setFeedback({ bookId: book.id, message: 'Cover uploaded to GridFS.', isError: false })
    } catch (error: unknown) {
      setFeedback({ bookId: book.id, message: getErrorMessage(error), isError: true })
    } finally {
      setUploadingBookId('')
    }
  }

  return (
    <section className="mx-auto w-[min(1120px,calc(100%-64px))] pb-20 pt-12 max-[700px]:w-[min(100%-36px,540px)] max-[700px]:pt-8">
      <div className="mb-8">
        <span className="text-[10px] font-bold uppercase tracking-[1.15px] text-muted">Temporary tools</span>
        <h1 className="mb-2 mt-2 font-display text-4xl font-medium tracking-tight">Book cover <em className="text-green">dashboard.</em></h1>
        <p className="mb-0 max-w-2xl text-sm leading-6 text-muted">
          Upload a JPEG, PNG, or WebP cover (up to 5 MB) for each book. Images are stored in MongoDB GridFS.
        </p>
      </div>

      {loadError && <p className="mb-5 rounded border border-[#e4c4bf] bg-[#fbf0ee] px-4 py-3 text-sm text-[#913f35]" role="alert">{loadError}</p>}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted" role="status">Loading books...</p>
      ) : books.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted">No books found in the catalog.</p>
      ) : (
        <div className="grid grid-cols-2 gap-5 max-[700px]:grid-cols-1">
          {books.map((book) => (
            <article className="grid grid-cols-[112px_1fr] gap-4 rounded border border-line bg-white p-4 max-[420px]:grid-cols-[84px_1fr] max-[420px]:gap-3 max-[420px]:p-3" key={book.id}>
              <BookCover book={book} className="w-full p-2 text-[9px]" />
              <div className="min-w-0">
                <h2 className="mb-1 font-display text-lg font-medium leading-tight">{book.title}</h2>
                <p className="mb-4 text-xs text-muted">by {book.author}</p>
                <label className="mb-3 block text-xs font-semibold text-ink">
                  Cover image
                  <input
                    className="mt-1.5 block w-full text-xs font-normal text-muted file:mr-2 file:rounded file:border-0 file:bg-[#eef3ec] file:px-2 file:py-1.5 file:text-xs file:font-semibold file:text-green"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      setSelectedFiles((currentFiles) => ({ ...currentFiles, [book.id]: file }))
                      setFeedback(null)
                    }}
                  />
                </label>
                {selectedFiles[book.id] && (
                  <p className="mb-2 truncate text-[11px] text-muted">{selectedFiles[book.id]?.name}</p>
                )}
                <button
                  className="min-h-9 rounded bg-green px-3 text-xs font-semibold text-white transition-colors hover:bg-[#203a2c] disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  disabled={uploadingBookId === book.id || !selectedFiles[book.id]}
                  onClick={() => void handleUpload(book)}
                >
                  {uploadingBookId === book.id ? 'Uploading...' : book.coverUrl ? 'Replace cover' : 'Upload cover'}
                </button>
                {feedback?.bookId === book.id && (
                  <p className={`mb-0 mt-2 text-xs ${feedback.isError ? 'text-[#913f35]' : 'text-green'}`} role={feedback.isError ? 'alert' : 'status'}>
                    {feedback.message}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default CoverDashboard
