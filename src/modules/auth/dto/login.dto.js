
import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class LoginDto extends BaseDto {
    static schema = Joi.object({
        email: Joi.string()
            .trim()
            .lowercase()
            .email()
            .max(254)
            .required()
            .messages({
                "string.email": "Please provide a valid email address",
                "string.empty": "Email is required",
                "any.required": "Email is required"
            }),

        password: Joi.string()
            .required()
            .messages({
                "string.empty": "Password is required",
                "any.required": "Password is required"
            })
    }).required();
}

export default LoginDto;
