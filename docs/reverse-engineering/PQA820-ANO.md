# PQA820 — ANO, riscontri temporali del 7 dicembre 2026

## Verificato sul campione e nel lettore statico

Il campione contiene 256 byte, cioè 16 blocchi completi da 16 byte. Il lettore TopView distingue blocchi da 16 o 17 byte in base al bit 7 del primo byte; il campione appartiene alla variante da 16. Non è una regola universale per ANO.

`LoadDataFromAnomaliesFile` (MethodDef 13793) e `Convert_VoltageAnomalies` (13444) individuano:

| Offset nel blocco | Byte | Campo osservato |
| --- | --- | --- |
| 0 | 1 | Flag: tre bit bassi per fase, 4 normalizzato a fase 3; bit 3 TypeUpDown |
| 1 | 2 | OrderNumber big endian |
| 3 | 4 | Offset big endian |
| 7 | 4 | Duration big endian |
| 11 | 3 | Estremo convertito da mantissa signed, esponente signed e radice quadrata |
| 14–15 | 2 | Non interpretati in questa sessione per la variante da 16 byte |

A frequenza nominale 50 Hz il lettore moltiplica Offset e Duration per 10 millisecondi: unità di mezzo ciclo. Il tempo è ricostruito rispetto a EffectiveStart, con secondi iniziali posti a zero. Il bit TypeUpDown non esaurisce la semantica degli altri flag: non assegnare automaticamente una classificazione completa a ogni blocco.

## Discrepanza da conservare

L'HED dichiara **9 anomalie**, mentre il file contiene 16 blocchi. I primi nove hanno OrderNumber 1, coincidente con l'HED. Gli ultimi sette hanno OrderNumber 5. Il lettore statico itera secondo il conteggio dichiarato: non è corretto attribuire indiscriminatamente tutti i blocchi alla registrazione corrente o generare per i residui timestamp ancorati al suo inizio.

La causa della presenza dei sette blocchi residui è sconosciuta. Potrebbero appartenere a un'altra registrazione o essere residui di gestione/esportazione; nessuna delle due spiegazioni è stata validata. I sette blocchi restano separati nel report di ricerca.

## Riscontro incrociato

Due insiemi di blocchi dichiarati, con durata ricostruita di circa 9 e 51 secondi, si collocano in corrispondenza delle sequenze di tensione nulla nel PER. Questo sostiene l'ancoraggio temporale; non prova da solo il tipo di evento o l'accuratezza dell'orologio. I tempi specifici e gli estremi misurati rimangono nel report locale.

## Test e limiti

Test sintetici per layout, conteggio dichiarato, residui, numero d'ordine, fase e offset temporale. La v0.2.0 conserva la vista grezza e distingue i blocchi dichiarati dai residui. Attribuisce un timestamp ricostruito soltanto ai blocchi dichiarati con numero d’ordine coerente e frequenza nominale 50 Hz. Non interpreta tipo, estremo o severità. Nessun dump reale pubblicato.
