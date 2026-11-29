import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isSpecificQuestionSourceNote, isTrustedQuestionSource, normalizeQuestionPrompt } from "../_shared/verified-source.ts";
const ALLOWED_ORIGINS = new Set([
  
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "ionic://localhost",
  "https://nnnsssxxxd-coder.github.io"
]);
function corsHeadersFor(req: Request) {
  const origin = req.headers.get("Origin") ?? "";
  const headers: Record<string, string> = {
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400"
  };
  if (ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}
function reply(req:Request,data:unknown,status=200){return new Response(JSON.stringify(data),{status,headers:{...corsHeadersFor(req),"Content-Type":"application/json","Cache-Control":"no-store"}});}
const url = Deno.env.get("SUPABASE_URL")!;
const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(url, service, { auth: { persistSession: false } });
const SESSION_MS = 45 * 60 * 1000;
function validVehicleQuestionRow(q:any){
 const options=q?.options,prompt=String(q?.prompt??"").trim(),normalizedPrompt=normalizeQuestionPrompt(prompt),source=String(q?.source_url??"").trim(),note=String(q?.source_note??"").trim(),explanation=String(q?.explanation??"").trim().toLocaleLowerCase("it");
 const genericExplanation=explanation.includes("la risposta è coerente con la normativa e con le informazioni istituzionali di riferimento");
 const templatePrompt=normalizedPrompt.startsWith("seleziona l'alternativa corretta:");
 const placeholderSourceNote=note.toLocaleLowerCase("it")==="domanda basata su fonte normativa o istituzionale; formulazione alternativa.";
 return prompt.length>=12&&!templatePrompt&&!genericExplanation&&!placeholderSourceNote&&isTrustedQuestionSource(source, "vehicle")&&isSpecificQuestionSourceNote(note)&&explanation.length>=20&&Array.isArray(options)&&options.length===4&&options.every((value:any)=>typeof value==="string"&&value.trim().length>0)&&new Set(options.map((value:string)=>value.trim().toLocaleLowerCase("it"))).size===4&&Number.isInteger(q?.correct_index)&&q.correct_index>=0&&q.correct_index<=3&&["physics","technical","regulations"].includes(q?.category);
}
function validQuestionRow(q:any){
 const options=q?.options,prompt=String(q?.prompt??"").trim(),normalizedPrompt=normalizeQuestionPrompt(prompt),source=String(q?.source_url??"").trim(),sourceNote=String(q?.source_note??"").trim(),explanation=String(q?.explanation??"").trim().toLocaleLowerCase("it");
 const genericExplanation=explanation.includes("la risposta è coerente con la normativa e con le informazioni istituzionali di riferimento");
 const templatePrompt=normalizedPrompt.startsWith("seleziona l'alternativa corretta:");
 return typeof q?.prompt==="string"&&prompt.length>=12&&!templatePrompt&&!genericExplanation&&Array.isArray(options)&&options.length===4&&options.every((value:any)=>typeof value==="string"&&value.trim().length>0)&&new Set(options.map((value:string)=>value.trim().toLocaleLowerCase("it"))).size===4&&Number.isInteger(Number(q.correct_index))&&Number(q.correct_index)>=0&&Number(q.correct_index)<=3&&explanation.length>=20&&isSpecificQuestionSourceNote(sourceNote)&&isTrustedQuestionSource(source);
}
const DEPT_RANKS_BY_BRANCH = {
  carabinieri: ["Addetto di reparto", "Addetto esperto", "Coordinatore di squadra", "Vice responsabile di squadra", "Responsabile di squadra", "Referente di compagnia", "Vice responsabile di reparto", "Responsabile di reparto"],
  finanza: ["Addetto specialista", "Addetto qualificato", "Coordinatore pattuglia", "Vice referente di nucleo", "Referente di nucleo", "Referente ufficiale", "Vice responsabile di reparto", "Responsabile di reparto"],
  polizia: ["Operatore di reparto", "Operatore qualificato", "Coordinatore di servizio", "Vice responsabile", "Responsabile di squadra", "Referente di ufficio", "Vice responsabile di reparto", "Responsabile di reparto"],
  esercito: ["Operatore di unità", "Operatore qualificato", "Capo squadra", "Vice comandante di plotone", "Comandante di plotone", "Referente di compagnia", "Vice comandante di reparto", "Comandante di reparto"],
  marina: ["Operatore di bordo", "Operatore qualificato", "Capo componente", "Vice responsabile di servizio", "Responsabile di servizio", "Referente di unità", "Vice comandante di reparto", "Comandante di reparto"],
  aeronautica: ["Operatore di reparto", "Operatore qualificato", "Coordinatore di team", "Vice responsabile di sezione", "Responsabile di sezione", "Referente di gruppo", "Vice comandante di reparto", "Comandante di reparto"]
};
const departmentRanks = (branch: string) => DEPT_RANKS_BY_BRANCH[branch as keyof typeof DEPT_RANKS_BY_BRANCH] ?? DEPT_RANKS_BY_BRANCH.carabinieri;
const DEPARTMENT_UNLOCK_GRADE:Record<string,string>={carabinieri:"Vicebrigadiere",finanza:"Vice Brigadiere",polizia:"Vice Sovrintendente",esercito:"Sergente",marina:"Sergente",aeronautica:"Sergente"};
const DEPARTMENT_UNLOCK_RANK:Record<string,number>={carabinieri:5,finanza:5,polizia:6,esercito:7,marina:8,aeronautica:7};
const VEHICLE_UNLOCK_RANK:Record<string,number>={carabinieri:2,finanza:2,polizia:3,esercito:2,marina:2,aeronautica:2};
const VEHICLE_UNLOCK_GRADE:Record<string,string>={carabinieri:"Appuntato",finanza:"Appuntato",polizia:"Assistente",esercito:"Graduato",marina:"Comune di Prima Classe",aeronautica:"Primo Aviere"};
async function getUser(req: Request) {
  const caller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } }, auth: { persistSession: false } });
  const { data: { user } } = await caller.auth.getUser();
  return user;
}
async function getMembership(userId: string, branch: string) {
  const { data, error } = await db.from("department_memberships").select("user_id,department_id,exp,rank,quiz_count,correct_answers,perfect_streak,history,selected_at").eq("user_id", userId).eq("service_branch", branch).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { data: department, error: deptError } = await db.from("department_catalog").select("id,name,description,source_url").eq("id", data.department_id).eq("service_branch", branch).single();
  if (deptError) throw deptError;
  const { data: command, error: commandError } = await db.from("department_commanders").select("commander_user_id").eq("department_id", data.department_id).eq("service_branch", branch).maybeSingle();
  if (commandError) throw commandError;
  const isCommander = command?.commander_user_id === userId;
  return { ...data, is_commander: isCommander, rank_name: departmentRanks(branch)[isCommander ? 7 : Math.min(6, Math.max(0, Number(data.rank) || 0))], department };
}
Deno.serve(async (req: Request) => {
  const corsHeaders = corsHeadersFor(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(req,{ error: "Metodo non consentito" }, 405);
  try {
    const user = await getUser(req);
    if (!user) return reply(req,{ error: "Sessione non valida" }, 401);
    const body = await req.json();
    const branch=String(body.service_branch??"");
    if(!["carabinieri","finanza","polizia","esercito","marina","aeronautica"].includes(branch))return reply(req,{error:"Corpo selezionato non valido."},400);
    const { data: profile, error: profileError } = await db.from("profiles").select("active,deleted").eq("id", user.id).maybeSingle();
    if (profileError) return reply(req,{error:"Impossibile verificare il profilo."},500);
    if (!profile?.active || profile.deleted) return reply(req,{ error: "Account non attivo" }, 403);
    const {data:membershipAccess,error:membershipAccessError}=await db.from("profile_memberships").select("initial_rank").eq("user_id",user.id).eq("service_branch",branch).eq("active",true).maybeSingle();
    if(membershipAccessError)return reply(req,{error:"Impossibile verificare l'abilitazione al Corpo."},500);
    if(!membershipAccess)return reply(req,{error:"Non sei abilitato per questo Corpo."},403);
     const action = String(body.action ?? "");
     // Il brevetto è autonomo dalla carriera di reparto: si sblocca sul grado personale.
     if (action.startsWith("vehicle_brevetto_")) {
       const rankRow=await db.from("progress").select("payload").eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
       if(rankRow.error)return reply(req,{error:"Impossibile verificare il grado personale."},500);
       const baseRank=Math.max(Number(membershipAccess.initial_rank)||0,Number(rankRow.data?.payload?.rank)||0);
       const minimumRank=VEHICLE_UNLOCK_RANK[branch]??2;
       const locked=baseRank<minimumRank;
       if(action==="vehicle_brevetto_status"){
         const [{data:catalog,error:catalogError},{data:chosen,error:chosenError}]=await Promise.all([
           db.from("vehicle_brevetto_catalog").select("id,display_name,vehicle_domain,description,source_url,sort_order").eq("service_branch",branch).eq("active",true).order("sort_order"),
           db.from("department_vehicle_brevetti").select("vehicle_id,vehicle_name,vehicle_type,selected_at").eq("user_id",user.id).eq("service_branch",branch).maybeSingle()
         ]);
         if(catalogError||chosenError)return reply(req,{error:"Impossibile caricare catalogo o scelta brevetto."},500);
         const {data:crossVehicleDuplicates,error:crossVehicleDuplicateError}=await db.rpc("vehicle_bank_has_cross_vehicle_duplicates",{p_service_branch:branch});
         if(crossVehicleDuplicateError||typeof crossVehicleDuplicates!=="boolean")return reply(req,{error:"Impossibile verificare l'unicità dei quesiti tra mezzi."},500);
         const vehicleIds=(catalog??[]).map((item:any)=>item.id);
         const {data:bankRows,error:bankStatusError}=vehicleIds.length?await db.from("vehicle_brevetto_question_bank").select("vehicle_id,category,prompt,options,correct_index,explanation,source_url,source_note").in("vehicle_id",vehicleIds).eq("active",true):{data:[],error:null};
         if(bankStatusError)return reply(req,{error:"Impossibile verificare la completezza dei quiz veicolo."},500);
         const bankCounts=new Map<string,{total:number;physics:number;technical:number;regulations:number;invalid:number;prompts:Set<string>}>();
         for(const row of bankRows??[]){const count=bankCounts.get(row.vehicle_id)??{total:0,physics:0,technical:0,regulations:0,invalid:0,prompts:new Set<string>()};count.total++;if(row.category==="physics")count.physics++;if(row.category==="technical")count.technical++;if(row.category==="regulations")count.regulations++;const prompt=normalizeQuestionPrompt(row.prompt);if(!validVehicleQuestionRow(row)||count.prompts.has(prompt))count.invalid++;count.prompts.add(prompt);bankCounts.set(row.vehicle_id,count);}
         const catalogWithReadiness=(catalog??[]).map((item:any)=>{const count=bankCounts.get(item.id)??{total:0,physics:0,technical:0,regulations:0,invalid:0,prompts:new Set<string>()};return {...item,bank_total:count.total,bank_ready:!crossVehicleDuplicates&&count.total===100&&count.physics===30&&count.technical===40&&count.regulations===30&&count.invalid===0&&count.prompts.size===100,bank_blocked_reason:crossVehicleDuplicates?"Domande duplicate tra mezzi dello stesso Corpo: revisione editoriale richiesta.":null};});
         const {data:cycle,error:cycleError}=await db.from("vehicle_brevetto_cycles").select("completed_attempts,cooldown_until,cycle_number").eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
         if(cycleError)return reply(req,{error:"Impossibile caricare il ciclo del brevetto."},500);
         const storedCooldown=cycle?.cooldown_until??null;
         const cooldownExpired=!!storedCooldown&&Date.parse(storedCooldown)<=Date.now();
         // A cooldown that has elapsed is already available to the client.
         // The start RPC performs the authoritative, locked cycle reset.
         const completed=cooldownExpired?0:Number(cycle?.completed_attempts??0);
         const cooldownUntil=cooldownExpired?null:storedCooldown;
         const cycleNumber=Number(cycle?.cycle_number??1)+(cooldownExpired?1:0);
         return reply(req,{catalog:catalogWithReadiness,brevetto:chosen??null,cooldown_until:cooldownUntil,attempts_completed:completed,attempts_remaining:Math.max(0,6-completed),cycle_number:cycleNumber,locked,required_rank:minimumRank});
       }
       if(locked)return reply(req,{error:"Il percorso tecnico del mezzo si sblocca dal grado/qualifica di "+(VEHICLE_UNLOCK_GRADE[branch]??"requisito previsto")+" o superiore.",locked:true,required_rank:minimumRank},403);
       if(action==="vehicle_brevetto_choose"){
         const vehicleId=String(body.vehicle_id??"");
         const {data:vehicle,error:vehicleError}=await db.from("vehicle_brevetto_catalog").select("id,display_name,vehicle_domain").eq("id",vehicleId).eq("service_branch",branch).eq("active",true).maybeSingle();
         if(vehicleError)return reply(req,{error:"Impossibile verificare il veicolo."},500);
         if(!vehicle)return reply(req,{error:"Veicolo non presente nel catalogo del Corpo."},400);
         const {data:crossVehicleDuplicates,error:crossVehicleDuplicateError}=await db.rpc("vehicle_bank_has_cross_vehicle_duplicates",{p_service_branch:branch});
         if(crossVehicleDuplicateError||typeof crossVehicleDuplicates!=="boolean")return reply(req,{error:"Impossibile verificare l'unicità dei quesiti tra mezzi."},500);
         if(crossVehicleDuplicates)return reply(req,{error:"Scelta non disponibile: la banca contiene quesiti riutilizzati tra più mezzi dello stesso Corpo."},409);
         const {data:vehicleBank,error:vehicleBankError}=await db.from("vehicle_brevetto_question_bank").select("category,prompt,options,correct_index,explanation,source_url,source_note").eq("vehicle_id",vehicleId).eq("active",true);
         if(vehicleBankError)return reply(req,{error:"Impossibile verificare la banca del veicolo."},500);
         const bankCounts=(vehicleBank??[]).reduce((count:any,row:any)=>{count.total++;if(row.category==="physics")count.physics++;if(row.category==="technical")count.technical++;if(row.category==="regulations")count.regulations++;const prompt=normalizeQuestionPrompt(row.prompt);if(!validVehicleQuestionRow(row)||count.prompts.has(prompt))count.invalid++;count.prompts.add(prompt);return count;},{total:0,physics:0,technical:0,regulations:0,invalid:0,prompts:new Set<string>()});
         if(bankCounts.total!==100||bankCounts.physics!==30||bankCounts.technical!==40||bankCounts.regulations!==30||bankCounts.invalid!==0||bankCounts.prompts.size!==100)return reply(req,{error:"Il quiz di questo mezzo è in preparazione: servono 100 quesiti distinti, spiegati e corredati da fonti (30 fisica, 40 tecnica, 30 normativa)."},409);
         const {data:existing,error:existingError}=await db.from("department_vehicle_brevetti").select("vehicle_id").eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
         if(existingError)return reply(req,{error:"Impossibile verificare la scelta già registrata."},500);
         if(existing)return reply(req,{error:"Hai già scelto il brevetto: la scelta è unica e non modificabile."},409);
         const {data:saved,error:saveError}=await db.from("department_vehicle_brevetti").insert({user_id:user.id,service_branch:branch,department_id:null,vehicle_id:vehicle.id,vehicle_name:vehicle.display_name,vehicle_type:vehicle.vehicle_domain}).select("vehicle_id,vehicle_name,vehicle_type,selected_at").single();
         if(saveError)return reply(req,{error:saveError.code==="23505"?"Hai già scelto un brevetto.":"Impossibile registrare il brevetto."},saveError.code==="23505"?409:500);
         return reply(req,{brevetto:saved},201);
       }
       if(action==="vehicle_brevetto_start"){
         const {data:selected,error:selectedError}=await db.from("department_vehicle_brevetti").select("vehicle_id,vehicle_name,vehicle_type").eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
         if(selectedError)return reply(req,{error:"Impossibile verificare il veicolo scelto."},500);
         if(!selected)return reply(req,{error:"Scegli prima il Brevetto veicolo speciale."},403);
         const {data:crossVehicleDuplicates,error:crossVehicleDuplicateError}=await db.rpc("vehicle_bank_has_cross_vehicle_duplicates",{p_service_branch:branch});
         if(crossVehicleDuplicateError||typeof crossVehicleDuplicates!=="boolean")return reply(req,{error:"Impossibile verificare l'unicità dei quesiti tra mezzi."},500);
         if(crossVehicleDuplicates)return reply(req,{error:"Quiz bloccato: alcuni quesiti sono riutilizzati in più mezzi dello stesso Corpo. È necessaria una revisione editoriale."},409);
         // Fail closed: never serve a brevetto quiz from a partial or misclassified bank.
         // The required bank is exactly 100 active, sourced, distinct questions per vehicle:
         // 30 physics, 40 technical questions relevant to the vehicle domain, 30 applicable regulations.
         const {data:bankRows,error:bankError}=await db.from("vehicle_brevetto_question_bank")
           .select("id,category,prompt,source_url,source_note,explanation,options,correct_index")
           .eq("vehicle_id",selected.vehicle_id).eq("active",true);
         if(bankError)return reply(req,{error:"Impossibile verificare la banca dati del brevetto. Riprova più tardi."},503);
         const bank=bankRows??[];
         const bankCounts={physics:0,technical:0,regulations:0};
         const seenPrompts=new Set<string>();
         let invalidRows=0;
         for(const q of bank){
           const category=String(q.category??"");
           if(category==="physics"||category==="technical"||category==="regulations")
             bankCounts[category as keyof typeof bankCounts]++;
           const prompt=normalizeQuestionPrompt(q.prompt);
           if(!prompt||seenPrompts.has(prompt)||!validVehicleQuestionRow(q))invalidRows++;
           seenPrompts.add(prompt);
         }
         const bankValid=bank.length===100&&bankCounts.physics===30&&bankCounts.technical===40&&
           bankCounts.regulations===30&&seenPrompts.size===100&&invalidRows===0;
         if(!bankValid)return reply(req,{
           error:`Brevetto non ancora disponibile. Banca verificata: fisica ${bankCounts.physics}/30, tecniche ${bankCounts.technical}/40, normative ${bankCounts.regulations}/30. Servono 100 domande distinte con fonte e spiegazione.`,
           bank_total:bank.length,category_counts:bankCounts,duplicate_or_invalid_rows:invalidRows
         },503);
         const {data:started,error:startError}=await db.rpc("start_vehicle_brevetto_attempt",{
           p_user_id:user.id,p_service_branch:branch,p_vehicle_id:selected.vehicle_id
         });
         if(startError)return reply(req,{error:"Impossibile avviare il tentativo del brevetto."},500);
         if(started?.error){
           // Cooldown is an expected quiz state, not a transport failure:
           // return HTTP 200 so the client can read cooldown_until and render
           // the live 12-hour countdown instead of losing the response body.
           const status=started.cooldown_until?200:(String(started.error).includes("non ancora sbloccato")?403:409);
           return reply(req,started,status);
         }
         if(!started?.attempt_id||!Array.isArray(started.questions)||started.questions.length!==8)
           return reply(req,{error:"La banca domande non ha restituito 8 quesiti validi."},503);
         return reply(req,started);
       }
       if(action==="vehicle_brevetto_submit"){
         const attemptId=String(body.attempt_id??""),answers=body.answers;
         if(!/^[0-9a-f-]{36}$/i.test(attemptId)||!Array.isArray(answers)||answers.length!==8||answers.some((a:unknown)=>!Number.isInteger(a)||Number(a)<0||Number(a)>3))return reply(req,{error:"Il quiz richiede 8 risposte valide."},400);
         const {data,error:submitError}=await db.rpc("complete_vehicle_brevetto_attempt",{p_user_id:user.id,p_attempt_id:attemptId,p_answers:answers});
         let result=data;
         if(submitError){
           // Recover a committed result after a lost HTTP response; never award twice.
           if(submitError.code==="23505"){
             const {data:prior,error:priorError}=await db.from("department_vehicle_brevetto_attempts")
               .select("answers,score,exp_awarded,completed_at")
               .eq("id",attemptId).eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
             if(!priorError&&prior?.completed_at&&JSON.stringify(prior.answers)===JSON.stringify(answers)){
               const {data:progressRow}=await db.from("progress").select("payload")
                 .eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
               result={score:Number(prior.score)||0,total:8,passed:Number(prior.score)>=6,
                 exp_awarded:Number(prior.exp_awarded)||0,progress:progressRow?.payload??null,
                 already_completed:true};
             } else {
               return reply(req,{error:"Questo tentativo è già stato consegnato con risposte diverse."},409);
             }
           } else {
             const message=String(submitError.message||"");
             const code=message.includes("scaduta")?410:message.includes("non trovato")?404:400;
             return reply(req,{error:message.includes("scaduta")?"Tempo del quiz scaduto.":message.includes("non trovato")?"Sessione brevetto non trovata.":"Impossibile registrare il risultato del brevetto.",detail:message,code:submitError.code??null},code);
           }
         }
         if(!result)return reply(req,{error:"Il database non ha restituito l'esito del brevetto."},502);
         const {data:cycle,error:cycleError}=await db.from("vehicle_brevetto_cycles")
           .select("completed_attempts,cooldown_until,cycle_number")
           .eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
         const completed=Number(cycle?.completed_attempts??0);
         return reply(req,{...result,attempts_completed:completed,
           attempts_remaining:Math.max(0,6-completed),cooldown_until:cycle?.cooldown_until??null,
           cycle_number:Number(cycle?.cycle_number??1),cycle_summary_available:!cycleError});
       }
     }
    if (action === "catalog") {
      const { data, error } = await db.from("department_catalog").select("id,name,description,source_url").eq("service_branch",branch).eq("active", true).order("name");
      if (error) return reply(req,{ error: "Catalogo reparti non disponibile" }, 500);
      return reply(req,{ departments: data ?? [] });
    }
    if (action === "status") return reply(req,{ membership: await getMembership(user.id, branch) });
    if (action === "join") {
      const rankRow = await db.from("progress").select("payload").eq("user_id", user.id).eq("service_branch",branch).maybeSingle();
      if (rankRow.error) return reply(req,{ error: "Impossibile verificare il grado personale" }, 500);
      const personalRank = Math.max(Number(membershipAccess.initial_rank) || 0, Number(rankRow.data?.payload?.rank) || 0);
      const minimumRank = DEPARTMENT_UNLOCK_RANK[branch]??5;
      if (personalRank < minimumRank) return reply(req,{ error: "La Carriera Reparto si sblocca dal grado/qualifica di "+(DEPARTMENT_UNLOCK_GRADE[branch]??"requisito previsto")+" o superiore." }, 403);
      const departmentId = String(body.department_id ?? "");
      const { data: department, error: departmentError } = await db.from("department_catalog").select("id").eq("id", departmentId).eq("service_branch",branch).eq("active", true).maybeSingle();
      if (departmentError) return reply(req,{error:"Impossibile verificare il reparto."},500);
      if (!department) return reply(req,{ error: "Reparto non valido" }, 400);
      const existing = await db.from("department_memberships").select("user_id").eq("user_id", user.id).eq("service_branch",branch).maybeSingle();
      if (existing.error) return reply(req,{ error: "Impossibile verificare l'appartenenza" }, 500);
      if (existing.data) return reply(req,{ error: "Hai già scelto un reparto. La scelta è unica e non può essere modificata da questa sezione." }, 409);
      const { error: insertError } = await db.from("department_memberships").insert({ user_id: user.id, department_id: departmentId, service_branch:branch });
      if (insertError) return reply(req,{ error: insertError.code === "23505" ? "Hai già scelto un reparto." : "Impossibile registrare la scelta del reparto." }, insertError.code === "23505" ? 409 : 500);
      return reply(req,{ membership: await getMembership(user.id, branch) }, 201);
    }
    const membership = await getMembership(user.id, branch);
    if (!membership) return reply(req,{ error: "Non hai ancora scelto un reparto." }, 403);
    const isCommander = membership.is_commander === true;
    const commandExamReady = Number(membership.rank) === 6 && Number(membership.exp) >= 2100 && !isCommander;

    const safeCqb = [
      {prompt:"Durante un’esercitazione simulata, una persona non identificata entra nell’area delimitata. Qual è la prima condotta corretta?",options:["Interrompere l’attività, mantenere distanza e chiedere identificazione tramite il responsabile","Avvicinarsi rapidamente senza comunicare","Dare per scontato che sia una minaccia","Proseguire ignorando la presenza"],correct_index:0,explanation:"La priorità è fermare l’attività, evitare escalation e chiarire la situazione in sicurezza."},
      {prompt:"La comunicazione radio diventa confusa e due operatori riferiscono ordini incompatibili. Cosa deve fare il gruppo?",options:["Agire ognuno secondo la propria interpretazione","Fermare la simulazione e ristabilire un’unica comunicazione tramite il referente","Aumentare il volume e parlare contemporaneamente","Ignorare le comunicazioni"],correct_index:1,explanation:"Una catena comunicativa chiara riduce errori; in caso di ambiguità l’esercitazione va sospesa."},
      {prompt:"Un partecipante segnala di non sentirsi bene durante il test. Qual è la priorità?",options:["Terminare comunque la prova","Chiedergli di resistere fino alla fine","Sospendere l’attività e attivare l’assistenza prevista","Lasciarlo in disparte senza verifiche"],correct_index:2,explanation:"La tutela delle persone viene prima del completamento dell’esercitazione."},
      {prompt:"Un elemento dello scenario non è chiaramente identificabile e potrebbe essere un civile estraneo. Come si procede?",options:["Trattarlo automaticamente come ostile","Non considerare l’incertezza","Aumentare la pressione per ottenere una reazione","Mantenere cautela, evitare azioni irreversibili e chiedere verifica al responsabile"],correct_index:3,explanation:"Identificazione positiva, proporzionalità e tutela dei terzi sono criteri essenziali."},
      {prompt:"Dopo un’esercitazione CQB simulata, quale attività consente una valutazione utile?",options:["Debriefing documentato su comunicazione, sicurezza, decisioni e rispetto delle regole","Valutare soltanto la velocità","Premiare chi ha ignorato le procedure","Non raccogliere osservazioni"],correct_index:0,explanation:"Il debriefing valuta processo, sicurezza e decisioni, non l’aggressività o la velocità."},
      {prompt:"Un partecipante propone di continuare nonostante una condizione di sicurezza non rispettata. Cosa deve fare il responsabile?",options:["Lasciare decidere al gruppo","Sospendere la prova finché la condizione non è ripristinata","Proseguire per non perdere tempo","Ridurre la registrazione degli eventi"],correct_index:1,explanation:"Le condizioni di sicurezza sono vincolanti e prevalgono sul completamento del test."}
    ];
    const commandExam = [
      {prompt:"Qual è la responsabilità principale di chi coordina un reparto in questa simulazione?",options:["Garantire sicurezza, legalità, comunicazione e valutazione imparziale","Massimizzare il punteggio a ogni costo","Decidere senza ascoltare il gruppo","Evitare la documentazione"],correct_index:0},
      {prompt:"Due subordinati segnalano versioni diverse di un evento. Come si procede?",options:["Scegliere il racconto del più anziano","Verificare i fatti, raccogliere entrambe le versioni e documentare","Ignorare la segnalazione","Punire entrambi preventivamente"],correct_index:1},
      {prompt:"Durante una simulazione emerge un rischio non previsto per un partecipante.",options:["Continuare con cautela senza avvisare","Delegare senza interrompere","Sospendere l’attività e applicare le misure di sicurezza","Nascondere l’accaduto"],correct_index:2},
      {prompt:"Come si assegna un’esercitazione ai membri del reparto?",options:["Senza obiettivo né criteri","Solo in base alle simpatie","Senza registrare gli esiti","Con obiettivo chiaro, condizioni sicure e criteri uguali per tutti"],correct_index:3},
      {prompt:"Quale criterio deve guidare la gestione di informazioni personali nei risultati?",options:["Accesso limitato a chi ne ha necessità e uso pertinente","Pubblicazione indiscriminata","Condivisione esterna libera","Conservazione senza limiti"],correct_index:0},
      {prompt:"Quale condotta dimostra imparzialità nella valutazione?",options:["Modificare la soglia dopo aver visto i risultati","Applicare gli stessi criteri e registrare l’esito in modo verificabile","Favorire il proprio gruppo","Ignorare gli errori dei preferiti"],correct_index:1}
    ];
    if (action === "command_exam_start") {
      if (!commandExamReady) return reply(req,{ error: "Il Test di comando si sblocca al grado Vice comandante di reparto e al 100% degli EXP (2100)." }, 403);
      const {data:open,error:openError}=await db.from("department_command_exam_attempts").select("id,started_at,passed").eq("department_id",membership.department_id).eq("service_branch",branch).eq("user_id",user.id).is("completed_at",null).order("started_at",{ascending:false}).limit(1).maybeSingle();
      if(openError)return reply(req,{error:"Impossibile verificare una prova di comando già aperta."},500);
      let attempt=open;
      if(attempt&&new Date(attempt.started_at).getTime()<Date.now()-30*60*1000){
        const {error:closeError}=await db.from("department_command_exam_attempts").update({completed_at:new Date().toISOString()}).eq("id",attempt.id).eq("user_id",user.id).eq("service_branch",branch).is("completed_at",null);
        if(closeError)return reply(req,{error:"Impossibile chiudere la prova scaduta."},500);
        attempt=null;
      }
      if(!attempt){
        const {data:created,error:createError}=await db.from("department_command_exam_attempts").insert({department_id:membership.department_id,user_id:user.id,service_branch:branch}).select("id,started_at,passed").single();
        if(createError){
          const {data:concurrent,error:concurrentError}=await db.from("department_command_exam_attempts").select("id,started_at,passed").eq("department_id",membership.department_id).eq("service_branch",branch).eq("user_id",user.id).is("completed_at",null).order("started_at",{ascending:false}).limit(1).maybeSingle();
          if(concurrentError||!concurrent)return reply(req,{error:"Impossibile avviare la prova di comando."},500);
          attempt=concurrent;
        }else if(created)attempt=created;else return reply(req,{error:"Impossibile creare la prova di comando."},500);
      }
      if(!attempt)return reply(req,{error:"Prova di comando non disponibile."},500);
      return reply(req,{attempt_id:attempt.id,questions:commandExam.map(({prompt,options})=>({prompt,options})),expires_at:new Date(new Date(attempt.started_at).getTime()+30*60*1000).toISOString(),resumed:!!open&&attempt.id===open.id});
    }
    if (action === "command_exam_submit") {
      const id=String(body.attempt_id??""); const answers=body.answers;
      if(!/^[0-9a-f-]{36}$/i.test(id)||!Array.isArray(answers)||answers.length!==6||answers.some((a:unknown)=>!Number.isInteger(a)||Number(a)<0||Number(a)>3)) return reply(req,{error:"Risposte non valide."},400);
      const {data:attempt,error}=await db.from("department_command_exam_attempts").select("*").eq("id",id).eq("user_id",user.id).eq("department_id",membership.department_id).eq("service_branch",branch).maybeSingle();
      if(error)return reply(req,{error:"Impossibile verificare la prova di comando."},500);
      if(!attempt||attempt.completed_at||new Date(attempt.started_at).getTime()<Date.now()-30*60*1000) return reply(req,{error:"Prova non valida o scaduta."},409);
      if (!commandExamReady) return reply(req,{ error: "Requisiti del Test di comando non più soddisfatti." }, 403);
      const score=answers.reduce((n:number,a:number,i:number)=>n+(a===commandExam[i].correct_index?1:0),0),passed=score>=4;
      const {error:saveError}=await db.from("department_command_exam_attempts").update({answers,score,passed,completed_at:passed?null:new Date().toISOString()}).eq("id",id).eq("service_branch",branch).is("completed_at",null);
      if(saveError)return reply(req,{error:"Impossibile registrare la prova."},500);
      if(!passed)return reply(req,{score,total:6,passed:false,message:"Prova non superata. Puoi riprovare dopo aver ripassato i criteri di comando."});
      const {data:promotion,error:promotionError}=await db.rpc("promote_department_commander",{p_user_id:user.id,p_department_id:membership.department_id,p_exam_attempt_id:id});
      if(promotionError)return reply(req,{error:"Prova superata, ma la nomina non è stata registrata. Contatta l’amministratore."},409);
      return reply(req,{score,total:6,passed:true,promotion,membership:await getMembership(user.id, branch)});
    }
    if (action === "command_board") {
      const {data:command,error:commandError}=await db.from("department_commanders").select("commander_user_id,vice_user_id,appointed_at").eq("department_id",membership.department_id).eq("service_branch",branch).maybeSingle();
      if(commandError)return reply(req,{error:"Impossibile leggere la catena di comando."},500);
      if(command?.commander_user_id!==user.id) {
        const {data:assigned,error:assignedError}=await db.from("department_exercise_assignments").select("id,exercise_id,assigned_at").eq("user_id",user.id).eq("service_branch",branch).order("assigned_at",{ascending:false});
        if(assignedError)return reply(req,{error:"Impossibile leggere i test assegnati."},500);
        const ids2=(assigned??[]).map((a:any)=>a.exercise_id);
        const {data:exercises,error:exercisesError}=ids2.length?await db.from("department_exercises").select("id,title,created_at").in("id",ids2).eq("service_branch",branch):{data:[],error:null};
        if(exercisesError)return reply(req,{error:"Impossibile leggere i test di reparto."},500);
        const exMap=new Map((exercises??[]).map((x:any)=>[x.id,x]));
        const {data:attempts,error:attemptsError}=assigned?.length?await db.from("department_exercise_attempts").select("assignment_id,score,correct_answers,exp_awarded,completed_at").in("assignment_id",assigned.map((a:any)=>a.id)).eq("service_branch",branch):{data:[],error:null};
        if(attemptsError)return reply(req,{error:"Impossibile leggere gli esiti dei test."},500);
        const atMap=new Map((attempts??[]).map((a:any)=>[a.assignment_id,a]));
        return reply(req,{is_commander:false,assigned:(assigned??[]).map((a:any)=>({id:a.id,...(exMap.get(a.exercise_id)||{}),result:atMap.get(a.id)||null}))});
      }
      const {data:members,error:membersError}=await db.from("department_memberships").select("user_id,rank,exp").eq("department_id",membership.department_id).eq("service_branch",branch).order("rank",{ascending:false});
      if(membersError)return reply(req,{error:"Impossibile leggere il personale del reparto."},500);
      const ids=(members??[]).map((m:any)=>m.user_id);
      const {data:profiles,error:profilesError}=ids.length?await db.from("profiles").select("id,display_name,username").in("id",ids):{data:[],error:null};
      if(profilesError)return reply(req,{error:"Impossibile leggere i nominativi del reparto."},500);
      const names=new Map((profiles??[]).map((p:any)=>[p.id,p]));
      const roster=(members??[]).map((m:any)=>({user_id:m.user_id,rank:m.rank,exp:m.exp,name:names.get(m.user_id)?.display_name||names.get(m.user_id)?.username||"Utente"}));
      const {data:exercises,error:exercisesError}=await db.from("department_exercises").select("id,title,created_at").eq("department_id",membership.department_id).eq("service_branch",branch).eq("active",true).order("created_at",{ascending:false});
       if(exercisesError)return reply(req,{error:"Impossibile leggere le esercitazioni."},500);
       const exIds=(exercises??[]).map((x:any)=>x.id);
       const {data:assignments,error:assignmentsError}=exIds.length?await db.from("department_exercise_assignments").select("id,exercise_id,user_id,assigned_at").in("exercise_id",exIds).eq("service_branch",branch):{data:[],error:null};
       if(assignmentsError)return reply(req,{error:"Impossibile leggere le assegnazioni."},500);
       const {data:attempts,error:attemptsError}=assignments?.length?await db.from("department_exercise_attempts").select("assignment_id,score,correct_answers,exp_awarded,completed_at").in("assignment_id",assignments.map((a:any)=>a.id)).eq("service_branch",branch):{data:[],error:null};
       if(attemptsError)return reply(req,{error:"Impossibile leggere gli esiti delle esercitazioni."},500);
       const attemptMap=new Map((attempts??[]).map((a:any)=>[a.assignment_id,a]));
       const exerciseMap=new Map((exercises??[]).map((e:any)=>[e.id,e]));
      const results=(assignments??[]).map((a:any)=>({assignment_id:a.id,user_id:a.user_id,name:names.get(a.user_id)?.display_name||names.get(a.user_id)?.username||"Utente",title:exerciseMap.get(a.exercise_id)?.title||"Test di reparto",score:attemptMap.get(a.id)?.score??null,correct_answers:attemptMap.get(a.id)?.correct_answers??null,exp_awarded:attemptMap.get(a.id)?.exp_awarded??null,completed_at:attemptMap.get(a.id)?.completed_at??null}));
      return reply(req,{is_commander:true,commander:command,roster,results});
    }
    if (action === "assign_test" || action === "assign_cqb") {
      if(!isCommander || Number(membership.rank)!==7) return reply(req,{error:"Solo il comandante in carica può assegnare test."},403);
      const title=String(body.title||"Test di reparto · valutazione e sicurezza").trim().slice(0,100);
      if(title.length<3) return reply(req,{error:"Il titolo del test deve contenere almeno 3 caratteri."},400);
      const {data:assignment,error}=await db.rpc("assign_department_exercise",{
        p_user_id:user.id,p_department_id:membership.department_id,p_title:title,
        p_questions:safeCqb
      });
      if(error) return reply(req,{error:error.message||"Impossibile assegnare il test."},400);
      return reply(req,assignment,201);
    }
    if (action === "exercise_start") {
      if(isCommander) return reply(req,{error:"Il comandante non può svolgere test di reparto assegnati."},403);
      const assignmentId=String(body.assignment_id??"");
      const {data:assignment,error}=await db.from("department_exercise_assignments").select("id,exercise_id").eq("id",assignmentId).eq("user_id",user.id).eq("service_branch",branch).maybeSingle();
      if(error||!assignment)return reply(req,{error:"Esercitazione non assegnata a questo account."},404);
      const {data:exercise,error:exerciseError}=await db.from("department_exercises").select("id,department_id,title,active,assigned_by").eq("id",assignment.exercise_id).eq("department_id",membership.department_id).eq("service_branch",branch).eq("active",true).maybeSingle();
      if(exerciseError||!exercise) return reply(req,{error:"Test non appartenente al tuo reparto o non disponibile."},403);
      const {data:questions,error:questionError}=await db.from("department_exercise_questions").select("id,prompt,options").eq("exercise_id",assignment.exercise_id).eq("service_branch",branch).order("id");
       if(questionError||!questions||questions.length!==6) return reply(req,{error:"Domande del test non disponibili."},500);
       const {data:existing,error:existingError}=await db.from("department_exercise_attempts").select("id,answers,started_at,completed_at").eq("assignment_id",assignment.id).eq("service_branch",branch).maybeSingle();
       if(existingError)return reply(req,{error:"Impossibile verificare il tentativo già aperto."},500);
       if(existing?.completed_at)return reply(req,{error:"Esercitazione già completata."},409);
       let attempt=existing;
       if(!attempt){
         const {data:created,error:createError}=await db.from("department_exercise_attempts").insert({assignment_id:assignment.id,user_id:user.id,service_branch:branch}).select("id,answers,started_at,completed_at").single();
         if(createError){
           const {data:concurrent,error:concurrentError}=await db.from("department_exercise_attempts").select("id,answers,started_at,completed_at").eq("assignment_id",assignment.id).eq("service_branch",branch).maybeSingle();
           if(concurrentError||!concurrent||concurrent.completed_at)return reply(req,{error:"Impossibile avviare l’esercitazione."},500);
           attempt=concurrent;
         }else attempt=created;
       }
       if(!attempt)return reply(req,{error:"Impossibile avviare l’esercitazione."},500);
      const {data:assigner}=exercise.assigned_by?await db.from("profiles").select("display_name,username").eq("id",exercise.assigned_by).maybeSingle():{data:null};
      return reply(req,{attempt_id:attempt.id,title:exercise.title,assigned_by:{name:assigner?.display_name||assigner?.username||"Responsabile di reparto",role:"Responsabile di reparto"},questions,answers:attempt.answers??[],expires_at:new Date(new Date(attempt.started_at).getTime()+45*60*1000).toISOString()});
    }
    if (action === "exercise_submit") {
      if(isCommander) return reply(req,{error:"Il comandante non può svolgere test assegnati."},403);
      const id=String(body.attempt_id??""),answers=body.answers;
      if(!/^[0-9a-f-]{36}$/i.test(id)||!Array.isArray(answers)||answers.length!==6||answers.some((a:unknown)=>!Number.isInteger(a)||Number(a)<0||Number(a)>3))return reply(req,{error:"Risposte non valide."},400);
      const {data,error}=await db.rpc("complete_department_exercise",{p_user_id:user.id,p_attempt_id:id,p_answers:answers});
      if(error){
        const msg=String(error.message||"");
        const status=/già completato/.test(msg)?409:/non appartieni|comandante/.test(msg)?403:400;
        return reply(req,{error:msg||"Impossibile registrare il risultato del test."},status);
      }
      return reply(req,data);
    }
    if (action === "start") {
      if(isCommander) return reply(req,{error:"Il comandante non può più svolgere quiz personali di reparto."},403);
      if(Number(membership.rank)>=6 && Number(membership.exp)>=2100) return reply(req,{error:"Hai raggiunto il 100% EXP: è disponibile il Test di comando."},403);
      const { data: open, error: openError } = await db.from("department_quiz_attempts").select("id,question_ids,answers,started_at").eq("user_id", user.id).eq("department_id", membership.department_id).eq("service_branch",branch).is("completed_at", null).order("started_at", { ascending: false }).limit(1).maybeSingle();
      if (openError) return reply(req,{ error: "Impossibile verificare la sessione reparto" }, 500);
      if (open && new Date(open.started_at).getTime() >= Date.now() - SESSION_MS) {
        const { data: rows, error } = await db.from("department_questions").select("id,prompt,options,explanation,rank_band,source_url,source_note").in("id", open.question_ids).eq("service_branch",branch);
        if (error || !rows) return reply(req,{ error: "Impossibile riprendere il quiz reparto" }, 500);
        const byId = new Map(rows.map(q => [q.id, q]));
        const questions = open.question_ids.map((id: string) => byId.get(id)).filter(Boolean);
        if (questions.length !== 4 || !questions.every(validQuestionRow)) return reply(req,{ error: "Sessione reparto non più disponibile: una o più domande non hanno una fonte verificabile." }, 409);
        return reply(req,{ attempt_id: open.id, questions, answers: open.answers ?? [], expires_at: new Date(new Date(open.started_at).getTime() + SESSION_MS).toISOString(), resumed: true, membership });
      }
      if (open) await db.from("department_quiz_attempts").update({ completed_at: new Date().toISOString() }).eq("id", open.id).eq("service_branch",branch).is("completed_at", null);
      const {data:crossDepartmentDuplicates,error:crossDepartmentDuplicateError}=await db.rpc("department_bank_has_cross_department_duplicates",{p_service_branch:branch});
      if(crossDepartmentDuplicateError||typeof crossDepartmentDuplicates!=="boolean")return reply(req,{error:"Impossibile verificare l'unicità dei quesiti tra reparti."},500);
      if(crossDepartmentDuplicates)return reply(req,{error:"Banca reparto bloccata: lo stesso quesito è riutilizzato in più reparti dello stesso Corpo. È necessaria una revisione editoriale."},409);
      const band = membership.rank < 2 ? 0 : membership.rank < 5 ? 1 : 2;
      const { data: bankRows, error: bankCountError } = await db.from("department_questions").select("id,prompt,options,correct_index,explanation,rank_band,source_url,source_note").eq("department_id", membership.department_id).eq("service_branch",branch).eq("active",true);
      const validBankRows=(bankRows??[]).filter(validQuestionRow);
      const normalizedPrompts=validBankRows.map((q:any)=>normalizeQuestionPrompt(q.prompt));
      const uniquePromptCount=new Set(normalizedPrompts).size;
      const rankBandCounts=[0,1,2].map(value=>validBankRows.filter((q:any)=>Number(q.rank_band)===value).length);
      if (bankCountError || (bankRows??[]).length!==100 || validBankRows.length!==100 || uniquePromptCount!==100 || rankBandCounts.some(value=>value<4)) return reply(req,{ error: "Banca reparto non completa o non verificata: servono 100 quesiti distinti, validi, spiegati e distribuiti su tutti i livelli." }, 409);
      const { data: pool, error: poolError } = await db.from("department_questions").select("id,prompt,options,explanation,rank_band,source_url,source_note").eq("department_id", membership.department_id).eq("service_branch",branch).eq("rank_band", band).eq("active", true);
      if (poolError || !pool || pool.length < 4) return reply(req,{ error: "Banca domande insufficiente per questo livello. Contatta l'amministratore." }, 500);
      // Evita di riproporre allo stesso utente le domande completate nelle ultime 24 ore.
      const rotationWindow = 24 * 60 * 60 * 1000;
      const rotationSince = new Date(Date.now() - rotationWindow).toISOString();
      const { data: recent, error: recentError } = await db.from("department_quiz_attempts")
        .select("question_ids,completed_at").eq("user_id", user.id)
        .eq("department_id", membership.department_id).eq("service_branch",branch).not("completed_at", "is", null)
        .gte("completed_at", rotationSince).order("completed_at", { ascending: true });
      if (recentError) return reply(req,{ error: "Impossibile verificare la rotazione delle domande." }, 500);
      const used = new Set<string>();
      for (const attempt of recent ?? []) for (const id of attempt.question_ids ?? []) used.add(id);
      const availablePool = pool.filter(q => !used.has(q.id));
      if (availablePool.length < 4) {
        const releaseTimes = [...new Set((recent ?? []).map(a => new Date(a.completed_at).getTime() + rotationWindow))].sort((a,b) => a-b);
        let cooldownUntil: number | null = null;
        for (const release of releaseTimes) {
          const stillUsed = new Set<string>();
          for (const attempt of recent ?? []) {
            if (new Date(attempt.completed_at).getTime() > release - rotationWindow) {
              for (const id of attempt.question_ids ?? []) stillUsed.add(id);
            }
          }
          if (pool.filter(q => !stillUsed.has(q.id)).length >= 4) { cooldownUntil = release; break; }
        }
        return reply(req,{ error: "Le domande già svolte sono in ripristino.", available: availablePool.length, cooldown_until: cooldownUntil ? new Date(cooldownUntil).toISOString() : null });
      }
      const shuffled = [...availablePool]; for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; } const selected = shuffled.slice(0, 4);
      const { data: attempt, error: insertError } = await db.from("department_quiz_attempts").insert({ user_id: user.id, department_id: membership.department_id, question_ids: selected.map(q => q.id), service_branch:branch }).select("id,started_at").single();
      if (insertError) {
        if (insertError.code === "23505") {
          const { data: concurrent } = await db.from("department_quiz_attempts").select("id,question_ids,answers,started_at").eq("user_id",user.id).eq("department_id",membership.department_id).eq("service_branch",branch).is("completed_at",null).maybeSingle();
          if (concurrent) {
            const { data: concurrentRows, error: concurrentError } = await db.from("department_questions").select("id,prompt,options,explanation,rank_band,source_url,source_note").in("id",concurrent.question_ids).eq("service_branch",branch);
            if (!concurrentError && concurrentRows) {
              const concurrentById = new Map(concurrentRows.map(q => [q.id,q]));
              const concurrentQuestions = concurrent.question_ids.map((id: string) => concurrentById.get(id)).filter(Boolean);
              if (concurrentQuestions.length === 4 && concurrentQuestions.every(validQuestionRow)) return reply(req,{ attempt_id: concurrent.id, questions: concurrentQuestions, answers: concurrent.answers ?? [], expires_at: new Date(new Date(concurrent.started_at).getTime() + SESSION_MS).toISOString(), resumed: true, membership });
            }
          }
        }
        return reply(req,{ error: "Impossibile avviare il quiz reparto" }, 500);
      }
      return reply(req,{ attempt_id: attempt.id, questions: selected, answers: [], expires_at: new Date(new Date(attempt.started_at).getTime() + SESSION_MS).toISOString(), resumed: false, membership });
    }
    if (action === "save") {
      if(isCommander) return reply(req,{error:"Il comandante non può più svolgere quiz personali di reparto."},403);
      if(Number(membership.rank)>=6 && Number(membership.exp)>=2100) return reply(req,{error:"Hai raggiunto il 100% EXP: è disponibile il Test di comando."},403);
      const attemptId = String(body.attempt_id ?? "");
      const answers = body.answers;
      if (!/^[0-9a-f-]{36}$/i.test(attemptId) || !Array.isArray(answers) || answers.length < 1 || answers.length > 4 || answers.some((a: unknown) => !Number.isInteger(a) || Number(a) < 0 || Number(a) > 3)) return reply(req,{ error: "Checkpoint non valido" }, 400);
      const { data: attempt, error } = await db.from("department_quiz_attempts").select("id,started_at,completed_at").eq("id", attemptId).eq("user_id", user.id).eq("department_id", membership.department_id).eq("service_branch",branch).maybeSingle();
      if (error || !attempt) return reply(req,{ error: "Sessione reparto non trovata" }, 404);
      if (attempt.completed_at) return reply(req,{ error: "Quiz reparto già consegnato" }, 409);
      if (new Date(attempt.started_at).getTime() < Date.now() - SESSION_MS) return reply(req,{ error: "Sessione reparto scaduta" }, 410);
      const { error: saveError } = await db.from("department_quiz_attempts").update({ answers }).eq("id", attemptId).eq("user_id", user.id).eq("service_branch",branch).is("completed_at", null);
      if (saveError) return reply(req,{ error: "Checkpoint non salvato" }, 500);
      return reply(req,{ saved: true, count: answers.length });
    }
    if (action === "submit") {
      if(isCommander) return reply(req,{error:"Il comandante non può più svolgere quiz personali di reparto."},403);
      if(Number(membership.rank)>=6 && Number(membership.exp)>=2100) return reply(req,{error:"Hai raggiunto il 100% EXP: è disponibile il Test di comando."},403);
      const attemptId = String(body.attempt_id ?? "");
      const answers = body.answers;
      if (!/^[0-9a-f-]{36}$/i.test(attemptId) || !Array.isArray(answers) || answers.length !== 4 || answers.some((a: unknown) => !Number.isInteger(a) || Number(a) < 0 || Number(a) > 3)) return reply(req,{ error: "Risposte non valide" }, 400);
      const { data, error } = await db.rpc("complete_department_quiz", { p_user_id: user.id, p_attempt_id: attemptId, p_answers: answers });
      if (error) {
        const code = error.code === "23505" ? 409 : error.code === "42501" ? 403 : 400;
        return reply(req,{ error: error.message === "Quiz reparto già consegnato" ? "Questo quiz reparto è già stato consegnato." : error.message === "Sessione reparto scaduta" ? "Il tempo della sessione è scaduto." : "Impossibile registrare il risultato del reparto." }, code);
      }
      return reply(req,{ ...data, membership: await getMembership(user.id, branch) });
    }
    return reply(req,{ error: "Azione non riconosciuta" }, 400);
  } catch (error) {
    console.error("department-engine", error);
    return reply(req,{ error: "Errore durante la gestione della carriera reparto" }, 500);
  }
});