// Simple driver fee per day
const DRIVER_FEE = 4500;


// 1. Initialize page-specific features when the page loads
document.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(window.location.search);

    // Booking page: set default dates and optional pre-selected car
    const pickupInput = document.getElementById("pickup");
    const returnInput = document.getElementById("returnDate");
    const carSelect = document.getElementById("car");

    if (pickupInput && returnInput && carSelect) {
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);

        pickupInput.value = formatDate(today);
        returnInput.value = formatDate(tomorrow);

        const requestedCar = params.get("car");
        if (requestedCar) {
            const hasOption = Array.from(carSelect.options).some(function (opt) {
                return opt.value === requestedCar;
            });
            if (hasOption) {
                carSelect.value = requestedCar;
            }
        }

        calculateTotal();
    }

    // Rent A Car page: apply search query if redirected from another page
    const searchQuery = params.get("search");
    const carItems = document.querySelectorAll(".car-item");
    if (searchQuery && carItems.length > 0) {
        const searchInput = document.getElementById("searchInput");
        if (searchInput) {
            searchInput.value = searchQuery;
        }
        filterCars(searchQuery);
    }
});


// Helper: turn a Date into "YYYY-MM-DD"
function formatDate(date) {
    return date.toISOString().split("T")[0];
}


// 2. When user clicks "Book Now" on a car card
function selectCar(carName) {
    const carSelect = document.getElementById("car");
    const bookingSection = document.getElementById("booking");

    if (carSelect && bookingSection) {
        carSelect.value = carName;
        calculateTotal();
        bookingSection.scrollIntoView({ behavior: "smooth" });
    } else {
        window.location.href = "booking.html?car=" + encodeURIComponent(carName);
    }
}


// 3. Calculate total rental price live
function calculateTotal() {
    const carSelect = document.getElementById("car");
    if (!carSelect) {
        return;
    }

    const selectedOption = carSelect.options[carSelect.selectedIndex];
    const pricePerDay = Number(selectedOption.getAttribute("data-price"));

    const service = document.getElementById("service").value;
    const pickup = document.getElementById("pickup").value;
    const returnDate = document.getElementById("returnDate").value;

    // Work out number of days between pickup and return
    let days = 1;
    if (pickup && returnDate) {
        const start = new Date(pickup);
        const end = new Date(returnDate);
        const diff = (end - start) / (1000 * 60 * 60 * 24);
        days = diff > 0 ? Math.round(diff) : 0;
    }

    const billDays = days > 0 ? days : 1;
    const driverCost = service === "With Driver" ? DRIVER_FEE * billDays : 0;
    const total = (pricePerDay * billDays) + driverCost;

    // Update the summary box
    document.getElementById("summaryCar").textContent = carSelect.value;
    document.getElementById("summaryDays").textContent = days > 0 ? billDays + " day(s)" : "Invalid dates";
    document.getElementById("summaryDriver").textContent = "LKR " + driverCost.toLocaleString();
    document.getElementById("summaryTotal").textContent = "LKR " + total.toLocaleString();
}


// 4. Submit Booking Form
function submitBooking(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const car = document.getElementById("car").value;
    const pickup = document.getElementById("pickup").value;
    const returnDate = document.getElementById("returnDate").value;
    const msg = document.getElementById("bookingMsg");

    if (returnDate <= pickup) {
        msg.className = "alert alert-danger mt-3";
        msg.textContent = "Return date must be after the pick-up date!";
        return;
    }

    const total = document.getElementById("summaryTotal").textContent;
    msg.className = "alert alert-success mt-3";
    msg.textContent = "Booking submitted! Customer: " + name + " | Car: " + car + " | Estimated Total: " + total;
}


// 5. Submit Contact Form
function submitContact(event) {
    event.preventDefault();

    const name = document.getElementById("contactName").value.trim();
    const msg = document.getElementById("contactMsg");

    msg.className = "alert alert-success mt-3";
    msg.textContent = "Thank you, " + name + "! Your message has been sent.";

    document.getElementById("contactForm").reset();
}


// Helper: filter car cards on the Rent A Car page
function filterCars(rawKeyword) {
    const keyword = rawKeyword.toLowerCase().trim();
    const cards = document.querySelectorAll(".car-item");
    let foundCount = 0;

    cards.forEach(function (card) {
        const name = card.getAttribute("data-name") || "";
        if (name.includes(keyword)) {
            card.style.display = "";
            foundCount++;
        } else {
            card.style.display = "none";
        }
    });

    const noResultMsg = document.getElementById("noResultMsg");
    if (noResultMsg) {
        noResultMsg.classList.toggle("d-none", foundCount > 0);
    }
}


// 6. Navbar Search for Cars (works from any page)
function searchCars(event) {
    event.preventDefault();

    const searchInput = document.getElementById("searchInput");
    const keyword = searchInput ? searchInput.value.trim() : "";
    const cards = document.querySelectorAll(".car-item");

    if (cards.length > 0) {
        filterCars(keyword);
        const carsSection = document.getElementById("cars");
        if (carsSection) {
            carsSection.scrollIntoView({ behavior: "smooth" });
        }
    } else if (keyword) {
        window.location.href = "Rent_a_car.html?search=" + encodeURIComponent(keyword);
    } else {
        window.location.href = "Rent_a_car.html";
    }
}


// 7. Reset Search
function resetSearch(event) {
    if (event) {
        event.preventDefault();
    }

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.value = "";
    }

    document.querySelectorAll(".car-item").forEach(function (card) {
        card.style.display = "";
    });

    const noResultMsg = document.getElementById("noResultMsg");
    if (noResultMsg) {
        noResultMsg.classList.add("d-none");
    }

    if (window.location.search && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname);
    }
}
