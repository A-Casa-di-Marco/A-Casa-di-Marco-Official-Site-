/* Direzione "cottage": cancello, tramonto, giro di casa, libro degli ospiti, giornata, cartolina. */
(() => {
  Object.assign(T_EN, {
    'c.sub': 'A cottage in the green, 10&nbsp;minutes from the centre of Salerno.', 'c.vaiGuida': 'Things to do in Salerno: places and day plans', 'c.cosaVedere': 'Things to do in Salerno', 'c.navAltro': 'More', 'c.navGuida': 'Salerno guide', 'c.navFaq': 'FAQ', 'c.navCont': 'Contact', 'c.navGio': 'Plan your day',
    'c.paeAria': 'Where the house is', 'c.p1': 'Mountains', 'c.p1p': 'seen from the garden', 'c.p2': 'Home', 'c.p2p': 'in the green',
    'c.p3': 'Centre', 'c.p3p': '10 min by car', 'c.p4p': '15 min by car',
    'c.giroH': 'Take a look around', 'c.targhe': 'Choose a room', 'c.foto': 'See the photos',
    'c.libroH': 'The guest book', 'c.voto1': '4.88', 'c.voto1p': 'out of 5 from 17 Airbnb guests', 'c.voto2': '9.0', 'c.voto2p': 'out of 10 from 15 Booking guests',
    'c.prec': 'Previous review', 'c.succ': 'Next review',
    'c.gioH': 'What kind of day do you fancy?', 'c.gioP': 'Pick a mood: here are morning, afternoon and evening, starting from the house.', 'c.gioInvia': 'Send it to your travel companions',
    'c.carH': 'Your postcard', 'c.carPrezzo': 'Show the price', 'c.chiudi': 'Close'
  });
  applyLang();
  const $ = (id) => document.getElementById(id);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aggiorna = []; // funzioni da rieseguire al cambio lingua

  /* ---------- CANCELLO ----------
     L'anta gira sui cardini verso il giardino e la telecamera entra. Parte da sola; tocco, scorrimento o tasto la anticipano.
     Con la sorpresa delle chiavi compare a ogni visita e si apre toccando la chiave (o Esc); senza, una volta al giorno. */
  const cancello = $('cancello'), radice = document.documentElement;
  if (!cancello.hidden) {
    const chiave = window.chiaveDiCasa && chiaveDiCasa.offerta ? chiaveDiCasa : null; // sorpresa di lancio, in chiavi.js
    const fine = () => { cancello.remove(); radice.classList.remove('ingresso', 'entrato'); };
    let vistoOggi = false, giardino;
    try { vistoOggi = localStorage.getItem('cancello') === new Date().toDateString() && !/[?&]cancello/.test(location.search); } catch (e) {}
    const segnali = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
    let partito = false;
    const entra = (e) => {
      if (partito) return;
      if (chiave && e && (chiave.presa || e.key !== 'Escape')) return;
      partito = true;
      // foto non ancora arrivate: niente schermo vuoto, si passa subito al sito (e si riprova alla prossima visita)
      if (!cancello.classList.contains('pronto')) { segnali.forEach((t) => removeEventListener(t, entra)); cancello.remove(); radice.classList.remove('ingresso'); return; }
      try { localStorage.setItem('cancello', new Date().toDateString()); } catch (e) {}
      segnali.forEach((t) => removeEventListener(t, entra));
      // il cancello si apre quando la foto del giardino è arrivata (al massimo due secondi)
      return Promise.race([giardino, new Promise((ok) => setTimeout(ok, 2000))]).then(() => {
        radice.classList.add('entrato');
        if (chiave && chiave.presa) cancello.classList.add('con-biglietto'); // si chiude dal biglietto
        else setTimeout(fine, 3900);
      });
    };
    if (!chiave && (vistoOggi || calmo)) { fine(); } else {
    segnali.forEach((t) => addEventListener(t, entra, { passive: true }));
    // decode() a volte fallisce anche con la foto buona: conta che sia arrivata
    const foto = (i) => { i.loading = 'eager'; return i.decode().catch(() => { if (!i.complete || !i.naturalWidth) throw new Error('foto'); }); };
    // prima la porta, poi il giardino che c'è dietro
    const porta = Promise.all([...cancello.querySelectorAll('.anta img')].map(foto));
    giardino = porta.then(() => { radice.classList.add('porta-pronta'); return foto(cancello.querySelector('.giardino')); }).catch(() => {});
    const attesa = setTimeout(() => entra(), chiave ? 15000 : 2500); // connessione lenta: per la chiave si aspetta di più, con il segno della casa che pulsa
    // bastano porta e insegna per cominciare; la chiave compare insieme a loro
    porta.then(() => !partito && chiave && chiave.prepara(cancello, () => entra(), fine)).then(() => {
      if (partito) return;
      cancello.classList.add('pronto');
      clearTimeout(attesa);
      if (!chiave) { setTimeout(entra, 1100); return; }
      setTimeout(() => { if (!chiave.presa) entra(); }, chiave.attesa);
    }, () => entra());
    }
  }

  /* ---------- TRAMONTO DI OGGI A SALERNO (calcolato, nessun servizio esterno) ---------- */
  function tramonto(data = new Date(), lat = 40.68, lon = 14.77) {
    const rad = Math.PI / 180, giorno = Math.floor((data - Date.UTC(data.getUTCFullYear(), 0, 0)) / 864e5);
    const g = 2 * Math.PI / 365 * (giorno - 1 + .25);
    const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    const ora = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
    const minuti = 720 - 4 * lon + 4 * ora - eq;
    return new Date(Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate()) + minuti * 6e4);
  }
  aggiorna.push(() => {
    const ora = tramonto().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });
    $('tramonto').textContent = tt(`Oggi il sole tramonta alle ${ora}.`, `Today the sun sets at ${ora}.`);
  });

  /* ---------- GIRO DI CASA ---------- */
  const stanze = $('stanze'), carte = [...stanze.children], targhe = [...$('targhette').querySelectorAll('button')];
  let bloccoTarga = 0;
  const segna = (chiave) => targhe.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.stanza === chiave)));
  targhe.forEach((t, i) => t.addEventListener('click', () => {
    segna(t.dataset.stanza);
    bloccoTarga = Date.now() + 900;
    stanze.scrollTo({ left: carte[i].offsetLeft - carte[0].offsetLeft, behavior: calmo ? 'auto' : 'smooth' });
  }));
  stanze.addEventListener('scroll', () => {
    if (Date.now() < bloccoTarga) return;
    const x = stanze.scrollLeft, fine = x + stanze.clientWidth >= stanze.scrollWidth - 4;
    const vicina = fine && x > 0 ? carte.length - 1 : carte.reduce((m, c, i) => Math.abs(c.offsetLeft - carte[0].offsetLeft - x) < Math.abs(carte[m].offsetLeft - carte[0].offsetLeft - x) ? i : m, 0);
    if (targhe[vicina].getAttribute('aria-pressed') !== 'true') segna(targhe[vicina].dataset.stanza);
  }, { passive: true });
  segna('giardino');

  /* ---------- LIBRO DEGLI OSPITI ---------- */
  const pagine = [...document.querySelectorAll('.pagina')], dx = $('libroPagine');
  let pagina = 0;
  const conta = () => { $('libroConta').textContent = tt(`Pagina ${pagina + 1} di ${pagine.length}`, `Page ${pagina + 1} of ${pagine.length}`); };
  function volta(passo) {
    dx.classList.remove('fermo');
    pagine[pagina].classList.remove('attiva');
    pagina = (pagina + passo + pagine.length) % pagine.length;
    pagine[pagina].classList.add('attiva');
    conta();
  }
  dx.classList.add('fermo');
  pagine[0].classList.add('attiva');
  $('libroPrev').addEventListener('click', () => volta(-1));
  $('libroNext').addEventListener('click', () => volta(1));
  let inizio = null;
  dx.addEventListener('touchstart', (e) => { inizio = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  dx.addEventListener('touchend', (e) => {
    if (!inizio) return;
    const x = e.changedTouches[0].clientX - inizio[0], y = e.changedTouches[0].clientY - inizio[1];
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) volta(x < 0 ? 1 : -1);
    inizio = null;
  }, { passive: true });
  aggiorna.push(conta);

  /* ---------- CHE GIORNATA VUOI? ---------- */
  const mese = new Date().getMonth();
  const GIORNATE = [
    ...(mese === 10 || mese === 11 || mese === 0 ? [{ nome: ['Luci d’Artista', 'Christmas lights'], tappe: [
      [['Duomo di Salerno', 'Salerno Cathedral'], ['La cattedrale normanna e la cripta di San Matteo.', 'The Norman cathedral and the crypt of Saint Matthew.']],
      [['Centro storico', 'Old town'], ['Due passi in via dei Mercanti, aspettando il buio.', 'A stroll along via dei Mercanti, waiting for dark.']],
      [['Luci d’Artista', 'Luci d’Artista'], ['Le installazioni luminose tra il centro e il lungomare.', 'The light installations between the centre and the seafront.']]] }] : []),
    { nome: ['Mare', 'Sea'], tappe: [
      [['Vietri sul Mare', 'Vietri sul Mare'], ['Le ceramiche e la spiaggia, a circa 15 minuti.', 'Ceramics and the beach, about 15 minutes away.']],
      [['Amalfi e Ravello', 'Amalfi and Ravello'], ['I borghi della Costiera, a circa 30 minuti.', 'The villages of the Coast, about 30 minutes away.']],
      [['Cena in giardino', 'Dinner in the garden'], ['Sotto l’ombrellone, con l’auto già parcheggiata.', 'Under the parasol, with the car already parked.']]] },
    { nome: ['Storia', 'History'], tappe: [
      [['Castello di Arechi', 'Arechi Castle'], ['La fortezza sopra la città e il golfo dall’alto.', 'The fortress above the city, and the gulf from on high.']],
      [['Giardino della Minerva', 'Minerva’s Garden'], ['Il giardino botanico della Scuola medica salernitana.', 'The botanical garden of the Salerno medical school.']],
      [['Centro storico', 'Old town'], ['Il Duomo, via dei Mercanti e poi a cena.', 'The cathedral, via dei Mercanti, then dinner.']]] },
    { nome: ['Con i bambini', 'With children'], tappe: [
      [['Templi di Paestum', 'Temples of Paestum'], ['Giganti di pietra e tanto spazio per correre.', 'Stone giants and plenty of room to run.']],
      [['Lungomare', 'Seafront'], ['Una passeggiata senza fretta sul mare.', 'An unhurried walk by the sea.']],
      [['Giochi sul prato', 'Games on the lawn'], ['Il giardino è tutto vostro.', 'The garden is all yours.']]] },
    { nome: ['Niente fretta', 'No rush'], tappe: [
      [['Colazione in veranda', 'Breakfast on the veranda'], ['Con calma, guardando il giardino.', 'Slowly, looking out at the garden.']],
      [['Un libro in giardino', 'A book in the garden'], ['La Costiera aspetta fino a domani.', 'The Coast can wait until tomorrow.']],
      [['Tramonto sul lungomare', 'Sunset on the seafront'], ['A circa 10 minuti in auto.', 'About 10 minutes by car.']]] }
  ];
  const QUANDO = [['Mattina', 'Morning'], ['Pomeriggio', 'Afternoon'], ['Sera', 'Evening']];
  let scelta = 0;
  function giornata() {
    const g = GIORNATE[scelta];
    $('voglie').replaceChildren(...GIORNATE.map((v, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = tt(...v.nome); b.setAttribute('aria-pressed', String(i === scelta));
      b.addEventListener('click', () => { scelta = i; giornata(); $('voglie').children[i].focus({ preventScroll: true }); });
      return b;
    }));
    $('tappe').innerHTML = g.tappe.map((t, i) => `<li style="animation-delay:${i * 80}ms"><span class="quando">${tt(...QUANDO[i])}</span><div><h3>${tt(...t[0])}</h3><p>${tt(...t[1])}</p></div></li>`).join('');
    const testo = [tt('La nostra giornata a Salerno:', 'Our day in Salerno:'), ...g.tappe.map((t, i) => `${tt(...QUANDO[i])}: ${tt(...t[0])}`), location.origin + location.pathname].join('\n');
    $('giornataInvia').href = 'https://wa.me/?text=' + encodeURIComponent(testo);
  }
  aggiorna.push(giornata);

  /* ---------- CARTOLINA ---------- */
  const dialogo = $('cartolina'), tela = $('cartolinaTela'), foto = new Image(), logo = new Image();
  const apriCartolina = document.createElement('button');
  apriCartolina.type = 'button'; apriCartolina.className = 'crea-cartolina'; apriCartolina.hidden = true;
  $('preventivo').after(apriCartolina);
  const puoCondividere = () => { try { return navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } };
  const testiCartolina = () => {
    apriCartolina.textContent = tt('Crea la cartolina del viaggio', 'Make a postcard of your trip');
    $('cartolinaInvia').textContent = puoCondividere() ? tt('Manda la cartolina', 'Send the postcard') : tt('Scarica la cartolina', 'Download the postcard');
  };
  aggiorna.push(testiCartolina);
  document.addEventListener('preventivo', () => { apriCartolina.hidden = !window.datiPreventivo(); });

  function righe(c, testo, max) {
    const out = [];
    testo.split(' ').forEach((p) => {
      const prova = out.length ? out[out.length - 1] + ' ' + p : p;
      if (out.length && c.measureText(prova).width <= max) out[out.length - 1] = prova; else out.push(p);
    });
    return out;
  }
  let decori = null;
  function disegna() {
    const d = window.datiPreventivo();
    if (!d) return;
    const c = tela.getContext('2d'), L = 1080, A = 1350, conPrezzo = d.prezzo && $('cartolinaPrezzo').checked;
    $('cartolinaPrezzoRiga').hidden = !d.prezzo;
    const data = (y, anno) => fromYMD(y).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', ...(anno && { year: 'numeric' }) });
    const notti = Math.round((Date.parse(d.partenza) - Date.parse(d.arrivo)) / 864e5);
    const ospiti = Number(adultsSelect.value) + document.querySelectorAll('.child-age-select').length;
    c.fillStyle = '#f6f4ec'; c.fillRect(0, 0, L, A);
    const altezza = 690;
    c.fillStyle = '#5f7f62'; c.fillRect(40, 40, L - 80, altezza); // si vede solo se la foto non è arrivata
    if (foto.naturalWidth) {
    const scala = Math.max((L - 80) / foto.naturalWidth, altezza / foto.naturalHeight);
    c.save(); c.beginPath(); c.rect(40, 40, L - 80, altezza); c.clip();
    c.drawImage(foto, 40 + (L - 80 - foto.naturalWidth * scala) / 2, 40 + (altezza - foto.naturalHeight * scala) / 2, foto.naturalWidth * scala, foto.naturalHeight * scala);
    c.restore();
    }
    if (decori) { decori.foto(c); decori.fondo(c); }
    c.textAlign = 'left'; c.fillStyle = '#a35c3c'; c.font = "500 104px Caveat";
    c.fillText(tt('Ci vediamo a Salerno!', 'See you in Salerno!'), 70, 855);
    c.fillStyle = '#22331f'; c.font = "400 46px Fraunces";
    const stesso = d.arrivo.slice(0, 4) === d.partenza.slice(0, 4);
    righe(c, tt(`Dal ${data(d.arrivo, !stesso)} al ${data(d.partenza, true)}`, `From ${data(d.arrivo, !stesso)} to ${data(d.partenza, true)}`), 640).forEach((t, i) => c.fillText(t, 70, 945 + i * 58));
    c.fillStyle = '#5f6a5b'; c.font = "400 32px Poppins";
    c.fillText(`${notti} ${notti === 1 ? tt('notte', 'night') : tt('notti', 'nights')}, ${ospiti} ${ospiti === 1 ? tt('ospite', 'guest') : tt('ospiti', 'guests')}`, 70, 1068);
    if (conPrezzo) {
      c.fillStyle = '#3a5a40'; c.font = "400 66px Fraunces"; c.fillText(d.prezzo, 70, 1160);
      c.fillStyle = '#5f6a5b'; c.font = "400 26px Poppins"; c.fillText(tt('Totale con tassa di soggiorno', 'Total including city tax'), 70, 1204);
    }
    c.fillStyle = '#22331f'; c.font = "400 34px Fraunces"; c.fillText('A Casa di Marco', 70, 1290);
    // Francobollo con le montagne e il logo della casa
    const x = 730, y = 890, w = 270, h = 280;
    c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.fillStyle = '#f6f4ec';
    for (let i = 0; i <= 10; i++) [[x + i * w / 10, y], [x + i * w / 10, y + h]].forEach((p) => { c.beginPath(); c.arc(p[0], p[1], 7, 0, 7); c.fill(); });
    for (let i = 0; i <= 12; i++) [[x, y + i * h / 12], [x + w, y + i * h / 12]].forEach((p) => { c.beginPath(); c.arc(p[0], p[1], 7, 0, 7); c.fill(); });
    c.save(); c.beginPath(); c.rect(x + 20, y + 20, w - 40, h - 40); c.clip(); c.translate(x + 20, y + 20);
    const forma = (colore, ...p) => { c.fillStyle = colore; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.fill(); };
    forma('#cdd9c9', [0, 0], [230, 0], [230, 240], [0, 240]);
    c.fillStyle = '#caa75d'; c.beginPath(); c.arc(186, 36, 19, 0, 7); c.fill();
    forma('#5f7f62', [0, 82], [62, 24], [112, 66], [156, 42], [230, 86], [230, 240], [0, 240]);
    if (decori && decori.neve) forma('#fffdf6', [62, 24], [84, 43], [72, 40], [62, 49], [52, 41], [40, 45]);
    forma('#f6f4ec', [0, 88], [115, 78], [230, 90], [230, 240], [0, 240]);
    if (logo.naturalWidth) c.drawImage(logo, 10, 98, 210, 210 * logo.naturalHeight / logo.naturalWidth);
    c.restore();
    c.strokeStyle = '#22331f88'; c.lineWidth = 4;
    [62, 46].forEach((raggio) => { c.beginPath(); c.arc(x - 14, y + h + 8, raggio, 0, 7); c.stroke(); });
    c.fillStyle = '#22331fbb'; c.textAlign = 'center'; c.font = "500 24px Caveat"; c.fillText('Salerno', x - 14, y + h + 16);
    tela.setAttribute('aria-label', tt(`Cartolina: dal ${data(d.arrivo)} al ${data(d.partenza)}${conPrezzo ? ', ' + d.prezzo : ''}`, `Postcard: from ${data(d.arrivo)} to ${data(d.partenza)}${conPrezzo ? ', ' + d.prezzo : ''}`));
  }
  /* La cartolina si apre subito e si completa man mano: foto, caratteri o decorazioni in ritardo
     (o mancanti) non devono mai impedirne l'apertura. */
  const caricaFoto = () => new Promise((ok) => {
    if (foto.naturalWidth) { ok(); return; }
    foto.onload = foto.onerror = ok;
    foto.src = 'assets/giardino-20.webp';
  });
  const caricaLogo = () => new Promise((ok) => {
    if (logo.naturalWidth) { ok(); return; }
    logo.onload = logo.onerror = ok;
    logo.src = 'assets/logo.webp';
  });
  let apertura = 0;
  apriCartolina.addEventListener('click', async () => {
    const viaggio = window.datiPreventivo();
    if (!viaggio) return;
    const questa = ++apertura, invia = $('cartolinaInvia');
    const ridisegna = () => { if (questa === apertura) disegna(); };
    decori = null;
    disegna();
    if (!dialogo.open) dialogo.showModal();
    invia.disabled = true;
    const pezzi = [
      caricaFoto(),
      caricaLogo(),
      ...['500 40px Caveat', '400 40px Fraunces', '400 40px Poppins'].map((f) => document.fonts.load(f)),
      // la decorazione segue la data del viaggio
      Promise.resolve().then(() => window.decoriCartolina(fromYMD(viaggio.arrivo))).then((d) => { if (questa === apertura) decori = d; })
    ].map((p) => p.then(ridisegna).catch(() => {}));
    await Promise.race([Promise.all(pezzi), new Promise((ok) => setTimeout(ok, 5000))]);
    if (questa === apertura) invia.disabled = false;
  });
  $('cartolinaPrezzo').addEventListener('change', disegna);
  $('cartolinaChiudi').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
  $('cartolinaInvia').addEventListener('click', () => tela.toBlob(async (blob) => {
    const file = new File([blob], 'cartolina-salerno.png', { type: 'image/png' });
    if (puoCondividere()) {
      try { await navigator.share({ files: [file] }); return; } catch (e) {
        if (e.name === 'AbortError') return; // annullata da chi la stava mandando
      } // condivisione rifiutata dal dispositivo: si scarica
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png'));

  /* ---------- MENU: tendina "Altro" da computer ---------- */
  const altro = $('navAltro'), altroBtn = $('navAltroBtn');
  const apriAltro = (si) => { altro.classList.toggle('aperto', si); altroBtn.setAttribute('aria-expanded', String(si)); };
  altroBtn.addEventListener('click', () => apriAltro(!altro.classList.contains('aperto')));
  document.addEventListener('click', (e) => { if (!altro.contains(e.target) || e.target.closest('a')) apriAltro(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && altro.classList.contains('aperto')) { apriAltro(false); altroBtn.focus(); } });

  /* ---------- "Come muoversi": sempre aperto da computer, si apre con un tocco da telefono ---------- */
  const telefono = matchMedia('(max-width: 760px)'), muoversi = document.querySelectorAll('.getaround details');
  const sistemaMuoversi = () => muoversi.forEach((d) => { d.open = !telefono.matches; d.firstElementChild.tabIndex = telefono.matches ? 0 : -1; });
  telefono.addEventListener('change', sistemaMuoversi);
  sistemaMuoversi();

  aggiorna.push(() => document.querySelectorAll('.link-guida').forEach((a) => { a.href = tt('cosa-vedere-a-salerno.html', 'things-to-do-in-salerno.html'); }));

  /* Arrivo da un'altra pagina con un link a una sezione (es. ./#disponibilita): lo scorrimento animato
     si interrompe durante il caricamento, quindi andiamo subito al punto giusto. */
  const meta = location.hash.length > 1 && $(location.hash.slice(1));
  if (meta && (performance.getEntriesByType('navigation')[0] || {}).type === 'navigate') {
    let fermo = false;
    ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, () => { fermo = true; }, { once: true, passive: true }));
    const vai = () => { if (!fermo) meta.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    setTimeout(vai, 0);
    if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(vai, 60));
  }

  const tutto = () => aggiorna.forEach((f) => f());
  $('langSwitch').addEventListener('click', tutto);
  tutto();
})();
