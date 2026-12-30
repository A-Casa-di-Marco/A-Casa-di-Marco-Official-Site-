/* "Le 100 chiavi di casa": sorpresa di lancio per i primi visitatori.
   Una chiave pende dal cancello; chi la tocca riceve un biglietto numerato. Le impostazioni sono qui sotto. */
(() => {
  const ATTIVO = false;          // true il giorno del lancio, quando il contatore è collegato
  const TOTALE = 100;            // quante chiavi in tutto
  const OMAGGIO = true;          // false: il biglietto resta solo un ricordo
  const SCADENZA = '2027-03-31'; // ultimo giorno per prenotare con l'omaggio
  const ATTESA = 9000;           // se nessuno tocca la chiave, il cancello si apre da solo

  const locale = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const prova = locale && new URLSearchParams(location.search).get('chiave');
  const leggi = () => { try { return localStorage.getItem('chiave'); } catch (e) { return null; } };
  // Numero della chiave, o null se sono finite. In prova è finto; al lancio lo darà il contatore.
  const assegna = async () => prova !== null && prova !== false ? Number(prova) || 17 : null;

  window.chiaveDiCasa = {
    attesa: ATTESA,
    offerta: prova !== false && prova !== null || ATTIVO && !leggi(),
    presa: false,
    prepara(cancello, apri, fine) {
      cancello.removeAttribute('aria-hidden');
      cancello.classList.add('con-chiave');
      const anta = cancello.querySelector('.anta');
      anta.insertAdjacentHTML('beforeend', '<img class="serratura" src="assets/serratura.svg" alt=""><button type="button" class="chiave"><img src="assets/chiave-gancio.svg" alt=""><img class="sola" src="assets/chiave-sola.svg" alt=""></button><span class="chiave-ombra" aria-hidden="true"></span><span class="chiave3d" aria-hidden="true">' + [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((k) => `<img src="assets/chiave-sola.svg" alt="" style="--k:${k}">`).join('') + '<i style="--y:24%;--l:60%"></i><i style="--y:40%;--l:49%"></i></span><p class="chiave-invito"></p>');
      const chiave = anta.querySelector('.chiave'), invito = anta.querySelector('.chiave-invito');
      invito.textContent = tt('C’è una chiave per te. Toccala!', 'There’s a key for you. Tap it!');
      chiave.setAttribute('aria-label', tt('Prendi la chiave e apri il cancello', 'Take the key and open the gate'));
      // vale un tocco ovunque sul cancello, così nessuno perde la chiave per un dito fuori posto
      cancello.addEventListener('click', async () => {
        if (this.presa || document.documentElement.classList.contains('entrato')) return;
        this.presa = true;
        cancello.classList.add('gira');
        const [numero] = await Promise.all([assegna().catch(() => null), new Promise((ok) => setTimeout(ok, 2650))]);
        if (!numero) { this.presa = false; apri(); return; }
        if (!locale) { try { localStorage.setItem('chiave', numero); } catch (e) {} }
        festa(cancello);
        apri();
        biglietto(cancello, numero, fine);
      });
    }
  };

  function festa(cancello) {
    const f = document.createElement('div');
    f.className = 'festa'; f.setAttribute('aria-hidden', 'true');
    // due fili di lucine: stessa curva per il filo e per le lampadine
    const fili = [[4, 20, 13], [15, 34, 12]].map(([a, b, freccia]) => (x) => a + (b - a) * x + freccia * 4 * x * (1 - x));
    const tratto = (y) => Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${i * 2.5} ${y(i / 40).toFixed(2)}`).join('');
    const quante = innerWidth < 700 ? 7 : 13;
    f.innerHTML = `<div class="sera"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none">${fili.map((y) => `<path d="${tratto(y)}"/>`).join('')}</svg>`
      + fili.map((y, k) => Array.from({ length: quante }, (_, i) => { const x = (i + .5 + k * .3) / (quante + .3); return `<i class="luce" style="left:${(x * 100).toFixed(1)}%;top:${y(x).toFixed(2)}%;animation-delay:${(1.5 + (i + k * 3) * .11).toFixed(2)}s"></i>`; }).join('')).join('')
      + Array.from({ length: 26 }, (_, i) => `<i class="petalo" style="left:${(i * 37 + 11) % 100}%;animation-duration:${6 + i * 7 % 5}s;animation-delay:${(2 + i * 13 % 40 / 10).toFixed(1)}s;--deriva:${(i * 29 % 24) - 12}vw;--misura:${9 + i * 5 % 8}px"></i>`).join('');
    cancello.querySelector('.scena').before(f);
  }

  const carica = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

  async function biglietto(cancello, numero, fine) {
    const b = document.createElement('div');
    b.className = 'biglietto'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', tt('La tua chiave', 'Your key'));
    b.innerHTML = '<canvas width="1080" height="1350" role="img"></canvas><div class="biglietto-azioni"><button type="button" class="salva"></button><button type="button" class="entra"></button></div>';
    const tela = b.querySelector('canvas'), salva = b.querySelector('.salva'), entra = b.querySelector('.entra');
    const condivide = (() => { try { return navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } })();
    salva.textContent = condivide ? tt('Salva o condividi', 'Save or share') : tt('Salva la chiave', 'Save the key');
    entra.textContent = tt('Entra in casa', 'Come on in');
    const pezzi = Promise.all([carica('assets/chiave-biglietto.svg'), carica('assets/logo.webp'), ...['500 60px Caveat', '400 60px Fraunces', '400 40px Poppins'].map((c) => document.fonts.load(c).catch(() => {}))]);
    const [[chiave, logo]] = await Promise.all([Promise.race([pezzi, new Promise((ok) => setTimeout(ok, 5000, []))]), new Promise((ok) => setTimeout(ok, 3400))]);
    disegna(tela, numero, chiave, logo);
    const resto = [...document.body.children].filter((e) => e !== cancello && !e.inert);
    resto.forEach((e) => { e.inert = true; });
    cancello.append(b);
    entra.focus({ preventScroll: true });
    const chiudi = () => {
      removeEventListener('keydown', esc);
      resto.forEach((e) => { e.inert = false; });
      cancello.classList.add('saluta');
      setTimeout(fine, 650);
    };
    const esc = (e) => { if (e.key === 'Escape') chiudi(); };
    addEventListener('keydown', esc);
    entra.addEventListener('click', chiudi, { once: true });
    salva.addEventListener('click', () => tela.toBlob(async (blob) => {
      const file = new File([blob], `chiave-${numero}-a-casa-di-marco.png`, { type: 'image/png' });
      if (condivide) {
        try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }, 'image/png'));
  }

  function disegna(tela, numero, chiave, logo) {
    const c = tela.getContext('2d'), L = 1080, A = 1350;
    // forma da cartellino, con il foro per lo spago
    c.beginPath(); c.moveTo(150, 10); c.lineTo(L - 150, 10); c.lineTo(L - 10, 150); c.lineTo(L - 10, A - 10); c.lineTo(10, A - 10); c.lineTo(10, 150); c.closePath();
    c.fillStyle = '#f6f4ec'; c.fill();
    c.strokeStyle = '#caa75d'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(164, 44); c.lineTo(L - 164, 44); c.lineTo(L - 44, 164); c.lineTo(L - 44, A - 44); c.lineTo(44, A - 44); c.lineTo(44, 164); c.closePath(); c.stroke();
    c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(L / 2, 104, 26, 0, 7); c.fill(); c.restore();
    c.lineWidth = 12; c.beginPath(); c.arc(L / 2, 104, 33, 0, 7); c.stroke();
    c.textAlign = 'center';
    const scrivi = (testo, y, font, colore) => { c.font = font; c.fillStyle = colore; c.fillText(testo, L / 2, y); };
    const righe = (testo, y, font, colore, passo, max = 860) => {
      c.font = font;
      const out = [];
      testo.split(' ').forEach((p) => { const t = out.length ? out[out.length - 1] + ' ' + p : p; if (out.length && c.measureText(t).width <= max) out[out.length - 1] = t; else out.push(p); });
      out.forEach((t, i) => scrivi(t, y + i * passo, font, colore));
      return y + out.length * passo;
    };
    scrivi(tt(`Le ${TOTALE} chiavi di casa`, `The ${TOTALE} house keys`), 238, '500 78px Caveat', '#a35c3c');
    scrivi(tt('La tua chiave è la', 'Yours is key'), 330, '400 44px Fraunces', '#22331f');
    scrivi(`n. ${numero}`, 540, '400 220px Fraunces', '#3a5a40');
    if (chiave) { c.save(); c.translate(L / 2 + 20, 665); c.rotate(-Math.PI / 2); c.drawImage(chiave, -122, -280, 245, 560); c.restore(); }
    let y = righe(tt(`Sei tra le prime ${TOTALE} persone a entrare.`, `You’re one of the first ${TOTALE} people inside.`), 850, '400 44px Fraunces', '#22331f', 56);
    if (OMAGGIO) {
      const giorno = new Date(SCADENZA + 'T12:00').toLocaleDateString(LANG === 'en' ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
      y = righe(tt(`Prenota entro il ${giorno} e mandaci questo codice: all’arrivo trovi un piccolo omaggio.`, `Book by ${giorno} and send us this code: a small gift will be waiting when you arrive.`), y + 14, '400 33px Poppins', '#5f6a5b', 48);
      c.fillStyle = '#22331f'; c.fillRect(L / 2 - 200, y - 16, 400, 84);
      scrivi(`${tt('CHIAVE', 'KEY')}-${numero}`, y + 42, '400 44px Fraunces', '#e6cf9b');
      y += 84;
    }
    if (logo) { const h = Math.min(200, A - 66 - y), w = h * logo.naturalWidth / logo.naturalHeight; c.drawImage(logo, (L - w) / 2, A - 62 - h, w, h); }
    tela.setAttribute('aria-label', tt(`Chiave numero ${numero} di ${TOTALE}.`, `Key number ${numero} of ${TOTALE}.`) + (OMAGGIO ? ' ' + tt(`Codice CHIAVE-${numero}: un piccolo omaggio all’arrivo se prenoti entro il ${SCADENZA.split('-').reverse().join('/')}.`, `Code KEY-${numero}: a small gift on arrival if you book by ${SCADENZA.split('-').reverse().join('/')}.`) : ''));
  }
})();
