'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_WORKERS } from '../lib/workersDatabase';
import { TRANSLATIONS } from '../lib/translations';

// CONFIGURE YOUR CONTACT, EMAIL NOTIFICATIONS, DATABASE & ADMIN LOGIN:
const OWNER_WHATSAPP = '40771306494';
const WEB3FORMS_ACCESS_KEY = ''; // Optional: paste your Web3Forms Access Key here
const SUPABASE_URL = 'https://ypsjkvafkjyuixmgbwet.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_qHtxUKwdHuhAFzsTkEJzMg_NPx0RY1w';
const STRIPE_PAYMENT_LINK = ''; // Optional: paste your Stripe Payment Link URL here
const ADMIN_EMAIL = 'admin@euroworkforce.com';
const ADMIN_PASSWORD = '@Andreea93xxl';

function getSupabaseHeaders(extra = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    ...extra
  };
  if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

const CLEAN_SUPABASE_URL = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');

async function sendEmailNotification(subject, payload) {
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
    // Ignore network errors so UI never blocks
  }
}

async function saveToSupabase(table, row) {
  if (!CLEAN_SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  try {
    await fetch(`${CLEAN_SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: getSupabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      }),
      body: JSON.stringify(row)
    });
  } catch (e) {
    // Ignore network errors
  }
}

export default function EuroWorkforcePortal() {
  const [lang, setLang] = useState('en');
  const t = TRANSLATIONS[lang];

  const [workers, setWorkers] = useState(INITIAL_WORKERS);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('workers');

  // Filters
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('ALL');
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);

  // Quick company form
  const [compName, setCompName] = useState('');
  const [compContact, setCompContact] = useState('');
  const [compNeed, setCompNeed] = useState('');

  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [accountType, setAccountType] = useState('worker');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState('');
  const [authCategory, setAuthCategory] = useState('skilled');
  const [authIndustry, setAuthIndustry] = useState('Welding & Metal');
  const [authCountry, setAuthCountry] = useState('Germany');
  const [authPhone, setAuthPhone] = useState('');
  const [authError, setAuthError] = useState('');

  // Unlock Modal
  const [unlockModalData, setUnlockModalData] = useState(null);

  useEffect(() => {
    let localWorkers = [];
    let localLeads = [];

    try {
      localWorkers = JSON.parse(localStorage.getItem('ew_custom_workers') || '[]');
      localLeads = JSON.parse(localStorage.getItem('ew_company_leads') || '[]');
      const savedUsers = JSON.parse(localStorage.getItem('ew_users') || '[]');
      const savedSession = JSON.parse(localStorage.getItem('ew_current_user') || 'null');

      if (localWorkers.length > 0) setWorkers([...localWorkers, ...INITIAL_WORKERS]);
      if (localLeads.length > 0) setLeads(localLeads);
      if (savedUsers.length > 0) setUsers(savedUsers);
      if (savedSession) setCurrentUser(savedSession);
    } catch (e) {
      // Ignore storage errors
    }

    async function loadCloudData() {
      if (!CLEAN_SUPABASE_URL || !SUPABASE_ANON_KEY) return;
      try {
        const headers = getSupabaseHeaders();

        const [wRes, lRes] = await Promise.all([
          fetch(`${CLEAN_SUPABASE_URL}/rest/v1/workers?select=*&order=created_at.desc`, { headers }),
          fetch(`${CLEAN_SUPABASE_URL}/rest/v1/leads?select=*&order=created_at.desc`, { headers })
        ]);

        if (wRes.ok) {
          const rows = await wRes.json();
          const mapped = rows.map((row) => ({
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

          const seen = new Set(mapped.map((m) => m.id));
          const mergedCustom = [...mapped, ...localWorkers.filter((lw) => !seen.has(lw.id))];
          setWorkers([...mergedCustom, ...INITIAL_WORKERS]);
        }

        if (lRes.ok) {
          const cloudLeads = await lRes.json();
          const seenLeads = new Set(cloudLeads.map((cl) => cl.id));
          setLeads([...cloudLeads, ...localLeads.filter((ll) => !seenLeads.has(ll.id))]);
        }
      } catch (e) {
        // Ignore cloud fetch errors
      }
    }

    loadCloudData();
  }, []);

  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      if (categoryFilter !== 'all' && w.category !== categoryFilter) return false;
      if (industryFilter !== 'ALL' && w.industry !== industryFilter) return false;
      if (countryFilter !== 'ALL' && w.country !== countryFilter) return false;
      if (searchTerm.trim() !== '') {
        const q = searchTerm.toLowerCase();
        const matchRole = w.role.toLowerCase().includes(q);
        const matchName = w.name.toLowerCase().includes(q);
        const matchCert = w.certification.toLowerCase().includes(q);
        if (!matchRole && !matchName && !matchCert) return false;
      }
      return true;
    });
  }, [workers, categoryFilter, industryFilter, countryFilter, searchTerm]);

  const openAuth = (mode = 'login', defaultType = 'worker') => {
    setAuthMode(mode);
    setAccountType(defaultType);
    setAuthError('');
    setShowAuthModal(true);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const cleanEmail = authEmail.trim().toLowerCase();

    if (authMode === 'login') {
      if (cleanEmail === ADMIN_EMAIL.toLowerCase() && authPassword === ADMIN_PASSWORD) {
        const adminObj = { email: cleanEmail, name: 'Admin', accountType: 'admin' };
        setCurrentUser(adminObj);
        localStorage.setItem('ew_current_user', JSON.stringify(adminObj));
        setShowAuthModal(false);
        setActiveTab('dashboard');
        return;
      }

      const found = users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === authPassword
      );
      if (!found) {
        setAuthError(t.authErrorInvalid);
        return;
      }
      setCurrentUser(found);
      localStorage.setItem('ew_current_user', JSON.stringify(found));
      setShowAuthModal(false);
      setActiveTab('dashboard');
    } else {
      const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
      if (exists || cleanEmail === ADMIN_EMAIL.toLowerCase()) {
        setAuthError(t.authErrorExists);
        return;
      }

      const newUser = {
        id: `USR-${Date.now()}`,
        email: cleanEmail,
        password: authPassword,
        name: authName,
        accountType,
        role: authRole,
        category: authCategory,
        industry: authIndustry,
        country: authCountry,
        phone: authPhone
      };

      const updatedUsers = [newUser, ...users];
      setUsers(updatedUsers);
      localStorage.setItem('ew_users', JSON.stringify(updatedUsers));
      setCurrentUser(newUser);
      localStorage.setItem('ew_current_user', JSON.stringify(newUser));

      if (accountType === 'worker') {
        const parts = authName.trim().split(' ');
        const shortName = parts.length > 1 ? `${parts[0]} ${parts[1].charAt(0)}.` : authName;
        const workerId = `W-${Date.now().toString().slice(-6)}`;
        const newWorker = {
          id: workerId,
          name: shortName,
          role: authRole || 'General Worker',
          category: authCategory,
          industry: authIndustry,
          certification: authCategory === 'skilled' ? 'Verified Trade' : 'EU Work Ready',
          country: authCountry,
          languages: [lang.toUpperCase(), 'EN'],
          experience: authCategory === 'skilled' ? 4 : 2,
          immediate: true,
          maskedPhone: `${authPhone.slice(0, 6)} *** ***`,
          realPhone: authPhone,
          email: cleanEmail
        };

        const updatedWorkers = [newWorker, ...workers];
        setWorkers(updatedWorkers);
        localStorage.setItem(
          'ew_custom_workers',
          JSON.stringify(updatedWorkers.filter((w) => w.realPhone))
        );

        await saveToSupabase('workers', {
          id: newWorker.id,
          name: newWorker.name,
          role: newWorker.role,
          category: newWorker.category,
          industry: newWorker.industry,
          certification: newWorker.certification,
          country: newWorker.country,
          languages: newWorker.languages.join(','),
          experience: newWorker.experience,
          immediate: true,
          masked_phone: newWorker.maskedPhone,
          real_phone: newWorker.realPhone,
          email: newWorker.email
        });

        await sendEmailNotification(`Muncitor Nou Inscris: ${authName} (${authRole})`, {
          Tip: 'Inregistrare Muncitor',
          Nume_Complet: authName,
          Meserie: authRole,
          Categorie: authCategory,
          Domeniu: authIndustry,
          Tara_Dorita: authCountry,
          Telefon_WhatsApp: authPhone,
          Email: cleanEmail
        });
      } else {
        await sendEmailNotification(`Firma Noua Inregistrata: ${authName}`, {
          Tip: 'Cont Nou Firma',
          Firma: authName,
          Tara: authCountry,
          Telefon_WhatsApp: authPhone,
          Email: cleanEmail
        });
      }

      setShowAuthModal(false);
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ew_current_user');
    setActiveTab('workers');
  };

  const handleQuickCompanySubmit = async (e) => {
    e.preventDefault();
    if (!compName || !compContact) return;
    const newLead = {
      id: `LEAD-${Date.now()}`,
      company: compName,
      contact: compContact,
      details: compNeed,
      date: new Date().toLocaleDateString()
    };
    const updated = [newLead, ...leads];
    setLeads(updated);
    localStorage.setItem('ew_company_leads', JSON.stringify(updated));

    await saveToSupabase('leads', newLead);
    await sendEmailNotification(`Cerere Noua Muncitori de la ${compName}`, {
      Tip: 'Cerere Echipa Firma',
      Firma: compName,
      Contact_Firma: compContact,
      Detalii_Cerere: compNeed
    });

    const msg = encodeURIComponent(
      `New Company Request:\nCompany: ${compName}\nContact: ${compContact}\nNeed: ${compNeed}`
    );
    setCompName('');
    setCompContact('');
    setCompNeed('');
    alert(t.reqSentAlert);
    window.open(`https://wa.me/${OWNER_WHATSAPP}?text=${msg}`, '_blank');
  };

  const openWhatsAppForUnlock = async (itemTitle, priceLabel) => {
    await sendEmailNotification(`Cerere Deblocare / Pachet: ${itemTitle}`, {
      Tip: 'Intentie Plata / Deblocare Contact',
      Selectie: itemTitle,
      Tarif: priceLabel
    });

    const msg = encodeURIComponent(
      `Hello! Our company wants to unlock / activate: ${itemTitle} (${priceLabel}). Please send payment details.`
    );
    window.open(`https://wa.me/${OWNER_WHATSAPP}?text=${msg}`, '_blank');
  };

  const customRegisteredWorkers = workers.filter((w) => w.realPhone);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* TOP HEADER WITH LOGIN */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500 text-slate-950 font-extrabold flex items-center justify-center text-lg">
              EW
            </div>
            <div>
              <div className="font-bold tracking-wide text-lg leading-tight">
                EUROWORKFORCE <span className="text-amber-400">PRO</span>
              </div>
              <div className="text-xs text-slate-400">{t.brandSub}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* 5 LANGUAGE SWITCHER */}
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
              {['en', 'ro', 'de', 'nl', 'es'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 rounded text-xs font-bold uppercase transition cursor-pointer ${
                    lang === code
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* LOGIN / ACCOUNT BUTTON */}
            {!currentUser ? (
              <button
                onClick={() => openAuth('login', 'worker')}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition cursor-pointer"
              >
                {t.loginBtn}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-amber-500/50 text-amber-300 text-xs font-bold cursor-pointer"
                >
                  {currentUser.name}
                </button>
                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/60 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  {t.logoutBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold">
              {t.heroBadge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              {t.heroTitle}
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
              {t.heroSub}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => setActiveTab('pricing')}
                className="px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
              >
                {t.ctaHire}
              </button>
              <button
                onClick={() => openAuth('register', 'worker')}
                className="px-5 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold text-sm border border-slate-600 transition cursor-pointer"
              >
                {t.ctaRegister}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-700/80 max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">
                  {workers.length}+
                </div>
                <div className="text-xs text-slate-400">{t.statWorkers}</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">6</div>
                <div className="text-xs text-slate-400">{t.statCountries}</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">5</div>
                <div className="text-xs text-slate-400">{t.statSectors}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-800/90 border border-slate-700 rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-amber-400">{t.quickTitle}</h2>
            <p className="text-xs text-slate-300 mt-1 mb-4">{t.quickSub}</p>
            <form onSubmit={handleQuickCompanySubmit} className="space-y-3">
              <input
                type="text"
                required
                value={compName}
                onChange={(e) => setCompName(e.target.value)}
                placeholder={t.compNamePh}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
              <input
                type="text"
                required
                value={compContact}
                onChange={(e) => setCompContact(e.target.value)}
                placeholder={t.compPhonePh}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
              <textarea
                rows={3}
                value={compNeed}
                onChange={(e) => setCompNeed(e.target.value)}
                placeholder={t.compNeedPh}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
              >
                {t.sendReqBtn}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* NAVIGATION TABS */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap gap-2 py-3">
          <button
            onClick={() => setActiveTab('workers')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              activeTab === 'workers'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.tabWorkers} ({workers.length})
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              activeTab === 'pricing'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.tabPricing}
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.tabDashboard}
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'workers' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: t.filterAll },
                  { id: 'skilled', label: t.filterSkilled },
                  { id: 'unskilled', label: t.filterUnskilled }
                ].map((btn) => (
                  <button
                    key={btn.id}
                    onClick={() => {
                      setCategoryFilter(btn.id);
                      setVisibleCount(24);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      categoryFilter === btn.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
                />
                <select
                  value={industryFilter}
                  onChange={(e) => setIndustryFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="ALL">{t.allIndustries}</option>
                  <option value="Welding & Metal">Welding & Metal</option>
                  <option value="Construction">Construction</option>
                  <option value="Electrical & Tech">Electrical & Tech</option>
                  <option value="Logistics & Drivers">Logistics & Drivers</option>
                  <option value="Agriculture & Food">Agriculture & Food</option>
                  <option value="Hospitality & Care">Hospitality & Care</option>
                </select>
                <select
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="ALL">{t.allCountries}</option>
                  <option value="Germany">Germany</option>
                  <option value="Netherlands">Netherlands</option>
                  <option value="Spain">Spain</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Italy">Italy</option>
                  <option value="Belgium">Belgium</option>
                </select>
              </div>

              <div className="text-xs text-slate-500 font-medium">
                {t.showingText} {Math.min(visibleCount, filteredWorkers.length)} {t.ofText}{' '}
                <span className="font-bold text-slate-900">{filteredWorkers.length}</span>{' '}
                {t.workersWord}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredWorkers.slice(0, visibleCount).map((worker) => (
                <div
                  key={worker.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono text-slate-400">{worker.id}</span>
                        <h3 className="font-bold text-base text-slate-900">{worker.name}</h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          worker.category === 'skilled'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {worker.category === 'skilled' ? t.skilledTag : t.unskilledTag}
                      </span>
                    </div>

                    <div className="mt-2 font-semibold text-sm text-slate-800">{worker.role}</div>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <div>
                        <strong>Sector:</strong> {worker.industry} • {worker.experience}{' '}
                        {t.yearsExp}
                      </div>
                      <div>
                        <strong>Cert:</strong> {worker.certification}
                      </div>
                      <div>
                        <strong>Target:</strong> {worker.country} ({worker.languages.join(', ')})
                      </div>
                      <div className="text-emerald-600 font-semibold">
                        ● {worker.immediate ? t.availNow : t.availSoon}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-slate-400">
                      {worker.maskedPhone}
                    </span>
                    <button
                      onClick={() =>
                        setUnlockModalData({
                          title: `${worker.name} - ${worker.role} (${worker.id})`,
                          price: '€19'
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white text-xs font-bold transition cursor-pointer"
                    >
                      {t.unlockBtn}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {visibleCount < filteredWorkers.length && (
              <div className="text-center pt-4">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 30)}
                  className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
                >
                  {t.loadMore} (+30)
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold">{t.pricingTitle}</h2>
              <p className="text-slate-600 text-sm mt-2">{t.pricingSub}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                { name: t.p1Name, price: t.p1Price, period: t.p1Period, desc: t.p1Desc, featured: false },
                { name: t.p2Name, price: t.p2Price, period: t.p2Period, desc: t.p2Desc, featured: true },
                { name: t.p3Name, price: t.p3Price, period: t.p3Period, desc: t.p3Desc, featured: false }
              ].map((plan, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl p-6 flex flex-col justify-between ${
                    plan.featured
                      ? 'bg-slate-900 text-white ring-2 ring-amber-500 shadow-xl'
                      : 'bg-white border border-slate-200 text-slate-900 shadow-sm'
                  }`}
                >
                  <div>
                    <h3 className="text-lg font-bold">{plan.name}</h3>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-amber-500">{plan.price}</span>
                      <span className="text-xs opacity-75">{plan.period}</span>
                    </div>
                    <p className="mt-4 text-sm opacity-85 leading-relaxed">{plan.desc}</p>
                  </div>

                  <button
                    onClick={() => setUnlockModalData({ title: plan.name, price: plan.price })}
                    className={`mt-6 w-full py-3 rounded-xl font-bold text-sm transition cursor-pointer ${
                      plan.featured
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {t.selectPlanBtn}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MY DASHBOARD (GUEST / WORKER / COMPANY / ADMIN) */}
        {activeTab === 'dashboard' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
            {!currentUser && (
              <div className="text-center py-10 space-y-4 max-w-md mx-auto">
                <h2 className="text-xl font-extrabold">{t.dashGuestTitle}</h2>
                <p className="text-sm text-slate-600">{t.dashGuestSub}</p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => openAuth('login', 'worker')}
                    className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-bold cursor-pointer"
                  >
                    {t.authLoginTab}
                  </button>
                  <button
                    onClick={() => openAuth('register', 'worker')}
                    className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-bold cursor-pointer"
                  >
                    {t.authRegisterTab}
                  </button>
                </div>
              </div>
            )}

            {currentUser && currentUser.accountType === 'worker' && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold">{t.dashWorkerTitle}</h2>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
                  <div><strong>Name:</strong> {currentUser.name}</div>
                  <div><strong>Email:</strong> {currentUser.email}</div>
                  <div><strong>Role:</strong> {currentUser.role}</div>
                  <div><strong>Sector:</strong> {currentUser.industry}</div>
                  <div><strong>Target Country:</strong> {currentUser.country}</div>
                  <div><strong>WhatsApp:</strong> {currentUser.phone}</div>
                  <div className="text-emerald-600 font-bold">● Profile Active in Database</div>
                </div>
              </div>
            )}

            {currentUser && currentUser.accountType === 'company' && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold">{t.dashCompanyTitle}</h2>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
                  <div><strong>Company:</strong> {currentUser.name}</div>
                  <div><strong>Email:</strong> {currentUser.email}</div>
                  <div><strong>Country:</strong> {currentUser.country}</div>
                  <div><strong>WhatsApp:</strong> {currentUser.phone}</div>
                </div>
                <button
                  onClick={() => setActiveTab('pricing')}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-bold cursor-pointer"
                >
                  {t.tabPricing}
                </button>
              </div>
            )}

            {currentUser && currentUser.accountType === 'admin' && (
              <div className="space-y-6">
                <h2 className="text-xl font-extrabold text-amber-600">{t.dashAdminTitle}</h2>
                <div>
                  <h3 className="font-bold text-base mb-2">Company Leads ({leads.length})</h3>
                  {leads.length === 0 ? (
                    <p className="text-xs text-slate-500">No company leads submitted yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {leads.map((l) => (
                        <div key={l.id} className="p-3 rounded-lg bg-slate-50 border text-sm">
                          <strong>{l.company}</strong> ({l.contact}) — {l.details}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-base mb-2">
                    Newly Registered Workers ({customRegisteredWorkers.length})
                  </h3>
                  {customRegisteredWorkers.length === 0 ? (
                    <p className="text-xs text-slate-500">No new workers registered yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {customRegisteredWorkers.map((w) => (
                        <div key={w.id} className="p-3 rounded-lg bg-slate-50 border text-sm">
                          <strong>{w.name}</strong> — {w.role} ({w.country}) | Phone:{' '}
                          <strong>{w.realPhone}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* LOGIN / REGISTER MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    authMode === 'login' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {t.authLoginTab}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    authMode === 'register' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {t.authRegisterTab}
                </button>
              </div>
              <button
                onClick={() => setShowAuthModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {authError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAccountType('worker')}
                      className={`py-2 px-2 rounded-lg text-xs font-bold border cursor-pointer ${
                        accountType === 'worker'
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {t.roleWorker}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountType('company')}
                      className={`py-2 px-2 rounded-lg text-xs font-bold border cursor-pointer ${
                        accountType === 'company'
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {t.roleCompany}
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder={accountType === 'worker' ? t.fullNamePh : t.companyTitlePh}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </>
              )}

              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder={t.emailPh}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />

              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder={t.passwordPh}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />

              {authMode === 'register' && (
                <>
                  {accountType === 'worker' && (
                    <>
                      <input
                        type="text"
                        required
                        value={authRole}
                        onChange={(e) => setAuthRole(e.target.value)}
                        placeholder={t.rolePh}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={authCategory}
                          onChange={(e) => setAuthCategory(e.target.value)}
                          className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                        >
                          <option value="skilled">{t.skilledTag}</option>
                          <option value="unskilled">{t.unskilledTag}</option>
                        </select>
                        <select
                          value={authIndustry}
                          onChange={(e) => setAuthIndustry(e.target.value)}
                          className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                        >
                          <option value="Welding & Metal">Welding & Metal</option>
                          <option value="Construction">Construction</option>
                          <option value="Electrical & Tech">Electrical & Tech</option>
                          <option value="Logistics & Drivers">Logistics & Drivers</option>
                          <option value="Agriculture & Food">Agriculture & Food</option>
                          <option value="Hospitality & Care">Hospitality & Care</option>
                        </select>
                      </div>
                    </>
                  )}

                  <select
                    value={authCountry}
                    onChange={(e) => setAuthCountry(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Germany">Germany</option>
                    <option value="Netherlands">Netherlands</option>
                    <option value="Spain">Spain</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Italy">Italy</option>
                    <option value="Belgium">Belgium</option>
                  </select>

                  <input
                    type="tel"
                    required
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder={t.phonePh}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
              >
                {authMode === 'login' ? t.submitLoginBtn : t.submitRegisterBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* COMPANY UNLOCK / PAYMENT MODAL */}
      {unlockModalData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-extrabold">{t.unlockTitle}</h3>
              <button
                onClick={() => setUnlockModalData(null)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-100 text-sm">
              <div className="font-bold text-slate-900">{unlockModalData.title}</div>
              <div className="text-amber-600 font-extrabold text-lg mt-1">
                {unlockModalData.price}
              </div>
            </div>
            <p className="text-xs text-slate-600">{t.unlockSub}</p>

            <div className="space-y-2.5 pt-2">
              {STRIPE_PAYMENT_LINK && (
                <a
                  href={STRIPE_PAYMENT_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-center w-full py-3 rounded-xl bg-amber-500 hover:
