# PQA820 — PER

## Dati verificati sul solo campione locale, 7 dicembre 2026

- Dimensione: 3.040.000 byte.
- Decomposizione aritmetica esatta: 1.880 × 1.617 + 40.
- Gli ultimi 40 byte sono tutti `FF`.
- 179 × 9 = 1.611: restano **6 byte per record**. Non sono un prefisso validato. Il prototipo legge i gruppi a partire dall'offset zero del record e ignora i sei byte finali.
- I sei byte finali assumono 201 sequenze distinte nel campione: non possono essere trattati come padding costante.

## Ipotesi supportate

Record con passo di 1.617 byte, gruppi di nove byte, ciascuno con tre numeri. Ogni numero è letto come mantissa unsigned big endian (due byte) ed esponente signed (un byte), M × 10^E. I primi sei gruppi restituiscono numeri compatibili con tensioni e il settimo con frequenza; questo non certifica grandezze, ordine delle fasi o scala degli altri gruppi.

L'ordine ipotizzato è centrale, massimo, minimo. Nei primi sei gruppi tutti i 1.880 record rispettano terzo ≤ primo ≤ secondo. Nel settimo **82 record non lo rispettano**: il primo valore è inferiore al terzo. Non correggere, riordinare o nascondere questi dati per farli rientrare nell'ipotesi.

## Ipotesi non validate

- Semantica centrale/media e min/max; fattori di scala, segno, valori sentinella.
- Euristiche del prototipo: mantissa 65535 ed esponente fuori [-12,12] diventano null. La validità di queste esclusioni non è dimostrata.
- Passo temporale di cinque secondi. Nessun timestamp è stato identificato; il nome del file non basta a certificare la cadenza. Nessun asse temporale deve applicarlo implicitamente.
- Applicabilità della struttura ad altre registrazioni o modelli.

## Campi sconosciuti

Sei byte finali di ogni record, gruppi oltre quelli plausibili, metadati temporali, segni e campi di stato. I 40 byte FF sono osservati come coda del campione; funzione formale non documentata.

## Test

`tools/inspect_sample.py` ripete conteggi e controlli locali senza esportare misure. I test sintetici esercitano importazione, ordinamento iniziale e CSV, senza validare la semantica elettrica. Necessario un confronto sistematico con CSV/Excel TopView della medesima registrazione.

## Nuova pista dai metadati statici

Vedere [TopView-static](TopView-static.md): 539 campi fisici nei metadati di un sistema trifase, di cui due con ordinali speciali; 539 × 3 coincide con il passo ipotizzato. I sei byte finali restano sconosciuti. I gruppi oltre quelli iniziali potrebbero contenere tre parametri diversi: la suddivisione in 179 triple non implica 179 canali elettrici con estremi. Nessuna associazione aggiuntiva è validata.
