import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import { connectGridFs, disconnectGridFs } from "./config/gridfs.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        await connectGridFs();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        await disconnectGridFs();
        process.exit(1);
    }
};

startServer();