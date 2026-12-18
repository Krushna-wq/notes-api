
import { Router } from "express";

import * as controller from "./auth.controller.js";

import validate from "../../common/middleware/validate.middleware.js";

import RegisterDto from "./dto/register.dto.js";
import LoginDto from "./dto/login.dto.js";

import { authenticate } from "./auth.middleware.js";

const router = Router();


router.post(
    "/register",
    validate(RegisterDto),
    controller.register
);

router.post(
    "/login",
    validate(LoginDto),
    controller.login
);

router.get(
    "/verify-email/:token",
    controller.emailVerification
);

router.post(
    "/forgot-password",
    controller.forgotPassword
);

router.post(
    "/reset-password/:token",
    controller.resetPassword
);

router.post(
    "/refresh",
    controller.refresh
);


router.post(
    "/logout",
    authenticate,
    controller.logout
);

router.get(
    "/me",
    authenticate,
    controller.getMe
);

export default router;
