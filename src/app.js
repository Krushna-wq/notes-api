import express from "express";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    const date = Date();
    res.json({ success: true, message: "API is running", date });
});

export default app;