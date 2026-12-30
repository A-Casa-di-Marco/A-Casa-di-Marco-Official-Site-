const CALENDAR_IDS = [
  '588a4f942fe35cbce8f772b0f7f8a222a0e6937a612caf9bcddc54acd20fa15e@group.calendar.google.com',
  '2ej5djp7hrd38ln3d5o999lneqlvo233@import.calendar.google.com',
  'oiu6r63i5qkfoptg487ard36jglc0s4d@import.calendar.google.com'
];

const TIMEZONE = 'Europe/Rome';

// "Le 100 chiavi di casa": per aggiungerne, aumenta questo numero e ripubblica.
const CHIAVI_TOTALI = 100;

function doGet(e) {
  if (e && e.parameter && e.parameter.chiave) return rispostaChiave(e.parameter);

  const callback = e && e.parameter && e.parameter.callback ? e.parameter.callback : 'handleAvailability';
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const end = new Date(today);
  end.setMonth(end.getMonth() + 24);

  const occupied = {};

  CALENDAR_IDS.forEach(function(calendarId) {
    const calendar = CalendarApp.getCalendarById(calendarId);
    if (!calendar) return;

    const events = calendar.getEvents(today, end);

    events.forEach(function(event) {
      const start = new Date(event.getStartTime());
      const finish = new Date(event.getEndTime());

      start.setHours(0, 0, 0, 0);
      finish.setHours(0, 0, 0, 0);

      if (finish <= start) {
        finish.setDate(start.getDate() + 1);
      }

      for (let d = new Date(start); d < finish; d.setDate(d.getDate() + 1)) {
        occupied[Utilities.formatDate(d, TIMEZONE, 'yyyy-MM-dd')] = true;
      }
    });
  });

  const data = {
    updatedAt: Utilities.formatDate(new Date(), TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss"),
    occupied: Object.keys(occupied).sort()
  };

  return ContentService
    .createTextOutput(callback + '(' + JSON.stringify(data) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

/* ---------- Contatore delle chiavi ----------
   ?chiave=stato            quante chiavi restano (non ne assegna)
   ?chiave=prendi&id=...    assegna la prossima; lo stesso dispositivo riceve sempre lo stesso numero */
function rispostaChiave(p) {
  const callback = /^[A-Za-z_]\w{0,60}$/.test(p.callback || '') ? p.callback : 'handleChiave';
  let dati;
  try {
    dati = p.chiave === 'prendi' ? prendiChiave(p.id) : statoChiavi();
  } catch (err) {
    dati = { errore: true };
  }
  return ContentService
    .createTextOutput(callback + '(' + JSON.stringify(dati) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function statoChiavi() {
  const date = Number(PropertiesService.getScriptProperties().getProperty('chiavi_date')) || 0;
  return { totale: CHIAVI_TOTALI, rimaste: Math.max(0, CHIAVI_TOTALI - date) };
}

function prendiChiave(id) {
  if (!/^[\w-]{8,64}$/.test(id || '')) return { errore: true };
  const lock = LockService.getScriptLock();
  lock.waitLock(8000); // uno alla volta: due persone non ricevono mai lo stesso numero
  try {
    const memoria = PropertiesService.getScriptProperties();
    const gia = Number(memoria.getProperty('chiave_' + id));
    if (gia) return { totale: CHIAVI_TOTALI, numero: gia };
    const numero = (Number(memoria.getProperty('chiavi_date')) || 0) + 1;
    if (numero > CHIAVI_TOTALI) return { totale: CHIAVI_TOTALI, numero: null };
    const nuove = { chiavi_date: String(numero) };
    nuove['chiave_' + id] = String(numero);
    memoria.setProperties(nuove);
    return { totale: CHIAVI_TOTALI, numero: numero };
  } finally {
    lock.releaseLock();
  }
}

// Da eseguire a mano dall'editor, una volta sola, subito prima del lancio: cancella le chiavi di prova.
function azzeraChiavi() {
  const memoria = PropertiesService.getScriptProperties();
  memoria.getKeys().forEach(function(k) {
    if (k === 'chiavi_date' || k.indexOf('chiave_') === 0) memoria.deleteProperty(k);
  });
}
