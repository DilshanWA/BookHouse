import { ObjectId } from "mongodb";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import prisma from "../config/prisma.js";
import { getGridFsBucket } from "../config/gridfs.js";

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const getImageType = (buffer) => {
    if (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) return "image/jpeg";

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ) return "image/png";

    if (
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) return "image/webp";

    return null;
};

const uploadBookCover = async (req, res) => {
    if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid book ID" });
    }
    if (!req.file) {
        return res.status(400).json({ success: false, message: "Choose a cover image to upload" });
    }

    const detectedType = getImageType(req.file.buffer);
    if (!detectedType || detectedType !== req.file.mimetype) {
        return res.status(400).json({
            success: false,
            message: "The selected file is not a valid JPEG, PNG, or WebP image",
        });
    }

    let uploadedFileId;
    try {
        const book = await prisma.book.findUnique({
            where: { id: req.params.id },
            select: { id: true, imageId: true },
        });
        if (!book) {
            return res.status(404).json({ success: false, message: "Book not found" });
        }

        const bucket = getGridFsBucket();
        const uploadStream = bucket.openUploadStream(`${book.id}-${Date.now()}`, {
            metadata: { bookId: book.id, contentType: detectedType },
        });
        await pipeline(Readable.from([req.file.buffer]), uploadStream);
        uploadedFileId = uploadStream.id;

        await prisma.book.update({
            where: { id: book.id },
            data: { imageId: uploadedFileId.toHexString() },
        });

        if (book.imageId && ObjectId.isValid(book.imageId)) {
            try {
                await bucket.delete(new ObjectId(book.imageId));
            } catch (error) {
                console.error(`Unable to remove previous GridFS cover for book ${book.id}:`, error);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Book cover uploaded successfully",
            data: { imageId: uploadedFileId.toHexString() },
        });
    } catch (error) {
        if (uploadedFileId) {
            try {
                await getGridFsBucket().delete(uploadedFileId);
            } catch (cleanupError) {
                console.error("Unable to clean up failed GridFS cover upload:", cleanupError);
            }
        }

        console.error("Upload book cover error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to save book cover",
        });
    }
};

const getBookCover = async (req, res) => {
    if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid book ID" });
    }

    try {
        const book = await prisma.book.findUnique({
            where: { id: req.params.id },
            select: { imageId: true },
        });
        if (!book) {
            return res.status(404).json({ success: false, message: "Book not found" });
        }
        if (!book.imageId || !ObjectId.isValid(book.imageId)) {
            return res.status(404).json({ success: false, message: "Book cover not found" });
        }

        const bucket = getGridFsBucket();
        const fileId = new ObjectId(book.imageId);
        const file = await bucket.find({ _id: fileId }).next();
        if (!file) {
            return res.status(404).json({ success: false, message: "Book cover not found" });
        }

        const contentType = allowedImageTypes.has(file.metadata?.contentType)
            ? file.metadata.contentType
            : null;
        if (!contentType) {
            return res.status(415).json({ success: false, message: "Unsupported stored cover image type" });
        }

        res.set({
            "Content-Type": contentType,
            "Content-Length": String(file.length),
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
            "Cross-Origin-Resource-Policy": "cross-origin",
        });
        await pipeline(bucket.openDownloadStream(fileId), res);
    } catch (error) {
        console.error("Get book cover error:", error);
        if (!res.headersSent) {
            return res.status(500).json({ success: false, message: "Failed to retrieve book cover" });
        }
        res.destroy(error);
    }
};

export { getBookCover, uploadBookCover };
