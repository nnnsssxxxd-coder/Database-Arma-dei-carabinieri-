import { EXPANSION_MISSIONS } from "./mission-bank-expansion.ts";
import { missionQuestionIsValid } from "./mission-validation.ts";

Deno.test("incremental mission bank contains sourced unique scenarios for exactly two Corps", () => {
  const expected = ["carabinieri", "finanza"];
  if (Object.keys(EXPANSION_MISSIONS).sort().join(",") !== expected.sort().join(",")) {
    throw new Error("The expansion must cover exactly Carabinieri and Guardia di Finanza");
  }

  const prompts = new Set<string>();
  const ids = new Set<string>();
  for (const branch of expected) {
    const scenarios = EXPANSION_MISSIONS[branch];
    if (scenarios.length !== 2) throw new Error(branch + " must contain two new scenarios");
    for (const scenario of scenarios) {
      if (ids.has(branch + ":" + scenario.id)) throw new Error("Duplicate scenario id: " + scenario.id);
      ids.add(branch + ":" + scenario.id);
      if (scenario.questions.length !== 3 || !scenario.questions.every(missionQuestionIsValid)) {
        throw new Error(branch + "/" + scenario.id + " has incomplete or unsourced questions");
      }
      for (const question of scenario.questions) {
        const prompt = question.prompt.trim().normalize("NFKC").replace(/\s+/g, " ").toLocaleLowerCase("it");
        if (prompts.has(prompt)) throw new Error("Duplicate prompt in expansion: " + prompt);
        prompts.add(prompt);
      }
    }
  }
  if (prompts.size !== 12) throw new Error("Expected 12 unique prompts, found " + prompts.size);
});
