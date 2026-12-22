/* Nuove funzioni: mappa interattiva, stagioni, lead form, barra CTA mobile, animazioni allo scroll. */
(() => {
  /* ---------- CONFIGURAZIONE ---------- */
  // Posizione APPROSSIMATA della casa (zona Brignano). Il cerchio sulla mappa ha raggio ~450 m,
  // così l'indirizzo esatto non viene rivelato. Correggi lat/lng se il punto non cade nella zona giusta.
  const HOME = { lat: 40.7000, lng: 14.7850, radius: 450 };
  // URL che riceve le email della newsletter (Google Apps Script, Formspree, ecc.). Vedi NUOVE-FUNZIONI.md.
  // Se vuoto, il form apre una email precompilata verso l'indirizzo qui sotto.
  const LEAD_ENDPOINT = '';
  const LEAD_FALLBACK_EMAIL = 'acasadimarco17@gmail.com';

  /* ---------- TRADUZIONI ---------- */
  Object.assign(T_EN, {
    'x.trust': '4.88 on Airbnb · 9.0 on Booking · Superhost',
    'x.leadTitle': 'Subscribe to our newsletter',
    'x.leadSub': 'Exclusive discounts, news about the house and local events, straight to your inbox.',
    'x.leadLabel': 'Your email', 'x.leadPh': 'name@email.com', 'x.leadBtn': 'Subscribe',
    'x.leadConsent': 'I agree to receive the A Casa di Marco newsletter with discounts, news about the house and events. I can unsubscribe at any time.',
    'x.forKicker': 'Who it’s for', 'x.forH2': 'One home, many ways to enjoy it.',
    'x.for1h': 'As a family',
    'x.for1p': 'Two bedrooms, a bunk bed, a cot on request and a private garden where the kids can play while you rest.',
    'x.for2h': 'As a couple',
    'x.for2p': 'Double bedroom, independent entrance and evenings in the garden: calm after a day between coast and city.',
    'x.for3h': 'For longer stays',
    'x.for3p': 'Equipped kitchen, washing machine in the flat, Wi-Fi included and parking: everything you need to feel at home for weeks.',
    'x.seasonAria': 'What to see', 'x.monuments': 'Monuments', 'x.seasonAll': 'All year', 'x.seasonSummer': 'Summer', 'x.seasonWinter': 'Winter',
    'x.mapAria': 'Interactive map of the surroundings', 'x.mapAll': 'Show all',
    'x.m1h': 'Salerno Cathedral', 'x.m1t': '<span class="material-symbols-outlined">directions_car</span> ~10 min by car',
    'x.m1p': 'The 11th-century Norman cathedral: its colonnaded courtyard, mosaics and the crypt with the relics of St Matthew.',
    'x.m2h': 'Arechi Castle', 'x.m2t': '<span class="material-symbols-outlined">directions_car</span> ~15 min by car',
    'x.m2p': 'The medieval fortress above the city, with one of the widest views over the Gulf of Salerno.',
    'x.m3h': 'Minerva’s Garden', 'x.m3t': '<span class="material-symbols-outlined">directions_car</span> ~15 min by car',
    'x.m3p': 'The terraced botanical garden linked to Salerno’s medieval medical school, with healing plants and sea views.',
    'x.m4h': 'San Pietro a Corte', 'x.m4t': '<span class="material-symbols-outlined">directions_car</span> ~10 min by car',
    'x.m4p': 'The Lombard palace of Prince Arechi II, built above Roman baths.',
    'x.m5h': 'Medieval aqueduct', 'x.m5t': '<span class="material-symbols-outlined">directions_car</span> ~10 min by car',
    'x.m5p': 'The tall stone arches locals call the “Devil’s Bridges”.',
    'x.m6h': 'Provincial Archaeological Museum', 'x.m6t': '<span class="material-symbols-outlined">directions_car</span> ~10 min by car',
    'x.m6p': 'Finds from the area and the famous bronze head of Apollo, recovered from the sea.',
    'x.m7h': 'Abbey of Cava', 'x.m7t': '<span class="material-symbols-outlined">directions_car</span> ~20 min by car',
    'x.m7p': 'The Benedictine abbey founded in the 11th century, in the green hills of Cava de’ Tirreni.',
    'x.m8h': 'Villa Rufolo, Ravello', 'x.m8t': '<span class="material-symbols-outlined">directions_car</span> ~40 min by car',
    'x.m8p': 'The medieval villa whose gardens over the Coast inspired Wagner.',
    'x.m9h': 'Amalfi Cathedral', 'x.m9t': '<span class="material-symbols-outlined">directions_car</span> ~35 min by car',
    'x.m9p': 'The grand staircase, the mosaic façade and the Cloister of Paradise.',
    'x.m10h': 'Herculaneum', 'x.m10t': '<span class="material-symbols-outlined">directions_car</span> ~50 min by car',
    'x.m10p': 'The Roman town buried by Vesuvius: smaller than Pompeii, with houses still two storeys high.',
    'x.m11h': 'Royal Palace of Caserta', 'x.m11t': '<span class="material-symbols-outlined">directions_car</span> ~60 min by car',
    'x.m11p': 'Vanvitelli’s royal palace and its vast park with fountains and a waterfall, a UNESCO site.',
    'x.m12h': 'Padula Charterhouse', 'x.m12t': '<span class="material-symbols-outlined">directions_car</span> ~75 min by car',
    'x.m12p': 'The baroque UNESCO monastery, with one of the largest cloisters in the world.',
    'x.moveH': 'Getting around',
    'x.move1h': 'By car',
    'x.move1p': 'Free private parking. The old town and seafront are about 10 minutes away, the Amalfi Coast about 30.',
    'x.move2h': 'Without a car',
    'x.move2p': 'We are in a quiet, hilly area: for the centre you can use a taxi or the city buses. Message us on WhatsApp and we will suggest the best option for your timings.',
    'x.move3h': 'Day trips without driving',
    'x.move3p': 'In season, ferries leave Salerno for Amalfi and Positano, and trains from the station reach Pompeii and Paestum. Always check up-to-date timetables.',
    'x.pin': 'See on map',
    'x.faqKicker': 'FAQ', 'x.faqH2': 'Before you book',
    'x.q1': 'What time can I arrive and when do I leave?',
    'x.a1': 'Arrival is roughly between 3:00 pm and 10:00 pm; check-out is by 10:00 am. If you expect to arrive later, message us on WhatsApp.',
    'x.q2': 'How many people can the house sleep?',
    'x.a2': 'Up to 5 people in total, children included: a double bedroom and a second room with two single beds and a bunk bed. 1 cot is available on request.',
    'x.q3': 'Is there parking?',
    'x.a3': 'Yes, free private parking is reserved for guests.',
    'x.q4': 'Do I need a car?',
    'x.a4': 'We recommend a car for more freedom. It is still possible without one: taxis and city buses for the centre, trains and ferries for day trips. You will find some details under “Getting around”.',
    'x.q5': 'How does the booking request work?',
    'x.a5': 'Pick your dates in the calendar and see your quote straight away. Send the form: WhatsApp opens with your request already written. It is not an automatic booking: we confirm availability and price ourselves.',
    'x.q6': 'Is breakfast included?',
    'x.a6': 'No, but you can add it in the form: the extra charge appears in your quote. It is served at a partner café. At home you will find an equipped kitchen, espresso and moka pot.',
    'x.q7': 'Is there a washing machine?',
    'x.a7': 'Yes, in the flat’s bathroom: handy for stays of several days.',
    'x.q8': 'How much is the tourist tax?',
    'x.a8': 'The Municipality of Salerno charges €3.00 per person per night; children under 12 don’t pay. The tax is not included in the price of the stay.',
    'x.q9': 'Where exactly is the house?',
    'x.a9': 'We are in Salerno, in the hilly Brignano area. The exact address and directions are sent before your arrival.',
    'x.q10': 'Will I get help during my stay?',
    'x.a10': 'Yes, before and during your stay we are on WhatsApp. You also receive the digital guide with our local tips.',
    'x.offer': 'Book direct: 15% off the Airbnb price',
    'x.faqMore': 'Another question?', 'x.faqAsk': 'Message us on WhatsApp'
  });
  const refreshI18n = () => { applyLang(); };
  document.getElementById('langSwitch')?.addEventListener('click', () => setTimeout(() => { refreshI18n(); onLangChange(); }, 0));
  refreshI18n();

  /* ---------- STAGIONI ---------- */
  const items = Array.from(document.querySelectorAll('.around-item[data-lat]'));
  const seasonBtns = Array.from(document.querySelectorAll('[data-season-pick]'));
  let season = 'all';
  function defaultSeason() {
    const m = new Date().getMonth() + 1;
    if (m >= 11 || m <= 2) return 'winter';
    if (m >= 6 && m <= 9) return 'summer';
    return 'all';
  }
  function setSeason(next, fit = true) {
    season = next;
    seasonBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.seasonPick === next)));
    items.forEach(el => {
      const { season: only, monument } = el.dataset;
      el.hidden = next === 'monuments' ? !monument : (monument && monument !== 'both') || !!(only && next !== 'all' && only !== next);
      el.style.order = next === 'monuments' && monument === 'both' ? '1' : '';
    });
    syncMarkers();
    document.querySelector('.around-grid')?.scrollTo({ left: 0 });
    if (fit) fitAll();
  }
  seasonBtns.forEach(b => b.addEventListener('click', () => setSeason(b.dataset.seasonPick)));

  /* ---------- MAPPA ---------- */
  const mapEl = document.getElementById('stayMap');
  let map, homeMarker, markers = new Map(), active = null;
  const iconFor = (el) => el.querySelector('.around-num')?.textContent.trim() || 'place';
  const titleOf = (el) => el.querySelector('h3')?.textContent.trim() || '';
  const timeOf = (el) => (el.querySelector('.around-time')?.textContent || '').replace(/directions_car/g, '').trim();

  function pinIcon(icon, cls = '') {
    return L.divIcon({
      className: '',
      html: `<span class="pin ${cls}"><span class="material-symbols-outlined" aria-hidden="true">${icon}</span></span>`,
      iconSize: cls.includes('is-home') ? [44, 44] : [34, 34],
      iconAnchor: cls.includes('is-home') ? [22, 22] : [17, 17],
      popupAnchor: [0, -18]
    });
  }
  function popupHtml(el) {
    return `<div class="map-pop"><strong>${titleOf(el)}</strong><span>${timeOf(el)}</span>${el.dataset.monument ? `<p>${el.querySelector('p').textContent}</p>` : ''}</div>`;
  }
  // I monumenti fuori città restano sempre sulla mappa; quelli in centro, molto vicini fra loro, solo da zoom 14.
  const pinVisible = (el) => !el.hidden || el.dataset.monument === 'out' || (el.dataset.monument === 'city' && map.getZoom() >= 14);
  function syncMarkers() {
    if (!map) return;
    items.forEach(el => {
      const mk = markers.get(el);
      if (!mk) return;
      if (!pinVisible(el)) map.removeLayer(mk); else if (!map.hasLayer(mk)) mk.addTo(map);
    });
  }
  function fitAll() {
    if (!map) return;
    if (season === 'monuments') {
      const city = items.filter(el => el.dataset.monument === 'city').map(el => [+el.dataset.lat, +el.dataset.lng]);
      map.fitBounds(L.latLngBounds(city), { padding: [30, 30], maxZoom: 15 });
      return;
    }
    const pts = [[HOME.lat, HOME.lng], ...items.filter(el => !el.hidden && el.dataset.near !== 'far').map(el => [+el.dataset.lat, +el.dataset.lng])];
    // Per non rendere la casa minuscola, escludi i luoghi molto lontani dal riquadro iniziale.
    const near = pts.filter(([la, ln]) => Math.abs(la - HOME.lat) < 0.12 && Math.abs(ln - HOME.lng) < 0.16);
    map.fitBounds(L.latLngBounds(near.length > 1 ? near : pts), { padding: [36, 36], maxZoom: 13 });
  }
  function focusItem(el, scrollToMap) {
    if (!map) return;
    const mk = markers.get(el);
    if (!mk) return;
    setActive(el);
    map.flyTo(mk.getLatLng(), Math.max(map.getZoom(), 12), { duration: .8 });
    mk.openPopup();
    if (scrollToMap && matchMedia('(max-width: 860px)').matches) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function setActive(el) {
    if (active) { active.classList.remove('is-active'); markers.get(active)?.getElement()?.querySelector('.pin')?.classList.remove('is-active'); }
    active = el;
    if (el) { el.classList.add('is-active'); markers.get(el)?.getElement()?.querySelector('.pin')?.classList.add('is-active'); }
  }
  function initMap() {
    if (map || !window.L || !mapEl) return;
    map = L.map(mapEl, { scrollWheelZoom: false, zoomControl: true, attributionControl: true }).setView([HOME.lat, HOME.lng], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
    L.circle([HOME.lat, HOME.lng], { radius: HOME.radius, color: '#a35c3c', weight: 2, fillColor: '#a35c3c', fillOpacity: .18 }).addTo(map);
    homeMarker = L.marker([HOME.lat, HOME.lng], { icon: pinIcon('cottage', 'is-home'), keyboard: false, title: 'A Casa di Marco' }).addTo(map).bindPopup(`<div class="map-pop"><strong>A Casa di Marco</strong><span>${tt('La zona della casa', 'The house area')}</span></div>`);
    items.forEach(el => {
      const mk = L.marker([+el.dataset.lat, +el.dataset.lng], { icon: pinIcon(iconFor(el)), title: titleOf(el), keyboard: true }).addTo(map);
      mk.bindPopup(() => popupHtml(el));
      mk.on('click', () => { setActive(el); if (!matchMedia('(max-width: 860px)').matches) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
      markers.set(el, mk);
    });
    // Ctrl/⌘ + scroll per zoomare, così la pagina non resta "intrappolata" nella mappa.
    mapEl.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); map.scrollWheelZoom.enable(); clearTimeout(initMap.t); initMap.t = setTimeout(() => map.scrollWheelZoom.disable(), 600); } }, { passive: false });
    map.on('popupclose', () => setActive(null));
    map.on('zoomend', syncMarkers);
    syncMarkers(); fitAll();
    setTimeout(() => map.invalidateSize(), 250);
  }
  function loadLeaflet() {
    if (window.L) return initMap();
    const s = document.createElement('script');
    s.src = 'assets/vendor/leaflet/leaflet.js';
    s.onload = initMap;
    document.head.appendChild(s);
  }
  // Pulsante "Vedi sulla mappa" in ogni scheda
  items.forEach(el => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'around-pin';
    b.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">near_me</span><span data-i18n="x.pin">${'Vedi sulla mappa'}</span>`;
    b.addEventListener('click', () => focusItem(el, true));
    el.appendChild(b);
  });
  refreshI18n();
  document.getElementById('mapReset')?.addEventListener('click', () => { map?.closePopup(); setActive(null); fitAll(); });
  if (mapEl) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); loadLeaflet(); } }, { rootMargin: '400px' });
      io.observe(mapEl);
    } else loadLeaflet();
  }
  function onLangChange() { if (map) { homeMarker.setPopupContent(`<div class="map-pop"><strong>A Casa di Marco</strong><span>${tt('La zona della casa', 'The house area')}</span></div>`); } }
  setSeason(defaultSeason(), false);

  /* ---------- NEWSLETTER FORM ---------- */
  const lead = document.getElementById('leadForm');
  if (lead) {
    const status = document.getElementById('leadStatus');
    const say = (it, en, err) => { status.textContent = tt(it, en); status.classList.toggle('is-error', !!err); };
    lead.addEventListener('submit', async e => {
      e.preventDefault();
      const email = lead.elements.email.value.trim();
      if (lead.elements.company.value) return; // honeypot
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say('Controlla l’indirizzo email.', 'Please check the email address.', true);
      if (!document.getElementById('leadConsent').checked) return say('Serve il tuo consenso per iscriverti alla newsletter.', 'We need your consent to subscribe you to the newsletter.', true);
      if (!LEAD_ENDPOINT) {
        const subject = encodeURIComponent(tt('Iscrizione newsletter A Casa di Marco', 'A Casa di Marco newsletter subscription'));
        const body = encodeURIComponent(tt(`Ciao, vorrei iscrivermi alla newsletter di A Casa di Marco.\nLa mia email: ${email}\nAccetto di ricevere sconti, novità sulla casa ed eventi.`, `Hi, I'd like to subscribe to the A Casa di Marco newsletter.\nMy email: ${email}\nI agree to receive discounts, news about the house and events.`));
        location.href = `mailto:${LEAD_FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
        return say('Si apre la tua email: invia il messaggio per completare l’iscrizione.', 'Your email app is opening: send the message to complete your subscription.');
      }
      say('Invio in corso…', 'Sending…');
      try {
        const data = new FormData();
        data.append('email', email); data.append('lang', LANG); data.append('source', 'newsletter'); data.append('consent', 'yes');
        await fetch(LEAD_ENDPOINT, { method: 'POST', body: data, mode: 'no-cors' });
        lead.reset();
        say('Grazie! Iscrizione registrata.', 'Thank you! Your subscription is confirmed.');
      } catch (err) {
        say('Qualcosa non ha funzionato. Riprova o scrivici su WhatsApp.', 'Something went wrong. Try again or message us on WhatsApp.', true);
      }
    });
  }

  /* ---------- BARRA CTA MOBILE ---------- */
  const bar = document.getElementById('mobileCta');
  if (bar && 'IntersectionObserver' in window) {
    const hide = new Set();
    const update = () => {
      const show = hide.size === 0 && scrollY > innerHeight * .6;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      bar.querySelectorAll('a').forEach(a => a.tabIndex = show ? 0 : -1);
    };
    ['disponibilita', 'contatti'].forEach(id => {
      const t = document.getElementById(id);
      if (t) new IntersectionObserver(es => { es[0].isIntersecting ? hide.add(id) : hide.delete(id); update(); }, { threshold: .15 }).observe(t);
    });
    addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------- ANIMAZIONI ALLO SCROLL ---------- */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js-reveal');
    const targets = Array.from(document.querySelectorAll('.section-heading, .calm-copy > *, .calm-photo, .space-card, .feature-card, .for-card, .around-item, .getaround article, .info-card, .review-card, .review-score-card, .faq-list details, .guide-copy > *'));
    const seen = new Map();
    targets.forEach(el => {
      const parent = el.parentElement;
      const n = seen.get(parent) || 0; seen.set(parent, n + 1);
      el.style.setProperty('--rd', `${Math.min(n, 6) * 70}ms`);
      el.classList.add('reveal');
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in'); io.unobserve(e.target);
      // Dopo l'animazione, rimuovi la classe così hover e transizioni originali tornano normali.
      setTimeout(() => { e.target.classList.remove('reveal', 'is-in'); e.target.style.removeProperty('--rd'); }, 1100);
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => io.observe(el));
  }
})();
