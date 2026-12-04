import type { MissionQuestion } from "./mission-validation.ts";

export type MissionScenarioExpansion = {
  id: string;
  title: string;
  scenario: string;
  questions: MissionQuestion[];
};

// Lotto incrementale: quesiti didattici basati su disposizioni vigenti consultate
// su Normattiva ed EUR-Lex. Non attribuisce poteri operativi né qualifiche.
export const EXPANSION_MISSIONS: Record<string, MissionScenarioExpansion[]> = {
  carabinieri: [
    {
      id: "admin_procedure_deadline",
      title: "Gestione dei termini del procedimento amministrativo",
      scenario: "Un ufficio riceve un'istanza amministrativa. Il fascicolo didattico contiene la data di ricezione, ma non indica ancora se una disposizione speciale stabilisca un termine diverso da quello generale.",
      questions: [
        {
          prompt: "Quale conclusione deve adottare la pubblica amministrazione quando il procedimento consegue obbligatoriamente a un'istanza?",
          options: [
            "Un provvedimento espresso, salvo i casi e le modalità previsti dalla legge",
            "Una risposta esclusivamente telefonica priva di registrazione",
            "Nessun atto, se l'istanza è stata presentata da un privato",
            "Una comunicazione informale soltanto se il richiedente la sollecita"
          ],
          correct_index: 0,
          explanation: "L'articolo 2, comma 1, della legge 241/1990 stabilisce il dovere di concludere il procedimento mediante l'adozione di un provvedimento espresso quando ricorrono i presupposti indicati.",
          source_url: "https://www.normattiva.it/eli/id/1990/08/18/090G0294/CONSOLIDATED/",
          source_note: "Legge 7 agosto 1990, n. 241, art. 2, comma 1: obbligo per le pubbliche amministrazioni di concludere il procedimento con un provvedimento espresso."
        },
        {
          prompt: "In assenza di un termine diverso previsto da legge o dai provvedimenti applicabili, qual è il termine generale indicato dall'articolo 2, comma 2?",
          options: [
            "Quindici giorni per ogni procedimento",
            "Trenta giorni per i procedimenti delle amministrazioni statali e degli enti pubblici nazionali",
            "Novanta giorni senza possibilità di discipline specifiche",
            "Centottanta giorni in tutti i casi"
          ],
          correct_index: 1,
          explanation: "Il termine generale è di trenta giorni, ma la stessa disposizione consente che norme o provvedimenti applicabili stabiliscano termini diversi nei limiti previsti.",
          source_url: "https://www.normattiva.it/eli/id/1990/08/18/090G0294/CONSOLIDATED/",
          source_note: "Legge 7 agosto 1990, n. 241, art. 2, comma 2: termine ordinario di trenta giorni in assenza di un termine diverso previsto dalla disciplina applicabile."
        },
        {
          prompt: "Nel fascicolo è indicato un termine speciale previsto dalla disciplina del procedimento. Quale criterio deve essere seguito nell'esercitazione?",
          options: [
            "Applicare sempre trenta giorni ignorando la disciplina speciale",
            "Scegliere il termine più breve senza verificare la norma",
            "Verificare e applicare il termine specifico previsto dalla disposizione pertinente",
            "Sostituire il termine con una scadenza scelta dall'ufficio"
          ],
          correct_index: 2,
          explanation: "Il termine generale opera in assenza di una diversa previsione. Prima di calcolare la scadenza occorre quindi individuare la disciplina specifica applicabile.",
          source_url: "https://www.normattiva.it/eli/id/1990/08/18/090G0294/CONSOLIDATED/",
          source_note: "Legge 7 agosto 1990, n. 241, art. 2, commi 2 e seguenti: il termine generale si applica salvo termini differenti stabiliti secondo la disciplina prevista."
        }
      ]
    },
    {
      id: "personal_data_minimization",
      title: "Trattamento corretto delle informazioni personali",
      scenario: "Durante un'esercitazione documentale vengono raccolti dati personali per una finalità amministrativa definita. Alcuni dati aggiuntivi non appaiono pertinenti alla finalità dichiarata.",
      questions: [
        {
          prompt: "Quale principio del GDPR richiede che i dati raccolti siano adeguati, pertinenti e limitati a quanto necessario?",
          options: [
            "Limitazione della conservazione",
            "Minimizzazione dei dati",
            "Portabilità automatica",
            "Libera diffusione dei dati"
          ],
          correct_index: 1,
          explanation: "L'articolo 5, paragrafo 1, lettera c), del GDPR definisce il principio di minimizzazione: i dati devono essere adeguati, pertinenti e limitati a quanto necessario rispetto alle finalità.",
          source_url: "https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX%3A32016R0679",
          source_note: "Regolamento (UE) 2016/679, art. 5, par. 1, lett. c): principio di minimizzazione dei dati personali rispetto alle finalità del trattamento."
        },
        {
          prompt: "Per quale ragione una raccolta di dati estranei alla finalità dichiarata è in contrasto con i principi dell'articolo 5?",
          options: [
            "Perché i dati devono essere raccolti per finalità determinate, esplicite e legittime",
            "Perché il GDPR vieta sempre la raccolta di dati da parte delle amministrazioni",
            "Perché ogni dato deve essere pubblicato dopo la raccolta",
            "Perché la finalità può essere decisa soltanto dopo la conclusione del trattamento"
          ],
          correct_index: 0,
          explanation: "L'articolo 5, paragrafo 1, lettera b), impone la limitazione della finalità: i dati sono raccolti per scopi determinati, espliciti e legittimi e non trattati in modo incompatibile con essi.",
          source_url: "https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX%3A32016R0679",
          source_note: "Regolamento (UE) 2016/679, art. 5, par. 1, lett. b): limitazione della finalità e divieto di trattamenti successivi incompatibili."
        },
        {
          prompt: "Se un dato personale risulta inesatto rispetto alla finalità del trattamento, quale principio impone di adottare misure ragionevoli per rettificarlo o cancellarlo tempestivamente?",
          options: [
            "Esattezza",
            "Limitazione della finalità",
            "Trasferibilità",
            "Pubblicità generalizzata"
          ],
          correct_index: 0,
          explanation: "L'articolo 5, paragrafo 1, lettera d), richiede che i dati siano esatti e, se necessario, aggiornati, adottando misure ragionevoli per rettificare o cancellare tempestivamente quelli inesatti.",
          source_url: "https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX%3A32016R0679",
          source_note: "Regolamento (UE) 2016/679, art. 5, par. 1, lett. d): principio di esattezza e aggiornamento dei dati personali."
        }
      ]
    }
  ],
  finanza: [
    {
      id: "invoice_formal_checks",
      title: "Verifica degli elementi essenziali della fattura",
      scenario: "In una simulazione di controllo documentale, una fattura presenta dati anagrafici e descrizioni dell'operazione da confrontare con la disciplina IVA. L'esercitazione riguarda la lettura del documento, non l'attribuzione automatica di responsabilità.",
      questions: [
        {
          prompt: "Quale coppia di elementi è espressamente richiesta dall'articolo 21, comma 2, del D.P.R. 633/1972?",
          options: [
            "Data di emissione e numero progressivo che identifichi univocamente la fattura",
            "Firma autografa del destinatario e timbro comunale",
            "Numero di protocollo interno e codice del reparto verificatore",
            "Fotografia della merce e dichiarazione del trasportatore"
          ],
          correct_index: 0,
          explanation: "L'articolo 21, comma 2, lettere a) e b), richiede la data di emissione e un numero progressivo che identifichi la fattura in modo univoco.",
          source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.articolo.numero=21&atto.articolo.sottoArticolo=1&atto.articolo.tipoArticolo=0&atto.codiceRedazionale=072U0633&atto.dataPubblicazioneGazzetta=1972-11-11",
          source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 21, comma 2, lettere a) e b): data di emissione e numero progressivo univoco della fattura."
        },
        {
          prompt: "Quali informazioni descrittive dell'operazione sono previste dall'articolo 21, comma 2, lettera g)?",
          options: [
            "Soltanto il nome commerciale del venditore",
            "Natura, qualità e quantità dei beni e dei servizi oggetto dell'operazione",
            "Esclusivamente il luogo di consegna",
            "Il nominativo del dipendente che ha registrato il documento"
          ],
          correct_index: 1,
          explanation: "La lettera g) richiede che la fattura riporti natura, qualità e quantità dei beni e dei servizi formanti oggetto dell'operazione.",
          source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.articolo.numero=21&atto.articolo.sottoArticolo=1&atto.articolo.tipoArticolo=0&atto.codiceRedazionale=072U0633&atto.dataPubblicazioneGazzetta=1972-11-11",
          source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 21, comma 2, lettera g): indicazione di natura, qualità e quantità dei beni e servizi."
        },
        {
          prompt: "Se una fattura comprende operazioni soggette ad aliquote IVA diverse, come devono essere indicati gli elementi richiamati dal comma 3?",
          options: [
            "Con un'unica aliquota media scelta dal compilatore",
            "Senza indicare le aliquote, purché sia riportato il totale",
            "Distintamente secondo l'aliquota applicabile",
            "Soltanto in un allegato non accessibile al destinatario"
          ],
          correct_index: 2,
          explanation: "L'articolo 21, comma 3, prevede l'indicazione distinta degli elementi e dei dati richiamati dal comma 2, lettere g), h) e l), secondo l'aliquota applicabile.",
          source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.articolo.numero=21&atto.articolo.sottoArticolo=1&atto.articolo.tipoArticolo=0&atto.codiceRedazionale=072U0633&atto.dataPubblicazioneGazzetta=1972-11-11",
          source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 21, comma 3: distinta indicazione degli elementi relativi alle operazioni soggette ad aliquote IVA differenti."
        }
      ]
    },
    {
      id: "invoice_issuance_integrity",
      title: "Emissione e integrità della fattura",
      scenario: "Un fascicolo didattico contiene una fattura elettronica e la relativa documentazione di trasmissione. Occorre distinguere il formato del documento dal momento di emissione e dai requisiti di integrità.",
      questions: [
        {
          prompt: "Secondo l'articolo 21, comma 1, quando si considera emessa la fattura, cartacea o elettronica?",
          options: [
            "Quando viene soltanto salvata in una bozza interna",
            "All'atto della consegna, spedizione, trasmissione o messa a disposizione del cessionario o committente",
            "Quando il documento viene stampato dal commercialista",
            "Soltanto alla fine dell'anno fiscale"
          ],
          correct_index: 1,
          explanation: "Il comma 1 individua il momento di emissione nella consegna, spedizione, trasmissione o messa a disposizione del cessionario o committente.",
          source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.articolo.numero=21&atto.articolo.sottoArticolo=1&atto.articolo.tipoArticolo=0&atto.codiceRedazionale=072U0633&atto.dataPubblicazioneGazzetta=1972-11-11",
          source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 21, comma 1: momento di emissione della fattura mediante consegna, spedizione, trasmissione o messa a disposizione."
        },
        {
          prompt: "Quali caratteristiche deve assicurare il soggetto passivo alla fattura dal momento dell'emissione fino al termine della conservazione?",
          options: [
            "Soltanto la leggibilità su un dispositivo mobile",
            "La possibilità di modificarne liberamente il contenuto",
            "Autenticità dell'origine, integrità del contenuto e leggibilità",
            "La pubblicazione in un archivio accessibile a chiunque"
          ],
          correct_index: 2,
          explanation: "L'articolo 21, comma 3, richiede che siano assicurate autenticità dell'origine, integrità del contenuto e leggibilità della fattura per il periodo indicato.",
          source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.articolo.numero=21&atto.articolo.sottoArticolo=1&atto.articolo.tipoArticolo=0&atto.codiceRedazionale=072U0633&atto.dataPubblicazioneGazzetta=1972-11-11",
          source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 21, comma 3: autenticità dell'origine, integrità del contenuto e leggibilità della fattura durante la conservazione."
        },
        {
          prompt: "Come definisce l'articolo 21, comma 1, la fattura elettronica?",
          options: [
            "Un documento emesso e ricevuto in un qualunque formato elettronico",
            "Una scansione cartacea priva di trasmissione",
            "Un file modificabile senza tracciabilità",
            "Un documento valido soltanto se stampato e firmato a mano"
          ],
          correct_index: 0,
          explanation: "Il testo dell'articolo 21 definisce fattura elettronica quella emessa e ricevuta in un qualunque formato elettronico; il comma disciplina inoltre l'accettazione da parte del destinatario.",
          source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.articolo.numero=21&atto.articolo.sottoArticolo=1&atto.articolo.tipoArticolo=0&atto.codiceRedazionale=072U0633&atto.dataPubblicazioneGazzetta=1972-11-11",
          source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 21, comma 1: definizione normativa di fattura elettronica come fattura emessa e ricevuta in formato elettronico."
        }
      ]
    }
  ]
};
