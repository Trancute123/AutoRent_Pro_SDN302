import { authService } from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";

/**
 * Auth View Controller - Handles view rendering for auth pages
 */

// @desc    Show login page
// @route   GET /login
export const showLoginPage = (req, res) => {
  if (req.user) {
    return res.redirect("/");
  }

  res.render("auth/login", {
    title: "Đăng nhập - AutoRent Pro",
    redirect: req.query.redirect || "/",
  });
};

// @desc    Show register page
// @route   GET /register
export const showRegisterPage = (req, res) => {
  if (req.user) {
    return res.redirect("/");
  }

  res.render("auth/register", {
    title: "Đăng ký - AutoRent Pro",
  });
};

// @desc    Handle login form submission
// @route   POST /login
export const handleLogin = asyncHandler(async (req, res) => {
  const { email, password, redirect } = req.body;

  const result = await authService.login(email, password);

  // Set cookie
  res.cookie("token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: parseInt(process.env.COOKIE_MAX_AGE) || 7 * 24 * 60 * 60 * 1000,
  });

  // Redirect based on role or custom redirect
  const redirectUrl =
    redirect ||
    (result.user.role === "admin"
      ? "/admin"
      : result.user.role === "owner"
        ? "/owner/cars"
        : "/");

  res.redirect(redirectUrl);
});

// @desc    Handle register form submission
// @route   POST /register
export const handleRegister = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  const result = await authService.register({
    name,
    email,
    password,
    phone,
    role: role || "customer",
  });

  // Set cookie
  res.cookie("token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: parseInt(process.env.COOKIE_MAX_AGE) || 7 * 24 * 60 * 60 * 1000,
  });

  res.redirect("/");
});

// @desc    Handle logout
// @route   GET /logout
export const handleLogout = (req, res) => {
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.redirect("/");
};

// @desc    Show profile page
// @route   GET /profile
export const showProfilePage = asyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.user._id);

  res.render("user/profile", {
    title: "Hồ sơ của tôi - AutoRent Pro",
    profile: user,
  });
});

// @desc    Handle profile update
// @route   POST /profile
export const handleProfileUpdate = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;

  await authService.updateProfile(req.user._id, { name, phone, address });

  res.redirect("/profile?success=1");
});

// @desc    Show change password page
// @route   GET /profile/password
export const showChangePasswordPage = (req, res) => {
  res.render("user/change-password", {
    title: "Đổi mật khẩu - AutoRent Pro",
  });
};

// @desc    Handle password change
// @route   POST /profile/password
export const handleChangePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  await authService.changePassword(req.user._id, currentPassword, newPassword);

  res.redirect("/profile?password_changed=1");
});
