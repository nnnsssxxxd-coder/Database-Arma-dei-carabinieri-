# Stato lavori — sito Database Forze dell’Ordine

**Audit:** 29 novembre 2026, 11:10 CET  
**Ramo:** `feat/expansione-sei-corpi`  
**PR:** [#4 — Espansione sito a sei ambienti istituzionali](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/pull/4)  
**Head verificato:** `df2625190794cc91a370d9294963499ff2466885`

## Stato del rilascio

La PR è ancora **DRAFT** e non è stata unita. La versione a sei ambienti non è pubblicata su GitHub Pages. Le migrazioni del ramo non sono state applicate a produzione e le Edge Functions non sono state distribuite. Nessun account, password o progresso personale è stato modificato.

## Modifiche implementate

- Validazione condivisa delle fonti in `supabase/functions/_shared/verified-source.ts`: HTTPS, allowlist di domini istituzionali/normativi e, soltanto per i quiz veicolo, riferimenti accademici e tecnici; rifiuto di credenziali nell'URL, porte non standard e domini lookalike.
- La validazione è applicata alle banche generali, di reparto e veicolo. Le note-fonte segnaposto generiche vengono rifiutate. Il dominio ammesso e la nota specifica non provano da soli che la pagina sostenga la domanda: resta obbligatoria la revisione editoriale individuale.
- Corretto il login username da `ilike` a `eq`: il carattere `_` non viene più interpretato come wildcard.
- Cataloghi: eliminata la voce generica Carabinieri “Reparti per esigenze specifiche”, sostituita dal **Comando Carabinieri per la Tutela Agroalimentare**, dipendente dal CUFAA e documentato dalla [pagina ufficiale Carabinieri](https://www.carabinieri.it/chi-siamo/oggi/organizzazione/tutela-forestale-ambientale-e-agroalimentare).
- Polizia: le UOPI non sono più presentate come reparto autonomo. La voce è stata ricondotta ai **Reparti Prevenzione Crimine**, nei quali le UOPI risultano incardinate secondo la [fonte ufficiale della Questura di Savona](https://questure.poliziadistato.it/it/Savona/articolo/1036634402b0bff34707464781). La seconda voce è ora l'**Ufficio Prevenzione Generale e Soccorso Pubblico (UPGSP)**, attestato nella [pagina ufficiale della Questura di Napoli](https://questure.poliziadistato.it/it/servizio/orari/5730dc9d14fed007295896).
- Allineate le denominazioni Esercito, Marina e Aeronautica tra `corps-config.js` e la migrazione SQL. Il 1° Reggimento Granatieri di Sardegna e il 5° Reggimento Artiglieria Terrestre “Superga” sono presenti nel catalogo ufficiale dell'Esercito; la 4ª Brigata AM usa la denominazione completa “Telecomunicazioni e Sistemi per la Difesa Aerea e l’Assistenza al Volo”.
- Aggiunti controlli CI che confrontano ogni voce inserita dalla migrazione con il catalogo del relativo Corpo e verificano i conteggi 7 Carabinieri + 11 Polizia + 11 Esercito + 11 Marina + 11 Aeronautica.
- Il catalogo in UI è ora dichiarato esplicitamente **didattico**: elenca reparti, comandi e uffici, non sostituisce l'organigramma ufficiale completo e non attribuisce dipendenze o presenze territoriali non verificate.
- Le missioni non ricevono più una quarta opzione artificiale. Aggiunto `mission-bank-additions.ts`: sostituisce lo scenario legacy `academy_orientation` in ciascuno dei sei ambienti con tre quesiti distinti e corredati da riferimenti puntuali al D.P.R. 445/2000, artt. 1, 71 e 76. I quesiti riguardano la documentazione amministrativa generale e non attribuiscono poteri operativi o abilitazioni.
- Aggiunto `mission-bank-additions.test.ts`; il workflow quality gate esegue anche questo test Deno. Il test verifica i sei ambienti, tre quesiti per Corpo, fonti, quattro opzioni, indici validi e unicità globale dei prompt.
- Corretto un problema di isolamento scoperto nell'audit DB: la vecchia chiave unica `game_mission_completions(user_id, mission_id)` impediva a un utente autorizzato in due Corpi di completare lo stesso ID missione in entrambi. La migrazione `20261127170000_scope_mission_completion_to_service_branch.sql` imposta `UNIQUE(user_id, service_branch, mission_id)`.

## Workflow

- [App quality gate — run 616](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/actions/runs/46250609391): **SUCCESS** sul codice funzionale corrente. Type-check Edge Functions, test Deno, controlli fonti, login, isolamento, banche, nomi catalogo e UI.
- [Validate six-corps website — run 268](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/actions/runs/46250697077): **SUCCESS** sul head `df262519`, inclusi type-check Edge Functions e parsing JavaScript inline.
- Il run 615 aveva evidenziato un disallineamento tra nome seed Esercito e configurazione; il nome è stato corretto e il run 616 è passato.

I workflow sono controlli automatici e unit test; non equivalgono a test end-to-end con database di staging e sessioni autenticate reali.

## Audit di produzione Supabase — sola lettura

### Cataloghi e contenuti

| Dato attivo | Carabinieri | Guardia di Finanza | Polizia | Esercito | Marina | Aeronautica |
|---|---:|---:|---:|---:|---:|---:|
| Reparti | 4 | 11 | 0 | 0 | 0 | 0 |
| Mezzi didattici | 4 | 4 | 0 | 0 | 0 | 0 |
| Quiz generali | 100 | 100 | 0 | 0 | 0 | 0 |
| Domande reparto | 400 | 1.100 | 0 | 0 | 0 | 0 |
| Domande veicolo | 400 | 400 | 0 | 0 | 0 | 0 |

Le migrazioni della PR portano ogni Corpo a 11 reparti/articolazioni e 4 mezzi, ma non sono state applicate a produzione.

### Qualità delle banche già presenti

- **Quiz generali:** Carabinieri ha 30 prompt-template e 60 spiegazioni generiche; solo 41 spiegazioni risultano distinte. La banca non supera il controllo qualità. Finanza ha 100 prompt e spiegazioni distinti, ma mancano le fonti puntuali. Polizia, Esercito, Marina e Aeronautica non hanno ancora 100 domande ciascuno: **400 mancanti**.
- **Quiz di reparto:** produzione contiene 4 banche Carabinieri e 11 Finanza, da 100 prompt distinti ciascuna. Le spiegazioni Carabinieri sono molto ripetitive (13–14 testi distinti per banca); le spiegazioni Finanza sono distinte ma non corredate da fonti puntuali. Mancano 51 banche da 100: **5.100 domande mancanti**.
- **Quiz veicolo:** le 8 banche esistenti hanno 100 domande ciascuna e rapporto 30 fisica / 40 tecnica / 30 normativa. In Carabinieri 32 righe fisiche usano ancora Physics Classroom; la migrazione `20261127150000_refine_carabinieri_vehicle_physics_sources.sql` le associa a riferimenti NASA/UCF, ma non è applicata. Altre 8 righe Carabinieri hanno note-fonte troppo brevi. Tra mezzi diversi si ripetono 97/112 prompt unici Carabinieri e 95/119 Finanza: serve revisione per l'unicità globale tra mezzi. Mancano 16 banche da 100: **1.600 domande mancanti**.
- **Missioni:** il codice legacy conteneva 24 scenari (72 domande). Ora un scenario per ciascun Corpo è sostituito da tre quesiti validati e sourced. Restano 18 scenari legacy (54 quesiti) bloccati perché hanno tre opzioni o fonti mancanti. Il nuovo scenario usa l'ID `academy_orientation`, già previsto dalla RPC di ricompensa; la RPC a sei Corpi è comunque ancora soltanto nella migrazione della PR.

**Totale domande quiz mancanti:** 400 generali + 5.100 reparto + 1.600 veicolo = **7.100**, oltre alla revisione delle banche esistenti e ai 54 quesiti missione legacy.

## Sicurezza e operatività Supabase

- Migrazione più recente presente nella cronologia di produzione: `20261126072912`. Le migrazioni della PR dal 27 novembre in poi non risultano applicate.
- Nessun branch Supabase di sviluppo/staging esistente. La creazione era stata quotata **0,01344 USD/ora**; non è stata autorizzata e non è stato creato alcun branch né avviato alcun addebito.
- RLS attiva su **30/30 tabelle pubbliche**. `FORCE ROW LEVEL SECURITY` non è attivo. Le policy esaminate negano l'accesso diretto anon/authenticated alle tabelle operative e ai cataloghi; i pochi accessi SELECT sono limitati a dati propri o personale autorizzato. Gli helper `private.has_branch_access`, `can_manage_branch`, `can_read_branch_staff` e `can_read_profile` filtrano la stessa `service_branch` dell'operatore e richiedono membership attiva.
- Le RPC di completamento esaminate sono `SECURITY DEFINER`, non eseguibili da `anon` o `authenticated`, ed eseguibili da `service_role`. La migrazione missioni risolve la chiave unica cross-Corpo; la funzione missioni in produzione accetta ancora soltanto Carabinieri e Finanza, mentre la migrazione della PR estende i sei Corpi.
- **Autenticazione non ancora completamente separata per credenziali:** il controllo aggregato ha rilevato un profilo attivo con membership in due Corpi. `username-login` risolve lo username globalmente e poi verifica la membership del Corpo richiesto; per quel profilo la stessa password consente l'accesso a entrambi. Le tabelle e le policy restano branch-scoped, ma l'isolamento delle credenziali non è assoluto. Non ho modificato account o progressi. Serve una decisione dell'amministratore: mantenere un'eccezione esplicita per l'istruttore multi-Corpo oppure autorizzare la separazione in due account Auth distinti con username e password diversi. Senza questa decisione non si può dichiarare soddisfatto il requisito di credenziali separate.
- Campione log ultime 24 ore (29 novembre 2026): 72 eventi pgbouncer, 21 PostgreSQL, 10 Edge, 7 Auth e 5 audit Auth; nessuno stato HTTP 4xx/5xx rilevato nel campione. Security Advisor performance segnala 16 indici non ancora usati (livello INFO); non rimossi perché cataloghi e funzioni nuove non sono ancora in produzione e non esiste evidenza sufficiente per considerarli superflui. Health Advisor senza rilievi. Non sostituisce i test E2E.
- Security Advisor: protezione password compromesse disattivata. La lettura dell'organizzazione Supabase ha confermato il piano **Free**. La funzione è disponibile soltanto su **Pro o superiore**: non può essere attivata sul piano attuale e non esiste una sostituzione SQL/client-side sicura. Intervento richiesto all'amministratore: decidere se effettuare l'upgrade a Pro o superiore; dopo l'upgrade aprire **Authentication → Sign In / Providers → Email**, attivare **Prevent use of leaked passwords**, salvare e rieseguire il Security Advisor. Nessun cambio di piano è stato effettuato.

## Blocchi e prossime attività

1. Ricevere la decisione dell'amministratore sul profilo con membership multi-Corpo: eccezione duale oppure autorizzazione a separare le credenziali in due account distinti. Non modificare account/progressi prima della decisione.
2. Ottenere l'autorizzazione per creare un branch Supabase di staging al costo quotato, poi testare migrazioni, RPC, RLS, login, salvataggi e flussi E2E senza toccare account o progressi di produzione.
3. Completare i **7.100** quesiti mancanti con quattro opzioni, risposta, spiegazione sostanziale e fonte puntuale; correggere i contenuti template/generici già presenti.
4. Risolvere il riuso dei prompt tra mezzi e rivedere ogni fonte rispetto al quesito effettivo.
5. Sostituire i 54 quesiti missione legacy con quattro opzioni esplicite e fonti specifiche.
6. Verificare la protezione password compromesse con l'amministratore e completare la revisione sicurezza.
7. Solo dopo esito positivo di contenuti, E2E, sicurezza e compatibilità mobile/desktop: applicare le migrazioni approvate, distribuire le Edge Functions, unire la PR, attendere GitHub Pages e verificare il sito pubblico.

**Regola di rilascio:** nessun merge o deploy finché esistono banche incomplete, contenuti non verificati, test falliti o vulnerabilità note.


## Aggiornamento tecnico — 30 novembre 2026

**Head di codice verificato prima di questo aggiornamento documentale:** `b8d126b6e1718e06aad75e71be3befe440a88a1f`.

### Correzioni implementate

- Individuate e corrette **tre collisioni di versione** nel repository:
  - `20261124190000_vehicle_brevetto_six_attempt_cycle.sql` → `20261124190001_vehicle_brevetto_six_attempt_cycle.sql`;
  - `20261124230000_harden_vehicle_brevetto_start_concurrency.sql` → `20261124230100_harden_vehicle_brevetto_start_concurrency.sql`;
  - `20261127160000_scope_mission_completion_to_service_branch.sql` → `20261127170000_scope_mission_completion_to_service_branch.sql`.
- Il workflow `quality-gate.yml` controlla ora che tutti i file SQL abbiano un prefisso di 14 cifre e una versione univoca. La prima esecuzione del nuovo controllo ha correttamente intercettato due collisioni storiche aggiuntive; sono state corrette anche quelle.
- Centralizzata in `mission-validation.ts` la rotazione delle quattro opzioni e la conversione dell'indice selezionato. Il server usa gli stessi helper per visualizzazione e scoring.
- Aggiunto un test Deno che prova la corrispondenza tra opzione mostrata e risposta corretta su tutti e sei i Corpi e su tre posizioni di domanda.
- Il primo quality gate dopo il refactoring missioni ha evidenziato un riferimento al vecchio nome della migrazione; il riferimento è stato aggiornato. Sul commit `f0c396e5` entrambi i workflow sono terminati con esito positivo: [App quality gate run 631](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/actions/runs/46391758444) e [Validate six-corps website run 292](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/actions/runs/46391758460). Tutti i job e gli step risultano `success`, inclusi il controllo delle 61 versioni SQL, type-check Edge Functions, test Deno e parsing JavaScript inline.

### Nuovo blocco: divergenza della cronologia Supabase

Confronto in sola lettura tra i file del ramo e la cronologia remota Supabase:

| Elemento | Conteggio |
|---|---:|
| Migrazioni SQL nel ramo | 61 |
| Versioni locali univoche | 61 |
| Migrazioni registrate in produzione | 79 |
| Versioni locali non registrate in produzione | 40 |
| Versioni remote assenti nel repository | 58 |

La cronologia locale e quella remota **non sono allineate**. Non è sicuro applicare le migrazioni del ramo o tentare un deploy finché non viene ricostruita una corrispondenza verificabile tra ogni versione già applicata e i file SQL versionati. Il semplice rinominare i file duplicati risolve la collisione locale, ma non risolve la divergenza storica. Nessuna migrazione è stata applicata a produzione.

### Stato staging e blocchi invariati

- Non esistono branch Supabase di sviluppo/staging. La creazione richiede l'autorizzazione al costo già comunicato (**0,01344 USD/ora**); non è stata ricevuta e non è partito alcun addebito.
- Restano i **7.100 quesiti quiz mancanti**, le banche esistenti da revisionare individualmente, i 54 quesiti missione legacy bloccati, l'identità con membership multi-Corpo da risolvere con decisione dell'amministratore, l'E2E autenticato in staging e la protezione password compromesse non disponibile sul piano Free.
- La protezione RLS resta attiva sulle 30 tabelle pubbliche esaminate; Security Advisor segnala ancora la protezione password compromesse disattivata. Nel controllo log di questa esecuzione sono stati restituiti soltanto `pgbouncer_logs` e `postgres_logs`; non sono stati restituiti flussi `edge_logs` o Auth, quindi non è possibile attestare l'assenza di errori HTTP nelle Edge Functions o in Auth sulla base di questo campione. Non sono stati modificati account, password, progressi, piano Supabase o dati di produzione.

**Prossime attività:** verificare i workflow del commit corrente; riconciliare in modo documentato le 79 versioni remote con i file SQL del repository; ottenere il branch di staging autorizzato; proseguire il backfill dei contenuti soltanto con fonti puntuali e revisione editoriale. Nessun merge o deploy finché tali blocchi non sono risolti.


## Aggiornamento 1 dicembre 2026 — audit dati e preflight

### Diagnostica aggiunta al repository
- Aggiunto `supabase/diagnostics/audit-question-banks.sql`, script esclusivamente in lettura che misura per ogni banca: righe attive, prompt distinti, quattro opzioni non duplicate, indice risposta, lunghezza delle spiegazioni, presenza dei campi fonte e ripartizione fisica/tecnica/normativa.
- Lo stesso audit conta i prompt riutilizzati tra reparti o tra mezzi e verifica se le colonne `source_url` / `source_note` sono presenti nello schema.
- Il quality gate include ora un controllo statico che verifica la copertura delle tre tipologie di banca e impedisce l'inserimento di istruzioni DML/DDL nel file diagnostico. Il file è destinato a staging e produzione in sola lettura; non modifica dati.

### Risultati verificati in produzione
Le query sono state eseguite su righe attive e cataloghi attivi. I conteggi non certificano la correttezza editoriale delle risposte o delle fonti.

| Banca | Stato strutturale osservato |
|---|---|
| Quiz generali | Carabinieri 100; Finanza 100; Polizia, Esercito, Marina e Aeronautica 0 |
| Reparti Carabinieri | 4 banche da 100 prompt distinti |
| Reparti Finanza | 11 banche da 100 prompt distinti ciascuna, ma gli stessi 100 prompt ricorrono in tutti gli 11 reparti: 100 gruppi duplicati, 1.000 ricorrenze oltre la prima. Il controllo server blocca correttamente il Corpo |
| Mezzi Carabinieri e Finanza | 8 banche attive, ognuna da 100 prompt distinti con ripartizione 30/40/30; tuttavia 97 gruppi di prompt sono condivisi tra mezzi Carabinieri e 95 tra mezzi Finanza. Il controllo server blocca correttamente la selezione e l'avvio |
| Reparti Polizia, Esercito, Marina e Aeronautica | Nessuna banca attiva |
| Quiz veicolo Polizia, Esercito, Marina e Aeronautica | Nessuna banca attiva |

La produzione non contiene ancora le colonne `source_url` e `source_note` per `quiz_questions` e `department_questions`; esistono invece nella tabella dei quiz veicolo. La migrazione della PR che aggiunge i campi alle prime due tabelle non è stata applicata. Di conseguenza non è possibile certificare ora la tracciabilità delle banche generali e di reparto; il controllo server del ramo le rifiuta finché ogni domanda non riceve una fonte specifica.

### Cronologia migrazioni: confronto puntuale
Nuovo confronto in sola lettura tra directory del ramo e registro Supabase:
- 61 file locali, 79 versioni remote;
- 21 versioni in comune;
- 40 versioni locali assenti dal registro remoto;
- 58 versioni remote senza file locale;
- tra le 21 versioni comuni, 2 hanno un nome diverso tra file e registro, pur avendo la stessa versione numerica.

La documentazione CLI Supabase conferma che `migration list` confronta i timestamp e che `migration repair` modifica il registro remoto. Non è stato eseguito alcun repair, pull con aggiornamento del registro, push o applicazione di migrazioni: prima occorre recuperare/ricostruire i file storici mancanti e confrontarne il contenuto con lo schema effettivo. <https://supabase.com/docs/reference/cli/introduction>

### Log e sicurezza
- Nei log delle ultime 24 ore sono comparsi `auth_logs`, `auth_audit_logs`, `edge_logs`, `pgbouncer_logs` e `postgres_logs`. I due eventi `edge_logs` campionati riguardano richieste Auth; non è comparso `function_edge_logs`, quindi non si può certificare lo stato HTTP delle invocazioni Edge Function.
- RLS resta attiva su 30/30 tabelle pubbliche esaminate. Security Advisor continua a segnalare la protezione password compromesse disattivata.
- Nessun branch staging è presente. Nessun account, password, progresso, dato di produzione, migrazione o Edge Function è stato modificato.

### Prossima attività
1. Recuperare e revisionare le 58 migrazioni remote senza file nel ramo; risolvere anche le 40 versioni locali non registrate senza alterare la cronologia remota alla cieca.
2. Sostituire le 100 domande condivise tra reparti Finanza con contenuti distinti per reparto, e rimuovere le sovrapposizioni tra i quiz dei mezzi.
3. Completare i 7.100 quesiti mancanti per i quattro nuovi Corpi e la revisione delle banche esistenti, con fonti puntuali per ciascun quesito.
4. Ottenere uno staging autorizzato e completare test E2E autenticati, sicurezza e verifiche mobile/desktop.

**Stato rilascio invariato: PR in bozza, nessun merge e nessun deploy GitHub Pages.**


### Esito dell'esecuzione dello script diagnostico in sola lettura
Lo script `supabase/diagnostics/audit-question-banks.sql` è stato eseguito in tre SELECT separate sul database di produzione. La sintassi SQL è stata verificata sullo schema reale.

- Tutte le banche attive presenti hanno 4 opzioni distinte, indice risposta valido e spiegazione lunga almeno 20 caratteri.
- Le 2 banche generali e le 15 banche di reparto hanno **0 righe con fonte**, perché in produzione mancano le colonne di provenienza.
- Le 8 banche veicolo hanno 100 quesiti, 100 prompt distinti per mezzo e ripartizione 30/40/30; i campi fonte completi (URL HTTPS + nota di almeno 40 caratteri) sono presenti solo in **421/800** righe. Restano 379 righe prive di entrambi i requisiti minimi: Carabinieri 242/400 complete, Finanza 179/400 complete.
- La presenza dei campi non certifica che la fonte sostenga il singolo quesito: serve comunque controllo editoriale e verifica del dominio con il validatore Edge.

Il controllo di duplicazione tra banche continua a rilevare 100 gruppi condivisi tra gli 11 reparti Finanza, 97 gruppi tra i mezzi Carabinieri e 95 tra i mezzi Finanza. I relativi blocchi server-side sono quindi necessari e non vanno rimossi per rendere apparentemente disponibili i quiz.


## Aggiornamento 1 dicembre 2026 — verifica piano Supabase e staging

- Riesaminata la PR #4: resta aperta e DRAFT; head verificato `60818876fdb2fd978affbea9a0881503500b6b24`. Nessun merge/deploy.
- Riletta la cronologia Supabase in sola lettura e l'elenco dei branch: nessun branch di sviluppo esistente. Le migrazioni remote sono state elencate senza modificarne il registro.
- Verificato il costo corrente del branch: **0,01344 USD/ora**. Dopo l'autorizzazione dell'utente è stata richiesta la creazione di `six-corps-staging`, ma Supabase ha risposto `Branching is supported only on the Pro plan or above`. Il branch **non è stato creato** e non è iniziato alcun addebito. Il blocco è il piano **Free**, non una mancanza di conferma del costo.
- Passaggio amministrativo necessario: effettuare l'upgrade del progetto/organizzazione al piano Pro (o superiore), quindi autorizzare nuovamente la creazione del branch di staging. Non è stato effettuato alcun upgrade.
- Nuova interrogazione delle sorgenti log disponibili: in questo campione sono comparsi soltanto `pgbouncer_logs` e `postgres_logs`; non è possibile dedurre da questo campione l'esito delle Edge Functions o di Auth.
- Nessuna migrazione applicata, nessun `migration repair`, nessun deploy Edge Function, nessuna modifica a account, password, membership o progressi personali.

### Prossimo passo sicuro
1. Sbloccare lo staging con piano Pro e creare un branch isolato; quindi applicare/testare le migrazioni solo sul branch dopo aver ricostruito la cronologia.
2. Proseguire la revisione e il completamento delle banche quiz: i conteggi e le duplicazioni descritti sopra restano blocchi reali; non generare domande sintetiche o fonti non controllate per raggiungere artificialmente i target.
3. Risolvere con l'amministratore l'identità istruttore con membership multi-Corpo; nessuna modifica account senza decisione esplicita.
4. Mantenere la PR DRAFT e il deploy disabilitato finché contenuti, fonti, isolamento, test E2E e verifiche mobile/desktop non risultano tutti conformi.


## Aggiornamento 1 dicembre 2026 — controllo successivo su schema live e CI

- Head corrente PR #4 verificato: `1515349cf657f0f536c1528e12a4f0118e88ad1d`; PR aperta, non unita, DRAFT. I workflow associati a questo esatto SHA risultano entrambi verdi: Validate six-corps website run 301 e App quality gate run 640.
- Riesaminato il progetto Supabase `rwjrchcorlcvdqzvyafg`: stato ACTIVE_HEALTHY, PostgreSQL 17.11.0.018. L'elenco branch restituisce soltanto `main` predefinito; non risulta creato il branch `six-corps-staging` richiesto per E2E.
- Nuova verifica diretta in sola lettura delle constraint live: `profiles.service_branch`, `progress.service_branch` e `quiz_questions.service_branch` ammettono ancora esclusivamente `carabinieri` e `finanza`. Ciò conferma che il database di produzione non è ancora compatibile con i sei Corpi: non va distribuito il codice che li abilita prima delle migrazioni additive e dei test isolati.
- La cronologia migrazioni live restituisce le versioni fino a `20261126072912`; le migrazioni della PR restano non applicate. Non ho eseguito DDL, DML, migration repair, db push o deploy.
- Il progetto resta sul piano che non consente branching (il tentativo autorizzato in precedenza è stato rifiutato con il messaggio Pro-only). Nessun upgrade o addebito effettuato.
- I controlli verdi CI verificano il codice e gli invarianti statici, ma non dimostrano la compatibilità dello schema live né sostituiscono E2E autenticati. La PR resta DRAFT.

### Azione amministrativa indispensabile
Per poter continuare con verifiche E2E reali occorre che l'amministratore porti il progetto/organizzazione a un piano che supporti Supabase Branching (Pro o superiore). Non è stata avviata alcuna spesa. Dopo l'upgrade servirà creare il branch isolato; solo lì potremo ricostruire e provare la sequenza di migrazioni prima di ogni intervento in produzione.

### Stato contenuti e decisione di rilascio
Restano validi i blocchi di completezza e qualità già riportati: 7.100 quesiti mancanti per gli obiettivi dichiarati, prompt duplicati tra reparti/mezzi, copertura delle fonti insufficiente e scenari missione legacy non validati. Non sono stati aggiunti quesiti sintetici o attribuite qualifiche ufficiali a percorsi didattici. Nessun merge, deploy Pages o modifica a identità/progressi.


---

## Decisione aggiornata — 1 dicembre 2026: progetto limitato a due Corpi

L'utente ha modificato esplicitamente l'obiettivo: **mantenere soltanto Arma dei Carabinieri e Guardia di Finanza**. Polizia di Stato, Esercito, Marina Militare e Aeronautica Militare non fanno più parte del prodotto.

### Riconversione del branch

- corps-config.js ora espone soltanto carabinieri e finanza.
- Rimossi dalla schermata di scelta e dal selettore amministrativo i quattro ambienti non più richiesti.
- Aggiornate le funzioni server di creazione account, gestione account, audit, login/azioni Comando Generale e Ministero, quiz, reparti e missioni: le richieste sono ammesse soltanto per i due Corpi.
- Rimossi i cataloghi di missioni aggiuntive dei quattro ambienti esclusi.
- Aggiornate le migrazioni non ancora applicate: constraint e matricole ammettono soltanto CC/GF; il seed reparti mantiene le aggiunte Carabinieri; la migrazione cataloghi veicoli dei quattro ambienti esclusi è ora neutra.
- Aggiornati i controlli CI da sei a due Corpi. Le prime esecuzioni hanno correttamente individuato test ancora impostati sul vecchio obiettivo e un errore di sintassi nel modulo missioni; le correzioni sono state inviate e i nuovi workflow sono in esecuzione. Non dichiarare la CI superata finché i run correnti non terminano con SUCCESS.

### Nuovo obiettivo contenuti

Obiettivo richiesto: **7.000 domande complessive**, tutte distinte e utilizzabili. La ripartizione di pianificazione è:

| Banca | Carabinieri | Guardia di Finanza | Totale |
|---|---:|---:|---:|
| Generale | 100 | 100 | 200 |
| Reparti (11 per Corpo) | 1.100 | 1.100 | 2.200 |
| Mezzi didattici (4 per Corpo) | 400 | 400 | 800 |
| Scenari e casi applicativi | 1.900 | 1.900 | 3.800 |
| **Totale obiettivo** | **3.500** | **3.500** | **7.000** |

La ripartizione è un obiettivo di progetto, **non un conteggio di domande già presenti**. I dati attivi dovranno essere ricontati dopo aver escluso duplicati, contenuti generici o non verificati.

### Standard editoriale obbligatorio

- Ogni domanda deve essere univoca, pertinente al Corpo e alla banca, con quattro alternative realmente distinte, correct_index valido, spiegazione specifica e fonte HTTPS puntuale.
- La fonte deve sostenere la risposta e il singolo quesito; un dominio istituzionale generico o una nota standard non bastano.
- Le banche veicolo mantengono la ripartizione 30 fisica, 40 tecnica e 30 normativa per ciascun mezzo.
- Gli scenari Carabinieri devono coprire contesto territoriale, viabilità, assistenza, segnalazioni, documentazione, tutela delle persone e specialità istituzionali.
- Gli scenari Guardia di Finanza devono coprire verifiche fiscali e documentali, attività economico-finanziarie, dogane, merci, spesa pubblica, tutela del mercato, servizi aeronavali e rapporti con attività commerciali.
- Gli scenari sono esercitazioni didattiche: non attribuiscono poteri, qualifiche o abilitazioni e non devono presentare come accertati fatti ipotetici.
- Non generare record segnaposto o duplicati per raggiungere il numero 7.000.

### Protezione dei dati e rilascio

Nessuna migrazione è stata applicata a Supabase produzione; nessun dato, account, password, membership o progresso personale è stato modificato. La PR #4 resta DRAFT. Non eseguire merge o deploy finché le banche non raggiungono il target con fonti validate, la cronologia migrazioni non è riconciliata e i test di sicurezza/E2E non sono superati.


### Audit SELECT-only del database di produzione — 1 dicembre 2026

Eseguita una nuova interrogazione in sola lettura dopo la decisione di limitare il prodotto ai due Corpi. Il database di produzione contiene:

- **2.500 righe attive** nelle banche generali, reparti e mezzi: 900 Carabinieri e 1.600 Guardia di Finanza.
- **829 prompt distinti** dopo normalizzazione globale del testo; i restanti 1.671 record ripetono un prompt già presente in almeno un'altra banca.
- Generali: 100 domande per Corpo.
- Reparti: 400 righe Carabinieri (4 banche) e 1.100 Finanza (11 banche); le 11 banche Finanza hanno soltanto 100 prompt distinti condivisi.
- Mezzi: 400 righe per Corpo; la normalizzazione trova 112 prompt distinti nei record Carabinieri e 119 nei record Finanza, con sovrapposizioni tra i mezzi.
- Le banche generali e di reparto non hanno ancora i campi fonte in produzione. Per i mezzi, i campi minimi fonte (URL HTTPS e nota specifica) risultavano presenti soltanto in 421/800 righe nel precedente audit; la presenza dei campi non sostituisce la verifica editoriale.

Il target di 7.000 è definito come **7.000 prompt distinti e validati**, non come 7.000 righe ottenute moltiplicando banche duplicate. Sulla sola base del conteggio normalizzato, la distanza aritmetica è di 6.171 prompt distinti; il numero effettivamente utilizzabile sarà inferiore se la revisione esclude contenuti senza fonte valida, spiegazioni generiche o quesiti non corretti. Nessuna domanda è stata inserita nel database di produzione durante questo audit.


### Primo lotto di scenari didattici aggiunto al branch

Aggiunte **18 domande nuove** in 6 scenari (3 domande ciascuno), tre scenari per Corpo, nella banca missioni server-side:

- Carabinieri: sinistro stradale in area urbana; segnalazione presso una Stazione; segnalazioni in un quartiere commerciale.
- Guardia di Finanza: documentazione in un esercizio commerciale; scostamento nei registri di un'impresa; segnalazione in area portuale.

I quesiti usano quattro alternative distinte, risposta corretta indicizzata, spiegazione e riferimento puntuale a fonti istituzionali/normative (Normattiva, Arma dei Carabinieri e Dipartimento della Giustizia Tributaria). Sono stati aggiornati i test della banca missioni per richiedere quattro scenari sorgente per ciascuno dei due Corpi e per impedire il riuso dei prompt tra Corpi.

Questo è il primo lotto, non il completamento del target: le 18 domande sono nel codice e non sono state inserite nel database di produzione. La validazione CI dei commit più recenti è in corso; conteggiarle come definitivamente accettate soltanto dopo esito positivo dei test.


### Esito CI del lotto scenari — 1 dicembre 2026

Sul commit 29454540f525fa3d898508ec49179f60d3d2ee8d sono terminati con esito **SUCCESS**:
- Validate two-Corps website: run 46746403051.
- App quality gate: run 46746402992.

Sono passati anche i test di validazione delle fonti delle domande, unicità dei prompt tra Corpi, isolamento dei branch, correttezza delle risposte delle missioni e tracciabilità delle fonti per domanda. Il commit successivo 8ce89d98260c50325cd60270fc7bb8d764baa0e8 ha aggiornato soltanto la documentazione della prima tranche.
