
import ApiError from "../../common/utils/api-error.js";
import User from "./auth.model.js";
import { verifyAccessToken } from "../../common/utils/jwt.utils.js";

const authenticate = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer ")) {
            throw ApiError.unauthorized("Access token is required");
        }

        const token = authorization.split(" ")[1];

        if (!token) {
            throw ApiError.unauthorized("Access token is missing");
        }

        let decoded;

        try {
            decoded = verifyAccessToken(token);
        } catch {
            throw ApiError.unauthorized("Invalid or expired access token");
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            throw ApiError.unauthorized("User account no longer exists");
        }

        req.user = {
            id: user._id.toString(),
            role: user.role,
            name: user.name,
            email: user.email
        };

        next();
    } catch (error) {
        next(error);
    }
};


const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(ApiError.unauthorized("Authentication required"));
        }

        if (!roles.includes(req.user.role)) {
            return next(
                ApiError.forbidden(
                    "You do not have permission to access this resource"
                )
            );
        }

        next();
    };
};

export { authenticate, authorize };
