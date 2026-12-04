# Booking & Budget Planner

An interactive, responsive **Booking & Budget Planner** web application built with semantic **HTML5**, modern **CSS3**, and modular vanilla **JavaScript (ES6+) & DOM manipulation**. Designed with a deep espresso dark brown (`#1C1310` / `#261A16`) and warm cream (`#FAF7F2`) high-contrast palette accented with bronze (`#C69663`).

---

## Features

- **Real-Time Budget Telemetry**: Dynamically computes **Total Planned Spend**, **Confirmed Spend**, **Remaining Balance** (with automatic over-budget warning states), and a live **Budget Utilization** progress bar.
- **Full Booking CRUD**: Add, edit, delete, and cycle booking statuses (`Pending` → `Confirmed` → `Wishlist`) directly in the DOM without page reloads.
- **Multi-Criteria Filtering & Sorting**: Search across titles, vendors, and notes; filter simultaneously by category and status pills; sort by date or cost.
- **Client-Side Persistence & CSV Export**: Automatically saves budget and itinerary updates to `localStorage` and exports all bookings to a downloadable `.csv` file.
- **Built-in DOM & Architecture Analysis Drawer**: Interactive panel explaining the single-source-of-truth state pattern, event delegation, and `DocumentFragment` rendering used in the app.
- **Responsive Design**: Adapts seamlessly across desktop, tablet, and mobile viewports.

---

## Project Structure

```text
booking-budget-planner/
├── index.html   # Semantic HTML5 markup, accessible forms, summary strip, and DOM analysis drawer
├── styles.css   # Dark brown & light cream theme variables, layout grids, badges, and responsive rules
├── app.js       # State management, localStorage sync, DocumentFragment rendering, event delegation & CSV export
└── README.md    # Project documentation and setup instructions
```

---

## Architecture & DOM Manipulation Highlights

1. **Single Source of Truth**: Application state (`totalBudget`, `bookings`, and active `filters`) is maintained in a centralized JavaScript object and persisted to `localStorage`.
2. **Event Delegation**: A single click listener on `#bookingsList` inspects `data-action` and `data-id` attributes to handle status toggles, edits, and deletions without binding individual listeners to every card.
3. **Batched DOM Updates**: Filtered and sorted booking cards are assembled inside a `DocumentFragment` and committed via `replaceChildren()` to minimize layout thrashing.

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/booking-budget-planner.git
   cd booking-budget-planner
   ```

2. **Run locally**
   - Open `index.html` directly in your browser, **or**
   - Start a lightweight local server:
     ```bash
     python3 -m http.server 8080
     ```
     Then visit `http://localhost:8080`.

---

## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
