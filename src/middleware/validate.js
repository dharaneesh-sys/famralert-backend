import mongoose from "mongoose";

/**
 * Validate that required fields are present and non-empty.
 * Usage: router.post("/", validateFields(["name", "email", "password"]), handler)
 */
export const validateFields = (requiredFields) => {
  return (req, res, next) => {
    const missing = [];

    for (const field of requiredFields) {
      const value = req.body[field];
      if (value === undefined || value === null || String(value).trim() === "") {
        missing.push(field);
      }
    }

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(", ")}`,
        fields: missing,
      });
    }

    next();
  };
};

/**
 * Validate email format.
 */
export const validEmail = (req, res, next) => {
  const { email } = req.body;
  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }
  }
  next();
};

/**
 * Validate password strength (min 6 chars).
 */
export const validPassword = (minLength = 6) => {
  return (req, res, next) => {
    const { password } = req.body;
    if (password && password.length < minLength) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${minLength} characters`,
      });
    }
    next();
  };
};

/**
 * Validate MongoDB ObjectId for params.
 */
export const validObjectId = (paramName = "id") => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (id && !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`,
      });
    }
    next();
  };
};

/**
 * Sanitize string inputs to prevent NoSQL injection.
 * Strips $ and . operators from string values.
 */
export const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj === "string") {
      // Remove $ prefix (NoSQL operator) and . prefix (dot notation)
      return obj.replace(/^\$/, "").replace(/^\./, "");
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }
    if (obj && typeof obj === "object") {
      const sanitized = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitize(value);
      }
      return sanitized;
    }
    return obj;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  next();
};

/**
 * Wrap controller to catch errors and pass to error handler.
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
