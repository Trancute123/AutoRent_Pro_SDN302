import { Router } from "express";
import * as carController from "../../controllers/api/car.controller.js";
import { protect, authorize } from "../../middlewares/index.js";

const router = Router();

// Public routes
router.get("/", carController.getCars);
router.get("/available", carController.getAvailableCars);
router.get("/:id", carController.getCar);

// Protected routes - Owner/Admin
router.use(protect);

// Owner routes
router.get(
  "/owner/my-cars",
  authorize("owner", "admin"),
  carController.getMyCars,
);
router.post("/", authorize("owner", "admin"), carController.createCar);
router.put("/:id", authorize("owner", "admin"), carController.updateCar);
router.delete("/:id", authorize("owner", "admin"), carController.deleteCar);

// Admin only routes
router.get("/admin/stats", authorize("admin"), carController.getCarStats);
router.patch("/:id/status", authorize("admin"), carController.updateCarStatus);

export default router;
