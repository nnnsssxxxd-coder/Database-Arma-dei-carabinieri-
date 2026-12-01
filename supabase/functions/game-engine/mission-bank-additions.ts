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

};
