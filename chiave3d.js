/* La chiave della sorpresa, in 3D: cancello, serratura, chiave, anello e portachiavi disegnati insieme (WebGL, nessuna libreria).
   Misure in larghezze d'anta, origine nel buco della serratura, y verso l'alto, z verso chi guarda. */
window.chiave3d = (cancello) => {
  const tela = document.createElement('canvas');
  const gl = tela.getContext('webgl2', { alpha: true, antialias: true, stencil: true });
  if (!gl) return null;
  tela.className = 'tela3d'; tela.setAttribute('aria-hidden', 'true');
  const scena = cancello.querySelector('.scena'), anta = cancello.querySelector('.anta');
  const fotoAnta = anta.querySelector('img:not(.insegna):not(.serratura)'), fotoInsegna = anta.querySelector('.insegna'), fotoSerratura = anta.querySelector('.serratura');

  /* ---------- programma ---------- */
  const programma = gl.createProgram();
  [[gl.VERTEX_SHADER, `#version 300 es
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t;
    uniform mat4 vista, modello; uniform vec2 ombra; uniform bool inOmbra;
    out vec3 vP, vN; out vec2 vT;
    void main() {
      vec4 q = modello * vec4(p, 1.); vP = q.xyz; vN = mat3(modello) * n; vT = t;
      if (inOmbra) q.xyz = vec3(q.xy + ombra * q.z, .004);
      gl_Position = vista * q;
    }`], [gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    in vec3 vP, vN; in vec2 vT; out vec4 colore;
    uniform sampler2D foto; uniform int tipo; uniform float buio, forza; uniform vec3 occhio; uniform bool inOmbra;
    void main() {
      if (inOmbra) { if (vP.z < 0.) discard; colore = vec4(0., 0., 0., forza); return; }
      if (tipo == 0) { vec4 c = texture(foto, vT); colore = vec4(mix(c.rgb, vec3(.043, .078, .063) * c.a, buio), c.a); return; }
      vec3 N = normalize(vN), V = normalize(occhio - vP), L = normalize(vec3(-.45, .75, .8));
      if (dot(N, V) < 0.) N = -N;
      vec3 R = reflect(-V, N), c;
      float d = max(dot(N, L), 0.), vicino = smoothstep(-.004, .03, vP.z);
      if (tipo == 4) {
        c = vec3(.12, .29, .17) * (.55 + .7 * d) + vec3(1.) * (pow(max(dot(R, L), 0.), 40.) * .7 + smoothstep(.2, .9, R.y) * .10);
      } else if (tipo == 1) {
        float cielo = smoothstep(-.7, .9, R.y * .8 + R.z * .35 - R.x * .25);
        c = mix(vec3(.34, .21, .07), vec3(1., .79, .40), cielo) * (.66 + .46 * d);
        c += vec3(1., .90, .62) * (pow(max(dot(R, L), 0.), 22.) * .75 + smoothstep(.80, .97, dot(R, normalize(vec3(.8, .35, .5)))) * .22);
        c += vec3(.5, .36, .15) * pow(1. - max(dot(N, V), 0.), 3.) * .5;
      } else {
        c = (tipo == 2 ? texture(foto, vT).rgb : vec3(.36, .21, .12)) * (.5 + .68 * d) + vec3(1., .9, .75) * pow(max(dot(R, L), 0.), 18.) * .10;
      }
      colore = vec4(c * mix(.5, 1., vicino) * (1. - buio), 1.);
    }`]].forEach(([tipo, testo]) => { const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s); gl.attachShader(programma, s); });
  gl.linkProgram(programma);
  if (!gl.getProgramParameter(programma, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(programma)); return null; }
  gl.useProgram(programma);
  const u = Object.fromEntries(['vista', 'modello', 'ombra', 'inOmbra', 'tipo', 'buio', 'forza', 'occhio'].map((k) => [k, gl.getUniformLocation(programma, k)]));

  /* ---------- forme ---------- */
  const forma = (costruisci) => {
    const v = [], ind = [];
    const griglia = (a, b, f) => { const i0 = v.length / 8; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) v.push(...f(i, j)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const k = i0 + i * (b + 1) + j; ind.push(k, k + 1, k + b + 1, k + 1, k + b + 2, k + b + 1); } };
    const g = {
      // tubo lungo una linea chiusa sul piano xy
      tubo(linea, r, lati = 14) { const n = linea.length; griglia(n, lati, (i, j) => { const p = linea[i % n], a = linea[(i + n - 1) % n], b = linea[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l, w = j / lati * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w); return [p[0] + nx * c * r, p[1] + ny * c * r, s * r, nx * c, ny * c, s, 0, 0]; }); },
      // profilo [raggio, altezza] fatto girare intorno a y
      tornio(profilo, lati = 28) { for (let k = 0; k + 1 < profilo.length; k++) { const [r0, y0] = profilo[k], [r1, y1] = profilo[k + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1; griglia(1, lati, (i, j) => { const w = j / lati * 2 * Math.PI, r = i ? r1 : r0; return [Math.cos(w) * r, i ? y1 : y0, Math.sin(w) * r, Math.cos(w) * (y1 - y0) / l, (r0 - r1) / l, Math.sin(w) * (y1 - y0) / l, 0, 0]; }); } },
      sfera(x, y, r) { griglia(12, 18, (i, j) => { const a = i / 12 * Math.PI, b = j / 18 * 2 * Math.PI, n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; return [x + n[0] * r, y + n[1] * r, n[2] * r, ...n, 0, 0]; }); },
      // stelo a spirale: raggio, rilievo, numero di coste, giri
      tortile(y0, y1, r, onda, coste, giri) {
        const R = (w, y) => r + onda * Math.cos(coste * (w - (y - y0) / (y1 - y0) * giri * 2 * Math.PI));
        griglia(48, 36, (i, j) => { const y = y0 + (y1 - y0) * i / 48, w = j / 36 * 2 * Math.PI, q = R(w, y), dw = (R(w + .01, y) - R(w - .01, y)) / .02, dy = (R(w, y + 1e-4) - R(w, y - 1e-4)) / 2e-4, c = Math.cos(w), s = Math.sin(w), n = [c + dw / q * s, -dy, s - dw / q * c], l = Math.hypot(...n); return [c * q, y, s * q, n[0] / l, n[1] / l, n[2] / l, 0, 0]; });
      },
      // sagoma convessa con spessore e bordo smussato
      lastra(s, z, smusso, uv = () => [0, 0]) {
        const n = s.length, dentro = s.map((p, i) => { const a = s[(i + n - 1) % n], b = s[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * smusso, p[1] + (b[0] - a[0]) / l * smusso]; });
        [1, -1].forEach((f) => { const i0 = v.length / 8; dentro.forEach((p) => v.push(p[0], p[1], z * f, 0, 0, f, ...uv(p))); for (let i = 1; i + 1 < n; i++) ind.push(i0, i0 + i, i0 + i + 1); });
        [[dentro, z, s, z - smusso, .7], [s, z - smusso, s, smusso - z, 0], [s, smusso - z, dentro, -z, -.7]].forEach(([A, za, B, zb, nz]) => griglia(n, 1, (i, j) => { const k = i % n, a = s[(k + n - 1) % n], b = s[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (j ? B : A)[k], h = Math.sqrt(1 - nz * nz); return [p[0], p[1], j ? zb : za, (b[1] - a[1]) / l * h, (a[0] - b[0]) / l * h, nz, ...uv(p)]; }));
      },
      quadro(x0, y0, x1, y1, z, [a, b, c, d]) { griglia(1, 1, (i, j) => [i ? x1 : x0, j ? y1 : y0, z, 0, 0, 1, i ? c : a, j ? d : b]); }
    };
    costruisci(g);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
    return { vao, n: ind.length };
  };
  // angoli arrotondati di un poligono percorso in senso antiorario
  const tondo = (p, r, passi = 6) => p.flatMap((c, i) => {
    const verso = (q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + (q[0] - c[0]) / l * r, c[1] + (q[1] - c[1]) / l * r]; };
    const a = verso(p[(i + p.length - 1) % p.length]), b = verso(p[(i + 1) % p.length]);
    return Array.from({ length: passi + 1 }, (_, k) => { const t = k / passi; return [0, 1].map((x) => a[x] * (1 - t) ** 2 + 2 * c[x] * t * (1 - t) + b[x] * t * t); });
  });
  const cerchio = (r, n = 40) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * Math.PI) * r, Math.sin(i / n * 2 * Math.PI) * r]);
  const rett = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  const CIMA = .160, CENTRO = .085, ANELLO = .0115, LACCIO = .010, TL = .019, TA = .041; // TL, TA: mezze misure del portachiavi
  // stelo ritorto, colletti, denti traforati; in cima la casetta con il comignolo e un cuore dentro
  const CUORE = Array.from({ length: 56 }, (_, i) => { const w = (i + .5) / 56 * 2 * Math.PI; return [16 * Math.sin(w) ** 3 * .00102, .1285 + (13 * Math.cos(w) - 5 * Math.cos(2 * w) - 2 * Math.cos(3 * w) - Math.cos(4 * w)) * .00102]; });
  const chiave = forma((g) => {
    g.tornio([[0, 0], [.0042, .0005], [.0060, .0024], [.0060, .036], [.0074, .0368], [.0074, .0386], [.0056, .0396]]);
    g.tortile(.0392, .0800, .0060, .0011, 3, 1.5);
    g.tornio([[.0056, .0792], [.0092, .0808], [.0096, .0818], [.0092, .0828], [.0070, .0840], [.0070, .0862], [.0108, .0878], [.0108, .0944], [.0070, .0960], [.0070, .0976], [.0094, .0986], [.0098, .0996], [.0094, .1006], [.0062, .1022], [.0062, .108]]);
    [[.003, .0050, .0085, .0340], [.0080, .0050, .0170, .0088], [.0080, .0176, .0170, .0214], [.0080, .0302, .0170, .0340], [.0165, .0050, .0225, .0135], [.0165, .0165, .0225, .0225], [.0165, .0255, .0225, .0340]].forEach((b) => g.lastra(rett(...b), .0031, .0008));
    g.tubo(tondo([[-.0265, .108], [.0265, .108], [.0265, .1345], [0, .1580], [-.0265, .1345]], .005), .0044, 18);
    g.tubo(CUORE, .0026, 14);
    [[-.0265, .108, .0052], [.0265, .108, .0052], [-.0270, .1342, .0057], [.0270, .1342, .0057]].forEach((s) => g.sfera(...s));
    g.lastra(rett(.0125, .1430, .0190, .1590), .0036, .0007); g.lastra(rett(.0113, .1585, .0202, .1618), .0046, .0009);
  });
  const smalto = forma((g) => g.tornio([[.0106, .0884], [.0117, .0892], [.0119, .0911], [.0117, .0930], [.0106, .0938]]));
  const anello = forma((g) => g.tubo(cerchio(ANELLO), .0014, 10));
  const chiodo = forma((g) => g.tornio([[.0032, -.03], [.0032, .034], [.0062, .035], [.0066, .037], [.0048, .040], [0, .0412]]));
  const laccio = forma((g) => g.tornio([[.0021, 0], [.0021, 1]], 10));
  const legno = forma((g) => g.lastra(tondo(rett(-TL, -TA, TL, TA), .009), .0038, .0010, (p) => [p[0] / TL / 2 + .5, .5 - p[1] / TA / 2]));

  /* ---------- immagini ---------- */
  const nitido = gl.getExtension('EXT_texture_filter_anisotropic');
  const immagine = (src) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (nitido) gl.texParameterf(gl.TEXTURE_2D, nitido.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  const dipingi = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return immagine(c); };
  const tAnta = immagine(fotoAnta), tInsegna = immagine(fotoInsegna);
  const tSerratura = dipingi(512, 1024, (c) => c.drawImage(fotoSerratura, 0, 0, 512, 1024));
  const tLegno = dipingi(256, 552, (c) => {
    const s = c.createLinearGradient(0, 0, 256, 552); s.addColorStop(0, '#c4824a'); s.addColorStop(1, '#9a5b31'); c.fillStyle = s; c.fillRect(0, 0, 256, 552);
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(74,38,16,${.08 + i * 7 % 5 * .03})`; c.lineWidth = 1 + i * 3 % 4; c.beginPath(); for (let y = 0; y <= 552; y += 23) c.lineTo(i * 10.5 + Math.sin(y / 90 + i * .35) * 7, y); c.stroke(); }
    c.fillStyle = '#2c180c'; c.beginPath(); c.arc(128, 52, 17, 0, 7); c.fill();
    c.lineWidth = 13; c.lineCap = c.lineJoin = 'round';
    [['#e0a56c', 3], ['#4d2912', 0]].forEach(([col, k]) => { c.strokeStyle = col; c.save(); c.translate(k, k); c.stroke(new Path2D('M52 300 128 232 204 300M72 292V388H184V292M108 388V334H148V388')); c.restore(); });
  });

  /* ---------- quadri del cancello ---------- */
  const ALTA = fotoAnta.naturalHeight / fotoAnta.naturalWidth, BX = .031, BY = ALTA / 2;
  const fAnta = forma((g) => g.quadro(-BX, -BY, 1 - BX, BY, 0, [0, 1, 1, 0]));
  const LARGO = 2, muro = forma((g) => { for (let i = 0; i < LARGO; i++) { g.quadro(-BX - 1 - i + .005, -BY, -BX - i + .005, BY, -.003, [0, 1, 1, 0]); g.quadro(1 - BX + i - .012, -BY, 2 - BX + i - .005, BY, -.003, [0, 1, 1, 0]); } });
  const iL = .4734, iA = iL * fotoInsegna.naturalHeight / fotoInsegna.naturalWidth, iX = .258 - BX + iL * .541, iY = BY - .138 * ALTA - iA * .054;
  const fInsegna = forma((g) => g.quadro(-iL * .541, -iA * .946, iL * .459, iA * .054, .003, [0, 1, 1, 0]));
  const fSerratura = forma((g) => g.quadro(-.030, -.060, .030, .060, .0015, [0, 1, 1, 0]));
  const GRANDE = 1.5, CHIODO = [.5 - BX, iY - iA * .946 - .022, 0]; // il chiodo sta appena sotto l'insegna

  /* ---------- movimento ---------- */
  const lim = (x) => Math.min(1, Math.max(0, x));
  const dolce = (t, a, b) => { const x = lim((t - a) / (b - a)); return x * x * x * (10 - 15 * x + 6 * x * x); }; // parte e arriva senza strappi
  const som = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const uno = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
  const vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ruota = (p, k, w) => { const c = Math.cos(w), s = Math.sin(w), d = pun(k, p) * (1 - c), x = vet(k, p); return p.map((q, i) => q * c + x[i] * s + k[i] * d); };
  const Z = [0, 0, 1], ASSE = uno([1, -1, -1]);
  const PRESA = 2.45;
  let ora = 0, presa = null, aperta = null, pronta = null;

  // posizione della chiave: una sola curva dal chiodo alla serratura, poi entra e gira
  function posa(t) {
    const k = presa === null ? 0 : t - presa, v = presa === null ? 0 : dolce(k, 0, 1.4), dentro = presa === null ? 0 : dolce(k, 1.12, 1.88), giro = presa === null ? 0 : dolce(k, 1.92, 2.45);
    const scala = GRANDE + (1 - GRANDE) * v, w = Math.sin(t * 2.3) * .06 * (1 - v);
    const giu = ruota([0, -1, 0], Z, w);
    const appesa = som(som(CHIODO, giu, (2 * ANELLO + CIMA - CENTRO) * GRANDE), [0, 0, .028]);
    const davanti = [0, 0, .040 + CENTRO - .112 * dentro];
    const centro = som(mix(appesa, davanti, v), [0, .03, .07], presa === null ? 0 : Math.sin(Math.PI * dolce(k, 0, 1.3)) ** 2);
    const assi = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((a) => ruota(ruota(ruota(a, ASSE, v * Math.PI * 2 / 3), Z, w), Z, -giro * Math.PI / 2));
    return { assi, centro, scala, giu, libera: v, cima: som(centro, assi[1], (CIMA - CENTRO) * scala) };
  }

  // anello e portachiavi seguono la chiave con il loro peso
  let A = null, M = null, A0, M0;
  const lungo = () => (ANELLO + LACCIO + TA * .82);
  function peso(dt) {
    const q = posa(ora), s = q.scala, appeso = presa === null || ora - presa < .10;
    const chiodoAnello = som(som(CHIODO, q.giu, ANELLO * GRANDE), [0, 0, .021]);
    if (!A) { A = chiodoAnello; M = som(A, uno([.6, -1, -.06]), lungo() * s); A0 = A; M0 = M; }
    const muovi = (p, p0, f, freno) => p.map((x, i) => x + (x - p0[i]) * freno + f[i] * dt * dt);
    const a = 1 - q.libera, freno = Math.exp(-(2.2 + 2 * a) * dt);
    const nM = muovi(M, M0, [4.6 * a, -7.5, (.011 - M[2]) * 260 * a], freno), nA = muovi(A, A0, [0, -7.5, 0], freno);
    M0 = M; A0 = A; M = nM; A = nA;
    for (let i = 0; i < 10; i++) {
      const d = som(M, A, -1), l = Math.hypot(...d), e = (l - lungo() * s) / l;
      M = som(M, d, -e * .35); A = som(A, d, e * .65);
      if (appeso) A = chiodoAnello; else A = som(q.cima, uno(som(A, q.cima, -1)), ANELLO * s);
      if (M[2] < .010) M = [M[0], M[1], .010];
      if (A[2] < .012) A = [A[0], A[1], .012];
    }
    return q;
  }

  /* ---------- disegno ---------- */
  const modello = (x, y, z, o, s = 1) => new Float32Array([...x.map((k) => k * s), 0, ...y.map((k) => k * s), 0, ...z.map((k) => k * s), 0, ...o, 1]);
  const IO = modello([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]);
  const disegna = (f, m) => { gl.uniformMatrix4fv(u.modello, false, m); gl.bindVertexArray(f.vao); gl.drawElements(gl.TRIANGLES, f.n, gl.UNSIGNED_SHORT, 0); };
  let W, H, P, D;
  function misura() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cancello.clientWidth; H = cancello.clientHeight; P = anta.offsetWidth; D = parseFloat(getComputedStyle(cancello).perspective);
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    gl.viewport(0, 0, tela.width, tela.height);
  }

  function quadro(q) {
    const k = presa === null ? 0 : ora - presa, o = aperta === null ? 0 : ora - aperta;
    // un'unica inquadratura: si avvicina di lato, torna indietro ed entra senza fermarsi
    const lato = dolce(k, .05, 1.45) * (1 - dolce(o, 0, 1.35)), entra = dolce(o, .65, 3.3), porta = dolce(o, .42, 2.7), vh = D / 150;
    const vista = new DOMMatrix([D * 2 / W, 0, 0, 0, 0, -D * 2 / H, 0, 0, 0, 0, -1.02, -1, 0, 0, D * .98, D]);
    vista.multiplySelf(new DOMMatrix(`translateZ(${(106 * lato + 144 * entra) * vh}px) rotateX(${-15 * lato}deg) rotateY(${40 * lato}deg) translate(${.44 * P * lato}px, ${(H / 2 - P * ALTA / 2) * lato}px)`));
    const fermo = vista.translate(-P / 2 + BX * P, P * ALTA / 2 - H / 2, 0).scale(P, -P, P);
    const mobile = vista.multiply(new DOMMatrix(`translateX(${P / 2}px) rotateY(${-102 * porta}deg) translateX(${-P / 2}px)`)).translate(-P / 2 + BX * P, P * ALTA / 2 - H / 2, 0).scale(P, -P, P);
    const occhio = mobile.inverse().transformPoint(new DOMPoint(0, 0, 1, 0)); // il punto da cui si guarda
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(u.inOmbra, 0); gl.uniform1i(u.tipo, 0);
    gl.uniformMatrix4fv(u.vista, false, fermo.toFloat32Array());
    gl.uniform1f(u.buio, .5); gl.bindTexture(gl.TEXTURE_2D, tAnta); disegna(muro, IO);
    gl.uniformMatrix4fv(u.vista, false, mobile.toFloat32Array());
    gl.uniform3f(u.occhio, occhio.x / occhio.w, occhio.y / occhio.w, occhio.z / occhio.w);
    gl.uniform1f(u.buio, .55 * porta); disegna(fAnta, IO);
    const ins = Math.sin(o * 4.2) * Math.exp(-o * .9) * .045 * (o > 0 ? 1 : 0), c = Math.cos(ins), s = Math.sin(ins);
    gl.bindTexture(gl.TEXTURE_2D, tInsegna); disegna(fInsegna, modello([c, s, 0], [-s, c, 0], Z, [iX, iY, 0]));
    gl.bindTexture(gl.TEXTURE_2D, tSerratura); disegna(fSerratura, IO);

    // pezzi: chiave, chiodo, anello, laccio, portachiavi
    const [x, y, z] = q.assi, sc = q.scala, su = uno(som(A, q.cima, -1));
    let nA = som(som(x, z, 1.1), [0, 0, 0]); nA = uno(som(nA, su, -pun(nA, su)));
    const giu = uno(som(M, A, -1)); let nT = [-.35 * q.libera, 0, 1]; nT = uno(som(nT, giu, -pun(nT, giu)));
    const bordo = som(A, giu, ANELLO * sc), lT = uno(vet(giu, nT));
    const mChiave = modello(x, y, z, som(q.centro, y, -CENTRO * sc), sc);
    const pezzi = [
      [1, chiave, mChiave], [4, smalto, mChiave],
      [1, chiodo, modello([1, 0, 0], Z, [0, -1, 0], CHIODO)],
      [1, anello, modello(vet(su, nA), su, nA, A, sc)],
      [3, laccio, modello(lT.map((k) => k * sc), giu.map((k) => k * (LACCIO + TA * .18) * sc), nT.map((k) => k * sc), bordo)],
      [2, legno, modello(vet(nT, giu).map((k) => -k), giu.map((k) => -k), nT, som(bordo, giu, (LACCIO + TA) * sc), sc)]
    ];
    // ombra morbida sul legno: più luci vicine, ognuna scurisce un poco
    gl.uniform1i(u.inOmbra, 1); gl.uniform1f(u.forza, .062); gl.depthMask(false); gl.enable(gl.STENCIL_TEST); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    for (let i = 0; i < 12; i++) {
      const w = i * 2.4, r = .17 * Math.sqrt((i + .5) / 12);
      gl.uniform2f(u.ombra, .34 + Math.cos(w) * r, -.60 + Math.sin(w) * r); gl.stencilFunc(gl.NOTEQUAL, i + 1, 255);
      pezzi.forEach(([, f, m]) => disegna(f, m));
    }
    gl.disable(gl.STENCIL_TEST); gl.depthMask(true); gl.uniform1i(u.inOmbra, 0);
    gl.bindTexture(gl.TEXTURE_2D, tLegno);
    pezzi.forEach(([tipo, f, m]) => { gl.uniform1i(u.tipo, tipo); disegna(f, m); });
  }

  /* ---------- giro ---------- */
  function avanza(dt) {
    const passi = Math.max(1, Math.round(dt * 240));
    let q;
    for (let i = 0; i < passi; i++) { ora += dt / passi; q = peso(dt / passi); }
    if (aperta === null && document.documentElement.classList.contains('entrato')) aperta = ora;
    if (pronta && ora - presa >= PRESA) { pronta(); pronta = null; }
    quadro(q);
  }
  const io = { ferma: false, avanza, prendi: () => new Promise((ok) => { presa = ora; pronta = ok; }) };
  let prima = 0;
  const giro = (t) => {
    if (!tela.isConnected) return;
    if (aperta !== null && ora - aperta > 3.4) { tela.remove(); return; }
    if (!io.ferma) avanza(prima ? Math.min((t - prima) / 1000, .05) : 1 / 60);
    prima = t;
    requestAnimationFrame(giro);
  };
  scena.before(tela);
  misura(); addEventListener('resize', misura);
  for (let i = 0; i < 90; i++) { ora += 1 / 60; for (let j = 0; j < 4; j++) peso(1 / 240); } // si assesta prima di mostrarsi
  avanza(1 / 60);
  cancello.classList.add('in-3d');
  requestAnimationFrame(giro);
  return io;
};
