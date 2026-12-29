/**
 * TravelLokka — Contact Enquiry Controller
 * SRS References: FR-06, FR-07, FR-08, FR-09, Section 3.2, UC-04, NFR-05, NFR-06
 */
document.addEventListener('DOMContentLoaded', () => {
  TravelUI.renderNavbar('contact');
  TravelUI.renderFooter();

  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('ct-name');
  const emailInput = document.getElementById('ct-email');
  const subjectInput = document.getElementById('ct-subject');
  const messageInput = document.getElementById('ct-message');
  const feedbackArea = document.getElementById('contact-feedback');

  function validateField(field) {
    const val = (field.value || '').trim();
    switch (field.id) {
      case 'ct-name':
        return TravelUI.setFieldValidity(
          field,
          val.length >= 2,
          'Please enter your name (at least 2 characters).'
        );
      case 'ct-email':
        return TravelUI.setFieldValidity(
          field,
          TravelUI.isValidEmail(val),
          'Please enter a valid email address.'
        );
      case 'ct-subject':
        return TravelUI.setFieldValidity(
          field,
          val.length >= 3,
          'Please enter a brief subject (at least 3 characters).'
        );
      case 'ct-message':
        return TravelUI.setFieldValidity(
          field,
          val.length >= 10,
          'Please enter your enquiry message (at least 10 characters).'
        );
      default:
        return true;
    }
  }

  [nameInput, emailInput, subjectInput, messageInput].filter(Boolean).forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) validateField(field);
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      feedbackArea.innerHTML = '';

      const results = [
        validateField(nameInput),
        validateField(emailInput),
        validateField(subjectInput),
        validateField(messageInput),
      ];

      if (results.includes(false)) {
        feedbackArea.innerHTML = `
          <div class="alert alert-danger d-flex align-items-start gap-2 rounded-3" role="alert">
            <i class="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0" aria-hidden="true"></i>
            <div>
              <strong>Could not send enquiry.</strong>
              <div class="small">Please complete all required fields with valid information. Your message has been preserved.</div>
            </div>
          </div>
        `;
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const { ok, record } = TravelStore.addEnquiry({
        name: nameInput.value,
        email: emailInput.value,
        subject: subjectInput.value,
        message: messageInput.value,
      });

      if (!ok) {
        feedbackArea.innerHTML = `
          <div class="alert alert-danger rounded-3" role="alert">
            <strong>Submission failed.</strong> Please check browser storage settings and try again. Your message has not been lost.
          </div>
        `;
        return;
      }

      feedbackArea.innerHTML = `
        <div class="alert alert-success border-0 shadow-sm rounded-4 p-4" role="status" aria-live="polite">
          <div class="d-flex align-items-start gap-3">
            <i class="bi bi-check-circle-fill fs-3 text-success flex-shrink-0" aria-hidden="true"></i>
            <div>
              <h4 class="h5 fw-bold mb-1">Enquiry Sent Successfully!</h4>
              <p class="small mb-2">
                Thank you, <strong>${TravelUI.escapeHtml(record.name)}</strong>. Your message regarding
                &ldquo;${TravelUI.escapeHtml(record.subject)}&rdquo; has been received.
              </p>
              <span class="d-inline-block bg-white border rounded-pill px-3 py-1 small fw-bold text-teal">
                Enquiry ID: ${TravelUI.escapeHtml(record.id)}
              </span>
            </div>
          </div>
        </div>
      `;

      form.reset();
      TravelUI.clearFormValidity(form);
      TravelUI.showToast(`Enquiry ${record.id} submitted!`, 'success');
      feedbackArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});
