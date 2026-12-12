# Confronto con esportazione CSV TopView — 12 dicembre 2026

## Ambito e risultato

L'utente ha fornito un CSV dichiarato esportato direttamente da TopView per la stessa registrazione HED/PER già analizzata. Il confronto verifica la corrispondenza dei dati, non l'autenticità del processo di esportazione né l'accuratezza metrologica dello strumento. Nessun componente TopView è stato eseguito.

**Tutti i 1.003.920 valori dei 534 campi comuni su 1.880 record coincidono esattamente in aritmetica decimale.** Tutti i timestamp corrispondono alla griglia ricostruita dall'HED, senza salti, duplicati o scarti: intervallo fra record di 5 secondi. Nessun fuso orario viene attestato dal CSV.

Confronto limitato al profilo attuale DataType 0x2F, sistema 0x22 e maschera completa. Un singolo export non definisce altre configurazioni o versioni del formato.

## Metodo e copertura

Il file dichiara `sep=|`, è UTF-8 senza BOM, usa virgola decimale e presenta un campo finale vuoto. Intestazione e righe hanno 568 campi: Time, 566 colonne numeriche e campo vuoto. Sono presenti 1.880 righe di dati, tutte della stessa larghezza; nessuna duplicazione dei nomi di colonna.

Associazione per nome esatto del campo, rimuovendo soltanto il suffisso di unità fra parentesi quadre. Nessun abbinamento per posizione nel CSV, nessuno spostamento temporale scelto per migliorare il risultato. Il PER è letto a passo 1.617 byte, verificando conteggio HED e coda di 40 byte FF. Per ogni campo comune, confronto fra numero CSV e int16 big endian signed × 10^int8 con `Decimal`, senza tolleranza e senza esclusione dei marcatori.

| Copertura | Riscontro |
| --- | --- |
| Campi PER confrontati | 534 su 539 |
| Valori decimali coincidenti | 1.003.920 su 1.003.920; zero differenze |
| Timestamp | 1.880 su 1.880 coincidenti; passo 5 s |
| Campi PER assenti nel CSV | u0_Avg, u0_Max, u0_Min, V_bat, I_bat |
| Colonne numeriche aggiuntive nel CSV | 32 energie, con prefissi Ea, Er, Es |

Il decoder reale `src/decoder.js` è stato verificato separatamente tramite Node sugli stessi campi: nessuno scarto oltre l'aritmetica binaria. 962.893 numeri coincidono anche con uguaglianza JavaScript stretta; 41.027 differiscono soltanto nella rappresentazione float64, con massimo `abs(decoded−CSV)/max(1,abs(CSV))` pari a circa 2,22 × 10⁻¹⁶. Questo non contraddice l'uguaglianza decimale esatta.

## Signed, FFFF00 ed estremi

| Controllo sui campi comuni | Riscontro |
| --- | --- |
| Sequenze FFFF00 | 133.533; tutte esportate numericamente come −1 |
| Numeri negativi con altra codifica | 35.625; tutti coincidenti esattamente con il CSV |
| Eccezioni freq Avg/Max/Min | 82 anche nel CSV |
| Eccezioni dpfti+ | 661, tutte con Min = Max = 1 e Avg inferiore |
| Eccezioni dpftc+ | 233, tutte con Min = Max = 1 e Avg inferiore |

Il CSV conferma che gli estremi anomali vengono esportati senza correzione in questi record. Non identifica chi li abbia prodotti né la ragione fisica o algoritmica. Resta valida la distinzione del [percorso GDATA](GDATA-static.md) tra trasporto e produzione del payload.

FFFF00 esportato come −1 è ora **osservato in questo export**. Non prova che −1 sia sempre mancante, né che tutti i consumatori TopView lo trattino allo stesso modo. Il CSV non attesta il disegno dei punti nel grafico. La webapp conserva marcatore candidato, valore grezzo e propria politica prudente; nessuna modifica silenziosa alle regole.

## Unità e colonne aggiuntive

Le intestazioni dell'export attestano, per i campi presenti: tensioni e armoniche/DC di tensione in V; correnti e armoniche/DC di corrente in A; frequenza in Hz; potenze P in W, Q in VAR, S in VA; THD e u2 in %. I fattori Pf/dpf non hanno un suffisso di unità. Sono unità dichiarate dall'export del campione, non validazione di scala, rapporti TA/TV o convenzioni dei quadranti in generale. Le cinque colonne non esportate restano prive di confronto diretto.

Le 32 colonne aggiuntive hanno intestazioni di energia attiva Wh, reattiva VARh e apparente VAh. Non sono campi aggiuntivi individuati nel record PER attuale. Un controllo indipendente trova coerenza numerica con somme cumulative dei corrispondenti Avg di potenza × 5/3600 a partire dal primo record: massimo scarto `abs(somma−export)/max(1,abs(somma))` circa 5,28 × 10⁻⁷. Non vi è uguaglianza decimale esatta; precisione interna, arrotondamento, convenzioni e algoritmo TopView non sono ricostruiti da questo solo confronto. Non aggiungere queste energie al decoder come misure memorizzate.

## Conseguenze e limiti

La mappatura e la formula sono confermate da confronto esterno per i 534 campi comuni del campione. u0 e i due ausiliari restano fuori da tale verifica; nessuna estensione dei profili. La causa degli estremi dpf a 1 e la semantica universale FFFF00 restano aperte. Non sono attestati rapporti TA/TV, fuso, accuratezza o conformità professionale.

Runtime e interfaccia invariati; i testi della webapp non sono ancora aggiornati a questa nuova evidenza. Nessuna nuova prova browser necessaria per questa sola ricerca documentale. Nessun commit, push o deploy eseguito nella sessione di confronto.

Originali immutati nelle rispettive cartelle esterne. Script, hash SHA-256, confronto completo per campo e controllo energie conservati esclusivamente in `/private/tmp/ht-csv-validation`: `compare.py`, `comparison.json`, `runtime.cjs`, `runtime.json`, `energy-check.json`. Non includere nel repository il CSV, i dati riga per riga o l'intera intestazione esportata.
