/* ==========================================================================
   WAYFARER — Destinations Discovery, Filtering, Detail View & Virtual Preview
   ========================================================================== */

window.WayfarerDestinations = (() => {
  let activeCategory = 'All';
  let searchQuery = '';

  function getSavedIds() {
    return WayfarerApp.getStore('wayfarer_saved_destinations', ['jaipur', 'kerala']);
  }

  async function toggleSave(id) {
    const saved = getSavedIds();
    const idx = saved.indexOf(id);
    const removing = idx >= 0;
    if (removing) {
      saved.splice(idx, 1);
    } else {
      saved.push(id);
    }
    WayfarerApp.setStore('wayfarer_saved_destinations', saved);
    renderGrid();

    const sb = window.WayfarerSupabase?.getClient();
    const user = await window.WayfarerSupabase?.getCurrentUser();
    if (sb && user) {
      if (removing) {
        await sb.from('saved_items').delete().match({ user_id: user.id, item_type: 'destination', item_id: id });
      } else {
        await sb.from('saved_items').upsert({ user_id: user.id, item_type: 'destination', item_id: id }, { onConflict: 'user_id,item_type,item_id' });
      }
      WayfarerApp.toast(removing ? 'Removed from Supabase saved destinations.' : 'Saved to your Supabase account.');
    } else {
      WayfarerApp.toast(removing ? 'Removed from saved destinations.' : 'Saved locally.');
    }
  }

  function renderGrid() {
    const grid = document.getElementById('destinations-grid');
    if (!grid) return;

    const savedIds = getSavedIds();
    const isSubpage = window.location.pathname.includes('/pages/');
    const prefix = isSubpage ? '' : 'pages/';

    const filtered = window.WAYFARER_DATA.destinations.filter((d) => {
      const matchesCat =
        activeCategory === 'All' ||
        (activeCategory === 'Popular' ? d.popular : d.category === activeCategory);
      const matchesQuery =
        !searchQuery ||
        d.name.toLowerCase().includes(searchQuery) ||
        d.location.toLowerCase().includes(searchQuery) ||
        d.shortDesc.toLowerCase().includes(searchQuery);
      return matchesCat && matchesQuery;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="panel" style="grid-column:1/-1;text-align:center;padding:40px;">
          <p class="text-muted">No destinations match your current filter. Try another category or keyword.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((d) => {
        const isSaved = savedIds.includes(d.id);
        return `
          <article class="card">
            <div class="card-media">
              <img src="${d.image}" alt="${WayfarerApp.escapeHtml(d.name)}, ${WayfarerApp.escapeHtml(d.location)}" loading="lazy" />
              <span class="card-media-badge">${WayfarerApp.escapeHtml(d.category)}</span>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <i data-lucide="map-pin" style="width:14px;height:14px;"></i>
                <span>${WayfarerApp.escapeHtml(d.location)}</span>
              </div>
              <h3 class="card-title">${WayfarerApp.escapeHtml(d.name)}</h3>
              <p class="card-text">${WayfarerApp.escapeHtml(d.shortDesc)}</p>
              <div class="card-footer">
                <button type="button" class="btn btn-secondary btn-sm" data-save-dest="${d.id}" aria-pressed="${isSaved}">
                  ${isSaved ? 'Saved' : 'Save'}
                </button>
                <a href="${prefix}destinations.html?id=${d.id}" class="btn btn-primary btn-sm">Explore</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-save-dest]').forEach((btn) => {
      btn.addEventListener('click', () => toggleSave(btn.dataset.saveDest));
    });

    WayfarerApp.refreshIcons();
  }

  function initFilters() {
    const pills = document.querySelectorAll('[data-dest-filter]');
    const searchInput = document.getElementById('dest-filter-search');

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeCategory = pill.dataset.destFilter;
        renderGrid();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        renderGrid();
      });
    }
  }

  function initVirtualPreview() {
    const select = document.getElementById('preview-dest-select');
    const stageImg = document.getElementById('preview-stage-img');
    const thumbsWrap = document.getElementById('preview-thumbs');
    const highlightsList = document.getElementById('preview-highlights');
    const titleEl = document.getElementById('preview-dest-title');
    const descEl = document.getElementById('preview-dest-desc');

    if (!select || !stageImg || !thumbsWrap) return;

    const dests = window.WAYFARER_DATA.destinations;
    select.innerHTML = dests
      .map((d) => `<option value="${d.id}">${WayfarerApp.escapeHtml(d.name)} (${WayfarerApp.escapeHtml(d.location)})</option>`)
      .join('');

    function renderPreview(destId) {
      const dest = dests.find((d) => d.id === destId) || dests[0];
      if (!dest) return;
      if (titleEl) titleEl.textContent = `${dest.name} — ${dest.location}`;
      if (descEl) descEl.textContent = dest.fullDesc;
      stageImg.src = dest.gallery[0];
      stageImg.alt = `${dest.name} landscape preview`;

      thumbsWrap.innerHTML = dest.gallery
        .map(
          (url, idx) => `
          <button type="button" class="preview-thumb ${idx === 0 ? 'active' : ''}" data-preview-src="${url}" aria-label="View photo ${idx + 1} of ${WayfarerApp.escapeHtml(dest.name)}">
            <img src="${url}" alt="${WayfarerApp.escapeHtml(dest.name)} gallery ${idx + 1}" loading="lazy" />
          </button>
        `
        )
        .join('');

      thumbsWrap.querySelectorAll('.preview-thumb').forEach((btn) => {
        btn.addEventListener('click', () => {
          thumbsWrap.querySelectorAll('.preview-thumb').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          stageImg.src = btn.dataset.previewSrc;
        });
      });

      if (highlightsList) {
        highlightsList.innerHTML = dest.highlights
          .map((h) => `<li style="padding:6px 0;border-bottom:1px solid var(--border-color);font-size:0.9rem;">• ${WayfarerApp.escapeHtml(h)}</li>`)
          .join('');
      }
    }

    select.addEventListener('change', () => renderPreview(select.value));
    renderPreview(dests[0].id);
  }

  function initDestinationDetailPage() {
    const detailWrap = document.getElementById('destination-detail-view');
    if (!detailWrap) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) return;

    const dest = window.WAYFARER_DATA.destinations.find((d) => d.id === id);
    if (!dest) return;

    detailWrap.classList.remove('hidden');
    detailWrap.innerHTML = `
      <div class="panel mb-3">
        <div class="split-layout-even">
          <div>
            <div class="card-media" style="border-radius:var(--radius-md);aspect-ratio:16/10;">
              <img src="${dest.image}" alt="${WayfarerApp.escapeHtml(dest.name)}" />
            </div>
          </div>
          <div>
            <span class="badge badge-green mb-1">${WayfarerApp.escapeHtml(dest.category)} · ${WayfarerApp.escapeHtml(dest.location)}</span>
            <h1 class="section-title mb-1">${WayfarerApp.escapeHtml(dest.name)}</h1>
            <p class="text-muted mb-2">${WayfarerApp.escapeHtml(dest.fullDesc)}</p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
              <div class="stat-box">
                <span class="stat-box-label">Best Time to Visit</span>
                <strong>${WayfarerApp.escapeHtml(dest.bestTime)}</strong>
              </div>
              <div class="stat-box">
                <span class="stat-box-label">Est. Daily Budget</span>
                <strong>₹${dest.avgDailyBudget.toLocaleString('en-IN')} / day</strong>
              </div>
            </div>
            <h4 class="mb-1">Key Highlights</h4>
            <ul class="mb-2" style="font-size:0.9rem;color:var(--text-secondary);">
              ${dest.highlights.map((h) => `<li>• ${WayfarerApp.escapeHtml(h)}</li>`).join('')}
            </ul>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <a href="planner.html?dest=${encodeURIComponent(dest.name)}" class="btn btn-primary btn-sm">Plan ${WayfarerApp.escapeHtml(dest.name)} Itinerary</a>
              <a href="taxi-pooling.html" class="btn btn-secondary btn-sm">Check Pooled Rides</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderGrid();
    initFilters();
    initVirtualPreview();
    initDestinationDetailPage();
  });

  return { renderGrid };
})();
