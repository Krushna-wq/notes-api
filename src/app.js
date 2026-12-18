
import express from "express";
import errorHandler from "./common/middleware/error.middleware.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API is running",
        date: new Date()
    });
});

app.use(errorHandler);

export default app;
