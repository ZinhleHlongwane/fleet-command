import express from "express";
import { register, login } from "../controllers/auth.controller";
import requireFields = require("../middleware/validate");
import { loginLimiter, registerLimiter } from "../middleware/rateLimiter";

const router = express.Router();

router.post("/register", registerLimiter, requireFields(["name", "email", "password"]), register);
router.post("/login", loginLimiter, requireFields(["email", "password"]), login);

export = router;