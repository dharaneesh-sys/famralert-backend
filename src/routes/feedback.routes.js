import express from "express";
import Feedback from "../models/Feedback.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { validateFields, validEmail, sanitizeInput, asyncHandler } from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

// Public: submit feedback/contact form
router.post(
  "/",
  validateFields(["firstName", "email", "message"]),
  validEmail,
  asyncHandler(async (req, res) => {
    const feedback = await Feedback.create(req.body);

    res.status(201).json({
      success: true,
      message: "Thank you for your feedback! Our team will review it shortly.",
      data: feedback,
    });
  })
);

// Admin: get all feedback submissions
router.get(
  "/",
  protectAdmin,
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    let query = {};
    if (status) query.status = status;

    const feedbacks = await Feedback.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: feedbacks.length,
      data: feedbacks,
    });
  })
);

// Admin: update feedback status
router.patch(
  "/:id",
  protectAdmin,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const validStatuses = ["New", "Read", "Replied"];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use: New, Read, or Replied",
      });
    }

    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found",
      });
    }

    res.json({ success: true, data: feedback });
  })
);

export default router;
