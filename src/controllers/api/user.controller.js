import { userService } from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";

/**
 * User API Controller (Admin)
 */

// @desc    Get all users
// @route   GET /api/v1/users
// @access  Private (Admin)
export const getUsers = asyncHandler(async (req, res) => {
  const result = await userService.getUsers(req.query);

  res.status(200).json({
    success: true,
    count: result.users.length,
    pagination: result.pagination,
    data: result.users,
  });
});

// @desc    Get single user
// @route   GET /api/v1/users/:id
// @access  Private (Admin)
export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Update user
// @route   PUT /api/v1/users/:id
// @access  Private (Admin)
export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Toggle user active status
// @route   PATCH /api/v1/users/:id/toggle-status
// @access  Private (Admin)
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.toggleUserStatus(req.params.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Change user role
// @route   PATCH /api/v1/users/:id/role
// @access  Private (Admin)
export const changeUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const user = await userService.changeUserRole(req.params.id, role);

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Get user statistics
// @route   GET /api/v1/admin/users/stats
// @access  Private (Admin)
export const getUserStats = asyncHandler(async (req, res) => {
  const stats = await userService.getUserStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
});
