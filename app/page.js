'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_WORKERS } from '../lib/workersDatabase';

// CONFIGURE YOUR CONTACT & PAYMENT LINK HERE:
const OWNER_WHATSAPP = '40771306494'; // Replace with your WhatsApp number (e.g. 40741234567)
const STRIPE_PAYMENT_LINK = ''; // Optional: paste your Stripe Payment Link URL here

const TRANSLATIONS = {
  en: {
    brandSub: 'European Skilled & Unskilled Workforce Portal',
    heroBadge: 'Germany • Netherlands • Spain • UK • EU',
    heroTitle: 'Hire Pre-Vetted Skilled & General Workers Across Europe',
    heroSub: 'Direct access to 340+ verified welders, electricians, construction crews, warehouse staff, and agricultural workers ready for immediate deployment.',
    ctaHire: 'Hire Workers Now',
    ctaRegister: 'Register as Worker (Free)',
    statWorkers: 'Registered Workers',
    statCountries: 'EU Destinations',
    statSectors: 'Active Industries',
    tabWorkers: 'Find Workers',
    tabPricing: 'Company Plans & Pricing',
    tabAdmin: 'Leads & Dashboard',
    filterAll: 'All Workers',
    filterSkilled: 'Skilled Trades',
    filterUnskilled: 'Unskilled / General',
    allIndustries: 'All Industries',
    allCountries: 'All Target Countries',
    searchPlaceholder: 'Search role (e.g. TIG Welder, Warehouse, Electrician)...',
    showingText: 'Showing',
    ofText: 'of',
    workersWord: 'workers',
    skilledTag: 'Skilled',
    unskilledTag: 'General / Unskilled',
    yearsExp: 'yrs exp.',
    availNow: 'Available Immediately',
    availSoon: 'Available in 7 days',
    unlockBtn: 'Unlock Contact / Hire',
    loadMore: 'Load More Workers',
    quickTitle: 'Need a Custom Team Fast?',
    quickSub: 'Tell us how many skilled or unskilled workers you need. We reply within 2 hours.',
    compNamePh: 'Company Name & Country (e.g. BauTech GmbH, Germany)',
    compPhonePh: 'Company Email or WhatsApp',
    compNeedPh: 'e.g. Need 4 TIG Welders and 6 Warehouse workers next week...',
    sendReqBtn: 'Request Workers',
    pricingTitle: 'Simple B2B Pricing for Companies',
    pricingSub: 'Workers register 100% free. Companies pay only when unlocking verified candidates or requesting teams.',
    p1Name: 'Single Contact Unlock',
    p1Price: '€19',
    p1Period: '/ worker',
    p1Desc: 'Direct phone & WhatsApp number + full CV & certificates for 1 selected worker.',
    p2Name: 'Company Unlimited Pass',
    p2Price: '€149',
    p2Period: '/ month',
    p2Desc: 'Unlimited access to all 340+ worker contacts, priority filtering, and daily new candidates.',
    p3Name: 'Turnkey Team Placement',
    p3Price: 'Custom',
    p3Period: '/ per hire',
    p3Desc: 'We screen, verify documents, and organize transport for teams of 3 to 50+ workers.',
    selectPlanBtn: 'Activate Plan / Contact Desk',
    regModalTitle: 'Worker Registration (100% Free)',
    regModalSub: 'Join 340+ workers getting hired directly by European companies.',
    fullNamePh: 'Full Name',
    rolePh: 'Profession / Role (e.g. MIG Welder, Warehouse Picker)',
    phonePh: 'WhatsApp Phone Number',
    submitWorkerBtn: 'Create Worker Profile',
    unlockTitle: 'Unlock Candidate & Direct Hire',
    unlockSub: 'To protect worker privacy, contact details are available exclusively to registered companies.',
    payStripeBtn: 'Pay Online with Card (Instant Access)',
    orderWhatsappBtn: 'Request Invoice & Contact via WhatsApp',
    reqSentAlert: 'Request saved! Redirecting to our recruitment desk...',
    workerAddedAlert: 'Profile registered! You are now listed in the database.'
  },
  ro: {
    brandSub: 'Portal European de Forță de Muncă Calificată și Necalificată',
    heroBadge: 'Germania • Olanda • Spania • UK • UE',
    heroTitle: 'Angajează Muncitori Calificați și Necalificați Verificați în Europa',
    heroSub: 'Acces direct la peste 340 de sudori, electricieni, constructori, personal depozit și lucrători în agricultură pregătiți de plecare imediată.',
    ctaHire: 'Caută Muncitori',
    ctaRegister: 'Înscriere Muncitor (Gratuit)',
    statWorkers: 'Muncitori Înscriși',
    statCountries: 'Țări Destinație',
    statSectors: 'Domenii Active',
    tabWorkers: 'Bază Muncitori',
    tabPricing: 'Pachete Firme & Prețuri',
    tabAdmin: 'Cereri & Panou Admin',
    filterAll: 'Toți Muncitorii',
    filterSkilled: 'Calificați',
    filterUnskilled: 'Necalificați',
    allIndustries: 'Toate Domeniile',
    allCountries: 'Toate Țările',
    searchPlaceholder: 'Caută meserie (ex: Sudor TIG, Depozit, Electrician)...',
    showingText: 'Se afișează',
    ofText: 'din',
    workersWord: 'muncitori',
    skilledTag: 'Calificat',
    unskilledTag: 'Necalificat',
    yearsExp: 'ani exp.',
    availNow: 'Disponibil Imediat',
    availSoon: 'Disponibil în 7 zile',
    unlockBtn: 'Deblochează Contact',
    loadMore: 'Încarcă Mai Mulți Muncitori',
    quickTitle: 'Ai Nevoie Rapid de o Echipă?',
    quickSub: 'Spune-ne câți muncitori calificați sau necalificați cauți. Răspundem în 2 ore.',
    compNamePh: 'Nume Firmă și Țara (ex: Construct SRL, Germania)',
    compPhonePh: 'Email sau WhatsApp Firmă',
    compNeedPh: 'ex: Căutăm 4 sudori TIG și 6 muncitori depozit de săptămâna viitoare...',
    sendReqBtn: 'Trimite Cererea',
    pricingTitle: 'Tarife Transparente pentru Firme',
    pricingSub: 'Muncitorii se înscriu 100% gratuit. Firmele plătesc doar pentru deblocarea contactelor sau recrutare.',
    p1Name: 'Deblocare 1 Contact',
    p1Price: '19 €',
    p1Period: '/ muncitor',
    p1Desc: 'Număr direct de telefon & WhatsApp + detalii experiență și certificate pentru 1 candidat.',
    p2Name: 'Abonament Nelimitat Firmă',
    p2Price: '149 €',
    p2Period: '/ lună',
    p2Desc: 'Acces nelimitat la toți cei peste 340 de muncitori și candidați noi zilnic.',
    p3Name: 'Recrutare Echipă la Cheie',
    p3Price: 'La cerere',
    p3Period: '/ angajat',
    p3Desc: 'Selectăm, verificăm actele și organizăm plecarea pentru echipe de 3–50+ muncitori.',
    selectPlanBtn: 'Activează Pachetul / Contact',
    regModalTitle: 'Înscriere Muncitor (100% Gratuit)',
    regModalSub: 'Alătură-te celor peste 340 de muncitori contactați direct de firme europene.',
    fullNamePh: 'Nume și Prenume',
    rolePh: 'Meserie (ex: Sudor MIG, Lucrător Depozit)',
    phonePh: 'Număr de telefon WhatsApp',
    submitWorkerBtn: 'Salvează Profilul',
    unlockTitle: 'Deblocare Contact Candidat',
    unlockSub: 'Pentru protecția datelor, numărul de telefon este disponibil exclusiv firmelor.',
    payStripeBtn: 'Plătește Online cu Cardul (Acces Instant)',
    orderWhatsappBtn: 'Cere Factură și Contact pe WhatsApp',
    reqSentAlert: 'Cerere înregistrată! Te redirecționăm către echipa noastră...',
    workerAddedAlert: 'Profil înregistrat! Ai fost adăugat în baza de date.'
  },
  de: {
    brandSub: 'Europäisches Portal für Fachkräfte und Hilfsarbeiter',
    heroBadge: 'Deutschland • Niederlande • Spanien • UK • EU',
    heroTitle: 'Geprüfte Fachkräfte & Helfer in ganz Europa einstellen',
    heroSub: 'Direkter Zugang zu über 340 geprüften Schweißern, Elektrikern, Bauarbeitern, Lagerhelfern und Erntehelfern – sofort einsatzbereit.',
    ctaHire: 'Mitarbeiter finden',
    ctaRegister: 'Als Arbeiter registrieren (Gratis)',
    statWorkers: 'Registrierte Arbeiter',
    statCountries: 'EU-Zielländer',
    statSectors: 'Aktive Branchen',
    tabWorkers: 'Mitarbeiter suchen',
    tabPricing: 'Firmenpreise & Pakete',
    tabAdmin: 'Anfragen & Dashboard',
    filterAll: 'Alle Mitarbeiter',
    filterSkilled: 'Fachkräfte',
    filterUnskilled: 'Hilfsarbeiter',
    allIndustries: 'Alle Branchen',
    allCountries: 'Alle Zielländer',
    searchPlaceholder: 'Beruf suchen (z.B. WIG-Schweißer, Lager, Elektriker)...',
    showingText: 'Zeige',
    ofText: 'von',
    workersWord: 'Mitarbeitern',
    skilledTag: 'Fachkraft',
    unskilledTag: 'Helfer',
    yearsExp: 'J. Erf.',
    availNow: 'Sofort verfügbar',
    availSoon: 'In 7 Tagen verfügbar',
    unlockBtn: 'Kontakt freischalten',
    loadMore: 'Mehr Mitarbeiter laden',
    quickTitle: 'Schnell ein Team benötigt?',
    quickSub: 'Teilen Sie uns Ihren Bedarf mit. Rückmeldung innerhalb von 2 Stunden.',
    compNamePh: 'Firmenname & Land (z.B. Metallbau GmbH, Deutschland)',
    compPhonePh: 'Firmen-E-Mail oder WhatsApp',
    compNeedPh: 'z.B. Suche 4 WIG-Schweißer und 6 Lagerhelfer ab nächster Woche...',
    sendReqBtn: 'Personal anfragen',
    pricingTitle: 'Klare B2B-Preise für Unternehmen',
    pricingSub: 'Für Arbeiter 100% kostenlos. Firmen zahlen nur für freigeschaltete Kontakte.',
    p1Name: 'Einzelkontakt Freischaltung',
    p1Price: '19 €',
    p1Period: '/ Arbeiter',
    p1Desc: 'Direkte Telefon- & WhatsApp-Nummer inkl. Qualifikationsnachweis.',
    p2Name: 'Firmen-Flatrate',
    p2Price: '149 €',
    p2Period: '/ Monat',
    p2Desc: 'Unbegrenzter Zugriff auf alle 340+ Arbeiterkontakte und Neuzugänge.',
    p3Name: 'Komplett-Teamvermittlung',
    p3Price: 'Individuell',
    p3Period: '/ Einstellung',
    p3Desc: 'Vorauswahl, Dokumentenprüfung und Anreiseorganisation für Teams.',
    selectPlanBtn: 'Paket wählen / Kontakt',
    regModalTitle: 'Arbeiter-Registrierung (Kostenlos)',
    regModalSub: 'Schließen Sie sich über 340 Arbeitern in Europa an.',
    fullNamePh: 'Vollständiger Name',
    rolePh: 'Beruf / Tätigkeit (z.B. Schweißer, Lagerhelfer)',
    phonePh: 'WhatsApp-Telefonnummer',
    submitWorkerBtn: 'Profil erstellen',
    unlockTitle: 'Kandidatenkontakt freischalten',
    unlockSub: 'Kontaktdaten sind ausschließlich für verifizierte Unternehmen sichtbar.',
    payStripeBtn: 'Online mit Karte zahlen',
    orderWhatsappBtn: 'Rechnung & Kontakt per WhatsApp',
    reqSentAlert: 'Anfrage gespeichert! Weiterleitung...',
    workerAddedAlert: 'Profil erstellt! Sie sind jetzt gelistet.'
  },
  nl: {
    brandSub: 'Europees Portaal voor Vakmensen en Ongeschoold Personeel',
    heroBadge: 'Duitsland • Nederland • Spanje • VK • EU',
    heroTitle: 'Huur Geverifieerde Vakmensen & Productiemedewerkers in Europa',
    heroSub: 'Directe toegang tot 340+ gecontroleerde lassers, elektriciens, bouwvakkers, magazijnmedewerkers en landbouwpersoneel.',
    ctaHire: 'Zoek Personeel',
    ctaRegister: 'Inschrijven als Werknemer (Gratis)',
    statWorkers: 'Geregistreerde Werknemers',
    statCountries: 'EU-Bestemmingen',
    statSectors: 'Actieve Sectoren',
    tabWorkers: 'Personeel Vinden',
    tabPricing: 'Bedrijfstarieven',
    tabAdmin: 'Aanvragen & Dashboard',
    filterAll: 'Alle Werknemers',
    filterSkilled: 'Vakmensen',
    filterUnskilled: 'Ongeschoold / Algemeen',
    allIndustries: 'Alle Sectoren',
    allCountries: 'Alle Landen',
    searchPlaceholder: 'Zoek functie (bijv. TIG Lasser, Magazijn, Elektricien)...',
    showingText: 'Toont',
    ofText: 'van',
    workersWord: 'werknemers',
    skilledTag: 'Vakman',
    unskilledTag: 'Algemeen',
    yearsExp: 'jr. erv.',
    availNow: 'Direct beschikbaar',
    availSoon: 'Beschikbaar binnen 7 dagen',
    unlockBtn: 'Contact Ontgrendelen',
    loadMore: 'Meer Werknemers Laden',
    quickTitle: 'Snel een Team Nodig?',
    quickSub: 'Vertel ons hoeveel personeel u zoekt. Reactie binnen 2 uur.',
    compNamePh: 'Bedrijfsnaam & Land (bijv. Metaal BV, Nederland)',
    compPhonePh: 'Zakelijke E-mail of WhatsApp',
    compNeedPh: 'bijv. 4 TIG-lassers en 6 magazijnmedewerkers nodig...',
    sendReqBtn: 'Personeel Aanvragen',
    pricingTitle: 'Transparante B2B-Tarieven voor Bedrijven',
    pricingSub: 'Gratis voor werknemers. Bedrijven betalen alleen voor contacttoegang.',
    p1Name: 'Enkel Contact Ontgrendelen',
    p1Price: '€19',
    p1Period: '/ werknemer',
    p1Desc: 'Direct telefoon- & WhatsApp-nummer plus certificaten voor 1 kandidaat.',
    p2Name: 'Onbeperkt Bedrijfspas',
    p2Price: '€149',
    p2Period: '/ maand',
    p2Desc: 'Onbeperkte toegang tot alle 340+ werknemers en dagelijkse updates.',
    p3Name: 'Complete Teamplaatsing',
    p3Price: 'Op maat',
    p3Period: '/ plaatsing',
    p3Desc: 'Selectie, documentcontrole en transport voor teams van 3 tot 50+.',
    selectPlanBtn: 'Pakket Kiezen / Contact',
    regModalTitle: 'Werknemer Registratie (100% Gratis)',
    regModalSub: 'Sluit u aan bij 340+ werknemers voor Europese bedrijven.',
    fullNamePh: 'Volledige Naam',
    rolePh: 'Beroep / Functie (bijv. Lasser, Orderpicker)',
    phonePh: 'WhatsApp Telefoonnummer',
    submitWorkerBtn: 'Profiel Aanmaken',
    unlockTitle: 'Kandidaatcontact Ontgrendelen',
    unlockSub: 'Contactgegevens zijn alleen beschikbaar voor bedrijven.',
    payStripeBtn: 'Direct Online Betalen met Kaart',
    orderWhatsappBtn: 'Factuur & Contact via WhatsApp',
    reqSentAlert: 'Aanvraag opgeslagen! Doorsturen...',
    workerAddedAlert: 'Profiel geregistreerd!'
  },
  es: {
    brandSub: 'Portal Europeo de Trabajadores Cualificados y No Cualificados',
    heroBadge: 'Alemania • Países Bajos • España • Reino Unido • UE',
    heroTitle: 'Contrata Trabajadores Cualificados y Generales Verificados en Europa',
    heroSub: 'Acceso directo a más de 340 soldadores, electricistas, albañiles, mozos de almacén y trabajadores agrícolas listos para empezar.',
    ctaHire: 'Buscar Trabajadores',
    ctaRegister: 'Registro Trabajador (Gratis)',
    statWorkers: 'Trabajadores Inscritos',
    statCountries: 'Destinos UE',
    statSectors: 'Sectores Activos',
    tabWorkers: 'Buscar Personal',
    tabPricing: 'Planes para Empresas',
    tabAdmin: 'Solicitudes y Panel',
    filterAll: 'Todos',
    filterSkilled: 'Cualificados',
    filterUnskilled: 'No Cualificados',
    allIndustries: 'Todos los Sectores',
    allCountries: 'Todos los Países',
    searchPlaceholder: 'Buscar puesto (ej. Soldador TIG, Almacén, Electricista)...',
    showingText: 'Mostrando',
    ofText: 'de',
    workersWord: 'trabajadores',
    skilledTag: 'Cualificado',
    unskilledTag: 'General',
    yearsExp: 'años exp.',
    availNow: 'Disponibilidad Inmediata',
    availSoon: 'Disponible en 7 días',
    unlockBtn: 'Desbloquear Contacto',
    loadMore: 'Cargar Más Trabajadores',
    quickTitle: '¿Necesitas un Equipo Rápido?',
    quickSub: 'Dinos cuántos trabajadores necesitas. Respondemos en 2 horas.',
    compNamePh: 'Empresa y País (ej. Construcciones SL, España)',
    compPhonePh: 'Email o WhatsApp de la Empresa',
    compNeedPh: 'ej. Necesitamos 4 soldadores TIG y 6 operarios de almacén...',
    sendReqBtn: 'Solicitar Personal',
    pricingTitle: 'Tarifas Simples B2B para Empresas',
    pricingSub: 'Registro 100% gratuito para trabajadores. Las empresas pagan por acceso.',
    p1Name: 'Desbloquear 1 Contacto',
    p1Price: '19 €',
    p1Period: '/ trabajador',
    p1Desc: 'Teléfono directo, WhatsApp y certificados verificados de 1 candidato.',
    p2Name: 'Pase Ilimitado Empresa',
    p2Price: '149 €',
    p2Period: '/ mes',
    p2Desc: 'Acceso ilimitado a los más de 340 trabajadores y nuevos perfiles diarios.',
    p3Name: 'Selección de Equipos',
    p3Price: 'A medida',
    p3Period: '/ contratación',
    p3Desc: 'Selección, verificación de documentos y logística para grupos.',
    selectPlanBtn: 'Activar Plan / Contactar',
    regModalTitle: 'Registro de Trabajador (100% Gratis)',
    regModalSub: 'Únete a más de 340 trabajadores contratados en Europa.',
    fullNamePh: 'Nombre Completo',
    rolePh: 'Oficio / Puesto (ej. Soldador, Almacén)',
    phonePh: 'Teléfono WhatsApp',
    submitWorkerBtn: 'Crear Perfil',
    unlockTitle: 'Desbloquear Contacto del Candidato',
    unlockSub: 'Los datos de contacto son exclusivos para empresas registradas.',
    payStripeBtn: 'Pagar Online con Tarjeta',
    orderWhatsappBtn: 'Pedir Factura y Contacto por WhatsApp',
    reqSentAlert: '¡Solicitud guardada! Redirigiendo...',
    workerAddedAlert: '¡Perfil registrado en la base de datos!'
  }
};

export default function EuroWorkforcePortal() {
  const [lang, setLang] = useState('en');
  const t = TRANSLATIONS[lang];

  const [workers, setWorkers] = useState(INITIAL_WORKERS);
  const [leads, setLeads] = useState([]);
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

  // Modals
  const [showWorkerModal, setShowWorkerModal] = useState(false);
  const [unlockModalData, setUnlockModalData] = useState(null);

  // New worker form
  const [wName, setWName] = useState('');
  const [wRole, setWRole] = useState('');
  const [wCategory, setWCategory] = useState('skilled');
  const [wIndustry, setWIndustry] = useState('Welding & Metal');
  const [wCountry, setWCountry] = useState('Germany');
  const [wPhone, setWPhone] = useState('');

  useEffect(() => {
    try {
      const savedWorkers = JSON.parse(localStorage.getItem('ew_custom_workers') || '[]');
      const savedLeads = JSON.parse(localStorage.getItem('ew_company_leads') || '[]');
      if (savedWorkers.length > 0) setWorkers([...savedWorkers, ...INITIAL_WORKERS]);
      if (savedLeads.length > 0) setLeads(savedLeads);
    } catch (e) {
      // Ignore storage errors
    }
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

  const handleQuickCompanySubmit = (e) => {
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

    const msg = encodeURIComponent(
      `New Company Request:\nCompany: ${compName}\nContact: ${compContact}\nNeed: ${compNeed}`
    );
    setCompName('');
    setCompContact('');
    setCompNeed('');
    alert(t.reqSentAlert);
    window.open(`https://wa.me/${OWNER_WHATSAPP}?text=${msg}`, '_blank');
  };

  const handleAddWorker = (e) => {
    e.preventDefault();
    if (!wName || !wRole || !wPhone) return;
    const parts = wName.trim().split(' ');
    const shortName = parts.length > 1 ? `${parts[0]} ${parts[1].charAt(0)}.` : wName;
    const newWorker = {
      id: `W-${3000 + workers.length}`,
      name: shortName,
      role: wRole,
      category: wCategory,
      industry: wIndustry,
      certification: wCategory === 'skilled' ? 'Verified Trade' : 'EU Work Ready',
      country: wCountry,
      languages: [lang.toUpperCase(), 'EN'],
      experience: wCategory === 'skilled' ? 4 : 2,
      immediate: true,
      maskedPhone: `${wPhone.slice(0, 6)} *** ***`,
      realPhone: wPhone
    };
    const updatedAll = [newWorker, ...workers];
    setWorkers(updatedAll);
    const customOnly = updatedAll.filter((item) => item.realPhone);
    localStorage.setItem('ew_custom_workers', JSON.stringify(customOnly));

    setWName('');
    setWRole('');
    setWPhone('');
    setShowWorkerModal(false);
    alert(t.workerAddedAlert);
  };

  const openWhatsAppForUnlock = (itemTitle, priceLabel) => {
    const msg = encodeURIComponent(
      `Hello! Our company wants to unlock / activate: ${itemTitle} (${priceLabel}). Please send payment details.`
    );
    window.open(`https://wa.me/${OWNER_WHATSAPP}?text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* TOP HEADER */}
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

          {/* 5 LANGUAGE SWITCHER */}
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
            {['en', 'ro', 'de', 'nl', 'es'].map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 rounded text-xs font-bold uppercase transition ${
                  lang === code
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {code}
              </button>
            ))}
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
                onClick={() => setShowWorkerModal(true)}
                className="px-5 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold text-sm border border-slate-600 transition cursor-pointer"
              >
                {t.ctaRegister}
              </button>
            </div>

            {/* LIVE COUNTERS */}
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

          {/* COMPANY LEAD FORM */}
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
            onClick={() => setActiveTab('admin')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.tabAdmin} ({leads.length})
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'workers' && (
          <div className="space-y-6">
            {/* FILTER BAR */}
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

            {/* WORKER CARDS GRID */}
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

                    <div className="mt-2 font-semibold text-sm text-slate-800">
                      {worker.role}
                    </div>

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

        {/* PRICING TAB FOR COMPANIES */}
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
                      <span className="text-4xl font-extrabold text-amber-500">
                        {plan.price}
                      </span>
                      <span className="text-xs opacity-75">{plan.period}</span>
                    </div>
                    <p className="mt-4 text-sm opacity-85 leading-relaxed">{plan.desc}</p>
                  </div>

                  <button
                    onClick={() =>
                      setUnlockModalData({ title: plan.name, price: plan.price })
                    }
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

        {/* ADMIN & LEADS DASHBOARD */}
        {activeTab === 'admin' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-xl font-bold">
              Company Requests ({leads.length}) & Newly Registered Workers
            </h2>
            {leads.length === 0 ? (
              <p className="text-sm text-slate-500">
                No company requests submitted in this browser yet. Fill the &quot;{t.quickTitle}&quot; form to test.
              </p>
            ) : (
              <div className="space-y-3">
                {leads.map((l) => (
                  <div key={l.id} className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm">
                    <div className="font-bold">{l.company} — <span className="text-amber-600">{l.contact}</span></div>
                    <div className="text-slate-600 mt-1">{l.details}</div>
                    <div className="text-xs text-slate-400 mt-1">{l.date}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* WORKER REGISTRATION MODAL */}
      {showWorkerModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-extrabold">{t.regModalTitle}</h3>
              <button
                onClick={() => setShowWorkerModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-500">{t.regModalSub}</p>
            <form onSubmit={handleAddWorker} className="space-y-3">
              <input
                type="text"
                required
                value={wName}
                onChange={(e) => setWName(e.target.value)}
                placeholder={t.fullNamePh}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                value={wRole}
                onChange={(e) => setWRole(e.target.value)}
                placeholder={t.rolePh}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={wCategory}
                  onChange={(e) => setWCategory(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="skilled">{t.skilledTag}</option>
                  <option value="unskilled">{t.unskilledTag}</option>
                </select>
                <select
                  value={wCountry}
                  onChange={(e) => setWCountry(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Germany">Germany</option>
                  <option value="Netherlands">Netherlands</option>
                  <option value="Spain">Spain</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Italy">Italy</option>
                </select>
              </div>
              <select
                value={wIndustry}
                onChange={(e) => setWIndustry(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Welding & Metal">Welding & Metal</option>
                <option value="Construction">Construction</option>
                <option value="Electrical & Tech">Electrical & Tech</option>
                <option value="Logistics & Drivers">Logistics & Drivers</option>
                <option value="Agriculture & Food">Agriculture & Food</option>
                <option value="Hospitality & Care">Hospitality & Care</option>
              </select>
              <input
                type="tel"
                required
                value={wPhone}
                onChange={(e) => setWPhone(e.target.value)}
                placeholder={t.phonePh}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
              >
                {t.submitWorkerBtn}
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
                  className="block text-center w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
                >
                  {t.payStripeBtn}
                </a>
              )}
              <button
                onClick={() =>
                  openWhatsAppForUnlock(unlockModalData.title, unlockModalData.price)
                }
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer"
              >
                {t.orderWhatsappBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
