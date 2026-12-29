/**
 * TravelLokka — Destinations Directory Controller (FR-02)
 */
document.addEventListener('DOMContentLoaded', () => {
  TravelUI.renderNavbar('destinations');
  TravelUI.renderFooter();

  const grid = document.getElementById('destinations-grid');
  const countLabel = document.getElementById('destinations-count');
  const emptyState = document.getElementById('destinations-empty');
  const filterBar = document.getElementById('region-filters');
  const searchInput = document.getElementById('destination-search');
  const resetBtn = document.getElementById('reset-dest-filters');

  let activeRegion = 'All';
  const allDestinations = TravelStore.getDestinations();

  // Build unique regions dynamically so admin-added regions appear automatically
  const regions = ['All', ...new Set(allDestinations.map((d) => d.region).filter(Boolean))];
  if (filterBar) {
    filterBar.innerHTML = regions
      .map(
        (region) => `
        <button type="button"
                class="tl-filter-btn ${region === activeRegion ? 'active' : ''}"
                data-region="${TravelUI.escapeHtml(region)}">
          ${TravelUI.escapeHtml(region)}
        </button>`
      )
      .join('');

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-region]');
      if (!btn) return;
      activeRegion = btn.getAttribute('data-region');
      filterBar.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  }

  function render() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const filtered = allDestinations.filter((d) => {
      const matchesRegion = activeRegion === 'All' || d.region === activeRegion;
      const matchesQuery =
        !query ||
        d.name.toLowerCase().includes(query) ||
        d.location.toLowerCase().includes(query) ||
        (d.shortDescription || '').toLowerCase().includes(query) ||
        (d.region || '').toLowerCase().includes(query);
      return matchesRegion && matchesQuery;
    });

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${allDestinations.length} destinations`;
    }

    if (!filtered.length) {
      grid.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');
    grid.innerHTML = filtered.map(TravelUI.destinationCardHtml).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', render);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeRegion = 'All';
      if (searchInput) searchInput.value = '';
      if (filterBar) {
        filterBar.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-region') === 'All');
        });
      }
      render();
    });
  }

  render();
});
