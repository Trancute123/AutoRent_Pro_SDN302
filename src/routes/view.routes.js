import { Router } from "express";
import * as homeController from "../controllers/view/home.view.controller.js";
import * as authController from "../controllers/view/auth.view.controller.js";
import * as carController from "../controllers/view/car.view.controller.js";
import * as bookingController from "../controllers/view/booking.view.controller.js";
import * as adminController from "../controllers/view/admin.view.controller.js";
import { protect, authorize, attachUser } from "../middlewares/index.js";

const router = Router();

// Attach user to all view routes
router.use(attachUser);

// ============================================
// PUBLIC ROUTES
// ============================================

// Home
router.get("/", homeController.showHomePage);
router.get("/about", homeController.showAboutPage);
router.get("/contact", homeController.showContactPage);

// Auth
router.get("/login", authController.showLoginPage);
router.post("/login", authController.handleLogin);
router.get("/register", authController.showRegisterPage);
router.post("/register", authController.handleRegister);
router.get("/logout", authController.handleLogout);

// Cars (public listing)
router.get("/cars", carController.showCarListPage);
router.get("/cars/:id", carController.showCarDetailPage);

// Calculate rental (AJAX)
router.get("/api/calculate-rental", bookingController.calculateRental);

// ============================================
// CUSTOMER ROUTES (requires login)
// ============================================

router.use("/profile", protect);
router.get("/profile", authController.showProfilePage);
router.post("/profile", authController.handleProfileUpdate);
router.get("/profile/password", authController.showChangePasswordPage);
router.post("/profile/password", authController.handleChangePassword);

// Booking
router.get("/cars/:id/book", protect, bookingController.showBookingForm);
router.post("/cars/:id/book", protect, bookingController.handleCreateBooking);
router.get("/my-bookings", protect, bookingController.showMyBookingsPage);
router.get("/bookings/:id", protect, bookingController.showBookingDetailPage);
router.post(
  "/bookings/:id/cancel",
  protect,
  bookingController.handleCancelBooking,
);

// ============================================
// OWNER ROUTES
// ============================================

router.use("/owner", protect, authorize("owner", "admin"));

// Owner - Cars
router.get("/owner/cars", carController.showOwnerCarsPage);
router.get("/owner/cars/new", carController.showCreateCarPage);
router.post("/owner/cars", carController.handleCreateCar);
router.get("/owner/cars/:id/edit", carController.showEditCarPage);
router.post("/owner/cars/:id", carController.handleUpdateCar);
router.post("/owner/cars/:id/delete", carController.handleDeleteCar);

// Owner - Bookings
router.get("/owner/bookings", bookingController.showOwnerBookingsPage);
router.post(
  "/owner/bookings/:id/confirm",
  bookingController.handleConfirmBooking,
);
router.post(
  "/owner/bookings/:id/activate",
  bookingController.handleActivateBooking,
);
router.post(
  "/owner/bookings/:id/complete",
  bookingController.handleCompleteBooking,
);

// ============================================
// ADMIN ROUTES
// ============================================

router.use("/admin", protect, authorize("admin"));

// Admin Dashboard
router.get("/admin", adminController.showDashboard);

// Admin - Users
router.get("/admin/users", adminController.showUsersPage);
router.post(
  "/admin/users/:id/toggle-status",
  adminController.handleToggleUserStatus,
);
router.post("/admin/users/:id/role", adminController.handleChangeUserRole);

// Admin - Cars
router.get("/admin/cars", carController.showAdminCarsPage);
router.post("/admin/cars/:id/status", carController.handleUpdateCarStatus);

// Admin - Bookings
router.get("/admin/bookings", bookingController.showAdminBookingsPage);

export default router;
