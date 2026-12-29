/**
 * TravelLokka — Data Layer & Client-Side Persistence
 * SRS References:
 *  - Section 6 (Data Requirements): Destination, Tour Package, Booking Request, Contact Enquiry, Administrator
 *  - FR-10 to FR-13 (Admin login & CRUD)
 *  - NFR-04 (Security: hashed passwords, never plain text)
 *  - NFR-06 (Reliability: safe localStorage access with seed fallback)
 *
 * NOTE: For this academic frontend mini-project, data is persisted in browser
 * localStorage. In a production deployment, replace these methods with HTTPS
 * API calls backed by a server-side database and server-side authentication.
 */

(function (window) {
  'use strict';

  const STORAGE_KEYS = {
    destinations: 'travellokka_destinations_v1',
    packages: 'travellokka_packages_v1',
    bookings: 'travellokka_bookings_v1',
    enquiries: 'travellokka_enquiries_v1',
    adminAuth: 'travellokka_admin_record_v1',
    adminSession: 'travellokka_admin_session_v1',
  };

  /**
   * Pre-hashed administrator credential (Section 6: never store plain-text passwords).
   * Default demo credentials: username "admin" (or "admin@travellokka.lk"), password computed with SHA-256.
   * Hash below is SHA-256 of "Admin@123" salted with "travellokka_salt_v1:".
   */
  const DEMO_SALT = 'travellokka_salt_v1:';
  const DEFAULT_ADMIN_SEED = {
    id: 'ADM-01',
    username: 'admin',
    email: 'admin@travellokka.lk',
    displayName: 'Ravindu Diwakara',
    role: 'Administrator',
    // SHA-256('travellokka_salt_v1:Admin@123')
    passwordHash: 'a8396cb6365d75b75443d77e30ed17fbcb66c49f40d6c5786ed951238ef9015a',
  };

  const IMAGE_PRESETS = [
    { label: 'Sigiriya Rock Fortress', path: 'assets/images/dest-sigiriya.jpg' },
    { label: 'Sigiriya Sunrise Panorama', path: 'assets/images/hero-banner.jpg' },
    { label: 'Ella Nine Arch Bridge', path: 'assets/images/dest-ella.jpg' },
    { label: 'Galle Fort Lighthouse', path: 'assets/images/dest-galle.jpg' },
    { label: 'Mirissa Coastline', path: 'assets/images/dest-mirissa.jpg' },
    { label: 'Yala National Park', path: 'assets/images/dest-yala.jpg' },
    { label: 'Nuwara Eliya Tea Hills', path: 'assets/images/dest-nuwara-eliya.jpg' },
  ];

  const SEED_DESTINATIONS = [
    {
      id: 'DEST-01',
      name: 'Sigiriya Rock Fortress',
      location: 'Matale District, Central Province',
      region: 'Cultural',
      bestTime: 'January – April',
      recommendedDays: '1 – 2 Days',
      image: 'assets/images/dest-sigiriya.jpg',
      featured: true,
      shortDescription:
        'Climb the dramatic 5th-century UNESCO citadel rising 200 metres above lush emerald plains and ancient royal water gardens.',
      description:
        'Known as the Eighth Wonder of the World, Sigiriya is an ancient palace fortress sculpted atop a towering magma column. Visitors stroll through symmetrical water gardens, marvel at centuries-old frescoes, walk beside the polished Mirror Wall, and ascend between colossal lion paws to panoramic jungle views at sunrise.',
      highlights: [
        'UNESCO World Heritage citadel summit',
        'Ancient symmetrical water & boulder gardens',
        'World-famous Sigiriya frescoes & Mirror Wall',
        'Nearby Pidurangala Rock sunrise viewpoint',
      ],
    },
    {
      id: 'DEST-02',
      name: 'Ella & Nine Arch Bridge',
      location: 'Badulla District, Uva Province',
      region: 'Hill Country',
      bestTime: 'December – May',
      recommendedDays: '2 – 3 Days',
      image: 'assets/images/dest-ella.jpg',
      featured: true,
      shortDescription:
        'Misty mountain ridges, emerald tea trails, cascading waterfalls, and Sri Lanka’s iconic colonial-era railway viaduct.',
      description:
        'Tucked into the southern edge of Sri Lanka’s central highlands, Ella blends laid-back café culture with breathtaking ridge hikes. Experience the world-renowned blue hill-country train ride, watch locomotives glide across the stone Nine Arch Bridge, and hike Little Adam’s Peak for golden-hour valley panoramas.',
      highlights: [
        'Nine Arch Bridge morning train crossing',
        'Little Adam’s Peak & Ella Rock hikes',
        'Guided Ceylon tea plantation tasting',
        'Ravana Falls scenic stopover',
      ],
    },
    {
      id: 'DEST-03',
      name: 'Galle Fort & Southern Ramparts',
      location: 'Galle District, Southern Province',
      region: 'Coastal',
      bestTime: 'November – April',
      recommendedDays: '1 – 2 Days',
      image: 'assets/images/dest-galle.jpg',
      featured: true,
      shortDescription:
        'Cobblestone streets, Dutch colonial villas, seaside ramparts, artisan boutiques, and a postcard-perfect lighthouse.',
      description:
        'A living UNESCO World Heritage walled town overlooking the Indian Ocean, Galle Fort weaves centuries of maritime history with contemporary design. Spend unhurried afternoons browsing local galleries, sipping coastal coffee, and watching the sunset from the historic bastions beside the whitewashed lighthouse.',
      highlights: [
        'Historic 17th-century Dutch ramparts walk',
        'Galle Lighthouse & Flag Rock sunset',
        'Boutique cafés, spice shops & museums',
        'Easy access to Unawatuna & Thalpe beaches',
      ],
    },
    {
      id: 'DEST-04',
      name: 'Mirissa Coast & Coconut Tree Hill',
      location: 'Matara District, Southern Province',
      region: 'Coastal',
      bestTime: 'November – April',
      recommendedDays: '2 – 3 Days',
      image: 'assets/images/dest-mirissa.jpg',
      featured: false,
      shortDescription:
        'Curved turquoise bays, palm-crowned headlands, golden surf beaches, and seasonal blue whale watching excursions.',
      description:
        'Mirissa is a sun-drenched southern coastal escape celebrated for both relaxed shoreline living and marine wildlife. Wake early for ethical whale-watching cruises offshore, learn to surf gentle reef breaks, climb Coconut Tree Hill for sweeping ocean views, and unwind with fresh grilled seafood right on the sand.',
      highlights: [
        'Coconut Tree Hill golden-hour viewpoint',
        'Seasonal blue whale & dolphin watching',
        'Calm crescent bay for swimming & surfing',
        'Fresh beachfront dining & Secret Beach cove',
      ],
    },
    {
      id: 'DEST-05',
      name: 'Yala National Park',
      location: 'Hambantota District, Southern Province',
      region: 'Wildlife',
      bestTime: 'February – July',
      recommendedDays: '1 – 2 Days',
      image: 'assets/images/dest-yala.jpg',
      featured: false,
      shortDescription:
        'Thrilling dawn jeep safaris across lagoons and golden scrubland home to wild elephants, sloth bears, and leopards.',
      description:
        'Bordering the Indian Ocean in Sri Lanka’s southeast, Yala National Park is the island’s premier wildlife sanctuary. Its mix of dry-zone monsoon forest, coastal dunes, and freshwater lagoons supports one of the world’s highest leopard densities alongside majestic tuskers, spotted deer, crocodiles, and vibrant birdlife.',
      highlights: [
        'Dawn & dusk 4x4 safari game drives',
        'Sri Lankan elephant herds & leopard sightings',
        'Coastal lagoon birdwatching trails',
        'Experienced naturalist tracker guidance',
      ],
    },
    {
      id: 'DEST-06',
      name: 'Nuwara Eliya Tea Highlands',
      location: 'Nuwara Eliya District, Central Province',
      region: 'Hill Country',
      bestTime: 'January – April',
      recommendedDays: '2 Days',
      image: 'assets/images/dest-nuwara-eliya.jpg',
      featured: false,
      shortDescription:
        'Crisp mountain air, rolling carpet-green tea estates, misty lakes, and charming colonial bungalows at 1,868 metres.',
      description:
        'Affectionately called Little England, Nuwara Eliya offers a refreshing highland retreat draped in velvety Ceylon tea estates. Tour working heritage tea factories, boat across Gregory Lake, wander rose-filled Victoria Park, and set off at dawn for the dramatic cloud forest plateau of Horton Plains and World’s End.',
      highlights: [
        'Working Ceylon tea factory & tasting tour',
        'Gregory Lake boat rides & promenade',
        'Horton Plains & World’s End cliff hike',
        'Cool highland climate & strawberry farms',
      ],
    },
  ];

  const SEED_PACKAGES = [
    {
      id: 'PKG-01',
      name: 'Cultural Triangle Escape',
      destinationId: 'DEST-01',
      duration: '4 Days / 3 Nights',
      days: 4,
      price: 385,
      category: 'Cultural',
      featured: true,
      image: 'assets/images/dest-sigiriya.jpg',
      shortDescription:
        'Discover Sri Lanka’s ancient kingdoms with guided sunrise climbs at Sigiriya, sacred Kandy heritage, and authentic village dining.',
      inclusions: [
        '3 nights boutique hotel stay with breakfast',
        'Private air-conditioned vehicle & driver-guide',
        'Sigiriya & Temple of the Tooth guided visits',
        'Traditional Sri Lankan village lunch experience',
        'Airport pickup & Colombo drop-off support',
      ],
    },
    {
      id: 'PKG-02',
      name: 'Hill Country Scenic Rail Journey',
      destinationId: 'DEST-02',
      duration: '5 Days / 4 Nights',
      days: 5,
      price: 460,
      category: 'Hill Country',
      featured: true,
      image: 'assets/images/dest-ella.jpg',
      shortDescription:
        'Ride the legendary highland train through misty tea estates from Kandy and Nuwara Eliya to the iconic Nine Arch Bridge in Ella.',
      inclusions: [
        '4 nights hill-country stay with breakfast',
        'Reserved scenic train tickets (subject to availability)',
        'Guided Ceylon tea factory & tasting tour',
        'Little Adam’s Peak & Nine Arch Bridge excursion',
        'Private transfers between stations & hotels',
      ],
    },
    {
      id: 'PKG-03',
      name: 'Southern Coast & Heritage Retreat',
      destinationId: 'DEST-03',
      duration: '4 Days / 3 Nights',
      days: 4,
      price: 410,
      category: 'Coastal',
      featured: true,
      image: 'assets/images/dest-galle.jpg',
      shortDescription:
        'Unwind along golden southern bays combining historic Galle Fort ramparts, Coconut Tree Hill sunsets, and coastal cuisine.',
      inclusions: [
        '3 nights coastal boutique stay with breakfast',
        'Guided heritage walking tour of Galle Fort',
        'Mirissa beach leisure day & sunset tour',
        'Private air-conditioned coastal transfers',
        'Dedicated 24/7 travel coordinator support',
      ],
    },
    {
      id: 'PKG-04',
      name: 'Wild Yala & Mirissa Combo',
      destinationId: 'DEST-05',
      duration: '3 Days / 2 Nights',
      days: 3,
      price: 345,
      category: 'Wildlife',
      featured: false,
      image: 'assets/images/dest-yala.jpg',
      shortDescription:
        'Pair a thrilling dawn 4x4 safari in Yala National Park with a relaxing coastal stay beside the turquoise waters of Mirissa.',
      inclusions: [
        '2 nights eco-lodge & beach hotel stay',
        'Half-day private 4x4 Yala safari jeep',
        'Experienced wildlife naturalist guide',
        'Daily breakfast & chilled safari refreshments',
      ],
    },
    {
      id: 'PKG-05',
      name: 'Mirissa Whale & Beach Weekend',
      destinationId: 'DEST-04',
      duration: '2 Days / 1 Night',
      days: 2,
      price: 215,
      category: 'Coastal',
      featured: false,
      image: 'assets/images/dest-mirissa.jpg',
      shortDescription:
        'A sunny southern weekend from Colombo featuring golden beaches, Coconut Tree Hill sunsets, and coastal excursions.',
      inclusions: [
        '1 night ocean-view boutique stay with breakfast',
        'Private round-trip transport from Colombo',
        'Guided sunset walk at Coconut Tree Hill',
        'Optional morning whale-watching boat booking',
      ],
    },
    {
      id: 'PKG-06',
      name: 'Island Highlights Grand Tour',
      destinationId: 'DEST-06',
      duration: '8 Days / 7 Nights',
      days: 8,
      price: 890,
      category: 'Signature',
      featured: false,
      image: 'assets/images/dest-nuwara-eliya.jpg',
      shortDescription:
        'The complete Sri Lankan journey covering Sigiriya, Nuwara Eliya tea hills, Ella, Yala safari, Mirissa, and Galle Fort.',
      inclusions: [
        '7 nights handpicked 4-star accommodation',
        'Daily breakfast & two curated dinners',
        'Private English-speaking chauffeur guide',
        'Yala safari jeep & scenic hill-country train',
        'All sightseeing stops & flexible photo breaks',
      ],
    },
  ];

  const SEED_BOOKINGS = [
    {
      id: 'BK-1001',
      fullName: 'Kasun Perera',
      email: 'kasun.perera@example.com',
      phone: '+94 77 412 8890',
      selectionType: 'Package',
      selectionName: 'Hill Country Scenic Rail Journey',
      travelDate: '2027-01-18',
      travellers: 2,
      message: 'Prefer window seats on the morning Kandy to Ella train if possible.',
      status: 'In Review',
      createdAt: '2026-12-26T09:15:00.000Z',
    },
    {
      id: 'BK-1002',
      fullName: 'Maya Fernando',
      email: 'maya.f@example.com',
      phone: '+94 71 209 3345',
      selectionType: 'Package',
      selectionName: 'Southern Coast & Heritage Retreat',
      travelDate: '2027-02-05',
      travellers: 4,
      message: 'Travelling with parents; looking for ground-floor hotel rooms in Galle.',
      status: 'New',
      createdAt: '2026-12-28T14:40:00.000Z',
    },
  ];

  const SEED_ENQUIRIES = [
    {
      id: 'ENQ-1001',
      name: 'Nimali Jayawardena',
      email: 'nimali.j@example.com',
      subject: 'Best month for Yala & Mirissa family trip',
      message: 'Hi team, we are planning a 5-day trip in March with two children. Could you recommend a gentle itinerary?',
      status: 'Replied',
      createdAt: '2026-12-25T11:20:00.000Z',
    },
    {
      id: 'ENQ-1002',
      name: 'Daniel Brooks',
      email: 'daniel.brooks@example.com',
      subject: 'Custom pickup from Bandaranaike Airport',
      message: 'Do your Cultural Triangle packages support late-night arrival transfers from CMB airport?',
      status: 'New',
      createdAt: '2026-12-29T06:05:00.000Z',
    },
  ];

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch (err) {
      console.warn('TravelLokka store read warning:', err);
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('TravelLokka store write error:', err);
      return false;
    }
  }

  /**
   * Pure-JS fallback SHA-256 hash so password checking works even on
   * non-secure file:// origins where window.crypto.subtle may be unavailable.
   */
  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  async function hashPassword(password) {
    const input = DEMO_SALT + password;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const data = new TextEncoder().encode(input);
      const buffer = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return sha256Fallback(input);
  }

  async function init() {
    if (!localStorage.getItem(STORAGE_KEYS.destinations)) {
      safeWrite(STORAGE_KEYS.destinations, SEED_DESTINATIONS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.packages)) {
      safeWrite(STORAGE_KEYS.packages, SEED_PACKAGES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.bookings)) {
      safeWrite(STORAGE_KEYS.bookings, SEED_BOOKINGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.enquiries)) {
      safeWrite(STORAGE_KEYS.enquiries, SEED_ENQUIRIES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.adminAuth)) {
      safeWrite(STORAGE_KEYS.adminAuth, { ...DEFAULT_ADMIN_SEED });
    }
  }

  // Initialize synchronously for public collections so pages render instantly
  if (!localStorage.getItem(STORAGE_KEYS.destinations)) {
    safeWrite(STORAGE_KEYS.destinations, SEED_DESTINATIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.packages)) {
    safeWrite(STORAGE_KEYS.packages, SEED_PACKAGES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.bookings)) {
    safeWrite(STORAGE_KEYS.bookings, SEED_BOOKINGS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.enquiries)) {
    safeWrite(STORAGE_KEYS.enquiries, SEED_ENQUIRIES);
  }

  function generateId(prefix, items) {
    let maxNum = 0;
    items.forEach((item) => {
      const match = String(item.id || '').match(/(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    const next = maxNum + 1;
    return `${prefix}-${prefix === 'BK' || prefix === 'ENQ' ? String(next).padStart(4, '0') : String(next).padStart(2, '0')}`;
  }

  const Store = {
    IMAGE_PRESETS,
    init,
    hashPassword,

    // --- Destinations (FR-02, FR-03, FR-11) ---
    getDestinations() {
      return safeRead(STORAGE_KEYS.destinations, SEED_DESTINATIONS);
    },
    getDestinationById(id) {
      return this.getDestinations().find((d) => d.id === id) || null;
    },
    saveDestination(destData) {
      const list = this.getDestinations();
      if (destData.id) {
        const idx = list.findIndex((d) => d.id === destData.id);
        if (idx !== -1) {
          list[idx] = { ...list[idx], ...destData };
          safeWrite(STORAGE_KEYS.destinations, list);
          return { ok: true, item: list[idx], isNew: false };
        }
      }
      const newItem = {
        ...destData,
        id: generateId('DEST', list),
      };
      list.unshift(newItem);
      safeWrite(STORAGE_KEYS.destinations, list);
      return { ok: true, item: newItem, isNew: true };
    },
    deleteDestination(id) {
      const list = this.getDestinations().filter((d) => d.id !== id);
      return safeWrite(STORAGE_KEYS.destinations, list);
    },

    // --- Tour Packages (FR-04, FR-12) ---
    getPackages() {
      return safeRead(STORAGE_KEYS.packages, SEED_PACKAGES);
    },
    getPackageById(id) {
      return this.getPackages().find((p) => p.id === id) || null;
    },
    getPackagesByDestination(destinationId) {
      return this.getPackages().filter((p) => p.destinationId === destinationId);
    },
    savePackage(pkgData) {
      const list = this.getPackages();
      if (pkgData.id) {
        const idx = list.findIndex((p) => p.id === pkgData.id);
        if (idx !== -1) {
          list[idx] = { ...list[idx], ...pkgData };
          safeWrite(STORAGE_KEYS.packages, list);
          return { ok: true, item: list[idx], isNew: false };
        }
      }
      const newItem = {
        ...pkgData,
        id: generateId('PKG', list),
      };
      list.unshift(newItem);
      safeWrite(STORAGE_KEYS.packages, list);
      return { ok: true, item: newItem, isNew: true };
    },
    deletePackage(id) {
      const list = this.getPackages().filter((p) => p.id !== id);
      return safeWrite(STORAGE_KEYS.packages, list);
    },

    // --- Booking Requests (FR-05, FR-13) ---
    getBookings() {
      return safeRead(STORAGE_KEYS.bookings, SEED_BOOKINGS);
    },
    addBooking(data) {
      const list = this.getBookings();
      const id = list.length ? generateId('BK', list) : 'BK-1001';
      const record = {
        id,
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        selectionType: data.selectionType || 'General',
        selectionName: data.selectionName || 'Custom Sri Lanka Trip',
        travelDate: data.travelDate || '',
        travellers: Number(data.travellers) || 1,
        message: (data.message || '').trim(),
        status: 'New',
        createdAt: new Date().toISOString(),
      };
      list.unshift(record);
      const ok = safeWrite(STORAGE_KEYS.bookings, list);
      return { ok, record };
    },
    updateBookingStatus(id, status) {
      const list = this.getBookings();
      const item = list.find((b) => b.id === id);
      if (!item) return false;
      item.status = status;
      return safeWrite(STORAGE_KEYS.bookings, list);
    },
    deleteBooking(id) {
      const list = this.getBookings().filter((b) => b.id !== id);
      return safeWrite(STORAGE_KEYS.bookings, list);
    },

    // --- Contact Enquiries (FR-09, FR-13) ---
    getEnquiries() {
      return safeRead(STORAGE_KEYS.enquiries, SEED_ENQUIRIES);
    },
    addEnquiry(data) {
      const list = this.getEnquiries();
      const id = list.length ? generateId('ENQ', list) : 'ENQ-1001';
      const record = {
        id,
        name: data.name.trim(),
        email: data.email.trim(),
        subject: data.subject.trim(),
        message: data.message.trim(),
        status: 'New',
        createdAt: new Date().toISOString(),
      };
      list.unshift(record);
      const ok = safeWrite(STORAGE_KEYS.enquiries, list);
      return { ok, record };
    },
    updateEnquiryStatus(id, status) {
      const list = this.getEnquiries();
      const item = list.find((e) => e.id === id);
      if (!item) return false;
      item.status = status;
      return safeWrite(STORAGE_KEYS.enquiries, list);
    },
    deleteEnquiry(id) {
      const list = this.getEnquiries().filter((e) => e.id !== id);
      return safeWrite(STORAGE_KEYS.enquiries, list);
    },

    // --- Admin Authentication (FR-10, NFR-04) ---
    async verifyAdmin(identifier, password) {
      await init();
      const stored = safeRead(STORAGE_KEYS.adminAuth, DEFAULT_ADMIN_SEED);
      const cleanId = String(identifier || '').trim().toLowerCase();
      const matchesUser =
        cleanId === stored.username.toLowerCase() || cleanId === stored.email.toLowerCase();
      if (!matchesUser) return { ok: false, error: 'Invalid username/email or password.' };

      const inputHash = await hashPassword(String(password || ''));
      if (inputHash !== stored.passwordHash) {
        return { ok: false, error: 'Invalid username/email or password.' };
      }

      const session = {
        id: stored.id,
        username: stored.username,
        displayName: stored.displayName,
        email: stored.email,
        role: stored.role,
        loggedInAt: new Date().toISOString(),
      };
      sessionStorage.setItem(STORAGE_KEYS.adminSession, JSON.stringify(session));
      return { ok: true, session };
    },
    getAdminSession() {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEYS.adminSession);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    logoutAdmin() {
      sessionStorage.removeItem(STORAGE_KEYS.adminSession);
    },

    // Reset demo data helper
    resetDemoData() {
      safeWrite(STORAGE_KEYS.destinations, SEED_DESTINATIONS);
      safeWrite(STORAGE_KEYS.packages, SEED_PACKAGES);
      safeWrite(STORAGE_KEYS.bookings, SEED_BOOKINGS);
      safeWrite(STORAGE_KEYS.enquiries, SEED_ENQUIRIES);
    },
  };

  window.TravelStore = Store;
})(window);
