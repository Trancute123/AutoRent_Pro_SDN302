import { bookingService } from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";

/**
 * Booking API Controller
 */

// @desc    Get all bookings
// @route   GET /api/v1/bookings
// @access  Private
export const getBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(
    req.query,
    req.user._id.toString(),
    req.user.role,
  );

  res.status(200).json({
    success: true,
    count: result.bookings.length,
    pagination: result.pagination,
    data: result.bookings,
  });
});

// @desc    Get single booking
// @route   GET /api/v1/bookings/:id
// @access  Private
export const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.status(200).json({
    success: true,
    data: booking,
  });
});

// @desc    Create new booking
// @route   POST /api/v1/bookings
// @access  Private (Customer)
export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.body, req.user._id);

  res.status(201).json({
    success: true,
    data: booking,
  });
});

// @desc    Confirm booking
// @route   PATCH /api/v1/bookings/:id/confirm
// @access  Private (Owner/Admin)
export const confirmBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.confirmBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.status(200).json({
    success: true,
    data: booking,
  });
});

// @desc    Activate booking (start rental)
// @route   PATCH /api/v1/bookings/:id/activate
// @access  Private (Owner/Admin)
export const activateBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.activateBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.status(200).json({
    success: true,
    data: booking,
  });
});

// @desc    Complete booking (return car)
// @route   PATCH /api/v1/bookings/:id/complete
// @access  Private (Owner/Admin)
export const completeBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.completeBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.status(200).json({
    success: true,
    data: booking,
  });
});

// @desc    Cancel booking
// @route   PATCH /api/v1/bookings/:id/cancel
// @access  Private
export const cancelBooking = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const booking = await bookingService.cancelBooking(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
    reason,
  );

  res.status(200).json({
    success: true,
    data: booking,
  });
});

// @desc    Get user's booking history
// @route   GET /api/v1/users/:id/bookings
// @access  Private
export const getUserBookings = asyncHandler(async (req, res) => {
  // Customers can only view their own bookings
  let userId = req.params.id;
  if (req.user.role === "customer" && userId !== req.user._id.toString()) {
    userId = req.user._id.toString();
  }

  const bookings = await bookingService.getUserBookingHistory(userId);

  res.status(200).json({
    success: true,
    count: bookings.length,
    data: bookings,
  });
});

// @desc    Get owner's bookings (bookings for owner's cars)
// @route   GET /api/v1/owner/bookings
// @access  Private (Owner)
export const getOwnerBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getOwnerBookings(req.user._id, req.query);

  res.status(200).json({
    success: true,
    count: result.bookings.length,
    pagination: result.pagination,
    data: result.bookings,
  });
});

// @desc    Get booking statistics
// @route   GET /api/v1/admin/bookings/summary
// @access  Private (Admin)
export const getBookingStats = asyncHandler(async (req, res) => {
  const stats = await bookingService.getBookingStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
});
