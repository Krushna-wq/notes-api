import ApiError from "../utils/api-error.js"


const validate = (Dtoclass) => {
    return (req, res, next) => {
        console.log("Request body:", req.body);
        const {error, value} = Dtoclass.validate(req.body)

        if(error){
            throw ApiError.badreq(error.join(", "))
        }
        req.body = value;
        next();
    }
}

export default validate;