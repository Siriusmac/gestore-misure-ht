# Architettura — v0.2.0

## Componenti indipendenti

`index.html` carica quattro script classici locali con defer e un CSS. La modalità classica consente sia HTTP/Pages sia apertura file:// senza import ES soggetti alle restrizioni delle origini locali. Nessun font remoto, upload, telemetria, fetch applicativo o dipendenza runtime esterna.

- **channels.js:** genera il modello del profilo per famiglie elettriche, evitando di incorporare la tabella completa estratta da TopView. Produce 385 canali logici e 539 descrittori scalari consecutivi; i campi ausiliari conservano etichette con significato operativo non validato. Mantiene etichette, unità supportate o sconosciute e livelli di evidenza.
- **decoder.js:** API pura utilizzabile come `HTDecoder` nel browser e tramite require in Node. `decodeRecording({hed, per, ano})` controlla configurazione, calendario, conteggio e coda prima di restituire header, descrittori, campioni, timestamp, qualità e ANO. Non dipende dal DOM.
- **export.js:** produce CSV del canale e di tutti i campi senza dipendere dalla UI; conserva valori e stati.
- **app.js:** selezione file, letture asincrone, filtro famiglie, grafici Canvas, tabella e download Blob. Una versione progressiva impedisce a una lettura obsoleta di sostituire i dati più recenti. Errori di importazione azzerano la vista precedente.
- **style.css:** layout adattabile, font di sistema, colori per tema chiaro/scuro.

Il decoder e il modello espongono CommonJS in Node e namespace nel browser, senza strumenti di build. Il futuro riuso in Brainergy CRM non richiede la UI corrente.

## Contratto del decoder

Supporto conservativo: HED da 195 byte, PQA820, DataType 0x2F, sistema esatto 0x22 e maschera corrispondente al profilo completo ricostruito dalle regole dei canali. Non si generalizza la selezione a sottoinsiemi non validati. Dimensione PER esatta: conteggio HED × 1.617 + 40 byte FF. I 539 campi coprono tutto il record.

`fieldSample(record, index)` restituisce valore signed, mantissa, esponente e stato. FFFF00 conserva −1 con stato `marcatore_candidato_FFFF00`: non diventa automaticamente null. Non si applica il vecchio taglio degli esponenti a ±12. `usable` decide separatamente l'inclusione nelle statistiche. `quality` conta marcatori ed eccezioni fra Avg/Max/Min, senza correggerle o respingere il file su una soglia di plausibilità.

`timestamp(record)` usa inizio+(record×periodo) con indice da zero. L'aritmetica usa coordinate Date.UTC e accessori UTC soltanto per evitare conversioni dipendenti dal Mac: il risultato è una stringa civile senza Z o offset. Non viene attribuito UTC alla registrazione. Fine di copertura = inizio+N×periodo, ultimo timestamp = inizio+(N−1)×periodo.

ANO conserva tutti i blocchi grezzi. Soltanto la variante strutturale da 16 byte può ricevere attribuzione: blocchi entro il conteggio dichiarato, numero d'ordine coincidente e frequenza nominale 50 Hz per i timestamp a mezzi cicli. Gli altri restano senza timestamp. Varianti ignote non impediscono la lettura del PER.

## Esportazione e riservatezza

CSV con quattro colonne contestuali: record, tempo dello strumento senza fuso, periodo e validazione strutturale non certificata. Il CSV selezionato distingue un valore da una tripla. Il CSV completo ha 1.082 colonne: quattro contestuali più 539 coppie valore/stato. Le unità sconosciute rimangono etichettate. La casella di inclusione dei marcatori modifica soltanto grafico e statistiche, non i valori esportati.

Il runtime non espone seriale, etichetta cliente o intera intestazione HED. Il nome base dei file resta visibile localmente e viene usato come nome di download. I testi vengono inseriti con textContent. Le registrazioni e i materiali TopView non sono inclusi nella distribuzione.

## Limiti aperti

Lettura e CSV sono in memoria; file molto grandi richiedono ulteriori prove. Il successo dei controlli strutturali non certifica precisione, segni, calibrazione, unità ancora ignote, accuratezza dell'orologio o compatibilità con altre configurazioni. Mancano il confronto con esportazione TopView e altri campioni. Montserrat locale resta futuro.

Lo strumento Python di ricerca resta separato dal runtime. Riceve eventuali CSV proprietari esternamente e produce report soltanto fuori dal repository. Nessun binario TopView viene eseguito.
