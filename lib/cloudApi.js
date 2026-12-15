export const OWNER_WHATSAPP = '40771306494';
export const WEB3FORMS_ACCESS_KEY = ''; // Optional: paste your Web3Forms Access Key here
export const SUPABASE_URL = 'https://ypsjkvafkjyuixmgbwet.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_qHtxUKwdHuhAFzsTkEJzMg_NPx0RY1w';
export const STRIPE_PAYMENT_LINK = ''; // Optional: paste your Stripe Payment Link URL here
export const ADMIN_EMAIL = 'admin@euroworkforce.com';
export const ADMIN_PASSWORD = '@Andreea93xxl'; // Change this to your private password

const CLEAN_URL = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');

function getHeaders(extra = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    ...extra
  };
  if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

export async function sendEmailNotification(subject, payload) {
  if (!WEB3FORMS_ACCESS_KEY) return;
  try {
    await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject,
        from_name: 'EuroWorkforce Pro',
        ...payload
      })
    });
  } catch (e) {
    // Ignore network errors
  }
}

export async function saveToSupabase(table, row) {
  if (!CLEAN_URL || !SUPABASE_ANON_KEY) return;
  try {
    await fetch(`${CLEAN_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: getHeaders({
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      }),
      body: JSON.stringify(row)
    });
  } catch (e) {
    // Ignore network errors
  }
}

export async function fetchFromSupabase() {
  if (!CLEAN_URL || !SUPABASE_ANON_KEY) return { workers: [], leads: [] };
  try {
    const headers = getHeaders();
    const [wRes, lRes] = await Promise.all([
      fetch(`${CLEAN_URL}/rest/v1/workers?select=*&order=created_at.desc`, { headers }),
      fetch(`${CLEAN_URL}/rest/v1/leads?select=*&order=created_at.desc`, { headers })
    ]);

    let workers = [];
    let leads = [];

    if (wRes.ok) {
      const rows = await wRes.json();
      workers = rows.map((row) => ({
        id: row.id,
        name: row.name,
        role: row.role,
        category: row.category || 'skilled',
        industry: row.industry || 'Welding & Metal',
        certification: row.certification || 'Verified Trade',
        country: row.country || 'Germany',
        languages: row.languages ? row.languages.split(',') : ['EN'],
        experience: row.experience || 3,
        immediate: row.immediate !== false,
        maskedPhone: row.masked_phone || '***',
        realPhone: row.real_phone || '',
        email: row.email || ''
      }));
    }

    if (lRes.ok) {
      leads = await lRes.json();
    }

    return { workers, leads };
  } catch (e) {
    return { workers: [], leads: [] };
  }
}
