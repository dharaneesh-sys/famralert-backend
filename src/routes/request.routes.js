import express from "express";
import {
  createStorageRequest,
  getAllRequests,
  updateRequestStatus,
} from "../controllers/request.controller.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { validateFields, sanitizeInput, validObjectId } from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

// User: submit storage request
router.post(
  "/",
  validateFields(["userName", "phone", "city", "warehouseId"]),
  createStorageRequest
);

// Admin: get all requests
router.get("/", protectAdmin, getAllRequests);

// Admin: update request status
router.put(
  "/:id/status",
  protectAdmin,
  validObjectId("id"),
  updateRequestStatus
);

export default router;
