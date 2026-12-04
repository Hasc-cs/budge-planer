const STORAGE_KEY = "dark_brown_booking_budget_planner_v1";
const STATUS_CYCLE = ["Pending", "Confirmed", "Wishlist"];

const SAMPLE_BOOKINGS = [
  {
    id: "bk-101",
    title: "Old Quarter Heritage Hotel (4 Nights)",
    category: "Accommodation",
    status: "Confirmed",
    cost: 680,
    date: "2026-07-12",
    provider: "Roast & Courtyard Suites #HQ-882",
    notes: "Includes breakfast and flexible check-in."
  },
  {
    id: "bk-102",
    title: "Round-Trip Express Rail & Air Pass",
    category: "Flights & Transit",
    status: "Confirmed",
    cost: 540,
    date: "2026-07-11",
    provider: "SkyLine Rail #TR-204",
    notes: "Seat reservation confirmed; 1 checked bag included."
  },
  {
    id: "bk-103",
    title: "Rooftop Tasting Dinner & Coffee Walk",
    category: "Dining",
    status: "Pending",
    cost: 165,
    date: "2026-07-13",
    provider: "Amber Table Bistro",
    notes: "Awaiting confirmation for 2 guests at 19:30."
  },
  {
    id: "bk-104",
    title: "Guided Architecture & Museum Pass",
    category: "Activities & Tours",
    status: "Wishlist",
    cost: 120,
    date: "2026-07-14",
    provider: "Civic Heritage Guild",
    notes: "Optional afternoon tour if weather is clear."
  }
];

const state = {
  totalBudget: 2500,
  bookings: [],
  filters: {
    search: "",
    category: "All",
    status: "All",
    sort: "date-asc"
  }
};

// Cached DOM references
const dom = {
  totalBudgetInput: document.getElementById("totalBudgetInput"),
  plannedSpendVal: document.getElementById("plannedSpendVal"),
  confirmedSpendVal: document.getElementById("confirmedSpendVal"),
  remainingBalanceVal: document.getElementById("remainingBalanceVal"),
  remainingCard: document.getElementById("remainingCard"),
  budgetStatusText: document.getElementById("budgetStatusText"),
  bookingCountMeta: document.getElementById("bookingCountMeta"),
  confirmedCountMeta: document.getElementById("confirmedCountMeta"),
  utilizationPct: document.getElementById("utilizationPct"),
  budgetProgressBar: document.getElementById("budgetProgressBar"),
  budgetProgressFill: document.getElementById("budgetProgressFill"),
  progressCaption: document.getElementById("progressCaption"),

  form: document.getElementById("bookingForm"),
  formHeading: document.getElementById("formHeading"),
  editingId: document.getElementById("editingId"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  submitBookingBtn: document.getElementById("submitBookingBtn"),
  bookingTitle: document.getElementById("bookingTitle"),
  bookingCategory: document.getElementById("bookingCategory"),
  bookingStatus: document.getElementById("bookingStatus"),
  bookingCost: document.getElementById("bookingCost"),
  bookingDate: document.getElementById("bookingDate"),
  bookingProvider: document.getElementById("bookingProvider"),
  bookingNotes: document.getElementById("bookingNotes"),
  formError: document.getElementById("formError"),

  searchInput: document.getElementById("searchInput"),
  sortSelect: document.getElementById("sortSelect"),
  categoryFilters: document.getElementById("categoryFilters"),
  statusFilters: document.getElementById("statusFilters"),
  bookingsList: document.getElementById("bookingsList"),
  emptyState: document.getElementById("emptyState"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),

  loadSampleBtn: document.getElementById("loadSampleBtn"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  toggleAnalysisBtn: document.getElementById("toggleAnalysisBtn"),
  closeAnalysisBtn: document.getElementById("closeAnalysisBtn"),
  domAnalysisPanel: document.getElementById("domAnalysisPanel"),
  toast: document.getElementById("toast")
};

let toastTimer = null;

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number.isFinite(amount) ? amount : 0);
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.add("hidden");
  }, 2400);
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        totalBudget: state.totalBudget,
        bookings: state.bookings
      })
    );
  } catch (err) {
    console.warn("Unable to persist state to localStorage:", err);
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      state.bookings = [...SAMPLE_BOOKINGS];
      state.totalBudget = 2500;
      return;
    }
    const parsed = JSON.parse(raw);
    state.totalBudget = Math.max(0, Number(parsed.totalBudget) || 0);
    state.bookings = Array.isArray(parsed.bookings) ? parsed.bookings : [];
  } catch {
    state.bookings = [...SAMPLE_BOOKINGS];
    state.totalBudget = 2500;
  }
}

function getFilteredAndSortedBookings() {
  const query = state.filters.search.trim().toLowerCase();

  const filtered = state.bookings.filter((item) => {
    const matchesCategory =
      state.filters.category === "All" || item.category === state.filters.category;
    const matchesStatus =
      state.filters.status === "All" || item.status === state.filters.status;
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.provider.toLowerCase().includes(query) ||
      item.notes.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesCategory && matchesStatus && matchesSearch;
  });

  return filtered.sort((a, b) => {
    switch (state.filters.sort) {
      case "cost-desc":
        return b.cost - a.cost;
      case "cost-asc":
        return a.cost - b.cost;
      case "date-desc":
        return (b.date || "9999-12-31").localeCompare(a.date || "9999-12-31");
      case "date-asc":
      default:
        return (a.date || "9999-12-31").localeCompare(b.date || "9999-12-31");
    }
  });
}

function renderSummary() {
  const plannedSpend = state.bookings.reduce((sum, item) => sum + Number(item.cost || 0), 0);
  const confirmedItems = state.bookings.filter((item) => item.status === "Confirmed");
  const confirmedSpend = confirmedItems.reduce((sum, item) => sum + Number(item.cost || 0), 0);
  const remaining = state.totalBudget - plannedSpend;
  const isOver = remaining < 0;

  const rawPct = state.totalBudget > 0 ? (plannedSpend / state.totalBudget) * 100 : 0;
  const clampedBarPct = Math.min(100, Math.max(0, rawPct));
  const displayPct = Math.round(rawPct);

  dom.totalBudgetInput.value = state.totalBudget;
  dom.plannedSpendVal.textContent = formatCurrency(plannedSpend);
  dom.confirmedSpendVal.textContent = formatCurrency(confirmedSpend);
  dom.remainingBalanceVal.textContent = formatCurrency(remaining);

  dom.bookingCountMeta.textContent = `${state.bookings.length} ${state.bookings.length === 1 ? "booking" : "bookings"}`;
  dom.confirmedCountMeta.textContent = `${confirmedItems.length} confirmed`;

  dom.remainingCard.classList.toggle("over-budget", isOver);
  dom.budgetStatusText.textContent = isOver
    ? `Over budget by ${formatCurrency(Math.abs(remaining))}`
    : "Within budget";

  dom.utilizationPct.textContent = `${displayPct}%`;
  dom.budgetProgressBar.setAttribute("aria-valuenow", String(Math.min(100, displayPct)));
  dom.budgetProgressFill.style.width = `${clampedBarPct}%`;
  dom.budgetProgressFill.classList.toggle("over", isOver);
  dom.progressCaption.textContent = `${displayPct}% of ${formatCurrency(state.totalBudget)} total budget allocated`;
}

function createBookingCardElement(item) {
  const article = document.createElement("article");
  article.className = "booking-card";
  article.dataset.id = item.id;
  article.dataset.status = item.status;

  const dateText = item.date ? `Date: ${item.date}` : "Date: Flexible";
  const providerText = item.provider ? `Ref: ${item.provider}` : "";
  const notesHtml = item.notes
    ? `<p class="booking-notes">${escapeHtml(item.notes)}</p>`
    : "";

  article.innerHTML = `
    <div class="booking-main">
      <div class="booking-top-line">
        <h3 class="booking-title">${escapeHtml(item.title)}</h3>
        <span class="badge badge-category">${escapeHtml(item.category)}</span>
        <span class="badge badge-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span>
      </div>
      <div class="booking-meta">
        <span>${escapeHtml(dateText)}</span>
        ${providerText ? `<span>${escapeHtml(providerText)}</span>` : ""}
      </div>
      ${notesHtml}
    </div>
    <div class="booking-side">
      <span class="booking-cost">${formatCurrency(item.cost)}</span>
      <div class="card-actions">
        <button type="button" class="action-btn" data-action="cycle-status" data-id="${escapeHtml(item.id)}" title="Cycle booking status">
          Status
        </button>
        <button type="button" class="action-btn" data-action="edit" data-id="${escapeHtml(item.id)}">
          Edit
        </button>
        <button type="button" class="action-btn delete" data-action="delete" data-id="${escapeHtml(item.id)}">
          Delete
        </button>
      </div>
    </div>
  `;

  return article;
}

function renderBookings() {
  const visibleItems = getFilteredAndSortedBookings();
  const fragment = document.createDocumentFragment();

  visibleItems.forEach((item) => {
    fragment.appendChild(createBookingCardElement(item));
  });

  dom.bookingsList.replaceChildren(fragment);
  dom.emptyState.classList.toggle("hidden", visibleItems.length > 0);
}

function renderAll() {
  renderSummary();
  renderBookings();
}

function resetForm() {
  dom.form.reset();
  dom.editingId.value = "";
  dom.formHeading.textContent = "New Booking";
  dom.submitBookingBtn.textContent = "Add Booking to Planner";
  dom.cancelEditBtn.classList.add("hidden");
  dom.formError.classList.add("hidden");
  dom.formError.textContent = "";
}

function startEditBooking(id) {
  const target = state.bookings.find((b) => b.id === id);
  if (!target) return;

  dom.editingId.value = target.id;
  dom.bookingTitle.value = target.title;
  dom.bookingCategory.value = target.category;
  dom.bookingStatus.value = target.status;
  dom.bookingCost.value = target.cost;
  dom.bookingDate.value = target.date || "";
  dom.bookingProvider.value = target.provider || "";
  dom.bookingNotes.value = target.notes || "";

  dom.formHeading.textContent = "Edit Booking";
  dom.submitBookingBtn.textContent = "Save Booking Changes";
  dom.cancelEditBtn.classList.remove("hidden");
  dom.formError.classList.add("hidden");
  dom.bookingTitle.focus();
}

function cycleBookingStatus(id) {
  const target = state.bookings.find((b) => b.id === id);
  if (!target) return;

  const currentIdx = STATUS_CYCLE.indexOf(target.status);
  target.status = STATUS_CYCLE[(currentIdx + 1) % STATUS_CYCLE.length];
  saveState();
  renderAll();
  showToast(`Status updated to ${target.status}`);
}

function deleteBooking(id) {
  const beforeLen = state.bookings.length;
  state.bookings = state.bookings.filter((b) => b.id !== id);
  if (state.bookings.length === beforeLen) return;

  if (dom.editingId.value === id) {
    resetForm();
  }
  saveState();
  renderAll();
  showToast("Booking removed");
}

function handleFormSubmit(event) {
  event.preventDefault();

  const title = dom.bookingTitle.value.trim();
  const cost = Number(dom.bookingCost.value);

  if (!title) {
    dom.formError.textContent = "Please enter a booking title.";
    dom.formError.classList.remove("hidden");
    dom.bookingTitle.focus();
    return;
  }

  if (!Number.isFinite(cost) || cost < 0) {
    dom.formError.textContent = "Please enter a valid non-negative cost.";
    dom.formError.classList.remove("hidden");
    dom.bookingCost.focus();
    return;
  }

  dom.formError.classList.add("hidden");

  const payload = {
    title,
    category: dom.bookingCategory.value,
    status: dom.bookingStatus.value,
    cost: Math.round(cost * 100) / 100,
    date: dom.bookingDate.value,
    provider: dom.bookingProvider.value.trim(),
    notes: dom.bookingNotes.value.trim()
  };

  const existingId = dom.editingId.value;
  if (existingId) {
    state.bookings = state.bookings.map((item) =>
      item.id === existingId ? { ...item, ...payload } : item
    );
    showToast("Booking updated");
  } else {
    state.bookings.push({
      id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...payload
    });
    showToast("Booking added");
  }

  saveState();
  renderAll();
  resetForm();
}

function exportToCsv() {
  if (!state.bookings.length) {
    showToast("No bookings available to export");
    return;
  }

  const headers = ["ID", "Title", "Category", "Status", "Cost (USD)", "Date", "Vendor/Ref", "Notes"];
  const rows = state.bookings.map((b) =>
    [b.id, b.title, b.category, b.status, b.cost, b.date, b.provider, b.notes]
      .map((val) => `"${String(val ?? "").replace(/"/g, '""')}"`)
      .join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "booking-budget-plan.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast("CSV exported");
}

function bindEvents() {
  dom.totalBudgetInput.addEventListener("input", (e) => {
    const val = Math.max(0, Number(e.target.value) || 0);
    state.totalBudget = val;
    saveState();
    renderSummary();
  });

  dom.form.addEventListener("submit", handleFormSubmit);
  dom.cancelEditBtn.addEventListener("click", resetForm);

  // Delegated event handling on the bookings container
  dom.bookingsList.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const { action, id } = actionBtn.dataset;
    if (action === "cycle-status") cycleBookingStatus(id);
    else if (action === "edit") startEditBooking(id);
    else if (action === "delete") deleteBooking(id);
  });

  dom.searchInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderBookings();
  });

  dom.sortSelect.addEventListener("change", (e) => {
    state.filters.sort = e.target.value;
    renderBookings();
  });

  dom.categoryFilters.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-category]");
    if (!pill) return;
    state.filters.category = pill.dataset.category;
    dom.categoryFilters.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn === pill);
    });
    renderBookings();
  });

  dom.statusFilters.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-status]");
    if (!pill) return;
    state.filters.status = pill.dataset.status;
    dom.statusFilters.querySelectorAll(".status-pill").forEach((btn) => {
      btn.classList.toggle("active", btn === pill);
    });
    renderBookings();
  });

  dom.resetFiltersBtn.addEventListener("click", () => {
    state.filters = { search: "", category: "All", status: "All", sort: "date-asc" };
    dom.searchInput.value = "";
    dom.sortSelect.value = "date-asc";
    dom.categoryFilters.querySelectorAll(".filter-pill").forEach((btn, idx) => {
      btn.classList.toggle("active", idx === 0);
    });
    dom.statusFilters.querySelectorAll(".status-pill").forEach((btn, idx) => {
      btn.classList.toggle("active", idx === 0);
    });
    renderBookings();
  });

  dom.loadSampleBtn.addEventListener("click", () => {
    state.bookings = [...SAMPLE_BOOKINGS];
    state.totalBudget = 2500;
    saveState();
    resetForm();
    renderAll();
    showToast("Sample trip loaded");
  });

  dom.exportCsvBtn.addEventListener("click", exportToCsv);

  dom.toggleAnalysisBtn.addEventListener("click", () => {
    const isHidden = dom.domAnalysisPanel.classList.toggle("hidden");
    dom.toggleAnalysisBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  dom.closeAnalysisBtn.addEventListener("click", () => {
    dom.domAnalysisPanel.classList.add("hidden");
    dom.toggleAnalysisBtn.setAttribute("aria-expanded", "false");
  });
}

// Initialize application
loadState();
bindEvents();
renderAll();
