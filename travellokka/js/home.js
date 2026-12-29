/**
 * TravelLokka — Home Page Controller (FR-01)
 */
document.addEventListener('DOMContentLoaded', () => {
  TravelUI.renderNavbar('home');
  TravelUI.renderFooter();

  const destinations = TravelStore.getDestinations();
  const packages = TravelStore.getPackages();
  const destinationsMap = TravelUI.buildDestinationsMap();

  // Hero dynamic counts
  const destCountEl = document.getElementById('stat-destinations');
  const pkgCountEl = document.getElementById('stat-packages');
  if (destCountEl) destCountEl.textContent = `${destinations.length}+`;
  if (pkgCountEl) pkgCountEl.textContent = `${packages.length}`;

  // Featured destinations (up to 3)
  const featuredDestGrid = document.getElementById('featured-destinations-grid');
  if (featuredDestGrid) {
    const featuredDests = destinations.filter((d) => d.featured).slice(0, 3);
    const listToShow = featuredDests.length ? featuredDests : destinations.slice(0, 3);
    featuredDestGrid.innerHTML = listToShow.map(TravelUI.destinationCardHtml).join('');
  }

  // Featured packages (up to 3)
  const featuredPkgGrid = document.getElementById('featured-packages-grid');
  if (featuredPkgGrid) {
    const featuredPkgs = packages.filter((p) => p.featured).slice(0, 3);
    const listToShow = featuredPkgs.length ? featuredPkgs : packages.slice(0, 3);
    featuredPkgGrid.innerHTML = listToShow
      .map((pkg) => TravelUI.packageCardHtml(pkg, destinationsMap, false))
      .join('');
  }

  // Quick trip request bar dropdown
  const quickSelect = document.getElementById('quick-selection');
  if (quickSelect) {
    const destOptions = destinations
      .map(
        (d) =>
          `<option value="destination:${TravelUI.escapeHtml(d.id)}">${TravelUI.escapeHtml(d.name)}</option>`
      )
      .join('');
    const pkgOptions = packages
      .map(
        (p) =>
          `<option value="package:${TravelUI.escapeHtml(p.id)}">${TravelUI.escapeHtml(p.name)} (${TravelUI.formatCurrency(p.price)})</option>`
      )
      .join('');
    quickSelect.innerHTML = `
      <option value="">Choose a destination or package</option>
      <optgroup label="Tour Packages">${pkgOptions}</optgroup>
      <optgroup label="Destinations">${destOptions}</optgroup>
    `;
  }

  const quickDate = document.getElementById('quick-date');
  if (quickDate) {
    quickDate.min = new Date().toISOString().split('T')[0];
  }

  const quickForm = document.getElementById('quick-booking-form');
  if (quickForm) {
    quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      const sel = quickSelect ? quickSelect.value : '';
      if (sel.includes(':')) {
        const [type, id] = sel.split(':');
        params.set(type, id);
      }
      const dateVal = quickDate ? quickDate.value : '';
      if (dateVal) params.set('date', dateVal);
      const travellersVal = document.getElementById('quick-travellers')?.value;
      if (travellersVal) params.set('travellers', travellersVal);

      const query = params.toString();
      window.location.href = `booking.html${query ? '?' + query : ''}`;
    });
  }
});
