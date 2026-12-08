# PQA820 — consumatori .NET, FFFF00 e dpf

Ricerca statica dell'8 dicembre 2026, successiva al [rapporto REA/Ghidra](REA-Ghidra-findings.md). `FFFF00` indica la sequenza esadecimale FF FF 00, con due zeri finali. Il decoder della webapp resta invariato.

Seguito: [origine degli estremi e binding del grafico](dpf-origin-and-chart-binding.md). La traccia C1Chart è stata estesa al convertitore Single/double; −1 viene conservato nel ramo numerico. Verificate anche le sei serie di fase e i percorsi gestiti di salvataggio, con limiti espliciti sulla provenienza del campione.

## Ambito e metodo

Esaminato lo stesso Topview.exe 2.3.2.3: SHA-256 `2f7c05619f865ddbc4ab96e619befc8dc7a43cb03c8003750644f3e0f17ba0e4`. Usati REA 7.0.0 e i parser locali dnfile/dncil, senza caricare l'assembly in un CLR e senza eseguire installer, TopView o DLL. Nessuna osservazione in esecuzione viene dichiarata.

La ricognizione dncil ha decodificato i 13.323 metodi con RVA non nullo fra 13.872 MethodDef dichiarati. Questo è un inventario del codice presente, non una dimostrazione di raggiungibilità o di copertura semantica. Cercati nomi/litterali dpf, accessi a RecordingPeriods, costanti negative, controlli di null/NaN e configurazione del grafico. Le ricerche testuali servono a scegliere i metodi; i risultati sotto derivano dall'esame delle relative istruzioni.

REA ha prodotto evidenze per quattro tipi selezionati, 295 metodi, con copertura dichiarata completa per quella selezione. Per gli otto metodi principali sono stati confrontati tutti gli offset e gli opcode REA con dncil: concordanti, nessuna istruzione troncata. Verificati anche 18 punti specifici di chiamata/assegnazione. Le coordinate CIL seguenti escludono l'header del metodo.

Gli indici, i disassemblati completi, le risorse estratte e i report reali sono conservati soltanto in `/private/tmp/ht-rea-static`, fuori dal repository. Nessuna tabella proprietaria o registrazione è stata aggiunta al progetto.

## Evidenze: tabella, grafico ed export delle registrazioni

| Passaggio | Riscontro statico | Coordinate |
| --- | --- | --- |
| Apertura del grafico | `FrmAnalisysPeriod.ShowGrandezze` passa RecordingPeriods al setter ChartDataSource | MethodDef 204, token `0x060000CC`, `IL_00CE–00D3` |
| Collegamento dei dati | Il setter inoltra il DataSource al controllo C1Chart | MethodDef 10690, token `0x060029C2`, `IL_0008` |
| Selezione delle serie | `UpdateScopeDataSet` assegna i nomi dei campi X/Y alle serie dei due gruppi del grafico | MethodDef 10669, token `0x060029AD`, `IL_0028`, `0055`, `0082`, `00AF` |
| Tabella dei canali selezionati | `InitializeDataGridView` legge la cella RecordingPeriods per nome, la converte con ToString e la assegna alla tabella di export | MethodDef 10733, token `0x060029ED`, `IL_0131–013B` |
| Export Excel | `ExportDataSelectedChannels` prepara la tabella e chiama SaveSheet; SaveSheet copia le celle della griglia in XLCell.Value | MethodDef 10716/10717, token `0x060029DC/29DD`; copia a `IL_021A–021F` di 10717 |

In questi metodi non è presente una regola numerica del tipo «se −1, rendi mancante», né una correzione specifica delle triple dpf. In particolare, la copia verso l'export usa il valore della cella, non i byte originali del PER. Il formato e l'aspetto finali possono dipendere dalla griglia e dalla libreria Excel.

### Configurazione persistita del grafico

Letta staticamente la risorsa `UserScopeUI.frmRegAnalisys.resources`, formato .resources versione 2. Le due stringhe PropBag dei grafici sono state estratte rispettando tipo, offset e lunghezza codificata a 7 bit, poi analizzate come XML: 3.267 e 2.681 byte. Nessun oggetto .NET serializzato è stato deserializzato.

Nei due XML non risultano dichiarazioni esplicite Hole/Null/NaN/EmptyValue che assegnino a −1 il significato di buco nel grafico. Anche la ricognizione delle chiamate CIL non ha individuato un setter Hole nel programma TopView esaminato.

### Controllo statico del valore Hole nella libreria inclusa

Estratta dall'installer, senza eseguirla, anche `C1.Win.C1Chart.2.dll`, assembly versione **2.0.20073.17282**, corrispondente al riferimento del controllo nella risorsa. SHA-256 `16a284d7b62a5aab4d943f5a1fd30a7db63cc51cd7692775dcb9dfb4424ecb55`. La DLL e tutte le evidenze restano fuori dal repository.

REA e dncil confermano che i due costruttori `ChartData` inizializzano il campo usato da Hole al valore **3,4028234663852886 × 10³⁸**, pari a Single.MaxValue rappresentato come double: MethodDef 3154/3155, token `0x06000C52/C53`, `IL_0001–000A`. Le funzioni `IsHole(float)` e `IsHole(double)`, MethodDef 3172/3173, token `0x06000C64/C65`, riconoscono NaN, infinito oppure uguaglianza con il campo Hole. Non contengono una regola generale «ogni negativo è mancante». Anche i costruttori del serializer inizializzano il relativo valore allo stesso numero.

**−1 non coincide con il Hole predefinito di quella libreria.** Insieme alla mancanza di un override individuato nelle risorse e nelle chiamate TopView, ciò non sostiene l'ipotesi che FFFF00 venga automaticamente omesso dal grafico per quel meccanismo. Non è stato seguito l'intero percorso di binding/rendering: clipping degli assi, viste, configurazioni caricate e aspetto visivo finale non sono verificati. Non dichiarare che TopView disegni necessariamente ogni −1.

Token e RVA della DLL C1 sono coordinate del suo assembly, distinte da quelle di Topview.exe.

Confrontati anche i sei metodi C1Chart principali (due costruttori, due IsHole, getter e setter Hole): tutti gli offset/opcode concordano fra REA e dncil, senza istruzioni troncate. Il confronto verifica la lettura del codice, non l'esecuzione delle funzioni.

## Evidenze nuove: trattamento dei dpf nell'analisi energetica

Il percorso `frmEnergyConsumptions.FillRecordingTable`, MethodDef 12916, token `0x06003274`, RVA `0x1F3E78`, è distinto dalla semplice visualizzazione delle registrazioni.

### Selezione e dati utilizzati

Il metodo seleziona righe da RecordingPeriods tramite un intervallo temporale (`DataTable.Select`, `IL_0063`) e legge i valori dalla riga sorgente. I risultati vengono scritti nelle righe della tabella di riepilogo fornita come argomento, non nelle righe sorgenti.

Il costruttore della stessa finestra, MethodDef 12889, token `0x06003259`, inizializza la mappa ChannelsID. Per esempio, per dpfti+ associa indice 0 ad Avg, 1 a Min e 2 a Max (`IL_0977`, `0985`, `0993`). Analoga mappa per dpftc+ e le altre combinazioni.

### Negativi esclusi, senza confronto con FFFF00

Nel ramo per i nomi che iniziano con `d`, il codice controlla la colonna di indice 0, cioè **Avg**. Un valore negativo salta l'aggiornamento dei contatori e del riepilogo di quel canale. Punti principali: riconoscimento del prefisso a `IL_03B5–03BA`, valore a `IL_03D0–03D5`, confronto con zero a `IL_03DA–03DF`, salto a `IL_03E8`.

Questa regola esclude −1, ma **non riconosce specificamente FFFF00** e non confronta i tre byte. Il consumatore ha già ricevuto numeri. Il confronto `clt.un` esclude anche il caso non ordinato; ciò non definisce una sentinella binaria.

Controllo aggregato sul solo campione disponibile:

| Colonna Avg | Record | Avg negativi | Avg con byte FFFF00 | Altri Avg negativi |
| --- | ---: | ---: | ---: | ---: |
| dpfti+ | 1.880 | 664 | 664 | 0 |
| dpftc+ | 1.880 | 1.160 | 1.160 | 0 |

Nei record con Avg non negativo non sono stati trovati estremi con FFFF00 per questi due canali. Applicando il predicato individuato nel codice ai numeri del campione, verrebbero pertanto esclusi gli stessi Avg candidati. È un confronto statico/indipendente, **non un risultato ottenuto eseguendo TopView**. Non generalizzarlo ad altri canali o configurazioni.

### Riepiloghi ricalcolati dalle medie

Per i valori ammessi, il metodo incrementa un contatore specifico e accumula l'arcocoseno di `min(Avg, 1)` (`IL_048E–0494`). Alla fine applica il coseno alla somma degli angoli divisa per quel contatore (`IL_0939–093A`). Dunque il dpf riepilogativo di questo percorso non è necessariamente la media aritmetica dei dpf.

Anche i campi Min e Max del riepilogo vengono aggiornati confrontando gli **Avg dei record**, con limite superiore a 1 quando si assegna il nuovo valore (`IL_055E`, `05E9`). Non sono una semplice copia dei Min/Max memorizzati nei singoli record PER. Questi calcoli non spiegano la presenza di Min = Max = 1 nel file sorgente e non autorizzano a sostituirli nel decoder.

### Nessun dato ammesso: un altro −1 prodotto dal software

Se il contatore dpf della fascia non è positivo, il ramo finale scrive **−1** nella cella Avg del riepilogo (`IL_096F–0975`). Questo aggiunge un secondo caso di −1 sintetizzato da TopView, distinto dal ripiego su eccezione durante l'importazione documentato nella sessione precedente.

Da un −1 in un export di riepilogo non è quindi possibile ricostruire univocamente i byte del PER: potrebbe essere stato prodotto dall'assenza di campioni ammessi. Occorre distinguere export dei record e riepiloghi dell'analisi energetica quando verrà disponibile un confronto TopView.

## Evidenze circoscritte e interpretazioni

| Questione | Stato aggiornato |
| --- | --- |
| TopView distingue FFFF00 dai normali −1 in tutti i consumatori | **Non verificato.** Nei percorsi esaminati non è stato trovato un riconoscimento dei byte; il Hole predefinito di C1Chart non è −1 |
| L'analisi energetica scarta i dpf Avg negativi | **Verificato nel codice** del ramo descritto; sul campione coincide con FFFF00 per i due Avg totali controllati |
| −1 equivale sempre a dato misurato | **Non sostenibile:** esistono assegnazioni di ripiego e un riepilogo senza campioni ammessi che producono −1 |
| FFFF00 indica indisponibilità nel PER del profilo osservato | **Ipotesi supportata**, coerente con la coincidenza sul campione; non è una specifica ufficiale, semantica firmware e universalità ancora non validate |
| Min/Max dpf a 1 nel PER sono valori convenzionali/non aggiornati | **Ipotesi non validata.** Non trovata un'assegnazione che li generi nel percorso .NET dei record |
| Un riepilogo TopView diverso prova che il decoder dei record sia errato | **No:** quel percorso applica filtri e ricalcola media ed estremi. Serve un confronto con la stessa vista e le stesse righe |

I calcoli dei dpf presenti anche nel percorso Scope/istantanee, fra cui `frmHarmonicUI6.Calculate_AllTotals`, non sono stati trasferiti al PER. La presenza di formule con nomi simili non dimostra che vengano applicate ai record integrati.

## Effetto sul progetto e riproducibilità

Nessuna modifica a src, interfaccia, CSV o profili ammessi. FFFF00 resta candidato, i numeri vengono conservati e le eccezioni non vengono riordinate. Nessun nuovo commit, push o deploy.

### Test Node

`node --test tests/*.test.cjs`: 20 test sintetici superati. Il contratto della webapp resta invariato; questi test non certificano la semantica dei byte dello strumento.

### Test Python

`python3 -m unittest discover -s tests -p 'test_*.py'`: 11 test sintetici superati. Verificati inoltre hash dei bersagli invariati, concordanza delle istruzioni selezionate, link documentali e `git diff --check`. Nessun nuovo collaudo browser per queste sole modifiche documentali; Safari non utilizzato.

Evidenze locali: `managed-consumers.json`, `all-cil.json`, `consumer-*.txt`, `consumer-verification.json`, `dpf-negative-audit.json`, `chart-resource-audit.json`, `c1-chartdata.json`, `c1-cil.json` e gli script di verifica in `/private/tmp/ht-rea-static`. Il manifest esterno registra gli hash; non copiare questi materiali nel repository. Le verifiche di concordanza delle istruzioni non costituiscono un collaudo di TopView.

Prossime prove mirate: completare la traccia del binding/rendering C1Chart se occorre stabilire il comportamento visivo; export dei **record originali**, distinto dal riepilogo energetico; altre registrazioni per controllare FFFF00 e gli estremi dpf. Nessuna estensione del decoder prima di evidenze dedicate.
