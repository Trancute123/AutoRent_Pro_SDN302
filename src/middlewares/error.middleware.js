import { AppError, formatErrorResponse } from "../utils/error.utils.js";

/**
 * Handle 404 errors
 */
export const notFound = (req, res, next) => {
  const error = new AppError(`Not Found - ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Global error handler
 */
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.stack = err.stack;

  // Log error for debugging
  if (process.env.NODE_ENV === "development") {
    console.error("Error:", err);
  }

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    error = new AppError("Invalid ID format", 400, "INVALID_ID");
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = new AppError(`${field} already exists`, 400, "DUPLICATE_FIELD");
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new AppError(messages.join(". "), 400, "VALIDATION_ERROR");
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    error = new AppError("Invalid token", 401, "INVALID_TOKEN");
  }

  if (err.name === "TokenExpiredError") {
    error = new AppError("Token expired", 401, "TOKEN_EXPIRED");
  }

  const statusCode = error.statusCode || 500;

  // Respond based on content type
  if (req.accepts("html") && !req.path.startsWith("/api/")) {
    return res.status(statusCode).render("error", {
      title: "Error",
      statusCode,
      message: error.message || "Something went wrong",
      stack: process.env.NODE_ENV === "development" ? error.stack : null,
    });
  }

  // JSON response for API
  res.status(statusCode).json(
    formatErrorResponse({
      message: error.message || "Internal Server Error",
      errorCode: error.errorCode || "INTERNAL_ERROR",
      stack: error.stack,
    }),
  );
};
