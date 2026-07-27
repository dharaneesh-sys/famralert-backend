/**
 * Request Logging Middleware
 * Logs method, URL, status code, and response time.
 */

export const requestLogger = (req, res, next) => {
  const start = Date.now();
  const { method, originalUrl } = req;

  const originalEnd = res.end;
  res.end = function (...args) {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const level = status >= 500 ? "error" : status >= 400 ? "warn" : "info";

    console[level](
      `[${new Date().toISOString()}] ${method} ${originalUrl} → ${status} (${duration}ms)`
    );

    try {
      originalEnd.apply(this, args);
    } catch (err) {
      console.error("Logger error during res.end:", err);
    }
  };

  next();
};
