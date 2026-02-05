import {
  userService,
  carService,
  bookingService,
} from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";
import { USER_ROLES } from "../../config/constants.js";

/**
 * Admin View Controller
 */

// @desc    Show admin dashboard
// @route   GET /admin
export const showDashboard = asyncHandler(async (req, res) => {
  const [userStats, carStats, bookingStats] = await Promise.all([
    userService.getUserStats(),
    carService.getCarStats(),
    bookingService.getBookingStats(),
  ]);

  res.render("admin/dashboard", {
    title: "Bảng điều khiển - AutoRent Pro",
    userStats,
    carStats,
    bookingStats,
  });
});

// @desc    Show user management page
// @route   GET /admin/users
export const showUsersPage = asyncHandler(async (req, res) => {
  const result = await userService.getUsers(req.query);
  const stats = await userService.getUserStats();

  res.render("admin/users", {
    title: "Quản lý người dùng - AutoRent Pro",
    users: result.users,
    pagination: result.pagination,
    stats,
    query: req.query,
    USER_ROLES,
  });
});

// @desc    Handle toggle user status
// @route   POST /admin/users/:id/toggle-status
export const handleToggleUserStatus = asyncHandler(async (req, res) => {
  await userService.toggleUserStatus(req.params.id);
  res.redirect("/admin/users?success=status_updated");
});

// @desc    Handle change user role
// @route   POST /admin/users/:id/role
export const handleChangeUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  await userService.changeUserRole(req.params.id, role);
  res.redirect("/admin/users?success=role_updated");
});
