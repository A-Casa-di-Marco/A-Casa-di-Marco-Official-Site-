# Nuove funzioni del sito

Aggiunti: mappa interattiva (Leaflet, in `assets/vendor/leaflet`), selettore stagionale, sezione "Per chi è",
"Come muoversi", FAQ, form mini-guida, barra CTA mobile, riga di fiducia nell'hero, animazioni allo scroll.
File nuovi: `extras.css`, `extras.js`. Modificato: `index.html` (indirizzo esatto rimosso dai link Google Maps).

## Da fare / verificare
1. **Posizione sulla mappa**: in `extras.js`, costante `HOME` (lat/lng). Zona di via Brignano Inferiore, arrotondata dalla posizione pubblica dell'annuncio Airbnb.
   Il cerchio ha raggio 450 m per non rivelare l'indirizzo esatto.
2. **Form mini-guida**: in `extras.js` imposta `LEAD_ENDPOINT`. Finché è vuoto, il form apre una email precompilata a te.
   Opzioni: Google Apps Script (come per il calendario, salva email in un Foglio Google), Formspree, Web3Forms.
   Serve anche un PDF "mini-guida" da inviare e, per il GDPR, una privacy policy linkata nel consenso.
3. **FAQ da completare** (commento in `index.html`, sezione #faq). Mi servono: animali ammessi? fumo? politica di cancellazione?
   riscaldamento in inverno? velocità Wi-Fi? check-in autonomo o di persona? cauzione? biancheria/asciugamani inclusi?
4. **Come muoversi**: controlla che i testi (bus urbani, traghetti stagionali, treni) corrispondano a ciò che consigli.
5. I pin di Paestum/Cilento ecc. sono indicativi.
