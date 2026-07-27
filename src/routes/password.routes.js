import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { signToken, verifyToken } from "../config/jwt.js";
import {
  validateFields,
  validEmail,
  validPassword,
  sanitizeInput,
  asyncHandler,
} from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

/**
 * POST /api/auth/forgot-password
 * Generates a password reset token and sends instructions.
 * In production, this would send an email. For now, returns the token
 * in the response (development-mode).
 */
router.post(
  "/forgot-password",
  validateFields(["email"]),
  validEmail,
  asyncHandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Don't reveal if email exists — security best practice
      return res.json({
        success: true,
        message:
          "If an account with that email exists, a reset link has been sent.",
      });
    }

    // Generate a short-lived reset token
    const resetToken = signToken({ id: user._id, purpose: "password-reset" }, "reset");

    // In production: send email with reset link
    // For development: return token directly
    console.log(`[DEV] Password reset token for ${email}: ${resetToken}`);

    res.json({
      success: true,
      message:
        "If an account with that email exists, a reset link has been sent.",
      ...(process.env.NODE_ENV !== "production" ? { resetToken } : {}),
    });
  })
);

/**
 * POST /api/auth/reset-password
 * Resets the password using a valid reset token.
 */
router.post(
  "/reset-password",
  validateFields(["token", "password"]),
  validPassword(6),
  asyncHandler(async (req, res) => {
    const { token, password } = req.body;

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired reset token",
      });
    }

    // Verify this is a reset token
    if (decoded.purpose !== "password-reset") {
      return res.status(400).json({
        success: false,
        message: "Invalid token type",
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    await User.findByIdAndUpdate(decoded.id, { password: hashed });

    res.json({
      success: true,
      message: "Password reset successful. You can now log in with your new password.",
    });
  })
);

export default router;
