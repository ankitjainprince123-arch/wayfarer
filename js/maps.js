/* ==========================================================================
   WAYFARER — Interactive Travel Maps (Leaflet.js + OpenStreetMap + OSRM)
   ========================================================================== */

window.WayfarerMaps = (() => {
  let mapInstance = null;
  let routeLayer = null;
  let markersLayer = null;

  function initMap(containerId = 'travel-map') {
    const el = document.getElementById(containerId);
    if (!el || typeof L === 'undefined') return null;

    mapInstance = L.map(containerId, {
      center: [25.5, 76.5],
      zoom: 5,
      scrollWheelZoom: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(mapInstance);

    markersLayer = L.layerGroup().addTo(mapInstance);
    routeLayer = L.layerGroup().addTo(mapInstance);

    // Add destination markers
    window.WAYFARER_DATA.destinations.forEach((dest) => {
      const marker = L.marker([dest.lat, dest.lon]).addTo(markersLayer);
      marker.bindPopup(`
        <div style="min-width:160px;">
          <strong>${WayfarerApp.escapeHtml(dest.name)}</strong><br/>
          <span style="font-size:12px;color:#646B67;">${WayfarerApp.escapeHtml(dest.location)}</span><br/>
          <span style="font-size:12px;">Best time: ${WayfarerApp.escapeHtml(dest.bestTime)}</span>
        </div>
      `);
    });

    return mapInstance;
  }

  function focusLocation(lat, lon, label) {
    if (!mapInstance) return;
    mapInstance.setView([lat, lon], 10);
    L.popup()
      .setLatLng([lat, lon])
      .setContent(`<strong>${WayfarerApp.escapeHtml(label)}</strong>`)
      .openOn(mapInstance);
  }

  async function drawOSRMRoute(fromCoords, toCoords, fromLabel, toLabel, infoElId = 'map-route-info') {
    if (!mapInstance || !routeLayer) return;
    routeLayer.clearLayers();

    const infoEl = document.getElementById(infoElId);
    if (infoEl) {
      infoEl.innerHTML = `<span class="text-muted">Calculating demonstration route via OSRM...</span>`;
    }

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${fromCoords[1]},${fromCoords[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Routing failed');
      const data = await res.json();

      if (!data.routes || !data.routes[0]) throw new Error('No route found');

      const route = data.routes[0];
      const coords = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
      const poly = L.polyline(coords, {
        color: '#064E3B',
        weight: 4,
        opacity: 0.85
      }).addTo(routeLayer);

      L.marker(fromCoords).addTo(routeLayer).bindPopup(`Start: ${WayfarerApp.escapeHtml(fromLabel)}`);
      L.marker(toCoords).addTo(routeLayer).bindPopup(`End: ${WayfarerApp.escapeHtml(toLabel)}`);
      mapInstance.fitBounds(poly.getBounds(), { padding: [30, 30] });

      const km = (route.distance / 1000).toFixed(1);
      const hrs = Math.floor(route.duration / 3600);
      const mins = Math.round((route.duration % 3600) / 60);

      if (infoEl) {
        infoEl.innerHTML = `
          <strong>${WayfarerApp.escapeHtml(fromLabel)} → ${WayfarerApp.escapeHtml(toLabel)}</strong> ·
          Estimated distance: <strong>${km} km</strong> ·
          Estimated drive: <strong>${hrs}h ${mins}m</strong>
          <span class="text-muted" style="font-size:0.8rem;display:block;margin-top:2px;">
            OSRM route estimate for demonstration only; does not reflect live traffic or road closures.
          </span>
        `;
      }
    } catch (err) {
      // Fallback straight line if OSRM is unreachable
      const poly = L.polyline([fromCoords, toCoords], {
        color: '#0F6B4F',
        weight: 3,
        dashArray: '6, 6'
      }).addTo(routeLayer);
      mapInstance.fitBounds(poly.getBounds(), { padding: [30, 30] });
      if (infoEl) {
        infoEl.innerHTML = `<span class="text-muted">Showing direct corridor preview (${WayfarerApp.escapeHtml(fromLabel)} → ${WayfarerApp.escapeHtml(toLabel)}).</span>`;
      }
    }
  }

  function initMapControls() {
    if (!document.getElementById('travel-map')) return;
    initMap('travel-map');

    const routeSelect = document.getElementById('map-route-select');
    const routeBtn = document.getElementById('map-route-btn');
    if (routeSelect && routeBtn) {
      routeBtn.addEventListener('click', () => {
        const ride = window.WAYFARER_DATA.sampleRides.find((r) => r.id === routeSelect.value);
        if (ride) {
          drawOSRMRoute(ride.fromCoords, ride.toCoords, ride.from, ride.to);
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initMapControls);

  return {
    initMap,
    focusLocation,
    drawOSRMRoute
  };
})();
