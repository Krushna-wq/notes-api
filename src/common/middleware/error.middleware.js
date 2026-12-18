
import ApiError from "../utils/api-error.js";
import ApiResponse from "../utils/api-response.js";

const errorHandler = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        error = ApiError.internalServer(
            error.message || "Internal Server Error"
        );
    }

    const statusCode = error.statusCode || 500;


    if (statusCode >= 500) {
        console.error("Server Error:", err);
    }

    return res.status(statusCode).json({
        success: false,
        statusCode,
        message: error.message,
        errors: error.errors || [],
        ...(process.env.NODE_ENV === "development" && {
            stack: error.stack
        })
    });
};

export default errorHandler;
