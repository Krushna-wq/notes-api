
import express from "express";
import cookieParser from "cookie-parser";

import authRoutes from "./modules/auth/auth.routes.js";
import errorHandler from "./common/middleware/error.middleware.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "API is running",
        date: new Date()
    });
});

app.use("/api/auth", authRoutes);

app.use(errorHandler);

export default app;
