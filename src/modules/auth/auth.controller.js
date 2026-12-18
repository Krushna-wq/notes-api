import ApiResponse from "../../common/utils/api-response.js"
import * as authService from "../auth/auth.service.js"

const register = async(req, res) => {
    await authService.register(req.body)
    ApiResponse.created(res, "Registration Success", user);
}

const login = async(req, res) => {
  const {user, accessToken, refreshToken} = await authService.register(req.body);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,

  });

  ApiResponse.ok(res, "Login Succussful", {user, accessToken})

}

const logout = async(req, res) => {
    await authService.logout(req.user.id);
    res.clearCookie("refreshToken");
    ApiResponse.ok(res, "logout success");

}

const getMe = async(req, res) => {
    await authService.getMe(req.user.id);

    ApiResponse.ok(res, "User Profile", user);
};

const emailVerification = async(req, res) => {
   const user = await authService.verifyEmail(req.params.token);
    ApiResponse.ok(res, "User is verified", user)
}

