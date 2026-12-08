# TopView — prima analisi statica, 7 dicembre 2026

## Approfondimento successivo con REA/Ghidra

Il [rapporto REA/Ghidra](REA-Ghidra-findings.md) documenta la nuova ricerca statica sulle incertezze della v0.2.0: conversione numerica, FFFF00, canali ausiliari nascosti, scarti degli estremi e limiti del decompilatore VB6. Le sezioni storiche sotto restano una cronaca delle prime osservazioni e non sostituiscono i risultati aggiornati.

## Aggiornamento: confronto con i file PQA820

La ricerca successiva ha ricostruito campi HED, periodo di integrazione, griglia temporale, disposizione dei 539 valori e mantissa signed del percorso nativo. Le ipotesi e le voci sconosciute riportate sotto descrivono la prima ricognizione; gli esiti aggiornati sono in [HED](PQA820-HED.md), [PER](PQA820-PER.md), [ANO](PQA820-ANO.md) e [mappatura](channel-mapping.md). La v0.2.0 integra i risultati tramite un decoder indipendente e mantiene visibili i limiti di validazione.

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

## Evidenze statiche della seconda ricerca

Analisi locale con dnfile 0.18.0, dncil 1.0.2, pefile 2024.8.26 e Capstone 5.0.9, installati in una cartella temporanea esterna. Sono parser e disassemblatori: gli assembly e le DLL TopView non sono stati eseguiti. Disassemblati e tabelle proprietarie restano locali; nel repository vengono documentati soltanto riscontri del formato e strumenti indipendenti.

| Componente e punto osservato | Riscontro |
| --- | --- |
| Topview.exe, HTData.LoadRecordingData, MethodDef 13794, RVA 0x22A450 | Layout HED e letture del conteggio e del periodo |
| Topview.exe, HTData.IntDate, MethodDef 13830 | Conversione dell'anno breve con soglia 80 |
| Topview.exe, VbDllInterface.Set_MaxNumChannel, MethodDef 13420 | Maschera da 26 byte per il DataType esaminato |
| Topview.exe, frmEnergyConsumptions.setDates, MethodDef 12917, RVA 0x1F487C | Fine di copertura tramite AddSeconds(N × periodo) |
| HTRecordings.dll, RVA 0x967B e 0x9694–0x96CC | Timestamp di riga ricostruito come inizio + (riga−1) × periodo, con conversione in giorni OLE |
| HTRecordings.dll, routine RVA 0x9D40, in particolare 0x9DEC–0x9E90 | Mantissa signed VB Integer e potenza di dieci con esponente signed |
| Topview.exe, LoadDataFromAnomaliesFile / Convert_VoltageAnomalies, MethodDef 13793/13444 | Conteggio dichiarato, campi ANO e scala temporale a mezzo ciclo |

Gli RVA si riferiscono esclusivamente ai binari dell'installer esaminato e possono cambiare con altre versioni. Il valore della ricerca deriva dalla concordanza fra struttura, codice statico e controlli numerici, non da una verifica in esecuzione o da documentazione ufficiale.
