import nodemailer from "nodemailer";

const formatDate = (date) => new Date(date).toISOString().slice(0, 10);

const createTransporter = () => {
    const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
    const port = Number(SMTP_PORT);
    if (
        !SMTP_HOST ||
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535 ||
        !["true", "false"].includes((SMTP_SECURE || "").toLowerCase()) ||
        !SMTP_USER ||
        !SMTP_PASS ||
        !SMTP_FROM
    ) {
        throw new Error("SMTP settings are missing or invalid");
    }

    return nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: SMTP_SECURE.toLowerCase() === "true",
        auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
};

const sendRentalConfirmation = async ({ user, order }) => {
    const transporter = createTransporter();
    const lines = order.books.map((book) =>
        `- ${book.title} (${book.format}) x${book.quantity}: $${book.totalFee.toFixed(2)}`,
    );

    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: `BookHouse rental confirmation - ${order.id}`,
        text: [
            `Hello ${user.name},`,
            "",
            "Your BookHouse rental order is confirmed.",
            `Order ID: ${order.id}`,
            `Order date: ${formatDate(order.orderDate)}`,
            `Due date: ${formatDate(order.dueDate)}`,
            "",
            "Books:",
            ...lines,
            "",
            `Total rental fee: $${order.totalFee.toFixed(2)}`,
        ].join("\n"),
    });
};

export { sendRentalConfirmation };
