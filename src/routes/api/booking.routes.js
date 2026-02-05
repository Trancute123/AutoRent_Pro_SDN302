import { Router } from "express";
import * as bookingController from "../../controllers/api/booking.controller.js";
import { protect, authorize } from "../../middlewares/index.js";

const router = Router();

// All booking routes require authentication
router.use(protect);

// Customer routes
router.get("/", bookingController.getBookings);
router.get("/:id", bookingController.getBooking);
router.post("/", bookingController.createBooking);
router.patch("/:id/cancel", bookingController.cancelBooking);

// Owner routes
router.get(
  "/owner/bookings",
  authorize("owner", "admin"),
  bookingController.getOwnerBookings,
);
router.patch(
  "/:id/confirm",
  authorize("owner", "admin"),
  bookingController.confirmBooking,
);
router.patch(
  "/:id/activate",
  authorize("owner", "admin"),
  bookingController.activateBooking,
);
router.patch(
  "/:id/complete",
  authorize("owner", "admin"),
  bookingController.completeBooking,
);

// Admin routes
router.get(
  "/admin/summary",
  authorize("admin"),
  bookingController.getBookingStats,
);

export default router;
