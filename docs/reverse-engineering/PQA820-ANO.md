# PQA820 — ANO

## Dati verificati

Il campione locale è di 256 byte, divisibile in 16 blocchi da 16 byte. Il prototipo mostra una vista esadecimale a blocchi; accetta anche dimensioni differenti e un ultimo blocco parziale. ANO non è richiesto per leggere PER.

## Ipotesi non validate

Che il blocco da 16 byte corrisponda a un record logico e che il file rappresenti anomalie elettriche. Nessuna interpretazione di tipo, canale, severità, data o durata è validata.

## Campi sconosciuti

Tutti i campi e gli eventuali marcatori, metadati e sentinelle. Il numero di blocchi visualizzati non deve essere presentato come numero di eventi.

## Test e anomalie

Verificata soltanto la dimensione del campione. Test sintetico della visualizzazione esadecimale; nessuna validazione semantica. Non pubblicare dump reali.
