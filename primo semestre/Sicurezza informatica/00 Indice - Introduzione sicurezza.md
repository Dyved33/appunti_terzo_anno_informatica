# Introduzione sicurezza

## Lezioni

- [[Lezione 1-Fondamenti di sicurezza informatica e protezione dei sistemi|Lezione 1 — Fondamenti di sicurezza informatica e protezione dei sistemi]] — Definizione di computer sicuro, triade CIA e proprietà estese, modello IAAA, livelli di difesa, fasi del piano di sicurezza, hash, crittografia, PKI e architettura OSI X.800
- [[Lezione 2-Architettura delle reti, stack TCP-IP e protocolli applicativi|Lezione 2 — Architettura delle reti, stack TCP/IP e protocolli applicativi]] — Pila a cinque livelli, socket e porte, protocolli applicativi (HTTP, FTP, posta, DNS), livello di rete, ARP e mappa degli attacchi a ogni livello
- [[Lezione 3-Firewall|Lezione 3 — Firewall]] — Definizione NIST e limiti, obiettivi BELL94b, politiche default deny/permit, difesa perimetrale, tipi di firewall (packet filter, stateful, application e circuit-level gateway/SOCKS), bastion host, DMZ, VPN e topologie
- [[Lezione 4-Packet filter, proxy gateway, ambienti di rete e IDS|Lezione 4 — Packet filter, proxy gateway, ambienti di rete e IDS]] — Regole e limiti dei packet filter, stateful inspection, proxy applicativi e dedicati, DMZ e service leg, hub/switch, IDS (HIDS e NIDS), intrusi e gestione password
- [[Lezione 5-IDS, ambienti di rete, configurazioni dei firewall e TLS|Lezione 5 — IDS, ambienti di rete, configurazioni dei firewall e TLS]] — Collocazione di IDS e server, split DNS, firewall policy, screened host (single-homed e dual-homed), screened subnet, TLS/HTTPS e SSH
- [[Lezione 6-Posta elettronica|Lezione 6 — Posta elettronica: SMTP, MIME, S/MIME, PEC e DKIM]] — Percorso del messaggio SMTP, MIME, S/MIME (firma digitale, cifratura, certificati), PEC, DKIM e ottenimento certificato S/MIME
- [[Lezione 7-PGP, DNSSEC e autenticazione del dominio|Lezione 7 — PGP, DNSSEC e autenticazione del dominio (SPF, DMARC)]] — Installazione S/MIME in Thunderbird, PGP e web of trust, DNS e DNSSEC, DANE, SPF e DMARC (con tag del record TXT)
- [[Lezione 8-IP Security|Lezione 8 — IP Security (IPsec)]] — AH, ESP, IKEv1/IKEv2, SA, SAD, SPD, modalità transport e tunnel, anti-replay, bundle di SA, Diffie-Hellman e Oakley, ISAKMP, algoritmi ESP e suite crittografiche
- [[Lezione 9-Sicurezza di rete moderna|Lezione 9 — Sicurezza di rete moderna]] — Sicurezza della posta (SPF, DKIM, DMARC, ARC, BIMI); TLS 1.3, QUIC e HTTP/3; IPsec, IKEv2 e WireGuard; Zero Trust, ZTNA, SSE e SASE; BGP/RPKI, crittografia post-quantistica e API Security

## Laboratori e approfondimenti

- [[Laboratorio/Wireshark|Laboratorio — Esercitazione Wireshark]] — Packet sniffer, capture vs display filter, follow TCP stream, export objects, decifratura TLS e statistiche
- [[Laboratorio/SSH|Laboratorio — SSH]] — OpenSSH, fasi di connessione, TOFU, autenticazione a chiave pubblica, local/remote/dynamic port forwarding, ngrok e X11 forwarding
- [[Approfondimento chiavi SSH private e pubbliche|Approfondimento — Chiavi SSH private e pubbliche]] — Differenza tra chiave privata e pubblica nell'autenticazione SSH tra client e server
- [[Laboratorio/IDS&IDPS|Laboratorio — IDS e IDPS]] — IDS, IPS, IDPS, signature-based, anomaly-based, stateful protocol analysis, tuning e Suricata
- [[Aggiunte dal libro|Aggiunte dal libro]] — Capitoli del testo di riferimento (Stallings, 6ª ed.) non coperti direttamente dalle lezioni: crittografia simmetrica, asimmetrica e hash, Kerberos/PKI/identità federata, NAC e cloud, wireless 802.11i, malware e DDoS
