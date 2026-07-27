import express from "express";
import WasteRequest from "../models/WasteRequest.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { validateFields, sanitizeInput, validObjectId, asyncHandler } from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

// Public: submit waste request
router.post(
  "/",
  validateFields(["fullName", "phone", "email", "role", "produceType", "quantity", "condition", "availability"]),
  asyncHandler(async (req, res) => {
    const request = await WasteRequest.create(req.body);

    res.status(201).json({
      success: true,
      message: "Waste monetization request submitted successfully. Our team will contact you soon.",
      data: request,
    });
  })
);

// Admin: get all waste requests
router.get(
  "/",
  protectAdmin,
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    let query = {};
    if (status) query.status = status;

    const requests = await WasteRequest.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  })
);

// Admin: get single waste request
router.get(
  "/:id",
  protectAdmin,
  validObjectId("id"),
  asyncHandler(async (req, res) => {
    const request = await WasteRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: "Waste request not found" });
    }

    res.json({ success: true, data: request });
  })
);

// Admin: update waste request status
router.patch(
  "/:id",
  protectAdmin,
  validObjectId("id"),
  asyncHandler(async (req, res) => {
    const { status, notes } = req.body;
    const validStatuses = ["Pending", "Reviewed", "Matched", "Completed", "Closed"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const update = {};
    if (status) update.status = status;
    if (notes !== undefined) update.notes = notes;

    const request = await WasteRequest.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!request) {
      return res.status(404).json({ success: false, message: "Waste request not found" });
    }

    res.json({ success: true, data: request });
  })
);

// Admin: delete waste request
router.delete(
  "/:id",
  protectAdmin,
  validObjectId("id"),
  asyncHandler(async (req, res) => {
    const request = await WasteRequest.findByIdAndDelete(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: "Waste request not found" });
    }

    res.json({ success: true, message: "Waste request deleted" });
  })
);

export default router;
