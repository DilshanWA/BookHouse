
import * as bookService from "../service/book.service.js";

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
export { getAllBooks, getBookById};
