# Handoff — integrazione v0.2.0 del 7 dicembre 2026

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
