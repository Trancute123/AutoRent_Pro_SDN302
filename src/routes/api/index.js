import { Router } from "express";
import authRoutes from "./auth.routes.js";
import carRoutes from "./car.routes.js";
import bookingRoutes from "./booking.routes.js";
import userRoutes from "./user.routes.js";

const router = Router();

// API v1 routes
router.use("/auth", authRoutes);
router.use("/cars", carRoutes);
router.use("/bookings", bookingRoutes);
router.use("/users", userRoutes);

// API info
router.get("/", (req, res) => {
  res.json({
    name: "AutoRent Pro API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/v1/auth",
      cars: "/api/v1/cars",
      bookings: "/api/v1/bookings",
      users: "/api/v1/users",
    },
  });
});

export default router;
