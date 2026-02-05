import { Router } from "express";
import * as authController from "../../controllers/api/auth.controller.js";
import { protect } from "../../middlewares/index.js";

const router = Router();

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected routes
router.use(protect);
router.post("/logout", authController.logout);
router.get("/me", authController.getMe);
router.put("/profile", authController.updateProfile);
router.put("/password", authController.changePassword);

export default router;
