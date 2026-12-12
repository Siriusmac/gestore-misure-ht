# Gestore Misure HT

Webapp indipendente **v0.3.0** per registrazioni HT Instruments, con elaborazione locale nel browser e priorità a Safari su macOS. Nessun servizio a pagamento, dipendenza runtime esterna, codice proprietario o software Windows necessario.

Applicazione: https://siriusmac.github.io/gestore-misure-ht/

## Utilizzo

Aprire il sito oppure `index.html` con la cartella `src` accanto. Selezionare insieme HED e PER dello stesso rilievo; ANO è facoltativo. Il selettore accetta tutti i file per evitare filtri dipendenti dal sistema operativo: estensioni, nomi, struttura e configurazione vengono verificati dal lettore.

La versione supporta **PQA820, DataType 0x2F, sistema 0x22 e la maschera del profilo trifase completo ricostruito**. Le altre configurazioni vengono rifiutate prima di assegnare i canali. Non è un lettore universale per tutti i formati HT.

Scegliere famiglia e canale per vedere grafico, tabella e statistiche. Sono disponibili 385 canali logici: 77 triple Avg/Max/Min, 306 valori singoli THD/DC/armoniche e due campi ausiliari, per 539 valori fisici per record. Le armoniche non ricevono minimi e massimi fittizi.

## Confronto di più canali

Scegli un canale e premi **Aggiungi il canale selezionato**. Puoi confrontare fino a otto canali. I canali con la stessa unità si sovrappongono. I grafici con scale diverse condividono l'intervallo e il cursore. Seleziona un record dal cursore o facendo clic sul grafico.

Per ogni canale scegli la statistica e, se serve, una soglia superiore o inferiore. Il grafico mostra la linea di soglia e i record che la oltrepassano nella direzione scelta. Il riepilogo al cursore conta i canali oltre soglia nello stesso intervallo. Il confronto esclude FFFF00 e lascia un'interruzione dove mancano valori. I superamenti si riferiscono agli intervalli di integrazione.

## Attendibilità e incertezze visibili

- **Decodifica signed:** int16 big endian × 10^int8, sostenuta dall'analisi statica del percorso nativo e dal confronto indipendente THD/armoniche.
- **Tempi ricostruiti:** inizio e periodo letti dall'HED, timestamp di riga ricostruiti. Il periodo è quello di integrazione dei record, non il campionamento delle forme d'onda. Nessun fuso orario viene attribuito; l'ultimo timestamp e la fine di copertura sono distinti.
- **Mappatura strutturale:** nomi e disposizione sostenuti dai metadati e dai riscontri numerici; il [confronto CSV TopView](docs/reverse-engineering/TopView-CSV-validation.md) conferma esattamente i 534 campi comuni della stessa registrazione; cinque campi restano non confrontati.
- **Unità e segni:** il CSV TopView del campione documenta, fra le altre, W, VAR, VA, V/A per le componenti DC e % per u2. Le convenzioni dei fattori di potenza e le scale degli ausiliari restano da validare.
- **Marcatori candidati:** FFFF00 decodifica −1 e potrebbe indicare un dato mancante. È escluso inizialmente da grafici/statistiche, ma il numero e il suo stato restano in tabella e CSV. Una casella ne permette l'ispezione nei grafici. FFFF con altro esponente viene conservato come numero negativo.
- **Ordine degli estremi:** le eccezioni sono contate e mostrate senza riordinare i valori.
- **ANO:** vista grezza e distinzione fra conteggio HED e blocchi aggiuntivi; i residui o gli ordini diversi non ricevono il timestamp della registrazione corrente. Nessuna classificazione di tipo o severità.

Il lettore resta sperimentale: i risultati non sono ancora validati per diagnosi professionali. Le registrazioni non vengono inviate a server. La pagina e i suoi script sono scaricati normalmente dal sito, mentre tutti i file selezionati restano nel browser.

## Esportazioni

CSV UTF-8 con BOM, separatore `;`, virgola decimale. Il CSV del canale contiene valori singoli oppure la tripla effettiva, timestamp senza fuso, periodo, unità o indicazione di mancata validazione, stati e controllo dell'ordine degli estremi. Il CSV completo contiene 539 valori e 539 stati per ogni record, oltre ai quattro campi contestuali.

La tabella mostra i primi 100 record; grafici ed esportazioni usano tutti i record. I CSV non eliminano i marcatori candidati in base alla casella dell'interfaccia. File molto grandi e altre configurazioni richiedono ulteriori collaudi.

## Architettura e test

Non sono richiesti build o pacchetti runtime. Gli script classici locali permettono anche l'apertura diretta da filesystem.

- `src/channels.js`: modello indipendente generato per famiglie; nessuna tabella proprietaria incorporata.
- `src/decoder.js`: parser puro senza DOM, rete o dipendenze da TopView; riutilizzabile da Node o browser.
- `src/export.js`: esportazione CSV separata dalla UI.
- `src/comparison.js`: confronto multicanale, soglie e cursore condiviso.
- `src/app.js` e `src/style.css`: importazione, stato, tabella e grafico.

```sh
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -p 'test_*.py'
python3 -m http.server 8000 --bind 127.0.0.1
```

Aprire http://127.0.0.1:8000. I test tracciati usano esclusivamente dati sintetici. Il workflow GitHub esegue entrambe le suite. Lo stato dei collaudi reali e del deploy è in [current-state](docs/work-in-progress/current-state.md).

## Ricerca locale

`tools/pqa820_research.py` confronta HED/PER/ANO con un CSV RecordingChannels estratto esternamente. Non include tabelle proprietarie e non modifica il decoder runtime. Il report contiene orari e metadati reali: salvarlo fuori dal repository.

```sh
python3 tools/pqa820_research.py --hed /percorso/registrazione.HED \
  --per /percorso/registrazione.PER --ano /percorso/registrazione.ANO \
  --metadata /tmp/ht-topview-static/channel-metadata.csv \
  --output /tmp/ht-topview-static/pqa820-research-report.json
```

`tools/inspect_sample.py` conserva il controllo strutturale iniziale. Installer, originali, esportazioni reali, tabelle estratte e disassemblati devono rimanere fuori dal repository e dalla cronologia Git.

## Documentazione

[Architettura](docs/architecture.md), [HED](docs/reverse-engineering/PQA820-HED.md), [PER](docs/reverse-engineering/PQA820-PER.md), [ANO](docs/reverse-engineering/PQA820-ANO.md), [mappatura](docs/reverse-engineering/channel-mapping.md), [analisi statica](docs/reverse-engineering/TopView-static.md), [roadmap](docs/work-in-progress/roadmap.md) e [handoff](docs/work-in-progress/handoff.md).

Pages pubblica dalla root di `main`; `.nojekyll` evita trasformazioni. Non viene presunta una licenza di distribuzione aggiuntiva dalla sola visibilità pubblica del repository. Montserrat locale rimane un intervento futuro; la UI usa il font di sistema.
