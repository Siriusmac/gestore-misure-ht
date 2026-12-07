# PQA820 — PER, risultati del 7 dicembre 2026

## Dati osservati e confronto strutturale

- Campione locale di 3.040.000 byte; 1.880 record da 1.617 byte più 40 byte FF finali.
- Il conteggio è letto anche nell'HED, non soltanto ricavato per divisione.
- Il sistema elettrico e la maschera HED, confrontati con RecordingChannels di HTRecordings.dat, selezionano 539 campi fisici: **539 × 3 = 1.617**. L'allineamento non lascia byte residui.
- I primi 537 campi hanno ordinali fisici 0–536; gli ultimi due hanno ordinali speciali 10000 e 10001, etichettati V_bat e I_bat. Queste etichette provengono dai metadati: unità e significato operativo dei due valori non sono validati.
- Le prime 231 posizioni contengono 77 triple Avg/Max/Min. Seguono 306 valori singoli in sei blocchi di 51: THD, DC, armoniche 1–49 per V1, V2, V3, I1, I2 e I3. Non applicare le etichette min/max ai vecchi gruppi 78–179.

La relazione dei metadati con il file è sostenuta anche dalle query del provider nativo: filtro per sistema, selezione tramite bit, esclusione dei campi Virtual e ordinamento dei campi fisici. Le regole per altre maschere e altri DataType restano da verificare. Non copiare le tabelle complete nel repository.

## Correzione della decodifica numerica

Il parser nativo HTRecordings.dll contiene una routine che scambia i primi due byte, li interpreta come intero signed a 16 bit e moltiplica per una potenza di dieci con esponente signed a 8 bit. Riscontri statici: routine a RVA `0x9D40`, mantissa trattata come VB Integer/VT_I2, conversione a RVA `0x9DEC–0x9E90`. Il percorso di lettura dati usa tale conversione.

Formula per il percorso esaminato:

`valore = int16_big_endian × 10 ^ int8`

Il wrapper .NET contiene anche una funzione simile con mantissa unsigned: la sua presenza non basta a scegliere la decodifica del percorso nativo. Il prototipo v0.1.0 usava unsigned e poteva mostrare valori errati nei gruppi non identificati e nelle armoniche con bit di segno attivo. La v0.2.0 integra il decoder signed separato dalla UI, con i limiti di validazione indicati sotto.

### Controllo indipendente della mantissa signed

Confrontata la THD memorizzata con `100 × sqrt(sum(h2²…h49²)) / abs(h1)`, escludendo dal confronto la sequenza candidata FFFF00 e i casi non calcolabili. Questa formula è un controllo di coerenza, non una replica del calcolo interno dello strumento.

| Canale | Record confrontati | Errore relativo mediano unsigned | Errore relativo mediano signed | Signed entro 1% |
| --- | ---: | ---: | ---: | ---: |
| V1 | 1871 | 5373,97% | 0,139% | 1824 |
| V2 | 1869 | 5438,74% | 0,177% | 1818 |
| V3 | 1870 | 5469,04% | 0,140% | 1837 |
| I1 | 1868 | 2256,80% | 0,285% | 1427 |
| I2 | 1866 | 2271,78% | 0,411% | 1204 |
| I3 | 1867 | 2329,00% | 0,328% | 1415 |

Le differenze residue restano visibili: integrazione, arrotondamento, armoniche incluse e condizioni transitorie non sono completamente spiegati. Il segno dei coefficienti va conservato; non convertirli automaticamente in ampiezze positive.

Un ulteriore controllo sul totale di potenza attiva e sulla somma delle tre fasi confronta 1.870 record: errore relativo mediano circa 0,0213%, 1.856 entro 1%. I 14 casi oltre soglia non sono stati nascosti e richiedono approfondimento.

## Timestamp dei record

I record PER esaminati non contengono un timestamp esplicito individuato. Il provider costruisce la colonna temporale come `EffectiveStart + (riga - 1) × periodo`, con righe numerate da 1. Nel codice nativo la conversione in giorni OLE divide per 86.400 (RVA `0x967B`), moltiplica per riga meno uno e aggiunge la data iniziale (RVA `0x9694–0x96CC`). Il percorso .NET di calcolo della fine usa AddSeconds (MethodDef 12917).

Quindi l'ultimo timestamp è inizio + (N−1)×periodo; la fine di copertura è inizio + N×periodo. Sono due estremi diversi. Il passo di 5 secondi è il periodo di integrazione dei record, non la frequenza di campionamento delle forme d'onda. Nessun fuso orario è stato identificato.

## Anomalie e regole ancora aperte

- Sequenza FFFF00 frequente su campi non disponibili: candidata sentinella, interpretazione completa non validata. FFFF con esponente diverso può codificare un numero negativo legittimo; non scartare qualsiasi mantissa FFFF.
- L'esclusione degli esponenti fuori [-12,12] del prototipo non è giustificata dal formato osservato. Nel campione gli esponenti osservati sono -3, -2, -1, 0, 1, 2.
- Dopo conversione signed ed esclusione della sola sentinella candidata, persistono 82 violazioni dell'ordine nel canale freq su 1.880 record; 661 su 1.216 confrontabili per dpfti+ e 233 su 720 per dpftc+. Non riordinare gli estremi: la semantica dei fattori di spostamento e delle relative condizioni deve essere chiarita.
- Precisione del provider e del wrapper: esistono passaggi float32 e double; nessuna promessa di equivalenza bit a bit con TopView.
- Manca confronto con CSV/Excel TopView della stessa registrazione, calibrazione, interpretazione completa di polarità e scale ausiliarie e campioni con selezioni differenti.

Lo strumento di ricerca indipendente `tools/pqa820_research.py` produce soltanto un report locale esterno al repository. La webapp v0.2.0 integra signed, timestamp ricostruiti, modello dei canali e stati espliciti, limitandosi al profilo completo esaminato.
