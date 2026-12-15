import ApiError from "../../common/utils/api-error.js";
import { generateAccessToken, verifyAccessToken, generateRefreshToken, verifyRefreshToken, generateResetToken, hashToken } from "../../common/utils/jwt.utils.js";
import User from "./auth.model.js";

const register = async ({name, email, password, role}) => {
   const existing = await User.findOne({email})
   if(existing) throw ApiError.conflict("User With this email Already Exist");

   const {rawToken, hashedToken } = generateResetToken();

   const user = await User.create({
    name: name,
    email: email,
    password: password,
    role: "user",
    verificationToken: hashedToken
   })

    //todo: send an email to user with token : rawToken


   const userObj = user.toObject();
   delete userObj.password;
   delete userObj.verificationToken;

   return userObj;
};

const login = async({email, password}) => {
     //todo take email and find user in db
    // todoc heck if password is correct
    // todo check if verified or not 
     
    const user = await User.findOne({email}).select("+password");
    if(!user) throw ApiError.unauthorized("Invalid Email or Password");

    // password check in next lec
    if(!user.isVerified) throw ApiError.forbidden("please verify your eamail before login");

    const accessToken = generateAccessToken({id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({id: user._id});

    user.refreshToken = hashToken(refreshToken);

}

 

export {register}