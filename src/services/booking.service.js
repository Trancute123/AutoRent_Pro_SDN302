// src/services/booking.service.js
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import { AppError } from "../utils/error.utils.js";
import { BOOKING_STATUS } from "../config/constants.js";

const bookingService = {
  // ===============================
  // CREATE BOOKING
  // ===============================
  async createBooking(data, userId) {
    // chấp nhận nhiều kiểu key để tránh lỗi "Missing required booking data"
    const carId = data.carId || data.car || data.car_id || data.idCar;
    const startDate = data.startDate;
    const endDate = data.endDate;

    const pickupLocation = data.pickupLocation;
    const returnLocation = data.returnLocation;
    const notes = data.notes;

    if (!carId || !startDate || !endDate) {
      throw new AppError("Missing required booking data", 400);
    }

    const car = await Car.findById(carId);
    if (!car) throw new AppError("Car not found", 404);

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (!(start instanceof Date) || Number.isNaN(start.getTime())) {
      throw new AppError("Invalid start date", 400);
    }
    if (!(end instanceof Date) || Number.isNaN(end.getTime())) {
      throw new AppError("Invalid end date", 400);
    }

    const diffMs = end - start;
    if (diffMs <= 0) {
      throw new AppError("End date must be after start date", 400);
    }

    // Check overlap (nếu model có static hasOverlap)
    if (typeof Booking.hasOverlap === "function") {
      const hasOverlap = await Booking.hasOverlap(carId, start, end);
      if (hasOverlap) {
        throw new AppError("Car is already booked for this time range", 409);
      }
    }

    // tính ngày thuê: thuê trong ngày vẫn ra 1 ngày
    const rentalDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    const pricePerDay = Number(car.pricePerDay || 0);
    if (!pricePerDay) throw new AppError("Car pricePerDay is invalid", 400);

    const subtotal = rentalDays * pricePerDay;
    const serviceFee = Math.round(subtotal * 0.05);
    const totalPrice = subtotal + serviceFee;

    const booking = await Booking.create({
      customer: userId,
      car: carId,
      startDate: start,
      endDate: end,
      pickupLocation,
      returnLocation,
      notes,
      pricePerDay,
      rentalDays,
      subtotal,
      serviceFee,
      totalPrice,
      status: BOOKING_STATUS?.PENDING || "PENDING",
    });

    return booking;
  },

  // ===============================
  // GET BOOKINGS (CÓ PHÂN TRANG)
  // ===============================
  async getBookings(query = {}, userId, role) {
    const filter = {};

    // customer chỉ xem booking của mình
    if (role === "customer") filter.customer = userId;

    const page = Math.max(1, parseInt(query.page || "1", 10));
    const limit = Math.max(1, parseInt(query.limit || "10", 10));
    const skip = (page - 1) * limit;

    const total = await Booking.countDocuments(filter);
    const pages = Math.max(1, Math.ceil(total / limit));

    const bookings = await Booking.find(filter)
      .populate("car")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        pages,
      },
    };
  },

  // ===============================
  // GET BOOKING BY ID
  // ===============================
  async getBookingById(id, userId, role) {
    const booking = await Booking.findById(id).populate("car");
    if (!booking) throw new AppError("Booking not found", 404);

    if (role === "customer") {
      if (booking.customer?.toString?.() !== userId) {
        throw new AppError("Forbidden", 403);
      }
    }

    return booking;
  },

  // ===============================
  // CONFIRM / ACTIVATE / COMPLETE / CANCEL
  // ===============================
  async confirmBooking(id) {
    const booking = await Booking.findById(id);
    if (!booking) throw new AppError("Booking not found", 404);

    booking.status = BOOKING_STATUS?.CONFIRMED || "CONFIRMED";
    booking.confirmedAt = new Date();
    await booking.save();

    return booking;
  },

  async activateBooking(id) {
    const booking = await Booking.findById(id);
    if (!booking) throw new AppError("Booking not found", 404);

    booking.status = BOOKING_STATUS?.ACTIVE || "ACTIVE";
    booking.activatedAt = new Date();
    await booking.save();

    return booking;
  },

  async completeBooking(id) {
    const booking = await Booking.findById(id);
    if (!booking) throw new AppError("Booking not found", 404);

    booking.status = BOOKING_STATUS?.COMPLETED || "COMPLETED";
    booking.completedAt = new Date();
    await booking.save();

    return booking;
  },

  async cancelBooking(id, _userId, _role, reason) {
    const booking = await Booking.findById(id);
    if (!booking) throw new AppError("Booking not found", 404);

    booking.status = BOOKING_STATUS?.CANCELLED || "CANCELLED";
    booking.cancelledAt = new Date();
    booking.cancellationReason = reason || "";
    await booking.save();

    return booking;
  },

  async getUserBookingHistory(userId) {
    return Booking.find({ customer: userId }).populate("car").sort("-createdAt");
  },

  async getOwnerBookings(ownerId, query = {}) {
    // nếu Car có owner thì lọc; nếu không có thì fallback trả hết cho khỏi crash
    const ownerCars = await Car.find({ owner: ownerId }).select("_id");
    const carIds = ownerCars.map((c) => c._id);

    const filter = carIds.length ? { car: { $in: carIds } } : {};

    const page = Math.max(1, parseInt(query.page || "1", 10));
    const limit = Math.max(1, parseInt(query.limit || "10", 10));
    const skip = (page - 1) * limit;

    const total = await Booking.countDocuments(filter);
    const pages = Math.max(1, Math.ceil(total / limit));

    const bookings = await Booking.find(filter)
      .populate("car")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    return {
      bookings,
      pagination: { page, limit, total, pages },
    };
  },

  async getBookingStats() {
    const total = await Booking.countDocuments();
    return { total };
  },
};

export default bookingService;
