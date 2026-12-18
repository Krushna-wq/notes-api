
import User from "./auth.model.js";

import ApiError from "../../common/utils/api-error.js";

import {
    generateAccessToken,
    verifyAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
    generateResetToken,
    generateVerificationToken,
    hashToken
} from "../../common/utils/jwt.utils.js";


const sanitizeUser = (user) => {
    const userObject = user.toObject();

    delete userObject.password;
    delete userObject.refreshToken;
    delete userObject.verificationToken;
    delete userObject.verificationTokenExpires;
    delete userObject.resetPasswordToken;
    delete userObject.resetPasswordExpires;

    return userObject;
};


const register = async ({ name, email, password }) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw ApiError.conflict("An account with this email already exists");
    }

    const { rawToken, hashedToken } = generateVerificationToken();

    const user = await User.create({
        name,
        email,
        password,
        verificationToken: hashedToken,
        verificationTokenExpires: new Date(Date.now() + 15 * 60 * 1000)
    });

    return {
        user: sanitizeUser(user),
        verificationToken: rawToken
    };
};


const login = async ({ email, password }) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw ApiError.unauthorized("Invalid email or password");
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
        throw ApiError.unauthorized("Invalid email or password");
    }

    if (!user.isVerified) {
        throw ApiError.forbidden("Please verify your email before logging in");
    }

    const accessToken = generateAccessToken({
        id: user._id.toString(),
        role: user.role
    });

    const refreshToken = generateRefreshToken({
        id: user._id.toString()
    });

    user.refreshToken = hashToken(refreshToken);

    await user.save();

    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken
    };
};


const refresh = async (token) => {
    if (!token) {
        throw ApiError.unauthorized("Refresh token is missing");
    }

    let decoded;

    try {
        decoded = verifyRefreshToken(token);
    } catch {
        throw ApiError.unauthorized("Invalid or expired refresh token");
    }

    const user = await User.findById(decoded.id).select("+refreshToken");

    if (!user || !user.refreshToken) {
        throw ApiError.unauthorized("Invalid refresh token");
    }

    const hashedToken = hashToken(token);

    if (user.refreshToken !== hashedToken) {
        throw ApiError.unauthorized("Refresh token does not match");
    }

    const accessToken = generateAccessToken({
        id: user._id.toString(),
        role: user.role
    });

    return { accessToken };
};


const logout = async (userId) => {
    const user = await User.findByIdAndUpdate(
        userId,
        {
            $unset: { refreshToken: 1 }
        },
        { new: true }
    );

    if (!user) {
        throw ApiError.notFound("User not found");
    }

    return true;
};


const forgotPassword = async ({ email }) => {
    const user = await User.findOne({ email });

    if (!user) {
        return null;
    }

    const { rawToken, hashedToken } = generateResetToken();

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    return { rawToken };
};

const resetPassword = async ({ token, password }) => {
    if (!token) {
        throw ApiError.badRequest("Reset token is required");
    }

    const hashedToken = hashToken(token);

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() }
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
        throw ApiError.badRequest("Invalid or expired password reset token");
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    // Mongoose pre-save hook hashes the new password'

    await user.save();  

    return true;
};

const getMe = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        throw ApiError.notFound("User not found");
    }

    return sanitizeUser(user);
};

const verifyEmail = async (token) => {
    if (!token) {
        throw ApiError.badRequest("Verification token is required");
    }

    const hashedToken = hashToken(token);

    const user = await User.findOne({
        verificationToken: hashedToken,
        verificationTokenExpires: { $gt: new Date() }
    }).select("+verificationToken +verificationTokenExpires");

    if (!user) {
        throw ApiError.badRequest("Invalid or expired verification token");
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;

    await user.save();

    return sanitizeUser(user);
};

export {
    register,
    login,
    refresh,
    logout,
    forgotPassword,
    resetPassword,
    getMe,
    verifyEmail
};
