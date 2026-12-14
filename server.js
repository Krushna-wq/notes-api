import dovenv from "dotenv"
dovenv.config();
import app from "./src/app.js"
import connectDB from "./src/common/config/db.js"

const connect = async () => {
    await connectDB();

    app.listen(process.env.PORT, () => {
        console.log(`server is running at http://localhost:${process.env.PORT} in ${process.env.NODE_ENV} mode`);
    });
};

connect().catch((err) => {
    console.log("Failed to start", err)
    process.exit(1);
});