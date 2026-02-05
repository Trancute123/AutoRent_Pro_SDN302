import { User } from "../models/index.js";
import { AppError } from "../utils/error.utils.js";
import { ERROR_CODES } from "../config/constants.js";

/**
 * User Service - Handles user management logic (Admin)
 */
class UserService {
  /**
   * Get all users with filters
   */
  async getUsers(queryParams = {}) {
    const {
      search,
      role,
      isActive,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
    } = queryParams;

    // Build filter
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Execute query
    const [users, total] = await Promise.all([
      User.find(filter).sort(sort).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    return {
      users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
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
   * Update user (Admin)
   */
  async updateUser(userId, updateData) {
    // Don't allow password update through this method
    delete updateData.password;

    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      throw new AppError("User not found", 404, ERROR_CODES.NOT_FOUND);
    }

    return user;
  }

  /**
   * Toggle user active status (Admin)
   */
  async toggleUserStatus(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404, ERROR_CODES.NOT_FOUND);
    }

    user.isActive = !user.isActive;
    await user.save();

    return user;
  }

  /**
   * Change user role (Admin)
   */
  async changeUserRole(userId, newRole) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404, ERROR_CODES.NOT_FOUND);
    }

    user.role = newRole;
    await user.save();

    return user;
  }

  /**
   * Get user statistics (Admin)
   */
  async getUserStats() {
    const [roleStats, activeStats] = await Promise.all([
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: "$isActive", count: { $sum: 1 } } }]),
    ]);

    const totalUsers = await User.countDocuments();

    return {
      total: totalUsers,
      byRole: roleStats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      active: activeStats.find((s) => s._id === true)?.count || 0,
      inactive: activeStats.find((s) => s._id === false)?.count || 0,
    };
  }
}

export default new UserService();
