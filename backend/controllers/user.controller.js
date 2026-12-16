import { createUser,loginUser } from "../service/user.service.js";
import prisma from "../config/prisma.js";

const registerUser = async (req, res) => {
    try {
        const { user, token } = await createUser(req.body);

        res.cookie("auth_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });

    } catch (error) {
        return res.status(
            error.message === "User already Registered with provided email" ? 409 :
            error.message.startsWith("Invalid user data:") ? 400 : 500
        ).json({
            success: false,
            message: error.message
        });
    }
};

const signInUser = async (req, res) => {
    try{
        const { user, token } = await loginUser(req.body);
        res.cookie("auth_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });
        return res.status(200).json({
            success: true,
            message: "User logged in successfully",
            data: user
        });
    } catch (error) {
        return res.status(
            error.message === "Account Not Found Please Register Now..." ? 404 :
            error.message === "Invalid password" ? 401 : 500
        ).json({
            success: false,
            message: error.message
        });
    }
}

const getCurrentUser = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: { id: true, name: true, email: true }
        });

        if (!user) {
            res.clearCookie("auth_token", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax"
            });
            return res.status(401).json({ success: false, message: "Not authenticated" });
        }

        return res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error("Unable to retrieve current user:", error);
        return res.status(500).json({ success: false, message: "Unable to verify current user" });
    }
};

const logoutUser = (req, res) => {
    res.clearCookie("auth_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    });
    return res.status(200).json({ success: true, message: "Logged out successfully" });
};

export { getCurrentUser, logoutUser, registerUser, signInUser };