import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = new Set([
  
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "ionic://localhost",
  "https://nnnsssxxxd-coder.github.io"
]);
function cors(req: Request) {
  const origin = req.headers.get("Origin") ?? "";
  return {
    "Vary": "Origin",
    ...(allowedOrigins.has(origin) ? { "Access-Control-Allow-Origin": origin } : {}),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400"
  };
}
function reply(req: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}
const url = Deno.env.get("SUPABASE_URL")!;
const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(url, service, { auth: { persistSession: false } });

import { displayMissionOptions, missionOptions, missionQuestionIsValid, normalizeMissionAnswer, type MissionQuestion } from "./mission-validation.ts";
import { ADDITIONAL_MISSIONS } from "./mission-bank-additions.ts";
import { EXPANSION_MISSIONS } from "./mission-bank-expansion.ts";
type MissionScenario={id:string;title:string;scenario:string;questions:MissionQuestion[]};
const MISSION_BANK:Record<string,MissionScenario[]> = {
 carabinieri:[
  {id:"academy_orientation",title:"Segnalazione di persona vulnerabile",scenario:"Durante un servizio territoriale arriva una segnalazione circostanziata relativa a una persona fragile che non rientra a casa. La priorità è raccogliere informazioni verificabili e coordinare la risposta.",questions:[
   {prompt:"Qual è il primo passaggio corretto?",options:["Raccogliere i dati essenziali della segnalazione e verificare le informazioni disponibili","Diffondere pubblicamente i dati personali","Considerare la segnalazione infondata senza riscontri"],correct_index:0,explanation:"La segnalazione va registrata e verificata con attenzione, tutelando i dati personali."},
   {prompt:"Come si gestiscono le informazioni personali?",options:["Si condividono solo con soggetti autorizzati e per finalità di servizio","Si pubblicano nei gruppi informali","Si conservano su dispositivi personali non protetti"],correct_index:0,explanation:"Riservatezza e minimizzazione dei dati sono obblighi essenziali."},
   {prompt:"Quale condotta conclude correttamente la fase iniziale?",options:["Documentare le attività e aggiornare la catena di coordinamento","Chiudere la segnalazione senza annotazioni","Formulare conclusioni non supportate"],correct_index:0,explanation:"La tracciabilità consente continuità e verifica dell'attività."}]},
  {id:"community_assistance",title:"Assistenza alla comunità",scenario:"Un cittadino segnala un ostacolo pericoloso su una strada comunale. Non vi sono feriti, ma la situazione può creare rischio per gli utenti.",questions:[
   {prompt:"Qual è la priorità?",options:["Segnalare il pericolo e attivare il soggetto competente per la messa in sicurezza","Spostare autonomamente qualsiasi oggetto senza valutazione","Ignorare la segnalazione"],correct_index:0,explanation:"La priorità è ridurre il rischio e coinvolgere i soggetti competenti."},
   {prompt:"Quali elementi vanno registrati?",options:["Luogo, orario, natura del rischio e comunicazioni effettuate","Solo il nome di chi ha chiamato","Opinioni non verificate"],correct_index:0,explanation:"La documentazione deve essere oggettiva e utile alla gestione."},
   {prompt:"Quando si chiude l'attività?",options:["Dopo aver verificato la presa in carico e annotato l'esito","Subito dopo la telefonata","Quando si presume che il problema sia risolto"],correct_index:0,explanation:"La chiusura richiede riscontro e registrazione dell'esito."}]},
  {id:"missing_person",title:"Tutela e verifica documentale",scenario:"Nel corso di un'attività istituzionale emerge una discordanza tra due documenti. Non è possibile stabilire subito se si tratti di errore materiale o di anomalia sostanziale.",questions:[
   {prompt:"Come si procede?",options:["Confrontare gli originali o le fonti attendibili e annotare la discordanza","Presumere immediatamente un illecito","Modificare il documento per uniformarlo"],correct_index:0,explanation:"La discordanza va verificata senza anticipare conclusioni."},
   {prompt:"Quale prova è più utile?",options:["Una copia conforme o un riscontro proveniente dall'ente emittente","Una fotografia non leggibile","Un commento informale"],correct_index:0,explanation:"I riscontri devono essere pertinenti, attendibili e tracciabili."},
   {prompt:"Come si formula l'esito?",options:["Separando i fatti accertati dagli aspetti ancora da verificare","Dichiarando una responsabilità senza elementi","Omettendo le incertezze"],correct_index:0,explanation:"La relazione deve distinguere fatti, valutazioni e punti aperti."}]},
  {id:"safe_patrol",title:"Sicurezza e coordinamento del servizio",scenario:"Durante un'attività di supporto, una variazione delle condizioni ambientali rende necessario rivalutare il programma e informare il responsabile.",questions:[
   {prompt:"Qual è la condotta iniziale?",options:["Valutare il rischio, sospendere l'attività non sicura e informare il responsabile","Proseguire comunque per rispettare i tempi","Affidare la decisione a persone non autorizzate"],correct_index:0,explanation:"La sicurezza prevale sulla pianificazione originaria."},
   {prompt:"Come si gestisce la variazione?",options:["Aggiornando il piano e registrando le decisioni","Modificando il piano senza comunicarlo","Cancellando le comunicazioni precedenti"],correct_index:0,explanation:"Le modifiche devono essere coordinate e tracciabili."},
   {prompt:"Quale criterio guida la ripresa?",options:["Riprendere solo dopo nuova valutazione e autorizzazione competente","Riprendere appena possibile senza controlli","Riprendere sulla base di una supposizione"],correct_index:0,explanation:"La ripresa richiede condizioni sicure e autorizzazione."}]}
 ],
 finanza:[
  {id:"academy_orientation",title:"Analisi di documentazione fiscale",scenario:"In un controllo documentale simulato, i dati di un documento commerciale non coincidono con il riepilogo contabile. Non sono ancora disponibili tutti i registri.",questions:[
   {prompt:"Qual è il primo passaggio?",options:["Acquisire i documenti pertinenti e delimitare il periodo da verificare","Presumere subito una frode","Richiedere dati estranei all'oggetto"],correct_index:0,explanation:"L'analisi deve essere pertinente, proporzionata e documentata."},
   {prompt:"Come si valuta la discordanza?",options:["Confrontando fonti, registrazioni e giustificativi prima di concludere","Considerandola prova definitiva da sola","Ignorando le possibili rettifiche"],correct_index:0,explanation:"Una differenza richiede riscontri e contraddittorio secondo le procedure."},
   {prompt:"Che cosa deve contenere il verbale didattico?",options:["Fatti, documenti esaminati, limiti e riscontri mancanti","Conclusioni non supportate","Dati personali non necessari"],correct_index:0,explanation:"La verbalizzazione deve essere oggettiva e verificabile."}]},
  {id:"community_assistance",title:"Tracciabilità delle merci",scenario:"La documentazione di accompagnamento di una spedizione presenta un dato non coerente con l'etichettatura esterna. Il carico non presenta alterazioni evidenti.",questions:[
   {prompt:"Qual è la condotta corretta?",options:["Registrare la difformità e confrontare i dati con i documenti di origine","Dichiarare automaticamente merce illecita","Alterare l'etichetta"],correct_index:0,explanation:"La difformità va verificata con fonti documentali e soggetti competenti."},
   {prompt:"Quale principio guida la verifica?",options:["Tracciabilità e proporzionalità degli accertamenti","Presunzione assoluta di illecito","Raccolta indiscriminata di dati"],correct_index:0,explanation:"Gli accertamenti devono essere pertinenti e proporzionati."},
   {prompt:"Quando si formula una contestazione?",options:["Solo dopo aver raccolto elementi sufficienti e verificabili","Appena emerge una differenza grafica","Sulla base di una voce"],correct_index:0,explanation:"La conclusione deve fondarsi su elementi oggettivi."}]},
  {id:"missing_person",title:"Verifica economico-finanziaria",scenario:"Un prospetto riepilogativo mostra uno scostamento rispetto ai dati dichiarati. Le informazioni disponibili non consentono ancora di ricostruirne la causa.",questions:[
   {prompt:"Come si avvia la verifica?",options:["Individuando periodo, fonti e documenti necessari","Attribuendo subito una responsabilità","Estendendo l'analisi senza motivazione"],correct_index:0,explanation:"La verifica deve avere un perimetro chiaro e documentato."},
   {prompt:"Come si tratta uno scostamento non spiegato?",options:["Come elemento da approfondire, non come prova conclusiva","Come illecito già accertato","Come dato da eliminare"],correct_index:0,explanation:"Lo scostamento richiede ulteriori riscontri."},
   {prompt:"Quale risultato è corretto?",options:["Una ricostruzione con fonti, calcoli e limiti esplicitati","Una stima priva di metodo","Una conclusione senza allegati"],correct_index:0,explanation:"Metodo e fonti rendono l'esito controllabile."}]},
  {id:"safe_patrol",title:"Controllo di settore e tutela del mercato",scenario:"Nel corso di una verifica simulata emergono indicazioni discordanti sull'origine di alcuni prodotti. La documentazione è incompleta.",questions:[
   {prompt:"Qual è la prima azione?",options:["Identificare i prodotti e acquisire la documentazione disponibile","Confiscare senza presupposti","Diffondere l'ipotesi sui social"],correct_index:0,explanation:"La verifica parte dall'identificazione e dalla documentazione."},
   {prompt:"Come si tutela la catena documentale?",options:["Registrando acquisizioni, riferimenti e passaggi","Conservando solo appunti personali","Modificando i dati originali"],correct_index:0,explanation:"La tracciabilità evita alterazioni e contestazioni."},
   {prompt:"Come si conclude?",options:["Distinguendo irregolarità accertate e aspetti da approfondire","Equiparando ogni anomalia a contraffazione","Omettendo gli elementi contrari"],correct_index:0,explanation:"Le conclusioni devono essere equilibrate e fondate."}]}
 ],
};
for (const [branch, scenarios] of Object.entries(ADDITIONAL_MISSIONS)) {
  if (!MISSION_BANK[branch]) throw new Error("Mission branch not configured: " + branch);
  const replacementIds = new Set(scenarios.map((scenario) => scenario.id));
  MISSION_BANK[branch] = MISSION_BANK[branch].filter((scenario) => !replacementIds.has(scenario.id));
  MISSION_BANK[branch].push(...scenarios);
}
for (const [branch, scenarios] of Object.entries(EXPANSION_MISSIONS)) {
  if (!MISSION_BANK[branch]) throw new Error("Mission expansion branch not configured: " + branch);
  const existingIds = new Set(MISSION_BANK[branch].map((scenario) => scenario.id));
  for (const scenario of scenarios) {
    if (existingIds.has(scenario.id)) throw new Error("Duplicate mission ID in expansion: " + branch + "/" + scenario.id);
    existingIds.add(scenario.id);
  }
  MISSION_BANK[branch].push(...scenarios);
}
function publicMissions(branch:string){
 return (MISSION_BANK[branch]??[]).map(({id,title,scenario,questions})=>{
  const available=questions.every(missionQuestionIsValid);
  return {id,title,scenario,available,blocked_reason:available?null:"Fonti istituzionali o normative non ancora associate a ogni domanda.",questions:available?questions.map((question,index)=>{
   return {prompt:question.prompt,options:displayMissionOptions(question,branch,id,index)};
  }):[]};
 });
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return reply(req, { error: "Metodo non supportato." }, 405);
  try {
    const auth = req.headers.get("Authorization") ?? "";
    if (!auth.startsWith("Bearer ")) return reply(req, { error: "Accesso non autorizzato." }, 401);
    const caller = createClient(url, anon, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false }
    });
    const { data: { user }, error: authError } = await caller.auth.getUser();
    if (authError || !user) return reply(req, { error: "Sessione non valida. Accedi di nuovo." }, 401);

    const { data: profile, error: profileError } = await admin.from("profiles")
      .select("id,username,display_name,role,active,deleted,matricola,service_branch,initial_rank")
      .eq("id", user.id).maybeSingle();
    if (profileError) return reply(req, { error: "Impossibile leggere il profilo." }, 500);
    if (!profile || !profile.active || profile.deleted) return reply(req, { error: "Account sospeso o disattivato." }, 403);
    let body: any = {};
    try { body = await req.json(); } catch { return reply(req, { error: "Richiesta non valida." }, 400); }
    const branch=String(body.service_branch??"");
    if(!["carabinieri","finanza"].includes(branch))return reply(req,{error:"Corpo selezionato non valido."},400);
    const {data:membership,error:membershipError}=await admin.from("profile_memberships").select("role,initial_rank,matricola").eq("user_id",user.id).eq("service_branch",branch).eq("active",true).maybeSingle();
    if(membershipError)return reply(req,{error:"Impossibile verificare l'abilitazione al Corpo."},500);
    if(!membership)return reply(req,{error:"Non sei abilitato per questo Corpo."},403);
    profile.service_branch=branch;profile.initial_rank=membership.initial_rank;profile.role=membership.role;profile.matricola=membership.matricola||"";

    if (body.action === "status") {
      const [progress, membership, completed] = await Promise.all([
        admin.from("progress").select("payload").eq("user_id", user.id).eq("service_branch",branch).maybeSingle(),
        admin.from("department_memberships").select("department_id,exp,rank,quiz_count,correct_answers,perfect_streak,history").eq("user_id", user.id).eq("service_branch",branch).maybeSingle(),
        admin.from("game_mission_completions").select("mission_id,exp_awarded,completed_at").eq("user_id", user.id).eq("service_branch",branch)
      ]);
      if (progress.error || membership.error || completed.error) return reply(req, { error: "Impossibile sincronizzare la carriera." }, 500);
      let department = null;
      let command = null;
      if (membership.data?.department_id) {
        const [dept, commanders] = await Promise.all([
          admin.from("department_catalog").select("id,name,description").eq("id", membership.data.department_id).eq("service_branch",branch).maybeSingle(),
          admin.from("department_commanders").select("commander_user_id,vice_user_id").eq("department_id", membership.data.department_id).eq("service_branch",branch).maybeSingle()
        ]);
        if (dept.error || commanders.error) return reply(req, { error: "Impossibile leggere il reparto." }, 500);
        department = dept.data;
        command = commanders.data ? {
          is_commander: commanders.data.commander_user_id === user.id,
          is_vice_commander: commanders.data.vice_user_id === user.id
        } : null;
      }
      const payload = progress.data?.payload ?? { rank: profile.initial_rank ?? 0, exp: 0, totalExp: 0 };
      return reply(req, {
        profile,
        progress: { ...payload, rank: Math.max(Number(payload.rank) || 0, Number(profile.initial_rank) || 0) },
        department_membership: membership.data,
        department,
        command,
        completed_missions: completed.data ?? [],
        missions: publicMissions(branch)
      });
    }

    if (body.action === "mission_complete") {
      const missionId = String(body.mission_id ?? "");
      const mission = (MISSION_BANK[branch] ?? []).find(item => item.id === missionId);
      const answers = body.answers;
      if (!mission) return reply(req, { error: "Missione non disponibile per il Corpo selezionato." }, 400);
      if (!mission.questions.every(missionQuestionIsValid)) return reply(req,{error:"Scenario temporaneamente non disponibile: contenuti non validi."},409);
      if (!Array.isArray(answers) || answers.length !== mission.questions.length || answers.some((a: unknown, index: number) => !Number.isInteger(a) || Number(a) < 0 || Number(a) >= missionOptions(mission.questions[index]).length)) {
        return reply(req, { error: "Completa tutte le valutazioni della missione." }, 400);
      }
      const normalizedAnswers=answers.map((answer:number,index:number)=>normalizeMissionAnswer(answer,branch,missionId,index));
      const score = normalizedAnswers.reduce((sum:number,answer:number,index:number)=>sum+(answer===mission.questions[index].correct_index?1:0),0);
      const review=mission.questions.map(q=>({prompt:q.prompt,explanation:q.explanation,correct_option:missionOptions(q)[q.correct_index],source_url:q.source_url,source_note:q.source_note}));
      if (score !== mission.questions.length) {
        return reply(req, { completed:false,passed:false,score,total:mission.questions.length,message:"Missione non superata. Consulta le spiegazioni e riprova.",review });
      }
      const { data, error } = await admin.rpc("complete_game_mission", {
        p_user_id: user.id,
        p_mission_id: missionId,
        p_service_branch: branch
      });
      if (error) {
        console.error("game-engine mission completion:", error.message);
        return reply(req, { error: "Non è stato possibile registrare la missione. Riprova." }, 500);
      }
      return reply(req, { ...data,passed:true,score,total:mission.questions.length,mission_title:mission.title,review });
    }

    return reply(req, { error: "Azione non riconosciuta." }, 400);
  } catch (error) {
    console.error("game-engine:", error);
    return reply(req, { error: "Errore temporaneo del simulatore." }, 500);
  }
});
