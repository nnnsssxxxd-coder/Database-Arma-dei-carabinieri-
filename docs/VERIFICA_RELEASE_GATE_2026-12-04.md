# Verifica tecnica e piano di ripristino — 4 dicembre 2026

## Perimetro definitivo

Il prodotto è un **sito web/PWA**, non un APK. Gli unici ambienti supportati sono:
- Arma dei Carabinieri (`carabinieri`)
- Guardia di Finanza (`finanza`)

Polizia di Stato, Esercito, Marina Militare e Aeronautica Militare sono fuori perimetro.

## Stato repository e controlli

- PR storica #4: chiusa e unita il 4 dicembre 2026; merge commit `4da026faefa62b5047d58086893508e435f5c8a3`.
- PR #5: aggiornamento tecnico in bozza, branch `fix/two-corps-release-gates`.
- Quality gate e validazione del sito sono verdi sul commit di codice `6e7a855ff5eaae24307a72ed8aafc0b1095b8fc6`; il successivo HEAD `75a49a4f68e29437bdfba1f69e812e5ce455b564` contiene soltanto l'aggiornamento di questo documento.
- `App quality gate` (run `47393935664`) e `Validate two-Corps website` (run `47393935572`) sono entrambi completati con esito `success`. Il quality gate ha eseguito anche il controllo dei 12 allowlist CORS web e del report editoriale SQL.
- Rimossi il workflow Android APK e la configurazione Capacitor; il pacchetto Node resta necessario soltanto per generare il bundle Supabase usato dal sito.

## Evidenze live Supabase (solo SELECT)

| Banca | Corpo | Righe attive | Prompt distinti nella banca | Fonti complete |
|---|---|---:|---:|---:|
| Generale | Carabinieri | 100 | 100 | 0/100 |
| Generale | Guardia di Finanza | 100 | 100 | 0/100 |
| Reparti | Carabinieri | 400 | 400 complessivi | 0/400 |
| Reparti | Guardia di Finanza | 1.100 | 100 complessivi | 0/1.100 |
| Mezzi | Carabinieri | 400 | 100 per mezzo | 242/400 |
| Mezzi | Guardia di Finanza | 400 | 100 per mezzo | 179/400 |

Per i mezzi, il conteggio fonte completo per ciascun veicolo è:
- IVECO 50 C17 O.P.: 62/100
- Jeep Wrangler: 58/100
- Land Rover Defender 110: 64/100
- Subaru Crosstrek 4x4: 58/100
- Battello B.S.O. 139: 41/100
- Guardacoste classe Bigliani VIII serie: 46/100
- Pattugliatore classe Monti: 45/100
- Pattugliatore veloce classe Di Bartolo: 47/100

Ogni banca veicolo ha 100 prompt distinti al suo interno, 30 domande di fisica, 40 tecniche e 30 normative. Il problema è il riuso tra veicoli: 97 chiavi di prompt ripetute fra mezzi Carabinieri e 95 fra mezzi Finanza.

Cataloghi attivi:
- Reparti: Carabinieri 4/11, Guardia di Finanza 11/11.
- Mezzi didattici: Carabinieri 4/4, Guardia di Finanza 4/4.

La banca dei reparti Finanza riusa gli stessi 100 prompt nelle 11 banche (1.100 righe, 100 prompt distinti complessivi). Anche le banche Carabinieri hanno 100 prompt distinti ciascuna, ma presentano riuso tra veicoli: 112 prompt unici complessivi sulle quattro banche.

Ulteriore verifica per singolo reparto: ciascuna delle quattro banche Carabinieri contiene 100 prompt testualmente distinti, ma 86–88 spiegazioni su 100 sono generiche e 44 prompt su 100 hanno formulazioni modello. La banca generale Carabinieri contiene 30/100 prompt modello. Ciascuna delle 11 banche Finanza contiene 100 righe, ma sono gli stessi 100 prompt riutilizzati fra tutti i reparti. Questi record non possono essere considerati contenuto editoriale completo anche quando le quattro opzioni sono formalmente valide.

La verifica live di completezza delle fonti ha inoltre confermato 0/100 fonti sulle due banche generali, 0/400 e 0/1.100 sulle banche reparto; per i veicoli mancano note fonte complete in 158/400 quesiti Carabinieri e 221/400 Finanza. I campi URL sono presenti per tutti gli 800 quesiti veicolo, ma la nota descrittiva specifica è incompleta in 379 casi.

Il totale attivo è 2.500 righe, ma solo 829 prompt distinti globalmente. Le righe non vanno confuse con il numero di quesiti unici. Obiettivo editoriale: almeno 7.000 prompt globalmente distinti, senza duplicazioni o parafrasi artificiali.

## Drift migrazioni e schema remoto

La cronologia remota `supabase_migrations.schema_migrations` contiene 80 versioni (prima `20261106220910`, ultima `20261204114433`). Il branch `main` esponeva 62 file SQL; questo branch ne aggiunge uno di ripristino, per 63 file.

Le versioni delle migrazioni presenti nel repository ma non registrate nella cronologia remota includono:
- `20261127100000_expand_service_branches`
- `20261127110000_seed_verified_service_catalogues`
- `20261127120000_expand_service_rpc_functions`
- `20261127130000_seed_vehicle_brevetto_catalogues`
- `20261127140000_enforce_source_verified_quiz_content`
- `20261127150000_refine_carabinieri_vehicle_physics_sources`
- `20261127160000_prevent_cross_department_question_reuse`
- `20261127170000_scope_mission_completion_to_service_branch`

Il riscontro sullo schema live è coerente con il drift: `quiz_questions` e `department_questions` non hanno `source_url` e `source_note`; `vehicle_brevetto_question_bank` li possiede. Il catalogo Carabinieri contiene quattro record attivi, mentre il file di configurazione ne elenca undici.

**Impatto runtime:** `quiz-engine` e `department-engine` selezionano esplicitamente `source_url` e `source_note` e rifiutano i quesiti senza fonte specifica. Dopo la migrazione, i campi saranno presenti ma resteranno NULL finché ogni domanda non verrà verificata editorialmente. Pertanto non si deve distribuire il codice Edge aggiornato né riattivare le banche prima di aver applicato lo schema e completato le fonti: altrimenti le query possono fallire o le banche essere correttamente bloccate dal validatore.

**Non applicare in blocco le migrazioni mancanti.** Le 80 versioni remote e i 62 file locali non sono una cronologia perfettamente allineata; prima di usare `supabase db push` occorre ricostruire gli hash/contenuti storici e classificare le versioni già applicate, rinominate o rimosse.

## Ripristino aggiunto nel branch

Nuovo file:
`supabase/migrations/20261204180000_repair_two_corps_catalog_and_source_columns.sql`

La migrazione è additiva e idempotente:
- aggiunge `source_url` e `source_note` a quiz generali e quiz reparto;
- applica vincoli per richiedere coppie fonte coerenti quando valorizzate;
- inserisce soltanto i sette reparti Carabinieri mancanti, con fonti istituzionali;
- conserva i quattro reparti già esistenti e gli undici reparti Finanza;
- verifica che il catalogo Carabinieri arrivi esattamente a undici voci;
- non genera domande fittizie e non modifica account, membership, password, progressi o tentativi.

La migrazione **non è stata eseguita** su Supabase. Va applicata soltanto dopo la riconciliazione della cronologia remota.

È stato aggiunto anche `supabase/diagnostics/question-editorial-backlog.sql`, un report read-only che restituisce gli ID e i testi dei quesiti da correggere, le fonti mancanti, le spiegazioni generiche o corte, le formulazioni modello, le opzioni non valide e i duplicati dentro ciascuna banca. Usa `to_jsonb` per poter funzionare anche prima che i campi fonte siano aggiunti alle due tabelle.

## Correzioni sito-only

- Eliminato il workflow di build APK Android.
- Eliminata la configurazione Capacitor.
- Rimosse dipendenze e script Capacitor dal package Node.
- Il sito conserva il bundle UMD di Supabase generato durante il build Pages.
- Incrementata la cache PWA a `database-forze-ordine-v18`.
- Rimossi gli origin `capacitor://localhost` e `ionic://localhost` dagli allowlist CORS delle Edge Functions web; mantenuti gli origin GitHub Pages e localhost per sviluppo. Aggiunto un controllo CI per impedire regressioni, superato sul commit HEAD.
- La nuova validazione costruisce una cartella Pages in CI e controlla i riferimenti locali, il service worker e le icone effettivamente pubblicate.

## Sicurezza e operazioni non eseguite

- Nessuna scrittura su Supabase.
- Nessuna migrazione applicata.
- Nessun account, password, membership o progresso personale modificato.
- Nessuna Edge Function distribuita. Le modifiche CORS e i requisiti fonte restano quindi nel branch fino alla distribuzione autorizzata.
- Nessun merge o deploy eseguito. La PR resta Draft: i dati quiz e la cronologia Supabase non superano ancora i requisiti editoriali e di integrità.

## Blocchi editoriali e funzionali ancora aperti

1. Completare e verificare le banche generali con fonti istituzionali/normative specifiche.
2. Scrivere 100 domande uniche e documentate per ciascuno degli 11 reparti di entrambi i Corpi; oggi la banca Finanza è duplicata tra reparti e i sette reparti Carabinieri aggiunti non hanno ancora 100 domande ciascuno.
3. Bonificare i duplicati tra gli otto mezzi e completare le fonti mancanti.
4. Portare il totale a 7.000 quesiti/scenari distinti reali, con quattro opzioni, risposta corretta e spiegazione verificabile.
5. Riconciliare la cronologia Supabase e testare RPC, RLS, login, salvataggi, timer, cooldown, EXP e separazione dei dati con account di test.
6. Eseguire test end-to-end desktop e mobile sul sito pubblicato.
7. Solo dopo il superamento dei blocchi, valutare merge e deploy.

## Fonti istituzionali usate per il catalogo

- Organizzazione generale: https://www.carabinieri.it/chi-siamo/oggi/organizzazione
- Organizzazione mobile e speciale: https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale
- Organigramma e Comando delle Scuole: https://www.carabinieri.it/in-vostro-aiuto/amm-trasp/amm-trasp-cc/organizzazione/articolazione-degli-uffici/organigramma/comando-delle-scuole
- NAS — Comando Tutela Salute: https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale/comando-carabinieri-per-la-tutela-della-salute
- Tutela del Lavoro: https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale/comando-per-la-tutela-del-lavoro
- Tutela del Patrimonio Culturale: https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale/comando-carabinieri-per-la-tutela-del-patrimonio-culturale
- CUFAA e Tutela Agroalimentare: https://www.carabinieri.it/chi-siamo/oggi/organizzazione/tutela-forestale-ambientale-e-agroalimentare
