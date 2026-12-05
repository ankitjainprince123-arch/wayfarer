/* ==========================================================================
   WAYFARER — Core Application Utilities, Navigation, Modals & Toasts
   ========================================================================== */

window.WayfarerApp = (() => {
  // LocalStorage Helpers
  function getStore(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Toast Notifications
  function ensureToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  function toast(message, type = 'success', duration = 3500) {
    const container = ensureToastContainer();
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `
      <span>${escapeHtml(message)}</span>
    `;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, duration);
  }

  // HTML Escaping
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Modal System
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    const closeBtn = modal.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function initModals() {
    document.addEventListener('click', (e) => {
      const openTrigger = e.target.closest('[data-open-modal]');
      if (openTrigger) {
        openModal(openTrigger.getAttribute('data-open-modal'));
      }
      const closeTrigger = e.target.closest('[data-close-modal]');
      if (closeTrigger) {
        const backdrop = closeTrigger.closest('.modal-backdrop');
        if (backdrop) closeModal(backdrop.id);
      }
      if (e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => {
          closeModal(m.id);
        });
      }
    });
  }

  // Mobile Menu
  function initMobileMenu() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Auth Session Nav State (synced with Supabase if configured)
  async function updateAuthNav() {
    if (window.WayfarerSupabase && window.WayfarerSupabase.isConfigured()) {
      const user = await window.WayfarerSupabase.getCurrentUser();
      if (user) {
        const profile = await window.WayfarerSupabase.getProfile();
        setStore('wayfarer_session', {
          id: user.id,
          name: profile?.full_name || user.email.split('@')[0],
          email: user.email,
          role: profile?.role || 'traveller'
        });
      } else {
        localStorage.removeItem('wayfarer_session');
      }
    }

    const session = getStore('wayfarer_session', null);
    const navActions = document.getElementById('nav-actions');
    const mobileActions = document.getElementById('mobile-nav-actions');
    const isSubpage = window.location.pathname.includes('/pages/');
    const prefix = isSubpage ? '' : 'pages/';

    if (session && session.name) {
      const dashUrl = session.role === 'driver'
        ? `${prefix}dashboard-driver.html`
        : `${prefix}dashboard-traveller.html`;
      const html = `
        <a href="${dashUrl}" class="btn btn-soft btn-sm">${escapeHtml(session.name.split(' ')[0])} (${escapeHtml(session.role)})</a>
        <button type="button" class="btn btn-secondary btn-sm" data-logout-btn>Sign Out</button>
      `;
      if (navActions) navActions.innerHTML = html;
      if (mobileActions) mobileActions.innerHTML = html;
    }

    document.querySelectorAll('[data-logout-btn]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (window.WayfarerSupabase) {
          await window.WayfarerSupabase.signOut();
        } else {
          localStorage.removeItem('wayfarer_session');
        }
        toast('Signed out.');
        setTimeout(() => {
          window.location.href = isSubpage ? '../index.html' : 'index.html';
        }, 400);
      });
    });
  }

  // Image Fallback
  function initImageFallbacks() {
    document.addEventListener(
      'error',
      (e) => {
        if (e.target.tagName === 'IMG' && !e.target.dataset.fallbackApplied) {
          e.target.dataset.fallbackApplied = 'true';
          e.target.src =
            'data:image/svg+xml;charset=UTF-8,' +
            encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect fill="#EAF2ED" width="800" height="500"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#064E3B" font-family="sans-serif" font-size="22">WAYFARER Destination</text></svg>'
            );
        }
      },
      true
    );
  }

  // Initialize Lucide Icons safely
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function init() {
    initModals();
    initMobileMenu();
    updateAuthNav();
    initImageFallbacks();
    refreshIcons();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    getStore,
    setStore,
    toast,
    escapeHtml,
    openModal,
    closeModal,
    refreshIcons
  };
})();
