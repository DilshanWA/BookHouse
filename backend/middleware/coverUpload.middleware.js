import multer from "multer";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },
    fileFilter: (_req, file, callback) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.mimetype)) {
            return callback(new Error("Only JPEG, PNG, and WebP cover images are supported"));
        }
        return callback(null, true);
    },
}).single("cover");

const handleCoverUpload = (req, res, next) => {
    upload(req, res, (error) => {
        if (!error) return next();

        const status = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
            ? 413
            : 400;
        return res.status(status).json({
            success: false,
            message: error.message || "Unable to upload cover image",
        });
    });
};

const disableCoverUploadsInProduction = (_req, res, next) => {
    if (process.env.NODE_ENV === "production" && process.env.ENABLE_COVER_UPLOAD !== "true") {
        return res.status(404).json({
            success: false,
            message: "Cover uploads are disabled",
        });
    }
    return next();
};

export { disableCoverUploadsInProduction, handleCoverUpload };
