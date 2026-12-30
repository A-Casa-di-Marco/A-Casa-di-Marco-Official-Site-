// Esegue google-apps-script.js con i servizi di Google simulati. Avviato da solo fa da contatore locale:
// node tests/servizio-finto.js 4175 [chiavi già date] → index.html?chiave&contatore=http://127.0.0.1:4175/
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');

function servizio(date = 0) {
  const memoria = date ? { chiavi_date: String(date) } : {};
  const evento = { getStartTime: () => new Date(2027, 0, 10), getEndTime: () => new Date(2027, 0, 12) };
  const contesto = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => memoria[k] ?? null, setProperties: (o) => { Object.assign(memoria, o); }, getKeys: () => Object.keys(memoria), deleteProperty: (k) => { delete memoria[k]; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: (testo) => ({ testo, setMimeType() { return this; } }) },
    CalendarApp: { getCalendarById: () => ({ getEvents: () => [evento] }) },
    Utilities: { formatDate: (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../google-apps-script.js'), 'utf8'), contesto);
  const grezza = (parameter) => contesto.doGet({ parameter }).testo;
  return { contesto, grezza, chiama: (p) => JSON.parse(grezza(p).replace(/^\w+\(|\);$/g, '')) };
}
module.exports = { servizio };

if (require.main === module) {
  const s = servizio(Number(process.argv[3]) || 0);
  require('node:http').createServer((q, r) => {
    const p = Object.fromEntries(new URL(q.url, 'http://x').searchParams);
    setTimeout(() => { r.setHeader('Content-Type', 'text/javascript'); r.end(s.grezza(p)); }, 700); // lento come quello vero
  }).listen(Number(process.argv[2]), '127.0.0.1');
}
