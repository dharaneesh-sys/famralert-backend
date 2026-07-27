import express from "express";
import { loginAdmin } from "../controllers/admin.controller.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { validateFields, sanitizeInput } from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

router.post("/login", validateFields(["email", "password"]), loginAdmin);

// Protected admin dashboard route
router.get("/dashboard", protectAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Admin authenticated",
    adminId: req.admin.id,
  });
});

export default router;
