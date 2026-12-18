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
    await user.save()  //({validateBeforeSave: false});  Save without normal Mongoose validation
    
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;

    return {user: userObj, accessToken, refreshToken}
}

const refresh = async(token) => {
   if(!token) throw ApiError.unauthorized("Refresh token is missing");
   const decoded = verifyRefreshToken(token);

   const user = await User.findById(decoded.id).select("+refreshToken");
   if(!user) throw ApiError.unauthorized("User not found");

   if(user.refreshToken !== hashToken(token))
      throw ApiError.unauthorized("Invalid Refrsh token");

const accessToken = generateAccessToken({id: user._id, role: user.role});
return {accessToken};
}

const logout = async(userId) => {
   const user = await User.findByIdAndUpdate(
      userId,
      { $set: {refreshToken: null} },
      {new: true},
   );
  
}

const forgotPassword = async({email}) => {
   const user = await User.findOne({email});
   if(!user) throw ApiError.unauthorized("User with this email not exist");

   const { rawToken, hashedToken} = generateResetToken();
    
   user.resetPasswordToken = hashedToken;
   user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

   await user.save();

   return {rawToken}

}

const getMe = async(userId) => {
   const user = await User.findById(userId);

   if(!user) throw ApiError.notFound("User not found");

   return user;
}


const verifyEmail = async (token) => {
    const hashedToken = hashToken(token);

    const user = await User.findOne({
        verificationToken: hashedToken
    }).select("+verificationToken");

    if (!user) {
        throw ApiError.unauthorized("User not found");
    }

    user.isVerified = true;
    user.verificationToken = undefined;

    await user.save();

    return user;
};
 

export {register, login, logout, refresh, forgotPassword, getMe, verifyEmail}