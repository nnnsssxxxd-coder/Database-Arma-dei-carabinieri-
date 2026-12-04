# Verifica tecnica e release gate — 4 dicembre 2026

## Perimetro

Sono supportati esclusivamente:
- Arma dei Carabinieri (`carabinieri`)
- Guardia di Finanza (`finanza`)

Polizia di Stato, Esercito, Marina Militare e Aeronautica Militare restano fuori perimetro.

## Stato repository e controlli

- PR storica #4: chiusa e unita il 4 dicembre 2026; merge commit `4da026faefa62b5047d58086893508e435f5c8a3`.
- PR di audit #5: aperta in bozza, branch `fix/two-corps-release-gates`.
- Quality gate GitHub Actions: esito `success` (run 682).
- Validazione sito GitHub Actions: esito `success` (run 371).
- Nessun merge o deploy eseguito.

I workflow verificano il codice e la configurazione del sito; non certificano la correttezza editoriale delle banche dati né la coerenza del database remoto.

## Evidenze live Supabase (solo SELECT)

| Banca | Corpo | Righe attive | Prompt distinti nella banca | Fonti complete |
|---|---|---:|---:|---:|
| Generale | Carabinieri | 100 | 100 | 0 |
| Generale | Guardia di Finanza | 100 | 100 | 0 |
| Reparti | Carabinieri | 400 | 400 | 0 |
| Reparti | Guardia di Finanza | 1.100 | 100 | 0 |
| Mezzi | Carabinieri | 400 | 112 complessivi | 58–64 per mezzo |
| Mezzi | Guardia di Finanza | 400 | 119 complessivi | 41–47 per mezzo |

Cataloghi attivi:
- Reparti: Carabinieri 4/11, Guardia di Finanza 11/11.
- Mezzi didattici: Carabinieri 4/4, Guardia di Finanza 4/4.

La verifica per singola banca veicolo conferma 100 righe, 100 prompt distinti, quattro opzioni valide e spiegazioni sufficienti; la ripartizione è 30 fisica / 40 tecnica / 30 normativa per ciascun mezzo. La copertura delle fonti resta incompleta.

La verifica duplicati rileva:
- 100 prompt di reparto condivisi tra banche della Guardia di Finanza;
- 97 chiavi di prompt ripetute fra mezzi Carabinieri;
- 95 chiavi di prompt ripetute fra mezzi Finanza.

I prompt unici globali nelle banche attive sono 829, non 2.500: le 2.500 sono righe attive e non equivalgono a quesiti distinti. Obiettivo editoriale richiesto: almeno 7.000 prompt globalmente distinti.

## Drift migrazioni e schema remoto

La tabella remota `supabase_migrations.schema_migrations` contiene 80 versioni (prima `20261106220910`, ultima `20261204114433`). Il repository espone 62 file SQL nella directory `supabase/migrations`.

Le versioni delle migrazioni presenti nel repository ma non registrate nella cronologia remota includono:
- `20261127100000_expand_service_branches`
- `20261127110000_seed_verified_service_catalogues`
- `20261127120000_expand_service_rpc_functions`
- `20261127130000_seed_vehicle_brevetto_catalogues`
- `20261127140000_enforce_source_verified_quiz_content`
- `20261127150000_refine_carabinieri_vehicle_physics_sources`
- `20261127160000_prevent_cross_department_question_reuse`
- `20261127170000_scope_mission_completion_to_service_branch`

Il riscontro sullo schema live è coerente con questo drift: `quiz_questions` e `department_questions` non hanno `source_url` e `source_note`; `vehicle_brevetto_question_bank` li possiede. La migrazione che aggiunge i campi alle prime due tabelle non risulta applicata. Il catalogo Carabinieri mostra soltanto i quattro record attivi già presenti: la migrazione di seed dei sette reparti aggiuntivi non risulta registrata.

Non è sicuro applicare in blocco migrazioni mancanti senza riconciliare il contenuto effettivo del database, le dipendenze RPC/RLS e le differenze di versione: la cronologia remota contiene versioni e nomi diversi da quelli dei file locali.

## Modifica aggiunta in questo intervento

Aggiornato `supabase/diagnostics/two-corps-release-gate.sql` affinché:
- generi una riga di controllo per ogni banca attesa, segnalando anche quelle vuote;
- verifichi 100 domande uniche, opzioni, indice, spiegazione e fonti;
- verifichi 30/40/30 per ogni singolo mezzo;
- controlli 11 reparti e 4 mezzi per Corpo;
- conteggi i prompt unici globali e individui il riuso tra banche;
- segnali esplicitamente le colonne fonte mancanti nello schema.

Lo script è read-only. La sua prima query è stata eseguita direttamente sul database e ha restituito i blocchi sopra descritti.

## Sicurezza e operazioni non eseguite

- Nessuna scrittura su Supabase.
- Nessuna migrazione applicata.
- Nessun account, password, membership o progresso personale modificato.
- Nessuna Edge Function distribuita.
- Nessun merge o deploy eseguito.

## Prossime correzioni necessarie

1. Riconciliare i 62 file locali con le 80 migrazioni remote, ricostruendo l'ordine effettivo e verificando ogni differenza.
2. Preparare una migrazione di recupero minima per le colonne fonte e il catalogo Carabinieri, dopo verifica di chiavi e dipendenze.
3. Eliminare il riuso delle 100 domande Finanza fra gli 11 reparti e i duplicati tra mezzi.
4. Riscrivere e documentare le banche generali, reparto e mezzi con fonti puntuali; non attivare domande prive di riscontro.
5. Arrivare a 7.000 prompt distinti reali, non ottenuti duplicando o parafrasando meccanicamente le stesse domande.
6. Eseguire test end-to-end con identità di test separate e senza toccare account o progressi reali.
7. Solo dopo esito positivo, valutare merge e deploy.
