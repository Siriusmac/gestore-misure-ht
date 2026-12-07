# Mappatura canali — ricostruzione statica del 7 dicembre 2026

## Livello dell'evidenza

La disposizione seguente allinea i metadati esterni al sistema e alla maschera HED del campione. Il numero dei campi, l'ordine iniziale, il bilancio delle potenze e il controllo THD sostengono l'allineamento. È una ricostruzione verificata strutturalmente e sostenuta numericamente, non una validazione metrologica o un confronto con i valori esportati da TopView.

La v0.2.0 espone i canali ricostruiti e genera i 539 descrittori tramite regole indipendenti per famiglie in src/channels.js. Il risultato è stato confrontato localmente con tutti gli offset e codici del report esterno. Non vengono distribuiti tabella proprietaria, database o disassemblati. Le unità non validate restano indicate come tali.

## Prime triple: numerazione del vecchio prototipo

| Gruppi, da 1 | Codici individuati nei metadati | Stato |
| --- | --- | --- |
| 1–3 | V1, V2, V3 | Triple Avg/Max/Min; tensioni di fase |
| 4–6 | V12, V23, V31 | Triple Avg/Max/Min; tensioni concatenate |
| 7 | freq | Tripla; 82 eccezioni nell'ordine degli estremi |
| 8 | In | Corrente di neutro nei metadati |
| 9–11 | I1, I2, I3 | Correnti di fase; unità A nei metadati UI |
| 12–15 | Pt+, P1+, P2+, P3+ | Totale e fasi della famiglia P; bilancio numerico coerente nella maggior parte dei record |
| 16–23 | Famiglie Q con suffissi i+/c+ | Totale e fasi; polarità e quadranti da validare |
| 24–27 | St+, S1+, S2+, S3+ | Famiglia S, totale e fasi |
| 28–35 | Famiglie Pf con suffissi i+/c+ | Fattori di potenza nei metadati; convenzioni da validare |
| 36–43 | Famiglie dpf con suffissi i+/c+ | Fattori di spostamento nei metadati; anomalie di ordinamento nei due canali totali |
| 44–59 | Famiglie P, Q, S con suffissi negativi | Distinte dalle precedenti; non attribuire automaticamente importazione/esportazione |
| 60–75 | Famiglie Pf e dpf con suffissi negativi | Convenzioni di segno da validare |
| 76–77 | u2, u0 | Codici di squilibrio nei metadati; definizioni e unità da verificare |

Queste sono **77** triple, non 179. Il suffisso Avg è osservato nei metadati e non significa valore istantaneo.

## Valori singoli successivi

Indici fisici del payload da zero; l'offset di ciascun valore è indice × 3.

| Indici | Disposizione ricostruita |
| --- | --- |
| 231–281 | THD, DC, armoniche 1–49 di V1 |
| 282–332 | THD, DC, armoniche 1–49 di V2 |
| 333–383 | THD, DC, armoniche 1–49 di V3 |
| 384–434 | THD, DC, armoniche 1–49 di I1 |
| 435–485 | THD, DC, armoniche 1–49 di I2 |
| 486–536 | THD, DC, armoniche 1–49 di I3 |
| 537–538 | Campi con etichette V_bat e I_bat, ordinali speciali 10000/10001; unità e scale sconosciute |

I vecchi gruppi 78–179 aggregano tre valori singoli diversi: le loro colonne centrale/massimo/minimo non costituiscono una mappatura semantica. I sei byte che il prototipo ignora sono inclusi nella disposizione candidata dei due campi speciali, ma il loro significato operativo resta aperto.

Riferimenti: [PER](PQA820-PER.md), [HED](PQA820-HED.md), [analisi statica](TopView-static.md).
