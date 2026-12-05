/* ==========================================================================
   WAYFARER — Live Destination Autocomplete (OpenStreetMap Nominatim API)
   ========================================================================== */

window.WayfarerSearch = (() => {
  let debounceTimer = null;
  let activeIndex = -1;
  let currentResults = [];
  let selectedPlace = null;

  function initAutocomplete(inputId, listId, onSelect) {
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);
    if (!input || !list) return;

    input.setAttribute('autocomplete', 'off');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'false');

    input.addEventListener('input', () => {
      const query = input.value.trim();
      selectedPlace = null;
      activeIndex = -1;

      clearTimeout(debounceTimer);
      if (query.length < 2) {
        closeList();
        return;
      }

      list.innerHTML = `<div class="autocomplete-status">Searching destinations via OpenStreetMap...</div>`;
      openList();

      debounceTimer = setTimeout(() => fetchNominatim(query), 380);
    });

    input.addEventListener('keydown', (e) => {
      if (!list.classList.contains('open') || currentResults.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % currentResults.length;
        highlightItem();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
        highlightItem();
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        selectItem(currentResults[activeIndex]);
      } else if (e.key === 'Escape') {
        closeList();
      }
    });

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !list.contains(e.target)) {
        closeList();
      }
    });

    async function fetchNominatim(query) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(query)}`;
        const res = await fetch(url, {
          headers: { 'Accept': 'application/json' }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        currentResults = Array.isArray(data) ? data : [];
        renderResults();
      } catch (err) {
        currentResults = [];
        list.innerHTML = `
          <div class="autocomplete-status text-danger">
            Unable to reach OpenStreetMap search right now. You can still type a destination name and search.
          </div>
        `;
        openList();
      }
    }

    function renderResults() {
      if (currentResults.length === 0) {
        list.innerHTML = `
          <div class="autocomplete-status">No matching places found. Try a broader city or region name.</div>
          <div class="autocomplete-attribution">Geocoding by OpenStreetMap Nominatim</div>
        `;
        openList();
        return;
      }

      const itemsHtml = currentResults
        .map((item, idx) => {
          const parts = item.display_name.split(',');
          const title = parts[0].trim();
          const sub = parts.slice(1, 4).join(',').trim();
          return `
            <div class="autocomplete-item" role="option" data-index="${idx}">
              <div>
                <div class="autocomplete-item-title">${WayfarerApp.escapeHtml(title)}</div>
                <div class="autocomplete-item-sub">${WayfarerApp.escapeHtml(sub)}</div>
              </div>
            </div>
          `;
        })
        .join('');

      list.innerHTML = `${itemsHtml}<div class="autocomplete-attribution">Search data © OpenStreetMap contributors (Nominatim)</div>`;
      openList();

      list.querySelectorAll('.autocomplete-item').forEach((el) => {
        el.addEventListener('click', () => {
          const idx = Number(el.dataset.index);
          selectItem(currentResults[idx]);
        });
      });
    }

    function highlightItem() {
      const items = list.querySelectorAll('.autocomplete-item');
      items.forEach((el, idx) => {
        el.classList.toggle('active', idx === activeIndex);
        if (idx === activeIndex) {
          el.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function selectItem(item) {
      if (!item) return;
      const shortName = item.display_name.split(',')[0].trim();
      input.value = shortName;
      selectedPlace = {
        name: shortName,
        displayName: item.display_name,
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon)
      };
      closeList();
      if (typeof onSelect === 'function') onSelect(selectedPlace);
    }

    function openList() {
      list.classList.add('open');
      input.setAttribute('aria-expanded', 'true');
    }

    function closeList() {
      list.classList.remove('open');
      input.setAttribute('aria-expanded', 'false');
    }
  }

  function initMainSearchForm() {
    const form = document.getElementById('smart-search-form');
    const drawer = document.getElementById('search-results-drawer');
    if (!form || !drawer) return;

    initAutocomplete('search-destination', 'search-autocomplete-list', (place) => {
      if (window.WayfarerWeather && typeof window.WayfarerWeather.loadWeatherForCoords === 'function') {
        window.WayfarerWeather.loadWeatherForCoords(place.lat, place.lon, place.name, 'weather-widget-body');
      }
      if (window.WayfarerMaps && typeof window.WayfarerMaps.focusLocation === 'function') {
        window.WayfarerMaps.focusLocation(place.lat, place.lon, place.name);
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const destInput = document.getElementById('search-destination').value.trim();
      const dateInput = document.getElementById('search-dates').value;
      const travellersInput = document.getElementById('search-travellers').value;

      if (!destInput) {
        WayfarerApp.toast('Please enter a destination to search.', 'error');
        return;
      }

      drawer.classList.add('active');
      drawer.innerHTML = `<p class="text-muted">Finding destinations, rides, and weather for "${WayfarerApp.escapeHtml(destInput)}"...</p>`;

      const q = destInput.toLowerCase();
      const matchingDest = window.WAYFARER_DATA.destinations.filter(
        (d) => d.name.toLowerCase().includes(q) || d.location.toLowerCase().includes(q)
      );
      const matchingRides = window.WAYFARER_DATA.sampleRides.filter(
        (r) => r.to.toLowerCase().includes(q) || r.from.toLowerCase().includes(q)
      );

      let coords = selectedPlace && selectedPlace.name.toLowerCase() === q
        ? selectedPlace
        : null;

      if (!coords && matchingDest.length > 0) {
        coords = {
          name: matchingDest[0].name,
          lat: matchingDest[0].lat,
          lon: matchingDest[0].lon
        };
      }

      if (!coords) {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(destInput)}`
          );
          const data = await res.json();
          if (data && data[0]) {
            coords = {
              name: destInput,
              lat: parseFloat(data[0].lat),
              lon: parseFloat(data[0].lon),
              displayName: data[0].display_name
            };
          }
        } catch (_) {
          // Fallback silently
        }
      }

      if (coords && window.WayfarerWeather) {
        window.WayfarerWeather.loadWeatherForCoords(coords.lat, coords.lon, coords.name, 'weather-widget-body');
      }
      if (coords && window.WayfarerMaps) {
        window.WayfarerMaps.focusLocation(coords.lat, coords.lon, coords.name);
      }

      const isSubpage = window.location.pathname.includes('/pages/');
      const prefix = isSubpage ? '' : 'pages/';

      drawer.innerHTML = `
        <div class="flex-between" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
          <div>
            <strong>Search results for "${WayfarerApp.escapeHtml(destInput)}"</strong>
            <span class="text-muted" style="font-size:0.85rem;margin-left:8px;">
              ${dateInput ? `Date: ${WayfarerApp.escapeHtml(dateInput)} · ` : ''}${WayfarerApp.escapeHtml(travellersInput)} Traveller(s)
            </span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="close-search-drawer">Clear</button>
        </div>
        <div class="grid-3">
          <div class="panel">
            <span class="badge badge-green mb-1">Curated Guides</span>
            <h4 class="mb-1">${matchingDest.length} Matching Destination(s)</h4>
            <p class="text-muted" style="font-size:0.85rem;margin-bottom:12px;">
              ${matchingDest.length ? matchingDest.map((d) => WayfarerApp.escapeHtml(d.name)).join(', ') : 'Custom OpenStreetMap location ready for planning.'}
            </p>
            <a href="${prefix}destinations.html${matchingDest[0] ? `?id=${matchingDest[0].id}` : ''}" class="btn btn-soft btn-sm">Explore Destination</a>
          </div>
          <div class="panel">
            <span class="badge badge-green mb-1">Taxi Pooling (Demo)</span>
            <h4 class="mb-1">${matchingRides.length} Sample Ride(s)</h4>
            <p class="text-muted" style="font-size:0.85rem;margin-bottom:12px;">
              ${matchingRides.length ? `${matchingRides[0].from} → ${matchingRides[0].to} from ₹${matchingRides[0].farePerSeat}` : 'View available sample intercity routes.'}
            </p>
            <a href="${prefix}taxi-pooling.html" class="btn btn-soft btn-sm">View Pooled Rides</a>
          </div>
          <div class="panel">
            <span class="badge badge-green mb-1">AI Itinerary</span>
            <h4 class="mb-1">Plan ${WayfarerApp.escapeHtml(destInput)}</h4>
            <p class="text-muted" style="font-size:0.85rem;margin-bottom:12px;">
              Generate a day-by-day suggested schedule tailored to your budget.
            </p>
            <a href="${prefix}planner.html?dest=${encodeURIComponent(destInput)}" class="btn btn-primary btn-sm">Build Itinerary</a>
          </div>
        </div>
      `;

      document.getElementById('close-search-drawer').addEventListener('click', () => {
        drawer.classList.remove('active');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initMainSearchForm);

  return { initAutocomplete };
})();
