/**
 * TravelLokka — Shared UI Components & Helpers
 * SRS References:
 *  - FR-01 (Consistent navigation menu & branding)
 *  - FR-06 / NFR-05 (Validation helpers)
 *  - NFR-04 (XSS-safe HTML escaping)
 *  - NFR-09 (Accessible status announcements & labels)
 */

(function (window) {
  'use strict';

  const FALLBACK_IMAGE = 'assets/images/dest-sigiriya.jpg';

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  function formatDate(isoString) {
    if (!isoString) return 'Flexible';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return escapeHtml(isoString);
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function isValidPhone(phone) {
    const cleaned = String(phone || '').replace(/[\s\-()]/g, '');
    return /^\+?[0-9]{7,15}$/.test(cleaned);
  }

  function statusBadgeClass(status) {
    const key = String(status || 'New').toLowerCase().replace(/\s+/g, '-');
    return `status-badge status-${key}`;
  }

  function safeImage(src) {
    if (!src || typeof src !== 'string') return FALLBACK_IMAGE;
    return src.trim();
  }

  function setFieldValidity(input, isValid, message) {
    if (!input) return isValid;
    input.classList.remove('is-valid', 'is-invalid');
    input.classList.add(isValid ? 'is-valid' : 'is-invalid');
    input.setAttribute('aria-invalid', isValid ? 'false' : 'true');
    const feedback = input.parentElement.querySelector('.invalid-feedback');
    if (feedback && message) {
      feedback.textContent = message;
    }
    return isValid;
  }

  function clearFormValidity(form) {
    if (!form) return;
    form.querySelectorAll('.is-valid, .is-invalid').forEach((el) => {
      el.classList.remove('is-valid', 'is-invalid');
      el.removeAttribute('aria-invalid');
    });
  }

  function renderNavbar(activePage) {
    const host = document.getElementById('site-navbar');
    if (!host) return;

    const links = [
      { id: 'home', label: 'Home', href: 'index.html' },
      { id: 'destinations', label: 'Destinations', href: 'destinations.html' },
      { id: 'packages', label: 'Tour Packages', href: 'packages.html' },
      { id: 'contact', label: 'Contact', href: 'contact.html' },
    ];

    const navItems = links
      .map(
        (link) => `
        <li class="nav-item">
          <a class="nav-link ${activePage === link.id ? 'active' : ''}"
             href="${link.href}"
             ${activePage === link.id ? 'aria-current="page"' : ''}>
            ${link.label}
          </a>
        </li>`
      )
      .join('');

    host.innerHTML = `
      <a class="skip-link" href="#main-content">Skip to main content</a>
      <nav class="navbar navbar-expand-lg sticky-top tl-navbar" aria-label="Main navigation">
        <div class="container">
          <a class="tl-brand" href="index.html" aria-label="TravelLokka Home">
            <span class="tl-brand-mark" aria-hidden="true"><i class="bi bi-compass-fill"></i></span>
            <span>Travel<strong>Lokka</strong></span>
          </a>
          <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse"
                  data-bs-target="#tlNavbarMenu" aria-controls="tlNavbarMenu"
                  aria-expanded="false" aria-label="Toggle navigation menu">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="tlNavbarMenu">
            <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
              ${navItems}
            </ul>
            <div class="d-flex align-items-center gap-2">
              <a href="admin.html" class="btn btn-sm btn-outline-secondary rounded-pill px-3 ${activePage === 'admin' ? 'active' : ''}">
                <i class="bi bi-shield-lock me-1" aria-hidden="true"></i>Admin
              </a>
              <a href="booking.html" class="btn btn-sm btn-accent px-3">
                <i class="bi bi-calendar2-check me-1" aria-hidden="true"></i>Book Request
              </a>
            </div>
          </div>
        </div>
      </nav>
    `;

    const navEl = host.querySelector('.tl-navbar');
    const onScroll = () => {
      if (window.scrollY > 18) navEl.classList.add('scrolled');
      else navEl.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function renderFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;

    const year = new Date().getFullYear();
    host.innerHTML = `
      <footer class="tl-footer">
        <div class="container">
          <div class="row g-4 pb-4">
            <div class="col-lg-4">
              <a class="tl-brand text-white mb-3" href="index.html">
                <span class="tl-brand-mark" aria-hidden="true"><i class="bi bi-compass-fill"></i></span>
                <span>Travel<strong>Lokka</strong></span>
              </a>
              <p class="small mb-3" style="max-width: 320px; line-height: 1.7;">
                Curated Sri Lankan journeys across misty tea hills, UNESCO citadels, wild national parks, and golden southern bays.
              </p>
              <div class="d-flex gap-2">
                <a class="btn btn-sm btn-outline-light rounded-circle" href="contact.html" aria-label="Email TravelLokka"><i class="bi bi-envelope"></i></a>
                <a class="btn btn-sm btn-outline-light rounded-circle" href="contact.html" aria-label="Call TravelLokka"><i class="bi bi-telephone"></i></a>
                <a class="btn btn-sm btn-outline-light rounded-circle" href="destinations.html" aria-label="Explore destinations"><i class="bi bi-geo-alt"></i></a>
              </div>
            </div>
            <div class="col-6 col-lg-2">
              <h5>Explore</h5>
              <ul class="list-unstyled small d-grid gap-2">
                <li><a href="index.html">Home</a></li>
                <li><a href="destinations.html">Destinations</a></li>
                <li><a href="packages.html">Tour Packages</a></li>
                <li><a href="booking.html">Booking Request</a></li>
              </ul>
            </div>
            <div class="col-6 col-lg-3">
              <h5>Support &amp; Info</h5>
              <ul class="list-unstyled small d-grid gap-2">
                <li><a href="contact.html">Contact Us</a></li>
                <li><a href="booking.html">Request a Custom Trip</a></li>
                <li><a href="admin.html">Administrator Portal</a></li>
                <li><span class="text-white-50">Enquiry-based booking (no online payments)</span></li>
              </ul>
            </div>
            <div class="col-lg-3">
              <h5>Colombo Office</h5>
              <ul class="list-unstyled small d-grid gap-2">
                <li class="d-flex gap-2"><i class="bi bi-geo-alt-fill text-coral" aria-hidden="true"></i><span>No. 42, Galle Road, Colombo 03, Sri Lanka</span></li>
                <li class="d-flex gap-2"><i class="bi bi-telephone-fill text-coral" aria-hidden="true"></i><span>+94 11 234 5678</span></li>
                <li class="d-flex gap-2"><i class="bi bi-envelope-fill text-coral" aria-hidden="true"></i><span>hello@travellokka.lk</span></li>
                <li class="d-flex gap-2"><i class="bi bi-clock-fill text-coral" aria-hidden="true"></i><span>Mon – Sat: 8:30 AM – 6:30 PM</span></li>
              </ul>
            </div>
          </div>
          <hr class="tl-footer-divider my-3">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 small text-white-50">
            <div>&copy; ${year} TravelLokka. Prepared for University of Colombo Academic Mini Project.</div>
            <div>HTML5 &middot; CSS3 &middot; JavaScript &middot; Bootstrap 5</div>
          </div>
        </div>
      </footer>
    `;
  }

  function showToast(message, variant = 'success') {
    let container = document.getElementById('tl-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'tl-toast-container';
      container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      container.style.zIndex = '1090';
      document.body.appendChild(container);
    }

    const colorMap = {
      success: 'text-bg-success',
      danger: 'text-bg-danger',
      warning: 'text-bg-warning',
      info: 'text-bg-primary',
    };
    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center border-0 ${colorMap[variant] || colorMap.success}`;
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body fw-medium">${escapeHtml(message)}</div>
        <button type="button" class="btn-close ${variant === 'warning' ? '' : 'btn-close-white'} me-2 m-auto" data-bs-dismiss="toast" aria-label="Close notification"></button>
      </div>
    `;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl, { delay: 3600 });
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    toast.show();
  }

  function destinationCardHtml(dest) {
    return `
      <div class="col-md-6 col-lg-4">
        <article class="tl-card">
          <div class="tl-card-media">
            <img src="${escapeHtml(safeImage(dest.image))}"
                 alt="${escapeHtml(dest.name)} in ${escapeHtml(dest.location)}"
                 loading="lazy"
                 onerror="this.src='${FALLBACK_IMAGE}'">
            <span class="tl-card-badge">${escapeHtml(dest.region || 'Destination')}</span>
            ${dest.featured ? '<span class="tl-card-badge featured"><i class="bi bi-star-fill me-1" aria-hidden="true"></i>Featured</span>' : ''}
          </div>
          <div class="tl-card-body">
            <h3 class="tl-card-title">${escapeHtml(dest.name)}</h3>
            <div class="tl-card-meta">
              <i class="bi bi-geo-alt-fill text-coral" aria-hidden="true"></i>
              <span>${escapeHtml(dest.location)}</span>
            </div>
            <p class="tl-card-text">${escapeHtml(dest.shortDescription || dest.description)}</p>
            <div class="tl-card-footer-row">
              <span class="small text-muted-tl">
                <i class="bi bi-calendar3 me-1" aria-hidden="true"></i>${escapeHtml(dest.bestTime || 'Year-round')}
              </span>
              <a href="destination-details.html?id=${encodeURIComponent(dest.id)}" class="btn btn-sm btn-outline-teal">
                View Details <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i>
              </a>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function packageCardHtml(pkg, destinationsMap, showModalBtn = false) {
    const dest = destinationsMap ? destinationsMap[pkg.destinationId] : null;
    const previewInclusions = (pkg.inclusions || []).slice(0, 3);
    return `
      <div class="col-md-6 col-lg-4">
        <article class="tl-card">
          <div class="tl-card-media">
            <img src="${escapeHtml(safeImage(pkg.image))}"
                 alt="${escapeHtml(pkg.name)} tour package"
                 loading="lazy"
                 onerror="this.src='${FALLBACK_IMAGE}'">
            <span class="tl-card-badge"><i class="bi bi-clock me-1" aria-hidden="true"></i>${escapeHtml(pkg.duration)}</span>
            ${pkg.featured ? '<span class="tl-card-badge featured">Popular</span>' : ''}
          </div>
          <div class="tl-card-body">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="tl-pill">${escapeHtml(pkg.category || 'Tour')}</span>
              ${dest ? `<span class="small text-muted-tl"><i class="bi bi-pin-map me-1" aria-hidden="true"></i>${escapeHtml(dest.name.split('&')[0].trim())}</span>` : ''}
            </div>
            <h3 class="tl-card-title">${escapeHtml(pkg.name)}</h3>
            <p class="tl-card-text mb-3">${escapeHtml(pkg.shortDescription)}</p>
            <ul class="list-unstyled small text-muted-tl mb-3 d-grid gap-1">
              ${previewInclusions.map((inc) => `<li><i class="bi bi-check2-circle text-sage me-2" aria-hidden="true"></i>${escapeHtml(inc)}</li>`).join('')}
            </ul>
            <div class="tl-card-footer-row">
              <div class="tl-price">
                ${formatCurrency(pkg.price)}
                <small>per person (est.)</small>
              </div>
              <div class="d-flex gap-2">
                ${
                  showModalBtn
                    ? `<button type="button" class="btn btn-sm btn-outline-teal js-view-pkg" data-pkg-id="${escapeHtml(pkg.id)}">Details</button>`
                    : ''
                }
                <a href="booking.html?package=${encodeURIComponent(pkg.id)}" class="btn btn-sm btn-accent">
                  Request
                </a>
              </div>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function buildDestinationsMap() {
    const map = {};
    window.TravelStore.getDestinations().forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }

  window.TravelUI = {
    FALLBACK_IMAGE,
    escapeHtml,
    formatCurrency,
    formatDate,
    isValidEmail,
    isValidPhone,
    statusBadgeClass,
    safeImage,
    setFieldValidity,
    clearFormValidity,
    renderNavbar,
    renderFooter,
    showToast,
    destinationCardHtml,
    packageCardHtml,
    buildDestinationsMap,
  };
})(window);
