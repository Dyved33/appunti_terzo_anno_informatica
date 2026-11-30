# Introduzione sicurezza

- [[Lezione 1-Fondamenti di sicurezza informatica e protezione dei sistemi]] — Definizione di computer sicuro, triade CIA e proprietà estese, modello IAAA, livelli di difesa, fasi del piano di sicurezza e contromisure tecnologiche
- [[Lezione 2-Architettura delle reti, stack TCP-IP e protocolli applicativi]] — La pila a cinque livelli, socket e porte, protocolli applicativi (HTTP, FTP, posta, DNS), livello di rete e mappa degli attacchi a ogni livello
- [[Lezione 3-Firewall|Firewall]] — Definizione NIST e limiti, politiche default deny/permit, difesa perimetrale, servizi add-on e tipi di firewall
- [[Lezione 4-Packet filter, proxy gateway, ambienti di rete e IDS|Packet filter, proxy gateway, ambienti di rete e IDS]] — Regole e limiti dei packet filter, stateful inspection, proxy applicativi e dedicati, architetture DMZ, VPN, switch e IDS (HIDS e NIDS)
- [[Lezione 5-IDS, ambienti di rete, configurazioni dei firewall e TLS|IDS, ambienti di rete, configurazioni dei firewall e TLS]] — Collocazione degli IDS e dei server, split DNS, screened host con bastion host single-homed e dual-homed, screened subnet, TLS e SSH
- [[Laboratorio-Esercitazione Wireshark|Esercitazione Wireshark]] — Packet sniffer, capture vs display filter, follow TCP stream, export objects, decifratura TLS, statistiche e analisi forense
- [[Approfondimento chiavi SSH private e pubbliche|Chiavi SSH private e pubbliche]] — Approfondimento: differenza tra chiave privata e pubblica nell'autenticazione SSH tra client e server
- [[Lezione 8-IP Security|IP Security — IPsec]] — IPsec: AH, ESP, IKE, SA, SAD, SPD, modalità transport e tunnel, scambio chiavi Diffie-Hellman
- [[Laboratorio/IDS&IDPS|IDS e IDPS]] — IDS, IPS, IDPS, signature-based, anomaly-based, stateful protocol analysis, Suricata
- [[Lezione 6-Posta elettronica|La posta elettronica: SMTP, MIME, S/MIME, PEC e DKIM]] — Percorso del messaggio SMTP, MIME, S/MIME (firma digitale, cifratura, certificati), PEC, DKIM, ottenimento certificato S/MIME
- [[Lezione 7-PGP, DNSSEC e autenticazione del dominio|PGP, DNSSEC e autenticazione del dominio (SPF, DMARC)]] — Installazione S/MIME in Thunderbird, PGP e web of trust, DNS e DNSSEC, DANE, SPF e DMARC
- [[Lezione 9-continuo della 8|IP Security — contenuti aggiuntivi dal capitolo 9]] — Vulnerabilità Diffie-Hellmann e man-in-the-middle, protocollo Oakley, ISAKMP/Oakley, tabelle algoritmi ESP (cifratura, autenticazione, compressione)
- [[Lezione 10-|Email e sicurezza: SPF, DKIM, DMARC, ARC, BIMI]] — Perché la posta è un caso difficile, envelope e intestazione From, MIME, firma digitale del messaggio, cifratura ibrida, PGP e S/MIME, SPF, DKIM, DMARC, ARC, BIMI, autenticità del dominio vs sicurezza del contenuto, DNS e fiducia nella risposta