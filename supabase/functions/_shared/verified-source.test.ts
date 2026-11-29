import { isTrustedQuestionSource } from "./verified-source.ts";

Deno.test("accepts institutional, normative, academic and manufacturer references", () => {
  const trusted = [
    "https://www.normattiva.it/",
    "https://www.gazzettaufficiale.it/",
    "https://pressbooks.online.ucf.edu/",
    "https://mechref.engr.illinois.edu/",
    "https://www.nhtsa.gov/",
    "https://www.ownerinfo.landrover.com/",
    "https://www.imo.org/",
    "https://www.gdf.gov.it/",
    "https://www.gov.uk/",
    "https://www.uscg.mil/"
  ];
  for (const url of trusted) {
    if (!isTrustedQuestionSource(url)) throw new Error(`Expected trusted source: ${url}`);
  }
});

Deno.test("rejects arbitrary HTTPS hosts and lookalike domains", () => {
  const untrusted = [
    "https://example.com/",
    "https://www.physicsclassroom.com/",
    "https://normattiva.it.example.org/",
    "https://normattiva.it@evil.example/",
    "http://www.normattiva.it/",
    "https://www.normattiva.it:8443/"
  ];
  for (const url of untrusted) {
    if (isTrustedQuestionSource(url)) throw new Error(`Unexpected trusted source: ${url}`);
  }
});

Deno.test("rejects malformed or non-string source values", () => {
  if (isTrustedQuestionSource(undefined)) throw new Error("Missing source must be rejected");
  if (isTrustedQuestionSource("not a URL")) throw new Error("Malformed source must be rejected");
});
