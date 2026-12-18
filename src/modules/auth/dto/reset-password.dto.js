
import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class ResetPasswordDto extends BaseDto {
    static schema = Joi.object({
        password: Joi.string()
            .min(8)
            .max(64)
            .required()
            .messages({
                "string.min": "Password must contain at least 8 characters",
                "string.max": "Password cannot exceed 64 characters",
                "string.empty": "Password is required",
                "any.required": "Password is required"
            }),

        confirmPassword: Joi.string()
            .valid(Joi.ref("password"))
            .required()
            .messages({
                "any.only": "Passwords do not match",
                "any.required": "Please confirm your password"
            })
    }).required();
}

export default ResetPasswordDto;
