
import User from "./auth.model.js";

import ApiError from "../../common/utils/api-error.js";

import { sendEmail } from "../../common/config/email.js";

import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
    generateResetToken,
    generateVerificationToken,
    hashToken
} from "../../common/utils/jwt.utils.js";


const getAppUrl = () => {
    return (process.env.APP_URL || "http://localhost:8080").replace(/\/$/, "");
};

const escapeHtml = (value = "") => {
    return value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
};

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

    const verificationLink =
        `${getAppUrl()}/api/auth/verify-email/${encodeURIComponent(rawToken)}`;

    try {
        await sendEmail({
            to: email,
            subject: "Verify your Notes API account",
            html: `
                <h2>Hello ${escapeHtml(name)},</h2>
                <p>Thank you for registering with Notes API.</p>
                <p>Please verify your email address by clicking the link below:</p>
                <a href="${verificationLink}">Verify Email</a>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not create this account, please ignore this email.</p>
            `
        });
    } catch (error) {
       
        await User.deleteOne({ _id: user._id });

        console.error("Verification email failed:", error);

        throw ApiError.serviceUnavailable(
            "Unable to send verification email. Please try registering again."
        );
    }

    return {
        user: sanitizeUser(user)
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

    if (user.refreshToken !== hashToken(token)) {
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
        { $unset: { refreshToken: 1 } },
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
        return;
    }

    const { rawToken, hashedToken } = generateResetToken();

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    const resetLink =
        `${getAppUrl()}/api/auth/reset-password/${encodeURIComponent(rawToken)}`;

    try {
        await sendEmail({
            to: email,
            subject: "Reset your Notes API password",
            html: `
                <h2>Hello ${escapeHtml(user.name)},</h2>
                <p>We received a request to reset your Notes API password.</p>
                <p>Click the link below to set a new password:</p>
                <a href="${resetLink}">Reset Password</a>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request a password reset, please ignore this email.</p>
            `
        });
    } catch (error) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        console.error("Password reset email failed:", error);

        throw ApiError.serviceUnavailable(
            "Unable to send password reset email. Please try again later."
        );
    }
};


const resetPassword = async ({ token, password }) => {
    if (!token) {
        throw ApiError.badRequest("Reset token is required");
    }

    const hashedToken = hashToken(token);

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() }
    }).select("+resetPasswordToken +resetPasswordExpires +refreshToken");

    if (!user) {
        throw ApiError.badRequest("Invalid or expired password reset token");
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;


    user.refreshToken = undefined;

    // Mongoose pre-save hook hashes the new password.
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
