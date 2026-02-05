import { bookingService, carService } from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";
import { calculateRentalCost } from "../../utils/rental.utils.js";
import { BOOKING_STATUS } from "../../config/constants.js";

/**
 * Booking View Controller - Handles view rendering for booking pages
 */

// @desc    Show booking form
// @route   GET /cars/:id/book
export const showBookingForm = asyncHandler(async (req, res) => {
  // Only customers can book cars
  if (req.user.role === "owner" || req.user.role === "admin") {
    return res.status(403).render("error", {
      title: "Không có quyền",
      message:
        "Chỉ khách hàng mới có thể đặt xe. Owner và Admin không thể đặt xe.",
    });
  }

  const car = await carService.getCarById(req.params.id);

  if (!car.isAvailable) {
    return res.status(400).render("error", {
      title: "Xe không khả dụng",
      message: "Xe này hiện không sẵn sàng cho việc đặt thuê",
    });
  }

  res.render("bookings/form", {
    title: `Đặt xe ${car.fullName} - AutoRent Pro`,
    car,
  });
});

// @desc    Handle booking creation
// @route   POST /cars/:id/book
export const handleCreateBooking = asyncHandler(async (req, res) => {
  // Only customers can book cars
  if (req.user.role === "owner" || req.user.role === "admin") {
    return res.status(403).render("error", {
      title: "Không có quyền",
      message: "Chỉ khách hàng mới có thể đặt xe.",
    });
  }

  const { startDate, endDate, pickupLocation, returnLocation, notes } =
    req.body;

  const booking = await bookingService.createBooking(
    {
      carId: req.params.id,
      startDate,
      endDate,
      pickupLocation,
      returnLocation,
      notes,
    },
    req.user._id,
  );

  res.redirect(`/bookings/${booking._id}?success=created`);
});

// @desc    Show user's bookings
// @route   GET /my-bookings
export const showMyBookingsPage = asyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(
    req.query,
    req.user._id.toString(),
    req.user.role,
  );

  res.render("bookings/list", {
    title: "Đơn đặt xe của tôi - AutoRent Pro",
    bookings: result.bookings,
    pagination: result.pagination,
    query: req.query,
    BOOKING_STATUS,
  });
});

// @desc    Show booking detail
// @route   GET /bookings/:id
export const showBookingDetailPage = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.render("bookings/detail", {
    title: `Chi tiết đơn đặt xe #${booking._id.toString().slice(-6).toUpperCase()} - AutoRent Pro`,
    booking,
    BOOKING_STATUS,
  });
});

// @desc    Handle booking cancellation
// @route   POST /bookings/:id/cancel
export const handleCancelBooking = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  await bookingService.cancelBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
    reason,
  );

  res.redirect(`/bookings/${req.params.id}?success=cancelled`);
});

// @desc    Show owner's bookings
// @route   GET /owner/bookings
export const showOwnerBookingsPage = asyncHandler(async (req, res) => {
  const result = await bookingService.getOwnerBookings(req.user._id, req.query);

  res.render("owner/bookings", {
    title: "Quản lý đơn đặt xe - AutoRent Pro",
    bookings: result.bookings,
    pagination: result.pagination,
    query: req.query,
    BOOKING_STATUS,
  });
});

// @desc    Handle booking confirmation (Owner)
// @route   POST /owner/bookings/:id/confirm
export const handleConfirmBooking = asyncHandler(async (req, res) => {
  await bookingService.confirmBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.redirect(`/owner/bookings?success=confirmed`);
});

// @desc    Handle booking activation (Owner)
// @route   POST /owner/bookings/:id/activate
export const handleActivateBooking = asyncHandler(async (req, res) => {
  await bookingService.activateBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.redirect(`/owner/bookings?success=activated`);
});

// @desc    Handle booking completion (Owner)
// @route   POST /owner/bookings/:id/complete
export const handleCompleteBooking = asyncHandler(async (req, res) => {
  await bookingService.completeBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.redirect(`/owner/bookings?success=completed`);
});

// @desc    Show admin bookings page
// @route   GET /admin/bookings
export const showAdminBookingsPage = asyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(req.query, null, "admin");
  const stats = await bookingService.getBookingStats();

  res.render("admin/bookings", {
    title: "Quản lý đặt xe - AutoRent Pro",
    bookings: result.bookings,
    pagination: result.pagination,
    stats,
    query: req.query,
    BOOKING_STATUS,
  });
});

// @desc    Calculate rental cost (AJAX)
// @route   GET /api/calculate-rental
export const calculateRental = asyncHandler(async (req, res) => {
  const { carId, startDate, endDate } = req.query;

  const car = await carService.getCarById(carId);
  const cost = calculateRentalCost(startDate, endDate, car.pricePerDay);

  res.json({
    success: true,
    data: cost,
  });
});
