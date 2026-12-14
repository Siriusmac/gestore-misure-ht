# Handoff — v0.5.0, confronto tra intervalli

## v0.5.0 — Modalità Comparativa

Comparativa usa due intervalli della stessa registrazione. Il grafico di riferimento e quattro cursori impostano gli estremi al passo dei record PER. Gli intervalli possono avere durate diverse o sovrapporsi. Le etichette riportano gli orari dello strumento, la fine esclusa, la durata e il numero di record. Ogni famiglia ha un grafico con un canale e una statistica selezionabili. Le curve A e B usano una scala verticale comune e un asse orizzontale relativo all’inizio di ciascun intervallo. FFFF00 lascia un’interruzione ed è contato tra gli esclusi. La differenza fra medie è B meno A. Il PDF A4 orizzontale contiene gli estremi, nove pagine di confronto per famiglia e la vista dell’intera registrazione con gli intervalli evidenziati.

**Collaudo locale.** 41 test Node e 11 Python superati. Verificati in Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici i cursori con mouse e tastiera, intervalli di durata diversa, passaggio di modalità, scelta di canale e statistica, layout mobile, singolo record, PER malformato, importazione successiva e PDF. Controllati contenuto e resa del PDF comparativo di 11 pagine. Ripetuto in Chrome il flusso esistente di Assistita, ANT e Manuale. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.5.0 è stata pubblicata dal commit `ab89b8e`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49295809368) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49295807286) completati con successo. La pagina, i moduli modificati, lo stile e l’handoff pubblicati coincidono byte per byte con il rilascio. Chrome 159 ha ripetuto sul sito pubblico il collaudo con registrazioni sintetiche, compreso il PDF comparativo.

## v0.4.12 — PDF di Assistita e ANT senza episodi inclusi

Il PDF è disponibile dopo un’analisi valida in Assistita e ANT. Se il periodo non contiene episodi o sono tutti ignorati, il documento contiene i riepiloghi per fase con istogrammi e il grafico generale finale. I conteggi per fase si riferiscono all’analisi del periodo e i campioni degli episodi ignorati restano esclusi dalle curve del grafico finale. La testata usa il tracciato e il colore dello SVG fornito dall’utente, con il riquadro di visualizzazione rifilato attorno alla curva.

**Collaudo locale.** 40 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato l’SVG su desktop e mobile e i PDF con episodi inclusi, con tutti gli episodi ignorati e senza episodi rilevati. Nei due casi senza episodi inclusi, verificati visivamente i PDF A4 con 2 pagine in Assistita e 5 in ANT, intestazione cliente e grafico finale. Verificati anche CSV/XLSX, isolamento in Manuale, PER malformato e nuova importazione. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.12 è stata pubblicata dal commit `bb0381b`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49268236704) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49268234950) completati con successo. La pagina, il modulo modificato, lo stile, l’SVG e la documentazione verificata coincidono byte per byte con il rilascio. Chrome 159 ha ripetuto sul sito pubblico il collaudo con registrazioni sintetiche.

## v0.4.11 — Istogrammi nei PDF di Assistita e ANT

Il PDF apre con una pagina di riepilogo in Assistita e con quattro pagine per criterio in ANT. Le tabelle riportano soglie, campioni valutati ed esclusi e percentuali in fascia. I grafici usano le stesse classi e scale tra fasi omogenee. Tabelle e istogrammi riusano il riepilogo calcolato a video prima della gestione degli episodi. Seguono grafici e record dei soli episodi inclusi e il grafico generale occupa l’ultima pagina. L’intestazione cliente compare anche sulle nuove pagine. Il report Manuale conserva il proprio formato.

**Collaudo locale.** 40 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato download, inclusione degli episodi e risultato del filtro temporale. Verificati anche CSV/XLSX, isolamento in Manuale, PER malformato e nuova importazione. I PDF di prova di Assistita (29 pagine) e ANT (45) sono stati analizzati e resi in immagini. Controllati ordine delle pagine, valori e soglie, intestazione cliente, istogrammi anche con fasi prive di campioni valutabili e grafico finale. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.11 è stata pubblicata dal commit `d96b4b0`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49265762367) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49265761278) completati con successo. La pagina, i moduli controllati e la documentazione coincidono byte per byte con il rilascio. Chrome 159 ha ripetuto sul sito pubblico il download e il controllo dell’ordine delle pagine dei PDF sintetici.

## v0.4.10 — Riepilogo per fase

Assistita confronta la stessa statistica e soglia sulle tre fasi o sulle coppie di tensioni concatenate del canale scelto. Neutro e grandezze generali hanno una riga propria. ANT presenta quattro riepiloghi per le fasi L1, L2 e L3. I calcoli riusano le condizioni della ricerca, comprese le soglie di carico per THD di corrente e PF induttivo. La percentuale in fascia usa solo i campioni valutati, comprende i valori uguali ai limiti ed è assente quando il denominatore è zero. I conteggi precedono Ignora nel report ed Elimina evento. Gli istogrammi usano le stesse classi e la stessa scala verticale tra fasi omogenee. Il riferimento TopView ha guidato la presentazione. Il filtro dei 13 campioni osservato nel PDF del singolo campione resta un’ipotesi sul comportamento interno di TopView.

**Collaudo locale.** 40 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato conteggi per fase, cambio del periodo, condizioni ANT, assenza di campioni valutabili, scale degli istogrammi, vista desktop e mobile, gestione degli episodi ed esportazioni PDF/CSV/XLSX. Verificati anche isolamento in Manuale, PER malformato e nuova importazione. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.10 è stata pubblicata dal commit `686a7a6`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49264228430) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49264226589) completati con successo. La pagina, i moduli modificati, lo stile e la documentazione verificata coincidono byte per byte con il rilascio. Chrome 159 ha ripetuto sul sito pubblico il collaudo con dati sintetici.

## v0.4.9 — Episodi consecutivi

Assistita e ANT raggruppano i record segnalati consecutivi entro il periodo analizzato. Un record non segnalato interrompe la sequenza. In ANT il criterio può variare tra record dello stesso episodio. La durata copre i periodi di integrazione dal primo timestamp fino alla fine esclusa dell’ultimo record. Il grafico mostra l’intera fascia con contesto e cursore sul record scelto. Il selettore aggiorna misure e criteri del singolo record.

Ignora nel report vale per tutto l’episodio e toglie fascia e valori dal riepilogo. Dopo un cambio di ricerca l’episodio risultante resta ignorato se tutti i suoi record sono già marcati. Elimina evento richiede conferma ed esclude tutti i record dell’episodio dalla modalità fino al successivo import. Il PDF contiene un grafico per episodio incluso, le tabelle dei suoi record e il riepilogo generale. CSV e XLSX mantengono le singole righe con intervallo, durata, primo record e stato dell’episodio.

**Collaudo locale.** 39 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato durata, separazione degli episodi, criteri ANT diversi nello stesso episodio, selezione del record, grafici, Ignora, conferma di rimozione, PDF/CSV/XLSX, isolamento in Manuale, mobile, PER malformato e nuova importazione. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.9 è stata pubblicata dal commit `555bc74`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49259023214) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49259020770) completati con successo. La pagina, gli script modificati e la documentazione verificata coincidono byte per byte con il rilascio. Chrome 159 ha ripetuto il collaudo degli episodi sul sito pubblico con dati sintetici.

## v0.4.8 — PDF del periodo e PDF completo

In Manuale i due PDF del riepilogo sono affiancati ai due CSV. Il PDF del periodo usa i campi Da e A anche prima di applicare l’intervallo al grafico. Il PDF completo usa il primo e l’ultimo record della registrazione. Entrambi mantengono curve, statistiche e soglie del confronto e calcolano le scale per l’intervallo esportato. Il periodo a video e il cursore restano disponibili nella posizione corrente. Sotto le esportazioni, Gestione eventi introduce il pannello degli eventi isolati. Il bordo del pannello è di 2 px, quello del dettaglio è verde menta e quello del grafico contestuale è verde scuro.

**Collaudo locale.** 38 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato allineamento desktop, disposizione mobile, bordi, estremi e scale dei due PDF A4 orizzontali, entrambi i CSV, PER malformato e nuova importazione. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.8 è online dal commit `a4319cc`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49124784467) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49124782916) completati con successo. La pagina, gli script modificati, lo stile e l’handoff coincidono byte per byte con il commit di rilascio. Chrome 159 ha ripetuto sul sito pubblico il collaudo con dati sintetici. Il workflow Pages segnala la deprecazione di Node 20 per l’azione di caricamento artefatti, eseguita su Node 24.

## v0.4.7 — Elimina evento

Rimosso Rimuovi canale dalle impostazioni delle serie. Il pulsante Elimina di famiglia resta disponibile. Elimina evento è nel dettaglio delle tre modalità e chiede conferma in una finestra chiudibile con Annulla o Esc. L'evento è rimosso da elenco, fasce e report, mentre le misure PER restano disponibili. In Assistita e ANT l’esclusione resta attiva nella singola modalità fino alla nuova importazione. Ignora nel report mantiene l’evento consultabile.

**Collaudo locale.** 37 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato eliminazione, annullamento, Esc, assenza del pulsante di rimozione canale, azzeramento all’importazione, due CSV manuali ed esportazioni PDF/CSV/XLSX. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.7 è online dal commit `11d4f68`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49122907366) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49122905835) completati con successo. La pagina, gli script modificati, lo stile e l’handoff coincidono byte per byte con il commit di rilascio. Sul sito pubblico, Chrome 159 ha ripetuto rimozione nelle tre modalità, annullamento, Esc, importazione successiva e verifica dei CSV con dati sintetici.

## v0.4.7 — Periodo e CSV in Manuale

Scegli periodo è visibile all’apertura di Manuale sopra Aggiungi famiglia misurazioni. Il CSV del periodo usa gli estremi indicati. Il CSV completo include tutta la registrazione. Il filtro facoltativo si applica a entrambi e include tutti i canali delle famiglie effettivamente aggiunte al confronto. Se il filtro è attivo e il confronto è vuoto, l’app chiede di aggiungere una famiglia o togliere la spunta.

**Verifica.** 37 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato ordine dei controlli, record e colonne scaricati, aggiunta e rimozione delle famiglie, filtro a confronto vuoto, PDF e nuova importazione. Safari macOS non è stato provato direttamente.

## v0.4.7 — Revisione dell’interfaccia

Importazione ripartita in schede PER, HED e ANO con controlli nativi, istruzioni associate e stato visibile di attesa, successo o errore. I metadati apribili lasciano più spazio alla scelta tra Manuale, Assistita e ANT. La modalità attiva è identificabile dal colore e dallo stato accessibile. La griglia si adatta alla larghezza disponibile e l’indicatore di focus è visibile da tastiera.

**Verifica.** 36 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato navigazione da tastiera, tema chiaro e scuro, desktop e mobile, file malformato, importazioni successive, grafici e download nelle tre modalità. Safari macOS non è stato provato direttamente.

## v0.4.6 — Grafico per evento nei report

I report di Manuale, Assistita e ANT aprono ogni evento incluso con una pagina grafica. Mostrano le curve attive, la fascia dell’evento, il cursore e il contesto di misura. Per gli eventi manuali il cursore del PDF indica il primo record coinvolto, mentre la fascia conserva gli estremi frazionari. Le tabelle seguono il grafico dell’evento e il riepilogo generale occupa l’ultima pagina. Gli eventi ignorati sono esclusi dal report. Il cursore dei grafici manuali è verde menta con bordo blu notte e anche il cursore a scorrimento usa il verde menta.

**Collaudo locale.** 36 test Node e 11 Python superati. In Chrome 159.0.8154.58 e WebKit 26.5 automatizzato, i PDF sintetici hanno prodotto 28 pagine per un evento manuale su due record, 29 per due eventi assistiti e 15 per un evento ANT. Verificate posizione e numero dei grafici, riepilogo finale, nome cliente, scarto degli ignorati, PDF del solo riepilogo e spostamento del cursore in tema chiaro e scuro. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.6 è online dal commit `6f07739`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49102426143) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49102424749) completati con successo. La pagina, gli script modificati, lo stile e l’handoff coincidono byte per byte con il commit di rilascio. Sul sito pubblico Chrome 159 ha ripetuto i tre download, il movimento del cursore in tema chiaro e scuro e la verifica delle pagine grafiche nei PDF sintetici.

## v0.4.5 — Grafico nel dettaglio evento

Manuale, Assistita e ANT mostrano nel dettaglio le stesse curve attive del riepilogo, su una finestra con fino a cinque record prima e dopo l’evento. La fascia conserva gli estremi frazionari degli eventi manuali. Il tratteggio e la legenda seguono l’evento o il record consultato. Ignora conserva la vista di dettaglio per il riesame.

**Collaudo locale.** 36 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato il cambio evento, il cambio del record manuale, l’aggiornamento delle curve, le viste desktop e mobile e i download. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.5 è online dal commit `c3df2e5`. Comprende gli eventi manuali, il grafico di dettaglio nelle tre modalità e la correzione della numerazione. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49099009706) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49099008504) completati con successo. La pagina, gli script modificati, lo stile e l’handoff coincidono byte per byte con il commit di rilascio. Sul sito pubblico Chrome 159 ha ripetuto isolamento manuale, navigazione e grafico di dettaglio nelle tre modalità, variazione delle curve, gestione Ignora, importazione successiva e download PDF, CSV e XLSX con dati sintetici.

## v0.4.5 — Isola evento

La modalità Manuale permette di annotare dal cursore un intervallo con scostamento e durata multipli di 1 s, 100 ms, 10 ms o 1 ms. L’inizio è incluso e la fine è esclusa. Le annotazioni e i record integrati sono riportati separatamente. La stessa registrazione può contenere più intervalli con copertura comune. Duplicati esatti e finestre fuori copertura vengono rifiutati.

Gli eventi manuali riusano lista, dettaglio, navigazione e grafico della vista assistita. Il dettaglio permette di passare tra i record PER coinvolti nello stesso intervallo. Ignora agisce sulla singola annotazione. Il riepilogo mantiene i campioni condivisi con eventi inclusi. CSV e XLSX contengono una riga di metadati per evento. Il PDF contiene tutti i record coinvolti per gli eventi inclusi, con l’intervallo annotato e il riepilogo. Un nuovo import azzera gli eventi.

**Collaudo locale.** 35 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato cursore, granularità, intervalli a cavallo di due record, selezione del record, duplicati, fasce, Ignora, download PDF/CSV/XLSX, layout desktop/mobile, PER malformato e importazione successiva. Il PDF sintetico contiene i due record dell’evento incluso e il riepilogo, per 27 pagine. Verificati apertura del file XLSX e regressione di Manuale, Assistita e ANT. Safari macOS non è stato provato direttamente.

## v0.4.5 — Numeri degli eventi

Aggiunto spazio tra il numero e il riquadro di ogni evento negli elenchi ANT e Assistita. La numerazione continua tra le pagine. Verificati margine e capienza delle righe in Chrome 159.0.8154.58 e WebKit 26.5 automatizzato, a 1280 e 390 px, anche con numeri a due cifre e pulsanti su più righe.

## v0.4.4 — Ricerca automatica ANT

La terza modalità analizza il PER dopo la selezione di ANT, inizialmente su tutta la registrazione. Le soglie di screening esposte nella UI riguardano tensione media per fase, THD di tensione e corrente e PF induttivo medio con carico e Q induttiva significativi. Gli estremi dpf, gli zeri di tensione e gli eventi ANO non generano segnalazioni ANT. I valori mancanti o fuori dominio vengono esclusi dal criterio pertinente. Compatibilità potenziale ed efficacia misurata rimangono distinte.

Intervallo, curve e flag Ignora sono indipendenti da Assistita e si azzerano con un nuovo import. Elenco per record con cause concomitanti, due colonne desktop, dettaglio, frecce e fasce riusano la vista assistita. CSV e XLSX riportano una riga per criterio scattato. Il PDF riporta le soglie scattate per i record inclusi, i valori delle famiglie e il riepilogo.

**Collaudo locale.** 33 test Node e 11 Python. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici a 1280 e 390 px. Verificati ricerca senza configurazione, intervallo, cause concomitanti, navigazione, isolamento delle modalità, Ignora, file malformato, importazione successiva e tre download. Il PDF sintetico contiene 14 pagine A4 orizzontali. Verificati il contenuto del PDF e le celle XLSX con lettori indipendenti. Safari macOS non è stato provato direttamente.

**Pubblicazione.** La v0.4.4 è online dal commit `da6e98a` e comprende la modalità ANT e il campo Nome cliente. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49096481136) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49096480150) completati con successo. La pagina, gli script modificati, lo stile e l’handoff coincidono byte per byte con il commit di rilascio. Sul sito pubblico, Chrome 159 e WebKit 26.5 automatizzato hanno ripetuto ricerca ANT, gestione degli ignorati, nuova importazione e download PDF, CSV e XLSX con nome cliente sintetico. Verificati anche i contenuti del PDF e dell’XLSX scaricati.

## v0.4.3 — Nome cliente

Il campo facoltativo è prima dei selettori. Il valore corrente è usato come prefisso dei file CSV, XLSX e PDF, e nell’intestazione di tutte le pagine PDF, incluso il riepilogo assistito. I caratteri incompatibili sono sostituiti nel nome del file. Il valore resta in memoria nella pagina e può essere modificato prima di esportare. Con il campo vuoto si usa il nome della registrazione.

**Collaudo locale.** 32 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici hanno verificato tutti e sei i download, modifica e cancellazione del nome, caratteri Unicode, pagina ricaricata, file malformato e importazione successiva. Confermato il contenuto dell’intestazione sulle 27 pagine assistite e sull’unica pagina manuale, tutte in A4 orizzontale. Safari macOS non è stato provato direttamente.

**Rilascio.** La v0.4.3 è rimasta nel checkout locale fino al rilascio congiunto della v0.4.4.

## v0.4.2 — PDF visibile, CSV ed Excel in Assistita

I tre pulsanti sono accanto al titolo Analisi assistita. CSV ed Excel riportano una riga per ogni record oltre soglia dell’intervallo e indicano la spunta Ignora. Il PDF mantiene i soli record inclusi e il riepilogo. La tabella include canale, statistica, soglia, valore, unità, timestamp senza fuso e periodo di integrazione. Il foglio XLSX contiene valori numerici, intestazione bloccata e filtri. La generazione dei tre file avviene nel browser.

Gli eventi sono su due colonne da 900 px e su una colonna a larghezze inferiori. L’header usa l’onda estratta dall’icona. Titoli e pulsanti riprendono blu notte e verde menta, con Montserrat e licenza SIL OFL in locale. Rimossa la dicitura richiesta da Misure, dove resta visibile la nota sui riferimenti temporali.

**Collaudo locale.** 31 test Node e 11 Python superati. Chrome 159.0.8154.58 e WebKit 26.5 automatizzato con dati sintetici a 1280 e 390 px. Verificati soglie, due colonne, una colonna, stato dei pulsanti, file malformato, importazione successiva e download CSV, XLSX e PDF. Un lettore indipendente ha verificato il contenuto XLSX e la corrispondenza con il CSV di 40 record su due pagine. Safari macOS e Microsoft Excel non sono stati provati direttamente.

**Pubblicazione.** La v0.4.2 è online dal commit `276bb08`. [Test sintetici](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49092444027) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49092442742) hanno completato con successo. La pagina, gli script modificati, l’onda e il font coincidono byte per byte con il commit. Sul sito pubblico, Chrome 159 ha ripetuto i download assistiti e manuali. Il CSV e l’XLSX assistiti scaricati contengono i medesimi 40 eventi sintetici.

## v0.4.1 — Ignora e navigazione dei record

Tutti i record oltre soglia entrano nel report per impostazione iniziale. La spunta Ignora esclude il record dalle pagine di dettaglio PDF e dal grafico riepilogativo. Il punto e la fascia vengono rimossi con un’interruzione delle curve, senza cambiare l’intervallo temporale. Il grafico della regola e la lista rimangono disponibili per riesaminare tutti i rilevamenti.

Le frecce nel titolo del dettaglio passano al rilevamento precedente o successivo, anche fra pagine della lista. Conservano aperte le famiglie già consultate. Gli ignorati restano navigabili perché l’utente possa riesaminarli. Le spunte valgono per la registrazione aperta, anche quando si cambia intervallo.

**Test Node e Python.** 30 test Node e 11 Python superati. Verificati inclusione predefinita, esclusione dei campioni e delle fasce dal riepilogo e conservazione della griglia temporale.

**Verifica browser.** Chrome 159.0.8154.58 e WebKit 26.5 automatizzato su desktop e mobile. Verificate le frecce a cavallo di due pagine, i pulsanti ai limiti, la conservazione delle famiglie aperte, il blocco del PDF a selezione vuota e le fasce dopo Ignora. Il PDF sintetico contiene solo i due record mantenuti e il riepilogo finale, per 27 pagine A4 orizzontali. Safari reale resta da verificare.

**Pubblicazione.** La v0.4.1 è stata pubblicata da main con il commit `0d45a12`. [GitHub Actions](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49027971302) e [Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49027970027) completati con successo. La pagina e i tre asset modificati coincidono byte per byte con il commit. Sul sito pubblico, Chrome 159 ha verificato inclusione predefinita, esclusione delle fasce, frecce tra pagine e download del PDF sintetico di 27 pagine A4 orizzontali. Le sezioni seguenti documentano le versioni precedenti.

## v0.4.0 — modalità assistita, report e icona

La versione raccoglie la scelta Manuale/Assistita dopo l'importazione, la ricerca automatica dei superamenti, il dettaglio delle nove famiglie al medesimo timestamp e il report dei record spuntati. Il PDF termina con il grafico dell'intervallo, le curve attive per famiglia e le fasce di tutti i superamenti.

Integrata l'icona generata nell'altra chat del progetto. Il file `assets/favicon.png` da 32 × 32 è usato nella scheda del browser. `assets/apple-touch-icon.png` da 180 × 180 è dichiarato per l'aggiunta alla schermata Home. Entrambi sono copie dei PNG preparati nella chat dell'icona. Il PNG di lavorazione in `generated_images/` resta locale.

**Pubblicazione.** La v0.4.0 è stata pubblicata da main con il commit `c61f457`. [GitHub Actions](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49026918542) e [Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49026916961) completati con successo. La pagina, i nove asset in src e i due PNG pubblici coincidono byte per byte con il commit. Chrome 159 ha caricato entrambe le icone e ripetuto con dati sintetici il flusso assistito a 1280×960 e 390×844, incluso il download di un PDF di 27 pagine A4 orizzontali. Verificato il collegamento dell’icona Home nel markup. L’aggiunta effettiva alla schermata Home di iPhone/iPad e Safari reale restano da collaudare. Le sezioni seguenti conservano lo storico del lavoro locale.

## Riepilogo e report della modalità assistita

Il grafico riepilogativo mostra la finestra analizzata con una fascia verticale per ciascun record oltre soglia. Le fasce adiacenti si uniscono senza inferire la durata elettrica dell'evento. Per ogni famiglia si può attivare una curva e sceglierne canale e statistica. All'inizio è attiva la curva della regola. Le scale sono indipendenti e seguono il colore delle curve.

«Includi nel report» contrassegna i record da documentare e mantiene la scelta anche cambiando pagina dei risultati. Ricalcolando l'analisi restano spuntati solo i record ancora rilevati. Il PDF A4 orizzontale contiene tutti i 385 canali delle nove famiglie per ogni record spuntato, con data e ora, unità, statistica, marcatori e incoerenze. Il capitolo di dettaglio usa testo PDF e l'ultima pagina contiene il grafico con le sole curve attive. Le fasce del riepilogo rappresentano tutti i superamenti della regola nell'intervallo.

**Test Node.** 29 sintetici superati. Verificati dettaglio PDF per i soli record selezionati, copertura di tutti i canali, ordine e finestra.

**Test Python.** 11 sintetici superati.

**Verifica browser e PDF.** Chrome 159.0.8154.58 e WebKit 26.5 automatizzato, desktop e mobile. Verificate fasce, curve per famiglia, persistenza delle spunte tra pagine, aggiornamento al cambiare dell'intervallo e PDF dei soli due record selezionati. Poppler ha aperto e renderizzato il PDF sintetico di 27 pagine A4 orizzontali. Controllate visivamente la prima pagina di dettaglio e l'ultima con il riepilogo. Ripetuto in Chrome anche l'export manuale. Safari reale resta da verificare.

**Stato.** Modifiche locali della modalità assistita preservate. Pages risultava built al commit `bffe2c4` prima dell’intervento. Nessun nuovo commit, push o deploy.

## Consultazione manuale e assistita

Dopo ogni importazione valida, la scelta Manuale/Assistita appare prima dei controlli. Manuale mantiene confronto, grafici e download CSV/PDF. Assistita analizza automaticamente un canale alla volta con famiglia, statistica, soglia, direzione e intervallo selezionati. L’intervallo iniziale è l’intera registrazione. Le due modalità conservano separatamente le impostazioni fino al nuovo import.

Assistita evidenzia i superamenti sul grafico e presenta i record rilevati in pagine da 25. Il dettaglio apre i 385 canali delle nove famiglie al medesimo timestamp, mantenendo visibili i marcatori FFFF00 e le triple incoerenti. L’analisi esclude i marcatori dal controllo delle soglie. I risultati indicano superamenti nei record di integrazione. La classificazione degli eventi ANO resta fuori da questo flusso.

**Test Node.** 27 test sintetici superati. Verificati indici assoluti nella finestra, uguaglianza alla soglia, esclusione dei marcatori, valori di più famiglie sullo stesso record e scelta della modalità dopo un nuovo import.

**Test Python.** 11 test sintetici superati.

**Verifica browser.** Chrome 159.0.8154.58 e WebKit 26.5 automatizzato su desktop 1280×960 e mobile 390×844. Verificati la scelta, la ricerca automatica, i punti evidenziati, la paginazione, le nove famiglie, gli stati senza superamenti e con soglia invalida e il mantenimento dei grafici manuali. Ripetuto in Chrome il flusso manuale con CSV e PDF. Nessun errore console né richieste esterne. Safari reale resta da verificare.

**Stato.** Modifiche locali. Il sito pubblico risultava built al commit `bffe2c4` prima dell’intervento. Nessun nuovo commit, push o deploy.

## v0.3.2 — selettori separati, moduli richiudibili ed export PDF

PER, HED e ANO hanno campi singoli con filtro per estensione e convalida prima della lettura. HED e PER sono obbligatori. ANO è facoltativo e può essere rimosso dal suo controllo. I nomi base devono coincidere. Una nuova scelta annulla il risultato di eventuali letture precedenti.

Nei moduli per famiglia, «Visualizza grafico» apre il pannello chiuso per impostazione iniziale. Il riepilogo resta visibile. «Esporta PDF» genera localmente una pagina A4 orizzontale con l’intero riepilogo, le scale colorate, la legenda, l’intervallo e le soglie. Il formato usa un’immagine ad alta risoluzione e prescinde dalla larghezza o dallo scorrimento del grafico sullo schermo. Rimosse le note ripetute nei moduli.

**Test Node.** 24 test sintetici superati. Verificato il rifiuto delle estensioni errate prima di accedere ai contenuti e la rimozione dell’ANO facoltativo.

**Test Python.** 11 test sintetici superati.

**Verifica browser e PDF.** Chrome 159.0.8154.58 e WebKit 26.5 automatizzato, desktop 1280×960 e mobile 390×844. Verificati tre campi, rifiuto delle estensioni errate, sostituzione del PER malformato, apertura e chiusura del grafico, soglie, due CSV e PDF. Ogni motore ha prodotto lo stesso PDF su desktop e mobile. Poppler ha verificato la pagina A4 orizzontale e il rendering. Safari reale resta da verificare.

**Pubblicazione.** La v0.3.2 è stata pubblicata da main con il commit `0d9d99d`. [GitHub Actions](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49023896640) e [Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49023895162) completati con successo. La pagina e tutti e sette gli asset runtime hanno risposto HTTP 200 e coincidono byte per byte con il commit. Sul sito pubblico, Chrome 159 ha verificato l’intero flusso con dati sintetici a 1280×960 e 390×844, incluso il download di un PDF identico alle due larghezze. Poppler conferma una pagina A4 orizzontale da 841,89 × 595,28 punti. Safari reale resta da verificare.

## v0.3.1 — riordino di Misure

Il pulsante di aggiunta affianca Famiglia e Canale. L’intervallo comune si apre alla prima scelta di famiglia e accetta data e ora civili. I grafici usano solo i timestamp compresi nella finestra. Ogni famiglia ha un modulo con regolazioni, grafico e pulsante Elimina. Il riepilogo sovrappone tutte le curve e riporta una scala Y per canale dello stesso colore. Le scale sono distribuite sui due lati. Su schermi stretti il grafico può scorrere orizzontalmente all’interno del proprio modulo. Il cursore è condiviso.

Rimossi dall’interfaccia il dettaglio singolo e il box ANO. Entrambe le esportazioni restano disponibili. Il decoder continua a leggere l’ANO facoltativo e il profilo PER già supportato.

**Test Node.** 23 test sintetici superati. Verificata anche la selezione civile a cavallo di mezzanotte.

**Test Python.** 11 test sintetici superati.

**Verifica browser.** Chrome 159.0.8154.58 e WebKit 26.5 automatizzato su desktop 1280×960 e mobile 390×844, in modalità scura. Verificati ordine dei controlli, intervallo prima dell’aggiunta, due famiglie e quattro curve, scale colorate, soglie, cursore, eliminazione famiglia, CSV, PER invalido e nuovo import. Nessun errore console né richieste esterne. Safari reale resta da verificare per questo riordino.

**Pubblicazione.** La v0.3.1 è stata pubblicata da main con il commit `2ca04c2`. [GitHub Actions](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49022569774) e [Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49022568201) hanno completato i controlli. Pagina e sei asset runtime pubblici hanno risposto HTTP 200 e coincidono byte per byte con il commit. Sul sito pubblico, Chrome 159 ha ripetuto il flusso con fixture sintetiche a 1280×960 e 390×844. Confermati i moduli per famiglia, le scale colorate, le soglie, l’intervallo comune, il cursore, l’eliminazione della famiglia e le due esportazioni. Nessun errore console o richiesta esterna. Safari reale resta da verificare.

## v0.3.0 — confronto multicanale

La webapp sovrappone fino a otto canali con la stessa unità e sincronizza i pannelli con scale diverse. Intervallo e cursore sono condivisi. La soglia opzionale per serie usa Avg, Min, Max o valore singolo e segnala i record sopra o sotto il limite. FFFF00 resta escluso dal confronto e dalle soglie. Il controllo dei limiti usa la rappresentazione decimale del valore per evitare falsi superamenti in caso di uguaglianza. Gli estremi incoerenti restano leggibili al cursore.

Interfaccia ed esportazioni riportano le unità sostenute dal CSV TopView per P/Q/S, DC e u2. Le evidenze distinguono 534 campi confrontati e cinque campi assenti dal CSV. Il decoder conserva il profilo e il formato supportati. Le impostazioni del confronto valgono per la registrazione aperta e si azzerano a un nuovo caricamento.

### Test Node e Python

23 test Node e 11 Python superati. Fixture sintetiche e controllo di uguaglianza decimale, marcatori e statistiche selezionate.

### Verifica browser

Chrome 159.0.8154.58 e WebKit 26.5 automatizzato su desktop 1280×960 e mobile 390×844. Verificati importazione, sovrapposizione 2+1, soglie, intervallo, cursore, due CSV, rimozione e nuovo caricamento dopo PER malformato. Nessun errore console né richieste esterne. Safari reale era in uso al tentativo di apertura della versione locale. Nessuna modifica alle impostazioni Safari e nessun collaudo Safari di questa versione.

### Pubblicazione verificata

La v0.3.0 è stata pubblicata da main con il commit `f1666df`. [GitHub Actions](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49019343082) e [GitHub Pages](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/49019341732) completati con successo. La pagina e tutti gli asset runtime pubblici hanno risposto HTTP 200 e coincidono byte per byte con i file del commit. Ripetuto il flusso browser completo con fixture sintetiche sul sito pubblico in Chrome, a entrambe le larghezze. Nessuna registrazione reale, esportazione originale o risorsa proprietaria pubblicata. Il workflow gestito di Pages ha segnalato una deprecazione della versione Node attesa da upload-artifact e ha completato il deploy.

## Selezione iOS e coda HED

Nel [nuovo approfondimento](../reverse-engineering/HTAnalisys-selection-and-HED-tail.md), il controllo Swift su `15700PQA` è stato risolto come `String.contains` usato nella navigazione. L'associazione di PQA820 alla famiglia 15700 è verificata in TopView. Resta aperto quale risorsa selezioni iOS quando riconosce un PQA820. Nessuna esecuzione o comunicazione con lo strumento in questa sessione.

Sul percorso HED di TopView, la copia in-place sposta i byte a sinistra di uno e conserva la lunghezza del buffer. I due ultimi byte risultano quindi uguali se il campione proviene da quel percorso. I quattro byte oltre l'header di 191 byte restano solo parzialmente spiegati. Verifiche statiche sui binari originali e script esterni al repository. Pages verificato built al commit 4d275f1. Lavoro documentale locale, senza commit, push o deploy.

La [roadmap](roadmap.md) ora descrive il flusso di confronto multicanale e le soglie per singolo canale. L'implementazione resta un intervento separato.

### Test Node — selezione iOS e coda HED

20 test sintetici superati.

### Test Python — selezione iOS e coda HED

11 test sintetici superati. Verifica statica esterna superata su sei metodi .NET, chiamata Swift e ramo di navigazione, punti di lettura GDATA ed effetto della copia sovrapposta. Link locali e diff verificati.

## Approfondimento HTAnalisys — famiglia, header e comandi

Il [seguito della ricerca iOS](../reverse-engineering/HTAnalisys-protocol-followup.md) verifica che TopView include PQA820 nella famiglia interna 15700 e che il binario iOS costruisce la costante 15700PQA. La scelta precisa della risorsa iOS per un PQA820 collegato resta non osservata. A4/A5 sono presenti anche in GDATA e nel percorso generico selezionabile dai metadati PQA820; A0 appartiene al diverso metodo seguito prima, quindi non prova incompatibilità.

Tre metodi TopView leggono solo 191 byte dell'HED, coerentemente con lo schema iOS. Il campione fisico è di 195 byte: quattro byte aggiuntivi non acquisiti da quei reader, origine ancora sconosciuta. Non aggiungere supporto a HED 191 o cambiare il decoder senza prove dedicate.

Autorizzato dall'utente, avviato HTAnalisys: «Scopri la versione demo» permette accesso senza account; Documentazione elenca PQA 820. Nessuna credenziale, importazione reale o connessione a strumenti. Nessun TopView o DLL Windows eseguito. Accesso al contenitore dati negato dal sistema, non aggirato. Nessuna decifratura o lettura di memoria.

Controllo statico su 13 metodi gestiti, FieldRVA, catalogo strumenti, nomi/thunk e quattro ancore GDATA, costante ARM64 e JSON. Evidenze solo fuori dal repository. Modifiche precedenti CSV/iOS preservate; webapp invariata. Main 4d275f1 e Pages built verificati; nessun commit/push/deploy nuovo.

### Test Node — approfondimento protocollo iOS

20 test sintetici superati. Nessun file runtime o test modificato.

### Test Python — approfondimento protocollo iOS

11 test sintetici superati. Verifica statica locale superata sui 13 metodi gestiti e sulle ancore documentate; hash app, protocolli e GDATA invariati, link locali e diff controllati. Prova demo distinta dalle analisi statiche; nessuna validazione del parser tramite registrazione reale nell'app iOS.

## Fonte aggiuntiva HTAnalisys iOS — 12 dicembre 2026

La [ricognizione statica del bundle](../reverse-engineering/HTAnalisys-static.md) identifica HTAnalisys 3.2.0 build 165, sette protocolli JSON e nomi di parser delle registrazioni. La risorsa 15700PQA condivide alcuni offset HED, ma dichiara header di 191 byte contro i 195 attuali e comando blocchi A5 contro A0 del percorso GDATA esaminato. Associazione al PQA820 non risolta; nessuna nuova regola FFFF00/dpf verificata. Il binario dichiara una porzione cifrata: nessun aggiramento, nessuna esecuzione o comunicazione. Risorse complete e manifest solo in `/private/tmp/ht-ios-static`.

Preesistenti modifiche del confronto CSV preservate. Runtime invariato e nessuna nuova configurazione supportata. Pages verificato built al commit 4d275f1; nessun commit/push/deploy nuovo. Prossimo approfondimento: associazione modello/protocollo e percorsi numerici leggibili, mantenendo distinte somiglianze ed equivalenza del formato.

### Test Node — ricognizione iOS

20 test sintetici superati; runtime invariato.

### Test Python — ricognizione iOS

11 test sintetici superati. Hash del bundle invariati, link locali e diff controllati; soltanto documentazione modificata. Nessun test in esecuzione dell'app iOS o del browser effettuato.

## Confronto CSV TopView — 12 dicembre 2026

Il [rapporto CSV](../reverse-engineering/TopView-CSV-validation.md) confronta il nuovo export fornito dall'utente con HED/PER: 534 campi comuni × 1.880 righe = 1.003.920 valori, tutti esattamente coincidenti in Decimal; tutti i timestamp coincidono, passo 5 s. Controllato separatamente anche il decoder runtime Node: soli scarti float64 di rappresentazione, nessun errore oltre tale precisione. FFFF00 esportato come −1 in 133.533 celle; confermati 35.625 negativi con altra codifica. Le 82 eccezioni freq e le 661/233 dpf sono presenti anche nell'export; origine e semantica universale restano aperte.

Cinque campi del modello assenti dall'export: u0 Avg/Max/Min, V_bat e I_bat. Il CSV aggiunge 32 colonne energetiche, numericamente compatibili con integrali cumulativi delle potenze, senza ricostruzione esatta dell'algoritmo. Unità dichiarate nell'export documentate nel rapporto; nessuna estensione dei profili o modifica runtime. I testi di evidenza della UI restano quelli della versione pubblicata e richiedono un aggiornamento dedicato.

Originali e risultati completi fuori dal repository, in `/private/tmp/ht-csv-validation`; nessun TopView o DLL eseguito. Checkout iniziale pulito su main, commit 4d275f1; Pages verificato built sul medesimo commit, root main. Nessun nuovo commit/push/deploy o collaudo browser in questa sessione. Le sezioni precedenti/successive descrivono gli stati storici e non annullano il nuovo confronto.

### Test Node — confronto CSV

20 test sintetici superati. Confronto indipendente del decoder runtime su tutti i 1.003.920 valori comuni e tutti i timestamp completato; nessun errore oltre la rappresentazione float64.

### Test Python — confronto CSV

11 test sintetici superati. Confronto Decimal senza tolleranza su tutti i valori comuni, conteggi e anomalie verificati. Hash degli originali invariati; link locali e diff controllati. Nessun materiale reale incluso nel repository.

## Pubblicazione della ricerca — 8 dicembre 2026

L'utente ha autorizzato commit, push su main e deploy Pages delle modifiche successive a 369a1b1. Il rilascio riguarda esclusivamente documentazione: REA/Ghidra, consumatori .NET, binding C1Chart, percorso GDATA e recupero del selettore Safari. Runtime e versione v0.2.0 invariati; nessuna nuova regola del decoder. Consultare prima [GDATA-static.md](../reverse-engineering/GDATA-static.md), poi i rapporti collegati. Restano aperti origine dei Min/Max dpf a 1, semantica universale FFFF00 e validazione mediante export della stessa registrazione.

Pubblicazione verificata: commit **d47ed43**, push su main riuscito. [Test remoti 48046479995](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/48046479995) e [deploy Pages 48046478855](https://github.com/Siriusmac/gestore-misure-ht/actions/runs/48046478855) completati con successo. HTTP 200 e corrispondenza byte per byte verificati per index.html, tutti i cinque asset src e il nuovo rapporto GDATA. Questo aggiornamento documentale registra gli esiti del rilascio; le sezioni successive conservano gli stati storici delle ricerche.

### Test Node — pubblicazione

20 test sintetici locali superati; suite remota riuscita.

### Test Python — pubblicazione

11 test sintetici locali superati; suite remota riuscita. Diff/staged e link controllati prima del commit: soltanto otto documenti, nessun originale o materiale proprietario incluso. Nessun nuovo collaudo browser per modifiche solo documentali. Il workflow Pages gestito da GitHub segnala una deprecazione del runtime Node 20 in upload-artifact@v4, eseguito automaticamente con Node 24; build e deploy riusciti, nessuna dipendenza runtime della webapp interessata.

## Sessione precedente: origine dpf e binding, 8 dicembre 2026

Leggere [dpf-origin-and-chart-binding.md](../reverse-engineering/dpf-origin-and-chart-binding.md). Il convertitore Single/double di C1Chart conserva −1 nel ramo numerico, e il controllo IsHole della serie usa NaN/infinito/Hole, senza un filtro generale dei negativi. Non scambiare questo riscontro per un test del disegno finale. La webapp conserva la propria politica prudente per FFFF00, senza pretendere equivalenza con TopView.

Nuovo controllo aggregato: le sei serie dpf di fase “+” hanno 5.853 triple confrontabili, zero eccezioni; le due totali conservano 661/233 anomalie. In 610/198 casi tutti e tre gli Avg di fase sono diversi da FFFF00. Negli altri 555/487 record confrontabili, gli estremi totali non sono entrambi 1 e rispettano l'ordine. Non descriverli come campi universalmente fittizi o imputare il fenomeno alla sola fase indisponibile. Le serie “−” non hanno triple confrontabili nel campione.

Controllati i metodi .NET di scrittura del buffer/copia del file, senza trovare una normalizzazione dpf a 1. La provenienza del campione e il calcolo nativo/firmware non sono ricostruiti: l'origine algoritmica resta sconosciuta. Evidenze e script nuovi in `/private/tmp/ht-rea-static`, mai nel repository. Nove metodi C1 e quattro TopView confrontati integralmente fra REA/dncil. Nessun bersaglio eseguito, nessuna modifica runtime o collaudo Safari, nessun nuovo commit/push/deploy. Pages corrente `built`/HTTP 200 verificato; documentazione preesistente non committata preservata.

Ripetute le suite: 20 test Node e 11 Python sintetici superati; controllati aggregati, hash invariati, link locali e diff. I risultati non costituiscono un test del rendering TopView o una validazione metrologica.

## Sessione precedente: consumatori .NET, 8 dicembre 2026

Leggere [NET-consumers.md](../reverse-engineering/NET-consumers.md). REA e dncil confermano il collegamento RecordingPeriods → grafico e la copia delle celle verso tabella/export. Nei metodi esaminati non compare un controllo numerico esplicito su −1; le risorse XML non dichiarano un Hole a −1. Esaminata staticamente anche C1Chart 2.0.20073.17282 estratta dall'installer: il Hole predefinito è Single.MaxValue, non −1, e IsHole controlla NaN/infinito/uguaglianza con Hole. Non completata la traccia binding/rendering: nessuna promessa sull'aspetto finale dei candidati nel grafico TopView.

Nuovo riscontro nel percorso energetico: `FillRecordingTable` salta i dpf Avg negativi, accumula gli angoli e ricalcola riepilogo ed estremi dagli Avg; in assenza di campioni ammessi produce −1. Per i due dpf totali del campione tutti i 664/1.160 Avg negativi sono FFFF00. Questo sostiene il trattamento prudente, senza provare una sentinella universale. Le triple originali con estremi a 1 restano inspiegate; non sostituirle con quelle ricalcolate nel riepilogo.

Il futuro confronto richiede export dei record distinto dal riepilogo energetico. Evidenze, risorse e script privati in `/private/tmp/ht-rea-static`; nessun originale, codice o tabella proprietaria copiato nel progetto. Nessun bersaglio eseguito. Webapp invariata, documentazione locale della precedente sessione preservata; nessun commit/push/deploy nuovo. Pages `built`, root main e HTTP 200 verificati anche in questa sessione.

Test ripetuti: 20 Node e 11 Python sintetici superati. Concordanza di offset/opcode su otto metodi TopView e sei C1Chart, 18 ancore specifiche TopView, hash invariati e link/diff controllati. Nessun collaudo browser nuovo: modifiche solo documentali, Safari non utilizzato.

## Sessione precedente: approfondimento statico REA/Ghidra, 7–8 dicembre 2026

Leggere [REA-Ghidra-findings.md](../reverse-engineering/REA-Ghidra-findings.md) prima di intervenire sulle incertezze. REA 7.0.0 e Ghidra 12.2 sono stati effettivamente usati; JDK 25 ARM64 e decompilatore compilato localmente. Tutti gli strumenti, le evidenze complete e i checkpoint sono in `/private/tmp/ht-rea-static`, fuori dal checkout. Nessun bersaglio eseguito e nessuna integrazione MCP persistente aggiunta.

Verificati: PQA820 incluso nella raccolta che determina la rimozione di V_bat/I_bat in TopView; unità dei due canali vuote nei metadati UI; ripiego −1 su eccezione di assegnazione nel percorso di importazione .NET. Non verificato che tale ripiego corrisponda alla sequenza FFFF00 sullo strumento. Conservare marcatore candidato e unità sconosciute.

Le eccezioni degli estremi sono state ricontrollate con Decimal: tutte le 82 freq sono scarti di 0,01 Hz con Avg sotto Min = Max; tutte le 661/233 dpf confrontabili hanno Min = Max = 1 e Avg inferiore. Non attribuirle al float JavaScript, non riordinarle e non promuovere a fatto l'ipotesi di estremi convenzionali/non aggiornati.

Ghidra ha limiti concreti sulle convenzioni VB6, sui corpi non contigui e sul flusso di valori troncato. Il pseudocodice non è una specifica. Il rapporto indica coordinate CIL REA (senza header) distinte dai vecchi dump dncil (header di 12 byte incluso).

La webapp resta v0.2.0 e i file runtime non sono modificati. Documentazione di ricerca aggiornata localmente, senza nuovo commit/push/deploy. Pages corrente verificato `built`, root main e HTTP 200. Nessuna nuova prova Safari richiesta da queste sole modifiche documentali; l'automazione resta fuori dall'ambito di questa sessione.

Ripetute entrambe le suite: 20 test Node e 11 Python sintetici superati. Verificati coordinate CIL, hash dei bersagli invariati, link locali e diff senza errori di spaziatura. I test non validano metrologicamente le interpretazioni ancora aperte.

## Ripresa

Rilascio v0.2.0 pubblicato e verificato su https://siriusmac.github.io/gestore-misure-ht/ dal commit di implementazione c55bfd1. Test GitHub e deploy riusciti, asset pubblici identici al sorgente, flusso completo ripetuto sulla pagina pubblica. L'eventuale commit successivo documenta gli esiti. Safari ripristinato con automazione disattivata e stato verificato.

Leggere AGENTS.md, README.md, current-state.md e le schede HED/PER/ANO/channel-mapping. Verificare sempre Git, test e stato effettivo Pages. La nuova implementazione separa decoder, modello, esportazioni e interfaccia; nessuna dipendenza runtime esterna e nessun software Windows richiesto.

## Contratti da preservare

- Profilo conservativo: HED PQA820 195 byte, DataType 0x2F, sistema esatto 0x22 e maschera completa generata. Non accettare sottoinsiemi di canali basandosi sulla sola lunghezza dei record.
- 539 valori coprono 1.617 byte: 77 triple, sei blocchi di 51 singoli e due ausiliari. I 385 canali logici vengono generati da regole indipendenti, senza distribuire la tabella completa TopView. Gli offset sono stati confrontati tutti con il report esterno.
- Numero = int16 big endian signed × 10^int8. Nessun taglio arbitrario degli esponenti a ±12. FFFF00 rimane −1 con stato candidato; non scartare qualsiasi mantissa FFFF.
- HED: data a 56, periodo a 75, conteggio a 79, maschera 110–135 e anomalie a 140. Non esporre seriale, etichetta cliente o dump dell'intestazione nella UI/CSV.
- Tempi civili senza fuso: `Date.UTC` serve soltanto per l'aritmetica neutra, non attribuisce UTC allo strumento. Ultimo record inizio+(N−1)×periodo, fine esclusiva inizio+N×periodo.
- Non riordinare gli estremi per nascondere le eccezioni. Non assegnare unità o quadranti ancora incerti. I CSV conservano i numeri e i relativi stati indipendentemente dal filtro del grafico.
- ANO: attribuire tempi solo ai blocchi dichiarati con numero d'ordine coincidente e frequenza 50 Hz. I residui restano separati. Variante non validata: vista grezza senza impedire l'importazione PER.

## Test e collaudo

```sh
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -p 'test_*.py'
python3 -m http.server 8000 --bind 127.0.0.1
```

31 test sintetici locali superati. Importazione reale e confronto dei descrittori effettuati senza copiarne i dati nel progetto. I collaudi browser devono distinguere Safari reale da WebKit e il selettore nativo da un test File API. Safari richiede autenticazione dell'utente per consentire automazione remota; non aggirarla. Questa sessione ha ottenuto consenso temporaneo e ha poi ripristinato e verificato lo stato disattivato. Il collaudo Safari 27.2 tramite MCP ufficiale ha verificato File API/DataTransfer, grafici, controlli e i due CSV scaricati. La conferma del selettore nativo non è stata automatizzata. Esiti effettivi e deploy sono in current-state.md.

## Materiali riservati locali

`/private/tmp/ht-topview-static` contiene estratti, tabelle CSV, disassemblati e pqa820-research-report.json. `/private/tmp/ht-static-python` contiene i parser statici usati nella ricerca. Sono cartelle temporanee da ricostruire dall'installer se eliminate. Nessun componente TopView è stato eseguito. Non copiare questi materiali nel repository.

Lo strumento `tools/pqa820_research.py` richiede Python standard e CSV forniti esternamente. Il report va scritto fuori dal repository. Test sintetici permanenti in tests; screenshot e script temporanei di collaudo restano fuori dal checkout.

## Prossimo lavoro

Ottenere esportazione TopView della stessa registrazione e altri campioni con selezioni differenti; approfondire sentinelle, eccezioni frequenza/dpf, scale ausiliarie, polarità e orologio. Poi ampliare i profili supportati con prove dedicate. Montserrat locale e funzioni multicanale rimangono in roadmap.

L'utente ha autorizzato esplicitamente questa integrazione, i test Safari e commit/push/deploy Pages. Resta vietata la pubblicazione degli originali e dei materiali proprietari.


## Sessione 8 dicembre 2026: GDATA e selettore Safari

Il [rapporto GDATA](../reverse-engineering/GDATA-static.md) segue staticamente Read_SingleRecordBlock fino alla ricezione seriale ReadFile o al buffer socket, quindi al chiamante .NET che salva il segmento nel PER. Nessun calcolo dpf o assegnazione degli estremi a 1 identificato nel percorso selezionato. Il produttore delle misure e la provenienza del campione restano sconosciuti: non attribuire la causa al firmware. Otto decompilazioni REA/Ghidra controllate contro hash, offset e istruzioni; nessun bersaglio eseguito. Evidenze proprietarie fuori dal repository.

**Selettore file Safari:** sul sito Pages, Safari reale 27.2 (22625.2.8.11.9) mostrava il caricamento bloccato da uno stato modale con pannello non visibile. Dopo Esc e nuovo clic sull'input nativo, il pannello «Scegli i file da caricare» è comparso, verificato nell'interfaccia e confermato dall'utente. Non dimostrata una causa di posizionamento fuori schermo. Nessuna modifica al pulsante, alle impostazioni Safari o all'automazione remota; pannello lasciato aperto all'utente. Non eseguita una nuova importazione né un nuovo test di grafici/CSV/console in questa sessione.

PDF della stessa registrazione utile come riferimento, distinguendo tabella dei record da riepilogo energetico e grafico aggregato. Richiedere timestamp, Avg/Min/Max, unità e impostazioni; preferire anche CSV/Excel dei record. Nessun documento ancora ricevuto o confrontato.

Webapp invariata. Main al commit 369a1b1; Pages verificato built dalla root di main e HTTP 200. Modifiche documentali locali delle sessioni precedenti conservate; nessun nuovo commit, push o deploy.


### Test Node — sessione GDATA

`node --test tests/*.test.cjs`: 20 test sintetici superati. Nessun sorgente runtime o test modificato.

### Test Python — sessione GDATA

`python3 -m unittest discover -s tests -p 'test_*.py'`: 11 test sintetici superati. Controllo GDATA locale superato: hash, associazione del metodo selezionato, otto offset sorgente, sei ancore, dichiarazione ReadFile e otto risultati REA. Link locali validi, `git diff --check` superato, nessun file staged; otto documenti modificati/non tracciati, senza identificativo del campione o segreti nei pattern controllati. Verifiche strutturali, non validazione metrologica. Il collaudo Safari di questa sessione è limitato alla visibilità del pannello nativo descritta sopra.
