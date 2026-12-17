import ApiError from "../../common/utils/api-error.js";
import User from "../auth/auth.model.js"
import { verifyAccessToken } from "../../common/utils/jwt.utils.js";

const authenticate = async (req, res, next) => {
    let token;
    if(req.headers.authorization.startsWith("Bearer")){
        token = req.headers.authorization.split(" ")[1];
    }

    if(!token) throw ApiError.unauthorized("Not Authenticated");
    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.id);

    if(!user) throw ApiError.notFound("User no longer exist");
}

export {authenticate}