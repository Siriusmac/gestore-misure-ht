# Selezione del protocollo in HTAnalisys e coda HED

Questa analisi estende il [confronto fra famiglia 15700 e PQA820](HTAnalisys-protocol-followup.md). Sono stati letti i binari e le risorse locali. Nessuna app è stata avviata in questa sessione.

## Che cosa fa il controllo iOS su `15700PQA`

La costante costruita a `0x1000B17B4–0x1000B17C0` è l'argomento cercato da un confronto `String.contains`. La chiamata a `0x1000B1800` raggiunge lo stub `0x1001C7A5C`, che la tabella dei simboli indiretti identifica come l'estensione Foundation di `String.contains`. Il ramo a `0x1000B181C` controlla il risultato. Il ramo positivo usa una tabella di salti per scegliere un identificativo di navigazione. Tra le stringhe raggiungibili figurano `instrumentHome9ToCloud10` e `instrumentHome9ToInstrumentDetailRec24`. Il blocco converte la stringa scelta in NSString prima della chiamata Objective-C.

**Verificato.** L'app usa `15700PQA` come condizione di navigazione. I metadati Swift distinguono il nome dello strumento dal campo `metaprotocol` in `InstrumentModel` e includono un campo `json` in `InstrumentListPayload`. La risorsa `protocol-15700.json` espone il nome `15700PQA`. Il confronto nei byte leggibili è a valle di un valore già disponibile e non documenta la scelta iniziale del file.

**Ipotesi supportata.** PQA820 può usare `15700PQA` in HTAnalisys. Convergono l'appartenenza alla famiglia 15700 in TopView, la compatibilità app/modello dichiarata da HT, gli offset condivisi e i comandi generici A4/A5. La voce PQA 820 nella demo della sessione precedente conferma la presenza del modello nella documentazione dell'app.

**Aperto.** Manca una riga di catalogo o una catena di chiamate verificata che colleghi l'identificazione di PQA820 a `protocol-15700.json` in questa versione iOS. I campi del catalogo individuati offrono un possibile punto d'aggancio, ma la loro presenza non basta per stabilire da dove provenga la mappa. La condizione di navigazione non prova il caricamento di quella risorsa per il modello. Nessun accesso al cloud HT, al contenitore app o a memoria di processo.

## Coda dell'HED

Tre lettori TopView acquisiscono i primi 191 byte. Nel campione da 195 byte la coda da offset 191 è `00 0A 0A 0A`. Le due copie locali individuate hanno lo stesso hash e contano come un solo campione.

**Verificato nel codice.** `Read_SingleRecordHeader` in GDATA invia `0x82` (istruzione `0x11035C12`), chiama il ricevitore a `0x11035C48` e restituisce il suo array a `0x11035C58`. `Read_RecordingHeader` (MethodDef 13443) usa quello stesso array come sorgente e destinazione di `Buffer.BlockCopy` a IL_005E. La sorgente parte da 1 e la destinazione da 0. La lunghezza copiata è `N−1` e l'array continua a occupare `N` byte. Sul percorso esaminato la posizione `N−2` riceve il vecchio ultimo byte e la posizione `N−1` lo conserva. L'eventuale aggiornamento del testo firmware/versione interviene a offset 29 per 14 byte.

I chiamanti per il trasferimento ordinario (13445, IL_0047) e generico (13534, IL_00D7) passano lo stesso buffer al salvataggio HED da offset 0, con lunghezza `−1`. Il writer 13496 prende il ramo senza lunghezza positiva, passando la lunghezza intera al writer. Il percorso di copia USB (11137, IL_003E) è distinto e non prova l'applicazione di `BlockCopy` ai file disponibili.

**Spiegazione condizionata alla provenienza.** Se il campione è stato salvato da `Read_RecordingHeader` con un buffer di 195 byte, TopView ha duplicato l'ultimo byte del buffer a valle della ricezione. Per il valore osservato ciò spiega la coppia finale `0A 0A`. La copia lascia invariata la lunghezza. La differenza fra 191 e 195 byte non nasce da questa istruzione.

**Aperto.** Non sappiamo quale ramo abbia prodotto il campione, come si sia formato il buffer di 195 byte in quel trasferimento, né a cosa corrispondano i primi byte della coda. La ricezione GDATA usa la lunghezza del frame e dirama fra seriale e socket. Non è stato osservato il frame originale. `0A` è anche il codice ASCII di un avanzamento riga. L'uguaglianza numerica da sola non identifica un terminatore del file. La coda resta fuori dai campi decodificati.

## Verifiche e riproducibilità

Controllati SHA-256 dei binari, simboli indiretti e istruzioni ARM64, tre istruzioni x86 di lettura dell'header e offset/opcode di sei metodi .NET riletti con dncil. Un esempio artificiale verifica l'effetto della copia sovrapposta. Script ed esiti completi restano in `/private/tmp/ht-ios-static/verify-tail-selection.py` e `tail-selection-audit.json`, fuori dal repository.
