/* Preventivo del soggiorno: legge data/prezzi.json (aggiornato ogni notte da
   .github/workflows/update-prices.yml), mostra il totale nel modulo e lo passa
   al messaggio WhatsApp composto in script.js. */

const TASSA_SOGGIORNO = 3;            // € a notte per persona
const TASSA_ETA_MINIMA = 12;          // sotto i 12 anni non si paga
const ETA_MINIMA_OSPITE = 2;          // Airbnb non conta gli infant come ospiti
const SCONTO_PREDEFINITO = 0.15;      // usato nei testi se prezzi.json non è disponibile

/* Supplemento colazione rilevato su Booking il 22/12/2026 confrontando le tariffe
   "Flessibile" e "Flessibile + Colazione". Booking non è leggibile in automatico:
   se lì cambia, aggiornare questi tre valori. */
const COLAZIONE_QUOTA = 0.20;         // sul prezzo del soggiorno per 2 ospiti
const COLAZIONE_OSPITI_INCLUSI = 3;
const COLAZIONE_OSPITE_EXTRA = 10;    // € a notte per ogni ospite oltre il 3°
const PREZZI_VALIDI_GIORNI = 7;       // oltre, i prezzi non sono più affidabili

/* Funzione pura. Restituisce { stato: 'ok' | 'minimo' | 'nd', ... } */
function calcolaPreventivo(prezzi, arrivo, partenza, adulti, etaBambini, conColazione = false, adesso = new Date()) {
  const nd = { stato: 'nd' };
  const eta = (adesso - new Date(prezzi && prezzi.aggiornato)) / 86400000;
  if (!prezzi || !prezzi.giorni || !prezzi.regole || !(eta <= PREZZI_VALIDI_GIORNI)) return nd;

  const notti = Math.round((Date.parse(partenza) - Date.parse(arrivo)) / 86400000);
  const r = prezzi.regole;
  if (!(notti > 0) || notti > r.notti_massime) return nd;

  let somma = 0;
  for (let i = 0; i < notti; i++) {
    const giorno = prezzi.giorni[new Date(Date.parse(arrivo) + i * 86400000).toISOString().slice(0, 10)];
    if (!giorno) return nd;
    if (i === 0 && notti < giorno.min) return { stato: 'minimo', minimo: giorno.min };
    somma += giorno.airbnb;
  }

  const ospiti = adulti + etaBambini.filter((anni) => anni >= ETA_MINIMA_OSPITE).length;
  const extra = Math.max(0, ospiti - r.ospiti_inclusi);
  const pulizie = notti <= r.notti_soggiorno_breve ? r.pulizie_soggiorno_breve : r.pulizie;
  const settimanale = notti >= 7 ? r.sconto_settimanale : 0;
  const centesimi = (n) => Math.round(n * 100) / 100;

  const paganti = adulti + etaBambini.filter((anni) => anni >= TASSA_ETA_MINIMA).length;
  const base = somma * (1 - settimanale) + pulizie.airbnb;
  const colazione = conColazione
    ? centesimi(base * COLAZIONE_QUOTA + Math.max(0, ospiti - COLAZIONE_OSPITI_INCLUSI) * notti * COLAZIONE_OSPITE_EXTRA)
    : 0;
  const piattaforme = centesimi(base + extra * notti * r.ospite_extra_notte.airbnb + colazione);
  // Sconto sull'intero totale (notti, pulizie, ospiti extra, colazione); esclusa solo la tassa di soggiorno.
  const soggiorno = centesimi(piattaforme * (1 - prezzi.sconto));
  const tassa = paganti * notti * TASSA_SOGGIORNO;
  return {
    stato: 'ok', notti, soggiorno, piattaforme, colazione, paganti, tassa,
    risparmio: centesimi(piattaforme - soggiorno),
    totale: centesimi(soggiorno + tassa)
  };
}

if (typeof module !== 'undefined') module.exports = { calcolaPreventivo };

if (typeof document !== 'undefined') (() => {
  const box = document.getElementById('preventivo');
  const form = document.getElementById('bookingRequestForm');
  if (!box || !form) return;

  let prezzi = null;
  const percento = () => Math.round((prezzi ? prezzi.sconto : SCONTO_PREDEFINITO) * 100) + '%';
  const garanzia = () => tt(`Sconto ${percento()} garantito rispetto a Booking e Airbnb`, `${percento()} off guaranteed compared with Booking and Airbnb`);
  const incluso = (p) => (p.colazione ? tt('pulizie e colazione incluse', 'cleaning and breakfast included') : tt('pulizie incluse', 'cleaning included'));
  const euro = (n) => new Intl.NumberFormat(LANG === 'en' ? 'en-GB' : 'it-IT', { style: 'currency', currency: 'EUR' }).format(n);
  const testoNotti = (n) => `${n} ${n === 1 ? tt('notte', 'night') : tt('notti', 'nights')}`;
  const testoPersone = (n) => `${n} ${n === 1 ? tt('persona', 'person') : tt('persone', 'people')}`;

  function attuale() {
    const arrivo = checkinInput.value;
    const partenza = checkoutInput.value;
    if (!arrivo || !partenza || partenza <= arrivo || hasBusyDateBetween(arrivo, partenza)) return null;
    const eta = Array.from(document.querySelectorAll('.child-age-select'), (s) => Number(s.value));
    return calcolaPreventivo(prezzi, arrivo, partenza, Number(adultsSelect.value), eta, document.getElementById('breakfastInterest').value === 'si');
  }

  function riga(etichetta, valore, classe) {
    const el = document.createElement('p');
    el.className = 'preventivo-riga' + (classe ? ' ' + classe : '');
    const a = document.createElement('span');
    const b = document.createElement('span');
    a.textContent = etichetta;
    b.textContent = valore;
    el.append(a, b);
    return el;
  }

  function nota(testo, classe) {
    const el = document.createElement('p');
    el.className = classe;
    el.textContent = testo;
    return el;
  }

  /* Soggiorno minimo: cambia secondo il giorno di arrivo, quindi si legge sempre da prezzi.json.
     Compare sotto lo stato del calendario e sotto i campi Arrivo e Partenza. */
  const nuovoAvviso = (dopo) => {
    const el = document.createElement('p');
    el.className = 'avviso-minimo';
    if (dopo) dopo.after(el);
    return el;
  };
  const avvisoCalendario = nuovoAvviso(calendarStatus);
  const avvisoDate = nuovoAvviso(checkinInput.closest('.form-row'));
  avvisoDate.setAttribute('role', 'status');
  const giornoMese = (d) => d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long' });

  function minimoDelMese() {
    const mese = toYMD(visibleMonth).slice(0, 7);
    const minimi = Object.keys(prezzi.giorni)
      .filter((g) => g.startsWith(mese) && g >= toYMD(today) && !occupiedDates.has(g))
      .map((g) => prezzi.giorni[g].min);
    if (!minimi.length) return '';
    const da = Math.min(...minimi), a = Math.max(...minimi);
    const nome = (LANG === 'en' ? monthNamesEn : monthNames)[visibleMonth.getMonth()];
    return da === a
      ? tt(`${nome}: soggiorno minimo ${testoNotti(da)}.`, `${nome}: minimum stay ${testoNotti(da)}.`)
      : tt(`${nome}: soggiorno minimo da ${da} a ${a} notti, secondo il giorno di arrivo.`, `${nome}: minimum stay from ${da} to ${a} nights, depending on your check-in day.`);
  }

  function avvisa() {
    const arrivo = checkinInput.value, partenza = checkoutInput.value;
    const valido = prezzi && prezzi.giorni && (new Date() - new Date(prezzi.aggiornato)) / 86400000 <= PREZZI_VALIDI_GIORNI;
    const giorno = valido && arrivo && prezzi.giorni[arrivo];
    let testo = '', corto = false;
    if (giorno) {
      const prima = fromYMD(arrivo);
      prima.setDate(prima.getDate() + giorno.min);
      const notti = partenza ? Math.round((Date.parse(partenza) - Date.parse(arrivo)) / 86400000) : 0;
      const quando = giornoMese(fromYMD(arrivo)), minimo = testoNotti(giorno.min);
      testo = tt(`Arrivo ${quando}: soggiorno minimo ${minimo}.`, `Check-in ${quando}: minimum stay ${minimo}.`);
      if (hasBusyDateBetween(arrivo, toYMD(prima))) {
        corto = true;
        testo += tt(' I giorni liberi non bastano: scegli un altro arrivo.', ' There are not enough free days: choose another check-in date.');
      } else if (notti > 0 && notti < giorno.min) {
        corto = true;
        testo += tt(` Ne hai scelte ${notti}: sposta la partenza al ${giornoMese(prima)} o più avanti.`, ` You chose ${notti}: move your check-out to ${giornoMese(prima)} or later.`)
          .replace('Ne hai scelte 1:', 'Ne hai scelta 1:');
      } else if (!partenza) {
        testo += tt(` Puoi partire dal ${giornoMese(prima)} in poi.`, ` You can check out from ${giornoMese(prima)}.`);
      }
    }
    avvisoDate.textContent = testo;
    avvisoCalendario.textContent = testo || (valido && !arrivo ? minimoDelMese() : '');
    [avvisoDate, avvisoCalendario].forEach((el) => el.classList.toggle('corto', corto));
  }

  function mostra() {
    avvisa();
    const p = attuale();
    box.hidden = !p || p.stato === 'minimo'; // il soggiorno minimo è spiegato vicino alle date
    document.dispatchEvent(new Event('preventivo'));
    if (box.hidden) { box.replaceChildren(); return; }

    if (p.stato !== 'ok') {
      box.replaceChildren(
        nota(garanzia(), 'preventivo-garanzia'),
        nota(tt('Per queste date il prezzo non è ancora online: invia la richiesta e te lo comunichiamo su WhatsApp.', 'The price for these dates is not online yet: send your request and we will reply with it on WhatsApp.'), 'preventivo-nota')
      );
      return;
    }

    box.replaceChildren(
      riga(tt('Prezzo sulle piattaforme', 'Price on booking platforms'), euro(p.piattaforme), 'preventivo-piattaforme'),
      riga(tt(`Prezzo diretto, ${testoNotti(p.notti)}`, `Direct price, ${testoNotti(p.notti)}`), euro(p.soggiorno)),
      riga(tt(`Tassa di soggiorno, ${testoPersone(p.paganti)}`, `City tax, ${testoPersone(p.paganti)}`), euro(p.tassa)),
      riga(tt('Totale', 'Total'), euro(p.totale), 'preventivo-totale'),
      nota(tt(`Risparmi ${euro(p.risparmio)}: ${percento()} in meno con la prenotazione diretta.`, `You save ${euro(p.risparmio)}: ${percento()} less by booking direct.`), 'preventivo-garanzia'),
      nota(tt(`Su Booking o Airbnb trovi un prezzo più basso? Mandaci lo screenshot: togliamo il ${percento()} da quello.`, `Found a lower price on Booking or Airbnb? Send us a screenshot and we will take ${percento()} off that one.`), 'preventivo-nota'),
      nota(tt(`Prezzo diretto con ${incluso(p)}. Riferimento: tariffa Airbnb${p.colazione ? ', colazione come su Booking' : ''}. Preventivo da confermare su WhatsApp.`, `Direct price with ${incluso(p)}. Reference: Airbnb rate${p.colazione ? ', breakfast as on Booking' : ''}. Quote to be confirmed on WhatsApp.`), 'preventivo-nota')
    );
  }

  // Usata da cottage.js per la cartolina.
  window.datiPreventivo = () => {
    const p = attuale();
    return p && p.stato !== 'minimo' ? { ...p, arrivo: checkinInput.value, partenza: checkoutInput.value, prezzo: p.stato === 'ok' ? euro(p.totale) : '' } : null;
  };

  // Usata da script.js quando compone il messaggio.
  window.righePreventivo = () => {
    const p = attuale();
    if (!p || p.stato !== 'ok') return [garanzia()];
    return [
      tt(`Preventivo dal sito (${testoNotti(p.notti)}):`, `Quote from the website (${testoNotti(p.notti)}):`),
      tt(`- Soggiorno, ${incluso(p)}: `, `- Stay, ${incluso(p)}: `) + euro(p.soggiorno),
      tt(`- Tassa di soggiorno (${testoPersone(p.paganti)}): `, `- City tax (${testoPersone(p.paganti)}): `) + euro(p.tassa),
      tt('- Totale: ', '- Total: ') + euro(p.totale),
      tt(`- Risparmio con prenotazione diretta (${percento()}): `, `- Saving by booking direct (${percento()}): `) + euro(p.risparmio)
    ];
  };

  form.addEventListener('input', mostra);
  form.addEventListener('change', mostra);
  calendarGrid.addEventListener('click', mostra);
  [prevMonthBtn, nextMonthBtn, document.getElementById('todayBtn')].forEach((b) => b && b.addEventListener('click', avvisa));
  if (langSwitch) langSwitch.addEventListener('click', mostra);

  fetch('data/prezzi.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((dati) => { prezzi = dati; })
    .catch(() => {})
    .finally(mostra);
})();
