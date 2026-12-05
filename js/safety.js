/* ==========================================================================
   WAYFARER — Traveller Safety (SOS Confirmation, Geolocation, Trusted Contacts)
   ========================================================================== */

window.WayfarerSafety = (() => {
  let latestCoords = null;

  function renderContacts() {
    const list = document.getElementById('trusted-contacts-list');
    if (!list) return;

    const contacts = WayfarerApp.getStore('wayfarer_trusted_contacts', [
      { id: 'c-1', name: 'Ananya Sharma', relation: 'Family', phone: '+91 98290 00001 (Sample)' }
    ]);

    if (contacts.length === 0) {
      list.innerHTML = `<p class="text-muted" style="font-size:0.875rem;">No trusted contacts saved yet.</p>`;
      return;
    }

    list.innerHTML = contacts
      .map(
        (c) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid var(--border-color);border-radius:var(--radius-sm);margin-bottom:8px;">
          <div>
            <strong style="font-size:0.9rem;">${WayfarerApp.escapeHtml(c.name)}</strong>
            <div class="text-muted" style="font-size:0.8rem;">${WayfarerApp.escapeHtml(c.relation)} · ${WayfarerApp.escapeHtml(c.phone)}</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-remove-contact="${c.id}">Remove</button>
        </div>
      `
      )
      .join('');

    list.querySelectorAll('[data-remove-contact]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idToRemove = btn.dataset.removeContact;
        const updated = contacts.filter((c) => c.id !== idToRemove);
        WayfarerApp.setStore('wayfarer_trusted_contacts', updated);
        renderContacts();

        const sb = window.WayfarerSupabase?.getClient();
        const user = await window.WayfarerSupabase?.getCurrentUser();
        if (sb && user) {
          await sb.from('trusted_contacts').delete().match({ id: idToRemove, user_id: user.id });
        }
        WayfarerApp.toast('Trusted contact removed.');
      });
    });
  }

  async function syncContactsFromSupabase() {
    const sb = window.WayfarerSupabase?.getClient();
    const user = await window.WayfarerSupabase?.getCurrentUser();
    if (!sb || !user) return;

    const { data } = await sb
      .from('trusted_contacts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (Array.isArray(data)) {
      WayfarerApp.setStore('wayfarer_trusted_contacts', data);
      renderContacts();
    }
  }

  function initGeolocation() {
    const locateBtn = document.getElementById('safety-locate-btn');
    const copyBtn = document.getElementById('safety-copy-coords');
    const output = document.getElementById('safety-coords-output');
    if (!locateBtn || !output) return;

    locateBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        output.textContent = 'Geolocation is not supported by your browser.';
        return;
      }

      output.textContent = 'Requesting browser location permission...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          latestCoords = {
            lat: pos.coords.latitude.toFixed(5),
            lon: pos.coords.longitude.toFixed(5)
          };
          output.innerHTML = `Current Coordinates: <strong>${latestCoords.lat}, ${latestCoords.lon}</strong> (local browser reading)`;
          if (copyBtn) copyBtn.disabled = false;
          WayfarerApp.toast('Location coordinates updated.');
        },
        (err) => {
          output.textContent = `Location unavailable (${err.message}). Using Jaipur reference: 26.91240, 75.78730.`;
          latestCoords = { lat: '26.91240', lon: '75.78730' };
          if (copyBtn) copyBtn.disabled = false;
        },
        { timeout: 8000 }
      );
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = latestCoords
          ? `${latestCoords.lat}, ${latestCoords.lon}`
          : '26.91240, 75.78730';
        try {
          await navigator.clipboard.writeText(text);
          WayfarerApp.toast(`Copied coordinates: ${text}`);
        } catch {
          WayfarerApp.toast(`Coordinates: ${text}`);
        }
      });
    }
  }

  function initSafetyUI() {
    renderContacts();
    syncContactsFromSupabase();
    initGeolocation();

    const contactForm = document.getElementById('trusted-contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value.trim();
        const relation = document.getElementById('contact-relation').value.trim();
        const phone = document.getElementById('contact-phone').value.trim();
        if (!name || !phone) {
          WayfarerApp.toast('Please enter contact name and phone.', 'error');
          return;
        }

        const sb = window.WayfarerSupabase?.getClient();
        const user = await window.WayfarerSupabase?.getCurrentUser();
        const contacts = WayfarerApp.getStore('wayfarer_trusted_contacts', []);

        if (sb && user) {
          const { data, error } = await sb
            .from('trusted_contacts')
            .insert({ user_id: user.id, name, relation: relation || 'Trusted Contact', phone })
            .select()
            .single();
          if (error) {
            WayfarerApp.toast(`Supabase error: ${error.message}`, 'error');
            return;
          }
          contacts.unshift(data);
          WayfarerApp.setStore('wayfarer_trusted_contacts', contacts);
          contactForm.reset();
          renderContacts();
          WayfarerApp.toast('Trusted contact saved to Supabase.');
        } else {
          contacts.push({
            id: `c-${Date.now()}`,
            name,
            relation: relation || 'Trusted Contact',
            phone
          });
          WayfarerApp.setStore('wayfarer_trusted_contacts', contacts);
          contactForm.reset();
          renderContacts();
          WayfarerApp.toast('Trusted contact saved locally.');
        }
      });
    }

    const sosBtn = document.getElementById('sos-trigger-btn');
    if (sosBtn) {
      sosBtn.addEventListener('click', () => {
        let modal = document.getElementById('sos-confirm-modal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'sos-confirm-modal';
          modal.className = 'modal-backdrop';
          modal.innerHTML = `
            <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="sos-modal-title">
              <div class="modal-header">
                <h3 class="modal-title text-danger" id="sos-modal-title">Emergency SOS Confirmation (Prototype)</h3>
                <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
              </div>
              <div class="modal-body">
                <div class="demo-notice mb-2">
                  <span><strong>Frontend Prototype Notice:</strong> This interface demonstrates the SOS confirmation workflow. It does <strong>not</strong> dispatch real messages to authorities or contacts without a connected backend service.</span>
                </div>
                <p style="font-size:0.925rem;margin-bottom:12px;">
                  In an actual emergency, call <strong>112</strong> (National Emergency) or <strong>1363</strong> (24x7 Tourist Helpline) directly from your phone.
                </p>
                <div class="stat-box">
                  <span class="stat-box-label">Prepared Coordinates</span>
                  <strong>${latestCoords ? `${latestCoords.lat}, ${latestCoords.lon}` : 'Click "Share Live Location" to read GPS'}</strong>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary btn-sm" data-close-modal>Cancel</button>
                <button type="button" class="btn btn-danger btn-sm" id="confirm-sos-demo">Confirm SOS Preview</button>
              </div>
            </div>
          `;
          document.body.appendChild(modal);
          document.getElementById('confirm-sos-demo').addEventListener('click', () => {
            WayfarerApp.closeModal('sos-confirm-modal');
            WayfarerApp.toast('SOS preview logged locally. Call 112 for real emergencies.');
          });
        }
        WayfarerApp.openModal('sos-confirm-modal');
      });
    }

    const checkinBtn = document.getElementById('arrival-checkin-btn');
    const checkinStatus = document.getElementById('arrival-checkin-status');
    if (checkinBtn && checkinStatus) {
      const last = WayfarerApp.getStore('wayfarer_last_checkin', null);
      if (last) checkinStatus.textContent = `Last demo check-in: ${last}`;

      checkinBtn.addEventListener('click', () => {
        const now = new Date().toLocaleString();
        WayfarerApp.setStore('wayfarer_last_checkin', now);
        checkinStatus.textContent = `Last demo check-in: ${now}`;
        WayfarerApp.toast('Arrival check-in recorded locally.');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initSafetyUI);

  return {};
})();
