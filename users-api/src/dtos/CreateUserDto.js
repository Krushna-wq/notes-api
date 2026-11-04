import Joi from "joi";
import BaseDto from "./BaseDto.js";

class CreateUserDto extends BaseDto {
    static schema = Joi.object({
        name: Joi.string().min(3).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(8).required()
    });
}

export default CreateUserDto;