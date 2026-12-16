
import prisma from "../config/prisma.js";

const getAllBooks = async (query) => {
  const parsePositiveInteger = (value, defaultValue, field) => {
    if (value === undefined) return defaultValue;
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
      const error = new Error(`${field} must be a positive integer`);
      error.statusCode = 400;
      throw error;
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed)) {
      const error = new Error(`${field} must be a positive integer`);
      error.statusCode = 400;
      throw error;
    }
    return parsed;
  };
  const currentPage = parsePositiveInteger(query.page, 1, "page");
  const requestedLimit = parsePositiveInteger(query.limit, 10, "limit");
  const pageSize = Math.min(50, requestedLimit);
  const parseFilter = (value, field) => {
    if (value === undefined) return "";
    if (typeof value !== "string" || value.length > 100) {
      const error = new Error(`${field} must be a string with at most 100 characters`);
      error.statusCode = 400;
      throw error;
    }
    return value.trim();
  };
  const search = parseFilter(query.search, "search");
  const category = parseFilter(query.category, "category");
  const format = parseFilter(query.format, "format");
  const availability = query.availability ?? "all";

  if (availability !== "all" && availability !== "available") {
    const error = new Error("availability must be 'all' or 'available'");
    error.statusCode = 400;
    throw error;
  }

  const conditions = [];
  if (search) {
    conditions.push({
      OR: ["title", "author", "description"].map((field) => ({
        [field]: { contains: search, mode: "insensitive" },
      })),
    });
  }
  if (category) conditions.push({ category });
  if (format) {
    conditions.push({
      OR: [
        { format },
        { formats: { has: format } },
      ],
    });
  }
  if (availability === "available") conditions.push({ availableCopies: { gt: 0 } });
  const where = conditions.length ? { AND: conditions } : {};

  const totalBooks = await prisma.book.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalBooks / pageSize));
  const page = Math.min(currentPage, totalPages);
  const books = await prisma.book.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: {
      createdAt: "desc",
    },
  });

  return {
    books,
    pagination: {
      currentPage: page,
      pageSize,
      totalBooks,
      totalPages,
    },
  };
};

const getBookById = async (id) => {
  const book = await prisma.book.findUnique({
    where: { id },
  });

  if (!book) {
    throw new Error("Book not found");
  }

  return book;
};

export { getAllBooks, getBookById };
