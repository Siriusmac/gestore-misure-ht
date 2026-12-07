# Handoff — 7 dicembre 2026

## Ripresa rapida

1. Leggere AGENTS.md, current-state.md, roadmap.md e le schede in docs/reverse-engineering.
2. Controllare `git status`, `git log` e l'attuale configurazione Pages. Non assumere che una precedente pubblicazione rappresenti lo stato corrente.
3. Eseguire `node --test tests/*.test.cjs`. Per il browser usare un server statico locale; nessuna build richiesta.
4. Usare soltanto fixture sintetiche nel repository. Cercare gli originali fuori dal checkout, senza aggiungerli a Git. Non inserire percorsi personali o contenuti identificativi nei documenti pubblici.

## Contesto verificato

Il repository esistente conteneva solo README; è stato clonato nella cartella di lavoro. GitHub CLI funziona con l'account proprietario quando ha accesso alla rete. Il connettore vede il repository ma il controllo dei permessi collaboratore ha restituito 403: non confondere quel rifiuto con i permessi effettivi della CLI.

Il prototipo è stato fornito separatamente dopo la richiesta iniziale. È stato controllato prima di copiarlo in index.html: nessuna misura incorporata, nessun identificativo reale, nessuna dipendenza esterna. Non ricostruire un diverso prototipo dalla descrizione.

## Prossime verifiche

Prima completare e verificare la pubblicazione iniziale. Poi collaudare Safari reale, ottenere un'esportazione TopView della stessa registrazione, analizzare staticamente i componenti dell'installer e chiarire i sei byte residui e gli estremi del gruppo 7. Non assegnare nuovi nomi ai canali senza confronto.

L'app resta sperimentale e monolitica. Non confondere i 179 gruppi interpretati con l'intero record da 1.617 byte. Non usare l'intervallo ipotizzato per generare date. La tabella è intenzionalmente limitata a 100 righe, mentre CSV e grafico elaborano tutti i record.

## Autorizzazioni

L'utente ha esplicitamente autorizzato commit, push su main e primo deploy GitHub Pages dalla root. Installer e registrazioni sono limitati all'ambiente locale. Non sono autorizzate pubblicazioni dei materiali originali né esecuzioni del software Windows.
