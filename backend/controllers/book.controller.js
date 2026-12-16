
import * as bookService from "../service/book.service.js";
import { pipeline } from "node:stream/promises";
import prisma from "../config/prisma.js";
import { getGridFsBucket } from "../config/gridfs.js";
import { ObjectId } from "mongodb";

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"])

const getAllBooks = async (req, res) => {
  try {
    const result = await bookService.getAllBooks(req.query);

    res.status(200).json({
      success: true,
      message: "Books retrieved successfully",
      data: result.books.map((book) => ({
        ...book,
        coverUrl: book.imageId ? `/books/${book.id}/cover` : null,
      })),
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get books error:", error);

    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Failed to retrieve books",
    });
  }
};
const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid book ID",
      });
    }

    const book = await bookService.getBookById(id);

    res.status(200).json({
      success: true,
      message: "Book retrieved successfully",
      data: {
        ...book,
        coverUrl: book.imageId ? `/books/${book.id}/cover` : null,
      },
    });
  } catch (error) {
    const isNotFound = error.message === "Book not found";

    res.status(isNotFound ? 404 : 500).json({
      success: false,
      message: isNotFound
        ? error.message
        : "Failed to retrieve book",
    });
  }
};

const getBookCover = async (req, res) => {
    if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid book ID" });
    }

    try {
        const book = await prisma.book.findUnique({
            where: { id: req.params.id },
            select: { imageId: true },
        });
        if (!book) {
            return res.status(404).json({ success: false, message: "Book not found" });
        }
        if (!book.imageId || !ObjectId.isValid(book.imageId)) {
            return res.status(404).json({ success: false, message: "Book cover not found" });
        }

        const bucket = getGridFsBucket();
        const fileId = new ObjectId(book.imageId);
        const file = await bucket.find({ _id: fileId }).next();
        if (!file) {
            return res.status(404).json({ success: false, message: "Book cover not found" });
        }

        const contentType = allowedImageTypes.has(file.metadata?.contentType)
            ? file.metadata.contentType
            : null;
        if (!contentType) {
            return res.status(415).json({ success: false, message: "Unsupported stored cover image type" });
        }

        res.set({
            "Content-Type": contentType,
            "Content-Length": String(file.length),
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
            "Cross-Origin-Resource-Policy": "cross-origin",
        });
        await pipeline(bucket.openDownloadStream(fileId), res);
    } catch (error) {
        console.error("Get book cover error:", error);
        if (!res.headersSent) {
            return res.status(500).json({ success: false, message: "Failed to retrieve book cover" });
        }
        res.destroy(error);
    }
};

export { getAllBooks, getBookById, getBookCover};
