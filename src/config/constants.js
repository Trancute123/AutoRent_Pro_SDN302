// User Roles
export const USER_ROLES = {
  CUSTOMER: "customer",
  OWNER: "owner",
  ADMIN: "admin",
};

// Car Status
export const CAR_STATUS = {
  PENDING: "pending", // Chờ admin duyệt
  AVAILABLE: "available", // Sẵn sàng cho thuê
  RENTED: "rented", // Đang được thuê
  MAINTENANCE: "maintenance", // Đang bảo trì
  SUSPENDED: "suspended", // Bị đình chỉ
};

// Booking Status
export const BOOKING_STATUS = {
  PENDING: "pending", // Chờ xác nhận
  CONFIRMED: "confirmed", // Đã xác nhận
  ACTIVE: "active", // Đang trong thời gian thuê
  COMPLETED: "completed", // Hoàn thành
  CANCELLED: "cancelled", // Đã hủy
};

// Contract Status
export const CONTRACT_STATUS = {
  ACTIVE: "active",
  COMPLETED: "completed",
  TERMINATED: "terminated",
};

// Error Codes
export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  BOOKING_CONFLICT: "BOOKING_CONFLICT",
  CAR_NOT_AVAILABLE: "CAR_NOT_AVAILABLE",
  INVALID_DATE_RANGE: "INVALID_DATE_RANGE",
  DUPLICATE_EMAIL: "DUPLICATE_EMAIL",
};
