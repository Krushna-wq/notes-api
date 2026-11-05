const errorMiddleware = (err, req, res, next) => {
    const statusCode = err.statuscode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
};

export default errorMiddleware;