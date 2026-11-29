import { isSpecificQuestionSourceNote, isTrustedQuestionSource, normalizeQuestionPrompt } from "./verified-source.ts";

Deno.test("accepts institutional and normative sources by default", () => {
  const trusted = [
    "https://www.normattiva.it/",
    "https://www.gazzettaufficiale.it/",
    "https://www.nhtsa.gov/",
    "https://www.imo.org/",
    "https://www.gdf.gov.it/",
    "https://www.gov.uk/",
    "https://www.uscg.mil/",
    "https://www.aeronautica.difesa.it/"
  ];
  for (const url of trusted) {
    if (!isTrustedQuestionSource(url)) throw new Error(`Expected institutional source: ${url}`);
  }
});

Deno.test("keeps academic and manufacturer references out of general and department banks", () => {
  const nonInstitutional = [
    "https://pressbooks.online.ucf.edu/",
    "https://mechref.engr.illinois.edu/",
    "https://www.ownerinfo.landrover.com/",
    "https://www.iveco.com/"
  ];
  for (const url of nonInstitutional) {
    if (isTrustedQuestionSource(url)) throw new Error(`Non-institutional source accepted by default: ${url}`);
  }
});

Deno.test("allows academic and manufacturer references only for vehicle technical questions", () => {
  const vehicleSources = [
    "https://pressbooks.online.ucf.edu/",
    "https://mechref.engr.illinois.edu/",
    "https://www.ownerinfo.landrover.com/",
    "https://www.iveco.com/"
  ];
  for (const url of vehicleSources) {
    if (!isTrustedQuestionSource(url, "vehicle")) throw new Error(`Expected vehicle reference: ${url}`);
  }
});

Deno.test("rejects arbitrary HTTPS hosts, lookalikes and URL spoofing", () => {
  const untrusted = [
    "https://example.com/",
    "https://www.physicsclassroom.com/",
    "https://normattiva.it.example.org/",
    "https://normattiva.it@evil.example/",
    "http://www.normattiva.it/",
    "https://www.normattiva.it:8443/"
  ];
  for (const url of untrusted) {
    if (isTrustedQuestionSource(url) || isTrustedQuestionSource(url, "vehicle")) {
      throw new Error(`Unexpected trusted source: ${url}`);
    }
  }
});

Deno.test("rejects malformed or non-string source values", () => {
  if (isTrustedQuestionSource(undefined)) throw new Error("Missing source must be rejected");
  if (isTrustedQuestionSource("not a URL")) throw new Error("Malformed source must be rejected");
});

Deno.test("rejects short, generic and placeholder source notes", () => {
  const genericNotes = [
    "Fonte",
    "Fonte istituzionale",
    "Fonte normativa",
    "Fonte istituzionale verificabile per questo quesito.",
    "Domanda basata su fonte normativa o istituzionale; formulazione alternativa.",
    "Riferimento generico da completare con la fonte corretta."
  ];
  for (const note of genericNotes) {
    if (isSpecificQuestionSourceNote(note)) throw new Error(`Generic source note accepted: ${note}`);
  }
  if (!isSpecificQuestionSourceNote("Normattiva, decreto legislativo 30 aprile 1992, n. 285, articolo 186, comma 1: disciplina della guida in stato di ebbrezza e dei relativi accertamenti.")) {
    throw new Error("A specific legal citation should be accepted");
  }
});

Deno.test("normalizes Unicode, repeated spaces and line breaks before duplicate comparison", () => {
  const first = normalizeQuestionPrompt("  Quale\tè  la\nprocedura? ");
  const second = normalizeQuestionPrompt("QUALE è la procedura?");
  if (first !== "quale è la procedura?" || first !== second) {
    throw new Error("Equivalent prompts must have the same normalized representation");
  }
  if (normalizeQuestionPrompt("ＡＲＭＡ") !== "arma") {
    throw new Error("NFKC compatibility normalization must be applied");
  }
});
