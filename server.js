
import dotenv from "dotenv";

dotenv.config();

import app from "./src/app.js";
import connectDB from "./src/common/config/db.js";

const connect = async () => {
    await connectDB();

    app.listen(process.env.PORT, () => {
        console.log(
            `Server is running at http://localhost:${process.env.PORT} in ${process.env.NODE_ENV} mode`
        );
    });
};

connect().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
