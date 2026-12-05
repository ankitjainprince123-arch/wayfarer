/* ==========================================================================
   WAYFARER — Traveller & Driver Dashboards (Demonstration Views)
   ========================================================================== */

window.WayfarerDashboard = (() => {
  function initSidebarNav() {
    const btns = document.querySelectorAll('[data-dash-tab]');
    const panels = document.querySelectorAll('[data-dash-panel]');
    if (!btns.length) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.dashTab;
        btns.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('hidden', p.dataset.dashPanel !== target));
      });
    });
  }

  async function initTravellerDashboard() {
    const welcomeEl = document.getElementById('traveller-welcome-name');
    if (!welcomeEl) return;

    const sb = window.WayfarerSupabase?.getClient();
    const user = await window.WayfarerSupabase?.getCurrentUser();
    const profile = user ? await window.WayfarerSupabase.getProfile() : null;

    if (sb && user && profile) {
      welcomeEl.textContent = profile.full_name || user.email;

      const [savedRes, itinRes, ridesRes, bSetRes, bExpRes] = await Promise.all([
        sb.from('saved_items').select('*').eq('user_id', user.id),
        sb.from('itineraries').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        sb.from('ride_bookings').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        sb.from('budget_settings').select('total_budget').eq('user_id', user.id).maybeSingle(),
        sb.from('budget_expenses').select('*').eq('user_id', user.id)
      ]);

      if (Array.isArray(savedRes.data)) {
        WayfarerApp.setStore(
          'wayfarer_saved_destinations',
          savedRes.data.filter((s) => s.item_type === 'destination').map((s) => s.item_id)
        );
        WayfarerApp.setStore(
          'wayfarer_saved_experiences',
          savedRes.data.filter((s) => s.item_type === 'experience').map((s) => s.item_id)
        );
      }
      if (Array.isArray(itinRes.data)) {
        WayfarerApp.setStore('wayfarer_itineraries', itinRes.data);
      }
      if (Array.isArray(ridesRes.data)) {
        WayfarerApp.setStore(
          'wayfarer_ride_bookings',
          ridesRes.data.map((r) => ({
            bookingId: r.id,
            route: r.route,
            driverName: r.driver_name,
            departureTime: r.departure_time,
            seats: r.seats,
            totalFare: r.total_fare,
            status: r.status
          }))
        );
      }
      if (bSetRes.data || Array.isArray(bExpRes.data)) {
        WayfarerApp.setStore('wayfarer_budget_state', {
          totalBudget: bSetRes.data ? Number(bSetRes.data.total_budget) : 25000,
          expenses: bExpRes.data || []
        });
      }
    } else {
      const session = WayfarerApp.getStore('wayfarer_session', null);
      welcomeEl.textContent = session && session.name ? session.name : 'Aditi Verma (Demo Traveller)';
    }

    const session = WayfarerApp.getStore('wayfarer_session', null);

    // Saved Destinations
    const savedDestEl = document.getElementById('dash-saved-destinations');
    const savedDestIds = WayfarerApp.getStore('wayfarer_saved_destinations', ['jaipur', 'kerala']);
    const dests = window.WAYFARER_DATA.destinations.filter((d) => savedDestIds.includes(d.id));
    if (savedDestEl) {
      savedDestEl.innerHTML = dests.length
        ? dests
            .map(
              (d) => `
          <div class="card">
            <div class="card-media"><img src="${d.image}" alt="${WayfarerApp.escapeHtml(d.name)}" loading="lazy"/></div>
            <div class="card-body">
              <h4 class="card-title">${WayfarerApp.escapeHtml(d.name)}</h4>
              <p class="card-text">${WayfarerApp.escapeHtml(d.location)}</p>
              <a href="destinations.html?id=${d.id}" class="btn btn-soft btn-sm">Open Guide</a>
            </div>
          </div>
        `
            )
            .join('')
        : `<p class="text-muted">No saved destinations yet. Explore destinations to save your favourites.</p>`;
    }

    // My Itineraries
    const itinEl = document.getElementById('dash-my-itineraries');
    const savedItins = WayfarerApp.getStore('wayfarer_itineraries', []);
    if (itinEl) {
      itinEl.innerHTML = savedItins.length
        ? savedItins
            .map(
              (it) => `
          <div class="panel mb-2" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <strong>${WayfarerApp.escapeHtml(it.destination)} · ${it.days} Day(s)</strong>
              <div class="text-muted" style="font-size:0.85rem;">${it.travellers} Traveller(s) · Target Budget: ₹${Number(it.budget).toLocaleString('en-IN')}</div>
            </div>
            <a href="planner.html?dest=${encodeURIComponent(it.destination)}" class="btn btn-secondary btn-sm">Open Planner</a>
          </div>
        `
            )
            .join('')
        : `<div class="panel"><p class="text-muted">No saved itineraries yet. <a href="planner.html" class="text-green" style="text-decoration:underline;">Create one in the AI Planner</a>.</p></div>`;
    }

    // Taxi Bookings Demo
    const bookingsEl = document.getElementById('dash-taxi-bookings');
    const bookings = WayfarerApp.getStore('wayfarer_ride_bookings', [
      {
        bookingId: 'bk-sample',
        route: 'Jaipur → Ajmer',
        driverName: 'Rajeshwar Singh',
        departureTime: '08:30 AM',
        seats: 1,
        totalFare: 450,
        status: 'Demo Reserved'
      }
    ]);
    if (bookingsEl) {
      bookingsEl.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Route</th><th>Driver</th><th>Departure</th><th>Seats</th><th>Fare</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${bookings
                .map(
                  (b) => `
                <tr>
                  <td><strong>${WayfarerApp.escapeHtml(b.route)}</strong></td>
                  <td>${WayfarerApp.escapeHtml(b.driverName)}</td>
                  <td>${WayfarerApp.escapeHtml(b.departureTime)}</td>
                  <td>${b.seats}</td>
                  <td>₹${b.totalFare}</td>
                  <td><span class="badge badge-green">${WayfarerApp.escapeHtml(b.status)}</span></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // Saved Experiences
    const expEl = document.getElementById('dash-saved-experiences');
    const savedExpIds = WayfarerApp.getStore('wayfarer_saved_experiences', ['exp-1']);
    const exps = window.WAYFARER_DATA.experiences.filter((e) => savedExpIds.includes(e.id));
    if (expEl) {
      expEl.innerHTML = exps.length
        ? exps
            .map(
              (e) => `
          <div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div>
              <strong>${WayfarerApp.escapeHtml(e.name)}</strong>
              <div class="text-muted" style="font-size:0.84rem;">${WayfarerApp.escapeHtml(e.category)} · ${WayfarerApp.escapeHtml(e.location)}</div>
            </div>
            <span class="badge">${WayfarerApp.escapeHtml(e.priceRange)}</span>
          </div>
        `
            )
            .join('')
        : `<p class="text-muted">No saved local experiences yet.</p>`;
    }

    // Budget Summary
    const budgetEl = document.getElementById('dash-budget-summary');
    const bState = WayfarerApp.getStore('wayfarer_budget_state', { totalBudget: 25000, expenses: [] });
    const spent = (bState.expenses || []).reduce((s, e) => s + Number(e.amount), 0);
    if (budgetEl) {
      budgetEl.innerHTML = `
        <div class="budget-stats">
          <div class="stat-box"><span class="stat-box-label">Total Budget</span><span class="stat-box-value">₹${Number(bState.totalBudget).toLocaleString('en-IN')}</span></div>
          <div class="stat-box"><span class="stat-box-label">Spent</span><span class="stat-box-value">₹${spent.toLocaleString('en-IN')}</span></div>
          <div class="stat-box"><span class="stat-box-label">Remaining</span><span class="stat-box-value text-green">₹${(bState.totalBudget - spent).toLocaleString('en-IN')}</span></div>
        </div>
        <a href="planner.html#budget-section" class="btn btn-primary btn-sm">Manage Budget Tracker</a>
      `;
    }

    // Settings Form
    const settingsForm = document.getElementById('traveller-settings-form');
    if (settingsForm) {
      const nameInput = document.getElementById('setting-name');
      const emailInput = document.getElementById('setting-email');
      if (session) {
        if (nameInput) nameInput.value = session.name || '';
        if (emailInput) emailInput.value = session.email || '';
      }
      settingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newName = nameInput.value.trim() || 'Aditi Verma';
        const newEmail = emailInput.value.trim() || 'aditi@example.com';

        if (sb && user) {
          await window.WayfarerSupabase.upsertProfile({
            full_name: newName,
            role: profile?.role || 'traveller'
          });
        }

        const updated = {
          ...(session || { role: 'traveller' }),
          name: newName,
          email: newEmail
        };
        WayfarerApp.setStore('wayfarer_session', updated);
        welcomeEl.textContent = updated.name;
        WayfarerApp.toast(sb && user ? 'Profile updated in Supabase.' : 'Demo profile settings updated.');
      });
    }
  }

  function initDriverDashboard() {
    const driverNameEl = document.getElementById('driver-welcome-name');
    if (!driverNameEl) return;

    const session = WayfarerApp.getStore('wayfarer_session', null);
    driverNameEl.textContent = session && session.name ? session.name : 'Rajeshwar Singh (Demo Driver)';

    // Availability Toggle
    const availBtn = document.getElementById('driver-availability-toggle');
    const availBadge = document.getElementById('driver-availability-badge');
    let isOnline = WayfarerApp.getStore('wayfarer_driver_online', true);

    function syncAvail() {
      if (availBtn) availBtn.textContent = isOnline ? 'Go Offline' : 'Go Online for Pooling';
      if (availBadge) {
        availBadge.textContent = isOnline ? 'Available for Route Pooling' : 'Offline';
        availBadge.className = `badge ${isOnline ? 'badge-green' : 'badge-warning'}`;
      }
    }
    syncAvail();

    if (availBtn) {
      availBtn.addEventListener('click', () => {
        isOnline = !isOnline;
        WayfarerApp.setStore('wayfarer_driver_online', isOnline);
        syncAvail();
        WayfarerApp.toast(isOnline ? 'Status set to Available (Demo).' : 'Status set to Offline (Demo).');
      });
    }

    // Ride Requests Table with Accept / Reject
    const requestsEl = document.getElementById('driver-ride-requests');
    let requests = WayfarerApp.getStore('wayfarer_driver_requests', [
      { id: 'req-1', passenger: 'Meera Kulkarni', route: 'Jaipur → Ajmer', seats: 1, fare: 450, pickup: 'Sindhi Camp', status: 'Pending' },
      { id: 'req-2', passenger: 'Rohan Mehta', route: 'Jaipur → Kishangarh', seats: 2, fare: 760, pickup: 'MI Road', status: 'Pending' },
      { id: 'req-3', passenger: 'Kabir Joshi', route: 'Jaipur → Ajmer', seats: 1, fare: 450, pickup: 'Vaishali Nagar', status: 'Accepted' }
    ]);

    function renderRequests() {
      if (!requestsEl) return;
      requestsEl.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Passenger</th><th>Route & Pickup</th><th>Seats</th><th>Est. Fare</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${requests
                .map(
                  (r) => `
                <tr>
                  <td><strong>${WayfarerApp.escapeHtml(r.passenger)}</strong></td>
                  <td>${WayfarerApp.escapeHtml(r.route)}<div class="text-muted" style="font-size:0.78rem;">Pickup: ${WayfarerApp.escapeHtml(r.pickup)}</div></td>
                  <td>${r.seats}</td>
                  <td>₹${r.fare}</td>
                  <td><span class="badge ${r.status === 'Accepted' ? 'badge-green' : r.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}">${r.status}</span></td>
                  <td>
                    ${
                      r.status === 'Pending'
                        ? `<div style="display:flex;gap:6px;">
                            <button type="button" class="btn btn-primary btn-sm" data-req-action="Accepted:${r.id}">Accept</button>
                            <button type="button" class="btn btn-secondary btn-sm" data-req-action="Rejected:${r.id}">Reject</button>
                           </div>`
                        : `<span class="text-muted" style="font-size:0.8rem;">Handled</span>`
                    }
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      requestsEl.querySelectorAll('[data-req-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [action, id] = btn.dataset.reqAction.split(':');
          requests = requests.map((r) => (r.id === id ? { ...r, status: action } : r));
          WayfarerApp.setStore('wayfarer_driver_requests', requests);
          renderRequests();
          WayfarerApp.toast(`Ride request ${action.toLowerCase()} (demo).`);
        });
      });
    }

    renderRequests();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSidebarNav();
    initTravellerDashboard();
    initDriverDashboard();
  });

  return {};
})();
