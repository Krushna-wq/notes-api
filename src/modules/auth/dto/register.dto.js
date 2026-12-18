
import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class RegisterDto extends BaseDto {
    static schema = Joi.object({
        name: Joi.string()
            .trim()
            .min(2)
            .max(50)
            .required()
            .messages({
                "string.empty": "Name is required",
                "string.min": "Name must contain at least 2 characters",
                "string.max": "Name cannot exceed 50 characters",
                "any.required": "Name is required"
            }),

        email: Joi.string()
            .trim()
            .lowercase()
            .email()
            .max(254)
            .required()
            .messages({
                "string.email": "Please provide a valid email address",
                "string.empty": "Email is required",
                "string.max": "Email cannot exceed 254 characters",
                "any.required": "Email is required"
            }),

        password: Joi.string()
            .min(8)
            .max(64)
            .required()
            .messages({
                "string.min": "Password must contain at least 8 characters",
                "string.max": "Password cannot exceed 64 characters",
                "any.required": "Password is required"
            })
    }).required();
}

export default RegisterDto;
