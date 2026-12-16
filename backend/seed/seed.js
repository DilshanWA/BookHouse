
import { PrismaClient } from "@prisma/client";
import books from "../seed/books.js";

const prisma = new PrismaClient();

async function seedBooks() {
  try {
    console.log("Starting book seeding...");

    for (const book of books) {
      await prisma.book.create({
        data: {
          ...book,
          formats: book.formats ?? [book.format],
        },
      });
    }

    console.log(`${books.length} books inserted successfully!`);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seedBooks();
