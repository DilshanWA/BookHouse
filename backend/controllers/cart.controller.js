import * as cartService from "../service/cart.service.js";

const getCart = async (req, res) => {
    try {
        const items = await cartService.getCart(req.userId);
        return res.status(200).json({ success: true, data: { items } });
    } catch (error) {
        console.error("Get cart error:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Failed to retrieve cart",
        });
    }
};

const saveCart = async (req, res) => {
    try {
        const items = await cartService.saveCart(req.userId, req.body?.items);
        return res.status(200).json({ success: true, data: { items } });
    } catch (error) {
        console.error("Save cart error:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Failed to save cart",
        });
    }
};

export { getCart, saveCart };
