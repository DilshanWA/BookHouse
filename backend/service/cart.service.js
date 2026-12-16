import prisma from "../config/prisma.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const parseItems = (items) => {
    if (!Array.isArray(items) || items.length > 100) {
        throw createError("Cart items must be an array with no more than 100 entries", 400);
    }

    const seen = new Set();
    return items.map((item) => {
        if (
            typeof item !== "object" ||
            item === null ||
            typeof item.bookId !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(item.bookId) ||
            typeof item.format !== "string" ||
            !item.format.trim() ||
            !Number.isInteger(item.quantity) ||
            item.quantity < 1
        ) {
            throw createError("Each cart item needs a valid book, format, and positive quantity", 400);
        }

        const key = `${item.bookId}:${item.format}`;
        if (seen.has(key)) {
            throw createError("A book format can only appear once in the cart", 400);
        }
        seen.add(key);

        return {
            bookId: item.bookId,
            format: item.format,
            quantity: item.quantity,
        };
    });
};

const resolveCartItems = async (items, { checkAvailability }) => {
    const normalizedItems = parseItems(items);
    if (normalizedItems.length === 0) return [];

    const books = await prisma.book.findMany({
        where: { id: { in: [...new Set(normalizedItems.map((item) => item.bookId))] } },
    });
    const booksById = new Map(books.map((book) => [book.id, book]));

    return normalizedItems.map((item) => {
        const book = booksById.get(item.bookId);
        if (!book) throw createError("A book in your cart is no longer available", 409);

        const formats = Array.isArray(book.formats) && book.formats.length > 0
            ? book.formats
            : [book.format];
        if (!formats.includes(item.format)) {
            throw createError(`${book.title} is not available in ${item.format}`, 409);
        }
        if (checkAvailability && item.quantity > book.availableCopies) {
            throw createError(`Only ${book.availableCopies} copies of ${book.title} are available`, 409);
        }

        return {
            ...item,
            book: {
                id: book.id,
                title: book.title,
                author: book.author,
                description: book.description,
                category: book.category,
                formats,
                availableCopies: book.availableCopies,
                rentalFee: book.rentalFee ?? 5,
                coverUrl: book.imageId ? `/books/${book.id}/cover` : null,
            },
        };
    });
};

const getCart = async (userId) => {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) return [];
    return resolveCartItems(cart.items, { checkAvailability: false });
};

const saveCart = async (userId, items) => {
    const resolvedItems = await resolveCartItems(items, { checkAvailability: true });
    const storedItems = resolvedItems.map(({ bookId, format, quantity }) => ({ bookId, format, quantity }));

    await prisma.cart.upsert({
        where: { userId },
        create: { userId, items: storedItems },
        update: { items: storedItems },
    });

    return resolvedItems;
};

export { getCart, resolveCartItems, saveCart };
