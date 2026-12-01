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
  },
  {
    id: "road_incident",
    title: "Sinistro stradale in area urbana",
    scenario: "In una strada cittadina si verifica un sinistro con una persona che lamenta lesioni e due veicoli che intralciano parzialmente la circolazione. L'esercitazione riguarda gli obblighi generali e la documentazione della scena.",
    questions: [
      {
        prompt: "Quale obbligo prevede l'articolo 189 del Codice della strada per l'utente coinvolto in un incidente riconducibile al proprio comportamento?",
        options: [
          "Allontanarsi dopo aver comunicato il fatto a un conoscente",
          "Fermarsi e prestare l'assistenza occorrente alle persone eventualmente ferite",
          "Spostare sempre i veicoli prima di verificare le condizioni delle persone",
          "Attendere esclusivamente l'arrivo del proprietario della strada"
        ],
        correct_index: 1,
        explanation: "L'articolo 189, comma 1, impone di fermarsi e prestare l'assistenza occorrente a chi abbia eventualmente subito danni alla persona.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=092G0306&atto.dataPubblicazioneGazzetta=1992-05-18&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=22%2F04%2F2026&generaTabId=true&qId=&tabID=&tipoDettaglio=singolavigenza&title=lbl.dettaglioAtto",
        source_note: "D.Lgs. 30 aprile 1992, n. 285, art. 189, comma 1: obbligo di fermarsi e prestare l'assistenza occorrente alle persone che abbiano subito danni alla persona."
      },
      {
        prompt: "Come devono comportarsi le persone coinvolte rispetto alla sicurezza e alle tracce dell'incidente?",
        options: [
          "Devono ripristinare immediatamente la scena senza valutare la sicurezza",
          "Devono conservare soltanto le fotografie dei veicoli",
          "Devono adottare misure per la sicurezza della circolazione e, se compatibile, evitare modifiche dello stato dei luoghi e dispersione delle tracce",
          "Devono lasciare ogni decisione ai testimoni presenti"
        ],
        correct_index: 2,
        explanation: "L'articolo 189, comma 2, collega la sicurezza della circolazione alla conservazione dello stato dei luoghi e delle tracce, nei limiti della compatibilità con tale esigenza.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=092G0306&atto.dataPubblicazioneGazzetta=1992-05-18&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=22%2F04%2F2026&generaTabId=true&qId=&tabID=&tipoDettaglio=singolavigenza&title=lbl.dettaglioAtto",
        source_note: "D.Lgs. 30 aprile 1992, n. 285, art. 189, comma 2: sicurezza della circolazione e conservazione, ove compatibile, dello stato dei luoghi e delle tracce utili."
      },
      {
        prompt: "In un sinistro con soli danni alle cose, quale criterio indica l'articolo 189 per evitare intralci alla circolazione?",
        options: [
          "I veicoli devono restare sempre nella posizione iniziale, senza eccezioni",
          "La circolazione deve essere interrotta fino al giorno successivo",
          "I conducenti devono attendere una decisione dei testimoni",
          "Ove possibile, va evitato l'intralcio secondo le disposizioni dell'articolo 161, salvaguardando gli eventuali rilievi urgenti"
        ],
        correct_index: 3,
        explanation: "Il comma 3 disciplina i sinistri con soli danni alle cose e fa salva l'esecuzione, con assoluta urgenza, degli eventuali rilievi necessari.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=092G0306&atto.dataPubblicazioneGazzetta=1992-05-18&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=22%2F04%2F2026&generaTabId=true&qId=&tabID=&tipoDettaglio=singolavigenza&title=lbl.dettaglioAtto",
        source_note: "D.Lgs. 30 aprile 1992, n. 285, art. 189, comma 3: evitare per quanto possibile l'intralcio alla circolazione, fatta salva l'esecuzione urgente dei rilievi necessari."
      }
    ]
  },
  {
    id: "station_report",
    title: "Segnalazione di un possibile reato presso una Stazione",
    scenario: "Un cittadino si presenta presso una Stazione dell'Arma e riferisce fatti che potrebbero integrare una notizia di reato. Le informazioni iniziali sono parziali e devono essere distinte dalle valutazioni ancora da verificare.",
    questions: [
      {
        prompt: "Una volta acquisita una notizia di reato, quale obbligo generale prevede l'articolo 347 del codice di procedura penale per la polizia giudiziaria?",
        options: [
          "Riferire senza ritardo al pubblico ministero, per iscritto, gli elementi essenziali del fatto e gli elementi raccolti",
          "Attendere sempre la conclusione di ogni accertamento prima di informare il pubblico ministero",
          "Comunicare il fatto soltanto all'amministrazione comunale",
          "Pubblicare una sintesi della segnalazione per raccogliere commenti"
        ],
        correct_index: 0,
        explanation: "L'articolo 347, comma 1, stabilisce che la polizia giudiziaria riferisca senza ritardo al pubblico ministero gli elementi essenziali, le fonti di prova e le attività compiute.",
        source_url: "https://www.normattiva.it/eli/id/1988/10/24/088G0492/CONSOLIDATED/",
        source_note: "D.P.R. 22 settembre 1988, n. 447, codice di procedura penale, art. 347, comma 1: comunicazione senza ritardo al pubblico ministero degli elementi essenziali, delle fonti di prova e delle attività svolte."
      },
      {
        prompt: "Quali elementi devono accompagnare la comunicazione scritta al pubblico ministero ai sensi dell'articolo 347, comma 1?",
        options: [
          "Soltanto il nome della persona indicata dal segnalante",
          "Gli elementi essenziali del fatto, le fonti di prova, le attività compiute e la relativa documentazione",
          "Una valutazione definitiva della responsabilità penale",
          "Esclusivamente una descrizione informale priva di allegati"
        ],
        correct_index: 1,
        explanation: "La norma richiede gli elementi essenziali del fatto, le fonti di prova e le attività compiute, con trasmissione della relativa documentazione.",
        source_url: "https://www.normattiva.it/eli/id/1988/10/24/088G0492/CONSOLIDATED/",
        source_note: "D.P.R. 22 settembre 1988, n. 447, codice di procedura penale, art. 347, comma 1: contenuti essenziali e documentazione della comunicazione della notizia di reato."
      },
      {
        prompt: "Quali informazioni identificative devono essere comunicate quando disponibili secondo l'articolo 347, comma 2?",
        options: [
          "Soltanto il recapito telefonico del segnalante",
          "Le generalità, il domicilio e gli altri elementi utili a identificare la persona indagata, la persona offesa e chi può riferire circostanze rilevanti",
          "Esclusivamente il luogo di nascita dei testimoni",
          "I dati personali di ogni residente della zona"
        ],
        correct_index: 1,
        explanation: "Il comma 2 indica le generalità, il domicilio e quanto altro possa servire all'identificazione dei soggetti indicati dalla norma.",
        source_url: "https://www.normattiva.it/eli/id/1988/10/24/088G0492/CONSOLIDATED/",
        source_note: "D.P.R. 22 settembre 1988, n. 447, codice di procedura penale, art. 347, comma 2: generalità, domicilio e dati identificativi pertinenti delle persone indicate dalla disposizione."
      }
    ]
  },
  {
    id: "territorial_presence",
    title: "Segnalazioni in un quartiere commerciale",
    scenario: "In un quartiere con negozi, fermate del trasporto pubblico e abitazioni vengono segnalati episodi ripetuti di danneggiamento. L'esercitazione riguarda il ruolo generale dell'organizzazione territoriale e la raccolta ordinata delle informazioni.",
    questions: [
      {
        prompt: "Quale responsabilità è attribuita direttamente alle Stazioni dell'Arma nell'organizzazione territoriale?",
        options: [
          "La direzione di tutti gli uffici giudiziari della provincia",
          "La responsabilità diretta del controllo del territorio e delle connesse attività istituzionali",
          "La gestione delle autorizzazioni commerciali comunali",
          "La sostituzione delle competenze di ogni altra amministrazione"
        ],
        correct_index: 1,
        explanation: "La pagina istituzionale dell'Arma descrive le Stazioni come presidi di base cui compete la responsabilità diretta del controllo del territorio e delle attività istituzionali connesse.",
        source_url: "https://www.carabinieri.it/chi-siamo/oggi/organizzazione/territoriale",
        source_note: "Arma dei Carabinieri, Organizzazione territoriale: ruolo delle Stazioni e delle Tenenze nel controllo del territorio e nelle attività istituzionali di competenza."
      },
      {
        prompt: "Quale funzione svolgono i Comandi Provinciali secondo la descrizione istituzionale dell'organizzazione territoriale?",
        options: [
          "Rilasciano direttamente tutte le licenze commerciali del territorio",
          "Gestiscono esclusivamente l'addestramento nazionale",
          "Curano l'analisi e il raccordo delle attività di competenza nella provincia",
          "Sostituiscono le autorità giudiziarie nelle decisioni processuali"
        ],
        correct_index: 2,
        explanation: "La descrizione istituzionale attribuisce ai Comandi Provinciali responsabilità di analisi e raccordo delle attività di competenza nella provincia.",
        source_url: "https://www.carabinieri.it/chi-siamo/oggi/organizzazione/territoriale",
        source_note: "Arma dei Carabinieri, Organizzazione territoriale: responsabilità dei Comandi Provinciali nell'analisi e nel raccordo delle attività provinciali."
      },
      {
        prompt: "Quale servizio è indicato dall'Arma come garantito dai Nuclei Operativi e Radiomobili?",
        options: [
          "Il rilascio delle certificazioni tributarie",
          "La gestione degli orari di apertura degli esercizi pubblici",
          "Il coordinamento dei tribunali locali",
          "Il pronto intervento nell'arco delle 24 ore"
        ],
        correct_index: 3,
        explanation: "La pagina ufficiale dell'organizzazione territoriale indica che i Nuclei Operativi e Radiomobili garantiscono il pronto intervento nelle 24 ore.",
        source_url: "https://www.carabinieri.it/chi-siamo/oggi/organizzazione/territoriale",
        source_note: "Arma dei Carabinieri, Organizzazione territoriale: funzione dei Nuclei Operativi e Radiomobili nel garantire il pronto intervento nelle 24 ore."
      }
    ]
  }
  ],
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
  },
  {
    id: "retail_documentation",
    title: "Verifica documentale in un esercizio commerciale",
    scenario: "Durante un controllo didattico in un negozio aperto al pubblico viene chiesto di distinguere la disciplina della fatturazione dalle operazioni per le quali il testo IVA prevede regole particolari per il commercio al minuto.",
    questions: [
      {
        prompt: "Secondo l'articolo 22 del D.P.R. 633/1972, quando non è obbligatoria la fattura per le cessioni di beni effettuate da commercianti al minuto nei locali aperti al pubblico?",
        options: [
          "In ogni cessione, anche quando il cliente richiede tempestivamente la fattura",
          "Soltanto per le vendite effettuate a soggetti residenti all'estero",
          "Quando la fattura non è richiesta dal cliente non oltre il momento di effettuazione dell'operazione",
          "Soltanto quando il pagamento avviene in contanti"
        ],
        correct_index: 2,
        explanation: "L'articolo 22 prevede l'esonero dall'obbligo di fattura per le cessioni al minuto indicate, salvo che il cliente la richieda non oltre il momento di effettuazione dell'operazione.",
        source_url: "https://def.giustiziatributaria.gov.it/DocTribFrontend/executePrintArticolo.do?codiceOrdinamento=0000000000000220000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000&id=%7BF90CEB35-D64F-44E4-A96E-E15E56261CB3%7D&idAttoNormativo=%7B75A4827C-3766-4ECC-9C45-00C8D6CDC552%7D#page=1",
        source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 22: disciplina dell'obbligo di fatturazione per il commercio al minuto e delle ipotesi in cui il cliente richiede la fattura."
      },
      {
        prompt: "Se il cliente richiede la fattura non oltre il momento di effettuazione della vendita al minuto, quale regola si applica?",
        options: [
          "La fattura deve essere emessa secondo la disciplina prevista, nonostante la regola generale di esonero per la vendita al minuto",
          "La richiesta del cliente è sempre irrilevante",
          "Il negoziante può sostituire la fattura con una dichiarazione verbale",
          "La fattura può essere emessa soltanto dopo un'autorizzazione del Comune"
        ],
        correct_index: 0,
        explanation: "La previsione dell'articolo 22 fa salva la richiesta del cliente presentata entro il momento indicato dalla norma.",
        source_url: "https://def.giustiziatributaria.gov.it/DocTribFrontend/executePrintArticolo.do?codiceOrdinamento=0000000000000220000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000&id=%7BF90CEB35-D64F-44E4-A96E-E15E56261CB3%7D&idAttoNormativo=%7B75A4827C-3766-4ECC-9C45-00C8D6CDC552%7D#page=1",
        source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 22: la fattura per le cessioni al minuto è dovuta quando richiesta dal cliente non oltre il momento di effettuazione dell'operazione."
      },
      {
        prompt: "La regola dell'articolo 22 costituisce un esonero generalizzato da ogni obbligo documentale per qualsiasi attività economica?",
        options: [
          "Sì, per qualunque operazione svolta da qualsiasi impresa",
          "No, riguarda le categorie di operazioni elencate dalla norma e resta soggetta alle condizioni previste",
          "Sì, purché il pagamento sia elettronico",
          "No, perché l'articolo 22 disciplina soltanto le esportazioni"
        ],
        correct_index: 1,
        explanation: "L'articolo 22 elenca specifiche cessioni e prestazioni e non introduce un'esenzione universale per tutte le operazioni economiche.",
        source_url: "https://def.giustiziatributaria.gov.it/DocTribFrontend/executePrintArticolo.do?codiceOrdinamento=0000000000000220000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000&id=%7BF90CEB35-D64F-44E4-A96E-E15E56261CB3%7D&idAttoNormativo=%7B75A4827C-3766-4ECC-9C45-00C8D6CDC552%7D#page=1",
        source_note: "D.P.R. 26 ottobre 1972, n. 633, art. 22: ambito circoscritto delle operazioni di commercio al minuto e delle attività assimilate."
      }
    ]
  },
  {
    id: "economic_financial_scope",
    title: "Scostamento nei registri di un'impresa",
    scenario: "In una sede aziendale viene segnalata una differenza tra un riepilogo interno e alcuni documenti contabili. L'esercitazione riguarda la competenza generale economico-finanziaria della Guardia di Finanza e la necessità di fondare ogni valutazione su riscontri.",
    questions: [
      {
        prompt: "Quale competenza generale attribuisce al Corpo della Guardia di Finanza l'articolo 1 del D.Lgs. 68/2001?",
        options: [
          "La gestione ordinaria dei bilanci di tutte le imprese private",
          "La competenza generale in materia economica e finanziaria, sulla base delle prerogative conferite dalla legge",
          "Il rilascio delle autorizzazioni commerciali comunali",
          "La sostituzione degli organi di amministrazione delle società"
        ],
        correct_index: 1,
        explanation: "L'articolo 1 definisce la Guardia di Finanza forza di polizia ad ordinamento militare con competenza generale economico-finanziaria fondata sulle prerogative di legge.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0124&atto.dataPubblicazioneGazzetta=2001-03-26&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=&tabID=&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.Lgs. 19 marzo 2001, n. 68, art. 1: natura della Guardia di Finanza e competenza generale in materia economica e finanziaria secondo le prerogative conferite dalla legge."
      },
      {
        prompt: "A quale finalità di interesse pubblico è collegato l'esercizio delle funzioni di polizia economica e finanziaria richiamato dal D.Lgs. 68/2001?",
        options: [
          "Alla tutela esclusiva dei patrimoni privati dei soci",
          "Alla gestione delle controversie commerciali tra imprese",
          "Alla tutela del bilancio dello Stato e dell'Unione europea",
          "Alla definizione dei prezzi al dettaglio"
        ],
        correct_index: 2,
        explanation: "Il decreto richiama l'esercizio delle funzioni di polizia economica e finanziaria a tutela del bilancio dello Stato e dell'Unione europea.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0124&atto.dataPubblicazioneGazzetta=2001-03-26&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=&tabID=&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.Lgs. 19 marzo 2001, n. 68, premesse e art. 1: funzioni di polizia economica e finanziaria dirette alla tutela del bilancio dello Stato e dell'Unione europea."
      },
      {
        prompt: "Come qualifica l'articolo 1 del D.Lgs. 68/2001 la Guardia di Finanza?",
        options: [
          "Come amministrazione civile priva di funzioni di polizia",
          "Come autorità incaricata esclusivamente del rilascio di licenze",
          "Come forza di polizia ad ordinamento militare con competenza generale economico-finanziaria secondo le prerogative di legge",
          "Come organo di gestione dei bilanci delle imprese"
        ],
        correct_index: 2,
        explanation: "L'articolo 1 definisce il Corpo forza di polizia ad ordinamento militare e collega la competenza economico-finanziaria alle prerogative conferite dalla legge.",
        source_url: "https://www.normattiva.it/atto/caricaDettaglioAtto?atto.codiceRedazionale=001G0124&atto.dataPubblicazioneGazzetta=2001-03-26&bloccoAggiornamentoBreadCrumb=true&classica=true&dataVigenza=&generaTabId=true&qId=&tabID=&tipoDettaglio=vigente&title=lbl.dettaglioAtto",
        source_note: "D.Lgs. 19 marzo 2001, n. 68, art. 1, comma 1: natura del Corpo quale forza di polizia ad ordinamento militare e competenza generale economico-finanziaria sulla base delle prerogative di legge."
      }
    ]
  },
  {
    id: "port_assistance",
    title: "Segnalazione in un'area portuale",
    scenario: "In prossimità di un porto viene segnalata una situazione che richiede assistenza e una comunicazione agli organi competenti. L'esercitazione riguarda i compiti generali di vigilanza marittima e supporto, senza simulare procedure di soccorso riservate.",
    questions: [
      {
        prompt: "Quale attività marittima è espressamente compresa tra i compiti indicati dall'articolo 1 della legge 189/1959 per la Guardia di Finanza?",
        options: [
          "La gestione amministrativa di tutti i porti commerciali",
          "La vigilanza in mare per fini di polizia finanziaria",
          "Il rilascio delle patenti nautiche da diporto",
          "La direzione generale del traffico mercantile"
        ],
        correct_index: 1,
        explanation: "L'articolo 1 della legge 189/1959 include la vigilanza in mare per fini di polizia finanziaria tra i compiti del Corpo.",
        source_url: "https://www.normattiva.it/eli/id/1959/04/24/059U0189/CONSOLIDATED/20260425",
        source_note: "Legge 23 aprile 1959, n. 189, art. 1: vigilanza in mare per fini di polizia finanziaria tra i compiti istituzionali della Guardia di Finanza."
      },
      {
        prompt: "Quali ulteriori attività marittime sono menzionate dall'articolo 1 della legge 189/1959?",
        options: [
          "Polizia marittima, assistenza e segnalazione, nei termini previsti dalla norma",
          "Controllo esclusivo dei registri delle navi da diporto",
          "Gestione delle concessioni demaniali portuali",
          "Certificazione tecnica di tutte le imbarcazioni"
        ],
        correct_index: 0,
        explanation: "La disposizione contempla anche il concorso a servizi di polizia marittima, assistenza e segnalazione.",
        source_url: "https://www.normattiva.it/eli/id/1959/04/24/059U0189/CONSOLIDATED/20260425",
        source_note: "Legge 23 aprile 1959, n. 189, art. 1: concorso ai servizi di polizia marittima, assistenza e segnalazione."
      },
      {
        prompt: "Quale ulteriore ambito di vigilanza è menzionato dall'articolo 1 della legge 189/1959?",
        options: [
          "La vigilanza generale su ogni attività edilizia comunale",
          "Il controllo delle tariffe dei trasporti pubblici locali",
          "La vigilanza, nei limiti stabiliti dalle singole leggi, sull'osservanza delle disposizioni di interesse politico-economico",
          "La gestione delle autorizzazioni per la pesca sportiva"
        ],
        correct_index: 2,
        explanation: "La legge richiama la vigilanza sull'osservanza delle disposizioni di interesse politico-economico entro i limiti stabiliti dalle singole leggi.",
        source_url: "https://www.normattiva.it/eli/id/1959/04/24/059U0189/CONSOLIDATED/20260425",
        source_note: "Legge 23 aprile 1959, n. 189, art. 1: vigilanza sull'osservanza delle disposizioni di interesse politico-economico nei limiti stabiliti dalle singole leggi."
      }
    ]
  }
  ],

};
