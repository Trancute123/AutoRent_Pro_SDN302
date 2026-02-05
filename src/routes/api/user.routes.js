import { Router } from "express";
import * as userController from "../../controllers/api/user.controller.js";
import * as bookingController from "../../controllers/api/booking.controller.js";
import { protect, authorize } from "../../middlewares/index.js";

const router = Router();

// All user routes require admin authentication
router.use(protect);
router.use(authorize("admin"));

// User management
router.get("/", userController.getUsers);
router.get("/stats", userController.getUserStats);
router.get("/:id", userController.getUser);
router.put("/:id", userController.updateUser);
router.patch("/:id/toggle-status", userController.toggleUserStatus);
router.patch("/:id/role", userController.changeUserRole);

// User's bookings
router.get("/:id/bookings", bookingController.getUserBookings);

export default router;
