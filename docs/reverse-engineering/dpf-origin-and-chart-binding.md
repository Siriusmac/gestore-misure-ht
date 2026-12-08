# PQA820 — origine degli estremi dpf e percorso del grafico

Approfondimento statico dell'8 dicembre 2026. Segue [consumatori .NET](NET-consumers.md) e [REA/Ghidra](REA-Ghidra-findings.md). Nessun componente TopView o DLL è stato eseguito. Nessuna modifica al decoder della webapp.

## Ambito delle prove

Stessi binari e registrazione delle sessioni precedenti, identificati nel manifest esterno. Topview.exe SHA-256 `2f7c05619f865ddbc4ab96e619befc8dc7a43cb03c8003750644f3e0f17ba0e4`; C1.Win.C1Chart.2.dll SHA-256 `16a284d7b62a5aab4d943f5a1fd30a7db63cc51cd7692775dcb9dfb4424ecb55`, versione 2.0.20073.17282.

Usati REA 7.0.0, dnfile e dncil per letture statiche. I nuovi dossier REA hanno copertura completa per i tipi selezionati; concordanza di tutti gli offset/opcode confrontata su nove metodi C1Chart e quattro metodi TopView, senza istruzioni troncate. Non sono stati caricati assembly in un CLR, aperte connessioni allo strumento o avviati debugger. I riferimenti CIL escludono l'header e sono specifici del rispettivo assembly.

Installer, file reali, DLL, risorse, disassemblati e report completi restano nelle cartelle temporanee esterne. Qui vengono documentati riscontri e aggregati, senza tabelle proprietarie o righe della registrazione.

## Evidenze sugli estremi dpf

Il controllo è stato esteso a tutte le 16 serie dpf della mappatura strutturale attuale. Le triple contenenti FFFF00 sono escluse dal confronto, senza considerare questa esclusione una specifica ufficiale. Aritmetica Decimal e lettura diretta dei tre byte per campo.

| Insieme | Triple confrontabili | Min = Max = 1 | Eccezioni di ordine |
| --- | ---: | ---: | ---: |
| dpfti+ totale | 1.216 | 661 | 661 |
| dpftc+ totale | 720 | 233 | 233 |
| Sei serie dpf di fase “+” | 5.853 complessive | 0 | 0 |
| Otto serie dpf “−” | 0 | Non valutabile | Non valutabile |

In tutte le 894 eccezioni dei due totali, Avg è inferiore a 1. Gli estremi pari a 1 sono già rappresentati nei byte del PER con la codifica numerica ordinaria di 1: non sono un valore generato dal float JavaScript, dall'arrotondamento del grafico o dalla funzione di riepilogo energetico.

**Gli estremi dei totali non sono costantemente 1:** negli altri 555 e 487 record confrontabili dei due totali, almeno un estremo è diverso da 1 e la tripla rispetta l'ordine. Sono presenti rispettivamente 202 e 133 coppie distinte di estremi diversi dalla coppia (1,1). Non è sostenuta una regola generale «i Min/Max totali dpf sono sempre fittizi».

La mappatura assegna i totali alle posizioni fisiche 105–110, le sei serie di fase successive a 111–128, nel profilo completo supportato. Le etichette restano una ricostruzione strutturale sostenuta dai metadati, non una specifica HT verificata con export.

### Verifica dell'ipotesi delle fasi indisponibili

Per ogni eccezione si sono controllati gli Avg delle tre fasi della stessa famiglia, usando soltanto FFFF00 come indicatore candidato di indisponibilità.

| Totale anomalo | Nessuna fase Avg con FFFF00 | Una fase | Due fasi |
| --- | ---: | ---: | ---: |
| dpfti+ | 610 | 45 | 6 |
| dpftc+ | 198 | 28 | 7 |

La maggior parte delle eccezioni compare anche quando tutti e tre gli Avg di fase sono diversi da FFFF00. **La sola presenza di una fase con quel marcatore non spiega il fenomeno.** Non è una verifica della qualità fisica di ciascuna fase, né dell'algoritmo interno dello strumento.

## Evidenze sulla scrittura dei file da TopView

Esaminati anche due percorsi di trasferimento presenti nel programma, senza attivarli:

- `VbDllInterface.Read_RecordingDataBlocksAndAnomalies`, MethodDef 13446, token `0x06003486`: riceve un buffer da `GDATA_DLL.ClassReadClass.Read_SingleRecordBlock` (`IL_0111`) e lo passa al salvataggio PER (`IL_01BC`) con offset/lunghezza di payload. Nel codice gestito tra ricezione e scrittura non è stata individuata una sostituzione dei campi dpf con 1.
- `VbDllInterface.SaveDataToFile`, MethodDef 13496, token `0x060034B8`: scrive una porzione del byte array tramite BinaryWriter (`IL_0056` oppure `006E`); l'eventuale riempimento usa un nuovo byte array inizializzato a zero. Il metodo non decodifica dpf e non costruisce estremi numerici pari a 1.
- `USB_Manager.USB_Read_SingleRecordingData`, MethodDef 11137, token `0x06002B81`, e `USB_GetFileFromInstrument`, MethodDef 11151, token `0x06002B8F`: il percorso PER delega alla copia del file dal dispositivo tramite RAPI (`IL_0080` di 11151), senza ricalcolare gli estremi nei metodi esaminati.

Questi sono fatti sui metodi, **non una ricostruzione della provenienza del campione**. Non è stato stabilito quale percorso di trasferimento abbia prodotto i file disponibili, né che tutti siano applicabili al PQA820. La lettura nativa del blocco in GDATA e il firmware non sono stati seguiti fino al punto che calcola/scrive gli estremi. Non è quindi dimostrato che la causa sia nel firmware, o che nessun altro componente possa alterare il payload.

Il primo punto verificato della catena in cui compaiono i due 1 è il PER originale disponibile. Nei percorsi di importazione, grafico e riepilogo già esaminati non è stata trovata la loro origine.

## Evidenze nuove: FFFF00 nel binding del grafico

La conversione nativa osservata porta FFFF00 al numero −1. La colonna numerica di RecordingPeriods è Single; il controllo grafico riceve questa tabella. Seguita ora la lettura del campo nella libreria C1Chart, oltre al solo valore predefinito Hole.

| Passaggio C1Chart | Riscontro | Coordinate nell'assembly C1 |
| --- | --- | --- |
| Cambio campo della serie | Il setter DataField avvia il collegamento/aggiornamento del campo | MethodDef 2946, token `0x06000B82` |
| Acquisizione della colonna | Il metodo interno `ChartDataArray.l` risolve il PropertyDescriptor e chiede i dati della lista | MethodDef 2947, token `0x06000B83`; chiamata a `IL_00B2` |
| Lettura dei valori numerici | `ChartDataArray.a` legge ogni valore con PropertyDescriptor.GetValue, lo passa al convertitore e lo inserisce nell'array double | MethodDef 2949, token `0x06000B85`; `IL_012B`, `0136`, `0147` |
| Scelta per tipo | Il convertitore riconosce Single e inoltra al relativo helper; per Double conserva il valore | MethodDef 3309, token `0x06000CED`; `IL_0024–002B`, `0049–004E` |
| Single finito | L'helper effettua `conv.r8`; distingue NaN e infinito, senza trattare −1 come speciale | MethodDef 3301, token `0x06000CE5`; `IL_003F–0041`, oppure `0044–0046` |
| Copia nell'array della serie | Il risultato viene passato a CopyDataIn e poi ai dati della serie | MethodDef 2947, `IL_00C4`; CopyDataIn MethodDef 2938, token `0x06000B7A` |

**Nel percorso numerico letto, un Single −1 diventa double −1: non è convertito in NaN, zero o Hole.** È una conseguenza delle istruzioni per un valore finito, non un test ottenuto eseguendo la DLL.

Anche `ChartDataSeries.IsHole`, MethodDef 3073, token `0x06000C01`, controlla NaN, infinito e uguaglianza con Hole (`IL_0001`, `0009`, `0017–001C`). Il Hole predefinito rimane Single.MaxValue. Il codice non considera automaticamente tutti i negativi come buchi. La semplice presenza di FFFF00 a monte non è più distinguibile da un altro −1 numerico in questi metodi.

### Che cosa si può affermare sul grafico

Con i tipi e la configurazione ricostruiti, il meccanismo verificato di binding/Hole **conserva −1 come valore numerico ammissibile**. La precedente ipotesi che quel meccanismo lo elimini automaticamente non trova riscontro.

Questo non prova che ogni punto sia visibile sullo schermo: selezione delle serie, limiti degli assi, zoom, trasformazioni logaritmiche, configurazioni caricate e fasi successive del disegno possono influire. Le risorse XML esaminate dichiarano AutoMin/AutoMax attivi; la presenza di numeri Min/Max nelle stesse risorse non dimostra da sola clipping fisso. Non è stato completato un tracciamento di ogni renderer e non sono state eseguite prove visive di TopView.

La webapp esclude inizialmente FFFF00 per prudenza e rende il valore ispezionabile. Questa è una politica esplicita del lettore indipendente, **non una replica verificata del grafico TopView**. Non cambiarla in silenzio in base a questi riscontri.

## Stato delle interpretazioni

| Interpretazione | Valutazione aggiornata |
| --- | --- |
| Il grafico converte numericamente −1 in Hole durante il binding Single | Non sostenuta: le istruzioni conservano −1 nel ramo seguito |
| FFFF00 viene sempre disegnato o sempre nascosto in TopView | Non verificato: non è stato eseguito il rendering né seguito ogni suo percorso |
| I Min/Max dpf totali sono sempre una costante convenzionale | Non sostenuta dal campione: molti estremi diversi da 1 rispettano l'ordine |
| Una fase Avg con FFFF00 è condizione necessaria dell'anomalia totale | Non sostenuta: 610/198 eccezioni hanno tutti gli Avg di fase diversi da FFFF00 |
| Il firmware inizializza o reimposta occasionalmente entrambi gli estremi a 1 | Ipotesi non validata; compatibile con alcuni aggregati, nessuna istruzione del produttore del dato identificata |
| Il software PC normalizza dpf a 1 prima del salvataggio | Nessun riscontro nei metodi gestiti di trasferimento controllati; percorsi nativi e provenienza del campione ancora aperti |

L'origine algoritmica degli estremi resta sconosciuta. Non attribuire un difetto al firmware e non promuovere 1 a sentinella; mantenere i dati e l'avviso sulle eccezioni.

## Evidenze locali e seguito

### Test Node

`node --test tests/*.test.cjs`: 20 test sintetici superati. Nessun file runtime o test modificato.

### Test Python

`python3 -m unittest discover -s tests -p 'test_*.py'`: 11 test sintetici superati. Verificati anche gli aggregati documentati, gli hash invariati di originali e binari, i link locali e `git diff --check`. Queste verifiche non eseguono TopView e non validano metrologicamente le interpretazioni.

In `/private/tmp/ht-rea-static`: `dpf-origin-audit.py/json`, `c1-binding.json`, `managed-transfer.json`, `binding-transfer-verification.json`, i file `c1-resolved-*.txt` e `flow-*.txt`, oltre al manifest e alle evidenze precedenti. Nessun materiale originale o proprietario viene copiato nel repository.

Per chiarire la causa servono la provenienza verificabile dei file e un percorso statico fino al componente che produce effettivamente i record, oppure altre registrazioni ed export dei record originali. Se si prosegue sul disegno, selezionare un renderer e una configurazione precisi; l'assenza di prove visive resta esplicita. Nessuna nuova configurazione HT viene ammessa dal decoder.

Seguito dell'8 dicembre: il [percorso GDATA](GDATA-static.md) è stato tracciato fino alla ricezione dei byte e al ritorno al writer .NET. Nessuna assegnazione dpf a 1 individuata nel percorso; produttore del payload e provenienza del campione ancora aperti.
