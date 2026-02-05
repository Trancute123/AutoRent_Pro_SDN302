import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { AppError } from "../utils/error.utils.js";
import { ERROR_CODES } from "../config/constants.js";

/**
 * Auth Service - Handles authentication logic
 */
class AuthService {
  /**
   * Generate JWT token
   */
  generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
  }

  /**
   * Verify JWT token
   */
  verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
  }

  /**
   * Register new user
   */
  async register(userData) {
    // Check if email exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new AppError(
        "Email already registered",
        400,
        ERROR_CODES.DUPLICATE_EMAIL,
      );
    }

    // Create user
    const user = await User.create(userData);

    // Generate token
    const token = this.generateToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Login user
   */
  async login(email, password) {
    // Check if user exists
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      throw new AppError(
        "Invalid email or password",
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

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError(
        "Invalid email or password",
        401,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    // Generate token
    const token = this.generateToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404, ERROR_CODES.NOT_FOUND);
    }
    return user;
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updateData) {
    // Remove sensitive fields
    const { password, role, isActive, ...safeData } = updateData;

    const user = await User.findByIdAndUpdate(userId, safeData, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      throw new AppError("User not found", 404, ERROR_CODES.NOT_FOUND);
    }

    return user;
  }

  /**
   * Change password
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select("+password");
    if (!user) {
      throw new AppError("User not found", 404, ERROR_CODES.NOT_FOUND);
    }

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError(
        "Current password is incorrect",
        400,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    // Update password
    user.password = newPassword;
    await user.save();

    return { message: "Password changed successfully" };
  }
}

export default new AuthService();
