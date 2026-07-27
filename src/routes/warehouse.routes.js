import express from "express";
import { getWarehousesByCity, createWarehouse, updateWarehouse, deleteWarehouse } from "../controllers/warehouse.controller.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { validateFields, sanitizeInput, validObjectId } from "../middleware/validate.js";

const router = express.Router();

router.use(sanitizeInput);

// Public: list warehouses by city
router.get("/", getWarehousesByCity);

// Admin: create warehouse
router.post(
  "/",
  protectAdmin,
  validateFields(["name", "city", "area"]),
  createWarehouse
);

// Admin: update warehouse
router.put(
  "/:id",
  protectAdmin,
  validObjectId("id"),
  updateWarehouse
);

// Admin: delete warehouse
router.delete(
  "/:id",
  protectAdmin,
  validObjectId("id"),
  deleteWarehouse
);

export default router;
