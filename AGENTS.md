# Gestore Misure HT — istruzioni permanenti

Prima di intervenire leggere README.md, docs/work-in-progress/current-state.md e handoff.md nella stessa cartella. Verificare branch, stato Git e stato effettivo del deploy. Il repository esistente è Siriusmac/gestore-misure-ht; non crearne altri.

## Affidabilità e riservatezza

- Conservare installer, registrazioni, esportazioni reali, identificativi dei clienti e numeri di serie esclusivamente fuori dal repository. Non includerli neppure nei test o nella cronologia. Usare fixture sintetiche generate in memoria.
- Prima di ogni commit controllare diff, file staged e possibili dati riservati. Il .gitignore non protegge file già tracciati.
- Tutta l'elaborazione avviene nel browser. Nessun caricamento delle registrazioni, telemetria, CDN, font remoto o dipendenza da servizi a pagamento.
- Non eseguire installer TopView o componenti estratti. Solo analisi statica locale. Non incorporare codice proprietario.
- Distinguere fatti osservati, ipotesi supportate, ipotesi non validate e campi sconosciuti. Un campione non definisce il formato generale.
- Non inventare nomi, unità, timestamp, intervalli, segni o scale. Usare l'indice del gruppo e rendere visibili le incertezze. La priorità è l'affidabilità per il futuro uso professionale.

## Sviluppo e verifica

- Safari macOS è il browser prioritario. Registrare browser e versione realmente provati; WebKit automatizzato non equivale a Safari.
- Conservare il prototipo senza aggiunte funzionali fino al consolidamento del primo deploy. Procedere poi con separazione fra decoder e interfaccia e possibile riuso in Brainergy CRM.
- Nessuna dipendenza runtime da Windows o TopView. In una successiva revisione grafica usare Montserrat ospitato localmente.
- Eseguire `node --test tests/*.test.cjs` e verificare nel browser importazione, grafico, selezione canale ed esportazioni quando si modifica l'applicazione.
- Verificare anche input malformati e importazioni successive; documentare i limiti dei test. Non trasformare il confronto con un solo campione in una specifica ufficiale.
- Aggiornare current-state.md, roadmap.md e handoff.md alla fine di ogni sessione significativa. Registrare anomalie e operazioni realmente eseguite, senza dichiarare push/deploy prima della verifica.
- L'autorizzazione del 7 dicembre 2026 copre commit, push su main e primo deploy Pages dalla root. Non estenderla automaticamente a futuri deploy o modifiche distruttive.

## Aggiornamento autorizzazioni e decoder v0.2.0

La richiesta successiva del 7 dicembre 2026 autorizza esplicitamente integrazione signed, timestamp e canali, test Safari, commit, push e nuovo deploy Pages. L’utente ha inoltre autorizzato l’automazione remota Safari soltanto temporaneamente per i test: ripristinare lo stato disattivato al termine e verificarlo. Nessuna autorizzazione a pubblicare materiali originali o proprietari.

Per le modifiche eseguire sia i test Node sia `python3 -m unittest discover -s tests -p 'test_*.py'`. Non ampliare automaticamente il decoder a configurazioni diverse da DataType 0x2F, sistema 0x22 e maschera completa attualmente verificata. Non occultare i marcatori candidati nei CSV o riordinare gli estremi per nascondere le eccezioni.
