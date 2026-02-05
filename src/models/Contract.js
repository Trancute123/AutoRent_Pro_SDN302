import mongoose from "mongoose";
import { CONTRACT_STATUS } from "../config/constants.js";

const contractSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Contract must be linked to a booking"],
      unique: true,
    },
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
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Contract details
    contractNumber: {
      type: String,
      unique: true,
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
    actualReturnDate: {
      type: Date,
    },
    // Financial details
    totalAmount: {
      type: Number,
      required: true,
    },
    depositAmount: {
      type: Number,
      default: 0,
    },
    // Status
    status: {
      type: String,
      enum: {
        values: Object.values(CONTRACT_STATUS),
        message: "Invalid contract status",
      },
      default: CONTRACT_STATUS.ACTIVE,
    },
    // Terms
    terms: {
      type: String,
      default: "Standard rental terms and conditions apply.",
    },
    // Signatures (simplified)
    customerSigned: {
      type: Boolean,
      default: false,
    },
    ownerSigned: {
      type: Boolean,
      default: false,
    },
    // Notes
    notes: String,
    // Vehicle condition
    pickupCondition: String,
    returnCondition: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Pre-save: Generate contract number
contractSchema.pre("save", async function () {
  if (this.isNew && !this.contractNumber) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const count = (await this.constructor.countDocuments()) + 1;
    this.contractNumber = `ARP-${year}${month}-${String(count).padStart(6, "0")}`;
  }
});

// Index
contractSchema.index({ contractNumber: 1 });
contractSchema.index({ customer: 1, status: 1 });
contractSchema.index({ owner: 1, status: 1 });

const Contract = mongoose.model("Contract", contractSchema);

export default Contract;
