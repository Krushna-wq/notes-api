
import ApiResponse from "../../common/utils/api-response.js";
import * as authService from "./auth.service.js";

const refreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/auth"
};

const register = async (req, res) => {
    const { user } = await authService.register(req.body);

    return ApiResponse.created(
        res,
        "Registration successful. Please verify your email.",
        { user }
    );
};

const login = async (req, res) => {
    const { user, accessToken, refreshToken } =
        await authService.login(req.body);

    res.cookie("refreshToken", refreshToken, refreshCookieOptions);

    return ApiResponse.ok(res, "Login successful", {
        user,
        accessToken
    });
};

const refresh = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    const { accessToken } = await authService.refresh(refreshToken);

    return ApiResponse.ok(res, "Access token refreshed", {
        accessToken
    });
};


const logout = async (req, res) => {
    await authService.logout(req.user.id);

    res.clearCookie("refreshToken", {
        ...refreshCookieOptions,
        maxAge: undefined
    });

    return ApiResponse.ok(res, "Logout successful");
};

const getMe = async (req, res) => {
    const user = await authService.getMe(req.user.id);

    return ApiResponse.ok(res, "User profile fetched successfully", {
        user
    });
};

const emailVerification = async (req, res) => {
    const user = await authService.verifyEmail(req.params.token);

    return ApiResponse.ok(res, "Email verified successfully", {
        user
    });
};

const forgotPassword = async (req, res) => {
    await authService.forgotPassword(req.body);

    return ApiResponse.ok(
        res,
        "If an account exists with this email, password reset instructions will be sent."
    );
};

const resetPassword = async (req, res) => {
    await authService.resetPassword({
        token: req.params.token,
        password: req.body.password
    });

    return ApiResponse.ok(res, "Password reset successfully");
};

export {
    register,
    login,
    refresh,
    logout,
    getMe,
    emailVerification,
    forgotPassword,
    resetPassword
};
