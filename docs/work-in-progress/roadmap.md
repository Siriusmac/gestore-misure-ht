# Roadmap dopo integrazione v0.2.0

1. **Completato:** prototipo iniziale e primo deploy v0.1.0; ricerca statica di HED, PER, ANO, metadati e griglia temporale.
2. **Implementato in v0.2.0:** decoder puro separato, mantissa signed, header e timestamp, 385 canali logici / 539 valori, stati dei marcatori, eccezioni degli estremi, CSV contestuali e residui ANO separati. Verificare il deploy effettivo in current-state.md.
3. **Validazione necessaria:** confronto con esportazione TopView della medesima registrazione, altri campioni, sentinelle, unità e scale ancora sconosciute, polarità, anomalie dpf/frequenza e accuratezza dell'orologio. Ampliare i profili soltanto con evidenze.
4. **Integrazione futura:** API del decoder riutilizzabile in Brainergy CRM; migliorare prestazioni su file molto grandi e verificare altri browser/configurazioni.
5. **Funzionalità successive:** multicanale, zoom, intervalli, statistiche selettive, Excel, report energetici, ulteriori strumenti HT e Montserrat ospitato localmente.

Il superamento dei test strutturali non certifica l'accuratezza metrologica o la conformità professionale del lettore.
