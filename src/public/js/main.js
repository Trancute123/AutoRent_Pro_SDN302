/**
 * AutoRent Pro - Main JavaScript
 */

document.addEventListener("DOMContentLoaded", function () {
  // Initialize tooltips
  initTooltips();

  // Initialize auto-dismiss alerts
  initAlerts();

  // Initialize form validation
  initFormValidation();

  // Initialize date pickers
  initDatePickers();

  // Initialize confirm dialogs
  initConfirmDialogs();

  // Initialize price calculations
  initPriceCalculation();
});

/**
 * Initialize Bootstrap tooltips
 */
function initTooltips() {
  const tooltipTriggerList = document.querySelectorAll(
    '[data-bs-toggle="tooltip"]',
  );
  tooltipTriggerList.forEach((el) => new bootstrap.Tooltip(el));
}

/**
 * Initialize auto-dismiss alerts
 */
function initAlerts() {
  const alerts = document.querySelectorAll(".alert-dismissible");
  alerts.forEach((alert) => {
    setTimeout(() => {
      const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
      bsAlert.close();
    }, 5000);
  });
}

/**
 * Initialize Bootstrap form validation
 */
function initFormValidation() {
  const forms = document.querySelectorAll(".needs-validation");
  forms.forEach((form) => {
    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add("was-validated");
    });
  });
}

/**
 * Initialize date pickers with min/max constraints
 */
function initDatePickers() {
  const today = new Date().toISOString().split("T")[0];
  const startDateInputs = document.querySelectorAll('input[name="startDate"]');
  const endDateInputs = document.querySelectorAll('input[name="endDate"]');

  startDateInputs.forEach((input) => {
    input.setAttribute("min", today);
    input.addEventListener("change", function () {
      const endInput = input
        .closest("form")
        .querySelector('input[name="endDate"]');
      if (endInput) {
        endInput.setAttribute("min", input.value);
        if (endInput.value && endInput.value < input.value) {
          endInput.value = input.value;
        }
      }
    });
  });

  endDateInputs.forEach((input) => {
    input.setAttribute("min", today);
  });
}

/**
 * Initialize confirmation dialogs for dangerous actions
 */
function initConfirmDialogs() {
  const confirmForms = document.querySelectorAll("form[data-confirm]");
  confirmForms.forEach((form) => {
    form.addEventListener("submit", function (event) {
      const message =
        form.dataset.confirm || "Bạn có chắc chắn muốn thực hiện thao tác này?";
      if (!confirm(message)) {
        event.preventDefault();
      }
    });
  });

  const confirmLinks = document.querySelectorAll("a[data-confirm]");
  confirmLinks.forEach((link) => {
    link.addEventListener("click", function (event) {
      const message =
        link.dataset.confirm || "Bạn có chắc chắn muốn thực hiện thao tác này?";
      if (!confirm(message)) {
        event.preventDefault();
      }
    });
  });
}

/**
 * Initialize rental price calculation
 */
function initPriceCalculation() {
  const bookingForms = document.querySelectorAll(".booking-form");

  bookingForms.forEach((form) => {
    const startDate = form.querySelector('input[name="startDate"]');
    const endDate = form.querySelector('input[name="endDate"]');
    const priceDisplay = form.querySelector(".total-price");
    const pricePerDay = parseFloat(form.dataset.pricePerDay) || 0;

    if (!startDate || !endDate || !priceDisplay) return;

    function calculatePrice() {
      if (!startDate.value || !endDate.value) {
        priceDisplay.textContent = formatCurrency(0);
        return;
      }

      const start = new Date(startDate.value);
      const end = new Date(endDate.value);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

      if (days <= 0) {
        priceDisplay.textContent = formatCurrency(0);
        return;
      }

      const basePrice = days * pricePerDay;
      const serviceFee = basePrice * 0.1;
      const total = basePrice + serviceFee;

      // Update breakdown if exists
      const daysDisplay = form.querySelector(".rental-days");
      const basePriceDisplay = form.querySelector(".base-price");
      const serviceFeeDisplay = form.querySelector(".service-fee");

      if (daysDisplay) daysDisplay.textContent = days + " ngày";
      if (basePriceDisplay)
        basePriceDisplay.textContent = formatCurrency(basePrice);
      if (serviceFeeDisplay)
        serviceFeeDisplay.textContent = formatCurrency(serviceFee);

      priceDisplay.textContent = formatCurrency(total);
    }

    startDate.addEventListener("change", calculatePrice);
    endDate.addEventListener("change", calculatePrice);

    // Initial calculation
    calculatePrice();
  });
}

/**
 * Format number as Vietnamese currency
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

/**
 * Format date to local string
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/**
 * Show loading spinner
 */
function showLoading() {
  const overlay = document.createElement("div");
  overlay.className = "spinner-overlay";
  overlay.id = "loading-overlay";
  overlay.innerHTML = `
    <div class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-2">Đang xử lý...</p>
    </div>
  `;
  document.body.appendChild(overlay);
}

/**
 * Hide loading spinner
 */
function hideLoading() {
  const overlay = document.getElementById("loading-overlay");
  if (overlay) {
    overlay.remove();
  }
}

/**
 * Show toast notification
 */
function showToast(message, type = "info") {
  const toastContainer =
    document.querySelector(".toast-container") || createToastContainer();

  const toast = document.createElement("div");
  toast.className = `toast align-items-center text-white bg-${type} border-0`;
  toast.setAttribute("role", "alert");
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;

  toastContainer.appendChild(toast);
  const bsToast = new bootstrap.Toast(toast, { autohide: true, delay: 3000 });
  bsToast.show();

  toast.addEventListener("hidden.bs.toast", () => toast.remove());
}

function createToastContainer() {
  const container = document.createElement("div");
  container.className = "toast-container position-fixed top-0 end-0 p-3";
  container.style.zIndex = "1100";
  document.body.appendChild(container);
  return container;
}

/**
 * Debounce function for search inputs
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Image preview for file inputs
 */
function initImagePreview(inputSelector, previewSelector) {
  const input = document.querySelector(inputSelector);
  const preview = document.querySelector(previewSelector);

  if (!input || !preview) return;

  input.addEventListener("change", function () {
    const file = this.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        preview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
}

/**
 * Copy text to clipboard
 */
function copyToClipboard(text) {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      showToast("Đã copy vào clipboard!", "success");
    })
    .catch(() => {
      showToast("Không thể copy!", "danger");
    });
}

/**
 * Print section
 */
function printSection(selectorOrElement) {
  const element =
    typeof selectorOrElement === "string"
      ? document.querySelector(selectorOrElement)
      : selectorOrElement;

  if (!element) return;

  const printWindow = window.open("", "_blank");
  printWindow.document.write(`
    <html>
      <head>
        <title>In - AutoRent Pro</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
        <style>
          body { padding: 20px; }
          @media print { body { -webkit-print-color-adjust: exact; } }
        </style>
      </head>
      <body>${element.innerHTML}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
}

// Export functions for global use
window.AutoRent = {
  formatCurrency,
  formatDate,
  showLoading,
  hideLoading,
  showToast,
  debounce,
  copyToClipboard,
  printSection,
};
