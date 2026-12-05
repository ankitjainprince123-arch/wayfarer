/* ==========================================================================
   WAYFARER — Supabase Email Authentication (Sign In, Sign Up, Reset)
   ========================================================================== */

window.WayfarerAuth = (() => {
  let activeRole = 'traveller';
  let activeMode = 'signin'; // signin | signup | forgot

  function initSupabaseSetupBanner() {
    const statusText = document.getElementById('supabase-status-text');
    const setupBox = document.getElementById('supabase-setup-box');
    const saveBtn = document.getElementById('sb-save-config-btn');
    if (!statusText || !setupBox) return;

    const configured = window.WayfarerSupabase && window.WayfarerSupabase.isConfigured();
    if (configured) {
      statusText.innerHTML = `<strong>Supabase Connected:</strong> Email authentication and database sync are active.`;
      setupBox.classList.add('hidden');
    } else {
      statusText.innerHTML = `<strong>Supabase Setup Needed:</strong> Enter your Supabase Project URL &amp; Anon Key below (or in <code>js/supabase-client.js</code>) to enable live Email Auth.`;
      setupBox.classList.remove('hidden');
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const url = document.getElementById('sb-url-input').value.trim();
        const key = document.getElementById('sb-key-input').value.trim();
        if (!url.startsWith('https://') || key.length < 20) {
          WayfarerApp.toast('Please enter a valid Supabase URL and Anon Key.', 'error');
          return;
        }
        window.WayfarerSupabase.saveRuntimeConfig(url, key);
        WayfarerApp.toast('Supabase configuration saved. Ready for Email Auth.');
        initSupabaseSetupBanner();
      });
    }
  }

  function initAuth() {
    const form = document.getElementById('auth-form');
    if (!form) return;

    initSupabaseSetupBanner();

    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'signup') activeMode = 'signup';
    if (params.get('role') === 'driver') activeRole = 'driver';

    const roleBtns = document.querySelectorAll('[data-auth-role]');
    const modeBtns = document.querySelectorAll('[data-auth-mode]');
    const nameGroup = document.getElementById('auth-name-group');
    const vehicleGroup = document.getElementById('auth-vehicle-group');
    const passwordGroup = document.getElementById('auth-password-group');
    const titleEl = document.getElementById('auth-title');
    const submitBtn = document.getElementById('auth-submit-btn');

    function syncUI() {
      roleBtns.forEach((b) => b.classList.toggle('active', b.dataset.authRole === activeRole));
      modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.authMode === activeMode));

      if (activeMode === 'signin') {
        titleEl.textContent = `Sign in as ${activeRole === 'driver' ? 'Driver' : 'Traveller'}`;
        submitBtn.textContent = 'Sign In with Email';
        nameGroup.classList.add('hidden');
        vehicleGroup.classList.add('hidden');
        passwordGroup.classList.remove('hidden');
      } else if (activeMode === 'signup') {
        titleEl.textContent = `Create ${activeRole === 'driver' ? 'Driver' : 'Traveller'} Account`;
        submitBtn.textContent = 'Sign Up with Email';
        nameGroup.classList.remove('hidden');
        vehicleGroup.classList.toggle('hidden', activeRole !== 'driver');
        passwordGroup.classList.remove('hidden');
      } else {
        titleEl.textContent = 'Reset Password via Email';
        submitBtn.textContent = 'Send Reset Link';
        nameGroup.classList.add('hidden');
        vehicleGroup.classList.add('hidden');
        passwordGroup.classList.add('hidden');
      }
    }

    roleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRole = btn.dataset.authRole;
        syncUI();
      });
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMode = btn.dataset.authMode;
        syncUI();
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('auth-email').value.trim();
      const name = document.getElementById('auth-name').value.trim();
      const password = document.getElementById('auth-password').value;
      const vehicle = document.getElementById('auth-vehicle').value.trim();

      if (!email || !email.includes('@')) {
        WayfarerApp.toast('Please enter a valid email address.', 'error');
        return;
      }

      const sb = window.WayfarerSupabase?.getClient();
      if (!sb) {
        WayfarerApp.toast('Please enter your Supabase URL and Anon Key above first.', 'error');
        return;
      }

      submitBtn.disabled = true;
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Please wait...';

      try {
        if (activeMode === 'forgot') {
          const { error } = await sb.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.href
          });
          if (error) throw error;
          WayfarerApp.toast(`Password reset email sent to ${email}.`);
          activeMode = 'signin';
          syncUI();
          return;
        }

        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }

        if (activeMode === 'signup') {
          if (!name) throw new Error('Please enter your full name.');

          const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: name,
                role: activeRole,
                vehicle_model: activeRole === 'driver' ? (vehicle || null) : null
              }
            }
          });
          if (error) throw error;

          if (data.user && data.session) {
            await window.WayfarerSupabase.upsertProfile({
              full_name: name,
              role: activeRole,
              vehicle_model: activeRole === 'driver' ? (vehicle || null) : null
            });
            WayfarerApp.setStore('wayfarer_session', {
              id: data.user.id,
              name,
              email,
              role: activeRole
            });
            WayfarerApp.toast(`Account created! Welcome, ${name}.`);
            setTimeout(() => {
              window.location.href =
                activeRole === 'driver' ? 'dashboard-driver.html' : 'dashboard-traveller.html';
            }, 500);
          } else {
            WayfarerApp.toast('Check your email inbox to confirm your account, then sign in.');
            activeMode = 'signin';
            syncUI();
          }
          return;
        }

        // Sign In
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;

        const profile = await window.WayfarerSupabase.getProfile();
        const role = profile?.role || activeRole;
        const displayName = profile?.full_name || email.split('@')[0];

        WayfarerApp.setStore('wayfarer_session', {
          id: data.user.id,
          name: displayName,
          email,
          role
        });

        WayfarerApp.toast(`Signed in as ${displayName}.`);
        setTimeout(() => {
          window.location.href =
            role === 'driver' ? 'dashboard-driver.html' : 'dashboard-traveller.html';
        }, 450);
      } catch (err) {
        WayfarerApp.toast(err.message || 'Authentication failed.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });

    syncUI();
  }

  document.addEventListener('DOMContentLoaded', initAuth);

  return {};
})();
