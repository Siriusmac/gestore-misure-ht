# PQA820 — HED, risultati del 7 dicembre 2026

## Ambito delle evidenze

Un campione locale PQA820 di 195 byte, DataType `0x2F`. Analisi statica di Topview.exe 2.3.2.3 e confronto con i byte originali; nessuna esecuzione del software Windows. I timestamp effettivi e i testi identificativi rimangono nel report locale esterno al repository.

## Layout ricostruito

Offset da zero. Le associazioni seguenti sono osservate nel lettore statico `HTData.LoadRecordingData`, MethodDef 13794, RVA `0x22A450`: sequenza di letture e assegnazioni ai campi del dataset. Non sono una specifica ufficiale universale.

| Offset | Byte | Interpretazione osservata |
| --- | --- | --- |
| 0 | 1 | DataType, nel campione 0x2F |
| 1 | 2 | Numero d'ordine della registrazione, big endian |
| 3 | 1 | AlreadyDownloaded |
| 4 | 9 | Costruttore, testo identificativo da non esportare |
| 13 | 8 | Modello, PQA820 nel campione |
| 21 | 8 | Numero di serie, riservato |
| 29 | 14 | FirmwareRelease |
| 43 | 2 | BaudRate, campo numerico |
| 45 | 2 | MemorySize |
| 47 | 3 | Ultima calibrazione: anno breve, mese, giorno |
| 50 | 1 | Sistema elettrico e flag; solo il nibble basso seleziona il sistema |
| 51 | 1 | Frequenza nominale di rete |
| 52 | 2 | TVRatio |
| 54 | 2 | CurrentFullScale |
| 56 | 5 | EffectiveStart: YY, mese, giorno, ora, minuto; secondi impostati a zero |
| 61 | 5 | ProgrammedStart; mese zero indica assenza nel lettore |
| 66 | 5 | ProgrammedStop; mese zero indica assenza nel lettore |
| 71 | 4 | PeriodsAutonomy |
| 75 | 2 | IntegrationPeriods, big endian; unità secondi confermata dall'uso in AddSeconds |
| 77 | 1 | PeriodsRecordingEnabled |
| 78 | 1 | HarmonicsRecordingEnabled, campo distinto dalla maschera |
| 79 | 4 | IPRecorded, big endian; coincide esattamente con i record PER |
| 83 | 24 | RecordingLabel, riservata |
| 107 | 1 | PasswordEnabled |
| 108 | 1 | BatteryExausted, ortografia del software |
| 109 | 1 | Linguaggio |
| 110 | 26 | Maschera di selezione per il DataType esaminato |
| 136 | 2 | VReference |
| 138 | 1 | HighLimitPerc |
| 139 | 1 | LowLimitPerc |
| 140 | 4 | AnomaliesOccured, conteggio dichiarato big endian |
| 144–194 | 51 | Estensioni successive; non completamente interpretate in questa sessione |

Il sistema del campione è 0x22: il nibble basso 2 corrisponde nei metadati a trifase a quattro fili. Il nibble alto non va ignorato o reinterpretato senza ulteriori evidenze. `Set_MaxNumChannel`, MethodDef 13420, seleziona 26 byte per DataType >= 16 e 21 per quelli precedenti; questo non prova compatibilità generale con tali formati.

## Tempo verificato staticamente e sul campione

Il periodo memorizzato è 5 secondi e il conteggio è 1.880. Non sono più dedotti dalla plausibilità dei valori o dal solo nome del file. Il software usa `IntegrationPeriods × IPRecorded` in `DateTime.AddSeconds` per calcolare la copertura complessiva: 9.400 secondi, cioè 2 h 36 min 40 s.

Il lettore .NET converte l'anno con soglia 80: sotto 80 aggiunge 2000, altrimenti 1900 (`IntDate`, MethodDef 13830). Nessun secondo è presente nei cinque byte di EffectiveStart: lo zero è assegnato dal software. Nessuna informazione di fuso o UTC è stata identificata. Si tratta dell'ora civile dello strumento, senza certificazione della sua sincronizzazione.

## Test e limiti

Test sintetici per offset, conteggio, calendario, soglia dell'anno, intervallo e distinzione fra ultimo timestamp e termine di copertura. Resta necessario il confronto con un'esportazione TopView. Non pubblicare dump completi, etichette o numeri di serie.
