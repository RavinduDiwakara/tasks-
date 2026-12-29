# TravelLokka — Traveling Website

Academic Mini Project prepared according to the **Software Requirements Specification (SRS) – Traveling Website (Version 1.0)** by **Ravindu Diwakara**, University of Colombo.

## Tech Stack

- **HTML5** (semantic markup & accessible forms)
- **CSS3** (custom design tokens, responsive layout)
- **JavaScript (ES6+)** (modular client-side controllers & validation)
- **Bootstrap 5.3.3** & **Bootstrap Icons 1.11.3**

## Project Structure

```text
travellokka/
├── index.html                   # FR-01: Home page
├── destinations.html            # FR-02: Destinations directory (filter + search)
├── destination-details.html     # FR-03: Destination details (?id=DEST-01)
├── packages.html                # FR-04: Tour packages + details modal
├── booking.html                 # FR-05, FR-06, FR-07: Booking request form
├── contact.html                 # FR-08, FR-09, FR-06, FR-07: Contact info & enquiry form
├── admin.html                   # FR-10 to FR-13: Protected admin login & dashboard
├── README.md
├── js/                          # All JavaScript files
│   ├── store.js                 # Data layer, localStorage persistence & SHA-256 auth
│   ├── ui.js                    # Shared navbar/footer, XSS escaping, validation & toasts
│   ├── home.js
│   ├── destinations.js
│   ├── destination-details.js
│   ├── packages.js
│   ├── booking.js
│   ├── contact.js
│   └── admin.js
└── assets/
    ├── css/styles.css           # Custom Bootstrap 5 theme & responsive styles
    └── images/                  # Local high-resolution travel photography
```

## SRS Traceability Matrix

| SRS ID | Requirement | Implementation |
| --- | --- | --- |
| FR-01 | Home page | `index.html` + `js/home.js` |
| FR-02 | View destinations | `destinations.html` + `js/destinations.js` |
| FR-03 | Destination details | `destination-details.html` + `js/destination-details.js` |
| FR-04 | View tour packages | `packages.html` + `js/packages.js` |
| FR-05 | Booking request | `booking.html` + `js/booking.js` |
| FR-06 | Form validation | `booking.js`, `contact.js`, `admin.js`, `ui.js` |
| FR-07 | Submission feedback | Reference ID confirmation cards & inline error alerts |
| FR-08 | Contact information | `contact.html` + footer across all pages |
| FR-09 | Contact enquiry | `contact.html` + `js/contact.js` |
| FR-10 | Administrator login | `admin.html` + `store.js` (salted SHA-256 hash) |
| FR-11 | Manage destinations | Admin Dashboard → Destinations tab (Add / Edit / Delete) |
| FR-12 | Manage packages | Admin Dashboard → Tour Packages tab (Add / Edit / Delete) |
| FR-13 | Manage enquiries | Admin Dashboard → Booking Requests & Contact Enquiries tabs |

## Running the Project

Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari), or serve the folder with a lightweight static server (e.g. VS Code Live Server or `python -m http.server`).

## Demo Admin Credentials

- **URL:** `admin.html`
- **Username:** `admin` (or `admin@travellokka.lk`)
- **Password:** `Admin@123`

> **Academic Scope Note:** Per SRS Section 1.2, this website handles booking requests and enquiries without processing online payments. Because this is a pure frontend HTML/CSS/JS/Bootstrap project, records are stored in browser `localStorage` and administrator passwords are verified against a salted SHA-256 hash rather than plain text. For a live production deployment, connect the `TravelStore` methods to a secure HTTPS backend API and database.
