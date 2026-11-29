const TRUSTED_SOURCE_DOMAINS = new Set([
  "normattiva.it","gazzettaufficiale.it","carabinieri.it","gdf.gov.it","poliziadistato.it",
  "openstax.org","imo.org","ittc.info","boatus.org","uscgboating.org","nationalhistoricships.org.uk",
  "opennaoe.org","monroe.com","iveco.com","jeep.com","subaru.com","subaru.it",
  "landrover.com","landrover.it","volvopenta.com","yamaha-motor.eu","mercurymarine.com"
]);

const TRUSTED_SOURCE_SUFFIXES = [
  ".gov.it",".difesa.it",".europa.eu",".gov",".mil",".edu",".gov.uk",".gov.au"
];

export function isTrustedQuestionSource(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  let source: URL;
  try { source = new URL(raw.trim()); } catch { return false; }
  const hostname = source.hostname.toLowerCase().replace(/\.$/, "");
  if (source.protocol !== "https:" || !hostname || source.username || source.password || source.port) return false;
  return [...TRUSTED_SOURCE_DOMAINS].some((domain) =>
    hostname === domain || hostname.endsWith(`.${domain}`)
  ) || TRUSTED_SOURCE_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
}

export function isSpecificQuestionSourceNote(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const note = raw.trim().toLocaleLowerCase("it");
  if (note.length < 20) return false;
  return ![
    "fonte",
    "fonte istituzionale",
    "fonte normativa",
    "domanda basata su fonte normativa o istituzionale; formulazione alternativa."
  ].includes(note);
}
