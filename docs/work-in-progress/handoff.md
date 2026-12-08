# Handoff — ricerca statica e pubblicazione, 8 dicembre 2026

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
