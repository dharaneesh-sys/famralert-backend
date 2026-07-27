import express from "express";
import Notification from "../models/Notification.js";
import { protectUser, protectAdmin } from "../middleware/authMiddleware.js";
import { sanitizeInput, asyncHandler } from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

// Helper: create a notification (used by other services)
export const createNotification = async ({
  userId = null,
  type = "info",
  title,
  message,
  link = "",
  forAdmin = false,
}) => {
  return await Notification.create({ userId, type, title, message, link, forAdmin });
};

// GET /api/notifications — get user's notifications
router.get(
  "/",
  protectUser,
  asyncHandler(async (req, res) => {
    const { limit = 20 } = req.query;

    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10));

    const unreadCount = await Notification.countDocuments({
      userId: req.user.id,
      read: false,
    });

    res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications,
    });
  })
);

// GET /api/notifications/admin — get admin notifications
router.get(
  "/admin",
  protectAdmin,
  asyncHandler(async (req, res) => {
    const { limit = 50 } = req.query;

    const notifications = await Notification.find({ forAdmin: true })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10));

    const unreadCount = await Notification.countDocuments({
      forAdmin: true,
      read: false,
    });

    res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications,
    });
  })
);

// PATCH /api/notifications/:id/read — mark notification as read
router.patch(
  "/:id/read",
  protectUser,
  asyncHandler(async (req, res) => {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, data: notification });
  })
);

// PATCH /api/notifications/read-all — mark all as read
router.patch(
  "/read-all",
  protectUser,
  asyncHandler(async (req, res) => {
    await Notification.updateMany(
      { userId: req.user.id, read: false },
      { read: true }
    );

    res.json({ success: true, message: "All notifications marked as read" });
  })
);

export default router;
