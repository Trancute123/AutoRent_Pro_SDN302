import { carService } from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";
import { CAR_STATUS } from "../../config/constants.js";

/**
 * Car View Controller - Handles view rendering for car pages
 */

// @desc    Show car list page
// @route   GET /cars
export const showCarListPage = asyncHandler(async (req, res) => {
  const result = await carService.getAvailableCars(req.query);

  res.render("cars/list", {
    title: "Danh sách xe - AutoRent Pro",
    cars: result.cars,
    pagination: result.pagination,
    query: req.query,
  });
});

// @desc    Show car detail page
// @route   GET /cars/:id
export const showCarDetailPage = asyncHandler(async (req, res) => {
  const car = await carService.getCarById(req.params.id);

  res.render("cars/detail", {
    title: `${car.fullName} - AutoRent Pro`,
    car,
  });
});

// @desc    Show create car form (Owner)
// @route   GET /owner/cars/new
export const showCreateCarPage = (req, res) => {
  res.render("cars/form", {
    title: "Thêm xe mới - AutoRent Pro",
    car: null,
    action: "/owner/cars",
    isEdit: false,
  });
};

// @desc    Handle create car (Owner)
// @route   POST /owner/cars
export const handleCreateCar = asyncHandler(async (req, res) => {
  await carService.createCar(req.body, req.user._id);

  res.redirect("/owner/cars?success=created");
});

// @desc    Show edit car form (Owner)
// @route   GET /owner/cars/:id/edit
export const showEditCarPage = asyncHandler(async (req, res) => {
  const car = await carService.getCarById(req.params.id);

  // Check ownership
  if (
    req.user.role !== "admin" &&
    car.owner._id.toString() !== req.user._id.toString()
  ) {
    return res.status(403).render("error", {
      title: "Không có quyền",
      message: "Bạn không có quyền chỉnh sửa xe này",
    });
  }

  res.render("cars/form", {
    title: `Chỉnh sửa ${car.fullName} - AutoRent Pro`,
    car,
    action: `/owner/cars/${car._id}?_method=PUT`,
    isEdit: true,
  });
});

// @desc    Handle update car (Owner)
// @route   PUT /owner/cars/:id
export const handleUpdateCar = asyncHandler(async (req, res) => {
  await carService.updateCar(
    req.params.id,
    req.body,
    req.user._id.toString(),
    req.user.role,
  );

  res.redirect("/owner/cars?success=updated");
});

// @desc    Handle delete car (Owner)
// @route   DELETE /owner/cars/:id
export const handleDeleteCar = asyncHandler(async (req, res) => {
  await carService.deleteCar(
    req.params.id,
    req.user._id.toString(),
    req.user.role,
  );

  res.redirect("/owner/cars?success=deleted");
});

// @desc    Show owner's car list
// @route   GET /owner/cars
export const showOwnerCarsPage = asyncHandler(async (req, res) => {
  const result = await carService.getCarsByOwner(req.user._id, req.query);

  res.render("owner/cars", {
    title: "Xe của tôi - AutoRent Pro",
    cars: result.cars,
    pagination: result.pagination,
    query: req.query,
  });
});

// @desc    Show admin car management
// @route   GET /admin/cars
export const showAdminCarsPage = asyncHandler(async (req, res) => {
  const result = await carService.getCars(req.query);
  const stats = await carService.getCarStats();

  res.render("admin/cars", {
    title: "Quản lý xe - AutoRent Pro",
    cars: result.cars,
    pagination: result.pagination,
    stats,
    query: req.query,
    CAR_STATUS,
  });
});

// @desc    Handle car status update (Admin)
// @route   PATCH /admin/cars/:id/status
export const handleUpdateCarStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  await carService.updateCarStatus(req.params.id, status);

  res.redirect("/admin/cars?success=status_updated");
});
