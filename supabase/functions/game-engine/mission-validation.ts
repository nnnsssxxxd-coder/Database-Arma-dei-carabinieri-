function isSpecificQuestionSourceNote(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const note = raw.trim().toLocaleLowerCase("it");
  if (note.length < 40) return false;
  const exactPlaceholders = new Set([
    "fonte", "fonte istituzionale", "fonte normativa", "fonte ufficiale",
    "domanda basata su fonte normativa o istituzionale; formulazione alternativa."
  ]);
  if (exactPlaceholders.has(note)) return false;
  const genericPhrases = [
    "fonte istituzionale verificabile per questo quesito",
    "fonte normativa verificabile per questo quesito",
    "formulazione alternativa", "riferimento generico", "fonte da verificare",
    "fonte non disponibile", "da completare", "placeholder", "tbd", "todo",
    "la risposta è coerente con la normativa e con le informazioni istituzionali di riferimento"
  ];
  return !genericPhrases.some((phrase) => note.includes(phrase));
}

export type MissionQuestion = {
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string;
  source_url?: string;
  source_note?: string;
};

const TRUSTED_MISSION_SOURCE_DOMAINS = new Set([
  "normattiva.it",
  "gazzettaufficiale.it",
  "interno.gov.it",
  "carabinieri.it",
  "gdf.gov.it",
  "difesa.it",
  "garanteprivacy.it",
  "mit.gov.it",
  "protezionecivile.gov.it",
  "vigilfuoco.it",
  "giustizia.it",
  "agenziaentrate.gov.it",
  "adm.gov.it",
  "agid.gov.it",
  "istat.it",
  "inps.it",
  "salute.gov.it",
  "iss.gov.it",
  "eur-lex.europa.eu",
  "europa.eu"
]);

function isInstitutionalMissionSource(source: URL): boolean {
  const rawHostname = source.hostname.toLowerCase();
  const hostname = rawHostname.endsWith(".") ? rawHostname.slice(0, -1) : rawHostname;
  if (!hostname || source.username || source.password || source.port) return false;

  return [...TRUSTED_MISSION_SOURCE_DOMAINS].some((domain) =>
    hostname === domain || hostname.endsWith("." + domain)
  ) || hostname.endsWith(".gov.it") || hostname.endsWith(".difesa.it");
}

export function missionOptions(question: MissionQuestion): string[] {
  return Array.isArray(question?.options) ? [...question.options] : [];
}

export function missionOptionOffset(branch: string, missionId: string, questionIndex: number): number {
  const seed = [...(`${branch}:${missionId}`)].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return (seed + questionIndex * 3) % 4;
}

export function displayMissionOptions(
  question: MissionQuestion,
  branch: string,
  missionId: string,
  questionIndex: number
): string[] {
  const options = missionOptions(question);
  const offset = missionOptionOffset(branch, missionId, questionIndex);
  return options.map((_, optionIndex) => options[(optionIndex + offset) % options.length]);
}

export function normalizeMissionAnswer(
  displayedIndex: number,
  branch: string,
  missionId: string,
  questionIndex: number
): number {
  return (displayedIndex + missionOptionOffset(branch, missionId, questionIndex)) % 4;
}

export function missionQuestionIsValid(question: MissionQuestion): boolean {
  if (!question || typeof question.prompt !== "string" ||
      typeof question.explanation !== "string") return false;

  const options = missionOptions(question);
  let source: URL;
  try {
    source = new URL(String(question.source_url ?? "").trim());
  } catch {
    return false;
  }

  return question.prompt.trim().length >= 12 &&
    options.length === 4 &&
    options.every((option) => typeof option === "string" && option.trim().length >= 8) &&
    new Set(options.map((option) => option.trim().toLocaleLowerCase("it"))).size === 4 &&
    Number.isInteger(question.correct_index) &&
    question.correct_index >= 0 &&
    question.correct_index < 4 &&
    question.explanation.trim().length >= 20 &&
    source.protocol === "https:" &&
    isInstitutionalMissionSource(source) &&
    isSpecificQuestionSourceNote(question.source_note);
}
