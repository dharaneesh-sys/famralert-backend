import Warehouse from "../models/Warehouse.js";
import mongoose from "mongoose";

// Escape special regex characters to prevent NoSQL injection
export const getWarehousesByCity = async (req, res) => {
  try {
    const { city } = req.query;

    let query = {};

    if (city) {
      // Use plain string matching instead of regex for security
      query = {
        city: { $regex: new RegExp(`^${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }
      };
    }

    const warehouses = await Warehouse.find(query);

    res.status(200).json({
      success: true,
      count: warehouses.length,
      data: warehouses,
    });
  } catch (error) {
    console.error("Warehouse search error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch warehouses",
    });
  }
};

// Create warehouse (admin)
export const createWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.create(req.body);

    res.status(201).json({
      success: true,
      data: warehouse,
    });
  } catch (error) {
    console.error("Create warehouse error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create warehouse",
    });
  }
};

// Update warehouse (admin)
export const updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid warehouse ID",
      });
    }

    const warehouse = await Warehouse.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    res.json({
      success: true,
      data: warehouse,
    });
  } catch (error) {
    console.error("Update warehouse error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update warehouse",
    });
  }
};

// Delete warehouse (admin)
export const deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid warehouse ID",
      });
    }

    const warehouse = await Warehouse.findByIdAndDelete(id);

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    res.json({
      success: true,
      message: "Warehouse deleted successfully",
    });
  } catch (error) {
    console.error("Delete warehouse error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete warehouse",
    });
  }
};
