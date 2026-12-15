const FIRST_NAMES = [
  "Andrei", "Mihai", "Cristian", "Ionut", "Vasile", "Florin", "Gabriel",
  "Daniel", "Marius", "Stefan", "Alexandru", "Nicolae", "Gheorghe",
  "Adrian", "Cosmin", "Bogdan", "Catalin", "Sorin", "Valentin", "Marian",
  "Dorin", "Lucian", "Razvan", "Constantin", "Eugen", "Elena", "Maria",
  "Ana", "Ioana", "Cristina", "Andreea", "Alina", "Mihaela", "Gabriela"
];

const LAST_NAMES = [
  "Popescu", "Ionescu", "Popa", "Radu", "Dumitru", "Stan", "Stoica",
  "Gheorghe", "Matei", "Ciobanu", "Rusu", "Marin", "Tudor", "Dobre",
  "Barbu", "Nistor", "Florea", "Ene", "Dinu", "Lazar", "Mocanu", "Oprea"
];

const ROLES = [
  // Skilled (Calificați)
  { title: "TIG / WIG Welder (141) - Stainless & Pipe", category: "skilled", industry: "Welding & Metal", cert: "EN ISO 9606-1 / TÜV" },
  { title: "MIG / MAG Welder (135) - Heavy Steel", category: "skilled", industry: "Welding & Metal", cert: "TÜV Certified" },
  { title: "Metal Fabricator / Structural Fitter", category: "skilled", industry: "Welding & Metal", cert: "EN 1090 Blueprints" },
  { title: "Industrial & Residential Electrician", category: "skilled", industry: "Electrical & Tech", cert: "ANRE / VDE Basic" },
  { title: "HVAC & Pipe Fitter / Plumber", category: "skilled", industry: "Construction", cert: "ISO Isometric Cert" },
  { title: "CNC Machine Operator (Milling/Turning)", category: "skilled", industry: "Welding & Metal", cert: "Heidenhain / Fanuc" },
  { title: "CE Truck Driver (International)", category: "skilled", industry: "Logistics & Drivers", cert: "Code 95 + ADR" },
  { title: "Heavy Machinery & Excavator Operator", category: "skilled", industry: "Construction", cert: "EU Operator License" },
  { title: "Formwork Carpenter & Steel Fixer", category: "skilled", industry: "Construction", cert: "VCA Safety" },
  { title: "Diesel & Fleet Mechanic", category: "skilled", industry: "Electrical & Tech", cert: "Diagnostics Certified" },

  // Unskilled (Necalificați)
  { title: "Warehouse Order Picker & Packer", category: "unskilled", industry: "Logistics & Drivers", cert: "VCA / Safety Basic" },
  { title: "Construction Site Helper / General Labor", category: "unskilled", industry: "Construction", cert: "Safety Induction" },
  { title: "Greenhouse & Harvest Agricultural Worker", category: "unskilled", industry: "Agriculture & Food", cert: "EU Work Ready" },
  { title: "Food Processing & Packaging Operator", category: "unskilled", industry: "Agriculture & Food", cert: "Hygiene Cert" },
  { title: "Industrial & Hotel Cleaning Specialist", category: "unskilled", industry: "Hospitality & Care", cert: "Verified Background" },
  { title: "Factory Assembly Line Worker", category: "unskilled", industry: "Welding & Metal", cert: "Shift Ready" },
  { title: "Kitchen Helper & Logistics Steward", category: "unskilled", industry: "Hospitality & Care", cert: "HACCP Basic" },
  { title: "Container Unloader & Cargo Handler", category: "unskilled", industry: "Logistics & Drivers", cert: "Physical Fitness OK" }
];

const COUNTRIES = ["Germany", "Netherlands", "Spain", "United Kingdom", "Italy", "Belgium"];

const LANG_SETS = [
  ["EN", "RO"],
  ["DE", "RO"],
  ["EN", "NL", "RO"],
  ["ES", "RO"],
  ["EN", "DE", "RO"],
  ["EN", "ES"]
];

export function buildInitialWorkers(total = 342) {
  const list = [];
  for (let i = 0; i < total; i++) {
    const first = FIRST_NAMES[(i * 7 + 3) % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 11 + 5) % LAST_NAMES.length];
    const roleObj = ROLES[i % ROLES.length];
    const country = COUNTRIES[(i * 3 + 2) % COUNTRIES.length];
    const langs = LANG_SETS[i % LANG_SETS.length];
    const exp = roleObj.category === "skilled" ? 3 + ((i * 5) % 15) : 1 + (i % 6);

    list.push({
      id: `W-${2000 + i}`,
      name: `${first} ${last.charAt(0)}.`,
      role: roleObj.title,
      category: roleObj.category,
      industry: roleObj.industry,
      certification: roleObj.cert,
      country,
      languages: langs,
      experience: exp,
      immediate: i % 3 !== 0,
      maskedPhone: `+40 7${(i % 8) + 1}${i % 9} *** ***`
    });
  }
  return list;
}

export const INITIAL_WORKERS = buildInitialWorkers(342);
