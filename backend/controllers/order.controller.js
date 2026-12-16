import * as orderService from "../service/order.service.js";
import { sendRentalConfirmation } from "../utils/email.js";

const checkout = async (req, res) => {
    let orderDetails;
    try {
        orderDetails = await orderService.createRentalOrder(req.userId);
    } catch (error) {
        console.error("Create rental order error:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Failed to create rental order",
        });
    }

    try {
        await sendRentalConfirmation(orderDetails);
        return res.status(201).json({
            success: true,
            message: "Rental order created and confirmation email sent",
            data: orderDetails.order,
            emailSent: true,
        });
    } catch (error) {
        console.error(`Rental confirmation email failed for order ${orderDetails.order.id}:`, error);
        return res.status(201).json({
            success: true,
            message: "Rental order created, but the confirmation email could not be sent",
            data: orderDetails.order,
            emailSent: false,
        });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await orderService.getRentalOrders(req.userId);
        return res.status(200).json({ success: true, data: orders });
    } catch (error) {
        console.error("Get rental orders error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental orders",
        });
    }
};

export { checkout, getOrders };
