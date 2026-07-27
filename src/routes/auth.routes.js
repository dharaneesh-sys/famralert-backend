import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { signToken } from "../config/jwt.js";
import {
  validateFields,
  validEmail,
  validPassword,
  sanitizeInput,
  asyncHandler,
} from "../middleware/validate.js";

const router = express.Router();

// Apply sanitization to all auth routes
router.use(sanitizeInput);

// REGISTER
router.post(
  "/register",
  validateFields(["name", "email", "password"]),
  validEmail,
  validPassword(6),
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashed,
    });

    const token = signToken({ id: user._id }, "user");

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  })
);

// LOGIN
router.post(
  "/login",
  validateFields(["email", "password"]),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = signToken({ id: user._id }, "user");

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  })
);

export default router;
