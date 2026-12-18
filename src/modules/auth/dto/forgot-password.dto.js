
import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class ForgotPasswordDto extends BaseDto {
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
            })
    }).required();
}

export default ForgotPasswordDto;
