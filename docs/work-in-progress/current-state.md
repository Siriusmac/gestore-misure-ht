# Stato corrente — 7 dicembre 2026, integrazione v0.2.0

## Implementazione

Decoder separato e indipendente da DOM e TopView in `src/decoder.js`, modello generato per famiglie in `src/channels.js`, CSV in `src/export.js`, UI in `src/app.js` e CSS locale. Nessuna tabella proprietaria completa, database, DLL, installer, disassemblato o registrazione è stato incluso nel progetto.

La v0.2.0 integra mantissa signed big endian × 10^int8, campi temporali HED e 385 canali logici su 539 valori fisici: 77 triple Avg/Max/Min, 306 singoli e due ausiliari. La generazione indipendente del modello è stata confrontata localmente con tutti i 539 codici e offset del report esterno.

Supporto limitato al profilo ricostruito: PQA820, HED 195 byte, DataType 0x2F, sistema 0x22 e maschera completa. Configurazioni differenti sono respinte prima della mappatura. Il controllo PER richiede conteggio HED coerente e coda FF.

## Incertezze visibili

- Tutti i canali hanno evidenza strutturale e note; unità e scale non validate restano indicate come tali. Polarità P/Q/S e convenzioni Pf/dpf non vengono promosse a interpretazioni certificate.
- Timestamp ricostruiti, ora dello strumento senza fuso. Ultimo record distinto dalla fine esclusiva della copertura. Nessuna conversione al fuso del Mac.
- FFFF00 conserva −1 con stato di marcatore candidato. Escluso inizialmente dal grafico/statistiche, ispezionabile con casella; tabella e CSV preservano valore e stato. FFFF con altro esponente non viene scartato.
- Eccezioni nell'ordine degli estremi contate e mostrate senza riordino. Sul campione reale il canale freq conserva le 82 eccezioni note.
- ANO distingue blocchi dichiarati, aggiuntivi e ordini non coincidenti. I sette residui del campione non ricevono il timestamp corrente. Varianti ignote restano grezze senza bloccare PER.
- Manca confronto con CSV/Excel TopView, altri campioni e calibrazione. Nessuna validazione professionale o metrologica dichiarata.

## Test eseguiti

- 20 test Node sintetici su modello, decoder, esportazione e UI, tutti superati.
- 11 test Python sintetici di ricerca, tutti superati. Totale 31 test locali.
- Confronto locale completo con la registrazione reale: 539 codici e offset, conteggio 1.880, timestamp, 82 eccezioni frequenza e sette residui ANO coerenti con il report di ricerca.
- Chrome 158.0.8127.108, Playwright, pagina locale: importazione sintetica e reale, segno, 385 canali, 539 campi, filtro famiglie, singoli/triple, marcatori, due CSV sintetici, errori PER e maschera; desktop 1280×1000 e mobile 390×844 senza overflow orizzontale. Nessun errore console o richiesta di upload/altre origini.
- Browser plugin non disponibile nella sessione; usato Playwright con Chrome installato. Nessuna dipendenza runtime aggiunta.
- Safari reale 27.2 (22625.2.8.11.9), interfaccia MCP ufficiale: importazione sintetica e reale tramite File API/DataTransfer, valori signed, timestamp, 385 canali, 539 campi, singoli/triple, marcatori e PER invalido verificati. Due CSV sintetici scaricati e controllati su disco (102 righe, rispettivamente 9 e 1.082 colonne); file generati dal test rimossi dopo il controllo. Console senza errori o avvisi, nessuna richiesta dopo il caricamento degli asset. Layout desktop 1280×1000 e mobile 390×844 senza overflow orizzontale. Il selettore file nativo non è stato automatizzato: non confondere il test File API con il collaudo manuale del pannello di scelta.

## Pubblicazione

Versione v0.2.0 pubblicata dal commit di implementazione **c55bfd1** su main, con commit e push eseguiti dopo i controlli di riservatezza. GitHub Pages pubblica dalla root di main. Test remoti riusciti (run 47936157799) e deploy riuscito (run 47936156764).

URL https://siriusmac.github.io/gestore-misure-ht/ verificato con HTTP 200: index.html e tutti i cinque asset src corrispondono byte per byte ai sorgenti locali collaudati. Il collaudo Chrome sulla pagina pubblica ha superato importazione sintetica e reale, valori signed, timestamp, selezione canali, CSV, errori PER/configurazione e desktop/mobile, senza errori console o upload. Verificata anche l'apertura diretta file:// in Chrome.

La documentazione di esito puo' avere un commit successivo a c55bfd1; non cambia i moduli runtime collaudati. Nessun originale o materiale proprietario pubblicato.

## Ripristino Safari

L’utente ha autorizzato l’automazione soltanto per i test e completato l’autenticazione di Safari. WebDriver aveva restituito timeout, quindi è stata usata l’interfaccia MCP ufficiale del browser reale. Al termine l’opzione «Consenti automazione remota e agenti esterni» è stata riportata a **0 (disattivata)** e verificata nell’interfaccia nativa. Nessuna altra opzione di sviluppo è stata abilitata.
