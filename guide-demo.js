
/* Curated public teaser of the guest guide: only a few hand-picked highlights, no request to the full guide. */
(() => {
  const root = document.getElementById('guideDemo');
  if (!root) return;
  const categories = [
    ['food', 'restaurant', 'Dove mangiare', 'Where to eat', [
      ['A Modo Bio', 'Pizzeria · a piedi da casa', 'Pizzeria · walking distance', 'Pizza semplice e veloce, vicina alla casa: perfetta per una serata senza prendere l\'auto.', 'Simple, quick pizza close to the house: perfect for an evening without taking the car.'],
      ['Pizzeria Errico Porzio Salerno', 'Pizza napoletana · in città', 'Neapolitan pizza · in town', 'Una delle pizzerie più conosciute di Salerno, per una pizza ricca e scenografica.', 'One of Salerno\'s best-known pizzerias, for a rich, show-stopping pizza.'],
      ['Pasticceria Sal De Riso', 'Dolci · Costiera Amalfitana', 'Desserts · Amalfi Coast', 'A Minori, tappa famosa per chi ama i dolci: perfetta se visitate la Costiera.', 'In Minori, a famous stop for dessert lovers: perfect if you visit the Coast.']]],
    ['places', 'explore', 'Da scoprire', 'Places to explore', [
      ['Lungomare di Salerno', 'Passeggiata sul mare', 'Seafront walk', 'Una passeggiata elegante e panoramica, perfetta per un tramonto sul golfo.', 'An elegant, scenic promenade, perfect for a sunset over the gulf.'],
      ['Castello di Arechi', 'Storia e panorama', 'History and views', 'Un castello medievale con una vista spettacolare su Salerno e sul golfo. Ideale al tramonto.', 'A medieval castle with a spectacular view over Salerno and the gulf. Ideal at sunset.'],
      ['Giardino della Minerva', 'Centro storico', 'Historic centre', 'Un antico orto botanico nel cuore del centro storico, tranquillo e panoramico.', 'An ancient botanical garden in the historic centre, peaceful and panoramic.']]],
    ['shops', 'shopping_basket', 'Ogni giorno', 'Everyday essentials', [
      ['Brignan Cafè', 'Colazione · convenzionato', 'Breakfast · partner café', 'La colazione è servita qui, a due passi: bevanda e snack a scelta per ogni ospite.', 'Breakfast is served here, just around the corner: a drink and a snack of your choice for each guest.'],
      ['Da Nello', 'Minimarket · a piedi', 'Mini-market · walking distance', 'Il minimarket vicino casa per acqua, snack e una spesa veloce senza auto.', 'The mini-market near the house for water, snacks and a quick shop without the car.'],
      ['CONAD Superstore – Le Cotoniere', 'Supermercato · centro commerciale', 'Supermarket · shopping centre', 'Per la spesa principale: gastronomia, pescheria, ortofrutta e parcheggio.', 'For the main shop: deli, fish counter, fruit and veg, and parking.']]],
    ['pharmacy', 'local_pharmacy', 'Info pratiche', 'Practical info', [
      ['Come muoversi', 'Bus, traghetti e taxi', 'Buses, ferries and taxis', 'Linee 14 e B per il centro (biglietti al Brignan Cafè) e traghetti per la Costiera dal porto.', 'Lines 14 and B to the centre (tickets at Brignan Cafè) and ferries to the Coast from the port.'],
      ['Dove parcheggiare', 'A casa e in città', 'At home and in town', 'Parcheggio nel giardino o su strada, più le soluzioni comode per visitare Salerno.', 'Parking in the garden or on the street, plus handy options for visiting Salerno.'],
      ['Una giornata su misura', 'Itinerario', 'Itinerary', 'La guida compone itinerari tra Salerno, Costiera, mare, cultura e cibo secondo il tuo ritmo.', 'The guide builds itineraries across Salerno, the Coast, sea, culture and food at your own pace.']]]
  ];
  let active = null;
  const en = () => document.documentElement.lang === 'en';
  const t = (it, english) => en() ? english : it;
  function render(focus) {
    const item = categories.find(c => c[0] === active);
    root.innerHTML = `
      <span class="guide-label">${t('Anteprima', 'Preview')}</span>
      <p class="guide-demo-notice">${t('Solo un piccolo assaggio della nostra guida: pochi consigli scelti, il resto è per gli ospiti.', 'Just a small taste of our guide: a few selected tips, the rest is for our guests.')}</p>
      ${item ? `
        <button class="guide-demo-back" type="button"><span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>${t('Torna al menu', 'Back to menu')}</button>
        <h3 class="guide-demo-title" tabindex="-1">${item[en() ? 3 : 2]}</h3>
        <p class="guide-demo-intro">${t('Tre assaggi dalla guida. Il resto è nella guida completa.', 'Three teasers from the guide. The rest is in the full guide.')}</p>
        <div class="guide-demo-cards">${item[4].map(c => `
          <article class="guide-demo-card"><span class="guide-demo-meta">${c[en() ? 2 : 1]}</span><h4>${c[0]}</h4><p>${c[en() ? 4 : 3]}</p></article>
        `).join('')}</div>
        <div class="guide-demo-locked" aria-hidden="true"><span></span><span></span></div>
      ` : `
        <h3 class="guide-demo-title" tabindex="-1">${t('Il tuo soggiorno', 'Your stay')}</h3>
        <p class="guide-demo-intro">${t('Scegli una sezione e scopri qualche assaggio.', 'Pick a section and get a taste.')}</p>
        <div class="guide-preview-grid">${categories.map(c => `
          <button class="guide-demo-category" type="button" data-guide-category="${c[0]}"><span class="material-symbols-outlined" aria-hidden="true">${c[1]}</span><strong>${c[en() ? 3 : 2]}</strong><small>${t('3 assaggi', '3 teasers')} <span aria-hidden="true">↗</span></small></button>
        `).join('')}</div>
      `}
      <div class="locked-tip"><span class="material-symbols-outlined" aria-hidden="true">lock</span><p>${item ? t('…e tanti altri consigli nella guida completa, inviata agli ospiti.', '…and many more tips in the full guide, sent to our guests.') : t('La guida completa con tutti i nostri consigli viene inviata agli ospiti.', 'The full guide with all our tips is sent to our guests.')}</p></div>`;
    root.scrollTop = 0;
    if (focus === 'title') root.querySelector('h3').focus({ preventScroll: true });
    else if (focus) root.querySelector('[data-guide-category="' + focus + '"]')?.focus({ preventScroll: true });
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-guide-category], .guide-demo-back');
    if (!button) return;
    const previous = active;
    active = button.dataset.guideCategory || null;
    render(active ? 'title' : previous);
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) {
      event.preventDefault(); event.stopPropagation();
      const previous = active; active = null; render(previous);
    }
  });
  const dialog = document.getElementById('guideDialog');
  const openGuide = category => {
    active = category;
    dialog.showModal();
    render('title');
  };
  document.getElementById('guideExplore')?.addEventListener('click', () => openGuide(null));
  document.querySelectorAll('[data-guide-open]').forEach(button => button.addEventListener('click', () => openGuide(button.dataset.guideOpen)));
  document.getElementById('guideClose')?.addEventListener('click', () => dialog.close());
  new MutationObserver(() => render()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
