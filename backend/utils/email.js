import nodemailer from "nodemailer";

const emailTransporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
   tls: {
    rejectUnauthorized: false,
  },
});

const formatDate = (date) =>
  new Date(date).toISOString().slice(0, 10);

const sendRentalConfirmation = async ({ user, order }) => {
  const lines = order.books.map(
    (book) =>
      `- ${book.title} (${book.format}) x${book.quantity}: $${book.totalFee.toFixed(2)}`
  );

  await emailTransporter.sendMail({
    from: "BookHouse <no-reply@bookhouse.lk>",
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