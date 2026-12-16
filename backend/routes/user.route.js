import express from "express";
import { getCurrentUser, logoutUser, registerUser, signInUser } from "../controllers/user.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", signInUser);
router.get("/me", authenticateUser, getCurrentUser);
router.post("/logout", logoutUser);

export default router;