import { carService } from "../../services/index.js";
import { asyncHandler } from "../../utils/error.utils.js";

/**
 * Home View Controller
 */

// @desc    Show home page
// @route   GET /
export const showHomePage = asyncHandler(async (req, res) => {
  // Get featured cars (available, sorted by rating)
  const result = await carService.getAvailableCars({
    limit: 6,
    sortBy: "averageRating",
    sortOrder: "desc",
  });

  res.render("home", {
    title: "AutoRent Pro - Thuê xe trực tuyến",
    featuredCars: result.cars,
  });
});

// @desc    Show about page
// @route   GET /about
export const showAboutPage = (req, res) => {
  res.render("about", {
    title: "Về chúng tôi - AutoRent Pro",
  });
};

// @desc    Show contact page
// @route   GET /contact
export const showContactPage = (req, res) => {
  res.render("contact", {
    title: "Liên hệ - AutoRent Pro",
  });
};
