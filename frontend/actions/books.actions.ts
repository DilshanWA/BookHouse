import api from "../service/api";
import type { CatalogBook } from "../src/types/book";
import axios from "axios";

interface BookRecord {
  id: string;
  title: string;
  author: string;
  description: string;
  category: string;
  format: string;
  formats?: string[];
  availableCopies: number;
  rentalFee?: number | null;
  coverUrl?: string | null;
  imageId?: string | null;
}

interface BooksResponse {
  success: boolean;
  data: BookRecord[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalBooks: number;
    totalPages: number;
  };
}

interface BookResponse {
  success: boolean;
  message: string;
  data: BookRecord;
}

const coverColors: Record<string, string> = {
  Academic: "bg-[#718b91] text-[#f5f1e8]",
  Comics: "bg-[#d98467] text-[#fff8eb]",
  Fiction: "bg-[#78856d] text-[#f8efdc]",
  "Non-Fiction": "bg-[#a9a17e] text-[#fffaf0]",
};

export function toCatalogBook(book: BookRecord): CatalogBook {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    description: book.description,
    category: book.category,
    formats: book.formats?.length ? book.formats : book.format ? [book.format] : [],
    availableCopies: book.availableCopies,
    coverColor: coverColors[book.category] ?? "bg-[#718b91] text-[#f5f1e8]",
    rentalFee: book.rentalFee ?? 5,
    coverUrl: book.coverUrl
      ? `${import.meta.env.VITE_API_URL}${book.coverUrl}`
      : book.imageId
        ? `${import.meta.env.VITE_API_URL}/books/${book.id}/cover`
        : undefined,
  };
}

export interface BookQuery {
  search?: string;
  category?: string;
  format?: string;
  availability?: 'all' | 'available';
  page?: number;
  limit?: number;
}

export interface BookPage {
  books: CatalogBook[];
  pagination: BooksResponse['pagination'];
}

export const getBooks = async (query: BookQuery = {}): Promise<BookPage> => {
  const response = await api.get<BooksResponse>("/books", {
    params: { ...query, page: query.page ?? 1, limit: query.limit ?? 10 },
  });
  const result = response.data;

  if (!result.success || !Array.isArray(result.data) || !Number.isInteger(result.pagination?.totalPages)) {
    throw new Error("The books service returned an invalid response.");
  }

  return {
    books: result.data.map(toCatalogBook),
    pagination: result.pagination,
  };
};

export const createBook = async (bookData: {
  title: string;
  author: string;
}) => {
  const response = await api.post("/books", bookData);
  return response.data;
};

export const deleteBook = async (id: string) => {
  const response = await api.delete(`/books/${id}`);
  return response.data;
};

export const uploadBookCover = async (bookId: string, cover: File): Promise<void> => {
  const formData = new FormData();
  formData.append('cover', cover);
  await api.post(`/books/${encodeURIComponent(bookId)}/cover`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export class BookNotFoundError extends Error {
  constructor() {
    super("Book not found");
    this.name = "BookNotFoundError";
  }
}

export const getBookById = async (id: string): Promise<CatalogBook> => {
  try {
    const response = await api.get<BookResponse>(`/books/${encodeURIComponent(id)}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "The books service returned an invalid response.");
    }

    return toCatalogBook(response.data.data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      throw new BookNotFoundError();
    }
    throw error;
  }
};