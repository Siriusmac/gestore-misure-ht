# GDATA_DLL: ricezione dei blocchi e provenienza PER

Seguito: [famiglia 15700, 191/195 byte e A0/A5](HTAnalisys-protocol-followup.md). La nuova ricerca identifica il percorso generico A4/A5 anche in GDATA e la lettura di 191 byte in TopView; le osservazioni sotto conservano il loro ambito storico.

Analisi statica locale dell'8 dicembre 2026. Nessun installer, eseguibile o componente TopView è stato eseguito. Nessuna comunicazione con strumenti. Nessuna modifica al decoder.

## Risultato verificato e limite

Nel percorso seguito, GDATA_DLL riceve un array di byte tramite porta seriale o controllo socket, verifica il protocollo e restituisce l'array al chiamante .NET. Quest'ultimo seleziona un segmento e lo scrive nel PER. Non sono stati identificati calcoli dei dpf o assegnazioni di Min/Max a 1 in questo percorso.

Questo identifica il componente PC che riceve i blocchi e il chiamante che scrive il file, **non l'algoritmo che produce le misure**. Non dimostra che la registrazione disponibile sia stata scaricata mediante questo preciso percorso. Restano aperti la provenienza del campione e il produttore a monte del payload. Nessun firmware identificato o analizzato.

## Bersaglio e metodo

GDATA_DLL.dll estratta localmente: PE32 x86, VB6 COM, 307.200 byte, SHA-256 `7cd1a879bf792de56dc1898b8a5b871eb3675f853fe791b4d6a3294b3b9c8539`. Indirizzi virtuali riferiti alla base preferita `0x11000000`.

REA 7.0.0 con Ghidra 12.2 ha prodotto otto decompilazioni selezionate. La ricerca iniziale per funzione non riconosceva l'entrata VB6; si è usata la decompilazione all'offset del file, verificando le istruzioni con Capstone. I checkpoint sono stati riutilizzati. Il pseudocodice presenta limiti sulle convenzioni di chiamata VB6, parametri di uscita e funzioni inferite come non ritornanti: non costituisce una ricostruzione completa del flusso.

La relazione fra descrittori VB6, nomi pubblici e link è stata controllata sul binario, usando come riferimento strutturale il [layout pubblico python-vb](https://raw.githubusercontent.com/williballenthin/python-vb/master/vb/__init__.py). Il riferimento descrive strutture VB6, non il formato HT. Non si presume che tutte le liste di nomi e funzioni private abbiano corrispondenza per indice.

## Catena osservata

| Passaggio | Coordinate e riscontro |
| --- | --- |
| Individuazione metodo pubblico | Descrittore ClassRead `0x11003c30`, ObjectInfo `0x11003458`, nomi `0x11003d30`, link `0x11003500`. Nome indice 21 `Read_SingleRecordBlock`, thunk `0x11003769`, salto a `0x11035e41`; verificato il rimando al descrittore. |
| Richiesta del blocco | `0x11035e41`: comando `0xA0` a `0x11035e91`, indice registrazione e indice blocco; chiamata a `0x1102d97a` a `0x11035eb6`. L'helper costruisce la richiesta e gestisce controlli di protocollo, ACK, tentativi e timeout. |
| Risposta | Chiamata a `0x1102d32b` a `0x11035ec8`, restituzione array tramite `__vbaAryMove` a `0x11035ed8`. I controlli sulla risposta breve e sul primo byte `0x33` appartengono alla gestione errori. |
| Ramo seriale | `0x1102d32b` legge intestazione/lunghezza e payload tramite `0x1102f9a4`. Quest'ultimo chiama il thunk `0x1100479c`: il descrittore `0x11004784` collega staticamente `kernel32` e `ReadFile`. Copia i byte ricevuti nell'array e gestisce il ciclo di lettura. |
| Ramo socket | Helper richiesta/risposta chiamano i metodi MySock SendCommand/Receive, rispettivamente vtable `+0x700`/`+0x704`, corpi `0x1103ec14`/`0x1103edbd`. Receive usa `0x1103f77c` per consumare il buffer di byte e controllare il protocollo. |
| Riempimento buffer socket | Routine privata `0x1103f9af`: chiamata late bound DISPID `0x44` al controllo, argomento Variant array di byte, espansione e accodamento al buffer. Copia diretta del byte a `0x1103fbdb`/`0x1103fbdd`. Metadati riferiti a MSWINSCK.OCX/MSWinsockLib.Winsock; il nome del metodo associato al DISPID non è stato verificato mediante la relativa type library. |
| Scrittura gestita | `VbDllInterface.Read_RecordingDataBlocksAndAnomalies`, MethodDef 13446: chiamata Read_SingleRecordBlock a IL_0111; SaveDataToFile a IL_01BC con offset 7 e lunghezza selezionata 176. SaveDataToFile, MethodDef 13496, usa BinaryWriter.Write a IL_0056/IL_006E, con eventuale riempimento a zero. Coordinate IL senza header. |

Gli helper seguiti trattano byte, lunghezze e controlli di comunicazione. L'assenza di calcoli elettrici in questi segmenti non equivale a provarne l'assenza nell'intera DLL. Esistono altri percorsi, incluso un trasferimento file USB/RAPI non attribuito al campione PQA820.

## Min/Max dpf uguali a 1: valutazione

- **Osservato sul campione:** gli estremi anomali sono già nel PER; non sono prodotti dal decoder JavaScript. Le osservazioni numeriche restano quelle del [rapporto dpf e binding](dpf-origin-and-chart-binding.md).
- **Verificato nel percorso statico selezionato:** array ricevuto → restituzione COM → selezione del segmento → scrittura PER. Nessuna normalizzazione dpf a 1 individuata nei segmenti esaminati.
- **Ipotesi supportata, condizionata alla provenienza:** se il campione segue questa catena, gli estremi sono presenti nel payload ricevuto prima della scrittura PC.
- **Non validato:** inizializzazione, mancato aggiornamento o convenzione del firmware; responsabilità di uno specifico modello/versione; 1 come sentinella universale. Nessuna di queste interpretazioni entra nel decoder.

FFFF00 resta un marcatore candidato. La catena di trasporto non ne chiarisce la semantica e non autorizza nuove regole di esclusione.

## Evidenze e riferimento da richiedere

Risultati completi, pseudocodice, binari e script restano esclusivamente in `/private/tmp/ht-rea-static` e `/private/tmp/ht-topview-static`. Il controllo locale `verify-gdata.py` verifica hash, associazione del metodo selezionato, otto offset sorgente, sei ancore di istruzioni, dichiarazione ReadFile e identità del bersaglio nelle otto decompilazioni. Nessun codice proprietario o registrazione è incluso nel repository.

Un PDF TopView della stessa registrazione è utile se indica vista, canali/unità, intervallo e impostazioni. Preferire righe dei record con timestamp e Avg/Min/Max dei dpf totali, relative fasi e frequenza, includendo punti con estremi a 1 e punti ordinati. Dichiarare periodo di integrazione e rapporti TA/TV applicati. Un riepilogo energetico ricalcolato o un grafico aggregato non prova i valori di ogni record: affiancare CSV/Excel dei record se disponibile. Conservare tutti questi originali fuori dal repository.
