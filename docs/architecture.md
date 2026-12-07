# Architettura — v0.1.0

## Dati verificati

`index.html` contiene HTML, CSS e JavaScript vanilla inline, senza import, fetch o dipendenze esterne. File API legge gli input; DataView decodifica i numeri; Canvas traccia tre serie; Blob e URL temporanei producono i CSV. I testi provenienti dagli input sono inseriti con textContent, senza HTML interpretato.

HED e PER sono obbligatori, ANO è facoltativo. Il caricamento azzera i dati precedenti e una versione progressiva impedisce a una lettura asincrona precedente di sostituire una selezione più recente. La verifica del formato è conservativa rispetto al campione disponibile.

## Ipotesi supportate e limiti

Il decoder usa mantissa unsigned big endian di 16 bit ed esponente signed di 8 bit: M × 10^E. I controlli di plausibilità non certificano la correttezza semantica. Il prototipo scarta M=65535 ed esponenti con valore assoluto maggiore di 12: sono euristiche, non regole ufficiali. Il controllo di ordinamento sul primo gruppo richiede almeno il 90% di record coerenti.

Il grafico usa tutti i record, la tabella i primi 100. L'importazione e l'esportazione materializzano i dati in memoria; file molto grandi non sono ancora collaudati. Il decoder ignora sei byte per record e non ricostruisce timestamp. Nessun aggregato implica conformità a norme di qualità della rete.

## Evoluzione pianificata

Separare parser binario puro, metadati con livello di evidenza, stato dell'importazione, grafici ed esportazione. Una futura API del decoder deve essere riutilizzabile in Brainergy CRM senza DOM. Conservare il funzionamento locale, l'assenza di upload e la compatibilità Safari. Montserrat locale rimane un intervento successivo: il prototipo usa il font di sistema.
