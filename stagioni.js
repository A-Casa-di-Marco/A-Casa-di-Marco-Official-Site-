/* Decorazioni stagionali: scelgono il tema dalla data e lo disegnano nel sito e sulla cartolina.
   Anteprima di un tema: ?tema=natale (oppure inverno, sanvalentino, pasqua, primavera, estate, autunno, halloween, nessuno). */

/* Domenica di Pasqua (calendario gregoriano, metodo di Meeus). */
function pasqua(anno) {
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(anno, Math.floor(n / 31) - 1, n % 31 + 1);
}

function temaDelGiorno(data) {
  const giorno = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const distanza = Math.round((giorno - pasqua(giorno.getFullYear())) / 864e5);
  if (distanza >= -14 && distanza <= 1) return 'pasqua';
  const g = (giorno.getMonth() + 1) * 100 + giorno.getDate(); // 24 dicembre = 1224
  if (g >= 1201 || g <= 106) return 'natale';
  if (g >= 210 && g <= 214) return 'sanvalentino';
  if (g < 320) return 'inverno';
  if (g < 601) return 'primavera';
  if (g < 922) return 'estate';
  if (g >= 1024 && g <= 1101) return 'halloween';
  return 'autunno';
}

if (typeof module !== 'undefined') module.exports = { pasqua, temaDelGiorno };

if (typeof document !== 'undefined') (() => {
  const albero = (chioma, frutti) => `<path d="M18 26h4v13h-4z" fill="#4a3528"/><g fill="${chioma}"><circle cx="20" cy="13" r="11"/><circle cx="11" cy="20" r="9"/><circle cx="29" cy="20" r="9"/></g><g fill="${frutti}"><circle cx="15" cy="12" r="2.2"/><circle cx="25" cy="10" r="2.2"/><circle cx="10" cy="21" r="2.2"/><circle cx="21" cy="20" r="2.2"/><circle cx="31" cy="21" r="2.2"/></g>`;
  /* Motivi in un riquadro 40x40, solo con i colori del sito. */
  const MOTIVI = {
    fiocco: '<g stroke="#fffdf6" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M20 4v32M6 12l28 16M34 12 6 28M15 7l5 5 5-5M15 33l5-5 5 5M6 19l7-2-2-7M34 21l-7 2 2 7M34 19l-7-2 2-7M6 21l7 2-2 7"/></g>',
    lucina: '<path d="M16 3h8v9h-8z" fill="#5f7f62"/><path d="M20 11c8 6 9 13 6 18-3 6-9 6-12 0-3-5-2-12 6-18z" fill="#e6cf9b"/><path d="M17 20c-2 4-1 7 1 9" stroke="#fffdf6" stroke-width="2" fill="none" stroke-linecap="round"/>',
    abete: '<path d="M18 33h4v6h-4z" fill="#4a3528"/><path d="M20 6 30 18h-5l8 9h-5l7 8H5l7-8H7l8-9h-5z" fill="#3a5a40"/><path d="m20 1 1.6 3.6 3.9.4-2.9 2.6.8 3.900L20 9.500l-3.4 2 .8-3.900L14.5 5l3.9-.4z" fill="#caa75d"/><g fill="#e6cf9b"><circle cx="17" cy="19" r="1.5"/><circle cx="24" cy="25" r="1.5"/><circle cx="14" cy="31" r="1.5"/><circle cx="25" cy="32" r="1.5"/></g>',
    cuore: '<path d="M20 34C8 25 4 19 5 13c1-7 11-9 15-1 4-8 14-6 15 1 1 6-3 12-15 21z" fill="#a35c3c"/>',
    uovo: '<path d="M20 4c8 0 13 12 13 20s-5 13-13 13S7 32 7 24 12 4 20 4z" fill="#caa75d"/><path d="m8 21 4-4 4 4 4-4 4 4 4-4 4 4v6l-4-4-4 4-4-4-4 4-4-4-4 4z" fill="#a35c3c"/><circle cx="15" cy="31" r="1.7" fill="#fffdf6"/><circle cx="25" cy="31" r="1.7" fill="#fffdf6"/><circle cx="20" cy="11" r="1.7" fill="#fffdf6"/>',
    coniglio: '<path d="M14 20C8 13 8 3 12 2s6 9 6 17M26 20c6-7 6-17 2-18s-6 9-6 17" fill="#f6f4ec"/><path d="M13.5 17C11 12 11 6 12.5 5.500S15.5 11 15.5 17M26.5 17C29 12 29 6 27.5 5.500S24.5 11 24.5 17" fill="#d9b59f"/><path d="M20 16c8 0 12 6 12 12 0 7-5 11-12 11S8 35 8 28c0-6 4-12 12-12z" fill="#f6f4ec"/><circle cx="15" cy="26" r="1.6" fill="#22331f"/><circle cx="25" cy="26" r="1.6" fill="#22331f"/><path d="M18 30h4l-2 2.500z" fill="#a35c3c"/>',
    fiore: '<g fill="#fffdf6"><circle cx="20" cy="10" r="7"/><circle cx="30" cy="17" r="7"/><circle cx="26" cy="29" r="7"/><circle cx="14" cy="29" r="7"/><circle cx="10" cy="17" r="7"/></g><circle cx="20" cy="21" r="5.5" fill="#caa75d"/>',
    petalo: '<path d="M20 5c12 8 12 22 0 30C8 27 8 13 20 5z" fill="#ecd9cb"/>',
    limone: '<path d="M21 9c5-7 11-7 15-5-2 6-8 8-14 7z" fill="#8fae8b"/><path d="M20 10c9 0 13 7 13 14 0 5-3 9-7 10-2 0-3 4-6 4s-4-4-6-4c-4-1-7-5-7-10 0-7 4-14 13-14z" fill="#dcbc6c"/><path d="M13 19c-2 3-2 6-1 8" stroke="#fffdf6" stroke-width="2" fill="none" stroke-linecap="round"/>',
    lucciola: '<circle cx="20" cy="20" r="16" fill="#e6cf9b" opacity=".3"/><circle cx="20" cy="20" r="7" fill="#e6cf9b"/>',
    foglia: '<path d="M20 3c13 8 15 21 1 30C6 25 7 11 20 3z" fill="#b5713f"/><path d="M20 8v30M20 18l6-4M20 18l-6-4M20 26l6-4M20 26l-6-4" stroke="#6b3d28" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    zucca: '<path d="M18 10c0-4 2-7 6-8l1 3c-2 1-3 3-3 6z" fill="#3a5a40"/><ellipse cx="11" cy="24" rx="9" ry="12" fill="#8f4e31"/><ellipse cx="29" cy="24" rx="9" ry="12" fill="#8f4e31"/><ellipse cx="20" cy="24" rx="9" ry="14" fill="#b5713f"/>',
    fungo: '<path d="M16 22h8l2 15H14z" fill="#f6f4ec"/><path d="M4 23C5 11 12 5 20 5s15 6 16 18z" fill="#a35c3c"/><g fill="#f6f4ec"><circle cx="13" cy="15" r="2.5"/><circle cx="22" cy="11" r="2.5"/><circle cx="28" cy="18" r="2.5"/></g>',
    pallina: '<path d="M17 6h6v6h-6z" fill="#e6cf9b"/><circle cx="20" cy="24" r="14" fill="#a35c3c"/><path d="M6.5 21c9 4 18 4 27 0v6c-9 4-18 4-27 0z" fill="#e6cf9b"/><path d="M12 17c1-2 3-4 5-4" stroke="#fffdf6" stroke-width="2" fill="none" stroke-linecap="round"/>',
    pallinaoro: '<path d="M17 6h6v6h-6z" fill="#f6f4ec"/><circle cx="20" cy="24" r="14" fill="#caa75d"/><path d="M12 17c1-2 3-4 5-4" stroke="#fffdf6" stroke-width="2" fill="none" stroke-linecap="round"/>',
    bacca: '<path d="M20 2C19 10 13 14 12 20M20 2c1 9 8 12 9 23" stroke="#6b4a36" stroke-width="2" fill="none" stroke-linecap="round"/><g fill="#a35c3c"><circle cx="12" cy="24" r="7"/><circle cx="29" cy="29" r="7"/></g><path d="M9 22c0-1 1-2 2-2M26 27c0-1 1-2 2-2" stroke="#fffdf6" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
    pino: '<path d="M18 33h4v6h-4z" fill="#4a3528"/><path d="M20 3 30 16h-5l8 10h-5l7 9H5l7-9H7l8-10h-5z" fill="#3a5a40"/><path d="m20 3 7 9-4-1-3 3-3-3-4 1zM15 16l-5 6 4-1 3 3 3-3 3 3 3-3 4 1-5-6-5 1zM12 26l-5 6 5-1 4 3 4-3 4 3 4-3 5 1-5-6-8 1z" fill="#fffdf6"/>',
    pupazzo: '<circle cx="20" cy="28" r="11" fill="#fffdf6"/><circle cx="20" cy="13" r="7.5" fill="#fffdf6"/><path d="M12 7h16v2H12zM15 1h10v6H15z" fill="#4a3528"/><path d="M13 18c5 3 9 3 14 0v3c-5 3-9 3-14 0zM24 20l3 8h-4l-2-7z" fill="#a35c3c"/><path d="m20 13 6 1.5-6 1z" fill="#caa75d"/><g fill="#22331f"><circle cx="17" cy="11.5" r="1"/><circle cx="23" cy="11.5" r="1"/><circle cx="18" cy="28" r="1.2"/><circle cx="18" cy="33" r="1.2"/></g>',
    pacco: '<path d="M6 18h28v20H6z" fill="#a35c3c"/><path d="M4 12h32v7H4z" fill="#b5713f"/><path d="M17 12h6v26h-6zM20 12C12 12 8 3 13 3c4 0 6 5 7 9 1-4 3-9 7-9 5 0 1 9-7 9z" fill="#e6cf9b"/>',
    palloncino: '<path d="M20 25c-3 5 3 8 0 14" stroke="#f6f4ec" stroke-width="1.5" fill="none"/><path d="M20 26C9 18 6 13 7 8c1-6 10-7 13 0 3-7 12-6 13 0 1 5-2 10-13 18z" fill="#a35c3c"/>',
    farfalla: '<g fill="#e6cf9b"><path d="M19 19C12 5 2 7 4 15c1 5 8 7 15 5zM21 19C28 5 38 7 36 15c-1 5-8 7-15 5z"/></g><g fill="#caa75d"><path d="M19 21C9 20 6 29 11 32c4 2 8-4 8-11zM21 21c10-1 13 8 8 11-4 2-8-4-8-11z"/></g><path d="M20 14v17M20 14l-4-5M20 14l4-5" stroke="#4a3528" stroke-width="2" stroke-linecap="round" fill="none"/>',
    ombrellone: '<path d="M19 6h2v33h-2z" fill="#4a3528"/><path d="M2 21C4 9 12 4 20 4s16 5 18 17z" fill="#f6f4ec"/><path d="M8 21C9 11 14 5 20 4c-3 5-4 11-4 17zM24 21c0-6-1-12-4-17 6 1 11 7 12 17z" fill="#a35c3c"/>',
    riccio: '<path d="M4 32C3 17 13 9 22 11c8 2 11 9 11 15l5 5c0 2-2 3-5 3H6z" fill="#6b4a36"/><path d="M27 20c4 2 6 5 6 7l5 4c0 2-2 3-5 3h-9c-3-6 0-11 3-14z" fill="#e3cdb0"/><path d="m9 21 4 3M14 16l3 4M9 28l4 1M20 15l1 4M17 25l3 2" stroke="#caa75d" stroke-width="1.7" stroke-linecap="round"/><circle cx="30" cy="26" r="1.5" fill="#22331f"/><circle cx="38" cy="31" r="1.7" fill="#22331f"/>',
    ghianda: '<path d="M10 17h20c0 10-5 17-10 20-5-3-10-10-10-20z" fill="#caa75d"/><path d="M7 17c0-7 6-10 13-10s13 3 13 10z" fill="#6b4a36"/><path d="M20 8V3" stroke="#6b4a36" stroke-width="3" stroke-linecap="round"/>',
    fantasma: '<path d="M7 38V19C7 9 13 3 20 3s13 6 13 16v19l-4-4-4 4-5-4-5 4-4-4z" fill="#f6f4ec"/><g fill="#22331f"><circle cx="15" cy="18" r="2.2"/><circle cx="25" cy="18" r="2.2"/><ellipse cx="20" cy="25" rx="2" ry="3"/></g>',
    ciliegio: albero('#ecd9cb', '#fffdf6'),
    limoneto: albero('#8fae8b', '#e6cf9b'),
    acero: albero('#b5713f', '#dcbc6c')
  };
  /* cade: scende piano nell'apertura; filo: appeso alla corda; ramo: ramo d'angolo [tipo di foglia, ornamenti];
     scena: tra le colline (i primi tre anche in fondo alla cartolina). */
  const TEMI = {
    natale: { cade: 'fiocco', filo: ['lucina', 'pallina', 'lucina', 'pallinaoro'], ramo: ['abete', ['pallina', 'pallinaoro']], scena: ['abete', 'pupazzo', 'pacco', 'pino', 'pino', 'pino'], neve: true },
    inverno: { cade: 'fiocco', filo: ['fiocco'], ramo: ['abete', ['bacca', 'fiocco']], scena: ['pino', 'pupazzo', 'pino', 'pino', 'pino', 'pino'], neve: true },
    sanvalentino: { cade: 'cuore', filo: ['cuore'], ramo: ['ulivo', ['cuore', 'fiore']], scena: ['palloncino', 'cuore', 'palloncino', 'pino', 'pino', 'pino'], neve: true },
    pasqua: { cade: 'petalo', filo: ['uovo', 'fiore'], ramo: ['ulivo', ['uovo', 'fiore']], scena: ['coniglio', 'uovo', 'coniglio', 'ciliegio', 'ciliegio', 'uovo'] },
    primavera: { cade: 'petalo', filo: ['fiore', 'farfalla'], ramo: ['ulivo', ['fiore', 'fiore']], scena: ['fiore', 'farfalla', 'fiore', 'ciliegio', 'ciliegio', 'ciliegio'] },
    estate: { cade: 'lucciola', filo: ['limone'], ramo: ['limone', ['limone', 'fiore']], scena: ['limoneto', 'limoneto', 'ombrellone', 'limoneto', 'limoneto', 'limoneto'] },
    autunno: { cade: 'foglia', filo: ['foglia', 'ghianda'], ramo: ['autunno', ['ghianda', 'bacca']], scena: ['fungo', 'riccio', 'fungo', 'acero', 'acero', 'acero'] },
    halloween: { cade: 'foglia', filo: ['zucca', 'fantasma'], ramo: ['autunno', ['zucca', 'fantasma']], scena: ['zucca', 'fantasma', 'zucca', 'acero', 'acero', 'acero'] }
  };
  const FOGLIE = { ulivo: ['#8fae8b', '#a9c0a2', '#5f7f62'], limone: ['#8fae8b', '#5f7f62', '#7a9a76'], autunno: ['#b5713f', '#caa75d', '#a35c3c'] };

  /* Ramo d'angolo: tre rametti che partono dall'angolo in alto a destra di un riquadro 240x240. */
  function disegnaRamo([foglia, ornamenti]) {
    const rametti = [[240, 6, 130, 0, 14, 62], [236, 0, 176, 58, 88, 132], [234, 0, 232, 110, 176, 200]];
    const punto = ([a, b, c, d, e, f], t) => {
      const u = 1 - t;
      return { x: u * u * a + 2 * u * t * c + t * t * e, y: u * u * b + 2 * u * t * d + t * t * f,
        g: Math.atan2(u * (d - b) + t * (f - d), u * (c - a) + t * (e - c)) * 180 / Math.PI };
    };
    let verde = '', appesi = '';
    rametti.forEach((r, k) => {
      verde += `<path d="M${r[0]} ${r[1]}Q${r[2]} ${r[3]} ${r[4]} ${r[5]}" fill="none" stroke="#6b4a36" stroke-width="3.5" stroke-linecap="round"/>`;
      const passi = foglia === 'abete' ? 34 : 11;
      for (let i = 1; i <= passi; i++) {
        const p = punto(r, i / passi), fine = 1 - .45 * i / passi;
        [-1, 1].forEach((lato) => {
          const posa = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.g + lato * (foglia === 'abete' ? 42 : 48)).toFixed(0)}) scale(${fine.toFixed(2)})`;
          verde += foglia === 'abete'
            ? `<path transform="${posa}" d="M0 0 24 ${lato * 3}" stroke="${['#5f7f62', '#7a9a76', '#3a5a40'][(i + k) % 3]}" stroke-width="3" stroke-linecap="round"/>`
            : `<path transform="${posa}" d="M0 0C8-10 24-9 33 0 24 9 8 10 0 0z" fill="${FOGLIE[foglia][(i + k + (lato > 0)) % 3]}"/>`;
        });
      }
      [[.42, 32], [.92, 40]].forEach(([t, lato], i) => {
        const p = punto(r, t);
        appesi += `<g transform="translate(${(p.x - lato / 2).toFixed(1)} ${(p.y - 2).toFixed(1)}) scale(${lato / 40})">${MOTIVI[ornamenti[(i + k) % 2]]}</g>`;
      });
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240">${verde}${appesi}</svg>`;
  }

  const svg = (nome) => `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 40 40">${MOTIVI[nome]}</svg>`;
  const forzato = new URLSearchParams(location.search).get('tema');
  const scegli = (data) => TEMI[forzato || temaDelGiorno(data)];

  function decori(classe, dentro, elementi) {
    const el = document.createElement('div');
    el.className = classe;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = elementi.join('');
    dentro.append(el);
  }

  const tema = scegli(new Date());
  if (tema) {
    const paesaggio = document.querySelector('.paesaggio'), hero = document.querySelector('.hero');
    const ramo = disegnaRamo(tema.ramo);
    decori('st-ramo', hero, [ramo]);
    decori('st-ramo', document.getElementById('libro'), [ramo]);
    // Fregio sotto alcuni titoli
    ['giornata', 'disponibilita', 'contatti'].forEach((id) => {
      const titolo = document.querySelector(`#${id} h2`), nomi = [tema.filo[0], tema.ramo[1][0], tema.filo[tema.filo.length - 1]];
      decori('st-fregio', titolo.parentElement, nomi.map(svg));
      titolo.after(titolo.parentElement.lastElementChild);
    });
    // Neve sulle cime: stesse coordinate del disegno delle montagne.
    if (tema.neve) paesaggio.querySelector('.m1').insertAdjacentHTML('afterend', '<path fill="#fffdf6" d="M300 18 337 45 322 40 309 52 296 41 281 51 260 45zM90 62 120 78 106 75 96 83 84 75 65 78zM500 66 523 82 505 79 492 86 478 79 455 82z"/>');
    decori('st-scena', paesaggio, tema.scena.map(svg));
    decori('st-filo', document.getElementById('targhette'), Array.from({ length: 13 }, (_, i) => `<span style="--i:${i}">${svg(tema.filo[i % tema.filo.length])}</span>`));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      decori(tema.cade === 'lucciola' ? 'st-cade st-lucciole' : 'st-cade', hero, Array.from({ length: 18 }, (_, i) =>
        `<span style="left:${(i * 37 + 6) % 97}%;top:${tema.cade === 'lucciola' ? 25 + (i * 23) % 65 : 0}%;--d:${(9 + (i * 5) % 7)}s;--r:${-((i * 11) % 13)}s;--m:${11 + (i * 7) % 11}px;--s:${i % 2 ? 34 : -28}px">${svg(tema.cade)}</span>`));
    }
  }

  /* ---------- CARTOLINA ---------- */
  const immagini = {};
  const carica = (nome, disegno = svg(nome)) => immagini[nome] || (immagini[nome] = new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i); i.onerror = () => ok(null);
    i.src = 'data:image/svg+xml,' + encodeURIComponent(disegno);
  }));

  /* Prepara i disegni per la data del viaggio; restituisce le funzioni usate da cottage.js. */
  window.decoriCartolina = async (data) => {
    const t = scegli(data);
    if (!t) return null;
    const pronti = {};
    await Promise.all([t.cade, ...t.filo, ...t.scena.slice(0, 3)].map(async (n) => { pronti[n] = await carica(n); }));
    const ramo = await carica('ramo ' + t.ramo, disegnaRamo(t.ramo));
    const metti = (c, nome, x, y, lato, giro = 0, alfa = 1) => {
      if (!pronti[nome]) return;
      c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(giro); c.drawImage(pronti[nome], -lato / 2, -lato / 2, lato, lato); c.restore();
    };
    return {
      neve: !!t.neve,
      foto(c) { // sopra la foto, che occupa 40..1040 x 40..730
        for (let i = 0; i < 16; i++) metti(c, t.cade, 80 + (i * 379) % 930, 190 + (i * 211) % 500, 20 + (i * 13) % 20, i, .8);
        const curva = (x) => 62 + 46 * Math.sin(Math.PI * (((x - 40) % 250) / 250));
        c.strokeStyle = '#caa75d'; c.lineWidth = 4; c.beginPath(); c.moveTo(40, 62);
        for (let x = 40; x <= 1040; x += 5) c.lineTo(x, x === 1040 ? 62 : curva(x));
        c.stroke();
        for (let i = 0; i < 12; i++) { const x = 40 + 250 * Math.floor(i / 3) + [62, 125, 188][i % 3]; metti(c, t.filo[i % t.filo.length], x, curva(x) + 24, 54); }
        if (!ramo) return;
        c.save(); c.shadowColor = 'rgba(34,51,31,.55)'; c.shadowBlur = 12;
        c.drawImage(ramo, 760, 26, 300, 300); // angolo destro
        c.translate(1080, 0); c.scale(-1, 1); c.drawImage(ramo, 760, 26, 300, 300); // angolo sinistro, a specchio
        c.restore();
      },
      fondo(c) { // in basso a destra, sotto il francobollo
        c.save(); c.shadowColor = 'rgba(34,51,31,.6)'; c.shadowBlur = 9; // stacca i disegni chiari dalla carta
        t.scena.slice(0, 3).forEach((nome, i) => metti(c, nome, 985 - i * 92, i ? 1262 : 1250, i ? 76 : 100));
        c.restore();
      }
    };
  };
})();
