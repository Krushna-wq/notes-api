
import Joi from "joi";

class BaseDto {
    static schema = Joi.object({});

    static validate(data) {
        const { error, value } = this.schema.validate(data, {
            abortEarly: false,
            stripUnknown: true,
            convert: true
        });

        if (error) {
            const errors = error.details.map((detail) => ({
                field: detail.path.join("."),
                message: detail.message.replace(/"/g, "")
            }));

            return {
                error: errors,
                value: null
            };
        }

        return {
            error: null,
            value
        };
    }
}

export default BaseDto;
