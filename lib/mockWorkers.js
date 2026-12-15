const FIRST_NAMES = [
  "Andrei", "Mihai", "Cristian", "Ionut", "Vasile",
  "Florin", "Gabriel", "Daniel", "Marius", "Stefan",
  "Alexandru", "Nicolae", "Gheorghe", "Adrian", "Cosmin",
  "Bogdan", "Catalin", "Sorin", "Valentin", "Marian",
  "Dorin", "Lucian", "Razvan", "Constantin", "Eugen"
];

const LAST_NAMES = [
  "Popescu", "Ionescu", "Popa", "Radu", "Dumitru",
  "Stan", "Stoica", "Gheorghe", "Matei", "Ciobanu",
  "Rusu", "Marin", "Tudor", "Dobre", "Barbu",
  "Nistor", "Florea", "Ene", "Dinu", "Lazar",
  "Mocanu", "Oprea", "Vasile", "Voicu"
];

const TRADES = [
  { role: "TIG Welder (141) - Stainless & Pipe", industry: "Welding", specialty: "TIG / WIG (141)" },
  { role: "MIG/MAG Welder (135) - Heavy Steel", industry: "Welding", specialty: "MIG / MAG (135)" },
  { role: "Structural Welder (135/136/111)", industry: "Welding", specialty: "Flux-Cored & MMA" },
  { role: "Certified Pipe Welder (TIG/MMA)", industry: "Welding", specialty: "6G Pipe Welding" },
  { role: "Aluminum & Inox Welder (TIG)", industry: "Welding", specialty: "TIG Aluminum / Inox" },
  { role: "Metal Fabricator / Lăcătuș Confecții Metalice", industry: "Metalworking", specialty: "Blueprint Reading & Assembly" },
  { role: "Structural Steel Fitter / Lăcătuș Structuri", industry: "Metalworking", specialty: "Heavy Structures & Bridges" },
  { role: "Mechanical Fitter / Lăcătuș Mecanic", industry: "Metalworking", specialty: "Industrial Maintenance" },
  { role: "Pipe Fitter / Lăcătuș Tubulator", industry: "Metalworking", specialty: "Isometric Drawings & Piping" },
  { role: "Sheet Metal Worker / Lăcătuș Tinichigiu", industry: "Metalworking", specialty: "Cutting, Bending & Welding" }
];

const COUNTRIES = ["Italy", "Germany", "United Kingdom", "Netherlands"];

const CERTIFICATIONS = [
  "EN ISO 9606-1 / TÜV",
  "ISCIR + EN 287-1",
  "TÜV Rheinland Certified",
  "VCA Safety + EN ISO 9606",
  "ISO Blueprints + EN 1090",
  "CSCS + Structural Cert"
];

const LANGUAGES = [
  ["RO", "IT"],
  ["RO", "EN"],
  ["RO", "DE"],
  ["RO", "IT", "EN"],
  ["RO", "EN", "DE"]
];

const CITIES = [
  "Arad", "Timișoara", "Galați", "Constanța", "Brașov",
  "Cluj-Napoca", "Craiova", "Ploiești", "Oradea", "Sibiu",
  "Bacău", "Iași", "Pitești", "Reșița", "Hunedoara"
];

export function generateMockWorkers(count = 229) {
  const workers = [];

  for (let i = 0; i < count; i++) {
    const firstName = FIRST_NAMES[(i * 7 + 3) % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 11 + 5) % LAST_NAMES.length];
    const trade = TRADES[i % TRADES.length];
    const preferredCountry = COUNTRIES[(i * 3 + 1) % COUNTRIES.length];
    const certification = CERTIFICATIONS[(i * 5 + 2) % CERTIFICATIONS.length];
    const languages = LANGUAGES[i % LANGUAGES.length];
    const originCity = CITIES[(i * 13 + 4) % CITIES.length];
    const experienceYears = 3 + ((i * 5) % 16); // între 3 și 18 ani experiență

    workers.push({
      id: `EW-${1000 + i}`,
      name: `${firstName} ${lastName.charAt(0)}.`, // Nume protejat (ex: Andrei P.)
      fullName: `${firstName} ${lastName}`,
      role: trade.role,
      industry: trade.industry,
      specialty: trade.specialty,
      experienceYears,
      certification,
      originCity,
      preferredCountry,
      languages,
      availability: i % 3 === 0 ? "Immediate" : "In 7 days",
      verified: true,
      isDemo: true
    });
  }

  return workers;
}

export const MOCK_WORKERS = generateMockWorkers(200);
