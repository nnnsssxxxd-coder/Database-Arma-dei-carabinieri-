import { ADDITIONAL_MISSIONS } from "./mission-bank-additions.ts";
import { missionQuestionIsValid } from "./mission-validation.ts";

Deno.test("each supported Corps has four complete, sourced scenario missions", () => {
  const expected = ["carabinieri", "finanza"];
  if (Object.keys(ADDITIONAL_MISSIONS).sort().join(",") !== expected.sort().join(",")) {
    throw new Error("The mission bank must cover exactly the two configured Corps");
  }
  const allPrompts = new Set<string>();
  for (const branch of expected) {
    const scenarios = ADDITIONAL_MISSIONS[branch];
    const expectedIds = branch === "carabinieri"
      ? ["academy_orientation", "road_incident", "station_report", "territorial_presence"]
      : ["academy_orientation", "retail_documentation", "economic_financial_scope", "port_assistance"];
    if (scenarios.length !== 4 || scenarios.map((scenario) => scenario.id).sort().join(",") !== expectedIds.sort().join(",")) {
      throw new Error(branch + " must contain the four expected, distinct scenario missions");
    }
    const ids = new Set<string>();
    for (const mission of scenarios) {
      if (ids.has(mission.id)) throw new Error(branch + " contains duplicate mission IDs");
      ids.add(mission.id);
      if (mission.questions.length !== 3 || !mission.questions.every(missionQuestionIsValid)) {
        throw new Error(branch + "/" + mission.id + " must contain three complete, sourced questions");
      }
      const prompts = mission.questions.map((question) => question.prompt.trim().toLocaleLowerCase("it"));
      if (new Set(prompts).size !== prompts.length) {
        throw new Error(branch + "/" + mission.id + " contains duplicate prompts");
      }
      for (const prompt of prompts) {
        if (allPrompts.has(prompt)) throw new Error("Mission prompt is reused across Corps: " + prompt);
        allPrompts.add(prompt);
      }
    }
  }
});
