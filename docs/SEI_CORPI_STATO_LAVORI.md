# Stato lavori — sito Database Forze dell’Ordine

**Audit:** 29 novembre 2026  
**Ramo:** `feat/expansione-sei-corpi`  
**PR:** [#4 — Espansione sito a sei ambienti istituzionali](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/pull/4)  
**Ultimo commit funzionale sottoposto a CI:** `84f02579fc768f6e3b871cbdc0fd1cced5b13493`

## Stato del rilascio

La PR è ancora **DRAFT** e non è stata unita. La versione a sei ambienti non è pubblicata su GitHub Pages. Le migrazioni del ramo non sono state applicate a produzione e le Edge Functions non sono state distribuite. Nessun account, password o progresso personale è stato modificato.

## Modifiche implementate in questa esecuzione

- Aggiunto `supabase/functions/_shared/verified-source.ts`: validazione HTTPS, allowlist di domini istituzionali/normativi, accademici e dei produttori tecnici effettivamente usati nei cataloghi, rifiuto di credenziali nell'URL, porte non standard e domini lookalike.
- La validazione condivisa è applicata alle banche generali, di reparto e veicolo. Il controllo del brevetto veicolo usa ora la stessa funzione completa, invece di controllare soltanto il prefisso `https://`.
- Aggiunto il rifiuto delle note-fonte segnaposto generiche e relativi test Deno. Il controllo del dominio verifica l'origine, ma non dimostra da solo che la pagina citata sostenga la singola domanda: resta necessaria la revisione editoriale domanda per domanda.
- Le missioni non ricevono più una quarta opzione artificiale. Sono accettate soltanto quattro alternative esplicite e distinte, con fonte istituzionale/normativa ammessa e nota specifica; le missioni legacy non conformi restano bloccate.
- Corretto il login username: la ricerca usa `eq("username", username)` e non `ilike`. Il carattere `_` è ammesso dagli username ma in `ILIKE` è un wildcard; il confronto esatto evita ambiguità.
- Nel catalogo Aeronautica la voce generica “Reparti Genio e Manutenzione” è stata sostituita dal **Reparto Sperimentale di Volo**, presente nella pagina ufficiale [Reparti dell’Aeronautica Militare](https://www.aeronautica.difesa.it/home/noi-siamo-l-am/organizzazione/reparti/).

## Workflow verificati

- [App quality gate — run 582](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/actions/runs/46245083463): **SUCCESS**. Type-check Deno, test delle fonti, controllo login username, controlli UI, isolamento dei Corpi e integrità delle banche dati.
- [Validate six-corps website — run 206](https://github.com/nnnsssxxxd-coder/Database-Arma-dei-carabinieri-/actions/runs/46245083486): **SUCCESS**. Configurazione dei sei Corpi, sintassi JavaScript inline e type-check Edge Functions.

Questi sono controlli automatici/statici e unit test; non equivalgono a un test end-to-end con utenti reali e database di staging.

## Audit di produzione Supabase — sola lettura

### Cataloghi

- Reparti attivi: **4 Carabinieri** e **11 Guardia di Finanza**. Le migrazioni del ramo portano i Carabinieri a 11 e inseriscono 11 reparti per Polizia, Esercito, Marina e Aeronautica.
- Mezzi attivi: **4 Carabinieri** e **4 Guardia di Finanza**. La migrazione del ramo aggiunge 16 mezzi, quattro per ciascuno dei quattro nuovi ambienti.
- La voce Aeronautica sostituita nel ramo è stata verificata sulla pagina istituzionale citata sopra.

### Quiz generali

- Produzione: 100 domande Carabinieri e 100 Finanza, con 100 prompt distinti per Corpo.
- Carabinieri: 30 prompt-template e 60 spiegazioni che ripetono una formula generica; soltanto 41 spiegazioni distinte. La banca non supera il controllo qualità.
- Finanza: 100 prompt e 100 spiegazioni distinte; le fonti puntuali devono ancora essere associate e verificate.
- I quattro nuovi ambienti non hanno ancora 100 domande generali ciascuno: **400 domande mancanti**.

### Quiz di reparto

- Produzione: 4 banche Carabinieri e 11 Finanza, ciascuna con 100 prompt distinti.
- Le spiegazioni Carabinieri sono fortemente ripetitive: 13–14 testi distinti per banca da 100. Le spiegazioni Finanza sono distinte, ma le fonti puntuali non sono ancora associate.
- Mancano 51 banche da 100 domande: **5.100 domande mancanti**.
- La migrazione aggiunge i campi fonte alle tabelle, ma non inventa domande né fonti.

### Quiz veicolo

- Produzione: 4 mezzi per Corpo e 100 domande per mezzo; ogni singola banca ha 30 quesiti di fisica, 40 tecnici e 30 normativi, con 100 prompt distinti al suo interno.
- Carabinieri: 32 righe fisiche usano ancora il dominio Physics Classroom. La migrazione `20261127150000_refine_carabinieri_vehicle_physics_sources.sql` sostituisce le 32 associazioni con riferimenti NASA/UCF; **non è stata applicata**. Nell'audit di produzione 8 righe Carabinieri hanno inoltre note-fonte troppo brevi.
- Riuso tra mezzi: 97 dei 112 prompt unici Carabinieri e 95 dei 119 prompt unici Finanza ricorrono in più banche veicolo. Si tratta di sovrapposizioni tra veicoli, non di duplicati interni alle singole banche; resta però da chiarire e correggere il riuso se il requisito è unicità globale per ogni mezzo.
- I quattro nuovi ambienti non hanno ancora 4 banche da 100 domande ciascuno: **1.600 domande mancanti**.
- La validazione condivisa blocca fonti fuori allowlist e note generiche; l'ammissione del dominio non sostituisce il controllo che la fonte supporti davvero il quesito.

### Missioni e servizi

- Il codice contiene 24 scenari (4 per Corpo) con 72 domande legacy.
- Le domande legacy hanno tre alternative e non dispongono delle fonti richieste: sono tutte bloccate dal server. Non viene aggiunta una risposta casuale o inventata.

**Totale contenuti mancanti:** 400 generali + 5.100 di reparto + 1.600 veicolo = **7.100 domande**, oltre alla revisione delle banche già presenti e alle 72 domande missione.

## Sicurezza e blocchi operativi

- RLS attiva su **30/30** tabelle pubbliche; `FORCE ROW LEVEL SECURITY` non è attivo. I controlli già eseguiti sulle policy hanno rilevato accesso diretto client negato; le RPC di completamento verificate sono riservate al ruolo server.
- Nel campione log disponibile delle ultime 24 ore non risultano richieste edge con risposta 4xx/5xx; il campione non sostituisce i test end-to-end.
- Security Advisor segnala ancora disattivata la protezione delle password compromesse. Un amministratore deve verificare il piano e, se supportato, attivare **Authentication → Password security → Prevent the use of leaked passwords**.
- Non è stato creato un branch Supabase di staging: la creazione richiede l'autorizzazione al costo di compute indicato in precedenza (**0,01344 USD/ora**). Non è partito alcun addebito.
- Nessuna migrazione di produzione, nessun deploy Edge Functions, nessuna modifica a utenti o progressi.

## Prossime attività

1. Ottenere l'autorizzazione amministrativa per un branch di staging e provare lì, in isolamento, tutte le migrazioni, RPC, RLS, login, salvataggi e flussi E2E.
2. Sostituire le domande template/generiche, completare i 7.100 quesiti mancanti con fonti puntuali e correggere il riuso tra banche veicolo.
3. Rivedere editorialmente ogni domanda e ogni collegamento, senza considerare sufficiente la sola allowlist del dominio.
4. Completare il controllo della protezione password compromesse con l'amministratore.
5. Solo dopo esito positivo di contenuti, sicurezza, E2E e compatibilità mobile/desktop: applicare le migrazioni approvate, distribuire le Edge Functions, unire la PR, attendere GitHub Pages e verificare il sito pubblico.

**Regola di rilascio:** nessun merge o deploy finché esistono banche incomplete, contenuti non verificati, test falliti o vulnerabilità note.
