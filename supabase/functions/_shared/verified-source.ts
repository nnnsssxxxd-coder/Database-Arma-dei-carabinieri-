const INSTITUTIONAL_SOURCE_DOMAINS = new Set([
  "normattiva.it", "gazzettaufficiale.it", "carabinieri.it", "gdf.gov.it",
  "poliziadistato.it", "interno.gov.it", "difesa.it", "mit.gov.it",
  "protezionecivile.gov.it", "vigilfuoco.it", "giustizia.it",
  "garanteprivacy.it", "agenziaentrate.gov.it", "adm.gov.it", "agid.gov.it",
  "istat.it", "inps.it", "salute.gov.it", "iss.gov.it", "imo.org",
  "uscgboating.org", "easa.europa.eu", "eur-lex.europa.eu", "europa.eu"
]);

const INSTITUTIONAL_SOURCE_SUFFIXES = [
  ".gov.it", ".difesa.it", ".europa.eu", ".gov", ".mil", ".gov.uk", ".gov.au"
];

const VEHICLE_REFERENCE_DOMAINS = new Set([
  "openstax.org", "ittc.info", "boatus.org", "nationalhistoricships.org.uk",
  "opennaoe.org", "monroe.com", "iveco.com", "jeep.com", "subaru.com",
  "subaru.it", "landrover.com", "landrover.it", "volvopenta.com",
  "yamaha-motor.eu", "mercurymarine.com"
]);

function hasTrustedHost(hostname: string, domains: Set<string>, suffixes: string[]): boolean {
  return [...domains].some((domain) =>
    hostname === domain || hostname.endsWith(`.${domain}`)
  ) || suffixes.some((suffix) => hostname.endsWith(suffix));
}

export function isTrustedQuestionSource(
  raw: unknown,
  scope: "institutional" | "vehicle" = "institutional"
): boolean {
  if (typeof raw !== "string") return false;
  let source: URL;
  try { source = new URL(raw.trim()); } catch { return false; }
  const rawHostname = source.hostname.toLowerCase();
  const hostname = rawHostname.endsWith(".") ? rawHostname.slice(0, -1) : rawHostname;
  if (source.protocol !== "https:" || !hostname || source.username || source.password || source.port) return false;

  if (hasTrustedHost(hostname, INSTITUTIONAL_SOURCE_DOMAINS, INSTITUTIONAL_SOURCE_SUFFIXES)) return true;
  if (scope === "vehicle") {
    return hasTrustedHost(hostname, VEHICLE_REFERENCE_DOMAINS, [".edu"]);
  }
  return false;
}

export function isSpecificQuestionSourceNote(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const note = raw.trim().toLocaleLowerCase("it");
  if (note.length < 40) return false;

  const exactPlaceholders = new Set([
    "fonte",
    "fonte istituzionale",
    "fonte normativa",
    "fonte ufficiale",
    "domanda basata su fonte normativa o istituzionale; formulazione alternativa."
  ]);
  if (exactPlaceholders.has(note)) return false;

  const genericPhrases = [
    "fonte istituzionale verificabile per questo quesito",
    "fonte normativa verificabile per questo quesito",
    "formulazione alternativa",
    "riferimento generico",
    "fonte da verificare",
    "fonte non disponibile",
    "da completare",
    "placeholder",
    "tbd",
    "todo",
    "la risposta è coerente con la normativa e con le informazioni istituzionali di riferimento"
  ];
  return !genericPhrases.some((phrase) => note.includes(phrase));
}
export function normalizeQuestionPrompt(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const value = raw.normalize("NFKC");
  const whitespace = new Set([
    " ", "\t", "\n", "\r", "\f", "\v", "\u00a0",
    "\u1680", "\u2000", "\u2001", "\u2002", "\u2003",
    "\u2004", "\u2005", "\u2006", "\u2007", "\u2008",
    "\u2009", "\u200a", "\u2028", "\u2029", "\u202f",
    "\u205f", "\u3000"
  ]);
  let normalized = "";
  let pendingSpace = false;
  for (const character of value) {
    if (whitespace.has(character)) {
      if (normalized.length) pendingSpace = true;
      continue;
    }
    if (pendingSpace) normalized += " ";
    normalized += character;
    pendingSpace = false;
  }
  return normalized.toLocaleLowerCase("it");
}
