import express from "express";
import { getCart, saveCart } from "../controllers/cart.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticateUser);
router.get("/", getCart);
router.put("/", saveCart);

export default router;
