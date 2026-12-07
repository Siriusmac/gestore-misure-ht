# Gestore Misure HT

Webapp sperimentale indipendente per leggere registrazioni HT Instruments su macOS. Prima versione **v0.1.0**, derivata dal prototipo originale `HT_PQA820_reader.html`, senza codice proprietario TopView.

URL previsto: https://siriusmac.github.io/gestore-misure-ht/ (vedere lo stato verificato in [current-state](docs/work-in-progress/current-state.md)).

## Utilizzo

Aprire `index.html` in un browser moderno oppure la versione GitHub Pages. Selezionare insieme HED e PER della stessa registrazione; ANO è facoltativo. I nomi base devono coincidere. Scegliere il canale, abilitare i gruppi non identificati se necessario ed esportare il CSV del canale o di tutti i gruppi.

L'applicazione elabora i file localmente e non li invia a server. Non richiede installazione, account o servizi a pagamento. Non include registrazioni di esempio. Le eventuali richieste HTTP di caricamento della pagina non contengono le registrazioni selezionate.

## Limiti da conoscere

- È supportata solo la struttura osservata in un campione PQA820; le associazioni elettriche dei primi sette gruppi sono ipotesi.
- La formula numerica e l'ordine centrale/massimo/minimo non sono certificati. Sono state osservate eccezioni nell'ordine degli estremi.
- Nessun timestamp è decodificato. Il grafico usa l'indice del record. I cinque secondi citati nell'interfaccia sono un'ipotesi non applicata ai dati.
- I sei byte dopo i 179 gruppi di ogni record restano sconosciuti. ANO è mostrato in blocchi grezzi, senza interpretazione.
- La tabella mostra soltanto i primi 100 record; grafico ed esportazioni usano tutti i record.
- I CSV usano `;`, virgola decimale, UTF-8 con BOM e campi vuoti per i valori scartati dalle euristiche del prototipo.
- Il lettore non è ancora validato come base per diagnosi professionali. Serve confronto con un'esportazione TopView della stessa registrazione.

## Sviluppo riproducibile

Non ci sono dipendenze runtime né build. Per i test servono Node.js 18 o successivo:

```sh
node --test tests/*.test.cjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Aprire http://127.0.0.1:8000. I test usano esclusivamente dati sintetici. Per un'ispezione locale dei file originali:

```sh
python3 tools/inspect_sample.py /percorso/registrazione.PER
```

Lo strumento stampa soltanto riscontri strutturali aggregati. Non copia gli originali nel repository. Installer, registrazioni ed esportazioni reali vanno mantenuti fuori dal checkout.

## Documentazione

- [Architettura](docs/architecture.md) e [prima analisi statica TopView](docs/reverse-engineering/TopView-static.md)
- [HED](docs/reverse-engineering/PQA820-HED.md), [PER](docs/reverse-engineering/PQA820-PER.md), [ANO](docs/reverse-engineering/PQA820-ANO.md), [mappatura gruppi](docs/reverse-engineering/channel-mapping.md)
- [Stato](docs/work-in-progress/current-state.md), [roadmap](docs/work-in-progress/roadmap.md), [handoff](docs/work-in-progress/handoff.md)

GitHub Pages deve pubblicare dalla root del branch `main`; `.nojekyll` evita trasformazioni Jekyll. Nessuna licenza di distribuzione aggiuntiva viene presunta: la visibilità pubblica del repository non assegna da sola una licenza al codice.
