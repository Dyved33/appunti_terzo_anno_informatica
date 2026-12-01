# Interfacce di trasmissione e reti di accesso a banda larga

## Interfaccia RS422

*Definizione:* la RS422 è uno standard per la trasmissione di segnali digitali su linea differenziale, originariamente proposto per velocità fino a 10 Mbit/s (10 milioni di bit al secondo) su distanze fino a 4000 piedi, cioè circa 1200 metri. Usando integrati moderni è possibile superare i limiti imposti dallo standard sia in termini di velocità che di distanza.

Lo standard RS422 prevede che ciascuna linea differenziale sia pilotata da un driver. I ricevitori possono essere fino a dieci, ma è più comune l'utilizzo di questo standard nelle comunicazioni punto-punto, cioè per collegare un singolo trasmettitore (Tx) a un singolo ricevitore (Rx).

![[Pasted image 20261201121142.png|500]]

I due stati di ciascuna linea sono definiti in base alla tensione differenziale fra il terminale A e il terminale B:
- Quando il terminale A è negativo rispetto a B ($V_A < V_B$), la linea rappresenta uno binario (1). Questo stato rappresenta anche l'assenza di segnale, ovvero lo stato di inattività (*idle state*).
- Quando il terminale A è positivo rispetto a B ($V_A > V_B$), la linea rappresenta uno zero binario (0).

> [!info]
> Nella figura seguente viene mostrato l’andamento idealizzato dei segnali sui due fili A (in rosso) e B (in blu): come si vede si tratta di due segnali tra loro in opposizione di fase. Nell’immagine sono mostrati come variabili tra zero ed una tensione positiva (come del resto avviene il più delle volte anche nei sistemi reali) anche se questo non è richiesto dallo standard. La tensione differenziale è quella che effettivamente trasmette l’informazione ed è positiva o negativa in funzione del livello logico trasmesso.
> 
> ![[Pasted image 20261201121657.png|500]]

In molte realizzazioni il terminale A è identificato come − e il terminale B come + (o con altri nomi che evidenziano, anche graficamente, valori logici sempre opposti).

> [!info] In altre parole:
> La RS422 non trasmette l'informazione sulla tensione assoluta di un filo, ma sulla differenza di tensione fra i due fili della coppia. Se A è più basso di B vale 1, se A è più alto di B vale 0.

All'uscita del trasmettitore la differenza di potenziale tra le linee A e B deve essere di almeno 4 V e la tensione di modo comune deve essere minore di 7 V (normalmente una linea vale circa 0 V e l'altra circa 5 V). Il ricevitore deve essere in grado di interpretare correttamente lo stato della linea quando la differenza di potenziale è superiore in modulo a 200 mV.

*Osservazione:* nel caso di realizzazioni industriali, la topologia più frequente prevede due dispositivi collegati tra loro attraverso due coppie di cavi (oltre alla massa), una per ciascun verso di trasmissione del segnale. In questo caso è possibile realizzare una comunicazione *full-duplex*: ciascuno dei due dispositivi dispone di un trasmettitore e di un ricevitore e può quindi contemporaneamente ricevere e trasmettere dati.

## Reti per trasmissione dati

Tutte le reti usate dagli utenti per accedere a Internet, quali:

- PSTN (*Public Switched Telephone Network*)
- ISDN (*Integrated Services Digital Network*)
- CATV (*Community Antenna Television*, negli USA)
- LAN (*Local Area Network*)
- VPN (*Virtual Private Network*)
- reti *Wireless*

non sono altro che la connessione fisica a una seconda rete: quella composta dagli ISP (*Internet Service Provider*), che fornisce il punto di accesso a Internet e supporta una serie specifica di applicazioni.

## Strutture di rete

Effettuare trasmissione dati in Italia fino a qualche decennio fa significava utilizzare la rete telefonica nazionale operata all'epoca dal gestore monopolista SIP. La rete era totalmente analogica con velocità bassissime rispetto alle odierne. Tuttora il doppino telefonico *twisted pair* (coppia ritorta) è il mezzo trasmissivo più usato per la realizzazione dei collegamenti.

Nel caso di rete PSTN vi sono tratti di cavo che contengono centinaia di doppini (cavi multicoppia) connessi da punti fisici di flessibilità (armadio ripartilinea e distributore), che vengono utilizzati per il controllo.

I tratti di doppino che formano la rete sono distinti in:

- *rete di accesso primaria*: tra centrale e armadio, formata da cavi con centinaia di coppie;
- *rete di accesso secondaria*: tra armadio e distributore, formata da cavi con decine di coppie;
- *raccordo cliente* o cablaggio verticale: tra distributore e borchia di accesso, domicilio utente.

Quest'ultima infrastruttura costituisce la principale forma di connettività odierna.

## Fibra ottica: FTTH, FTTC e FTTB

Esistono diverse varianti di cablatura in fibra ottica, a seconda di quanto spinge la fibra verso l'utente finale:

*FTTC — Fiber To The Cabinet:* la fibra arriva dalla centrale fino all'armadio stradale (cabinet), mentre dall'armadio all'utente si usa il rame (doppino).

*FTTB — Fiber To The Building:* la fibra collega la centrale di trasmissione a una centralina condominiale, con collegamento in rame da quest'ultima ai singoli appartamenti.

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-09.png" width="500">
</div>

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-10.png" width="500">
</div>

Nel caso di FTTH (*Fiber To The Home* – fibra ottica fino a casa) si hanno:

- *OLT* (*Optical Line Termination*): elemento che funge da interfaccia lato rete;
- *ONU* (*Optical Network Unit*): dislocato vicino all'utente, interfaccia con il terminale;
- *ONT* (*Optical Network Termination*): terminazione di rete ottica.

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-12.png" width="500">
</div>

## Architettura gerarchica in fibra ottica

L'architettura gerarchica in fibra ottica (cfr. WDM / DWDM / CWDM, visti a lezione 9) si articola su tre livelli:

- *Core / Backbone / LongHaul:* dorsale a maglia (*Mesh*) ad altissima capacità, con *OLS* (*Optical Cross Connect*);
- *Regional / Metro:* anelli ottici metropolitani con C/DWDM tra le centrali (*CO*);
- *Access / Enterprise:* rete di accesso locale (*PON/EPON*, FTTH, DSL).

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-13.png" width="500">
</div>

## FTTH: AON e PON

Due approcci distinti all'uso della fibra riguardano l'uso o meno di componenti aggiuntivi:

*AON* (*Active Optical Network*), dette anche point-to-point (*P2P*): tratte di fibra su ogni tratta e uso di apparati attivi con topologie stellari.

*PON* (*Passive Optical Network*): rete di accesso caratterizzata dall'assenza di apparati attivi al di fuori delle sedi dove sono collegate le OLT e le ONT-ONU. Usa topologie ad albero realizzate con l'uso di ripartitori ottici di tipo passivo.

![[Pasted image 20261201121912.png|500]]

*PON* si declina in:

- *EPON / GE-PON* (*Gigabit Ethernet PON*)
- *GPON* (*Gigabit PON*, evoluzione di *BPON*)
  - protocolli: ATM, GEM, Ethernet
  - evoluzioni 10G: *XG-PON* e *XGS-PON*

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-16.png" width="500">
</div>

Al giorno d'oggi si cerca di installare quanto più possibile accessi per reti a banda larga.
## xDSL

 In Italia la generalizzazione degli accessi a banda larga è affidata essenzialmente allo sviluppo dei sistemi xDSL (in particolare ADSL2+ per l'area residenziale), avendo per tale applicazione caratteristiche particolarmente favorevoli, come cavi a coppie relativamente recenti e circuiti utente molto brevi. La potenzialità di accesso è distribuita nella totalità dei capoluoghi di provincia.

La situazione è tutt'altro che buona: un terzo della popolazione italiana risiede in comuni con popolazione minore di 10.000 abitanti; in questi luoghi, per ragioni di investimenti, l'aggiornamento delle centrali terminali con *DSLAM* (*Digital Subscriber Line Access Multiplexer*) è stato molto ridotto.

*Definizione:* il DSLAM ha il compito di multiplare centinaia o migliaia di accessi in un'unica interfaccia ad alta densità verso la rete di trasporto, nell'ambito delle centrali terminali. Opera come uno switch di livello 2 OSI.

*Definizione:* il *BRAS* (*Broadband Remote Access Server*) instrada il traffico da e verso i DSLAM nella rete dell'ISP.

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-19.png" width="500">
</div>

## Televisione digitale terrestre interattiva (DVB-H)

In ambito DVB (*Digital Video Broadcasting*) esiste uno standard europeo, denominato *DVB-H* (*Handheld*), che permette di ricevere contenuti anche da piccoli apparati alimentati a batteria, cellulari e dispositivi mobili. DVB-H funziona combinando gli standard del video digitale con l'Internet Protocol (*IP*) in modo da suddividere i contenuti in pacchetti di dati da trasferire sul cellulare e leggibili dall'utente.

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-20.png" width="500">
</div>

(Struttura di un frame DVB-H)

## Comunicazioni mobili: 3G, 4G e 5G

Un ulteriore mezzo di accesso alla banda larga è la tecnologia 3G, già sostituita dalla 4G. *HSPA* (*High Speed Packet Access*) è considerato l'anello successivo della catena costituita da:

- *GSM* (*Global System for Mobile Communications*)
- *GPRS* (*General Packet Radio Service*)
- *UMTS* (*Universal Mobile Telecommunications System*)

È già presente sul mercato *LTE* (*Long Term Evolution*, di quarta generazione), che può essere considerata il risultato del gruppo di lavoro *NGMN* (*Next Generation Mobile Networks*), formato da alcuni dei maggiori operatori di telefonia.

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-22.png" width="500">
</div>

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-23.png" width="500">
</div>

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-24.png" width="500">
</div>

### 5G

Il 5G fa uso di onde millimetriche (*mmWave*): dalla *Core Band* (< 6 GHz) alla *Extended Band* (fino a 90 GHz).

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-25.png" width="500">
</div>

> [!example]
> ![[Pasted image 20261201122102.png|500]]

> [!important]
> L'enorme espansione della banda offerta dalle onde millimetriche si paga con distanze di copertura minori.

## PDH — Plesiochronous Digital Hierarchy

*Definizione:* il PDH (*Plesiochronous Digital Hierarchy*) è la tecnologia che permette il multiplexing e demultiplexing di canali digitali aggregati: è possibile multiplare e trasmettere insieme flussi di dati a bit rate leggermente differenti. *Plesiochronous* significa "quasi sincrono": due unità sono sincronizzate, ma non perfettamente. Per questo, ogni volta che si vuole estrarre un canale, bisogna estrarre un elemento della gerarchia per volta, cioè occorre disaggregarlo.

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-27.png" width="500">
</div>

La codifica PCM (*Pulse-Code Modulation*, "modulazione a codifica di impulsi") genera flussi a 64 kbit/s e il modo più semplice per trasferire questa informazione è con canali sincroni a 64 kbit/s organizzati in trame che si ripetono ogni 125 µs.

Il PDH rappresenta il primo metodo di multiplazione per trasmettere molti (30) canali insieme, che con l'aggiunta di due ulteriori canali di controllo formano un unico canale chiamato *E-1* (multiplando 32 trame/canali) con velocità di 2,048 Mb/s.

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-28.png" width="500">
</div>

Per formare un canale di livello superiore unendo canali di livello inferiore viene usato un multiplexer TDM: poiché tali canali di livello inferiore possono funzionare a bit rate differenti, il multiplexer deve inserire slot aggiuntivi per compensare la differenza e rendere sincrono il flusso in entrata al demultiplexer ricevente. Gli slot, detti *dummy bits*, verranno riconosciuti ed eliminati dal demultiplexer.

Una grave carenza del PDH è l'incapacità di monitorare le prestazioni della rete e garantire buone performance per il trasferimento contemporaneo di audio, video e dati. Problemi di temporizzazione hanno fatto nascere l'SDH, dove clock atomici garantiscono la perfetta sincronizzazione.

## SDH — Synchronous Digital Hierarchy

*Definizione:* l'SDH (*Synchronous Digital Hierarchy*) è un protocollo a livello fisico usato per la trasmissione di fonia e dati su fibra e rete elettrica: compito di SDH è aggregare flussi di dati con bit rate diversi e spedirli tutti insieme a grandi distanze.

A differenza del PDH, l'SDH prevede che tutti gli elementi della rete siano sincronizzati con lo stesso clock. Con l'aggiunta di informazioni di servizio permette di trasferire informazioni essenziali per la corretta gestione della rete, raggiungendo elevatissimi livelli di qualità del servizio. È diffuso in tutto il mondo tranne che in Nord America, dove viene usato *SONET*: identico, ma rispetta uno standard ANSI, non ITU.

Tuttavia, nonostante le capacità su mezzi portanti ottici, la soluzione SDH viene ancora usata per la realizzazione di anelli ottici di accesso per la clientela: nella rete il raggiungimento può essere realizzato tramite topologie ad anello o mediante collegamenti punto-punto tra un sito centrale e il cliente. Dato che SDH è una tecnologia per reti di trasporto non presenta limiti di distanza e oggi può offrire una velocità di 140 Gb/s.

L'unico vincolo è dovuto alla multiplazione TDM (*Time Division Multiplexing*) con trama sincrona, che quindi fornisce a ogni utente una capacità costante nel tempo che non può essere usata da nessun altro utente, anche se libera.

Per la realizzazione di reti con maggior numero di accessi per anello si tende a preferire tecnologie che consentono la multiplazione delle risorse a pacchetto, come Gigabit Ethernet. Per quanto riguarda il trasporto di vari tipi di dati su flussi separati, l'SDH si presta felicemente al compito garantendo la massima affidabilità, anche se esclude possibilità di condivisione dinamica della banda tra fonia e dati.

SDH oggi si sviluppa soprattutto in *OTN* (*Optical Transport Network*).

<div style="display: flex; justify-content: center;">
  <img src="parte_10-slide-33.png" width="500">
</div>

