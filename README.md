# Gestore Misure HT

Webapp indipendente **v0.5.0** per registrazioni HT Instruments, con elaborazione locale nel browser e priorità a Safari su macOS. Nessun servizio a pagamento, dipendenza runtime esterna, codice proprietario o software Windows necessario.

Applicazione: https://siriusmac.github.io/gestore-misure-ht/

## Utilizzo

Aprire il sito oppure `index.html` con la cartella `src` accanto. Caricare PER e HED dello stesso rilievo nei rispettivi campi. ANO è facoltativo e si può rimuovere con il suo pulsante. Ogni campo accetta soltanto l’estensione indicata. Il lettore verifica anche nomi, struttura e configurazione.

Il campo facoltativo **Nome cliente** precede i selettori. Il nome inserito diventa il prefisso dei file esportati e compare nell’intestazione di ogni pagina dei PDF di tutte le modalità. Se il campo è vuoto, i download usano il nome della registrazione. Il valore resta nella pagina durante la sessione e non viene inviato.

La versione supporta **PQA820, DataType 0x2F, sistema 0x22 e la maschera del profilo trifase completo ricostruito**. Le altre configurazioni vengono rifiutate prima di assegnare i canali. Non è un lettore universale per tutti i formati HT.

Scegliere famiglia e canale per vedere grafico, tabella e statistiche. Sono disponibili 385 canali logici: 77 triple Avg/Max/Min, 306 valori singoli THD/DC/armoniche e due campi ausiliari, per 539 valori fisici per record. Le armoniche non ricevono minimi e massimi fittizi.

## Modalità di consultazione

Dopo ogni importazione scegli **Manuale** per esplorare i grafici, **Assistita** per una soglia personalizzata, **ANT** per la ricerca automatica oppure **Comparativa** per confrontare due intervalli. Puoi passare da una modalità all’altra mantenendo le impostazioni della registrazione aperta.

In Assistita scegli una famiglia e un canale, quindi statistica, direzione e soglia. La finestra iniziale è l’intera registrazione. Il grafico e la lista si aggiornano quando modifichi i parametri. I superamenti consecutivi formano un episodio. La durata comprende tutti i periodi di integrazione coinvolti fino al termine dell’ultimo record, escluso dall’intervallo. Apri un episodio e scegli il record per consultare i valori delle famiglie allo stesso timestamp. Il dettaglio conserva i marcatori FFFF00 e indica gli estremi incoerenti. Il rilevamento a soglia esclude i marcatori e riporta il numero di record valutati.

Il dettaglio evento di **Manuale**, **Assistita** e **ANT** mostra le curve attive del riepilogo, con fino a cinque record prima e dopo l’evento. La fascia indica l’intervallo e la linea tratteggiata segue il record consultato. La legenda riporta i valori di quel record. Il grafico di dettaglio resta disponibile anche per gli eventi marcati **Ignora nel report**.

Nel dettaglio, **Elimina evento** rimuove l’evento dalla lista, dal riepilogo degli eventi e dalle esportazioni dopo conferma. In Assistita e ANT l’esclusione vale per tutti i record dell’episodio nella modalità corrente fino al prossimo caricamento. Le misure della registrazione rimangono consultabili.

### Confronto tra intervalli

In **Comparativa** scegli il canale di riferimento e imposta gli estremi di A e B trascinando le linee sul grafico o usando i quattro cursori. La selezione si aggancia ai record PER. Gli orari dello strumento, la fine esclusa, la durata e il conteggio dei record sono indicati per entrambi gli intervalli.

Premi **Confronta intervalli**. Ogni famiglia ha un grafico e permette di scegliere il canale e la statistica. Le curve usano il tempo trascorso dal primo record di ciascun intervallo e una scala verticale comune. Gli intervalli possono avere durate diverse. Il riepilogo mostra media, minimo, massimo, campioni validi ed esclusi e la differenza tra le medie B meno A. Il PDF include gli intervalli, i grafici e le statistiche delle famiglie e la vista della registrazione con A e B.

### Ricerca automatica ANT

Selezionando **ANT**, la ricerca parte sull’intera registrazione. Puoi restringere l’intervallo. Il profilo segnala per fase la tensione media fuori da 207–253 V, la THD di tensione sopra 8%, la THD di corrente sopra 20% con almeno 1 kVA assorbito e il PF induttivo medio sotto 0,90 con almeno 1 kVA e 300 var induttivi assorbiti. Le soglie sono indicative e sono visibili sotto **Criteri di ricerca ANT**. Gli zeri di tensione, gli eventi brevi ANO e i transitori impulsivi non sono classificati da questa ricerca.

Ogni record che attiva almeno un criterio ANT può far parte di un episodio, anche quando il criterio cambia tra record consecutivi. Il dettaglio mostra i criteri del record selezionato insieme ai valori delle altre famiglie. CSV ed Excel contengono una riga per criterio scattato, con intervallo e stato dell’episodio. Una segnalazione è compatibile con un potenziale intervento di ANT e non dimostra l’efficacia del dispositivo.

### Report assistito

Il **Riepilogo per fase** in Assistita e ANT riporta soglia, campioni valutati ed esclusi, percentuale in fascia e distribuzione dei campioni nel periodo analizzato. In Assistita la soglia e la statistica scelte si applicano ai canali equivalenti delle tre fasi o delle tre coppie concatenate. Le misure senza equivalente di fase, come la frequenza e la corrente di neutro, hanno una riga propria. In ANT il riepilogo è distinto per criterio e applica anche le condizioni di carico previste. Un valore sul limite è in fascia. Se mancano campioni valutabili, la percentuale è indicata con un trattino. Gli istogrammi di uno stesso criterio condividono le scale e distinguono i campioni in fascia da quelli fuori fascia. I conteggi precedono la gestione degli episodi.

Il riepilogo usa l'intervallo analizzato. Attiva le famiglie e scegli canale e statistica della curva per ciascuna. Le fasce verticali segnano la durata degli episodi.

Tutti gli episodi entrano nel report per impostazione iniziale. La spunta **Ignora nel report** esclude tutto l’episodio dal PDF e rimuove la fascia e i valori dei suoi record dalle curve del riepilogo. La finestra temporale resta la stessa. Le frecce scorrono gli episodi, compresi quelli ignorati. Se cambi periodo o soglia, un episodio risultante resta ignorato quando tutti i suoi record erano già marcati.

**Esporta PDF** è disponibile dopo un’analisi valida in Assistita e ANT, anche quando il periodo non contiene episodi o sono tutti ignorati. Il PDF apre con riepiloghi per fase e istogrammi. Se ci sono episodi inclusi, seguono i relativi grafici e le tabelle delle misure per ogni record. Il report eventi di Manuale apre ogni evento incluso con il grafico contestuale. In tutte le modalità l’ultima pagina mostra le curve attive e gli eventi mantenuti nel riepilogo generale.

**Esporta eventi in CSV** e **Esporta eventi in Excel** scaricano i singoli superamenti nell’intervallo selezionato, anche sulle altre pagine dell’elenco. La tabella riporta timestamp dello strumento, canale, statistica, valore, soglia, primo record, intervallo, durata e stato Ignora dell’episodio. I record ignorati restano nella tabella con il loro stato. Il file Excel è un foglio XLSX con colonne numeriche e intestazione filtrabile.

## Confronto di più canali

In **Misure**, scegli una famiglia e un canale. Premi **Aggiungi il canale selezionato** sulla stessa riga. Il riquadro **Scegli periodo** è sopra la scelta di famiglia e canale. L’intervallo è comune a tutte le famiglie. Puoi confrontare fino a otto canali.

Ogni famiglia raccoglie regolazioni e soglie. Apri **Visualizza grafico** per vedere il grafico della famiglia. I canali della stessa unità condividono la scala nel grafico della famiglia. Nel riepilogo tutte le curve sono sovrapposte, ciascuna con la scala Y del proprio colore. Il cursore e l'intervallo sono sincronizzati. Il pulsante **Elimina** rimuove la famiglia dal confronto.

Scegli la statistica e, se serve, una soglia superiore o inferiore per ogni canale. I campioni FFFF00 restano esclusi dai grafici e dalle soglie. I CSV li conservano con il valore e lo stato originali.

### Isolare un evento in modalità Manuale

Posiziona il cursore verde menta sul grafico riepilogativo, scegli la granularità da 1 s a 0,001 s e imposta la durata. Il campo **Inizio rispetto al cursore (s)** accetta anche uno scostamento negativo. Premi **Isola evento**. L’intervallo deve rientrare nella copertura della registrazione e contenere una durata compatibile con la granularità scelta.

Il dettaglio mostra gli estremi annotati e tutti i record PER che intersecano l’intervallo. I dati mantengono il proprio periodo di integrazione. La lista include frecce di navigazione, flag **Ignora nel report** e grafico con le fasce annotate. CSV ed Excel esportano intervallo e copertura dei record per evento. Il PDF include i valori dei record degli eventi selezionati e il riepilogo. La lista appartiene alla registrazione aperta.

## Attendibilità e incertezze visibili

- **Decodifica signed:** int16 big endian × 10^int8, sostenuta dall'analisi statica del percorso nativo e dal confronto indipendente THD/armoniche.
- **Tempi ricostruiti:** inizio e periodo letti dall'HED, timestamp di riga ricostruiti. Il periodo è quello di integrazione dei record, non il campionamento delle forme d'onda. Nessun fuso orario viene attribuito; l'ultimo timestamp e la fine di copertura sono distinti.
- **Mappatura strutturale:** nomi e disposizione sostenuti dai metadati e dai riscontri numerici; il [confronto CSV TopView](docs/reverse-engineering/TopView-CSV-validation.md) conferma esattamente i 534 campi comuni della stessa registrazione; cinque campi restano non confrontati.
- **Unità e segni:** il CSV TopView del campione documenta, fra le altre, W, VAR, VA, V/A per le componenti DC e % per u2. Le convenzioni dei fattori di potenza e le scale degli ausiliari restano da validare.
- **Marcatori candidati:** FFFF00 decodifica −1 e potrebbe indicare un dato mancante. I grafici e le soglie lo escludono. Il CSV conserva numero e stato. FFFF con altro esponente viene conservato come numero negativo.
- **Ordine degli estremi:** le eccezioni sono contate e mostrate senza riordinare i valori.
- **ANO:** l’importazione facoltativa conserva la lettura strutturale nel decoder. L’interfaccia delle misure è dedicata ai canali PER.

Il lettore resta sperimentale: i risultati non sono ancora validati per diagnosi professionali. Le registrazioni non vengono inviate a server. La pagina e i suoi script sono scaricati normalmente dal sito, mentre tutti i file selezionati restano nel browser.

## Esportazioni

In Manuale, **Esporta PDF periodo selezionato** usa i valori correnti di Da e A e **Esporta PDF completo** usa tutti i record. Entrambi scaricano il grafico delle curve del confronto in una pagina A4 orizzontale, con scale colorate e soglie. Il grafico include tutte le scale anche se il pannello sullo schermo è scorrevole. Sotto le esportazioni delle misure, **Gestione eventi** raccoglie gli eventi isolati e le loro esportazioni.

I CSV usano UTF-8 con BOM, separatore `;` e virgola decimale. In Manuale, **Esporta CSV periodo selezionato** usa i valori correnti di Da e A, con gli estremi inclusi. **Esporta CSV completo** usa tutti i record della registrazione. Entrambi includono tutte le famiglie per impostazione iniziale. La spunta **Solo famiglie di misurazioni selezionate** limita entrambi ai canali delle famiglie presenti nel confronto. Ogni riga mantiene il numero originale del record, il timestamp senza fuso, il periodo di integrazione e gli stati dei valori.

I grafici usano il periodo applicato con **Mostra intervallo**. Le esportazioni assistite usano la propria finestra di ricerca. File molto grandi e altre configurazioni richiedono ulteriori collaudi.

## Architettura e test

Non sono richiesti build o pacchetti runtime. Gli script classici locali permettono anche l'apertura diretta da filesystem.

- `src/channels.js`: modello indipendente generato per famiglie; nessuna tabella proprietaria incorporata.
- `src/decoder.js`: parser puro senza DOM, rete o dipendenze da TopView; riutilizzabile da Node o browser.
- `src/export.js`: esportazione CSV e righe della tabella eventi separate dalla UI.
- `src/xlsx.js`: foglio XLSX generato localmente senza dipendenze runtime.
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

Pages pubblica dalla root di `main`; `.nojekyll` evita trasformazioni. Non viene presunta una licenza di distribuzione aggiuntiva dalla sola visibilità pubblica del repository. La UI usa Montserrat ospitato localmente con licenza SIL OFL.
