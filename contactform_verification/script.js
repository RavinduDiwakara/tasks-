
const contactForm = document.getElementById("contactForm");

const verificationCode = document.getElementById("verificationCode");
const refreshCode = document.getElementById("refreshCode");
const formMessage = document.getElementById("formMessage");

let generatedCode;

// Generate random four-digit verification code
function generateCode() {

    generatedCode = Math.floor(Math.random() * 9000) + 1000;

    verificationCode.textContent = generatedCode;
}

// Generate code when page loads
generateCode();

// Refresh verification code
refreshCode.addEventListener("click", generateCode);

// Form submission
contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    const userCode = document.getElementById("userCode").value.trim();

    // Check empty fields
    if (!name || !email || !phone || !subject || !message) {

        showMessage("Please fill in all fields.", "danger");
        return;
    }

    // Validate mobile number
    const phonePattern = /^(?:\+94|0)7[0-8][0-9]{7}$/;

    if (!phonePattern.test(phone)) {

        showMessage("Please enter a valid Sri Lankan mobile number.", "danger");
        return;
    }

    // Validate verification code
    if (userCode !== String(generatedCode)) {

        showMessage("Invalid verification code. Please try again.", "danger");

        generateCode();

        document.getElementById("userCode").value = "";

        return;
    }

    // Successful validation
    showMessage(
        "Your message has been validated successfully!",
        "success"
    );

    contactForm.reset();

    generateCode();

});

// Display messages
function showMessage(message, type) {

    formMessage.innerHTML = `
        <div class="alert alert-${type}" role="alert">
            ${message}
        </div>
    `;
}
