
class ApiResponse {
    constructor(statusCode, message, data = null, meta = null) {
        this.success = statusCode >= 200 && statusCode < 300;
        this.statusCode = statusCode;
        this.message = message;
        this.data = data;
        
        if (meta) {
            this.meta = meta;
        }
    }

    static send(res, statusCode, message, data = null, meta = null) {
        const response = new ApiResponse(
            statusCode,
            message,
            data,
            meta
        );

        return res.status(statusCode).json(response);
    }

    static ok(res, message = "Success", data = null, meta = null) {
        return this.send(res, 200, message, data, meta);
    }

    static created(res, message = "Resource Created Successfully", data = null) {
        return this.send(res, 201, message, data);
    }

    static accepted(res, message = "Request Accepted", data = null) {
        return this.send(res, 202, message, data);
    }

    static noContent(res) {
        return res.status(204).end();
    }
}

export default ApiResponse;
