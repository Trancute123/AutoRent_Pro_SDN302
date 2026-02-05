import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { AppError } from "../utils/error.utils.js";
import { ERROR_CODES, USER_ROLES } from "../config/constants.js";

/**
 * Middleware to protect routes - requires authentication
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    // Get token from cookie or Authorization header
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.headers["x-user-id"]) {
      // Mock auth for Chapter 5 compatibility
      const userId = req.headers["x-user-id"];
      const user = await User.findById(userId);
      if (user) {
        req.user = user;
        return next();
      }
    }

    if (!token) {
      // For view routes, redirect to login
      if (req.accepts("html")) {
        return res.redirect(
          "/login?redirect=" + encodeURIComponent(req.originalUrl),
        );
      }
      throw new AppError(
        "Please log in to access this resource",
        401,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError(
        "User no longer exists",
        401,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    // Check if user is active
    if (!user.isActive) {
      throw new AppError(
        "Your account has been deactivated",
        401,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    // Grant access
    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      if (req.accepts("html")) {
        return res.redirect("/login");
      }
      return next(new AppError("Invalid token", 401, ERROR_CODES.UNAUTHORIZED));
    }
    if (error.name === "TokenExpiredError") {
      if (req.accepts("html")) {
        res.clearCookie("token");
        return res.redirect("/login");
      }
      return next(new AppError("Token expired", 401, ERROR_CODES.UNAUTHORIZED));
    }
    next(error);
  }
};

/**
 * Middleware to restrict access to specific roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new AppError("Please log in first", 401, ERROR_CODES.UNAUTHORIZED),
      );
    }

    if (!roles.includes(req.user.role)) {
      if (req.accepts("html")) {
        return res.status(403).render("error", {
          title: "Access Denied",
          message: "You do not have permission to access this resource",
        });
      }
      return next(
        new AppError(
          "You do not have permission to perform this action",
          403,
          ERROR_CODES.FORBIDDEN,
        ),
      );
    }

    next();
  };
};

/**
 * Middleware to attach user to res.locals for views (optional auth)
 */
export const attachUser = async (req, res, next) => {
  try {
    let token;

    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        req.user = user;
        res.locals.user = user;
      }
    }
  } catch (error) {
    // Silently fail - user will be undefined
  }

  // Always set user in locals (may be undefined)
  res.locals.user = req.user || null;
  next();
};

/**
 * Middleware to check if user is owner of resource or admin
 */
export const isOwnerOrAdmin = (resourceUserIdField = "owner") => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new AppError("Please log in first", 401, ERROR_CODES.UNAUTHORIZED),
      );
    }

    // Admin can access anything
    if (req.user.role === USER_ROLES.ADMIN) {
      return next();
    }

    // Check resource ownership
    const resourceUserId = req.resource?.[resourceUserIdField];
    if (
      resourceUserId &&
      resourceUserId.toString() === req.user._id.toString()
    ) {
      return next();
    }

    return next(
      new AppError(
        "You do not have permission to perform this action",
        403,
        ERROR_CODES.FORBIDDEN,
      ),
    );
  };
};
