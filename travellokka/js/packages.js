/**
 * TravelLokka — Tour Packages Controller (FR-04)
 */
document.addEventListener('DOMContentLoaded', () => {
  TravelUI.renderNavbar('packages');
  TravelUI.renderFooter();

  const grid = document.getElementById('packages-grid');
  const countLabel = document.getElementById('packages-count');
  const emptyState = document.getElementById('packages-empty');
  const filterBar = document.getElementById('category-filters');
  const sortSelect = document.getElementById('package-sort');
  const resetBtn = document.getElementById('reset-pkg-filters');

  const allPackages = TravelStore.getPackages();
  const destinationsMap = TravelUI.buildDestinationsMap();
  let activeCategory = 'All';

  const modalEl = document.getElementById('packageDetailModal');
  const pkgModal = modalEl ? new bootstrap.Modal(modalEl) : null;

  // Build category pills dynamically
  const categories = ['All', ...new Set(allPackages.map((p) => p.category).filter(Boolean))];
  if (filterBar) {
    filterBar.innerHTML = categories
      .map(
        (cat) => `
        <button type="button"
                class="tl-filter-btn ${cat === activeCategory ? 'active' : ''}"
                data-category="${TravelUI.escapeHtml(cat)}">
          ${TravelUI.escapeHtml(cat)}
        </button>`
      )
      .join('');

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-category]');
      if (!btn) return;
      activeCategory = btn.getAttribute('data-category');
      filterBar.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  }

  function render() {
    let filtered = allPackages.filter(
      (p) => activeCategory === 'All' || p.category === activeCategory
    );

    const sortMode = sortSelect?.value || 'featured';
    filtered = [...filtered].sort((a, b) => {
      if (sortMode === 'price-asc') return Number(a.price) - Number(b.price);
      if (sortMode === 'price-desc') return Number(b.price) - Number(a.price);
      if (sortMode === 'duration-asc') return Number(a.days || 0) - Number(b.days || 0);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${allPackages.length} tour packages`;
    }

    if (!filtered.length) {
      grid.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');
    grid.innerHTML = filtered
      .map((pkg) => TravelUI.packageCardHtml(pkg, destinationsMap, true))
      .join('');
  }

  // Open Package Details modal (FR-04 / UC-02)
  if (grid) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-view-pkg');
      if (!btn || !pkgModal) return;
      const pkg = TravelStore.getPackageById(btn.getAttribute('data-pkg-id'));
      if (!pkg) return;
      const dest = destinationsMap[pkg.destinationId];

      document.getElementById('pkgModalLabel').textContent = pkg.name;
      document.getElementById('pkgModalBody').innerHTML = `
        <div class="row g-4">
          <div class="col-md-5">
            <img src="${TravelUI.escapeHtml(TravelUI.safeImage(pkg.image))}"
                 alt="${TravelUI.escapeHtml(pkg.name)}"
                 class="img-fluid rounded-4 w-100"
                 style="aspect-ratio: 4/3; object-fit: cover;"
                 onerror="this.src='${TravelUI.FALLBACK_IMAGE}'">
            <div class="mt-3 p-3 bg-sand rounded-3 border" style="border-color: var(--tl-border) !important;">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="small text-muted-tl">Estimated Price</span>
                <span class="fw-bold fs-4 text-teal">${TravelUI.formatCurrency(pkg.price)}</span>
              </div>
              <div class="small text-muted-tl">Per person &middot; ${TravelUI.escapeHtml(pkg.duration)}</div>
            </div>
          </div>
          <div class="col-md-7">
            <div class="d-flex flex-wrap gap-2 mb-3">
              <span class="tl-pill">${TravelUI.escapeHtml(pkg.category || 'Tour')}</span>
              <span class="tl-pill"><i class="bi bi-clock" aria-hidden="true"></i>${TravelUI.escapeHtml(pkg.duration)}</span>
              ${dest ? `<span class="tl-pill"><i class="bi bi-geo-alt" aria-hidden="true"></i>${TravelUI.escapeHtml(dest.name)}</span>` : ''}
            </div>
            <p class="text-muted-tl" style="line-height: 1.75;">${TravelUI.escapeHtml(pkg.shortDescription)}</p>
            <h4 class="h6 text-teal text-uppercase fw-bold mt-4 mb-2" style="letter-spacing:0.06em;">Included Services</h4>
            <ul class="list-unstyled d-grid gap-2 small mb-0">
              ${(pkg.inclusions || [])
                .map(
                  (inc) =>
                    `<li class="d-flex gap-2 align-items-start"><i class="bi bi-check-circle-fill text-sage mt-1" aria-hidden="true"></i><span>${TravelUI.escapeHtml(inc)}</span></li>`
                )
                .join('')}
            </ul>
            ${
              dest
                ? `<div class="mt-3 small"><a href="destination-details.html?id=${encodeURIComponent(dest.id)}" class="text-decoration-none fw-semibold"><i class="bi bi-arrow-up-right-square me-1" aria-hidden="true"></i>Explore ${TravelUI.escapeHtml(dest.name)} details</a></div>`
                : ''
            }
          </div>
        </div>
      `;
      const bookBtn = document.getElementById('pkgModalBookBtn');
      if (bookBtn) {
        bookBtn.href = `booking.html?package=${encodeURIComponent(pkg.id)}`;
      }
      pkgModal.show();
    });
  }

  if (sortSelect) sortSelect.addEventListener('change', render);
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeCategory = 'All';
      if (sortSelect) sortSelect.value = 'featured';
      if (filterBar) {
        filterBar.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-category') === 'All');
        });
      }
      render();
    });
  }

  render();
});
