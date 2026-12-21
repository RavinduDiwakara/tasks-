// Simple driver fee per day
const DRIVER_FEE = 4500;


// 1. Set today's default dates when the page loads
window.onload = function () {
    let today = new Date();
    let tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    document.getElementById("pickup").value = formatDate(today);
    document.getElementById("returnDate").value = formatDate(tomorrow);

    calculateTotal();
};


// Helper: turn a Date into "YYYY-MM-DD"
function formatDate(date) {
    return date.toISOString().split("T")[0];
}


// 2. When user clicks "Book Now" on a car card
function selectCar(carName) {
    document.getElementById("car").value = carName;
    calculateTotal();

    // Scroll smoothly down to the booking form
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
}


// 3. Calculate total rental price live
function calculateTotal() {
    let carSelect = document.getElementById("car");
    let selectedOption = carSelect.options[carSelect.selectedIndex];
    let pricePerDay = Number(selectedOption.getAttribute("data-price"));

    let service = document.getElementById("service").value;
    let pickup = document.getElementById("pickup").value;
    let returnDate = document.getElementById("returnDate").value;

    // Work out number of days between pickup and return
    let days = 1;
    if (pickup && returnDate) {
        let start = new Date(pickup);
        let end = new Date(returnDate);
        let diff = (end - start) / (1000 * 60 * 60 * 24);
        days = diff > 0 ? Math.round(diff) : 0;
    }

    let billDays = days > 0 ? days : 1;
    let driverCost = service === "With Driver" ? DRIVER_FEE * billDays : 0;
    let total = (pricePerDay * billDays) + driverCost;

    // Update the summary box
    document.getElementById("summaryCar").textContent = carSelect.value;
    document.getElementById("summaryDays").textContent = days > 0 ? billDays + " day(s)" : "Invalid dates";
    document.getElementById("summaryDriver").textContent = "LKR " + driverCost.toLocaleString();
    document.getElementById("summaryTotal").textContent = "LKR " + total.toLocaleString();
}


// 4. Submit Booking Form
function submitBooking(event) {
    event.preventDefault();

    let name = document.getElementById("name").value.trim();
    let car = document.getElementById("car").value;
    let pickup = document.getElementById("pickup").value;
    let returnDate = document.getElementById("returnDate").value;
    let msg = document.getElementById("bookingMsg");

    if (returnDate <= pickup) {
        msg.className = "alert alert-danger mt-3";
        msg.textContent = "Return date must be after the pick-up date!";
        return;
    }

    let total = document.getElementById("summaryTotal").textContent;
    msg.className = "alert alert-success mt-3";
    msg.textContent = "Booking submitted! Customer: " + name + " | Car: " + car + " | Estimated Total: " + total;
}


// 5. Submit Contact Form
function submitContact(event) {
    event.preventDefault();

    let name = document.getElementById("contactName").value.trim();
    let msg = document.getElementById("contactMsg");

    msg.className = "alert alert-success mt-3";
    msg.textContent = "Thank you, " + name + "! Your message has been sent.";

    document.getElementById("contactForm").reset();
}


// 6. Simple Navbar Search for Cars
function searchCars(event) {
    event.preventDefault();

    let keyword = document.getElementById("searchInput").value.toLowerCase().trim();
    let cards = document.querySelectorAll(".car-item");
    let foundCount = 0;

    cards.forEach(function (card) {
        let name = card.getAttribute("data-name");
        if (name.includes(keyword)) {
            card.style.display = "block";
            foundCount++;
        } else {
            card.style.display = "none";
        }
    });

    document.getElementById("noResultMsg").classList.toggle("d-none", foundCount > 0);
    document.getElementById("cars").scrollIntoView({ behavior: "smooth" });
}


// 7. Reset Search
function resetSearch() {
    document.getElementById("searchInput").value = "";
    document.querySelectorAll(".car-item").forEach(function (card) {
        card.style.display = "block";
    });
    document.getElementById("noResultMsg").classList.add("d-none");
}
