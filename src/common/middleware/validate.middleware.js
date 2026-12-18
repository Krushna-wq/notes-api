
import ApiError from "../utils/api-error.js";

const validate = (DtoClass) => {
    return (req, res, next) => {
        const { error, value } = DtoClass.validate(req.body);

        if (error) {
            return next(
                ApiError.badRequest(
                    "Request validation failed",
                    error
                )
            );
        }

        req.body = value;

        next();
    };
};

export default validate;
git add src/common/middleware/validate.middleware.js
git commit -m "feat(common): implement DTO validation middleware"