import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import methodOverride from "method-override";
import { apiRoutes, viewRoutes } from "./routes/index.js";
import { notFound, errorHandler } from "./middlewares/index.js";
import { formatCurrency, formatDate } from "./utils/rental.utils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Method override for PUT/DELETE from forms
app.use(methodOverride("_method"));

// Static files
app.use(express.static(path.join(__dirname, "public")));

// ============================================
// VIEW ENGINE
// ============================================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Global template variables
app.use((req, res, next) => {
  res.locals.formatCurrency = formatCurrency;
  res.locals.formatDate = formatDate;
  res.locals.currentPath = req.path;
  res.locals.query = req.query;
  res.locals.success = req.query.success;
  next();
});

// ============================================
// ROUTES
// ============================================

// API routes
app.use("/api/v1", apiRoutes);

// View routes
app.use("/", viewRoutes);

// ============================================
// ERROR HANDLING
// ============================================

app.use(notFound);
app.use(errorHandler);

export default app;
