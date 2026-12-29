/**
 * TravelLokka — Destination Details Controller (FR-03)
 */
document.addEventListener('DOMContentLoaded', () => {
  TravelUI.renderNavbar('destinations');
  TravelUI.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const destId = params.get('id');
  const container = document.getElementById('destination-detail-root');
  const notFound = document.getElementById('destination-not-found');
  const breadcrumbName = document.getElementById('breadcrumb-dest-name');
  const headerTitle = document.getElementById('detail-header-title');
  const headerSubtitle = document.getElementById('detail-header-subtitle');

  const destination = destId ? TravelStore.getDestinationById(destId) : null;

  if (!destination) {
    if (container) container.classList.add('d-none');
    if (notFound) notFound.classList.remove('d-none');
    if (headerTitle) headerTitle.textContent = 'Destination Not Found';
    if (headerSubtitle) headerSubtitle.textContent = 'The destination you requested is unavailable or has been removed.';
    return;
  }

  document.title = `${destination.name} — TravelLokka`;
  if (breadcrumbName) breadcrumbName.textContent = destination.name;
  if (headerTitle) headerTitle.textContent = destination.name;
  if (headerSubtitle) headerSubtitle.textContent = destination.location;

  const relatedPackages = TravelStore.getPackagesByDestination(destination.id);
  const destinationsMap = TravelUI.buildDestinationsMap();
  const highlights = Array.isArray(destination.highlights) ? destination.highlights : [];

  container.innerHTML = `
    <div class="row g-5 align-items-start">
      <div class="col-lg-8">
        <div class="tl-detail-hero mb-4">
          <img src="${TravelUI.escapeHtml(TravelUI.safeImage(destination.image))}"
               alt="${TravelUI.escapeHtml(destination.name)} scenic view"
               onerror="this.src='${TravelUI.FALLBACK_IMAGE}'">
        </div>

        <div class="d-flex flex-wrap gap-2 mb-3">
          <span class="tl-pill"><i class="bi bi-compass" aria-hidden="true"></i>${TravelUI.escapeHtml(destination.region || 'Sri Lanka')}</span>
          ${destination.featured ? '<span class="tl-pill" style="background:#fff1e8;color:#b5471c;"><i class="bi bi-star-fill" aria-hidden="true"></i>Featured Destination</span>' : ''}
        </div>

        <h2 class="section-title mb-3">About ${TravelUI.escapeHtml(destination.name)}</h2>
        <p class="lead text-muted-tl fs-6 mb-4" style="line-height: 1.85;">
          ${TravelUI.escapeHtml(destination.description || destination.shortDescription)}
        </p>

        <div class="row g-3 mb-4">
          <div class="col-sm-4">
            <div class="tl-info-tile h-100">
              <small>Location</small>
              <strong>${TravelUI.escapeHtml(destination.location)}</strong>
            </div>
          </div>
          <div class="col-sm-4">
            <div class="tl-info-tile h-100">
              <small>Best Time to Visit</small>
              <strong>${TravelUI.escapeHtml(destination.bestTime || 'Year-round')}</strong>
            </div>
          </div>
          <div class="col-sm-4">
            <div class="tl-info-tile h-100">
              <small>Recommended Stay</small>
              <strong>${TravelUI.escapeHtml(destination.recommendedDays || '1 – 2 Days')}</strong>
            </div>
          </div>
        </div>

        ${
          highlights.length
            ? `
          <div class="p-4 bg-sand rounded-4 border" style="border-color: var(--tl-border) !important;">
            <h3 class="h5 text-teal mb-3"><i class="bi bi-stars text-coral me-2" aria-hidden="true"></i>Top Experiences &amp; Highlights</h3>
            <div class="row g-2">
              ${highlights
                .map(
                  (h) => `
                  <div class="col-sm-6">
                    <div class="d-flex align-items-start gap-2 small">
                      <i class="bi bi-check-circle-fill text-sage mt-1" aria-hidden="true"></i>
                      <span>${TravelUI.escapeHtml(h)}</span>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>`
            : ''
        }
      </div>

      <div class="col-lg-4">
        <div class="tl-form-card position-sticky" style="top: 96px;">
          <span class="section-eyebrow">Plan Your Visit</span>
          <h3 class="h4 text-teal mb-2">Interested in ${TravelUI.escapeHtml(destination.name)}?</h3>
          <p class="small text-muted-tl mb-4">
            Send us a no-obligation booking request and our Colombo travel team will tailor an itinerary around your preferred dates.
          </p>
          <div class="d-grid gap-2 mb-3">
            <a href="booking.html?destination=${encodeURIComponent(destination.id)}" class="btn btn-accent">
              <i class="bi bi-calendar2-check me-2" aria-hidden="true"></i>Request Booking
            </a>
            <a href="contact.html" class="btn btn-outline-teal">
              <i class="bi bi-chat-dots me-2" aria-hidden="true"></i>Ask a Question
            </a>
          </div>
          <hr class="my-3">
          <div class="small text-muted-tl d-grid gap-2">
            <div class="d-flex gap-2 align-items-center"><i class="bi bi-shield-check text-sage" aria-hidden="true"></i><span>No online payment required to enquire</span></div>
            <div class="d-flex gap-2 align-items-center"><i class="bi bi-clock text-sage" aria-hidden="true"></i><span>Typical reply within 1 business day</span></div>
            <div class="d-flex gap-2 align-items-center"><i class="bi bi-telephone text-sage" aria-hidden="true"></i><span>+94 11 234 5678</span></div>
          </div>
        </div>
      </div>
    </div>

    ${
      relatedPackages.length
        ? `
      <section class="mt-5 pt-4 border-top" style="border-color: var(--tl-border) !important;">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-2">
          <div>
            <span class="section-eyebrow">Curated Tours</span>
            <h2 class="section-title mb-0">Tour Packages Featuring ${TravelUI.escapeHtml(destination.name.split('&')[0].trim())}</h2>
          </div>
          <a href="packages.html" class="btn btn-sm btn-outline-teal">View All Packages</a>
        </div>
        <div class="row g-4">
          ${relatedPackages.map((p) => TravelUI.packageCardHtml(p, destinationsMap, false)).join('')}
        </div>
      </section>`
        : ''
    }
  `;
});
