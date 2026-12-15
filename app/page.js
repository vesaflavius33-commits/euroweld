'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  ShieldCheck, Globe, Briefcase, Users, Search, CheckCircle,
  Lock, Unlock, PlusCircle, LogOut, UserCheck, Building2, Wrench, Send
} from 'lucide-react';

const TRADES = [
  'Welding & Metallurgy',
  'Construction & Civil Works',
  'Electrical & Automation',
  'Plumbing & HVAC',
  'Transport & Logistics (C+E)',
  'Manufacturing & CNC',
  'HoReCa & Hospitality',
  'Agriculture & Food Processing'
];

const COUNTRIES = [
  'Italy', 'United Kingdom', 'Ireland', 'Germany',
  'Netherlands', 'Belgium', 'France', 'Austria', 'Switzerland', 'Spain'
];

const TRANSLATIONS = {
  en: {
    brandSub: 'International Skilled Workforce & Recruitment',
    heroTitle: 'Pre-Vetted European Talent for Your Company',
    heroDesc: 'Direct access to verified welders, electricians, builders, drivers, and specialists ready to relocate across Italy, UK, and Europe.',
    tabTalent: 'Find Workers',
    tabJobs: 'Open Jobs',
    tabDashboard: 'My Dashboard',
    btnAuth: 'Sign In / Register',
    btnLogout: 'Sign Out',
    filterTrade: 'All Industries',
    filterCountry: 'Preferred Country',
    verifiedBadge: 'Verified by Recruiter',
    unverifiedBadge: 'Pending Verification',
    yearsExp: 'yrs exp.',
    unlockBtn: 'Unlock Contact & CV',
    unlockedLabel: 'Contact Unlocked',
    requestTeamTitle: 'Need a Custom Team Fast?',
    requestTeamDesc: 'Tell us how many workers you need and in which country. Our bilingual recruitment desk (EN/IT/RO) handles screening and paperwork.',
    sendRequest: 'Request Candidates',
    workerRegTitle: 'Looking for a Job Abroad?',
    workerRegDesc: 'Create a free worker profile, select your target countries, and get matched with verified European employers.'
  },
  it: {
    brandSub: 'Reclutamento Internazionale e Personale Qualificato',
    heroTitle: 'Personale Europeo Selezionato per la Tua Azienda',
    heroDesc: 'Accesso diretto a saldatori, elettricisti, edili, autisti e tecnici verificati, pronti per trasferirsi in Italia e in tutta Europa.',
    tabTalent: 'Cerca Personale',
    tabJobs: 'Offerte di Lavoro',
    tabDashboard: 'Il Mio Profilo',
    btnAuth: 'Accedi / Registrati',
    btnLogout: 'Esci',
    filterTrade: 'Tutti i Settori',
    filterCountry: 'Paese Preferito',
    verifiedBadge: 'Verificato dal Recruiter',
    unverifiedBadge: 'In Verifica',
    yearsExp: 'anni esp.',
    unlockBtn: 'Sblocca Contatto e CV',
    unlockedLabel: 'Contatto Sbloccato',
    requestTeamTitle: 'Cerchi una Squadra Subito?',
    requestTeamDesc: 'Dicci quanti lavoratori ti servono e in quale città. Il nostro team bilingue (IT/EN/RO) gestisce selezione e documenti.',
    sendRequest: 'Richiedi Candidati',
    workerRegTitle: 'Cerchi Lavoro all’Estero?',
    workerRegDesc: 'Crea il tuo profilo gratuito, scegli i paesi di destinazione e fatti contattare da aziende europee verificate.'
  },
  ro: {
    brandSub: 'Recrutare Internațională & Forță de Muncă Calificată',
    heroTitle: 'Găsește un Loc de Muncă Sigur în Străinătate',
    heroDesc: 'Creează-ți profilul gratuit, alege țările în care vrei să lucrezi (Italia, UK, Germania, Olanda etc.) și conectează-te direct cu angajatori verificați.',
    tabTalent: 'Candidați Înregistrați',
    tabJobs: 'Locuri de Muncă',
    tabDashboard: 'Contul Meu',
    btnAuth: 'Autentificare / Cont Nou',
    btnLogout: 'Deconectare',
    filterTrade: 'Toate Domeniile',
    filterCountry: 'Țara Dorită',
    verifiedBadge: 'Verificat de Recrutor',
    unverifiedBadge: 'În curs de verificare',
    yearsExp: 'ani exp.',
    unlockBtn: 'Deblochează Contact',
    unlockedLabel: 'Contact Deblocat',
    requestTeamTitle: 'Ai nevoie de o echipă pentru firma ta?',
    requestTeamDesc: 'Spune-ne de câți oameni ai nevoie și în ce țară. Ne ocupăm complet de selecție și verificare.',
    sendRequest: 'Solicită Personal',
    workerRegTitle: 'Ești muncitor sau specialist?',
    workerRegDesc: 'Înregistrează-te gratuit în 2 minute și alege țările în care dorești să lucrezi.'
  }
};

export default function EuroWeldApp() {
  const [lang, setLang] = useState('en');
  const t = TRANSLATIONS[lang];

  const [activeTab, setActiveTab] = useState('talent');
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [unlockedIds, setUnlockedIds] = useState([]);

  // Filtre
  const [selectedTrade, setSelectedTrade] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');

  // Modal Auth
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isSignUp, setIsSignUp] = useState(true);
  const [authRole, setAuthRole] = useState('worker');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  // Formular Profil Muncitor
  const [tradeCategory, setTradeCategory] = useState(TRADES[0]);
  const [specialization, setSpecialization] = useState('');
  const [expYears, setExpYears] = useState(3);
  const [certifications, setCertifications] = useState('');
  const [preferredCountries, setPreferredCountries] = useState(['Italy', 'United Kingdom']);
  const [bio, setBio] = useState('');
  const [saveMsg, setSaveMsg] = useState('');

  // Formular Postare Job (Firmă)
  const [jobTitle, setJobTitle] = useState('');
  const [jobTrade, setJobTrade] = useState(TRADES[0]);
  const [jobCountry, setJobCountry] = useState('Italy');
  const [jobCity, setJobCity] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobDesc, setJobDesc] = useState('');

  // Formular Lead Rapid (Firmă -> Recrutor)
  const [leadCompany, setLeadCompany] = useState('');
  const [leadContact, setLeadContact] = useState('');
  const [leadDetails, setLeadDetails] = useState('');
  const [leadSent, setLeadSent] = useState(false);

  useEffect(() => {
    checkUser();
    fetchWorkers();
    fetchJobs();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      loadUserProfile(session.user.id);
    }
  }

  async function loadUserProfile(userId) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) {
      setProfile(data);
      setFullName(data.full_name || '');
      setCompanyName(data.company_name || '');
      setPhone(data.phone || '');
      setTradeCategory(data.trade_category || TRADES[0]);
      setSpecialization(data.specialization || '');
      setExpYears(data.experience_years || 0);
      setCertifications(data.certifications || '');
      setPreferredCountries(data.preferred_countries || ['Italy']);
      setBio(data.bio || '');

      if (data.role === 'company') {
        const { data: unlocked } = await supabase
          .from('unlocked_profiles')
          .select('worker_id')
          .eq('company_id', userId);
        if (unlocked) setUnlockedIds(unlocked.map((u) => u.worker_id));
      }
    }
  }

  async function fetchWorkers() {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'worker')
      .order('is_verified', { ascending: false })
      .order('created_at', { ascending: false });
    if (data) setWorkers(data);
  }

  async function fetchJobs() {
    const { data } = await supabase
      .from('jobs')
      .select('*, profiles(company_name)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (data) setJobs(data);
  }

  async function handleAuth(e) {
    e.preventDefault();
    setAuthMessage('');

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      if (data.user) {
        await supabase.from('profiles').insert({
          id: data.user.id,
          role: authRole,
          email,
          full_name: fullName,
          company_name: authRole === 'company' ? companyName : null,
          phone,
          trade_category: authRole === 'worker' ? TRADES[0] : null,
          preferred_countries: ['Italy', 'United Kingdom']
        });
        setUser(data.user);
        await loadUserProfile(data.user.id);
        fetchWorkers();
        setShowAuthModal(false);
        setActiveTab('dashboard');
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      if (data.user) {
        setUser(data.user);
        await loadUserProfile(data.user.id);
        setShowAuthModal(false);
        setActiveTab('dashboard');
      }
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setActiveTab('talent');
  }

  async function handleSaveWorkerProfile(e) {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        phone,
        trade_category: tradeCategory,
        specialization,
        experience_years: Number(expYears),
        certifications,
        preferred_countries: preferredCountries,
        bio
      })
      .eq('id', user.id);

    if (!error) {
      setSaveMsg('Profile updated successfully!');
      fetchWorkers();
      setTimeout(() => setSaveMsg(''), 3000);
    }
  }

  async function handlePostJob(e) {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from('jobs').insert({
      company_id: user.id,
      title: jobTitle,
      trade_category: jobTrade,
      country: jobCountry,
      city: jobCity,
      salary_range: jobSalary,
      description: jobDesc
    });
    if (!error) {
      setJobTitle('');
      setJobCity('');
      setJobSalary('');
      setJobDesc('');
      fetchJobs();
      setActiveTab('jobs');
    }
  }

  async function handleApplyJob(jobId) {
    if (!user) {
      setAuthRole('worker');
      setShowAuthModal(true);
      return;
    }
    const { error } = await supabase.from('applications').insert({
      job_id: jobId,
      worker_id: user.id
    });
    if (error) {
      alert('You already applied to this job or need a worker profile.');
    } else {
      alert('Application sent! Our recruitment team will review your profile.');
    }
  }

  async function handleToggleVerify(workerId, currentStatus) {
    await supabase.from('profiles').update({ is_verified: !currentStatus }).eq('id', workerId);
    fetchWorkers();
  }

  function toggleCountrySelection(country) {
    if (preferredCountries.includes(country)) {
      setPreferredCountries(preferredCountries.filter((c) => c !== country));
    } else {
      setPreferredCountries([...preferredCountries, country]);
    }
  }

  const filteredWorkers = workers.filter((w) => {
    const matchTrade = !selectedTrade || w.trade_category === selectedTrade;
    const matchCountry =
      !selectedCountry || (w.preferred_countries && w.preferred_countries.includes(selectedCountry));
    return matchTrade && matchCountry;
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* NAVBAR */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('talent')}>
            <div className="bg-amber-500 text-slate-950 p-2 rounded-lg font-bold">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight">
                EURO<span className="text-amber-400">WELD</span> & TRADES
              </span>
              <p className="text-xs text-slate-400 hidden sm:block">{t.brandSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Selector Limbă */}
            <div className="flex bg-slate-800 rounded-lg p-1 text-xs font-semibold">
              {['en', 'it', 'ro'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-2.5 py-1 rounded uppercase transition ${
                    lang === code ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  <span>{t.tabDashboard}</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="bg-red-600/20 hover:bg-red-600/30 text-red-300 px-3 py-2 rounded-lg text-sm"
                  title={t.btnLogout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm transition"
              >
                {t.btnAuth}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3 py-1 rounded-full text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Italy • United Kingdom • Germany • Netherlands • EU</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">{t.heroTitle}</h1>
            <p className="text-slate-300 text-base md:text-lg max-w-2xl">{t.heroDesc}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => {
                  setAuthRole('worker');
                  setIsSignUp(true);
                  setShowAuthModal(true);
                }}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-3 rounded-xl text-sm flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                <span>{t.workerRegTitle}</span>
              </button>
              <button
                onClick={() => {
                  setAuthRole('company');
                  setIsSignUp(true);
                  setShowAuthModal(true);
                }}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3 rounded-xl text-sm flex items-center gap-2 border border-white/15"
              >
                <Building2 className="w-4 h-4" />
                <span>{t.requestTeamTitle}</span>
              </button>
            </div>
          </div>

          {/* CARD CERERE RAPIDĂ FIRME */}
          <div className="bg-slate-800/90 border border-slate-700 p-5 rounded-2xl shadow-xl">
            <h3 className="font-bold text-lg text-amber-400 mb-1">{t.requestTeamTitle}</h3>
            <p className="text-xs text-slate-300 mb-4">{t.requestTeamDesc}</p>
            {leadSent ? (
              <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 p-4 rounded-xl text-sm">
                Thank you! Our recruitment specialist will contact you within 2 hours in English or Italian.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setLeadSent(true);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Company Name & Country (e.g. Rossi SRL, Italy)"
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Email or WhatsApp Phone"
                  value={leadContact}
                  onChange={(e) => setLeadContact(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Need 4 TIG Welders and 2 Electricians starting next month..."
                  value={leadDetails}
                  onChange={(e) => setLeadDetails(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.sendRequest}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* NAVIGATION TABS */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 flex gap-6">
          <button
            onClick={() => setActiveTab('talent')}
            className={`py-4 font-semibold text-sm border-b-2 flex items-center gap-2 ${
              activeTab === 'talent'
                ? 'border-amber-500 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t.tabTalent} ({workers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`py-4 font-semibold text-sm border-b-2 flex items-center gap-2 ${
              activeTab === 'jobs'
                ? 'border-amber-500 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>{t.tabJobs} ({jobs.length})</span>
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 font-semibold text-sm border-b-2 flex items-center gap-2 ${
                activeTab === 'dashboard'
                  ? 'border-amber-500 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>{t.tabDashboard}</span>
            </button>
          )}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full">
        {/* TAB 1: CATALOG CANDIDAȚI */}
        {activeTab === 'talent' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                <Search className="w-4 h-4" />
                <span>Filter:</span>
              </div>
              <select
                value={selectedTrade}
                onChange={(e) => setSelectedTrade(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">{t.filterTrade}</option>
                {TRADES.map((tr) => (
                  <option key={tr} value={tr}>{tr}</option>
                ))}
              </select>

              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">{t.filterCountry}</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorkers.map((w) => {
                const isAdmin = profile?.role === 'admin';
                const isUnlocked = isAdmin || unlockedIds.includes(w.id) || user?.id === w.id;
                const displayName = isUnlocked
                  ? w.full_name || 'Candidate'
                  : `${(w.full_name || 'Specialist').split(' ')[0]} #${w.id.slice(0, 4).toUpperCase()}`;

                return (
                  <div
                    key={w.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                            {w.trade_category || 'Skilled Trade'}
                          </span>
                          <h3 className="text-lg font-bold text-slate-900">{displayName}</h3>
                        </div>
                        {w.is_verified ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                            <CheckCircle className="w-3.5 h-3.5" />
                            {t.verifiedBadge}
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-full">
                            {t.unverifiedBadge}
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-medium text-slate-700 mb-2">
                        {w.specialization || 'General Specialist'} •{' '}
                        <span className="text-slate-500">
                          {w.experience_years || 0} {t.yearsExp}
                        </span>
                      </p>

                      {w.certifications && (
                        <p className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg mb-3">
                          <strong>Certificates:</strong> {w.certifications}
                        </p>
                      )}

                      {w.bio && <p className="text-sm text-slate-600 mb-4 line-clamp-3">{w.bio}</p>}

                      <div className="mb-4">
                        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <Globe className="w-3.5 h-3.5" /> Target Countries:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(w.preferred_countries || []).map((c) => (
                            <span
                              key={c}
                              className="bg-blue-50 text-blue-700 text-xs font-medium px-2 py-0.5 rounded"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      {isUnlocked ? (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs space-y-1">
                          <p className="font-bold text-emerald-900 flex items-center gap-1">
                            <Unlock className="w-3.5 h-3.5" /> {t.unlockedLabel}
                          </p>
                          <p className="text-emerald-800">Phone: {w.phone || 'Not provided'}</p>
                          <p className="text-emerald-800">Email: {w.email}</p>
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            alert(
                              'To unlock direct contact details or hire this candidate, contact our recruitment desk or activate a Company Plan.'
                            )
                          }
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2"
                        >
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                          <span>{t.unlockBtn}</span>
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => handleToggleVerify(w.id, w.is_verified)}
                          className="mt-2 w-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold py-1.5 rounded-lg text-xs"
                        >
                          {w.is_verified ? 'Admin: Revoke Verification' : 'Admin: Mark as Verified'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: LOCURI DE MUNCĂ */}
        {activeTab === 'jobs' && (
          <div className="space-y-4">
            {jobs.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500">
                No active job offers yet. Companies can post jobs from their Dashboard.
              </div>
            ) : (
              jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-amber-100 text-amber-900 text-xs font-bold px-2.5 py-0.5 rounded">
                        {job.trade_category}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {job.country} {job.city ? `• ${job.city}` : ''}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{job.title}</h3>
                    <p className="text-sm text-slate-600">{job.description}</p>
                    {job.salary_range && (
                      <p className="text-sm font-semibold text-emerald-700">Salary: {job.salary_range}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleApplyJob(job.id)}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm shrink-0"
                  >
                    Apply Now
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: DASHBOARD UTILIZATOR */}
        {activeTab === 'dashboard' && profile && (
          <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            {profile.role === 'worker' || profile.role === 'admin' ? (
              <form onSubmit={handleSaveWorkerProfile} className="space-y-5">
                <div className="border-b border-slate-200 pb-4">
                  <h2 className="text-2xl font-bold text-slate-900">Worker Professional Profile</h2>
                  <p className="text-sm text-slate-500">
                    Complete your details so verified employers in Italy, UK, and EU can find you.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Phone / WhatsApp (with country code)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="+40 7xx xxx xxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Industry / Trade</label>
                    <select
                      value={tradeCategory}
                      onChange={(e) => setTradeCategory(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                      {TRADES.map((tr) => (
                        <option key={tr} value={tr}>{tr}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Exact Specialization
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TIG/MIG Welder, C+E Driver, Industrial Electrician"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={expYears}
                      onChange={(e) => setExpYears(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Certifications / Licenses
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. EN ISO 9606-1, ADR, ANRE"
                      value={certifications}
                      onChange={(e) => setCertifications(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-2">
                    Countries Where You Want to Work
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COUNTRIES.map((c) => {
                      const active = preferredCountries.includes(c);
                      return (
                        <button
                          type="button"
                          key={c}
                          onClick={() => toggleCountrySelection(c)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50 text-slate-600 border-slate-300'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Short Experience Summary & Languages Spoken
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe your work experience, projects completed, and languages (e.g. Romanian, basic Italian, English)..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                {saveMsg && <p className="text-sm font-semibold text-emerald-600">{saveMsg}</p>}

                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm"
                >
                  Save & Publish Profile
                </button>
              </form>
            ) : (
              /* DASHBOARD FIRMĂ */
              <form onSubmit={handlePostJob} className="space-y-5">
                <div className="border-b border-slate-200 pb-4">
                  <h2 className="text-2xl font-bold text-slate-900">Post a New Job Offer</h2>
                  <p className="text-sm text-slate-500">
                    Publish your vacancy to reach verified European workers immediately.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Job Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 5 TIG Welders Needed in Milan"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Industry</label>
                    <select
                      value={jobTrade}
                      onChange={(e) => setJobTrade(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                      {TRADES.map((tr) => (
                        <option key={tr} value={tr}>{tr}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Country</label>
                    <select
                      value={jobCountry}
                      onChange={(e) => setJobCountry(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">City</label>
                    <input
                      type="text"
                      placeholder="e.g. Bergamo / London"
                      value={jobCity}
                      onChange={(e) => setJobCity(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Salary Range</label>
                    <input
                      type="text"
                      placeholder="e.g. €2,600 - €3,400 net"
                      value={jobSalary}
                      onChange={(e) => setJobSalary(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Job Requirements & Accommodation Details
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={jobDesc}
                    onChange={(e) => setJobDesc(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4 text-amber-400" />
                  <span>Publish Job Offer</span>
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      {/* MODAL AUTENTIFICARE / ÎNREGISTRARE */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">
                {isSignUp ? 'Create Account' : 'Sign In'}
              </h3>
              <button onClick={() => setShowAuthModal(false)} className="text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>

            {isSignUp && (
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setAuthRole('worker')}
                  className={`py-2 rounded-lg text-xs font-bold ${
                    authRole === 'worker' ? 'bg-white shadow text-slate-900' : 'text-slate-500'
                  }`}
                >
                  I am a Worker
                </button>
                <button
                  type="button"
                  onClick={() => setAuthRole('company')}
                  className={`py-2 rounded-lg text-xs font-bold ${
                    authRole === 'company' ? 'bg-white shadow text-slate-900' : 'text-slate-500'
                  }`}
                >
                  I am a Company
                </button>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-3">
              {isSignUp && (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  {authRole === 'company' && (
                    <input
                      type="text"
                      required
                      placeholder="Company Name (e.g. MetalWorks SRL)"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  )}
                  <input
                    type="text"
                    required
                    placeholder="Phone / WhatsApp"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </>
              )}

              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                placeholder="Password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />

              {authMessage && <p className="text-xs text-red-600">{authMessage}</p>}

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-sm"
              >
                {isSignUp ? 'Create Free Account' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-xs text-slate-500">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-amber-600 font-bold underline"
              >
                {isSignUp ? 'Sign In' : 'Register'}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
