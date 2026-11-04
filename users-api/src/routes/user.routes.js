import express from "express";
import validate from "../middlewares/validate.middleware.js";
import CreateUserDto from "../dtos/CreateUserDto.js";
import { createUser } from "../controllers/user.controller.js";

const router = express.Router();

router.post("/", validate(CreateUserDto), createUser);

export default router;