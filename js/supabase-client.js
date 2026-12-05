/* ==========================================================================
   WAYFARER — Supabase Client & Database Service Layer
   Email Auth + PostgreSQL Persistence
   ========================================================================== */

window.WayfarerSupabase = (() => {
  // Supabase Project URL and Publishable Key (never put secret keys in frontend code)
  const DEFAULT_SUPABASE_URL = 'https://mwdnowglrowbhhqxxosx.supabase.co';
  const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_RGLbsWAMB7WJCu9hYpNrng_otK3a9b3';

  let client = null;

  function getConfig() {
    const storedUrl = localStorage.getItem('wayfarer_supabase_url');
    const storedKey = localStorage.getItem('wayfarer_supabase_key');
    const url = storedUrl || DEFAULT_SUPABASE_URL;
    const key = storedKey || DEFAULT_SUPABASE_ANON_KEY;
    return { url, key };
  }

  function isConfigured() {
    const { url, key } = getConfig();
    return (
      Boolean(url) &&
      Boolean(key) &&
      url.startsWith('https://') &&
      !url.includes('YOUR_SUPABASE_PROJECT_URL') &&
      !key.includes('YOUR_SUPABASE_ANON_KEY')
    );
  }

  function saveRuntimeConfig(url, key) {
    localStorage.setItem('wayfarer_supabase_url', url.trim());
    localStorage.setItem('wayfarer_supabase_key', key.trim());
    client = null;
  }

  function getClient() {
    if (client) return client;
    if (!isConfigured() || !window.supabase) return null;
    const { url, key } = getConfig();
    client = window.supabase.createClient(url, key);
    return client;
  }

  async function getCurrentUser() {
    const sb = getClient();
    if (!sb) return null;
    const { data, error } = await sb.auth.getUser();
    if (error) return null;
    return data?.user || null;
  }

  async function getProfile() {
    const sb = getClient();
    const user = await getCurrentUser();
    if (!sb || !user) return null;

    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error || !data) {
      return {
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.email.split('@')[0],
        role: user.user_metadata?.role || 'traveller',
        vehicle_model: user.user_metadata?.vehicle_model || null,
        is_available: true
      };
    }
    return data;
  }

  async function upsertProfile(profile) {
    const sb = getClient();
    const user = await getCurrentUser();
    if (!sb || !user) return { error: new Error('Not authenticated') };

    return sb.from('profiles').upsert({
      id: user.id,
      email: user.email,
      full_name: profile.full_name,
      role: profile.role || 'traveller',
      vehicle_model: profile.vehicle_model || null,
      is_available: profile.is_available !== undefined ? profile.is_available : true,
      updated_at: new Date().toISOString()
    });
  }

  async function signOut() {
    const sb = getClient();
    if (sb) await sb.auth.signOut();
    localStorage.removeItem('wayfarer_session');
  }

  return {
    isConfigured,
    saveRuntimeConfig,
    getClient,
    getCurrentUser,
    getProfile,
    upsertProfile,
    signOut
  };
})();
