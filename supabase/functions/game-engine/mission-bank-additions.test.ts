import { ADDITIONAL_MISSIONS } from "./mission-bank-additions.ts";
import { missionQuestionIsValid } from "./mission-validation.ts";

Deno.test("each institution has one complete, sourced administrative-document mission", () => {
  const expected = ["carabinieri", "finanza", "polizia", "esercito", "marina", "aeronautica"];
  if (Object.keys(ADDITIONAL_MISSIONS).sort().join(",") !== expected.sort().join(",")) {
    throw new Error("The mission bank must cover exactly the six configured institutions");
  }
  const allPrompts = new Set<string>();
  for (const branch of expected) {
    const scenarios = ADDITIONAL_MISSIONS[branch];
    if (scenarios.length !== 1 || scenarios[0].id !== "academy_orientation") {
      throw new Error(branch + " must replace only the blocked legacy orientation mission");
    }
    const mission = scenarios[0];
    if (mission.questions.length !== 3 || !mission.questions.every(missionQuestionIsValid)) {
      throw new Error(branch + " mission must contain three complete, sourced questions");
    }
    const prompts = mission.questions.map((question) => question.prompt.trim().toLocaleLowerCase("it"));
    if (new Set(prompts).size !== prompts.length) {
      throw new Error(branch + " mission contains duplicate prompts");
    }
    for (const prompt of prompts) {
      if (allPrompts.has(prompt)) {
        throw new Error("Mission prompt is reused across institutions: " + prompt);
      }
      allPrompts.add(prompt);
    }
  }
});
