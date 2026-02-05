import { Car } from "../models/index.js";
import { AppError } from "../utils/error.utils.js";
import { ERROR_CODES, CAR_STATUS } from "../config/constants.js";

/**
 * Car Service - Handles car management logic
 */
class CarService {
  /**
   * Get all cars with filters
   */
  async getCars(queryParams = {}) {
    const {
      search,
      status,
      brand,
      minPrice,
      maxPrice,
      seats,
      transmission,
      fuelType,
      location,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
    } = queryParams;

    // Build filter
    const filter = {};

    // Search by brand/model
    if (search) {
      filter.$or = [
        { brand: { $regex: search, $options: "i" } },
        { model: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by status (default: only available for public)
    if (status) {
      filter.status = status;
    }

    // Filter by brand
    if (brand) {
      filter.brand = { $regex: brand, $options: "i" };
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      filter.pricePerDay = {};
      if (minPrice) filter.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) filter.pricePerDay.$lte = Number(maxPrice);
    }

    // Filter by seats
    if (seats) {
      filter.seats = Number(seats);
    }

    // Filter by transmission
    if (transmission) {
      filter.transmission = transmission;
    }

    // Filter by fuel type
    if (fuelType) {
      filter.fuelType = fuelType;
    }

    // Filter by location
    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Execute query
    const [cars, total] = await Promise.all([
      Car.find(filter)
        .populate("owner", "name email phone")
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Car.countDocuments(filter),
    ]);

    return {
      cars,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    };
  }

  /**
   * Get available cars for booking
   */
  async getAvailableCars(queryParams = {}) {
    return this.getCars({
      ...queryParams,
      status: CAR_STATUS.AVAILABLE,
    });
  }

  /**
   * Get car by ID
   */
  async getCarById(carId) {
    const car = await Car.findById(carId).populate("owner", "name email phone");
    if (!car) {
      throw new AppError("Car not found", 404, ERROR_CODES.NOT_FOUND);
    }
    return car;
  }

  /**
   * Create new car
   */
  async createCar(carData, ownerId) {
    const car = await Car.create({
      ...carData,
      owner: ownerId,
      status: CAR_STATUS.PENDING,
    });
    return car;
  }

  /**
   * Update car
   */
  async updateCar(carId, updateData, userId, userRole) {
    const car = await Car.findById(carId);
    if (!car) {
      throw new AppError("Car not found", 404, ERROR_CODES.NOT_FOUND);
    }

    // Check ownership (unless admin)
    if (userRole !== "admin" && car.owner.toString() !== userId) {
      throw new AppError(
        "Not authorized to update this car",
        403,
        ERROR_CODES.FORBIDDEN,
      );
    }

    // Remove sensitive fields for non-admin
    if (userRole !== "admin") {
      delete updateData.status;
    }

    Object.assign(car, updateData);
    await car.save();

    return car;
  }

  /**
   * Delete car
   */
  async deleteCar(carId, userId, userRole) {
    const car = await Car.findById(carId);
    if (!car) {
      throw new AppError("Car not found", 404, ERROR_CODES.NOT_FOUND);
    }

    // Check ownership (unless admin)
    if (userRole !== "admin" && car.owner.toString() !== userId) {
      throw new AppError(
        "Not authorized to delete this car",
        403,
        ERROR_CODES.FORBIDDEN,
      );
    }

    await car.deleteOne();
    return { message: "Car deleted successfully" };
  }

  /**
   * Update car status (Admin only)
   */
  async updateCarStatus(carId, status) {
    const car = await Car.findById(carId);
    if (!car) {
      throw new AppError("Car not found", 404, ERROR_CODES.NOT_FOUND);
    }

    car.status = status;
    await car.save();

    return car;
  }

  /**
   * Get cars by owner
   */
  async getCarsByOwner(ownerId, queryParams = {}) {
    return this.getCars({
      ...queryParams,
      owner: ownerId,
    });
  }

  /**
   * Get car statistics (Admin)
   */
  async getCarStats() {
    const stats = await Car.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const totalCars = await Car.countDocuments();

    return {
      total: totalCars,
      byStatus: stats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
    };
  }
}

export default new CarService();
