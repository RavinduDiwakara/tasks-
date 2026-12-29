/**
 * TravelLokka — Administrator Portal Controller
 * SRS References: FR-10 (Login), FR-11 (Manage Destinations),
 *                 FR-12 (Manage Packages), FR-13 (Manage Enquiries),
 *                 NFR-04 (Security), NFR-06 (Reliability)
 */
document.addEventListener('DOMContentLoaded', () => {
  TravelUI.renderNavbar('admin');
  TravelUI.renderFooter();

  const loginSection = document.getElementById('admin-login-section');
  const dashboardSection = document.getElementById('admin-dashboard-section');
  const loginForm = document.getElementById('admin-login-form');
  const loginFeedback = document.getElementById('login-feedback');
  const usernameInput = document.getElementById('adm-username');
  const passwordInput = document.getElementById('adm-password');
  const togglePwdBtn = document.getElementById('toggle-pwd-btn');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const resetDemoBtn = document.getElementById('reset-demo-btn');

  // Modals
  const destModal = new bootstrap.Modal(document.getElementById('destinationModal'));
  const pkgModal = new bootstrap.Modal(document.getElementById('packageModal'));
  const confirmModal = new bootstrap.Modal(document.getElementById('confirmModal'));
  let pendingConfirmAction = null;

  // Populate image preset datalist
  const presetList = document.getElementById('image-preset-list');
  if (presetList) {
    presetList.innerHTML = TravelStore.IMAGE_PRESETS.map(
      (p) => `<option value="${TravelUI.escapeHtml(p.path)}">${TravelUI.escapeHtml(p.label)}</option>`
    ).join('');
  }

  function askConfirm(title, message, onConfirm) {
    document.getElementById('confirmModalLabel').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    pendingConfirmAction = onConfirm;
    confirmModal.show();
  }

  document.getElementById('confirmModalActionBtn').addEventListener('click', () => {
    confirmModal.hide();
    if (typeof pendingConfirmAction === 'function') {
      const fn = pendingConfirmAction;
      pendingConfirmAction = null;
      fn();
    }
  });

  // Password visibility toggle
  if (togglePwdBtn && passwordInput) {
    togglePwdBtn.addEventListener('click', () => {
      const isPwd = passwordInput.type === 'password';
      passwordInput.type = isPwd ? 'text' : 'password';
      togglePwdBtn.innerHTML = `<i class="bi bi-eye${isPwd ? '-slash' : ''}" aria-hidden="true"></i>`;
    });
  }

  function syncView() {
    const session = TravelStore.getAdminSession();
    if (session) {
      loginSection.classList.add('d-none');
      dashboardSection.classList.remove('d-none');
      document.getElementById('admin-display-name').textContent = session.displayName || session.username;
      renderAll();
    } else {
      dashboardSection.classList.add('d-none');
      loginSection.classList.remove('d-none');
    }
  }

  // Handle Admin Login (FR-10)
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginFeedback.innerHTML = '';

    const uValid = TravelUI.setFieldValidity(
      usernameInput,
      usernameInput.value.trim().length > 0,
      'Please enter your username or email.'
    );
    const pValid = TravelUI.setFieldValidity(
      passwordInput,
      passwordInput.value.length > 0,
      'Please enter your password.'
    );
    if (!uValid || !pValid) return;

    const result = await TravelStore.verifyAdmin(usernameInput.value, passwordInput.value);
    if (!result.ok) {
      loginFeedback.innerHTML = `
        <div class="alert alert-danger py-2 small rounded-3" role="alert">
          <i class="bi bi-shield-exclamation me-1" aria-hidden="true"></i>${TravelUI.escapeHtml(result.error)}
        </div>
      `;
      passwordInput.value = '';
      passwordInput.focus();
      return;
    }

    loginForm.reset();
    TravelUI.clearFormValidity(loginForm);
    TravelUI.showToast('Signed in to TravelLokka Admin.', 'success');
    syncView();
  });

  logoutBtn.addEventListener('click', () => {
    TravelStore.logoutAdmin();
    TravelUI.showToast('Signed out securely.', 'info');
    syncView();
  });

  resetDemoBtn.addEventListener('click', () => {
    askConfirm(
      'Reset Demo Data?',
      'This will restore the default destinations, tour packages, sample bookings, and enquiries.',
      () => {
        TravelStore.resetDemoData();
        renderAll();
        TravelUI.showToast('Demo data restored.', 'success');
      }
    );
  });

  function renderKPIs() {
    document.getElementById('kpi-destinations').textContent = TravelStore.getDestinations().length;
    document.getElementById('kpi-packages').textContent = TravelStore.getPackages().length;
    document.getElementById('kpi-bookings').textContent = TravelStore.getBookings().length;
    document.getElementById('kpi-enquiries').textContent = TravelStore.getEnquiries().length;
  }

  // --- FR-11: Destinations CRUD ---
  function renderDestinations() {
    const tbody = document.getElementById('admin-destinations-tbody');
    const list = TravelStore.getDestinations();

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted-tl py-4">No destinations yet. Click "Add Destination" to create one.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map(
        (d) => `
        <tr>
          <td><code class="small">${TravelUI.escapeHtml(d.id)}</code></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <img src="${TravelUI.escapeHtml(TravelUI.safeImage(d.image))}" alt="${TravelUI.escapeHtml(d.name)}" class="tl-thumb" onerror="this.src='${TravelUI.FALLBACK_IMAGE}'">
              <div>
                <div class="fw-semibold text-teal">${TravelUI.escapeHtml(d.name)}</div>
                <div class="small text-muted-tl">${TravelUI.escapeHtml(d.location)}</div>
              </div>
            </div>
          </td>
          <td><span class="tl-pill">${TravelUI.escapeHtml(d.region)}</span></td>
          <td class="small text-muted-tl">${TravelUI.escapeHtml(d.bestTime || 'Year-round')}</td>
          <td>${d.featured ? '<span class="badge rounded-pill text-bg-warning">Featured</span>' : '<span class="small text-muted-tl">Standard</span>'}</td>
          <td class="text-end text-nowrap">
            <a href="destination-details.html?id=${encodeURIComponent(d.id)}" class="btn btn-sm btn-outline-secondary" title="Preview public page" aria-label="View ${TravelUI.escapeHtml(d.name)}"><i class="bi bi-eye"></i></a>
            <button type="button" class="btn btn-sm btn-outline-primary js-edit-dest" data-id="${TravelUI.escapeHtml(d.id)}" aria-label="Edit ${TravelUI.escapeHtml(d.name)}"><i class="bi bi-pencil"></i></button>
            <button type="button" class="btn btn-sm btn-outline-danger js-del-dest" data-id="${TravelUI.escapeHtml(d.id)}" aria-label="Delete ${TravelUI.escapeHtml(d.name)}"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`
      )
      .join('');
  }

  document.getElementById('add-destination-btn').addEventListener('click', () => {
    const form = document.getElementById('destination-form');
    form.reset();
    TravelUI.clearFormValidity(form);
    document.getElementById('dest-id').value = '';
    document.getElementById('dest-image').value = 'assets/images/dest-sigiriya.jpg';
    document.getElementById('destinationModalLabel').textContent = 'Add Destination';
    destModal.show();
  });

  document.getElementById('admin-destinations-tbody').addEventListener('click', (e) => {
    const editBtn = e.target.closest('.js-edit-dest');
    const delBtn = e.target.closest('.js-del-dest');

    if (editBtn) {
      const dest = TravelStore.getDestinationById(editBtn.dataset.id);
      if (!dest) return;
      const form = document.getElementById('destination-form');
      TravelUI.clearFormValidity(form);
      document.getElementById('dest-id').value = dest.id;
      document.getElementById('dest-name').value = dest.name;
      document.getElementById('dest-location').value = dest.location;
      document.getElementById('dest-region').value = dest.region || 'Cultural';
      document.getElementById('dest-bestTime').value = dest.bestTime || '';
      document.getElementById('dest-days').value = dest.recommendedDays || '';
      document.getElementById('dest-image').value = dest.image || '';
      document.getElementById('dest-featured').checked = Boolean(dest.featured);
      document.getElementById('dest-short').value = dest.shortDescription || '';
      document.getElementById('dest-desc').value = dest.description || '';
      document.getElementById('dest-highlights').value = (dest.highlights || []).join('\n');
      document.getElementById('destinationModalLabel').textContent = `Edit ${dest.name}`;
      destModal.show();
    }

    if (delBtn) {
      const dest = TravelStore.getDestinationById(delBtn.dataset.id);
      if (!dest) return;
      askConfirm(
        'Delete Destination?',
        `Remove "${dest.name}" from the website catalog? This cannot be undone.`,
        () => {
          TravelStore.deleteDestination(dest.id);
          renderAll();
          TravelUI.showToast(`Deleted destination "${dest.name}".`, 'warning');
        }
      );
    }
  });

  document.getElementById('destination-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('dest-name');
    const locEl = document.getElementById('dest-location');
    const imgEl = document.getElementById('dest-image');
    const shortEl = document.getElementById('dest-short');

    const ok = [
      TravelUI.setFieldValidity(nameEl, nameEl.value.trim().length >= 2, 'Enter a destination name.'),
      TravelUI.setFieldValidity(locEl, locEl.value.trim().length >= 2, 'Enter a location.'),
      TravelUI.setFieldValidity(imgEl, imgEl.value.trim().length > 0, 'Provide an image path or URL.'),
      TravelUI.setFieldValidity(shortEl, shortEl.value.trim().length >= 10, 'Provide a short summary (10+ chars).'),
    ].every(Boolean);
    if (!ok) return;

    const highlights = document
      .getElementById('dest-highlights')
      .value.split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      id: document.getElementById('dest-id').value || undefined,
      name: nameEl.value.trim(),
      location: locEl.value.trim(),
      region: document.getElementById('dest-region').value,
      bestTime: document.getElementById('dest-bestTime').value.trim() || 'Year-round',
      recommendedDays: document.getElementById('dest-days').value.trim() || '1 – 2 Days',
      image: imgEl.value.trim(),
      featured: document.getElementById('dest-featured').checked,
      shortDescription: shortEl.value.trim(),
      description: document.getElementById('dest-desc').value.trim() || shortEl.value.trim(),
      highlights,
    };

    const { isNew } = TravelStore.saveDestination(payload);
    destModal.hide();
    renderAll();
    TravelUI.showToast(isNew ? 'Destination added.' : 'Destination updated.', 'success');
  });

  // --- FR-12: Tour Packages CRUD ---
  function populateDestDropdown() {
    const sel = document.getElementById('pkg-destination');
    sel.innerHTML = TravelStore.getDestinations()
      .map((d) => `<option value="${TravelUI.escapeHtml(d.id)}">${TravelUI.escapeHtml(d.name)}</option>`)
      .join('');
  }

  function renderPackages() {
    const tbody = document.getElementById('admin-packages-tbody');
    const list = TravelStore.getPackages();
    const destMap = TravelUI.buildDestinationsMap();

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted-tl py-4">No packages yet. Click "Add Package" to create one.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map((p) => {
        const dest = destMap[p.destinationId];
        return `
        <tr>
          <td><code class="small">${TravelUI.escapeHtml(p.id)}</code></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <img src="${TravelUI.escapeHtml(TravelUI.safeImage(p.image))}" alt="${TravelUI.escapeHtml(p.name)}" class="tl-thumb" onerror="this.src='${TravelUI.FALLBACK_IMAGE}'">
              <div>
                <div class="fw-semibold text-teal">${TravelUI.escapeHtml(p.name)}</div>
                <div class="small text-muted-tl">${dest ? TravelUI.escapeHtml(dest.name) : 'Unlinked'}</div>
              </div>
            </div>
          </td>
          <td class="small">${TravelUI.escapeHtml(p.duration)}</td>
          <td class="fw-bold text-teal">${TravelUI.formatCurrency(p.price)}</td>
          <td><span class="tl-pill">${TravelUI.escapeHtml(p.category || 'Tour')}</span></td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-outline-primary js-edit-pkg" data-id="${TravelUI.escapeHtml(p.id)}" aria-label="Edit ${TravelUI.escapeHtml(p.name)}"><i class="bi bi-pencil"></i></button>
            <button type="button" class="btn btn-sm btn-outline-danger js-del-pkg" data-id="${TravelUI.escapeHtml(p.id)}" aria-label="Delete ${TravelUI.escapeHtml(p.name)}"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`;
      })
      .join('');
  }

  document.getElementById('add-package-btn').addEventListener('click', () => {
    populateDestDropdown();
    const form = document.getElementById('package-form');
    form.reset();
    TravelUI.clearFormValidity(form);
    document.getElementById('pkg-id').value = '';
    document.getElementById('pkg-image').value = 'assets/images/dest-ella.jpg';
    document.getElementById('packageModalLabel').textContent = 'Add Tour Package';
    pkgModal.show();
  });

  document.getElementById('admin-packages-tbody').addEventListener('click', (e) => {
    const editBtn = e.target.closest('.js-edit-pkg');
    const delBtn = e.target.closest('.js-del-pkg');

    if (editBtn) {
      populateDestDropdown();
      const pkg = TravelStore.getPackageById(editBtn.dataset.id);
      if (!pkg) return;
      const form = document.getElementById('package-form');
      TravelUI.clearFormValidity(form);
      document.getElementById('pkg-id').value = pkg.id;
      document.getElementById('pkg-name').value = pkg.name;
      document.getElementById('pkg-destination').value = pkg.destinationId || '';
      document.getElementById('pkg-duration').value = pkg.duration || '';
      document.getElementById('pkg-days').value = pkg.days || 3;
      document.getElementById('pkg-price').value = pkg.price || '';
      document.getElementById('pkg-category').value = pkg.category || 'Cultural';
      document.getElementById('pkg-image').value = pkg.image || '';
      document.getElementById('pkg-featured').checked = Boolean(pkg.featured);
      document.getElementById('pkg-short').value = pkg.shortDescription || '';
      document.getElementById('pkg-inclusions').value = (pkg.inclusions || []).join('\n');
      document.getElementById('packageModalLabel').textContent = `Edit ${pkg.name}`;
      pkgModal.show();
    }

    if (delBtn) {
      const pkg = TravelStore.getPackageById(delBtn.dataset.id);
      if (!pkg) return;
      askConfirm(
        'Delete Tour Package?',
        `Remove "${pkg.name}" from the website catalog? This cannot be undone.`,
        () => {
          TravelStore.deletePackage(pkg.id);
          renderAll();
          TravelUI.showToast(`Deleted package "${pkg.name}".`, 'warning');
        }
      );
    }
  });

  document.getElementById('package-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('pkg-name');
    const durEl = document.getElementById('pkg-duration');
    const priceEl = document.getElementById('pkg-price');
    const imgEl = document.getElementById('pkg-image');
    const shortEl = document.getElementById('pkg-short');

    const ok = [
      TravelUI.setFieldValidity(nameEl, nameEl.value.trim().length >= 2, 'Enter a package name.'),
      TravelUI.setFieldValidity(durEl, durEl.value.trim().length >= 2, 'Enter a duration label.'),
      TravelUI.setFieldValidity(priceEl, Number(priceEl.value) > 0, 'Enter a price greater than 0.'),
      TravelUI.setFieldValidity(imgEl, imgEl.value.trim().length > 0, 'Provide an image path or URL.'),
      TravelUI.setFieldValidity(shortEl, shortEl.value.trim().length >= 10, 'Provide a description (10+ chars).'),
    ].every(Boolean);
    if (!ok) return;

    const inclusions = document
      .getElementById('pkg-inclusions')
      .value.split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      id: document.getElementById('pkg-id').value || undefined,
      name: nameEl.value.trim(),
      destinationId: document.getElementById('pkg-destination').value,
      duration: durEl.value.trim(),
      days: Number(document.getElementById('pkg-days').value) || 3,
      price: Number(priceEl.value),
      category: document.getElementById('pkg-category').value,
      image: imgEl.value.trim(),
      featured: document.getElementById('pkg-featured').checked,
      shortDescription: shortEl.value.trim(),
      inclusions,
    };

    const { isNew } = TravelStore.savePackage(payload);
    pkgModal.hide();
    renderAll();
    TravelUI.showToast(isNew ? 'Tour package added.' : 'Tour package updated.', 'success');
  });

  // --- FR-13: Booking Requests Management ---
  function renderBookings() {
    const tbody = document.getElementById('admin-bookings-tbody');
    const filter = document.getElementById('filter-bookings-status').value;
    const list = TravelStore.getBookings().filter((b) => filter === 'All' || b.status === filter);

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted-tl py-4">No booking requests match this filter.</td></tr>';
      return;
    }

    const statuses = ['New', 'In Review', 'Confirmed', 'Closed'];
    tbody.innerHTML = list
      .map(
        (b) => `
        <tr>
          <td>
            <code class="small fw-bold">${TravelUI.escapeHtml(b.id)}</code>
            <div class="small text-muted-tl">${TravelUI.formatDate(b.createdAt)}</div>
          </td>
          <td>
            <div class="fw-semibold text-teal">${TravelUI.escapeHtml(b.fullName)}</div>
            <div class="small text-muted-tl">${TravelUI.escapeHtml(b.email)}</div>
            <div class="small text-muted-tl">${TravelUI.escapeHtml(b.phone)}</div>
          </td>
          <td>
            <div class="fw-medium">${TravelUI.escapeHtml(b.selectionName)}</div>
            ${b.message ? `<div class="small text-muted-tl mt-1" style="max-width:260px;">&ldquo;${TravelUI.escapeHtml(b.message)}&rdquo;</div>` : ''}
          </td>
          <td class="small">
            <div><i class="bi bi-calendar3 me-1 text-coral" aria-hidden="true"></i>${TravelUI.formatDate(b.travelDate)}</div>
            <div><i class="bi bi-people me-1 text-sage" aria-hidden="true"></i>${TravelUI.escapeHtml(b.travellers)} traveller${Number(b.travellers) === 1 ? '' : 's'}</div>
          </td>
          <td>
            <span class="${TravelUI.statusBadgeClass(b.status)} mb-1">${TravelUI.escapeHtml(b.status)}</span>
            <select class="form-select form-select-sm js-booking-status" data-id="${TravelUI.escapeHtml(b.id)}" aria-label="Update status for ${TravelUI.escapeHtml(b.id)}" style="min-width:120px;">
              ${statuses.map((s) => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </td>
          <td class="text-end">
            <button type="button" class="btn btn-sm btn-outline-danger js-del-booking" data-id="${TravelUI.escapeHtml(b.id)}" aria-label="Delete booking ${TravelUI.escapeHtml(b.id)}"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`
      )
      .join('');
  }

  document.getElementById('filter-bookings-status').addEventListener('change', renderBookings);
  document.getElementById('admin-bookings-tbody').addEventListener('change', (e) => {
    const sel = e.target.closest('.js-booking-status');
    if (!sel) return;
    TravelStore.updateBookingStatus(sel.dataset.id, sel.value);
    renderBookings();
    TravelUI.showToast(`Booking ${sel.dataset.id} marked as ${sel.value}.`, 'success');
  });
  document.getElementById('admin-bookings-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('.js-del-booking');
    if (!btn) return;
    askConfirm(
      'Delete Booking Request?',
      `Delete booking request ${btn.dataset.id}?`,
      () => {
        TravelStore.deleteBooking(btn.dataset.id);
        renderAll();
        TravelUI.showToast(`Deleted booking ${btn.dataset.id}.`, 'warning');
      }
    );
  });

  // --- FR-13: Contact Enquiries Management ---
  function renderEnquiries() {
    const tbody = document.getElementById('admin-enquiries-tbody');
    const filter = document.getElementById('filter-enquiries-status').value;
    const list = TravelStore.getEnquiries().filter((q) => filter === 'All' || q.status === filter);

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted-tl py-4">No contact enquiries match this filter.</td></tr>';
      return;
    }

    const statuses = ['New', 'In Review', 'Replied', 'Closed'];
    tbody.innerHTML = list
      .map(
        (q) => `
        <tr>
          <td><code class="small fw-bold">${TravelUI.escapeHtml(q.id)}</code></td>
          <td>
            <div class="fw-semibold text-teal">${TravelUI.escapeHtml(q.name)}</div>
            <div class="small text-muted-tl">${TravelUI.escapeHtml(q.email)}</div>
          </td>
          <td>
            <div class="fw-medium">${TravelUI.escapeHtml(q.subject)}</div>
            <div class="small text-muted-tl mt-1" style="max-width:300px;">${TravelUI.escapeHtml(q.message)}</div>
          </td>
          <td class="small text-muted-tl text-nowrap">${TravelUI.formatDate(q.createdAt)}</td>
          <td>
            <span class="${TravelUI.statusBadgeClass(q.status)} mb-1">${TravelUI.escapeHtml(q.status)}</span>
            <select class="form-select form-select-sm js-enquiry-status" data-id="${TravelUI.escapeHtml(q.id)}" aria-label="Update status for ${TravelUI.escapeHtml(q.id)}" style="min-width:120px;">
              ${statuses.map((s) => `<option value="${s}" ${q.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </td>
          <td class="text-end">
            <button type="button" class="btn btn-sm btn-outline-danger js-del-enquiry" data-id="${TravelUI.escapeHtml(q.id)}" aria-label="Delete enquiry ${TravelUI.escapeHtml(q.id)}"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`
      )
      .join('');
  }

  document.getElementById('filter-enquiries-status').addEventListener('change', renderEnquiries);
  document.getElementById('admin-enquiries-tbody').addEventListener('change', (e) => {
    const sel = e.target.closest('.js-enquiry-status');
    if (!sel) return;
    TravelStore.updateEnquiryStatus(sel.dataset.id, sel.value);
    renderEnquiries();
    TravelUI.showToast(`Enquiry ${sel.dataset.id} marked as ${sel.value}.`, 'success');
  });
  document.getElementById('admin-enquiries-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('.js-del-enquiry');
    if (!btn) return;
    askConfirm(
      'Delete Contact Enquiry?',
      `Delete enquiry ${btn.dataset.id}?`,
      () => {
        TravelStore.deleteEnquiry(btn.dataset.id);
        renderAll();
        TravelUI.showToast(`Deleted enquiry ${btn.dataset.id}.`, 'warning');
      }
    );
  });

  function renderAll() {
    renderKPIs();
    renderDestinations();
    renderPackages();
    renderBookings();
    renderEnquiries();
  }

  syncView();
});
