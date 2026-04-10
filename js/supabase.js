const SUPABASE_URL = 'https://mxkjixkcfifezxdhdpmw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_VMSYJ2btQq1yNdQzAweJpg_kmkEuuXa';

const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Export for other scripts
window.supabaseClient = _supabase;
