const imageComingSoon = "https://t4.ftcdn.net/jpg/07/91/22/59/360_F_791225926_MUEPuko0xgjKvWeAHGPdErQHY6X2ZJ1m.jpg";

const getIcon = (type?: string) => {
  if (type === 'eatery') return 'fas fa-utensils';
  if (type === 'attraction') return 'fas fa-landmark';
  if (type === 'attraction_product') return 'fas fa-route';
  return 'fas fa-map-marker-alt';
};

const getStarRatingHtml = (rating: string | number) => {
  if (!rating) return '';
  const ratingNum = parseFloat(String(rating));
  if (isNaN(ratingNum)) return '';

  const fillPercentage = (ratingNum / 5) * 100;
  const uniqueId = `star-${Math.random().toString(36).substr(2, 9)}`;

  return `
    <svg class="single-star-rating" viewBox="0 0 24 24" width="24" height="24">
      <defs>
        <linearGradient id="${uniqueId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="${fillPercentage}%" stop-color="#fbbf24" />
          <stop offset="${fillPercentage}%" stop-color="rgba(255, 255, 255, 0.4)" />
          <stop offset="100%" stop-color="rgba(255, 255, 255, 0.4)" />
        </linearGradient>
      </defs>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="url(#${uniqueId})" />
    </svg>
  `;
};

export const getCardHtml = (attraction: any) => {
  // Support both camelCase `imageLinks` and lowercase `imagelinks` sent by different backends
  const imageUrl = (attraction?.imageLinks && attraction.imageLinks.length > 0)
    ? attraction.imageLinks[0]
    : (attraction?.imagelinks && attraction.imagelinks.length > 0)
      ? attraction.imagelinks[0]
      : imageComingSoon;

  const hasLocation = !!(attraction && attraction.location && typeof attraction.location.lat !== 'undefined');
  const mapLink = hasLocation ? `https://www.google.com/maps?q=${attraction.location.lat},${attraction.location.lon}` : '';
  const locationName = attraction?.location?.name || '';
  const hasLocationName = !!locationName;

  const safeName = attraction?.name || '';
  const safeRating = attraction?.rating ?? '';
  const safeDesc = attraction?.description || 'No description available.';
  const websiteLink = attraction?.link || '';
  const hasWebsiteLink = !!websiteLink;
  const cardId = `attraction-card-${Math.random().toString(36).substr(2, 9)}`;

  return `
    <div class="attraction-card flex-none snap-center">
      <div class="attraction-card-header">
        <div class="attraction-type-badge">
          <i class="${getIcon(attraction?.type)}"></i>
        </div>
        <div class="attraction-rating-badge">
          <span class="rating-value">${safeRating}</span>
          <div class="star-rating">${getStarRatingHtml(safeRating)}</div>
        </div>
      </div>
      <img class="attraction-card-image" src="${imageUrl}" alt="${safeName}" loading="lazy" onerror="this.onerror=null;this.src='${imageComingSoon}'; this.style.objectFit='cover'">
      <div class="attraction-card-content">
        <div class="attraction-card-name-section">
          <h4 class="attraction-card-name">${safeName}</h4>
          ${hasLocation ? `<a href="${mapLink}" target="_blank" rel="noopener noreferrer" class="attraction-location-icon-link" title="Open in Google Maps"><i class="fas fa-map-marker-alt"></i></a>` : ''}
        </div>
        ${hasLocationName ? `<div class="attraction-card-location-text"><i class="fas fa-map-pin"></i><span>${locationName}</span></div>` : ''}
        <div class="attraction-card-description" id="desc-${cardId}">
          <p class="attraction-card-desc-text">${safeDesc}</p>
          <div class="attraction-card-actions">
            <button class="attraction-card-read-more-btn" type="button" data-card-id="${cardId}">Read More</button>
            ${hasWebsiteLink ? `<a href="${websiteLink}" target="_blank" rel="noopener noreferrer" class="attraction-card-visit-btn" title="Visit Website">Visit Website</a>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
};

const attachReadMoreListeners = (container: HTMLElement) => {
  container.querySelectorAll('.attraction-card-read-more-btn').forEach((btn: Element) => {
    const button = btn as HTMLButtonElement;
    const cardId = button.getAttribute('data-card-id');
    if (!cardId) return;

    button.addEventListener('click', (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      const descElement = document.getElementById(`desc-${cardId}`);
      if (descElement) {
        descElement.classList.toggle('expanded');
        button.textContent = descElement.classList.contains('expanded') ? 'Read Less' : 'Read More';
      }
    });
  });
};

const renderAttractionsInPlace = (filteredData: any[]) => {
  const attractionsContainer = document.getElementById('attractions-container');
  if (attractionsContainer) {
    attractionsContainer.innerHTML = filteredData.map(getCardHtml).join('');
    attachReadMoreListeners(attractionsContainer);
  }
};

const renderFiltersAndSorts = (container: HTMLElement, data: any[]) => {
  const typeAliases: Record<string, string> = {
    'eatery': 'Restaurants',
    'attraction': 'Destinations',
    'attraction_product': 'Tours'
  };
  const uniqueTypes = Array.from(new Set((data || []).map(item => item.type).filter(Boolean))) as string[];
  const typeOptionsHtml = uniqueTypes.map(type => `
    <label class="amenity-option flex items-center gap-2 text-gray-700 capitalize">
      <input type="checkbox" name="type-filter" value="${type}" class="form-checkbox h-4 w-4 text-blue-600 rounded">
      <span>${typeAliases[type] || type}</span>
    </label>
  `).join('');

  const filtersHtml = `
    <div class="p-4">
      <div class="mb-4">
        <h4 class="text-lg font-bold mb-2">Filter by Type</h4>
        <div class="amenity-grid" id="type-filters">
          ${typeOptionsHtml}
        </div>
      </div>
      <div class="mb-4">
        <h4 class="text-lg font-bold mb-2">Filter by Rating</h4>
        <div class="amenity-grid" id="rating-filters">
          <label class="amenity-option flex items-center gap-2 text-gray-700">
            <input type="radio" name="rating-filter" value="4" class="form-radio h-4 w-4 text-blue-600">
            <span>4+ <i class="fas fa-star text-yellow-400"></i></span>
          </label>
          <label class="amenity-option flex items-center gap-2 text-gray-700">
            <input type="radio" name="rating-filter" value="4.5" class="form-radio h-4 w-4 text-blue-600">
            <span>4.5+ <i class="fas fa-star text-yellow-400"></i></span>
          </label>
          <label class="amenity-option flex items-center gap-2 text-gray-700">
            <input type="radio" name="rating-filter" value="5" class="form-radio h-4 w-4 text-blue-600">
            <span>5 <i class="fas fa-star text-yellow-400"></i></span>
          </label>
        </div>
      </div>
      <div class="mb-4">
        <h4 class="text-lg font-bold mb-2">Sort</h4>
        <div class="amenity-grid" id="sort-options">
          <label class="amenity-option flex items-center gap-2 text-gray-700">
            <input type="radio" name="sort-option" value="rating-desc" class="form-radio h-4 w-4 text-blue-600">
            <span>Rating (High to Low)</span>
          </label>
          <label class="amenity-option flex items-center gap-2 text-gray-700">
            <input type="radio" name="sort-option" value="rating-asc" class="form-radio h-4 w-4 text-blue-600">
            <span>Rating (Low to High)</span>
          </label>
        </div>
      </div>
      <div class="flex justify-end">
        <button id="apply-filters-btn" class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">Apply Filters</button>
      </div>
    </div>
  `;
  container.innerHTML = filtersHtml;
};

const attachEventListeners = (chatMessages: HTMLElement, attractionData: any[]) => {
  const filterBtn = chatMessages.querySelector('.filter-btn') as HTMLElement | null;
  const modal = chatMessages.querySelector('.filter-modal') as HTMLElement | null;
  const closeBtn = chatMessages.querySelector('.close-modal') as HTMLElement | null;
  const applyBtn = chatMessages.querySelector('#apply-filters-btn') as HTMLElement | null;
  const attractionsContainer = chatMessages.querySelector('#attractions-container') as HTMLElement | null;

  // Attach read more button listeners
  if (attractionsContainer) {
    attachReadMoreListeners(attractionsContainer);
  }

  if (filterBtn && modal && closeBtn && applyBtn) {
    filterBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));

    applyBtn.addEventListener('click', () => {
      const selectedTypes = Array.from(modal.querySelectorAll('#type-filters input[type="checkbox"]:checked')).map((cb: any) => cb.value);
      const selectedRating = (modal.querySelector('#rating-filters input[type="radio"]:checked') as HTMLInputElement | null)?.value || '0';
      const sortOption = (modal.querySelector('#sort-options input[type="radio"]:checked') as HTMLInputElement | null)?.value || 'none';

      let filteredData = (attractionData || []).filter((item: any) => {
        const itemType = item?.type;
        const typeMatch = selectedTypes.length === 0 || (itemType && selectedTypes.includes(itemType));
        const ratingMatch = parseFloat(item?.rating) >= parseFloat(selectedRating);
        return typeMatch && ratingMatch;
      });

      if (sortOption === 'rating-desc') {
        filteredData.sort((a: any, b: any) => parseFloat(b.rating) - parseFloat(a.rating));
      } else if (sortOption === 'rating-asc') {
        filteredData.sort((a: any, b: any) => parseFloat(a.rating) - parseFloat(b.rating));
      }

      renderAttractionsInPlace(filteredData);
      modal.classList.add('hidden');
    });
  }
};

export const renderAttractions = (data: any[], isMobile: boolean, chatMessages: HTMLElement) => {
  const mainHtml = `
    <h3 class="text-xl font-bold mb-2 text-gray-800 flex items-center justify-between">
      Popular Attractions
      <button class="filter-btn text-gray-600 hover:text-gray-900 transition-colors">
        <i class="fas fa-filter"></i>
      </button>
    </h3>
    <div id="attractions-container" class="carousel flex overflow-x-auto snap-x snap-mandatory space-x-4 pb-4">
      ${(data || []).map(getCardHtml).join('')}
    </div>
    <div class="filter-modal absolute inset-0 modal-backdrop z-20 hidden">
      <div class="modal-panel w-full h-full p-3 sm:p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full h-full overflow-hidden flex flex-col">
          <div class="modal-header sticky top-0 flex items-center justify-between px-4 py-3 border-b bg-white">
            <h3 class="text-lg font-semibold">Filters & Sorts</h3>
            <button class="close-modal text-gray-400 hover:text-gray-600 text-2xl font-bold leading-none">×</button>
          </div>
          <div class="modal-body flex-1 overflow-y-auto px-4 py-4" id="filter-modal-content"></div>
          <div class="modal-footer sticky bottom-0 px-4 py-3 border-t bg-white">
            <div class="flex justify-end">
              <button id="apply-filters-btn" class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">Apply Filters</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const bubble = document.createElement('div');
  bubble.className = `flex justify-start my-4 ${isMobile ? '' : 'w-full'}`;
  bubble.innerHTML = `<div class="bg-white p-6 rounded-2xl shadow-md w-full relative">${mainHtml}</div>`;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  const filterModalContent = bubble.querySelector('#filter-modal-content') as HTMLElement | null;
  if (filterModalContent) renderFiltersAndSorts(filterModalContent, data || []);
  attachEventListeners(bubble, data || []);

  // Ensure images inside the generated bubble have robust loading and fallback behavior
  const ensureImages = (parent: HTMLElement | null) => {
    if (!parent) return;
    const imgs = Array.from(parent.querySelectorAll('img.attraction-card-image')) as HTMLImageElement[];
    imgs.forEach(img => {
      try {
        img.loading = 'lazy';
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.style.objectFit = img.style.objectFit || 'cover';
        img.addEventListener('error', function onErr() {
          img.removeEventListener('error', onErr);
          try { img.src = imageComingSoon; } catch (e) { /* ignore */ }
          img.style.objectFit = 'cover';
        });
      } catch (e) { /* ignore */ }
    });
  };
  ensureImages(bubble);
};
