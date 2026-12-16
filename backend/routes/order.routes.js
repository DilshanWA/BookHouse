import express from "express";
import { checkout, getOrders } from "../controllers/order.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticateUser);
router.get("/", getOrders);
router.post("/checkout", checkout);

export default router;
