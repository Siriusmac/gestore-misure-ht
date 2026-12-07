# PQA820 — HED

## Dati verificati sul solo campione locale, 7 dicembre 2026

- Dimensione: 195 byte.
- Stringa ASCII `PQA820` presente a offset 13, contando da zero.
- Il prototipo legge i byte [4,44), verifica la dimensione e cerca il modello in questa finestra.

## Ipotesi supportate

La stringa costituisce un riferimento al modello dello strumento. Non è una prova che altri file HED PQA820 abbiano sempre la medesima struttura.

## Sconosciuti e ipotesi non validate

Mappatura degli altri byte, versione del formato, configurazione, identificativi, date, periodo e checksum. Non pubblicare dump o stringhe complete dell'intestazione: possono contenere dati identificativi.

## Test e anomalie

Ispezione locale di dimensione e posizione della stringa; fixture sintetiche per accettazione del modello ed errori. Nessun confronto con specifiche ufficiali o esportazione TopView disponibile.
