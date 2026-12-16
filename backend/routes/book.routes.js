import express from "express";
import { getBookCover, uploadBookCover } from "../controllers/cover.controller.js";
import { getAllBooks, getBookById } from "../controllers/book.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";
import {
  disableCoverUploadsInProduction,
  handleCoverUpload,
} from "../middleware/coverUpload.middleware.js";

const router = express.Router();

router.get("/", getAllBooks);
router.get("/:id/cover", getBookCover);
router.post(
  "/:id/cover",
  disableCoverUploadsInProduction,
  authenticateUser,
  handleCoverUpload,
  uploadBookCover,
);
router.get("/:id", getBookById);

export default router;