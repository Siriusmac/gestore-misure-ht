# PQA820 — approfondimento statico con REA e Ghidra

Sessione del 7–8 dicembre 2026. Ambito: incertezze del decoder v0.2.0, sul solo installer TopView 2.3.2.3 già estratto. Nessuna modifica al decoder e nessuna nuova configurazione dichiarata compatibile.

Seguito dell'8 dicembre: [consumatori .NET, FFFF00 e dpf](NET-consumers.md). Verificati il filtro dei dpf negativi nell'analisi energetica, i riepiloghi ricalcolati dagli Avg e il valore −1 generato quando non vi sono campioni ammessi. La semplice tabella dei record e il riepilogo energetico hanno percorsi diversi.

## Metodo e confini

Usati REA **7.0.0**, Ghidra **12.2**, JDK Temurin **25.0.5.1+2 ARM64** e Node **24.22.3**. Acquisizione dagli archivi ufficiali: integrità SHA-512 del pacchetto REA confrontata con npm; SHA-256 di Ghidra confrontato con i metadati della release GitHub; SHA-256 del JDK confrontato con i metadati Adoptium. Le dipendenze REA sono state installate con `--ignore-scripts`. Nessuna registrazione MCP o modifica alla configurazione Codex.

L'archivio Ghidra non conteneva il decompilatore macOS ARM64. Compilato il target `ghidra_opt` dai sorgenti C++ inclusi, con Apple clang, `-O2 -arch arm64`; il controllo `rea doctor --provider ghidra` ha confermato versione, JDK e architettura. Il suo stato relativo al provider è positivo; le integrazioni facoltative non installate non sono considerate pronte.

REA ha letto staticamente l'assembly .NET e richiesto a Ghidra quattro dossier della DLL. Non sono stati avviati installer, TopView, DLL, Wine, Mono, CLR sul bersaglio, debugger o strumenti di osservazione in esecuzione. Compilazione e avvio riguardano esclusivamente gli strumenti di analisi.

Materiali proprietari, registrazioni, tabelle estratte, pseudocodice, disassemblati e report dettagliati restano **fuori dal repository**, in `/private/tmp/ht-topview-static` e `/private/tmp/ht-rea-static`. Le cartelle sono temporanee. Nel repository sono riportati soltanto riscontri del formato, riferimenti al codice e risultati aggregati.

Identità dei binari esaminati, SHA-256:

- Topview.exe: `2f7c05619f865ddbc4ab96e619befc8dc7a43cb03c8003750644f3e0f17ba0e4`.
- HTRecordings.dll: `80657b93d7d6fe512f09163066e121b4298d9fbb6e47b562a78178f636b79401`.

Token, RVA e indirizzi riportati valgono solo per questi binari. La base preferita della DLL è `0x11000000`; gli indirizzi completi Ghidra vanno distinti dagli RVA.

## Riscontri verificati

### Conversione numerica: conferma limitata al percorso nativo

Il dossier REA/Ghidra della funzione all'indirizzo `0x11009D40` conferma, mediante confronto con le istruzioni, lo scambio dei due byte di mantissa e il trattamento come VB Integer signed (`VT_I2`). La selezione dell'esponente tratta i byte oltre 127 come negativi; seguono potenza di dieci, moltiplicazione e conversione float32 (`__vbaR4Var`, indirizzo `0x11009E97`). La formula signed della v0.2.0 resta sostenuta.

**Nella routine numerica esaminata non è stato trovato un ramo che riconosca FFFF00 come valore mancante.** Applicando la formula, tale sequenza produce −1. Questo è un riscontro sulla conversione, non la prova che il valore sia una misura valida né che altri livelli del software non lo trattino diversamente.

Il wrapper .NET `HTData.Convert_3Bytes_SPF_To_Float`, MethodDef 13831, token `0x06003607`, RVA `0x2303BC`, mantiene invece la conversione unsigned già individuata. REA ne conferma le istruzioni e la chiamata al convertitore UShort. Non sostituire la formula del percorso nativo con quella di questo helper sulla sola base del nome simile.

### Il valore −1 non identifica da solo una sentinella

REA individua in `HTData.LoadRecordingData`, MethodDef 13794, token `0x060035E2`, un percorso di importazione tramite `DbDataReader.GetValue`: in caso di eccezione durante l'assegnazione della cella, il gestore scrive −1 nella DataRow. Coordinate CIL REA: `GetValue` a `IL_162F`, assegnazione ordinaria a `IL_1634`, ramo catch da `IL_163D`, costante −1 a `IL_1646` e assegnazione di ripiego a `IL_164C`. I precedenti dump dncil includono i 12 byte dell'header del metodo: i loro offset sono maggiori di `0x0C`.

Questo dimostra una rappresentazione di ripiego nel software. **Non dimostra** che lo strumento scriva FFFF00 per lo stesso motivo, né che tutti i −1 visualizzati da TopView provengano dai byte FFFF00. Il marcatore resta candidato, conservato con valore e stato nei CSV.

### Canali ausiliari nascosti per PQA820

La inizializzazione statica di `HTData`, MethodDef 13839, token `0x0600360F`, crea la raccolta `instrumentsWithHidenChannels`. REA identifica il riferimento al campo dati `0x04001CBC`; la lettura indipendente della relativa FieldRVA conferma che la raccolta comprende l'identificatore di tipo **96**, associato a PQA820 nel database strumenti.

Nel metodo `LoadRecordingData`, il codice costruisce i nomi `I_bat` e `V_bat`, verifica l'appartenenza a quella raccolta e, per i canali presenti, rimuove sia la selezione sia la colonna da `RecordingPeriods`. Ancore REA: lettura della raccolta a `IL_1712`, `Contains` a `IL_172D`, rimozione della selezione a `IL_1789`, rimozione della colonna a `IL_179B`. La tabella di interfaccia estratta esternamente ha inoltre `MeasUnit` vuota per entrambi i codici.

È verificata la scelta di TopView di nasconderli nel percorso osservato. Rimangono **sconosciuti** unità, scala, significato operativo e affidabilità dei due campi della registrazione. Il loro nome non autorizza a presentarli come volt o ampere della batteria. La webapp conserva i due campi con l'incertezza già visibile.

### Estremi: gli scarti esistono nei valori codificati

Ripetuto il controllo del campione con `decimal.Decimal`: mantissa signed e potenze di dieci intere, senza aritmetica binaria float. Esclusa soltanto la sequenza candidata FFFF00, come nel controllo precedente; questa esclusione resta una scelta di analisi.

| Canale strutturale | Triple confrontabili | Eccezioni | Riscontro aggregato |
| --- | ---: | ---: | --- |
| freq | 1.880 | 82 | Tutte hanno Avg inferiore a Min = Max di 0,01 Hz |
| dpfti+ | 1.216 | 661 | Tutte hanno Min = Max = 1 e Avg inferiore; scarto 0,001–0,010 |
| dpftc+ | 720 | 233 | Tutte hanno Min = Max = 1 e Avg inferiore; scarto 0,001–0,010 |

Nei tre insiemi non ci sono casi con Min maggiore di Max, né valori negativi nelle triple in eccezione. Quindi queste specifiche eccezioni non sono causate dall'aritmetica JavaScript né dal solo trattamento signed/unsigned di valori negativi. L'eventuale arrotondamento o altra elaborazione **prima della scrittura del file** non è stato verificato.

Le coordinate dei canali sono quelle della mappatura strutturale attuale; manca ancora il confronto con un export TopView. Gli scarti non autorizzano a cambiare l'ordine dei campi.

### Percorso dei metadati e tempi

Il dossier della routine DLL a `0x11004030` conferma la query dei canali fisici con `Virtual Is Null` e ordinamento `PhisicalOrdinal`. Quello a `0x11009160` conferma la ricostruzione temporale per indice di riga e periodo. La routine a `0x11006150` contiene elaborazioni dei canali virtuali: la loro presenza non basta a spiegare gli estremi dei canali fisici freq/dpf.

Nei percorsi esaminati non è stata individuata una correzione specifica freq/dpf o una regola di riordinamento degli estremi. La ricerca è circoscritta a queste routine; non è una dimostrazione di assenza nell'intero software o firmware. Nessun nuovo riscontro su fuso orario, sincronizzazione dell'orologio o accuratezza metrologica.

## Ipotesi supportate e ipotesi non validate

| Questione | Stato dell'evidenza | Conseguenza |
| --- | --- | --- |
| FFFF00 rappresenta spesso un campo indisponibile | Ipotesi sostenuta dalla distribuzione nel campione; riconoscimento esplicito non trovato nella conversione | Mantenere valore e stato candidato nei CSV |
| I due ausiliari non sono misure di batteria utilizzabili direttamente | La scelta di nasconderli e l'unità vuota sostengono prudenza; semantica non dimostrata | Nessuna unità o scala aggiunta |
| Estremi dpf a 1 sono valori convenzionali/non aggiornati | Compatibile con gli aggregati; nessuna assegnazione specifica identificata | Ipotesi non validata, nessuna sostituzione con null o con la media |
| Gli scarti freq dipendono da quantizzazione/calcolo nello strumento | Compatibile con uno scarto di un centesimo; firmware non analizzato | Causa sconosciuta, nessuna tolleranza usata per cancellare l'anomalia |
| Segni P/Q e condizioni induttivo/capacitivo hanno una convenzione specifica | Nomi dei metadati insufficienti a provare polarità e quadranti | Convenzioni ancora da validare |

## Limiti di REA/Ghidra osservati

Ghidra produce pseudocodice, ma le convenzioni VB6 e le chiamate COM indirette non sono ricostruite integralmente. Per esempio, la funzione numerica è presentata con ritorno `void`, mentre il disassemblato mostra il risultato float e il relativo epilogo VB6. I corpi recuperati sono non contigui: non trattare il solo pseudocodice come sorgente equivalente.

I quattro dossier segnalano il raggiungimento del limite delle operazioni del flusso di valori (`max_operations`); quella vista è parziale. Le chiamate indirette senza destinazione risolta non diventano archi verificati. Non è stato completato un grafo di chiamata dell'intero programma e non è stata ricostruita una specifica generale HT.

## Riproduzione e seguito

La cartella esterna `/private/tmp/ht-rea-static` contiene `analysis-manifest.json`, le identità degli archivi, il log della compilazione, i risultati `doctor`, i dossier `native-*.json`, l'evidenza .NET `managed-htdata.json`, il controllo `extrema-exact.json` e lo script locale `check-extrema.py`. Il manifest registra gli hash dei bersagli e dei risultati. Nessun risultato completo va copiato nel repository.

Il wrapper locale `rea-local` imposta JDK, installazione Ghidra e cartella checkpoint. Esempi di analisi statica:

```sh
/private/tmp/ht-rea-static/rea-local inspect-managed-artifact \
  /private/tmp/ht-topview-static/extracted/app/Topview.exe --json
/private/tmp/ht-rea-static/rea-local function \
  /private/tmp/ht-topview-static/extracted/app/HTRecordings.dll \
  0x11009d40 --provider ghidra --detail complete --json
```

I risultati dettagliati vanno rediretti fuori dal checkout. L'esistenza dei checkpoint non dimostra da sola il loro ripristino: i dossier di questa sessione riportano `initial-analysis`.

Prossime prove utili: seguire i consumatori delle celle nel codice gestito per una gestione esplicita dei mancanti; verificare se i due dpf totali hanno estremi definiti dalla documentazione dello strumento; confrontare un export TopView e altre registrazioni. L'esecuzione di TopView e DLL resta fuori dall'ambito autorizzato di questa ricerca.

Riferimenti degli strumenti: [REA](https://github.com/morluto/rea), [target supportati](https://github.com/morluto/rea/blob/main/docs/reference/supported-targets.md), [Ghidra 12.2](https://github.com/NationalSecurityAgency/ghidra/releases/tag/Ghidra_12.2_build). Non sono fonti ufficiali del formato HT.
