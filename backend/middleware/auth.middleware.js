import jwt from "jsonwebtoken";

const authenticateUser = (req, res, next) => {
    const token = req.cookies?.auth_token;
    if (!token) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (typeof payload === "string" || typeof payload.userId !== "string") {
            return res.status(401).json({ success: false, message: "Not authenticated" });
        }

        req.userId = payload.userId;
        return next();
    } catch {
        res.clearCookie("auth_token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        });
        return res.status(401).json({ success: false, message: "Not authenticated" });
    }
};

export { authenticateUser };
