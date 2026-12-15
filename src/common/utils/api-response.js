class ApiResponse {
    static send(res, statusCode, message, data = null) {
        return res.status(statusCode).json({
            success: statusCode < 400,
            message,
            data
        });
    }

    static ok(res, message, data = null) {
        return ApiResponse.send(res, 200, message, data);
    }

    static created(res, message, data = null) {
        return ApiResponse.send(res, 201, message, data);
    }
}

export default ApiResponse;