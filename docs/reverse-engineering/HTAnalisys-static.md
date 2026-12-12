# HTAnalisys iOS — ricognizione statica, 12 dicembre 2026

Seguito: [famiglia 15700, 191/195 byte e A0/A5](HTAnalisys-protocol-followup.md). La nuova ricerca identifica il percorso generico A4/A5 anche in GDATA e la lettura di 191 byte in TopView; le osservazioni sotto conservano il loro ambito storico.

## Utilità verificata

Il bundle fornito dall'utente è utile come fonte indipendente di metadati e possibili percorsi di parsing. Non costituisce ancora una conferma del formato PQA820 o una spiegazione delle anomalie dpf.

Letti soltanto file del bundle: nessun avvio dell'app, nessuna connessione allo strumento, nessun accesso ai suoi archivi utente, nessun download dagli indirizzi elencati nelle risorse. Nessun aggiramento della protezione del binario. Risorse e risultati completi restano fuori dal repository.

## Identità e risorse

Info.plist dichiara HTAnalisys 3.2.0, build 165, identificativo `it.htitalia.htanalisys2`, piattaforma iphoneos e famiglie iPhone/iPad. Il percorso esterno è un wrapper che rimanda al bundle iOS interno. Questi sono metadati del pacchetto, non una verifica del comportamento in esecuzione.

Eseguibile Mach-O arm64, SHA-256 `c9905acd2959fcd9f82e0c34240a5b42dac5ed2a1bd69009fa3aa66796dfdb9a`. Il load command LC_ENCRYPTION_INFO_64 dichiara cryptid 1, cryptoff 53.248 e cryptsize 4.096: una porzione è dichiarata cifrata. Non considerare il binario interamente disponibile per ricostruire il flusso di controllo.

Sono leggibili sette descrizioni di protocollo JSON. Fra esse, una si presenta come `15700PQA`, famiglia analyser. Altre riguardano strumenti/famiglie differenti: la loro presenza non autorizza estensioni del decoder. Le stringhe del binario includono i nomi RecordingHeaderParser, RecordingDataParser, AnomaliesParser e ParserUtils; i nomi indicano possibili punti di ricerca, non algoritmi verificati.

Non individuato il nome letterale PQA820/PQA819 nelle risorse testuali controllate. Questo non prova che l'app sia incompatibile: l'associazione fra protocollo 15700PQA e modello concreto non è stata risolta.

## Confronto strutturale circoscritto

La descrizione RECORDINGHEADER del protocollo 15700PQA mostra corrispondenze con alcuni offset già ricostruiti nell'HED:

| Campo | Offset nella risorsa iOS | Riscontro nel profilo HED attuale |
| --- | ---: | --- |
| Sistema elettrico | 50 | Coincide |
| Inizio registrazione | 56 | Coincide |
| Periodo di integrazione | 75 | Coincide |
| Numero record | 79 | Coincide |
| Maschera canali | 110, lunghezza 26 | Coincide |
| Numero anomalie | 140 | Coincide |

**Differenza rilevante:** la somma delle lunghezze dichiarate nell'intestazione iOS è 191 byte; anche getRecordingHeader dichiara risposta di 191 byte. L'HED attualmente supportato dalla webapp ne contiene 195. La differenza non viene eliminata, compensata o attribuita a un'estensione senza prova.

Il comando di lettura getDataBlock della risorsa ha codice A5, mentre il wrapper GDATA seguito nella precedente analisi usa A0. Non sono stati stabiliti equivalenza, versione o applicabilità allo stesso strumento. Queste differenze impediscono di promuovere la somiglianza in una specifica comune.

Le risorse contengono nomi dpf e categorie COSPHI, ma nella ricognizione non è stata identificata una regola che definisca FFFF00 come mancante o produca i Min/Max dpf a 1. La presenza dei nomi dei canali non prova la semantica dei loro valori.

## Seguito e conservazione

Approfondimenti utili: risolvere l'associazione strumento/protocollo, verificare il parser dei dati nelle porzioni leggibili e confrontare eventuali regole numeriche con PER e CSV TopView. Non importare tabelle proprietarie nel progetto, non eseguire il bersaglio e non ampliare il profilo attuale sulla sola somiglianza degli header.

Manifest con hash di Info.plist, eseguibile e sette protocolli, oltre alle stringhe estratte, esclusivamente in `/private/tmp/ht-ios-static`. L'app installata resta immutata. Runtime della webapp invariato; nessun nuovo commit, push o deploy di questa ricerca.
