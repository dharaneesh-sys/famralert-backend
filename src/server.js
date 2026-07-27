import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import warehouseRoutes from "./routes/warehouse.routes.js";
import requestRoutes from "./routes/request.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import storageRequestRoutes from "./routes/storageRequest.routes.js";
import authRoutes from "./routes/auth.routes.js";
import passwordRoutes from "./routes/password.routes.js";
import wasteRoutes from "./routes/waste.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import feedbackRoutes from "./routes/feedback.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { notFoundHandler, globalErrorHandler } from "./middleware/errorHandler.js";

dotenv.config();
connectDB();

const app = express();

// Trust proxy if behind a reverse proxy (e.g., nginx, Render, Railway)
app.set("trust proxy", 1);

app.use(cors());
app.use(express.json({ limit: "10kb" })); // Limit body size

// ===== REQUEST LOGGING =====
app.use(requestLogger);

// ===== RATE LIMITING =====

// Auth routes: strict limit (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // 10 requests per window
  message: {
    success: false,
    message: "Too many attempts. Please try again in 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Storage requests: moderate limit
const submissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,                   // 20 submissions per hour
  message: {
    success: false,
    message: "Too many submissions. Please try again later.",
  },
});

// General API limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // 100 requests per window
  message: {
    success: false,
    message: "Too many requests. Please slow down.",
  },
});

// Apply rate limiting
app.use("/api/auth", authLimiter);
app.use("/api/requests", submissionLimiter);
app.use("/api", apiLimiter);

// ===== HEALTH CHECK =====
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FarmAlert API is running",
    version: "1.0.0",
  });
});

// ===== ROUTES =====
app.use("/api/warehouses", warehouseRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/storage-requests", storageRequestRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/auth", passwordRoutes);

// Waste monetization routes
app.use("/api/waste", wasteRoutes);

// User profile routes
app.use("/api/profile", profileRoutes);

// Feedback routes
app.use("/api/feedback", feedbackRoutes);

// Notification routes
app.use("/api/notifications", notificationRoutes);

// ===== 404 HANDLER =====
app.use(notFoundHandler);

// ===== GLOBAL ERROR HANDLER =====
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
