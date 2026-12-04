# Verifica tecnica e release gate — 4 dicembre 2026

## Perimetro

Sono supportati esclusivamente:
- Arma dei Carabinieri (`carabinieri`)
- Guardia di Finanza (`finanza`)

Polizia di Stato, Esercito, Marina Militare e Aeronautica Militare restano fuori perimetro.

## Stato PR e repository

- PR storica #4: chiusa e unita il 4 dicembre 2026.
- Commit di merge rilevato: `4da026faefa62b5047d58086893508e435f5c8a3`.
- Branch preesistente: `feat/expansione-sei-corpi`.
- Nuovo intervento di audit: branch `fix/two-corps-release-gates`.

Il merge della PR #4 non costituisce attestazione di completezza editoriale né prova che tutte le migrazioni siano state applicate a Supabase.

## Evidenze live Supabase (query SELECT)

| Banca | Corpo | Righe attive | Prompt distinti nella banca |
|---|---|---:|---:|
| Generale | Carabinieri | 100 | 100 |
| Generale | Guardia di Finanza | 100 | 100 |
| Reparti | Carabinieri | 400 | 400 |
| Reparti | Guardia di Finanza | 1.100 | 100 |
| Mezzi | Carabinieri | 400 | 112 |
| Mezzi | Guardia di Finanza | 400 | 119 |

Cataloghi attivi:
- Reparti: Carabinieri 4, Guardia di Finanza 11.
- Mezzi didattici: Carabinieri 4, Guardia di Finanza 4.

Le 2.500 righe riportate sopra non equivalgono a 2.500 prompt validi e distinti globalmente. Le banche reparto Finanza riutilizzano il medesimo insieme di 100 prompt fra 11 reparti. Le banche mezzi hanno forti duplicazioni fra veicoli nello stesso Corpo.

## Conseguenze

1. Il catalogo Carabinieri in produzione non ha ancora gli 11 reparti richiesti.
2. La banca reparto Finanza non raggiunge 100 prompt distinti per ciascun reparto.
3. Le banche veicolo non raggiungono 100 prompt distinti per mezzo.
4. La verifica precedente dei campi fonte generali/reparto non è applicabile automaticamente: lo schema live restituito non esponeva `source_url` e `source_note` su tali tabelle. La migrazione che aggiunge i campi esiste nel repository, ma non è stata applicata durante questo audit.
5. Le categorie veicolo devono essere verificate per ogni singolo mezzo, non soltanto come somma di righe.

## Modifica aggiunta in questo intervento

Aggiunto `supabase/diagnostics/two-corps-release-gate.sql`, uno script esclusivamente read-only che produce:
- conteggio reparti e mezzi per Corpo;
- conteggi per banca e unicità dei prompt;
- validità delle quattro opzioni, indice corretto e spiegazioni;
- presenza dei riferimenti HTTPS e note specifiche;
- ripartizione veicolo 30 fisica / 40 tecnica / 30 normativa;
- conteggio globale dei prompt unici rispetto alla soglia 7.000;
- elenco dei prompt condivisi tra banche dello stesso Corpo.

Lo script è una barriera strutturale e non sostituisce la verifica editoriale che ogni fonte supporti davvero il quesito.

## Sicurezza e operazioni non eseguite

- Nessuna scrittura su Supabase.
- Nessuna migrazione applicata.
- Nessun account, password, membership o progresso personale modificato.
- Nessuna Edge Function distribuita.
- Nessun merge o deploy eseguito da questo intervento.

## Prossima attività

1. Riconciliare la cronologia migrazioni locale/remota e analizzare il drift.
2. Pianificare una migrazione di recupero per il catalogo Carabinieri solo dopo aver verificato gli identificativi già presenti e le dipendenze.
3. Bonificare e riscrivere le banche reparto/mezzi con fonti puntuali; non attivare quesiti non verificati.
4. Preparare staging soltanto dopo autorizzazione esplicita del costo.
5. Eseguire i test end-to-end con identità di test separate e senza toccare account/progressi reali.
