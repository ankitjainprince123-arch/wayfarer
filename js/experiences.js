/* ==========================================================================
   WAYFARER — Local Experiences Discovery
   ========================================================================== */

window.WayfarerExperiences = (() => {
  let activeCategory = 'All';
  let searchQuery = '';

  function getSavedIds() {
    return WayfarerApp.getStore('wayfarer_saved_experiences', ['exp-1']);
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
    WayfarerApp.setStore('wayfarer_saved_experiences', saved);
    renderExperiences();

    const sb = window.WayfarerSupabase?.getClient();
    const user = await window.WayfarerSupabase?.getCurrentUser();
    if (sb && user) {
      if (removing) {
        await sb.from('saved_items').delete().match({ user_id: user.id, item_type: 'experience', item_id: id });
      } else {
        await sb.from('saved_items').upsert({ user_id: user.id, item_type: 'experience', item_id: id }, { onConflict: 'user_id,item_type,item_id' });
      }
      WayfarerApp.toast(removing ? 'Removed from Supabase saved experiences.' : 'Saved experience to Supabase.');
    } else {
      WayfarerApp.toast(removing ? 'Removed from saved experiences.' : 'Saved locally.');
    }
  }

  function renderExperiences() {
    const grid = document.getElementById('experiences-grid');
    if (!grid) return;

    const saved = getSavedIds();
    const filtered = window.WAYFARER_DATA.experiences.filter((exp) => {
      const catMatch = activeCategory === 'All' || exp.category === activeCategory;
      const qMatch =
        !searchQuery ||
        exp.name.toLowerCase().includes(searchQuery) ||
        exp.location.toLowerCase().includes(searchQuery) ||
        exp.desc.toLowerCase().includes(searchQuery);
      return catMatch && qMatch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="panel" style="grid-column:1/-1;text-align:center;padding:36px;">
          <p class="text-muted">No sample local listings match your filter.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((exp) => {
        const isSaved = saved.includes(exp.id);
        return `
          <article class="card">
            <div class="card-media">
              <img src="${exp.image}" alt="${WayfarerApp.escapeHtml(exp.name)}" loading="lazy" />
              <span class="card-media-badge">${WayfarerApp.escapeHtml(exp.category)}</span>
            </div>
            <div class="card-body">
              <div class="card-meta" style="justify-content:space-between;">
                <span>${WayfarerApp.escapeHtml(exp.location)}</span>
                <span>★ ${exp.rating} (Sample)</span>
              </div>
              <h3 class="card-title">${WayfarerApp.escapeHtml(exp.name)}</h3>
              <p class="card-text">${WayfarerApp.escapeHtml(exp.desc)}</p>
              <div class="card-footer">
                <span style="font-size:0.85rem;font-weight:500;">${WayfarerApp.escapeHtml(exp.priceRange)}</span>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-secondary btn-sm" data-save-exp="${exp.id}">${isSaved ? 'Saved' : 'Save'}</button>
                  <button type="button" class="btn btn-primary btn-sm" data-explore-exp="${exp.id}">Explore</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-save-exp]').forEach((btn) => {
      btn.addEventListener('click', () => toggleSave(btn.dataset.saveExp));
    });

    grid.querySelectorAll('[data-explore-exp]').forEach((btn) => {
      btn.addEventListener('click', () => openExperienceModal(btn.dataset.exploreExp));
    });
  }

  function openExperienceModal(expId) {
    const exp = window.WAYFARER_DATA.experiences.find((e) => e.id === expId);
    if (!exp) return;

    let modal = document.getElementById('exp-detail-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'exp-detail-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="exp-modal-title">
          <div class="modal-header">
            <h3 class="modal-title" id="exp-modal-title">Local Experience</h3>
            <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
          </div>
          <div class="modal-body" id="exp-modal-body"></div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" data-close-modal>Close</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    document.getElementById('exp-modal-title').textContent = exp.name;
    document.getElementById('exp-modal-body').innerHTML = `
      <div class="demo-notice mb-2">
        <span><strong>Sample Business Listing:</strong> Ratings and pricing are representative sample data, not a live verified merchant feed.</span>
      </div>
      <div class="card-media mb-2" style="border-radius:var(--radius-sm);">
        <img src="${exp.image}" alt="${WayfarerApp.escapeHtml(exp.name)}" />
      </div>
      <div class="mb-1">
        <span class="badge badge-green">${WayfarerApp.escapeHtml(exp.category)}</span>
        <span class="badge">★ ${exp.rating}</span>
      </div>
      <p class="text-muted mb-1" style="font-size:0.875rem;">Location: ${WayfarerApp.escapeHtml(exp.location)} · Est. Spend: ${WayfarerApp.escapeHtml(exp.priceRange)}</p>
      <p style="font-size:0.925rem;">${WayfarerApp.escapeHtml(exp.desc)}</p>
    `;
    WayfarerApp.openModal('exp-detail-modal');
  }

  function initExperiences() {
    if (!document.getElementById('experiences-grid')) return;

    document.querySelectorAll('[data-exp-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('[data-exp-filter]').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeCategory = pill.dataset.expFilter;
        renderExperiences();
      });
    });

    const searchInput = document.getElementById('exp-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        renderExperiences();
      });
    }

    renderExperiences();
  }

  document.addEventListener('DOMContentLoaded', initExperiences);

  return { renderExperiences };
})();
