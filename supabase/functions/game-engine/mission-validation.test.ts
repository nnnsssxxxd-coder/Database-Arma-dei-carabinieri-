import { displayMissionOptions, missionOptions, missionQuestionIsValid, normalizeMissionAnswer, type MissionQuestion } from "./mission-validation.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const validQuestion: MissionQuestion = {
  prompt: "Quale requisito rende utilizzabile una copia autentica di un atto in luogo dell'originale?",
  options: [
    "La riproduzione fedele e duratura e, per l'autenticazione, l'attestazione di conformità all'originale",
    "La sola somiglianza grafica senza attestazione o verifica",
    "Una dichiarazione orale priva di riscontro documentale",
    "Una copia modificata per uniformare i dati"
  ],
  correct_index: 0,
  explanation: "L'articolo 18 del D.P.R. 445/2000 disciplina le copie autentiche: la riproduzione deve essere fedele e l'autenticazione attesta la conformità all'originale.",
  source_url: "https://www.normattiva.it/eli/id/2001/02/20/001G0049/ORIGINAL",
  source_note: "Normattiva, D.P.R. 28 dicembre 2000, n. 445, art. 18, commi 1–2: copie autentiche, riproduzione fedele e attestazione di conformità all'originale."
};

Deno.test("accepts only four explicit, distinct and institutionally sourced mission options", () => {
  assert(missionQuestionIsValid(validQuestion), "A complete sourced question should be valid");
  const options = missionOptions(validQuestion);
  assert(options.length === 4, "Exactly four authored options must be returned");
  assert(options.every((option, index) => option === validQuestion.options[index]), "Options must not be rewritten or supplemented");
});

Deno.test("does not invent a fourth option for legacy three-choice questions", () => {
  const legacy = { ...validQuestion, options: validQuestion.options.slice(0, 3) };
  assert(missionOptions(legacy).length === 3, "Legacy choices must remain unchanged");
  assert(!missionQuestionIsValid(legacy), "Three-choice questions must be blocked");
});

Deno.test("rejects duplicated options", () => {
  const duplicate = { ...validQuestion, options: [...validQuestion.options.slice(0, 3), validQuestion.options[0]] };
  assert(!missionQuestionIsValid(duplicate), "Duplicate choices must be rejected");
});

Deno.test("rejects invalid answer indexes", () => {
  assert(!missionQuestionIsValid({ ...validQuestion, correct_index: 4 }), "Out-of-range answer index must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, correct_index: -1 }), "Negative answer index must be rejected");
});

Deno.test("rejects missing, non-HTTPS, non-institutional or misleading sources", () => {
  assert(!missionQuestionIsValid({ ...validQuestion, source_url: undefined }), "Missing source must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_url: "http://normattiva.it/" }), "Non-HTTPS source must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_url: "https://example.org/" }), "Arbitrary HTTPS source must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_url: "https://normattiva.it.example.org/" }), "Lookalike host must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_url: "https://normattiva.it@evil.example/" }), "Credential-based host spoofing must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_url: "https://www.normattiva.it:8443/" }), "Non-standard source port must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_note: "Fonte" }), "Non-specific source note must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_note: "Fonte istituzionale non descritta." }), "Short source note must be rejected");
  assert(!missionQuestionIsValid({ ...validQuestion, source_note: "Fonte istituzionale verificabile per questo quesito." }), "Generic long source note must be rejected");
});

Deno.test("accepts official subdomains and rejects short explanations", () => {
  assert(missionQuestionIsValid({ ...validQuestion, source_url: "https://www.normattiva.it/ricerca" }), "Official source subdomains should be accepted");
  assert(missionQuestionIsValid({ ...validQuestion, source_url: "https://www.difesa.it/" }), "Defence institutional sources should be accepted");
  assert(!missionQuestionIsValid({ ...validQuestion, explanation: "Risposta corretta." }), "Short explanation must be rejected");
});

// Only the two supported service branches are exercised: Carabinieri and Guardia di Finanza.
Deno.test("rotated mission choices preserve the correct answer index for both supported Corps", () => {
  const branches = ["carabinieri", "finanza"];
  for (const branch of branches) {
    for (let questionIndex = 0; questionIndex < 3; questionIndex++) {
      const displayed = displayMissionOptions(validQuestion, branch, "academy_orientation", questionIndex);
      assert(displayed.length === 4, branch + " must display exactly four options");
      assert(new Set(displayed).size === 4, branch + " must preserve four distinct options");
      assert(
        [...displayed].sort().join("|") === [...validQuestion.options].sort().join("|"),
        branch + " must preserve the authored option set"
      );
      const displayedCorrectIndex = displayed.indexOf(validQuestion.options[validQuestion.correct_index]);
      assert(displayedCorrectIndex >= 0, branch + " must display the correct option");
      assert(
        normalizeMissionAnswer(displayedCorrectIndex, branch, "academy_orientation", questionIndex) === validQuestion.correct_index,
        branch + " must map the displayed correct choice back to the authored answer index"
      );
    }
  }
});
