import mongoose from "mongoose";
import { CAR_STATUS } from "../config/constants.js";

const carSchema = new mongoose.Schema(
  {
    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
    },
    model: {
      type: String,
      required: [true, "Model is required"],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1990, "Year must be 1990 or later"],
      max: [new Date().getFullYear() + 1, "Year cannot be in the future"],
    },
    licensePlate: {
      type: String,
      required: [true, "License plate is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    seats: {
      type: Number,
      required: [true, "Number of seats is required"],
      min: [2, "Minimum 2 seats"],
      max: [50, "Maximum 50 seats"],
    },
    transmission: {
      type: String,
      enum: ["automatic", "manual"],
      default: "automatic",
    },
    fuelType: {
      type: String,
      enum: ["gasoline", "diesel", "electric", "hybrid"],
      default: "gasoline",
    },
    pricePerDay: {
      type: Number,
      required: [true, "Price per day is required"],
      min: [0, "Price cannot be negative"],
    },
    pricePerHour: {
      type: Number,
      min: [0, "Price cannot be negative"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    features: [
      {
        type: String,
        trim: true,
      },
    ],
    images: [
      {
        type: String,
      },
    ],
    thumbnail: {
      type: String,
      default: "/images/default-car.png",
    },
    location: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: Object.values(CAR_STATUS),
        message: "Invalid car status",
      },
      default: CAR_STATUS.PENDING,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Car must have an owner"],
    },
    // Availability schedule
    availableFrom: {
      type: Date,
    },
    availableTo: {
      type: Date,
    },
    // Statistics
    totalBookings: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Virtual: Full name
carSchema.virtual("fullName").get(function () {
  return `${this.brand} ${this.model} (${this.year})`;
});

// Virtual: Is available for booking
carSchema.virtual("isAvailable").get(function () {
  return this.status === CAR_STATUS.AVAILABLE;
});

// Index for search and filter
carSchema.index({ brand: "text", model: "text", description: "text" });
carSchema.index({ status: 1, pricePerDay: 1 });
carSchema.index({ owner: 1 });
carSchema.index({ location: 1 });

const Car = mongoose.model("Car", carSchema);

export default Car;
