import express from "express";
import { getAllBooks, getBookById , getBookCover} from "../controllers/book.controller.js";
const router = express.Router();

router.get("/", getAllBooks);
router.get("/:id/cover", getBookCover);
router.get("/:id", getBookById);

export default router;