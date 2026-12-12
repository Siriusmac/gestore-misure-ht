# HTAnalisys — famiglia 15700, header e blocchi

Seguito: [confronto iOS e coda HED](HTAnalisys-selection-and-HED-tail.md) identifica la funzione di navigazione e la duplicazione condizionale dell’ultimo byte da parte di TopView.

Approfondimento del 12 dicembre 2026. Segue la [ricognizione iniziale](HTAnalisys-static.md). L'utente ha autorizzato anche l'esecuzione di HTAnalisys; installer, TopView e DLL Windows restano esclusivamente oggetto di analisi statica.

## Esito aggiornato

| Questione | Riscontro | Limite |
| --- | --- | --- |
| PQA820 appartiene alla famiglia 15700? | Sì nel software TopView: famiglia interna 15700 comprendente InstrumentType 96, identificato come PQA820 dal database strumenti | La scelta esatta della risorsa iOS per un dispositivo collegato non è stata osservata |
| Il nome 15700PQA è utilizzato dal binario iOS? | Sì: costruito come costante Swift nelle istruzioni ARM64, non soltanto presente nel JSON | Il confronto individuato non risolve da solo la mappa modello/protocollo |
| 191 contro 195 indica due header incompatibili? | Non sostenuto: anche tre lettori TopView acquisiscono soltanto 191 byte dall'HED; il campione fisico ne contiene 195 | Origine e significato dei quattro byte finali non identificati |
| A5 contro A0 indica incompatibilità? | No: GDATA contiene due percorsi distinti. Lettura generica A4/A5 coerente con la risorsa iOS e selezionabile per PQA820 nel percorso TopView | Non prova quale percorso abbia prodotto i file disponibili |

## Associazione della famiglia: evidenze statiche

Nello stesso Topview.exe già identificato, `frmInstrumentStatus..cctor`, MethodDef 6448, costruisce `family15700` usando il FieldRVA `0xBD0D8`, campo `0x04001BF5`. La raccolta comprende il tipo 96. La tabella InstrumentTypes di HTData.mdb associa il tipo 96 a PQA820. Inoltre MethodDef 12097 inizializza `InstrumentsWith15700ConnectionImages` con il tipo 96. Questo è un collegamento verificato fra PQA820 e la denominazione 15700 in TopView, non un identificativo cliente.

Nel Mach-O HTAnalisys esaminato, le istruzioni da `0x1000B17B4` a `0x1000B17C0` costruiscono il testo `15700PQA` come immediati nel registro x8; il valore entra nel successivo percorso di confronto. La precedente ricerca tramite sole stringhe contigue non poteva individuarlo. Non è stato completato il tracciamento del ricevente e della selezione del protocollo per il modello PQA820. Non equiparare il nome comune alla prova di ogni dettaglio del formato.

La [pagina ufficiale PQA820](https://www.ht-instruments.it/it-it/prodotti/analizzatori-di-rete/analizzatori-di-rete-ciechi-con-connessione-wifi/pqa820/) dichiara la compatibilità con HTanalysis. La documentazione della demo installata elenca PQA 820. Questi due riscontri confermano il rapporto app/modello, senza specificare il nome tecnico della risorsa selezionata.

## 191 byte logici e file di 195 byte

La risorsa iOS dichiara una RECORDINGHEADER di 191 byte e una risposta getRecordingHeader della stessa lunghezza. TopView usa anch'esso 191 byte in questi percorsi statici:

| Metodo TopView | Coordinate CIL, senza header del metodo |
| --- | --- |
| FrmAnalisysPeriod.FileOpen, MethodDef 201 | Array di 191 byte a IL_0129, ReadBytes della sua lunghezza a IL_0151 |
| FunctStartFrmHeaderSettingsApplied, MethodDef 208 | Array di 191 byte a IL_006E, ReadBytes a IL_0090 |
| frmHeaderInstrumentSettings.LoadDataFromFile, MethodDef 11963 | Array di 191 byte a IL_000B, ReadBytes a IL_0030 |

In questi metodi il reader viene poi chiuso: i quattro byte aggiuntivi del file campione non sono acquisiti da queste letture dell'intestazione. Anche Write_InstrumentHeader, MethodDef 13427, predispone buffer da 191 byte nei rami esaminati. Gli offset strutturali già confrontati non richiedono traslazioni.

Il campione HED resta lungo 195 byte. Alle posizioni 191–194 contiene `00 0A 0A 0A`; questa è un'osservazione locale, non una regola di terminazione. Non dimostrato che siano padding, checksum, separatori o bytes aggiunti da TopView. SaveDataToFile, nel ramo già esaminato, scrive il buffer senza aggiungere una simile sequenza; non è stato identificato il produttore concreto della coda del campione.

La differenza è quindi chiarita come **dimensione fisica del campione contro porzione letta da questi parser**, senza attribuire una semantica ai byte eccedenti. Nessuna autorizzazione implicita ad accettare HED di 191 byte nella webapp: il profilo resta quello già validato.

## A0 e A4/A5: due percorsi presenti nello stesso componente

L'associazione precedente con A0 era corretta per Read_SingleRecordBlock, ma insufficiente per descrivere tutti i percorsi PQA820. Non costituisce più un motivo per ipotizzare un conflitto fra i due programmi.

| Metodo nativo GDATA | Riscontro |
| --- | --- |
| Read_SingleRecordBlock, già documentato | Comando A0 nel percorso precedente |
| Read_GenericBlockSizeAndNumber, entrata `0x1103864C` | Comando A4 a `0x1103869C`, chiamata al helper richiesta a `0x110386C1` |
| Read_GenericBlock, entrata `0x11038742` | Comando A5 a `0x11038795`, chiamata al helper richiesta a `0x110387FD` |

Verificate sui byte originali le associazioni nome/link/thunk ClassRead per i due metodi generici. Nella risorsa iOS getNumDataBlocks/getDataBlock dichiarano A4/A5 e parametri indice struttura, tipo struttura e, per il blocco, indice blocco. Questo è coerente con la distinzione strutturale del percorso generico.

Catena gestita TopView verificata:

- Il database PQA820 ha LanguageDflt 579, con maschera 0x02 impostata. DownloadSelectedData, MethodDef 170, controlla tale maschera e distingue il DataType dall'elemento 23 della tabella, pari a 51. Il profilo campione 47 è distinto da 51: nel ramo seguito chiama Read_GenericData a IL_09E9. La tabella è inizializzata da MethodDef 10027.
- Read_GenericData, MethodDef 13534, contempla DataType 47, selezione dei tipi di struttura e chiamata a ReadGenericStruct a IL_014E. Non tutte le selezioni o connessioni sono equivalenti.
- ReadBlockInfo, MethodDef 13535, chiama Read_GenericBlockSizeAndNumber a IL_001A.
- ReadGenericStruct, MethodDef 13536, comprende l'estensione PER fra i tipi gestiti, chiama Read_GenericBlock a IL_026B e passa il buffer a SaveDataToFile a IL_02EB con offset 7 e lunghezza di blocco selezionata. Esiste anche un ramo specifico di altro strumento; non va attribuito al PQA820.

Questi riscontri identificano un percorso A4/A5 pertinente ai metadati PQA820. Non provano che il campione sia stato generato attraverso quel preciso trasferimento. Non è stata individuata qui una formula dpf o una correzione degli estremi a 1.

## Verifica separata nell'app in esecuzione

Dopo un primo tentativo di aggancio non riuscito al wrapper, l'app iOS in esecuzione è stata raggiunta tramite il percorso interno indicato dal sistema. La schermata iniziale offre «Scopri la versione demo»: selezionandola si accede alla home senza inserire credenziali e da Documentazione si vede PQA 820.

Non creato alcun account, non tentato un login, non importati file di misura e non collegato alcuno strumento. La demo non prova il parsing del campione. Non monitorato il traffico automatico dell'app: non dichiarare che operi offline. Nessun dato dimostrativo viene trattato come registrazione reale dell'utente.

Il tentativo di inventario del contenitore dati è stato negato dal sistema con Operation not permitted; non sono stati richiesti nuovi permessi né aggirata la protezione. Non letti credenziali o database utente. Nessun dump di memoria o decifratura del binario.

## Riproducibilità e limiti

Identità dei binari immutate rispetto ai rapporti precedenti. Confrontati offset/opcode di 13 metodi gestiti rileggendo il binario con dncil; controllati FieldRVA, riga del catalogo strumenti, nomi/thunk e quattro ancore native, quattro istruzioni ARM64 per la costante e dichiarazioni JSON. I riferimenti CIL escludono l'header; gli operandi di salto dei vecchi dossier includono tale header e richiedono normalizzazione prima di interpretare i bersagli.

La ricognizione dei metadati Swift non ha prodotto un grafo completo dei metodi: varie entrate non hanno implementazione risolta. Nessuna conclusione deriva da una corrispondenza automatica non verificata. Per il layout è stato consultato il [riferimento ABI Swift](https://raw.githubusercontent.com/swiftlang/swift/main/include/swift/ABI/Metadata.h), che non documenta il formato HT.

Evidenze, catalogo estratto, codice disassemblato e script solo in `/private/tmp/ht-ios-static`, incluse `verify-followup.py`, `followup-verification.json`, `managed-*.json`, `gdata-generic.txt` e `ios-15700-branch.txt`. Parser locali di analisi in `/private/tmp/ht-ios-deps`; nessuna dipendenza runtime della webapp. Nessun materiale proprietario o registrazione copiato nel repository.

Runtime invariato. Restano aperti binding iOS esatto modello/protocollo, produttore dei quattro byte finali, origine dpf a 1 e semantica universale FFFF00. Nessun nuovo commit/push/deploy di questa ricerca.
