/* ==========================================================================
   WAYFARER — AI Travel Itinerary Planner (Frontend Structured Generator)
   ========================================================================== */

window.WayfarerItinerary = (() => {
  let currentPlan = null;

  function findDestinationData(name) {
    const q = name.trim().toLowerCase();
    return (
      window.WAYFARER_DATA.destinations.find((d) => d.name.toLowerCase() === q) ||
      window.WAYFARER_DATA.destinations.find((d) => d.name.toLowerCase().includes(q)) ||
      null
    );
  }

  function buildSuggestedPlan(destName, days, budget, travellers, interests) {
    const destData = findDestinationData(destName);
    const pool = destData
      ? [...destData.attractions]
      : [
          { name: `${destName} Historic Quarter Walk`, interest: 'History', duration: '2 hrs', cost: 200, area: 'Central' },
          { name: `${destName} Local Market & Craft Street`, interest: 'Shopping', duration: '2 hrs', cost: 600, area: 'Old Town' },
          { name: `${destName} Scenic Viewpoint`, interest: 'Photography', duration: '1.5 hrs', cost: 0, area: 'Hilltop' },
          { name: `${destName} Botanical / Riverside Park`, interest: 'Nature', duration: '2 hrs', cost: 100, area: 'Riverside' },
          { name: `${destName} Cultural Heritage Shrine`, interest: 'Spirituality', duration: '1.5 hrs', cost: 0, area: 'Heritage Zone' },
          { name: `${destName} Outdoor Trail`, interest: 'Adventure', duration: '2.5 hrs', cost: 500, area: 'Outskirts' }
        ];

    const restaurants = destData
      ? destData.restaurants
      : [
          { name: `${destName} Regional Kitchen`, cuisine: 'Local Specialties', avgCost: 550 },
          { name: `${destName} Courtyard Cafe`, cuisine: 'Cafe & Bakery', avgCost: 400 }
        ];

    // Prioritize matching interests
    pool.sort((a, b) => {
      const aMatch = interests.includes(a.interest) ? 1 : 0;
      const bMatch = interests.includes(b.interest) ? 1 : 0;
      return bMatch - aMatch;
    });

    const planDays = [];
    let pointer = 0;
    const perPersonDailyFood = Math.round((budget / Math.max(days, 1) / Math.max(travellers, 1)) * 0.3);

    for (let d = 1; d <= days; d++) {
      const items = [];
      for (let slot = 0; slot < 2; slot++) {
        const attr = pool[pointer % pool.length];
        pointer++;
        const timeSlot = slot === 0 ? '09:30 AM' : '03:30 PM';
        items.push({
          id: `day-${d}-item-${slot}-${Date.now()}`,
          time: timeSlot,
          title: attr.name,
          category: attr.interest,
          duration: attr.duration,
          area: attr.area,
          estCost: attr.cost * travellers
        });
      }
      const rest = restaurants[(d - 1) % restaurants.length];
      items.splice(1, 0, {
        id: `day-${d}-lunch-${Date.now()}`,
        time: '01:00 PM',
        title: `Lunch at ${rest.name}`,
        category: 'Food',
        duration: '1.5 hrs',
        area: rest.cuisine,
        estCost: Math.min(rest.avgCost, Math.max(300, perPersonDailyFood)) * travellers
      });

      planDays.push({ day: d, items });
    }

    return {
      id: `itin-${Date.now()}`,
      destination: destData ? destData.name : destName,
      days,
      budget,
      travellers,
      interests,
      createdAt: new Date().toISOString(),
      schedule: planDays
    };
  }

  function renderPlan() {
    const output = document.getElementById('itinerary-output');
    if (!output || !currentPlan) return;

    let totalEst = 0;
    currentPlan.schedule.forEach((day) => {
      day.items.forEach((item) => {
        totalEst += Number(item.estCost) || 0;
      });
    });

    const daysHtml = currentPlan.schedule
      .map(
        (dayObj) => `
        <div class="itinerary-day" data-day="${dayObj.day}">
          <div class="itinerary-day-header">
            <h4 class="itinerary-day-title">Day ${dayObj.day} — ${WayfarerApp.escapeHtml(currentPlan.destination)}</h4>
            <button type="button" class="btn btn-soft btn-sm" data-add-activity="${dayObj.day}">+ Add Activity</button>
          </div>
          <div class="itinerary-items">
            ${
              dayObj.items.length === 0
                ? `<p class="text-muted" style="font-size:0.875rem;">No activities scheduled for this day yet.</p>`
                : dayObj.items
                    .map(
                      (item) => `
                <div class="itinerary-item" data-item-id="${item.id}">
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                      <span class="badge badge-green">${WayfarerApp.escapeHtml(item.time)}</span>
                      <span class="badge">${WayfarerApp.escapeHtml(item.category)}</span>
                      <span class="text-muted" style="font-size:0.8rem;">${WayfarerApp.escapeHtml(item.duration)} · ${WayfarerApp.escapeHtml(item.area)}</span>
                    </div>
                    <strong style="font-size:1rem;">${WayfarerApp.escapeHtml(item.title)}</strong>
                    <div class="text-muted" style="font-size:0.82rem;margin-top:2px;">Est. Expense: ₹${Number(item.estCost).toLocaleString('en-IN')}</div>
                  </div>
                  <div class="itinerary-item-actions">
                    <button type="button" class="btn btn-secondary btn-sm" data-edit-item="${dayObj.day}:${item.id}">Edit</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-remove-item="${dayObj.day}:${item.id}">Remove</button>
                  </div>
                </div>
              `
                    )
                    .join('')
            }
          </div>
        </div>
      `
      )
      .join('');

    output.innerHTML = `
      <div class="demo-notice mb-2">
        <span><strong>Suggested Itinerary Notice:</strong> This schedule is an AI-assisted frontend suggestion based on curated destination data, not a verified live booking.</span>
      </div>
      <div class="panel mb-2" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
        <div>
          <h3 style="font-family:var(--font-serif);font-size:1.4rem;">${WayfarerApp.escapeHtml(currentPlan.destination)} · ${currentPlan.days} Day(s)</h3>
          <p class="text-muted" style="font-size:0.875rem;">
            ${currentPlan.travellers} Traveller(s) · Target Budget: ₹${Number(currentPlan.budget).toLocaleString('en-IN')} · Est. Activity Cost: <strong>₹${totalEst.toLocaleString('en-IN')}</strong>
          </p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="regenerate-itinerary-btn">Regenerate</button>
          <button type="button" class="btn btn-primary btn-sm" id="save-itinerary-btn">Save to My Trips</button>
        </div>
      </div>
      ${daysHtml}
    `;

    bindPlanActions();
  }

  function bindPlanActions() {
    const regenBtn = document.getElementById('regenerate-itinerary-btn');
    const saveBtn = document.getElementById('save-itinerary-btn');

    if (regenBtn) {
      regenBtn.addEventListener('click', () => {
        // Rotate attractions slightly for fresh suggestion
        currentPlan.schedule.reverse();
        currentPlan.schedule.forEach((d, idx) => {
          d.day = idx + 1;
        });
        renderPlan();
        WayfarerApp.toast('Itinerary sequence regenerated.');
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        const saved = WayfarerApp.getStore('wayfarer_itineraries', []);
        const existsIdx = saved.findIndex((p) => p.id === currentPlan.id);
        if (existsIdx >= 0) saved[existsIdx] = currentPlan;
        else saved.unshift(currentPlan);
        WayfarerApp.setStore('wayfarer_itineraries', saved);

        const sb = window.WayfarerSupabase?.getClient();
        const user = await window.WayfarerSupabase?.getCurrentUser();
        if (sb && user) {
          const { error } = await sb.from('itineraries').insert({
            user_id: user.id,
            destination: currentPlan.destination,
            days: currentPlan.days,
            budget: currentPlan.budget,
            travellers: currentPlan.travellers,
            interests: currentPlan.interests,
            schedule: currentPlan.schedule
          });
          if (error) {
            WayfarerApp.toast(`Saved locally, but Supabase sync failed: ${error.message}`, 'error');
            return;
          }
          WayfarerApp.toast('Itinerary saved to your Supabase account.');
        } else {
          WayfarerApp.toast('Itinerary saved locally. Sign in to sync to Supabase.');
        }
      });
    }

    document.querySelectorAll('[data-remove-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [dayNum, itemId] = btn.dataset.removeItem.split(':');
        const dayObj = currentPlan.schedule.find((d) => d.day === Number(dayNum));
        if (!dayObj) return;
        dayObj.items = dayObj.items.filter((i) => i.id !== itemId);
        renderPlan();
        WayfarerApp.toast('Activity removed.');
      });
    });

    document.querySelectorAll('[data-edit-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [dayNum, itemId] = btn.dataset.editItem.split(':');
        const dayObj = currentPlan.schedule.find((d) => d.day === Number(dayNum));
        const item = dayObj?.items.find((i) => i.id === itemId);
        if (!item) return;

        openActivityEditor(Number(dayNum), item);
      });
    });

    document.querySelectorAll('[data-add-activity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dayNum = Number(btn.dataset.addActivity);
        openActivityEditor(dayNum, null);
      });
    });
  }

  function openActivityEditor(dayNum, existingItem) {
    let modal = document.getElementById('itinerary-editor-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'itinerary-editor-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="editor-modal-title">
          <div class="modal-header">
            <h3 class="modal-title" id="editor-modal-title">Edit Activity</h3>
            <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
          </div>
          <form id="itinerary-editor-form">
            <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
              <input type="hidden" id="edit-day-num" />
              <input type="hidden" id="edit-item-id" />
              <div class="form-group">
                <label class="form-label" for="edit-title">Activity / Place Name</label>
                <input class="form-input" id="edit-title" required />
              </div>
              <div class="grid-2" style="gap:12px;">
                <div class="form-group">
                  <label class="form-label" for="edit-time">Time</label>
                  <input class="form-input" id="edit-time" placeholder="e.g. 11:00 AM" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="edit-duration">Duration</label>
                  <input class="form-input" id="edit-duration" placeholder="e.g. 2 hrs" required />
                </div>
              </div>
              <div class="grid-2" style="gap:12px;">
                <div class="form-group">
                  <label class="form-label" for="edit-category">Category</label>
                  <select class="form-select" id="edit-category">
                    <option>History</option><option>Food</option><option>Nature</option>
                    <option>Adventure</option><option>Shopping</option><option>Spirituality</option>
                    <option>Photography</option><option>Relaxation</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="edit-cost">Estimated Cost (₹)</label>
                  <input type="number" min="0" class="form-input" id="edit-cost" required />
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-close-modal>Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm">Save Activity</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById('itinerary-editor-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const dNum = Number(document.getElementById('edit-day-num').value);
        const iId = document.getElementById('edit-item-id').value;
        const dayObj = currentPlan.schedule.find((d) => d.day === dNum);
        if (!dayObj) return;

        const payload = {
          id: iId || `custom-${Date.now()}`,
          title: document.getElementById('edit-title').value.trim(),
          time: document.getElementById('edit-time').value.trim(),
          duration: document.getElementById('edit-duration').value.trim(),
          category: document.getElementById('edit-category').value,
          area: currentPlan.destination,
          estCost: Number(document.getElementById('edit-cost').value) || 0
        };

        if (iId) {
          const idx = dayObj.items.findIndex((i) => i.id === iId);
          if (idx >= 0) dayObj.items[idx] = payload;
        } else {
          dayObj.items.push(payload);
        }

        WayfarerApp.closeModal('itinerary-editor-modal');
        renderPlan();
        WayfarerApp.toast('Itinerary updated.');
      });
    }

    document.getElementById('editor-modal-title').textContent = existingItem
      ? `Edit Day ${dayNum} Activity`
      : `Add Activity to Day ${dayNum}`;
    document.getElementById('edit-day-num').value = dayNum;
    document.getElementById('edit-item-id').value = existingItem ? existingItem.id : '';
    document.getElementById('edit-title').value = existingItem ? existingItem.title : '';
    document.getElementById('edit-time').value = existingItem ? existingItem.time : '05:30 PM';
    document.getElementById('edit-duration').value = existingItem ? existingItem.duration : '1.5 hrs';
    document.getElementById('edit-category').value = existingItem ? existingItem.category : 'History';
    document.getElementById('edit-cost').value = existingItem ? existingItem.estCost : 300;

    WayfarerApp.openModal('itinerary-editor-modal');
  }

  function initPlannerForm() {
    const form = document.getElementById('itinerary-form');
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const preDest = params.get('dest');
    const destInput = document.getElementById('itin-destination');
    if (preDest && destInput) destInput.value = preDest;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const destination = document.getElementById('itin-destination').value.trim();
      const days = Math.min(10, Math.max(1, Number(document.getElementById('itin-days').value) || 3));
      const budget = Math.max(1000, Number(document.getElementById('itin-budget').value) || 12000);
      const travellers = Math.max(1, Number(document.getElementById('itin-travellers').value) || 2);
      const interests = Array.from(form.querySelectorAll('input[name="interest"]:checked')).map((el) => el.value);

      if (!destination) {
        WayfarerApp.toast('Please enter a destination.', 'error');
        return;
      }

      currentPlan = buildSuggestedPlan(
        destination,
        days,
        budget,
        travellers,
        interests.length ? interests : ['History', 'Food']
      );
      renderPlan();
      WayfarerApp.toast(`Suggested ${days}-day itinerary generated for ${currentPlan.destination}.`);
    });

    // Generate an initial preview plan so the section is immediately helpful
    currentPlan = buildSuggestedPlan(
      (destInput && destInput.value) || 'Jaipur',
      3,
      15000,
      2,
      ['History', 'Food', 'Photography']
    );
    renderPlan();
  }

  document.addEventListener('DOMContentLoaded', initPlannerForm);

  return { buildSuggestedPlan };
})();
