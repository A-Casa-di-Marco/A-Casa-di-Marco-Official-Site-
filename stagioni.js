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
    fungo: '<path d="M16 22h8l2 15H14z" fill="#f6f4ec"/><path d="M4 23C5 11 12 5 20 5s15 6 16 18z" fill="#a35c3c"/><g fill="#f6f4ec"><circle cx="13" cy="15" r="2.5"/><circle cx="22" cy="11" r="2.5"/><circle cx="28" cy="18" r="2.5"/></g>'
  };
  /* cade: scende piano nell'apertura; filo: appeso alla corda; scena: tra le colline e in fondo alla cartolina. */
  const TEMI = {
    natale: { cade: 'fiocco', filo: ['lucina'], scena: ['abete', 'abete', 'abete'], neve: true },
    inverno: { cade: '', filo: [], scena: [], neve: true },
    sanvalentino: { cade: 'cuore', filo: ['cuore'], scena: ['cuore'], neve: true },
    pasqua: { cade: 'petalo', filo: ['uovo', 'fiore'], scena: ['coniglio', 'uovo', 'uovo'] },
    primavera: { cade: 'petalo', filo: ['fiore'], scena: ['fiore', 'fiore'] },
    estate: { cade: 'lucciola', filo: ['limone'], scena: ['limone', 'limone'] },
    autunno: { cade: 'foglia', filo: ['foglia'], scena: ['fungo', 'foglia'] },
    halloween: { cade: 'foglia', filo: ['zucca', 'foglia'], scena: ['zucca', 'zucca'] }
  };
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
    // Neve sulle cime: stesse coordinate del disegno delle montagne.
    if (tema.neve) paesaggio.querySelector('.m1').insertAdjacentHTML('afterend', '<path fill="#fffdf6" d="M300 18 337 45 322 40 309 52 296 41 281 51 260 45zM90 62 120 78 106 75 96 83 84 75 65 78zM500 66 523 82 505 79 492 86 478 79 455 82z"/>');
    if (tema.scena.length) decori('st-scena', paesaggio, tema.scena.map(svg));
    if (tema.filo.length) decori('st-filo', document.getElementById('targhette'), Array.from({ length: 13 }, (_, i) => `<span style="--i:${i}">${svg(tema.filo[i % tema.filo.length])}</span>`));
    if (tema.cade && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      decori(tema.cade === 'lucciola' ? 'st-cade st-lucciole' : 'st-cade', hero, Array.from({ length: 14 }, (_, i) =>
        `<span style="left:${(i * 37 + 6) % 97}%;top:${tema.cade === 'lucciola' ? 25 + (i * 23) % 65 : 0}%;--d:${(9 + (i * 5) % 7)}s;--r:${-((i * 11) % 13)}s;--m:${11 + (i * 7) % 11}px;--s:${i % 2 ? 34 : -28}px">${svg(tema.cade)}</span>`));
    }
  }

  /* ---------- CARTOLINA ---------- */
  const immagini = {};
  const carica = (nome) => immagini[nome] || (immagini[nome] = new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i); i.onerror = () => ok(null);
    i.src = 'data:image/svg+xml,' + encodeURIComponent(svg(nome));
  }));

  /* Prepara i disegni per la data del viaggio; restituisce le funzioni usate da cottage.js. */
  window.decoriCartolina = async (data) => {
    const t = scegli(data);
    if (!t) return null;
    const pronti = {};
    await Promise.all([t.cade, ...t.filo, ...t.scena].filter(Boolean).map(async (n) => { pronti[n] = await carica(n); }));
    const metti = (c, nome, x, y, lato, giro = 0, alfa = 1) => {
      if (!pronti[nome]) return;
      c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(giro); c.drawImage(pronti[nome], -lato / 2, -lato / 2, lato, lato); c.restore();
    };
    return {
      neve: !!t.neve,
      foto(c) { // sopra la foto, che occupa 40..1040 x 40..730
        if (t.cade) for (let i = 0; i < 16; i++) metti(c, t.cade, 80 + (i * 379) % 930, 190 + (i * 211) % 500, 20 + (i * 13) % 20, i, .8);
        if (!t.filo.length) return;
        const curva = (x) => 62 + 46 * Math.sin(Math.PI * (((x - 40) % 250) / 250));
        c.strokeStyle = '#caa75d'; c.lineWidth = 4; c.beginPath(); c.moveTo(40, 62);
        for (let x = 40; x <= 1040; x += 5) c.lineTo(x, x === 1040 ? 62 : curva(x));
        c.stroke();
        for (let i = 0; i < 12; i++) { const x = 40 + 250 * Math.floor(i / 3) + [62, 125, 188][i % 3]; metti(c, t.filo[i % t.filo.length], x, curva(x) + 24, 54); }
      },
      fondo(c) { // in basso a destra, sotto il francobollo
        c.save(); c.shadowColor = 'rgba(34,51,31,.6)'; c.shadowBlur = 9; // stacca i disegni chiari dalla carta
        t.scena.forEach((nome, i) => metti(c, nome, 985 - i * 92, i ? 1262 : 1250, i ? 76 : 100));
        c.restore();
      }
    };
  };
})();
