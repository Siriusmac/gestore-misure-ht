# TopView — prima analisi statica, 7 dicembre 2026

## Metodo e materiali

Installer originale mantenuto fuori dal repository. Nessun componente Windows è stato eseguito. Usati `innoextract 1.9` e MDB Tools `1.0.1`, installati soltanto nell'ambiente di sviluppo. Nessuna dipendenza aggiunta alla webapp.

Gli estratti, gli elenchi e i CSV delle tabelle sono rimasti nella cartella locale temporanea `/private/tmp/ht-topview-static`, non tracciata da Git. Questa cartella può essere eliminata dal sistema: il risultato deve essere riproducibile dall'installer originale.

## Dati verificati

- Installer PE32 Intel 80386, identificato da innoextract come Topview 2.3.2.3-00, formato setup 5.5.7.
- Estrazione selettiva riuscita di Topview.exe, HTRecordings.dat, HTRecordings.dll, GDATA_DLL.dll e HTData.mdb.
- Topview.exe è un assembly .NET PE32. HTRecordings.dat e HTData.mdb sono database Microsoft Access, leggibili senza avviare TopView.
- HTRecordings.dat contiene le tabelle ElectricalSystemTypes e RecordingChannels. Quest'ultima ha 5.487 righe e campi RecordingChannel, ElectricalSystemType, Code, Bits, Ordinal, PhisicalOrdinal e Virtual (ortografia originale).
- Nel database, il sistema elettrico 2 è descritto come trifase a quattro fili. I primi 21 ordinali fisici corrispondono a triple Avg/Max/Min per V1, V2, V3, V12, V23, V31 e frequenza. Questo sostiene l'ipotesi sui primi sette gruppi del lettore, senza provarne la corrispondenza binaria.
- Per tale sistema si trovano 539 campi con ordinale fisico: 537 ordinali da 0 a 536 e due ordinali speciali 10000 e 10001, etichettati come grandezze di batteria. Fra i campi successivi compaiono anche armoniche con valori Avg singoli. **Non tutti i campi sono necessariamente triple di estremi.**
- HTData.mdb contiene InstrumentTypes e InstrumentTypeChannelsSelectable; PQA820 ha InstrumentType 96 e 569 righe di selezionabilità. Questi sono identificatori del database software, non identificativi di un cliente o di uno strumento reale.
- Un archivio 7z incorporato nell'installer è stato individuato e verificato tramite CRC degli header. L'elenco contiene pacchetti netfx e risorse del relativo installatore: non è una definizione del formato PER.

## Ipotesi supportate, ancora da validare

1. La corrispondenza fra i primi ordinali e le prime sette triple PER è una pista forte, ma serve un confronto dei valori esportati o una specifica del formato.
2. 539 × 3 = 1.617 coincide con il passo record ipotizzato. I due campi speciali potrebbero spiegare i sei byte residui. La relazione non è provata e i sei byte restano non interpretati nel lettore.
3. I 179 gruppi del prototipo sono partizioni aritmetiche in nove byte: oltre i gruppi iniziali potrebbero raggruppare tre grandezze differenti, invece di una grandezza con i suoi estremi. Il CSV non deve essere considerato una mappatura semantica.

## Sconosciuti e anomalie

Restano da verificare quale sistema elettrico e quale selezione siano codificati nell'HED, ordine effettivo dei campi nel PER, significato di Bits e Virtual, scale, segni, sentinelle, timestamp e ANO. La presenza di etichette Avg/Max/Min nei metadati non risolve le 82 eccezioni osservate nel gruppo 7.

Non sono stati importati codice, database, tabelle complete, librerie, risorse o manuali proprietari nel progetto. Nessuna nuova mappatura è stata applicata all'interfaccia.

## Riproduzione locale

Con i due strumenti installati, usare percorsi esterni al repository:

```sh
innoextract --list /percorso/topview_setup_v2323.exe
innoextract --silent --output-dir /tmp/ht-topview-static/extracted \
  -I app/Topview.exe -I app/HTRecordings.dat -I app/HTRecordings.dll \
  -I app/GDATA_DLL.dll -I app/HTData.mdb /percorso/topview_setup_v2323.exe
mdb-tables -1 /tmp/ht-topview-static/extracted/app/HTRecordings.dat
mdb-schema /tmp/ht-topview-static/extracted/app/HTRecordings.dat
```

Eventuali esportazioni `mdb-export` devono restare locali. Non eseguire gli estratti e non trasferirli nel repository.
