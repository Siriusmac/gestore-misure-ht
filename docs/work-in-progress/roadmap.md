# Roadmap dopo integrazione v0.2.0

1. **Completato:** prototipo iniziale e primo deploy v0.1.0; ricerca statica di HED, PER, ANO, metadati e griglia temporale.
2. **Implementato in v0.2.0:** decoder puro separato, mantissa signed, header e timestamp, 385 canali logici / 539 valori, stati dei marcatori, eccezioni degli estremi, CSV contestuali e residui ANO separati. Verificare il deploy effettivo in current-state.md.
3. **Ricerca statica approfondita:** [REA/Ghidra](../reverse-engineering/REA-Ghidra-findings.md) conferma conversione e ausiliari nascosti; i [consumatori .NET](../reverse-engineering/NET-consumers.md) distinguono record e riepiloghi energetici. Il [binding C1Chart](../reverse-engineering/dpf-origin-and-chart-binding.md) conserva −1 come double e non lo tratta come Hole predefinito; il disegno finale resta da verificare. Le eccezioni dpf del campione sono nei totali, non nelle fasi confrontabili, e non richiedono una fase Avg con FFFF00. Ricostruire la provenienza dei file e il componente che produce effettivamente i record prima di attribuire l'origine dei Min/Max a firmware o software PC. FFFF00 rimane candidato; non confondere export dei record e riepiloghi.
4. **Validazione necessaria:** confronto con esportazione TopView della medesima registrazione, altri campioni, sentinelle, unità e scale ancora sconosciute, polarità, anomalie dpf/frequenza e accuratezza dell'orologio. Ampliare i profili soltanto con evidenze.
5. **Integrazione futura:** API del decoder riutilizzabile in Brainergy CRM; migliorare prestazioni su file molto grandi e verificare altri browser/configurazioni.
6. **Funzionalità successive:** multicanale, zoom, intervalli, statistiche selettive, Excel, report energetici, ulteriori strumenti HT e Montserrat ospitato localmente.

Il superamento dei test strutturali non certifica l'accuratezza metrologica o la conformità professionale del lettore.

## Aggiornamento ricerca dell'8 dicembre 2026

La [traccia GDATA](../reverse-engineering/GDATA-static.md) collega il ricevitore seriale/socket al salvataggio PER, senza individuare calcoli dpf nel percorso. Verificare provenienza e produttore del payload prima di interpretare i Min/Max a 1. PDF puntuale della medesima registrazione utile; tenere separati record, grafici aggregati e riepiloghi ricalcolati. Selettore nativo Safari riaperto e visibilità confermata dall'utente dopo Esc; nessun intervento al runtime giustificato dall'osservazione.

Pubblicazione documentale autorizzata l’8 dicembre: commit e push su main con deploy Pages; verificare gli esiti in current-state.md. Nessuna estensione del decoder.

## Confronto CSV del 12 dicembre 2026

[Confronto completato](../reverse-engineering/TopView-CSV-validation.md) sui 534 campi comuni del campione: oltre un milione di valori e tutti i timestamp coincidenti. Cinque campi assenti dall'export restano non confrontati; energie aggiuntive da tenere separate dai campi PER. La v0.3.0 recepisce le diciture di evidenza e le unità sostenute dall'export con i limiti del singolo campione. Altri profili, cause dpf, semantica universale FFFF00 e metrologia ancora aperti. Nessun deploy nuovo di questa sola ricerca.

Fonte statica aggiuntiva: [HTAnalisys iOS](../reverse-engineering/HTAnalisys-static.md). Verificare associazione di 15700PQA al modello e differenze 191/195 byte e A5/A0 prima di riutilizzare i metadati. Nessuna estensione o esecuzione autorizzata dalla sola ricognizione.

[Approfondimento iOS](../reverse-engineering/HTAnalisys-protocol-followup.md): famiglia 15700 collegata al PQA820 in TopView; percorso generico A4/A5 verificato. Anche TopView legge 191 byte dall'HED; origine dei quattro byte eccedenti ancora aperta. Demo accessibile senza account. Restano da dimostrare il binding esatto iOS e la provenienza del campione; nessuna modifica al decoder.

## Grafici multicanale e superamenti

La v0.3.0 implementa confronto fino a otto canali, intervallo e cursore sincronizzati, soglie per statistica e conteggio dei superamenti concomitanti. Le configurazioni valgono per la registrazione aperta. La v0.3.1 aggiunge intervallo per data/ora, moduli per famiglia e un riepilogo con scale colorate. Restano da valutare esportazione degli eventi da soglia e prestazioni su serie molto grandi.

L'obiettivo indicato dall'utente è confrontare i fenomeni di power quality lungo la stessa registrazione. Consentire la selezione di più canali e la sovrapposizione sullo stesso asse temporale, con zoom e cursore condivisi. Usare un unico asse dei valori a parità di unità. Per grandezze con unità diverse, usare assi chiaramente etichettati oppure pannelli sincronizzati sulla stessa griglia temporale.

La soglia è configurabile per canale, unità e statistica. Per esempio, un limite superiore applicato al Max rileva intervalli in cui almeno un estremo supera il limite. Una soglia sul valore Avg risponde a una domanda diversa. Evidenziare gli intervalli interessati e permettere di risalire al timestamp, al valore, al canale e alla regola. Mostrare insieme gli intervalli concomitanti e mantenere visibili candidati mancanti ed estremi incoerenti. Evitare interpolazioni che facciano apparire misure dove mancano dati.

La griglia comune usa i timestamp civili della stessa acquisizione e il periodo d'integrazione. Sul campione i 1.880 timestamp a 5 secondi coincidono con l'export TopView. Una coincidenza nello stesso intervallo consente di esplorare la correlazione temporale. Per distinguere l'ordine degli eventi all'interno di un intervallo servono dati a risoluzione più alta, ad esempio un evento ANO attribuito con evidenza. La coda HED e il binding iOS restano oggetto di [analisi separata](../reverse-engineering/HTAnalisys-selection-and-HED-tail.md).

La v0.3.2 introduce campi PER/HED/ANO separati, grafici di famiglia richiudibili e download del riepilogo in PDF A4 orizzontale. Restano da verificare Safari reale e la resa su registrazioni più estese.

La v0.4.0 introduce la scelta Manuale/Assistita, con ricerca di record oltre soglia in un canale e dettaglio delle nove famiglie allo stesso timestamp. L’estensione a più regole contemporanee, il raggruppamento di episodi e la classificazione ANO restano separati.

La v0.4.0 offre in Assistita un report PDF dei record spuntati, con dati di tutte le famiglie e riepilogo finale con le curve attive e le fasce di tutti i superamenti.

La v0.4.1 include per impostazione iniziale tutti i rilevamenti nel report. Ignora esclude record e fasce dal riepilogo e dal PDF. Le frecce nel dettaglio scorrono i rilevamenti.

La v0.4.2 mostra PDF, CSV ed Excel all’apertura di Assistita. CSV e XLSX esportano tutti i rilevamenti della finestra con lo stato Ignora. L’interfaccia usa i colori e l’onda dell’icona, con elenco eventi a due colonne su desktop.

La v0.4.3 aggiunge il nome cliente facoltativo ai nomi degli export e alle intestazioni PDF in entrambe le modalità.

La v0.4.4 introduce il profilo automatico ANT per tensione media, THD e rifasamento e include il campo Nome cliente nel rilascio. La validazione su prove simultanee a monte e a valle, i transitori e la classificazione ANO restano attività distinte.

La v0.4.5 corregge la spaziatura tra numerazione e riquadri degli eventi in ANT e Assistita.

La v0.4.5 permette di isolare e annotare intervalli manuali dal cursore e di riusarli nella vista eventi, nel PDF e nei fogli CSV/XLSX. Le selezioni frazionarie mantengono i valori integrati originali.

La vista di dettaglio della v0.4.5 mostra il grafico contestuale nelle tre modalità, con fascia dell’evento e cursore sul record consultato.

La v0.4.6 aggiunge il grafico contestuale per ogni evento incluso nel PDF delle tre modalità, con riepilogo generale finale e cursore manuale verde menta.

La v0.4.7 migliora importazione, selezione della modalità e navigazione da tastiera in tema chiaro e scuro.

La v0.4.7 in Manuale porta il periodo sopra la scelta dei canali e aggiunge due CSV per intervallo o registrazione intera con filtro per famiglie.

La v0.4.7 aggiunge l’eliminazione confermata degli eventi nelle tre modalità e distingue l’azione dal flag Ignora nel report.

La v0.4.8 affianca ai due CSV di Manuale i PDF del periodo selezionato e della registrazione completa. Le esportazioni delle misure precedono la sezione Gestione eventi.

La v0.4.9 raggruppa i record consecutivi in episodi in Assistita e ANT. La lista, la navigazione, Ignora nel report e la rimozione operano sull’episodio. Il dettaglio consente di consultare ogni record.

La v0.4.10 aggiunge il riepilogo per fase con soglie, campioni valutati ed esclusi, percentuale in fascia e istogrammi con scale comuni. I criteri ANT e la soglia di Assistita determinano quali campioni rientrano nei conteggi.

La v0.4.11 inserisce i riepiloghi per fase con gli istogrammi all’inizio dei PDF di Assistita e ANT. Seguono gli episodi inclusi e il grafico riepilogativo generale in ultima pagina.

La v0.4.12 rende esportabile il PDF di Assistita e ANT anche senza episodi inclusi. La curva nella testata usa l’SVG locale.

La v0.5.0 aggiunge Comparativa per due intervalli della stessa registrazione, con selezione su grafico e cursori, confronto per famiglia e report PDF.
