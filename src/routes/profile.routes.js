import express from "express";
import User from "../models/User.js";
import { signToken } from "../config/jwt.js";
import { protectUser } from "../middleware/authMiddleware.js";
import { validateFields, sanitizeInput, asyncHandler } from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

// GET /api/profile — fetch current user profile
router.get(
  "/",
  protectUser,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  })
);

// PATCH /api/profile — update user profile
router.patch(
  "/",
  protectUser,
  asyncHandler(async (req, res) => {
    const { name, email } = req.body;

    // Only allow updating name and email
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (email !== undefined) updates.email = email.toLowerCase().trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    // Check email uniqueness if changing
    if (updates.email) {
      const existing = await User.findOne({ email: updates.email, _id: { $ne: req.user.id } });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "This email is already in use",
        });
      }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate fresh token with updated user info
    const token = signToken({ id: user._id }, "user");

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      token,
    });
  })
);

export default router;
