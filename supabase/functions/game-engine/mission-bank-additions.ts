import type { MissionQuestion } from "./mission-validation.ts";

export type MissionScenario = {
  id: string;
  title: string;
  scenario: string;
  questions: MissionQuestion[];
};

// Sostituisce il vecchio scenario di orientamento privo di fonti.
// I quesiti riguardano esclusivamente documentazione amministrativa generale;
// non attribuiscono poteri di polizia, investigativi o abilitazioni operative.
export const ADDITIONAL_MISSIONS: Record<string, MissionScenario[]> = {
  carabinieri: [{
    id: "academy_orientation",
    title: "Istruttoria documentale e verifica degli atti",
    scenario: "In un ufficio territoriale viene ricevuta una pratica amministrativa con allegati digitali e una dichiarazione sostitutiva. L'esercitazione riguarda soltanto la corretta lettura delle regole generali sulla documentazione amministrativa.",
    questions: [
      {
        prompt: "Quale documento rientra nella definizione di documento amministrativo del testo unico?",
        options: [
          "Anche un atto interno utilizzato per l'attività amministrativa",
          "Soltanto un atto già pubblicato nella Gazzetta Ufficiale",
          "Esclusivamente un documento cartaceo firmato a mano",
          "Solo un certificato rilasciato direttamente al cittadino"
        ],
        correct_index: 0,
        explanation: "L'articolo 1, comma 1, lettera a), comprende ogni rappresentazione del contenuto di atti delle pubbliche amministrazioni, inclusi quelli interni, utilizzati per l'attività amministrativa.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 1, comma 1, lett. a): definizione di documento amministrativo, estesa agli atti interni comunque utilizzati per l'attività amministrativa."
      },
      {
        prompt: "Quando l'amministrazione procedente deve controllare una dichiarazione sostitutiva?",
        options: [
          "Soltanto quando il dichiarante chiede espressamente il controllo",
          "Anche a campione, in misura proporzionata al rischio e al beneficio, e nei casi di ragionevole dubbio",
          "Sempre e soltanto prima della protocollazione",
          "Mai, perché la dichiarazione sostitutiva non è verificabile"
        ],
        correct_index: 1,
        explanation: "L'articolo 71, comma 1, prescrive controlli idonei anche a campione, proporzionati al rischio e all'entità del beneficio, nonché nei casi di ragionevole dubbio.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 71, comma 1: controlli idonei, anche a campione, proporzionati al rischio e all'entità del beneficio e nei casi di ragionevole dubbio."
      },
      {
        prompt: "Quale disciplina richiama l'articolo 76 per chi rilascia dichiarazioni mendaci nei casi previsti dal testo unico?",
        options: [
          "Una semplice annotazione interna senza ulteriori conseguenze",
          "La sola rettifica automatica della pratica",
          "La punibilità secondo il codice penale e le leggi speciali in materia",
          "L'annullamento automatico di ogni atto dell'ufficio"
        ],
        correct_index: 2,
        explanation: "L'articolo 76, comma 1, rinvia al codice penale e alle leggi speciali per le dichiarazioni mendaci, la formazione di atti falsi e il loro uso nei casi previsti dal testo unico.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 76, comma 1: conseguenze penali delle dichiarazioni mendaci, della formazione di atti falsi e del loro uso nei casi disciplinati dal testo unico."
      }
    ]
  }],
  finanza: [{
    id: "academy_orientation",
    title: "Dichiarazioni sostitutive e controlli amministrativi",
    scenario: "Durante un'attività d'ufficio viene acquisita una dichiarazione sostitutiva relativa a un procedimento amministrativo. Occorre distinguere la natura della dichiarazione dai controlli successivi, senza anticipare valutazioni non documentate.",
    questions: [
      {
        prompt: "Quale caratteristica identifica la dichiarazione sostitutiva di certificazione?",
        options: [
          "È una dichiarazione orale resa senza sottoscrizione",
          "È sottoscritta dall'interessato e prodotta in sostituzione di un certificato definito dal testo unico",
          "È sempre un verbale redatto da un organo giudiziario",
          "È una copia semplice di qualsiasi documento privato"
        ],
        correct_index: 1,
        explanation: "L'articolo 1, comma 1, lettera g), definisce la dichiarazione sostitutiva di certificazione come documento sottoscritto dall'interessato in sostituzione del certificato indicato alla lettera f).",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 1, comma 1, lett. f) e g): definizione di certificato e di dichiarazione sostitutiva di certificazione sottoscritta dall'interessato."
      },
      {
        prompt: "Quale criterio deve orientare i controlli sulle dichiarazioni sostitutive?",
        options: [
          "La scelta casuale senza considerare il procedimento",
          "La verifica esclusiva di tutte le dichiarazioni prima di ogni attività",
          "L'assenza di controlli quando il modulo è firmato",
          "La proporzione al rischio e all'entità del beneficio, oltre ai casi di ragionevole dubbio"
        ],
        correct_index: 3,
        explanation: "L'articolo 71, comma 1, richiede controlli idonei, anche a campione, calibrati sul rischio e sull'entità del beneficio e nei casi di ragionevole dubbio.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 71, comma 1: criterio di proporzionalità dei controlli rispetto al rischio e all'entità del beneficio, con verifica nei casi di ragionevole dubbio."
      },
      {
        prompt: "Come deve essere qualificata l'esibizione di un atto con dati non più rispondenti a verità?",
        options: [
          "Come uso di un atto falso, secondo l'articolo 76, comma 2",
          "Come semplice errore tipografico in ogni circostanza",
          "Come documento automaticamente valido fino alla scadenza",
          "Come dichiarazione sempre irrilevante per il procedimento"
        ],
        correct_index: 0,
        explanation: "L'articolo 76, comma 2, equipara l'esibizione di un atto contenente dati non più rispondenti a verità all'uso di atto falso.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 76, comma 2: equiparazione dell'esibizione di un atto con dati non più veritieri all'uso di atto falso."
      }
    ]
  }],
  polizia: [{
    id: "academy_orientation",
    title: "Ricezione di istanze e verifica delle dichiarazioni",
    scenario: "Un ufficio riceve un'istanza amministrativa corredata da un documento informatico e da una dichiarazione sostitutiva. L'esercitazione riguarda la classificazione documentale e la gestione delle eventuali irregolarità formali.",
    questions: [
      {
        prompt: "Che cosa indica il testo unico con l'espressione documento informatico?",
        options: [
          "Qualsiasi file immagine, anche privo di rilevanza giuridica",
          "Un documento che esiste soltanto su carta",
          "La rappresentazione informatica di atti, fatti o dati giuridicamente rilevanti",
          "Un messaggio privato non collegato ad alcuna attività amministrativa"
        ],
        correct_index: 2,
        explanation: "L'articolo 1, comma 1, lettera b), definisce il documento informatico come rappresentazione informatica di atti, fatti o dati giuridicamente rilevanti.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 1, comma 1, lett. b): definizione di documento informatico quale rappresentazione di atti, fatti o dati giuridicamente rilevanti."
      },
      {
        prompt: "Se una dichiarazione presenta un'omissione rilevabile d'ufficio che non costituisce falsità, quale passaggio prevede l'articolo 71?",
        options: [
          "La denuncia automatica del dichiarante senza interlocuzione",
          "La comunicazione all'interessato affinché regolarizzi o completi la dichiarazione",
          "La cancellazione immediata di tutta la pratica",
          "La trasformazione dell'omissione in dichiarazione mendace"
        ],
        correct_index: 1,
        explanation: "L'articolo 71, comma 3, prevede che il funzionario dia notizia all'interessato delle irregolarità o omissioni non costituenti falsità, chiedendo regolarizzazione o completamento.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 71, comma 3: comunicazione delle irregolarità o omissioni non costituenti falsità e possibilità di regolarizzare o completare la dichiarazione."
      },
      {
        prompt: "Quale effetto prevede il testo unico per le dichiarazioni sostitutive rese ai sensi degli articoli 46 e 47?",
        options: [
          "Sono considerate come dichiarazioni rese a un soggetto privato",
          "Non hanno mai rilevanza giuridica",
          "Sono equiparate a certificati rilasciati da un tribunale",
          "Sono considerate come fatte a pubblico ufficiale ai fini dell'articolo 76"
        ],
        correct_index: 3,
        explanation: "L'articolo 76, comma 3, stabilisce che le dichiarazioni sostitutive degli articoli 46 e 47 sono considerate come fatte a pubblico ufficiale.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 76, comma 3: qualificazione delle dichiarazioni sostitutive rese ai sensi degli articoli 46 e 47 come fatte a pubblico ufficiale."
      }
    ]
  }],
  esercito: [{
    id: "academy_orientation",
    title: "Gestione del fascicolo amministrativo",
    scenario: "In un ufficio di supporto viene aggiornata una pratica amministrativa del personale. L'esercitazione tratta le definizioni generali del testo unico e i controlli sulle dichiarazioni, senza descrivere procedure operative militari.",
    questions: [
      {
        prompt: "Quali attività compongono la gestione dei documenti secondo il testo unico?",
        options: [
          "Registrazione di protocollo, classificazione, organizzazione, assegnazione e reperimento",
          "Soltanto la stampa e la firma autografa",
          "La pubblicazione integrale di ogni documento ricevuto",
          "La conservazione esclusiva su dispositivi personali"
        ],
        correct_index: 0,
        explanation: "L'articolo 1, comma 1, lettera q), descrive la gestione documentale come insieme di attività di registrazione, classificazione, organizzazione, assegnazione e reperimento.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 1, comma 1, lett. q): attività che costituiscono la gestione dei documenti amministrativi, dalla registrazione di protocollo al reperimento."
      },
      {
        prompt: "I controlli sulle dichiarazioni sostitutive possono essere svolti anche dopo l'erogazione del beneficio?",
        options: [
          "No, perché il procedimento diventa intangibile",
          "Sì, l'articolo 71, comma 1, li contempla anche successivamente all'erogazione",
          "Soltanto se il dichiarante presta un nuovo consenso",
          "Solo su ordine di un'autorità giudiziaria"
        ],
        correct_index: 1,
        explanation: "L'articolo 71, comma 1, consente controlli sulla veridicità delle dichiarazioni anche successivamente all'erogazione dei benefici per i quali sono state rese.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 71, comma 1: controlli sulla veridicità delle dichiarazioni sostitutive anche dopo l'erogazione dei benefici."
      },
      {
        prompt: "Quale riferimento normativo si applica a chi forma o utilizza atti falsi nei casi previsti dal testo unico?",
        options: [
          "Soltanto il regolamento interno dell'ufficio",
          "Una sanzione amministrativa fissa uguale per ogni fattispecie",
          "Il codice penale e le leggi speciali in materia, come richiamati dall'articolo 76",
          "Nessuna conseguenza se l'atto è stato trasmesso in formato digitale"
        ],
        correct_index: 2,
        explanation: "L'articolo 76, comma 1, rinvia al codice penale e alle leggi speciali per chi rilascia dichiarazioni mendaci, forma atti falsi o ne fa uso nei casi previsti.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 76, comma 1: rinvio al codice penale e alle leggi speciali per dichiarazioni mendaci, formazione e uso di atti falsi."
      }
    ]
  }],
  marina: [{
    id: "academy_orientation",
    title: "Protocollo e tracciabilità documentale",
    scenario: "Un ufficio amministrativo riceve una comunicazione e deve assicurare che i documenti siano registrati e rintracciabili. L'esercitazione riguarda le definizioni generali del testo unico, non le procedure di bordo o di navigazione.",
    questions: [
      {
        prompt: "Quale caratteristica deve avere la segnatura di protocollo sull'originale?",
        options: [
          "Può essere modificata liberamente senza lasciare traccia",
          "Deve essere apposta soltanto su una copia informale",
          "Può essere rimossa dopo la lettura del documento",
          "Associa in forma permanente e non modificabile le informazioni riguardanti il documento"
        ],
        correct_index: 3,
        explanation: "L'articolo 1, comma 1, lettera s), definisce la segnatura di protocollo come associazione permanente e non modificabile delle informazioni all'originale.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 1, comma 1, lett. s): segnatura di protocollo associata all'originale in forma permanente e non modificabile."
      },
      {
        prompt: "Con quale modalità l'articolo 71, comma 2, consente di controllare una dichiarazione sostitutiva di certificazione?",
        options: [
          "Consultando direttamente gli archivi dell'amministrazione certificante o chiedendo conferma scritta",
          "Affidandosi esclusivamente a una ricerca sui social network",
          "Richiedendo sempre al cittadino un nuovo certificato cartaceo",
          "Sostituendo il dato con una stima dell'ufficio"
        ],
        correct_index: 0,
        explanation: "L'articolo 71, comma 2, rinvia alle modalità dell'articolo 43: consultazione diretta degli archivi dell'amministrazione certificante oppure richiesta di conferma scritta.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 71, comma 2: controllo delle dichiarazioni sostitutive mediante consultazione degli archivi certificanti o conferma scritta."
      },
      {
        prompt: "Che cosa comporta, ai sensi dell'articolo 76, l'esibizione di un atto con dati non più rispondenti a verità?",
        options: [
          "La sua automatica trasformazione in documento autentico",
          "L'equiparazione all'uso di un atto falso",
          "La sola correzione della data senza ulteriori verifiche",
          "La cancellazione della responsabilità di chi lo esibisce"
        ],
        correct_index: 1,
        explanation: "L'articolo 76, comma 2, equipara l'esibizione di un atto contenente dati non più rispondenti a verità all'uso di atto falso.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 76, comma 2: l'esibizione di un atto contenente dati non più rispondenti a verità equivale all'uso di atto falso."
      }
    ]
  }],
  aeronautica: [{
    id: "academy_orientation",
    title: "Verifica amministrativa delle dichiarazioni",
    scenario: "In un ufficio di supporto viene esaminata una dichiarazione sostitutiva allegata a una pratica. L'esercitazione si limita alle regole generali di controllo e documentazione previste dal testo unico.",
    questions: [
      {
        prompt: "Quale nozione di documento amministrativo adotta il testo unico?",
        options: [
          "Solo gli atti pubblici conservati in formato cartaceo",
          "Esclusivamente i certificati destinati all'esterno",
          "Ogni rappresentazione, comunque formata, del contenuto di atti anche interni utilizzati per l'attività amministrativa",
          "Soltanto i documenti firmati digitalmente da un dirigente"
        ],
        correct_index: 2,
        explanation: "L'articolo 1, comma 1, lettera a), adotta una definizione ampia che comprende le rappresentazioni del contenuto di atti anche interni utilizzati nell'attività amministrativa.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 1, comma 1, lett. a): nozione ampia di documento amministrativo, comprensiva degli atti interni utilizzati per l'attività amministrativa."
      },
      {
        prompt: "Quale condotta è prevista quando sorge un ragionevole dubbio sulla veridicità di una dichiarazione sostitutiva?",
        options: [
          "Ignorare il dubbio se la dichiarazione è sottoscritta",
          "Sostituire il contenuto con una valutazione non documentata",
          "Dichiarare immediatamente accertata la falsità",
          "Effettuare idonei controlli sulla veridicità, secondo l'articolo 71"
        ],
        correct_index: 3,
        explanation: "L'articolo 71, comma 1, prevede idonei controlli sulla veridicità delle dichiarazioni, anche nei casi di ragionevole dubbio.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 71, comma 1: obbligo di idonei controlli sulla veridicità delle dichiarazioni sostitutive anche in presenza di ragionevole dubbio."
      },
      {
        prompt: "Quale trattamento prevede l'articolo 76 per una dichiarazione mendace resa nei casi disciplinati dal testo unico?",
        options: [
          "Il rinvio al codice penale e alle leggi speciali in materia",
          "La validità automatica della dichiarazione fino alla scadenza",
          "La sola archiviazione senza ulteriori conseguenze",
          "Una sanzione pecuniaria identica per tutte le fattispecie"
        ],
        correct_index: 0,
        explanation: "L'articolo 76, comma 1, richiama il codice penale e le leggi speciali per dichiarazioni mendaci, formazione di atti falsi e uso degli stessi nei casi previsti.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0049&atto.dataPubblicazioneGazzetta=2001-02-20&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=0bc3a288-e359-4f92-9694-1da584de723f&tabID=0.7479507688176497&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.P.R. 28 dicembre 2000, n. 445, art. 76, comma 1: rinvio al codice penale e alle leggi speciali per dichiarazioni mendaci, formazione e uso di atti falsi."
      }
    ]
  }]
};
