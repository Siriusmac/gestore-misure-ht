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
