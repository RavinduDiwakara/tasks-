/**
 * TravelLokka — Booking Request Controller
 * SRS References: FR-05, FR-06, FR-07, Section 3.1, UC-03, NFR-05, NFR-06, NFR-10
 */
document.addEventListener('DOMContentLoaded', () => {
  TravelUI.renderNavbar('booking');
  TravelUI.renderFooter();

  const form = document.getElementById('booking-form');
  const fullNameInput = document.getElementById('bk-fullName');
  const emailInput = document.getElementById('bk-email');
  const phoneInput = document.getElementById('bk-phone');
  const selectionInput = document.getElementById('bk-selection');
  const travelDateInput = document.getElementById('bk-date');
  const travellersInput = document.getElementById('bk-travellers');
  const messageInput = document.getElementById('bk-message');
  const feedbackArea = document.getElementById('booking-feedback');
  const summaryCard = document.getElementById('selection-preview');

  const destinations = TravelStore.getDestinations();
  const packages = TravelStore.getPackages();

  // Restrict date picker to today or future
  const todayStr = new Date().toISOString().split('T')[0];
  if (travelDateInput) travelDateInput.min = todayStr;

  // Populate dropdown dynamically from store so admin edits show immediately
  if (selectionInput) {
    const pkgOpts = packages
      .map(
        (p) =>
          `<option value="package:${TravelUI.escapeHtml(p.id)}">${TravelUI.escapeHtml(p.name)} — ${TravelUI.escapeHtml(p.duration)} (${TravelUI.formatCurrency(p.price)})</option>`
      )
      .join('');
    const destOpts = destinations
      .map(
        (d) =>
          `<option value="destination:${TravelUI.escapeHtml(d.id)}">${TravelUI.escapeHtml(d.name)} (${TravelUI.escapeHtml(d.region)})</option>`
      )
      .join('');

    selectionInput.innerHTML = `
      <option value="">-- Select a tour package or destination --</option>
      <optgroup label="Tour Packages">${pkgOpts}</optgroup>
      <optgroup label="Destinations">${destOpts}</optgroup>
      <option value="custom:trip">Custom Multi-Destination Sri Lanka Trip</option>
    `;
  }

  function updatePreview() {
    if (!summaryCard || !selectionInput) return;
    const val = selectionInput.value;
    if (!val || val === 'custom:trip') {
      summaryCard.innerHTML = `
        <div class="text-center py-3">
          <i class="bi bi-map fs-1 text-sage d-block mb-2" aria-hidden="true"></i>
          <h4 class="h6 text-teal mb-1">${val === 'custom:trip' ? 'Custom Sri Lanka Itinerary' : 'No specific tour selected yet'}</h4>
          <p class="small text-muted-tl mb-0">Pick a package or destination to see its summary here, or request a tailor-made trip.</p>
        </div>
      `;
      return;
    }

    const [type, id] = val.split(':');
    if (type === 'package') {
      const pkg = TravelStore.getPackageById(id);
      if (!pkg) return;
      const count = Math.max(1, parseInt(travellersInput?.value || '1', 10) || 1);
      const estTotal = Number(pkg.price) * count;
      summaryCard.innerHTML = `
        <img src="${TravelUI.escapeHtml(TravelUI.safeImage(pkg.image))}"
             alt="${TravelUI.escapeHtml(pkg.name)}"
             class="img-fluid rounded-3 mb-3 w-100"
             style="aspect-ratio: 16/10; object-fit: cover;"
             onerror="this.src='${TravelUI.FALLBACK_IMAGE}'">
        <span class="tl-pill mb-2">Tour Package</span>
        <h4 class="h5 text-teal mb-1">${TravelUI.escapeHtml(pkg.name)}</h4>
        <div class="small text-muted-tl mb-2"><i class="bi bi-clock me-1" aria-hidden="true"></i>${TravelUI.escapeHtml(pkg.duration)}</div>
        <div class="d-flex justify-content-between align-items-center pt-2 mt-2 border-top small">
          <span>Est. for ${count} ${count === 1 ? 'traveller' : 'travellers'}</span>
          <strong class="fs-5 text-teal">${TravelUI.formatCurrency(estTotal)}</strong>
        </div>
        <div class="small text-muted-tl mt-1">*Estimate only — no payment is taken online.</div>
      `;
    } else if (type === 'destination') {
      const dest = TravelStore.getDestinationById(id);
      if (!dest) return;
      summaryCard.innerHTML = `
        <img src="${TravelUI.escapeHtml(TravelUI.safeImage(dest.image))}"
             alt="${TravelUI.escapeHtml(dest.name)}"
             class="img-fluid rounded-3 mb-3 w-100"
             style="aspect-ratio: 16/10; object-fit: cover;"
             onerror="this.src='${TravelUI.FALLBACK_IMAGE}'">
        <span class="tl-pill mb-2">${TravelUI.escapeHtml(dest.region || 'Destination')}</span>
        <h4 class="h5 text-teal mb-1">${TravelUI.escapeHtml(dest.name)}</h4>
        <div class="small text-muted-tl mb-2"><i class="bi bi-geo-alt me-1" aria-hidden="true"></i>${TravelUI.escapeHtml(dest.location)}</div>
        <p class="small text-muted-tl mb-0">${TravelUI.escapeHtml(dest.shortDescription)}</p>
      `;
    }
  }

  // Pre-fill from URL query parameters (e.g. from destination detail, package card, or home quick bar)
  const params = new URLSearchParams(window.location.search);
  const pkgParam = params.get('package');
  const destParam = params.get('destination');
  const dateParam = params.get('date');
  const travellersParam = params.get('travellers');

  if (pkgParam && selectionInput) selectionInput.value = `package:${pkgParam}`;
  else if (destParam && selectionInput) selectionInput.value = `destination:${destParam}`;
  if (dateParam && travelDateInput && dateParam >= todayStr) travelDateInput.value = dateParam;
  if (travellersParam && travellersInput) travellersInput.value = travellersParam;

  if (selectionInput) selectionInput.addEventListener('change', updatePreview);
  if (travellersInput) travellersInput.addEventListener('input', updatePreview);
  updatePreview();

  function validateField(field) {
    const val = (field.value || '').trim();
    switch (field.id) {
      case 'bk-fullName':
        return TravelUI.setFieldValidity(
          field,
          val.length >= 2,
          'Please enter your full name (at least 2 characters).'
        );
      case 'bk-email':
        return TravelUI.setFieldValidity(
          field,
          TravelUI.isValidEmail(val),
          'Please enter a valid email address (e.g. name@example.com).'
        );
      case 'bk-phone':
        return TravelUI.setFieldValidity(
          field,
          TravelUI.isValidPhone(val),
          'Please enter a valid contact number (7 to 15 digits).'
        );
      case 'bk-selection':
        return TravelUI.setFieldValidity(
          field,
          val !== '',
          'Please choose a destination, tour package, or custom trip.'
        );
      case 'bk-date':
        if (!val) {
          field.classList.remove('is-invalid', 'is-valid');
          return true;
        }
        return TravelUI.setFieldValidity(
          field,
          val >= todayStr,
          'Preferred travel date cannot be in the past.'
        );
      case 'bk-travellers': {
        if (!val) {
          field.classList.remove('is-invalid', 'is-valid');
          return true;
        }
        const n = Number(val);
        return TravelUI.setFieldValidity(
          field,
          Number.isInteger(n) && n >= 1 && n <= 30,
          'Number of travellers must be between 1 and 30.'
        );
      }
      default:
        return true;
    }
  }

  [fullNameInput, emailInput, phoneInput, selectionInput, travelDateInput, travellersInput]
    .filter(Boolean)
    .forEach((field) => {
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
        validateField(fullNameInput),
        validateField(emailInput),
        validateField(phoneInput),
        validateField(selectionInput),
        validateField(travelDateInput),
        validateField(travellersInput),
      ];

      if (results.includes(false)) {
        // NFR-06: Preserve all entered fields and show clear error summary
        feedbackArea.innerHTML = `
          <div class="alert alert-danger d-flex align-items-start gap-2 rounded-3" role="alert">
            <i class="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0" aria-hidden="true"></i>
            <div>
              <strong>Please review your details.</strong>
              <div class="small">Some required fields are missing or invalid. Your entered information has been kept so you can fix it quickly.</div>
            </div>
          </div>
        `;
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Resolve readable selection name
      let selectionType = 'Custom';
      let selectionName = 'Custom Multi-Destination Sri Lanka Trip';
      const [type, id] = selectionInput.value.split(':');
      if (type === 'package') {
        const pkg = TravelStore.getPackageById(id);
        selectionType = 'Package';
        selectionName = pkg ? pkg.name : id;
      } else if (type === 'destination') {
        const dest = TravelStore.getDestinationById(id);
        selectionType = 'Destination';
        selectionName = dest ? dest.name : id;
      }

      const { ok, record } = TravelStore.addBooking({
        fullName: fullNameInput.value,
        email: emailInput.value,
        phone: phoneInput.value,
        selectionType,
        selectionName,
        travelDate: travelDateInput.value,
        travellers: travellersInput.value || 1,
        message: messageInput.value,
      });

      if (!ok) {
        feedbackArea.innerHTML = `
          <div class="alert alert-danger d-flex align-items-start gap-2 rounded-3" role="alert">
            <i class="bi bi-x-circle-fill fs-5 flex-shrink-0" aria-hidden="true"></i>
            <div>
              <strong>Submission failed.</strong>
              <div class="small">We could not save your booking request in this browser. Please check storage permissions and try again. Your entries are still intact.</div>
            </div>
          </div>
        `;
        return;
      }

      feedbackArea.innerHTML = `
        <div class="alert alert-success border-0 shadow-sm rounded-4 p-4" role="status" aria-live="polite">
          <div class="d-flex align-items-start gap-3">
            <i class="bi bi-check-circle-fill fs-2 text-success flex-shrink-0" aria-hidden="true"></i>
            <div>
              <h4 class="h5 fw-bold mb-1">Booking Request Submitted!</h4>
              <p class="mb-2 small">
                Thank you, <strong>${TravelUI.escapeHtml(record.fullName)}</strong>. We have recorded your request for
                <strong>${TravelUI.escapeHtml(record.selectionName)}</strong>.
              </p>
              <div class="d-inline-block bg-white border rounded-pill px-3 py-1 small fw-bold text-teal mb-2">
                Reference ID: ${TravelUI.escapeHtml(record.id)}
              </div>
              <div class="small text-muted-tl">
                Our team will contact you at <strong>${TravelUI.escapeHtml(record.email)}</strong> within 1 business day. No online payment has been charged.
              </div>
            </div>
          </div>
        </div>
      `;

      form.reset();
      TravelUI.clearFormValidity(form);
      if (travellersInput) travellersInput.value = '2';
      updatePreview();
      TravelUI.showToast(`Booking request ${record.id} received!`, 'success');
      feedbackArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});
