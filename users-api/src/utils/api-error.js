class ApiError extends Error{
    constructor(statuscode, message){
        super(message);
        this.statuscode = statuscode,
        this.isOperational = true,
        Error.captureStackTrace(this, this.constructor)
    }

    static badreq(message = "Bad Request") {
        return new ApiError(400, message);
    }
}

export default ApiError;