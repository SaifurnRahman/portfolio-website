// Tiny Supabase REST client (no extra dependency).
// Keys come from Vercel env vars: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY.
const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabaseReady = Boolean(URL && KEY);

const headers = { apikey: KEY, 'Content-Type': 'application/json' };

export async function selectRows(table, query = 'select=*') {
  if (!supabaseReady) throw new Error('Supabase is not configured');
  const res = await fetch(`${URL}/rest/v1/${table}?${query}`, { headers });
  if (!res.ok) throw new Error(`Supabase ${table}: ${res.status}`);
  return res.json();
}

export async function insertRow(table, row) {
  if (!supabaseReady) throw new Error('Supabase is not configured');
  const res = await fetch(`${URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: { ...headers, Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase ${table}: ${res.status}`);
}
