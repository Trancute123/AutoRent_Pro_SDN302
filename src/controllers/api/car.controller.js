import { carService } from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";

/**
 * Car API Controller
 */

// @desc    Get all cars
// @route   GET /api/v1/cars
// @access  Public
export const getCars = asyncHandler(async (req, res) => {
  const result = await carService.getCars(req.query);

  res.status(200).json({
    success: true,
    count: result.cars.length,
    pagination: result.pagination,
    data: result.cars,
  });
});

// @desc    Get available cars for booking
// @route   GET /api/v1/cars/available
// @access  Public
export const getAvailableCars = asyncHandler(async (req, res) => {
  const result = await carService.getAvailableCars(req.query);

  res.status(200).json({
    success: true,
    count: result.cars.length,
    pagination: result.pagination,
    data: result.cars,
  });
});

// @desc    Get single car
// @route   GET /api/v1/cars/:id
// @access  Public
export const getCar = asyncHandler(async (req, res) => {
  const car = await carService.getCarById(req.params.id);

  res.status(200).json({
    success: true,
    data: car,
  });
});

// @desc    Create new car
// @route   POST /api/v1/cars
// @access  Private (Owner/Admin)
export const createCar = asyncHandler(async (req, res) => {
  const car = await carService.createCar(req.body, req.user._id);

  res.status(201).json({
    success: true,
    data: car,
  });
});

// @desc    Update car
// @route   PUT /api/v1/cars/:id
// @access  Private (Owner/Admin)
export const updateCar = asyncHandler(async (req, res) => {
  const car = await carService.updateCar(
    req.params.id,
    req.body,
    req.user._id.toString(),
    req.user.role,
  );

  res.status(200).json({
    success: true,
    data: car,
  });
});

// @desc    Delete car
// @route   DELETE /api/v1/cars/:id
// @access  Private (Owner/Admin)
export const deleteCar = asyncHandler(async (req, res) => {
  await carService.deleteCar(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.status(200).json({
    success: true,
    message: "Car deleted successfully",
  });
});

// @desc    Update car status
// @route   PATCH /api/v1/cars/:id/status
// @access  Private (Admin only)
export const updateCarStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const car = await carService.updateCarStatus(req.params.id, status);

  res.status(200).json({
    success: true,
    data: car,
  });
});

// @desc    Get my cars (Owner)
// @route   GET /api/v1/cars/my-cars
// @access  Private (Owner)
export const getMyCars = asyncHandler(async (req, res) => {
  const result = await carService.getCarsByOwner(req.user._id, req.query);

  res.status(200).json({
    success: true,
    count: result.cars.length,
    pagination: result.pagination,
    data: result.cars,
  });
});

// @desc    Get car statistics
// @route   GET /api/v1/cars/stats
// @access  Private (Admin)
export const getCarStats = asyncHandler(async (req, res) => {
  const stats = await carService.getCarStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
});
