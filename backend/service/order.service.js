import prisma from "../config/prisma.js";
import { resolveCartItems } from "./cart.service.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const createRentalOrder = async (userId) => {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
        throw createError("Your rental cart is empty", 400);
    }

    const items = await resolveCartItems(cart.items, { checkAvailability: true });
    const now = new Date();
    const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const books = items.map(({ bookId, format, quantity, book }) => {
        const unitFeeCents = Math.round(book.rentalFee * 100);
        return {
            bookId,
            title: book.title,
            author: book.author,
            format,
            quantity,
            unitFee: unitFeeCents / 100,
            totalFee: (unitFeeCents * quantity) / 100,
        };
    });
    const totalFeeCents = books.reduce(
        (total, book) => total + Math.round(book.totalFee * 100),
        0,
    );
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true },
    });
    if (!user) throw createError("Account not found", 404);

    const order = await prisma.order.create({
        data: {
            userId,
            books,
            rentalDate: now,
            dueDate,
            totalFee: totalFeeCents / 100,
            orderDate: now,
        },
        select: {
            id: true,
            books: true,
            rentalDate: true,
            dueDate: true,
            totalFee: true,
            orderDate: true,
        },
    });

    await prisma.cart.update({
        where: { userId },
        data: { items: [] },
    });

    return { order, user };
};

const getRentalOrders = async (userId) => prisma.order.findMany({
    where: { userId },
    orderBy: { orderDate: "desc" },
    select: {
        id: true,
        books: true,
        rentalDate: true,
        dueDate: true,
        totalFee: true,
        orderDate: true,
    },
});

export { createRentalOrder, getRentalOrders };
