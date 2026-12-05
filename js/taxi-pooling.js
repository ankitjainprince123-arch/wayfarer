/* ==========================================================================
   WAYFARER — Smart Taxi Pooling (Demonstration Interface)
   ========================================================================== */

window.WayfarerTaxi = (() => {
  let activeRides = [];

  function getBookings() {
    return WayfarerApp.getStore('wayfarer_ride_bookings', []);
  }

  function renderRides(ridesToRender) {
    const grid = document.getElementById('taxi-rides-grid');
    if (!grid) return;

    if (ridesToRender.length === 0) {
      grid.innerHTML = `
        <div class="panel" style="grid-column:1/-1;text-align:center;padding:36px;">
          <p class="text-muted">No sample rides match that exact route or seat count. Try clearing filters to view all demonstration corridors.</p>
          <button type="button" class="btn btn-secondary btn-sm mt-2" id="reset-taxi-filters">Show All Sample Rides</button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-taxi-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          document.getElementById('taxi-search-form')?.reset();
          renderRides(activeRides);
        });
      }
      return;
    }

    grid.innerHTML = ridesToRender
      .map((ride) => {
        const savings = Math.max(0, ride.soloFare - ride.farePerSeat);
        return `
          <article class="ride-card">
            <div class="ride-card-top">
              <div class="driver-profile">
                <img class="driver-avatar" src="${ride.driverAvatar}" alt="${WayfarerApp.escapeHtml(ride.driverName)}" loading="lazy" />
                <div>
                  <div style="font-weight:600;color:var(--text-primary);">${WayfarerApp.escapeHtml(ride.driverName)}</div>
                  <div style="font-size:0.8rem;color:var(--text-secondary);">${WayfarerApp.escapeHtml(ride.vehicleType)}</div>
                </div>
              </div>
              <span class="badge badge-green">Demo Verified Driver</span>
            </div>

            <div class="ride-route-box">
              <span>${WayfarerApp.escapeHtml(ride.from)}</span>
              <span style="color:var(--green-primary);">→</span>
              <span>${WayfarerApp.escapeHtml(ride.to)}</span>
              <span class="badge" style="margin-left:auto;">${WayfarerApp.escapeHtml(ride.compatibility)}</span>
            </div>

            <div class="ride-details-grid">
              <div>
                <span class="ride-detail-label">Departure</span>
                <strong>${WayfarerApp.escapeHtml(ride.departureTime)}</strong>
              </div>
              <div>
                <span class="ride-detail-label">Available Seats</span>
                <strong>${ride.availableSeats} seat(s) left</strong>
              </div>
              <div>
                <span class="ride-detail-label">Est. Fare / Seat</span>
                <strong class="text-green">₹${ride.farePerSeat}</strong>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:12px;border-top:1px solid var(--border-color);">
              <span style="font-size:0.82rem;color:var(--green-primary);font-weight:500;">
                Save ~₹${savings.toLocaleString('en-IN')} vs. solo cab
              </span>
              <button type="button" class="btn btn-primary btn-sm" data-view-ride="${ride.id}">View Ride</button>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-view-ride]').forEach((btn) => {
      btn.addEventListener('click', () => openRideModal(btn.dataset.viewRide));
    });
  }

  function openRideModal(rideId) {
    const ride = activeRides.find((r) => r.id === rideId);
    if (!ride) return;

    let modal = document.getElementById('ride-detail-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ride-detail-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="ride-modal-title">
          <div class="modal-header">
            <h3 class="modal-title" id="ride-modal-title">Ride Details</h3>
            <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
          </div>
          <div class="modal-body" id="ride-modal-body"></div>
          <div class="modal-footer" id="ride-modal-footer"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const savings = Math.max(0, ride.soloFare - ride.farePerSeat);
    const body = document.getElementById('ride-modal-body');
    const footer = document.getElementById('ride-modal-footer');

    body.innerHTML = `
      <div class="demo-notice mb-2">
        <span><strong>Demonstration Listing:</strong> Driver profiles, seat counts, and fares are sample data for prototype evaluation, not live verified bookings.</span>
      </div>
      <div class="driver-profile mb-2">
        <img class="driver-avatar" src="${ride.driverAvatar}" alt="${WayfarerApp.escapeHtml(ride.driverName)}" />
        <div>
          <strong>${WayfarerApp.escapeHtml(ride.driverName)}</strong>
          <div class="text-muted" style="font-size:0.85rem;">${WayfarerApp.escapeHtml(ride.vehicleType)} · ${WayfarerApp.escapeHtml(ride.vehiclePlate)}</div>
        </div>
      </div>
      <div class="ride-route-box mb-2">
        <span>${WayfarerApp.escapeHtml(ride.from)} → ${WayfarerApp.escapeHtml(ride.to)}</span>
        <span class="badge badge-green" style="margin-left:auto;">${WayfarerApp.escapeHtml(ride.compatibility)}</span>
      </div>
      <div class="ride-details-grid mb-2">
        <div class="stat-box">
          <span class="stat-box-label">Departure</span>
          <strong>${WayfarerApp.escapeHtml(ride.departureTime)}</strong>
        </div>
        <div class="stat-box">
          <span class="stat-box-label">Seats Available</span>
          <strong>${ride.availableSeats} of ${ride.totalSeats}</strong>
        </div>
        <div class="stat-box">
          <span class="stat-box-label">Pooled Fare</span>
          <strong class="text-green">₹${ride.farePerSeat} / seat</strong>
        </div>
      </div>
      <p style="font-size:0.875rem;margin-bottom:8px;"><strong>Planned Stops:</strong> ${ride.stops.map(WayfarerApp.escapeHtml).join(' → ')}</p>
      <p class="text-muted" style="font-size:0.85rem;margin-bottom:12px;">${WayfarerApp.escapeHtml(ride.notes)}</p>
      <div class="form-group">
        <label class="form-label" for="join-seat-count">Seats to Request (Demo)</label>
        <select class="form-select" id="join-seat-count">
          ${Array.from({ length: Math.max(1, ride.availableSeats) }, (_, i) => `<option value="${i + 1}">${i + 1} Seat(s) — ₹${(i + 1) * ride.farePerSeat}</option>`).join('')}
        </select>
      </div>
      <p style="font-size:0.82rem;color:var(--green-primary);margin-top:10px;">Estimated savings: ₹${savings.toLocaleString('en-IN')} per seat compared to a solo private cab (₹${ride.soloFare.toLocaleString('en-IN')}).</p>
    `;

    footer.innerHTML = `
      <button type="button" class="btn btn-secondary btn-sm" data-close-modal>Close</button>
      <button type="button" class="btn btn-primary btn-sm" id="confirm-join-ride" ${ride.availableSeats <= 0 ? 'disabled' : ''}>
        ${ride.availableSeats > 0 ? 'Join Ride (Demo)' : 'No Seats Left'}
      </button>
    `;

    document.getElementById('confirm-join-ride').addEventListener('click', async () => {
      const seatsRequested = Number(document.getElementById('join-seat-count').value) || 1;
      if (ride.availableSeats < seatsRequested) {
        WayfarerApp.toast('Not enough seats available.', 'error');
        return;
      }
      ride.availableSeats -= seatsRequested;

      const bookingPayload = {
        rideId: ride.id,
        route: `${ride.from} → ${ride.to}`,
        driverName: ride.driverName,
        departureTime: ride.departureTime,
        seats: seatsRequested,
        totalFare: seatsRequested * ride.farePerSeat,
        status: 'Demo Reserved'
      };

      const bookings = getBookings();
      bookings.unshift({ bookingId: `bk-${Date.now()}`, ...bookingPayload });
      WayfarerApp.setStore('wayfarer_ride_bookings', bookings);

      const sb = window.WayfarerSupabase?.getClient();
      const user = await window.WayfarerSupabase?.getCurrentUser();
      if (sb && user) {
        await sb.from('ride_bookings').insert({
          user_id: user.id,
          ride_id: ride.id,
          route: bookingPayload.route,
          driver_name: ride.driverName,
          departure_time: ride.departureTime,
          seats: seatsRequested,
          total_fare: bookingPayload.totalFare,
          status: 'Requested (Demo)'
        });
        WayfarerApp.toast(`Ride request saved to Supabase: ${bookingPayload.route}.`);
      } else {
        WayfarerApp.toast(`Demo ride request saved locally: ${bookingPayload.route}.`);
      }

      WayfarerApp.closeModal('ride-detail-modal');
      renderRides(activeRides);
    });

    WayfarerApp.openModal('ride-detail-modal');
  }

  function initTaxiSearch() {
    const grid = document.getElementById('taxi-rides-grid');
    if (!grid) return;

    activeRides = window.WAYFARER_DATA.sampleRides.map((r) => ({ ...r }));
    renderRides(activeRides);

    const form = document.getElementById('taxi-search-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const pickup = document.getElementById('taxi-pickup').value.trim().toLowerCase();
      const dest = document.getElementById('taxi-dest').value.trim().toLowerCase();
      const passengers = Number(document.getElementById('taxi-passengers').value) || 1;

      const filtered = activeRides.filter((r) => {
        const matchFrom = !pickup || r.from.toLowerCase().includes(pickup);
        const matchTo = !dest || r.to.toLowerCase().includes(dest);
        const matchSeats = r.availableSeats >= passengers;
        return matchFrom && matchTo && matchSeats;
      });

      renderRides(filtered);
      WayfarerApp.toast(`Showing ${filtered.length} sample pooled ride(s).`);
    });
  }

  document.addEventListener('DOMContentLoaded', initTaxiSearch);

  return { renderRides };
})();
