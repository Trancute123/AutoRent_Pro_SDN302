import mongoose from "mongoose";
import { BOOKING_STATUS } from "../config/constants.js";

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },

    pickupLocation: String,
    returnLocation: String,

    // ===== PRICING =====
    pricePerDay: {
      type: Number,
      required: true,
    },

    // ❗ KHÔNG required
    rentalDays: {
      type: Number,
      min: 1,
    },

    subtotal: {
      type: Number,
      required: true,
    },

    serviceFee: {
      type: Number,
      default: 0,
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.PENDING,
    },

    notes: {
      type: String,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// ===== VALIDATE DATE =====
bookingSchema.pre("validate", function () {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate("endDate", "End date must be after start date");
  }
});

// ===== CALCULATE RENTAL =====
bookingSchema.pre("save", function () {
  const diffMs = this.endDate - this.startDate;
  this.rentalDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  this.subtotal = this.rentalDays * this.pricePerDay;
  this.totalPrice = this.subtotal + (this.serviceFee || 0);
});

// ===== OVERLAP CHECK =====
bookingSchema.statics.hasOverlap = async function (
  carId,
  startDate,
  endDate
) {
  return !!(await this.findOne({
    car: carId,
    status: { $ne: BOOKING_STATUS.CANCELLED },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  }));
};

export default mongoose.model("Booking", bookingSchema);
