/**
 * Utility functions for rental calculations
 * Option C: Calculate by hour or by day, take the cheaper
 */

/**
 * Calculate rental cost (Option C)
 */
export const calculateRentalCost = (
  startDate,
  endDate,
  pricePerDay,
  pricePerHour = null
) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new Error("Invalid date format");
  }

  if (end <= start) {
    throw new Error("End date must be after start date");
  }

  const diffMs = end - start;
  const totalHours = diffMs / (1000 * 60 * 60);
  const billableHours = Math.ceil(totalHours);
  const billableDays = Math.ceil(totalHours / 24);

  const costByHour =
    pricePerHour !== null ? billableHours * pricePerHour : Infinity;

  const costByDay = billableDays * pricePerDay;

  const subtotal = Math.min(costByHour, costByDay);
  const pricingType = costByHour < costByDay ? "hour" : "day";

  const serviceFee = Math.round(subtotal * 0.05);
  const totalPrice = subtotal + serviceFee;

  return {
    pricingType,
    billableHours,
    billableDays,
    subtotal,
    serviceFee,
    totalPrice,
    startDate: start,
    endDate: end,
  };
};

/**
 * Check if two date ranges overlap
 */
export const checkDateOverlap = (start1, end1, start2, end2) => {
  const s1 = new Date(start1);
  const e1 = new Date(end1);
  const s2 = new Date(start2);
  const e2 = new Date(end2);

  // [start, end)
  return s1 < e2 && e1 > s2;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};
