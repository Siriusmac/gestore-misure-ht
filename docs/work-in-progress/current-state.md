# Stato corrente — 7 dicembre 2026

## Versione e repository

v0.1.0, repository pubblico `Siriusmac/gestore-misure-ht`, branch `main`. Recuperato dal commit iniziale `a1c4c24`, che conteneva soltanto README.md. Prototipo originale recuperato dal file locale fornito dall'utente; registrazioni e installer restano esterni al checkout.

## Implementato e verificato

Importazione HED/PER e ANO facoltativo, controlli dei nomi e della struttura, grafico a tre serie, selezione di sette canali presunti o 179 gruppi, tabella dei primi 100 record, statistiche e CSV del singolo gruppo o di tutti i gruppi. Nessun timestamp applicato.

Consolidamento: nome Gestore Misure HT, versione visibile, avviso sulle eccezioni nell'ordine degli estremi, protezione contro caricamenti asincroni obsoleti, reset coerente in caso di errore, input adattato agli schermi stretti, favicon senza richieste aggiuntive. Nessuna modifica alla formula sperimentale di decodifica.

## Test eseguiti

- 12 test Node sul JavaScript effettivo del prototipo con DOM simulato e dati interamente sintetici: importazione, input errati, scala, CSV, null, ANO, tabella, gruppi e concorrenza. Tutti superati.
- Chrome 158.0.8127.108 tramite Playwright, pagina locale: importazione sintetica e campione reale da 1.880 record, selezione canali, 179 gruppi, download dei due CSV sintetici, gestione PER troncato e reset. Verifiche visive desktop 1280×900 e mobile 390×844; nessun overflow orizzontale, nessun errore JavaScript/console dopo le correzioni.
- Traffico osservato durante l'importazione: soltanto GET della pagina, nessuna richiesta di upload o verso altre origini.
- Browser plugin non disponibile nella sessione; usato Playwright con Chrome già installato, senza installare dipendenze nel progetto.
- SafariDriver ha rifiutato la sessione perché “Allow remote automation” è disabilitato. Safari reale resta **non collaudato**; non sono state modificate le impostazioni del browser.
- Ispezione locale dei tre file reali: documentata nelle schede del formato. Nessuna fixture reale pubblicata.

## Anomalie e incertezze

Sei byte residui per record PER non interpretati, 82 eccezioni all'ordinamento presunto nel gruppo 7, intervallo di cinque secondi non validato. Mantissa sentinella ed esponenti esclusi sono euristiche del prototipo. Manca confronto con CSV/Excel TopView. Gli altri gruppi restano senza nomi.

Installer verificato staticamente come PE32 Intel 80386 con firma Inno Setup Setup Data (5.5.7). Nessuna esecuzione. Estrazione e analisi dei componenti non ancora completate.

## Pubblicazione

In preparazione: push e attivazione Pages dalla root di `main` devono ancora essere verificati. Aggiornare questa sezione dopo il controllo effettivo dell'URL pubblico.
