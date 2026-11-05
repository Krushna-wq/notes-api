import express from "express";
import userRoutes from "./routes/user.routes.js";
import errorMiddleware from "./controllers/error.middleware.js";

const app = express();

app.use(express.json());

// Routes
app.use("/api/users", userRoutes);

app.use(errorMiddleware);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});