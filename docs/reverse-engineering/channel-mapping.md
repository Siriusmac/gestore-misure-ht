# Mappatura gruppi — indici a partire da 1

| Gruppi | Interpretazione ipotizzata | Stato |
| --- | --- | --- |
| 1–3 | Tensioni di fase, V | Compatibilità numerica; associazione delle fasi non certificata |
| 4–6 | Tensioni concatenate, V | Compatibilità numerica; coppie di fasi sconosciute |
| 7 | Frequenza, Hz | Compatibilità numerica; 82 eccezioni nell'ordine degli estremi |
| 8–179 | Gruppo N | Significato, unità, segno e scala sconosciuti |

Nessuna mappatura è validata contro TopView. Non assegnare correnti, potenze, energia, fattore di potenza, armoniche o THD sulla sola plausibilità numerica. Conservare i tre valori nell'ordine originale e distinguere indice del record da timestamp.

Il codice usa indici di gruppo da zero; l'interfaccia e i CSV usano G1–G179. I sei byte finali per record sono esterni ai gruppi del prototipo e restano da interpretare.

L’analisi dei metadati statici supporta l’ordine ipotizzato dei primi sette gruppi, ma non lo certifica; vedere [TopView-static](TopView-static.md). Nei gruppi successivi i tre numeri potrebbero riferirsi a grandezze diverse. La suddivisione in triple del prototipo non deve diventare una specifica del formato.
