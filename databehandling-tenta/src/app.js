/* ===================== Grund ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KEY = 'databehandling-tenta-v1';
const store = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { s = {}; }
  s.done ||= {}; s.quiz ||= {}; s.exams ||= {};
  return { s, save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } } };
})();
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800); }
function copyText(txt) {
  try { navigator.clipboard.writeText(txt).then(() => toast('Kopierat'), () => toast('Kunde inte kopiera – markera och kopiera manuellt')); }
  catch (e) { toast('Kunde inte kopiera'); }
}

/* ===================== Gym-databasen (provtenta C) ===================== */
DATA.gym = {
  members: [
    { member_id: 1, first_name: 'Maja', last_name: 'Ek', email: 'maja.ek@example.com', joined_date: '2026-01-10' },
    { member_id: 2, first_name: 'Ali', last_name: 'Nur', email: 'ali.nur@example.com', joined_date: '2026-02-03' },
    { member_id: 3, first_name: 'Sofia', last_name: 'Berg', email: 'sofia.berg@example.com', joined_date: '2026-03-15' },
    { member_id: 4, first_name: 'Jonas', last_name: 'Lund', email: 'jonas.lund@example.com', joined_date: '2026-05-20' },
    { member_id: 5, first_name: 'Elsa', last_name: 'Holm', email: 'elsa.holm@example.com', joined_date: '2026-09-01' },
    { member_id: 6, first_name: 'Omar', last_name: 'Said', email: 'omar.said@example.com', joined_date: '2026-11-30' }],
  trainers: [
    { trainer_id: 1, name: 'Kim Ström' }, { trainer_id: 2, name: 'Alex Varg' }, { trainer_id: 3, name: 'Robin Dal' }, { trainer_id: 4, name: 'Sam Lind' }],
  classes: [
    { class_id: 10, name: 'Spinning', trainer_id: 1, class_date: '2026-12-01', capacity: 3 },
    { class_id: 11, name: 'Yoga', trainer_id: 2, class_date: '2026-12-01', capacity: 10 },
    { class_id: 12, name: 'Spinning', trainer_id: 1, class_date: '2026-12-03', capacity: 3 },
    { class_id: 13, name: 'Styrka', trainer_id: 3, class_date: '2026-12-04', capacity: 8 },
    { class_id: 14, name: 'Yoga', trainer_id: 2, class_date: '2026-12-08', capacity: 10 },
    { class_id: 15, name: 'Pilates', trainer_id: 2, class_date: '2026-12-10', capacity: 6 }],
  bookings: [
    { booking_id: 100, member_id: 1, class_id: 10, booked_at: '2026-11-28', status: 'attended' },
    { booking_id: 101, member_id: 2, class_id: 10, booked_at: '2026-11-29', status: 'attended' },
    { booking_id: 102, member_id: 3, class_id: 10, booked_at: '2026-11-29', status: 'cancelled' },
    { booking_id: 103, member_id: 1, class_id: 11, booked_at: '2026-11-30', status: 'attended' },
    { booking_id: 104, member_id: 4, class_id: 11, booked_at: '2026-11-30', status: 'attended' },
    { booking_id: 105, member_id: 1, class_id: 12, booked_at: '2026-12-01', status: 'attended' },
    { booking_id: 106, member_id: 2, class_id: 12, booked_at: '2026-12-01', status: 'cancelled' },
    { booking_id: 107, member_id: 3, class_id: 12, booked_at: '2026-12-02', status: 'attended' },
    { booking_id: 108, member_id: 5, class_id: 13, booked_at: '2026-12-02', status: 'attended' },
    { booking_id: 109, member_id: 1, class_id: 13, booked_at: '2026-12-03', status: 'attended' },
    { booking_id: 110, member_id: 2, class_id: 14, booked_at: '2026-12-05', status: 'booked' },
    { booking_id: 111, member_id: 4, class_id: 14, booked_at: '2026-12-06', status: 'booked' },
    { booking_id: 112, member_id: 1, class_id: 14, booked_at: '2026-12-07', status: 'booked' }]
};

/* ===================== SQL-motor ===================== */
const SCHEMA = {
  webshop: {
    customers: ['customer_id PK', 'first_name', 'last_name', 'email UQ', 'created_at'],
    categories: ['category_id PK', 'name UQ'],
    products: ['product_id PK', 'category_id FK→categories', 'name', 'description', 'price', 'stock_quantity'],
    orders: ['order_id PK', 'customer_id FK→customers', 'order_date', 'status'],
    order_items: ['order_id PK, FK→orders', 'product_id PK, FK→products', 'quantity', 'unit_price']
  },
  bibliotek: {
    borrowers: ['borrower_id PK', 'first_name', 'last_name', 'email UQ'],
    titles: ['title_id PK', 'title', 'author', 'published_year'],
    copies: ['copy_id PK', 'title_id FK→titles', 'shelf_code UQ'],
    loans: ['loan_id PK', 'borrower_id FK→borrowers', 'copy_id FK→copies', 'loan_date', 'due_date', 'returned_date']
  },
  gym: {
    members: ['member_id PK', 'first_name', 'last_name', 'email UQ', 'joined_date'],
    trainers: ['trainer_id PK', 'name'],
    classes: ['class_id PK', 'name', 'trainer_id FK→trainers', 'class_date', 'capacity'],
    bookings: ['booking_id PK', 'member_id FK→members', 'class_id FK→classes', 'booked_at', 'status']
  }
};
let sqlReady = false;
function initSQL() {
  if (sqlReady) return true;
  if (typeof alasql === 'undefined') return false;
  for (const db of Object.keys(SCHEMA)) {
    alasql('CREATE DATABASE IF NOT EXISTS ' + db); alasql('USE ' + db);
    for (const t of Object.keys(SCHEMA[db])) {
      const cols = SCHEMA[db][t].map(c => c.split(' ')[0]);
      alasql(`CREATE TABLE ${t} (${cols.join(',')})`);
      alasql.tables[t].data = DATA[db][t].map(r => ({ ...r }));
    }
  }
  // alasql:s MIN/MAX räknar bara tal. LEAST_/GREATEST_ fungerar som i MySQL även för datum och text.
  const pick = better => (v, acc, stage) => {
    if (stage === 1) return v == null ? undefined : v;
    if (stage === 2) return v == null || (acc !== undefined && !better(v, acc)) ? acc : v;
    return acc === undefined ? null : acc;
  };
  alasql.aggr.LEAST_ = pick((a, b) => a < b);
  alasql.aggr.GREATEST_ = pick((a, b) => a > b);
  sqlReady = true; return true;
}
const RESERVED = ['total', 'count', 'sum', 'avg', 'min', 'max', 'value', 'values', 'key', 'top', 'index', 'level', 'user', 'number', 'date', 'time', 'first', 'last', 'all', 'year', 'month', 'day', 'title', 'status', 'name', 'type', 'description'];
function prepSQL(sql) {
  // ta bort kommentarer utanför strängar och sista semikolon
  let out = '', i = 0, inStr = null;
  while (i < sql.length) {
    const c = sql[i];
    if (inStr) { out += c; if (c === inStr) { if (sql[i + 1] === inStr) { out += sql[++i]; } else inStr = null; } i++; continue; }
    if (c === "'" || c === '"') { inStr = c; out += c; i++; continue; }
    if (c === '-' && sql[i + 1] === '-') { while (i < sql.length && sql[i] !== '\n') i++; continue; }
    if (c === '#') { while (i < sql.length && sql[i] !== '\n') i++; continue; }
    out += c; i++;
  }
  const stmts = out.split(';').map(s => s.trim()).filter(Boolean);
  return stmts;
}
function quoteAliases(s) {
  const aliases = new Set();
  s.replace(/\bAS\s+([A-Za-z_][A-Za-z0-9_]*)/gi, (m, a) => { if (RESERVED.includes(a.toLowerCase())) aliases.add(a); return m; });
  if (!aliases.size) return s;
  // byt hela ord utanför strängar, inte följda av ( eller . och inte föregångna av .
  return s.split(/('(?:[^']|'')*')/).map((part, k) => k % 2 ? part :
    part.replace(/(^|[^.\w`])([A-Za-z_]\w*)(?![\w(`.])/g, (m, pre, w) => aliases.has(w) ? pre + '`' + w + '`' : m)).join('');
}
// MIN( → LEAST_( och MAX( → GREATEST_( utanför strängar; kolumnnamnen byts tillbaka efteråt
const swapMinMax = s => s.split(/('(?:[^']|'')*')/).map((part, k) => k % 2 ? part :
  part.replace(/\bMIN\s*\(/gi, 'LEAST_(').replace(/\bMAX\s*\(/gi, 'GREATEST_(')).join('');
const unswapKey = k => k.replace(/LEAST_\(/g, 'MIN(').replace(/GREATEST_\(/g, 'MAX(');
function runSQL(db, sql) {
  if (!initSQL()) throw new Error('SQL-motorn kunde inte laddas.');
  const stmts = prepSQL(sql);
  if (!stmts.length) throw new Error('Skriv en SQL-fråga först.');
  let res = null;
  alasql('USE ' + db);
  for (const st of stmts) {
    if (!/^(SELECT|WITH)\b/i.test(st)) throw new Error('Labbet kör bara SELECT-frågor (data ska vara oförändrad för alla övningar). Sats: ' + st.slice(0, 40) + '…');
    try { res = alasql(swapMinMax(quoteAliases(st))); }
    catch (e) { throw new Error(translateErr(String(e.message || e), st)); }
  }
  if (Array.isArray(res)) res = res.map(r => r && typeof r === 'object' ?
    Object.fromEntries(Object.entries(r).map(([k, v]) => [unswapKey(k), v])) : r);
  return res;
}
function translateErr(m, st) {
  if (/Parse error/i.test(m)) {
    const near = (m.match(/\n(.*)\n-*\^/) || [])[1] || '';
    return 'Syntaxfel nära: ' + near.trim() + '  — kontrollera kommatecken, citattecken, nyckelordens ordning (SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY) och att parenteser är stängda.';
  }
  if (/Table .* does not exist|Cannot read prop/i.test(m)) return 'Okänd tabell eller kolumn. Kontrollera namnen i schemat till vänster och att du valt rätt databas. (' + m + ')';
  return m;
}
function fmtVal(v) {
  if (v === null || v === undefined) return '<td class="null">NULL</td>';
  if (typeof v === 'number') return '<td class="n">' + esc(Number.isInteger(v) ? v : Math.round(v * 100) / 100) + '</td>';
  return '<td>' + esc(v) + '</td>';
}
function tableHTML(rows, max = 200) {
  if (!Array.isArray(rows)) return '<p>' + esc(JSON.stringify(rows)) + '</p>';
  if (!rows.length) return '<p style="padding:10px">0 rader.</p>';
  const cols = Object.keys(rows[0]);
  return '<table class="data"><thead><tr>' + cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.slice(0, max).map(r => '<tr>' + cols.map(c => fmtVal(r[c])).join('') + '</tr>').join('') + '</tbody></table>' +
    (rows.length > max ? `<p style="padding:8px">… visar ${max} av ${rows.length} rader.</p>` : '');
}
function normRows(rows) {
  return rows.map(r => Object.values(r).map(v => v === undefined || v === null ? 'NULL' : typeof v === 'number' ? (Math.round(v * 100) / 100).toFixed(2) : String(v).trim()).sort().join('|'));
}
function sameResult(a, b, ordered) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  if (a.length && Object.keys(a[0]).length !== Object.keys(b[0]).length) return false;
  let x = normRows(a), y = normRows(b);
  if (!ordered) { x = x.sort(); y = y.sort(); }
  return x.every((v, i) => v === y[i]);
}

/* ===================== Syntaxfärg ===================== */
const KW = {
  sql: /^(SELECT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|AS|JOIN|INNER|LEFT|RIGHT|ON|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|COUNT|SUM|AVG|MIN|MAX|DISTINCT|BETWEEN|LIKE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DATABASE|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|CHECK|DEFAULT|AUTO_INCREMENT|INT|VARCHAR|DECIMAL|DATE|TEXT|SMALLINT|DATETIME|CONSTRAINT|DROP|USE|SHOW|TABLES|EXISTS|IF|CASE|WHEN|THEN|ELSE|END|ROUND|ENGINE)$/i,
  python: /^(def|class|return|if|else|elif|for|in|while|with|as|import|from|try|except|raise|pass|None|True|False|and|or|not|is|lambda|assert|self)$/,
  js: /^(db|true|false|null)$/, json: /^(true|false|null)$/
};
function highlight(code, lang) {
  const kw = KW[lang] || KW.sql;
  const comment = lang === 'python' ? '#[^\\n]*' : lang === 'js' ? '\\/\\/[^\\n]*' : '--[^\\n]*';
  const re = new RegExp(`(${comment})|('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_][A-Za-z0-9_]*)|([\\s\\S])`, 'g');
  let out = '', m;
  while ((m = re.exec(code))) {
    if (m[1]) out += '<span class="com">' + esc(m[1]) + '</span>';
    else if (m[2]) out += '<span class="str">' + esc(m[2]) + '</span>';
    else if (m[3]) out += '<span class="num">' + m[3] + '</span>';
    else if (m[4]) out += kw.test(m[4]) ? '<span class="kw">' + m[4] + '</span>' : m[4];
    else out += esc(m[5]);
  }
  return out;
}
function enhanceCode(root = document) {
  for (const pre of $$('pre.code:not([data-done])', root)) {
    pre.dataset.done = 1;
    const raw = pre.textContent, lang = pre.dataset.lang || 'sql';
    pre.innerHTML = highlight(raw, lang);
    const wrap = document.createElement('div'); wrap.className = 'codewrap';
    pre.replaceWith(wrap); wrap.appendChild(pre);
    const bar = document.createElement('div'); bar.className = 'codebar';
    bar.innerHTML = '<button type="button" class="cp">Kopiera</button>' + (pre.dataset.db ? '<button type="button" class="run">Kör ▶</button><button type="button" class="lab">Till labbet</button>' : '');
    wrap.prepend(bar);
    bar.querySelector('.cp').onclick = () => copyText(raw);
    if (pre.dataset.db) {
      bar.querySelector('.run').onclick = () => {
        let box = wrap.querySelector('.inlineres');
        if (!box) { box = document.createElement('div'); box.className = 'inlineres sqlout'; wrap.appendChild(box); }
        const sels = prepSQL(raw).filter(s => /^SELECT/i.test(s));
        try { box.innerHTML = sels.map(s => tableHTML(runSQL(pre.dataset.db, s), 60)).join(''); }
        catch (e) { box.innerHTML = '<p class="sqlmsg err" style="padding:10px">' + esc(e.message) + '</p>'; }
      };
      bar.querySelector('.lab').onclick = () => openInLab(pre.dataset.db, raw);
    }
  }
}

/* ===================== Avsnitt, navigering, framsteg ===================== */
const topics = $$('.topic');
const BLOCKS = [['karna', 'Kärna'], ['pseudo', 'Pseudokod'], ['exempel', 'Exempel'], ['projekt', 'Ditt projekt'], ['fallor', 'Fällor'], ['tenta', 'Tentafråga'], ['mer', 'Fördjupning']];
function readMin(t) {
  const more = $('details.more', t); const all = t.textContent.split(/\s+/).length; const m = more ? more.textContent.split(/\s+/).length : 0;
  return Math.max(2, Math.round((all - m) / 160));
}
function buildTopics() {
  topics.forEach((t, i) => {
    t.dataset.min = readMin(t);
    const h2 = $('h2', t);
    const prev = topics[i - 1], next = topics[i + 1];
    const head = document.createElement('div'); head.className = 'thead';
    head.innerHTML = `<span class="day">${esc(t.dataset.day)}</span><span>Avsnitt ${i + 1} av ${topics.length} · ≈ ${t.dataset.min} min</span><span class="tnav">${prev ? `<a href="#${prev.id}" title="${esc(prev.dataset.title)}" aria-label="Föregående avsnitt">←</a>` : ''}<a href="#oversikt" title="Översikt" aria-label="Översikt">☰</a>${next ? `<a href="#${next.id}" title="${esc(next.dataset.title)}" aria-label="Nästa avsnitt">→</a>` : ''}</span>`;
    t.insertBefore(head, h2);
    const mt = document.createElement('nav'); mt.className = 'minitoc'; mt.setAttribute('aria-label', 'I avsnittet');
    BLOCKS.forEach(([k, label]) => { const el = document.getElementById(t.id + '-' + k); if (el) mt.insertAdjacentHTML('beforeend', `<a href="#${t.id}" data-scroll="${el.id}">${label}</a>`); });
    h2.after(mt);
    const foot = document.createElement('div'); foot.className = 'topicfoot';
    foot.innerHTML = `<button class="btn done" data-id="${t.id}">Markera som klar</button>
      ${next ? `<a class="btn primary" href="#${next.id}">Nästa: ${esc(next.dataset.title)} →</a>` : '<a class="btn primary" href="#tenta">Till tentamen →</a>'}`;
    t.appendChild(foot);
  });
  $('#tocList').innerHTML = topics.map((t, i) => `<li><a href="#${t.id}" data-id="${t.id}"><span class="num">${i + 1}</span><span>${esc(t.dataset.title)}<small>${esc(t.dataset.day.split('·')[0])}· ${t.dataset.min} min</small></span><span class="chk"></span></a></li>`).join('');
  buildOverview();
}
const OVERVIEW = {
  'databas-sql': 'Databas = datan (webshop). DBMS = MySQL Server. Klient = DBeaver. SQL: SELECT läser, INSERT/UPDATE/DELETE ändrar, CREATE/DROP ändrar strukturen.',
  'modellering': 'Entitet → tabell, attribut → kolumn. PK identifierar, FK kopplar. 1:N → FK på N-sidan. N:M → kopplingstabell med två FK. unit_price ≠ price.',
  'where': 'WHERE filtrerar rader. BETWEEN är inklusive. LIKE med % och _. IS NULL, aldrig = NULL. AND binder hårdare än OR. ORDER BY … DESC.',
  'normalisering': 'Anomalier: update, insertion, deletion. 1NF atomärt. 2NF inget delberoende (sammansatt nyckel). 3NF inget transitivt beroende. Behåll FK.',
  'implementera': 'CREATE TABLE med datatyper och constraints. Föräldrar först. Felkoder: 1062 dubblett, 1048 NULL, 1452 FK saknas, 1451 FK används, 3819 CHECK.',
  'join': 'JOIN … ON fk = pk. INNER = bara matchningar, en rad per matchning. LEFT = alla från vänster, NULL utan matchning. LEFT + IS NULL = "aldrig".',
  'gruppering': 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY. COUNT(*) räknar rader, COUNT(kol) icke-NULL. Gruppvillkor i HAVING.',
  'python-mysql': 'connection + cursor. execute(sql, (v,)) med %s mot SQL-injektion. fetchone → rad eller None. commit bekräftar, rollback ångrar. ACID.',
  'orm': 'Mapped/mapped_column, ForeignKey = id, relationship = objekt. session.get → objekt/None. flush skickar, commit bekräftar. begin(): undantag → rollback.',
  'arkitektur': 'UI läser/visar · Service samordnar · Domän = regler · Repository = dataåtkomst · MySQL = lagring. Repositoryt skickas in som argument (DI).',
  'testning': 'pytest: test_*.py, AAA. Gränsvärden på båda sidor. pytest.raises + assert efter blocket. Många enhetstester (fake), färre integrationstester.',
  'nosql': 'Dokument (MongoDB): bädda in det som läses ihop, referera delat. Redis: nyckel–värde, TTL, cache-aside, sessioner. Graf: relationer i flera steg.',
  'bigquery': 'OLTP = drift i MySQL. OLAP = analys av historik i BigQuery. Projekt → dataset → tabell. Samma SQL-tänk: JOIN, GROUP BY, SUM.',
  'projektet': 'borrowers, titles, copies, loans. returned_date NULL = aktivt lån. Regler: 1–30 dagar, ett aktivt lån per exemplar, historik stoppar borttagning.',
  'algoritmer': 'Metoderna för de stora uppgifterna: analysera en databas, skriv SQL från ett behov, normalisera, följ en transaktion, designa tester, välj lagring.'
};
function buildOverview() {
  $('#ovList').innerHTML = topics.map((t, i) => `<li data-id="${t.id}"><a class="ovmain" href="#${t.id}"><span class="num">${i + 1}</span><span><b>${esc(t.dataset.title)}</b><small>${esc(t.dataset.day.split('·')[0])}· ${t.dataset.min} min</small><span class="ovtxt">${esc(OVERVIEW[t.id] || '')}</span></span></a><span class="ovact"><span class="chk"></span><button type="button" class="btn small practice" data-topic="${t.dataset.tag}">Öva</button></span></li>`).join('');
}
function refreshProgress() {
  const n = topics.filter(t => store.s.done[t.id]).length;
  $('#progTxt').textContent = `${n}/${topics.length} klara`;
  $('#progBar').style.width = (100 * n / topics.length) + '%';
  $$('#tocList a').forEach(a => { a.querySelector('.chk').textContent = store.s.done[a.dataset.id] ? '✓' : ''; });
  $$('#ovList li').forEach(li => { const d = !!store.s.done[li.dataset.id]; li.classList.toggle('done', d); li.querySelector('.chk').textContent = d ? '✓' : ''; });
  const left = topics.reduce((a, t) => a + (store.s.done[t.id] ? 0 : +t.dataset.min), 0);
  $('#ovLeft').textContent = n === topics.length ? 'Alla avsnitt är klara – gör en provtenta!' : `${topics.length - n} avsnitt kvar · ≈ ${left} min läsning`;
  $$('.done[data-id]').forEach(b => { const on = !!store.s.done[b.dataset.id]; b.classList.toggle('on', on); b.textContent = on ? '✓ Klar' : 'Markera som klar'; });
  const first = topics.find(t => !store.s.done[t.id]);
  const rb = $('#resumeBtn');
  if (store.s.last && $('#' + store.s.last)) { const t = $('#' + store.s.last); rb.href = '#' + t.id; rb.textContent = 'Fortsätt: ' + t.dataset.title; }
  else if (first && n) { rb.href = '#' + first.id; rb.textContent = 'Fortsätt: ' + first.dataset.title; }
}
let pendingScroll = null;
function route() {
  let id = (location.hash || '#start').slice(1); if (id === 'fusklapp') id = 'oversikt';
  const el = document.getElementById(id);
  const target = el && (el.classList.contains('view') || el.classList.contains('topic')) ? el : $('#start');
  $$('.view.show,.topic.show').forEach(v => v.classList.remove('show'));
  target.classList.add('show');
  const isTopic = target.classList.contains('topic');
  if (isTopic) { store.s.last = target.id; store.save(); }
  $$('#tocList a').forEach(a => a.classList.toggle('on', a.dataset.id === target.id));
  const navKey = isTopic ? 'oversikt' : target.id;
  $$('.mainnav a').forEach(a => a.classList.toggle('on', a.dataset.nav === navKey));
  document.title = (isTopic ? target.dataset.title : ({ start: 'Start', quiz: 'Quiz', sql: 'SQL-labb', tenta: 'Tentamen', oversikt: 'Översikt', ordlista: 'Ordlista' }[target.id] || '')) + ' · Databehandling';
  $('#toc').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false');
  if (pendingScroll) { const s = document.getElementById(pendingScroll); pendingScroll = null; if (s) { const d = s.closest('details'); if (d) d.open = true; } if (s) setTimeout(() => s.scrollIntoView({ block: 'start' }), 30); }
  else window.scrollTo(0, 0);
  if (target.id === 'quiz') Quiz.ensure();
  if (target.id === 'sql') Lab.ensure();
  if (target.id === 'tenta') Exam.ensure();
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-scroll]');
  if (a) { pendingScroll = a.dataset.scroll; if (location.hash === a.getAttribute('href')) { e.preventDefault(); route(); } }
  const d = e.target.closest('.done[data-id]');
  if (d) { store.s.done[d.dataset.id] = !store.s.done[d.dataset.id]; store.save(); refreshProgress(); if (store.s.done[d.dataset.id]) toast('Bra! Avsnittet är markerat som klart.'); }
  const p = e.target.closest('.practice');
  if (p) { Quiz.only(p.dataset.topic); location.hash = '#quiz'; }
  const l = e.target.closest('[data-load]');
  if (l) { e.preventDefault(); const ex = LAB_EXAMPLES.flatMap(g => g.items.map(it => ({ ...it, db: g.db }))).find(x => x.id === l.dataset.load); if (ex) openInLab(ex.db, ex.sql); }
});
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select')) return;
  const cur = topics.findIndex(t => t.classList.contains('show'));
  if (cur < 0) return;
  if (e.key === 'ArrowRight' && topics[cur + 1]) location.hash = '#' + topics[cur + 1].id;
  if (e.key === 'ArrowLeft' && topics[cur - 1]) location.hash = '#' + topics[cur - 1].id;
});
$('#menuBtn').onclick = () => { const o = $('#toc').classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', String(o)); };

/* ===================== Sök ===================== */
let searchIndex = [];
function buildSearch() {
  const lab = id => (BLOCKS.find(b => id.endsWith('-' + b[0])) || [0, ''])[1];
  for (const t of topics) {
    for (const el of t.children) {
      if (el.tagName === 'DETAILS') {
        let cur = { id: t.id, title: t.dataset.title, sub: 'Fördjupning', anchor: el.id, text: '' };
        for (const c of el.children) {
          if (c.tagName === 'H3') { searchIndex.push(cur); c.id ||= t.id + '-h' + searchIndex.length; cur = { id: t.id, title: t.dataset.title, sub: 'Fördjupning · ' + c.textContent, anchor: c.id, text: '' }; }
          else cur.text += ' ' + c.textContent;
        }
        searchIndex.push(cur);
      } else if (el.id) searchIndex.push({ id: t.id, title: t.dataset.title, sub: lab(el.id), anchor: el.id, text: el.textContent });
    }
  }
  searchIndex.push({ id: 'oversikt', title: 'Översikt', sub: '', anchor: null, text: $('#oversikt').textContent });
  searchIndex.push({ id: 'ordlista', title: 'Ordlista', sub: '', anchor: null, text: GLOSS.map(g => g.join(' ')).join(' ') });
}
$('#search').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase(), box = $('#searchRes');
  if (q.length < 2) { box.hidden = true; return; }
  const hits = searchIndex.map(s => ({ s, i: (s.sub + ' ' + s.text).toLowerCase().indexOf(q), h: s.sub.toLowerCase().includes(q) })).filter(x => x.i >= 0).sort((a, b) => b.h - a.h).slice(0, 12);
  box.hidden = false;
  box.innerHTML = hits.length ? hits.map(({ s, i }) => {
    const full = (s.sub + ' ' + s.text).replace(/\s+/g, ' '); const k = full.toLowerCase().indexOf(q);
    const snip = full.slice(Math.max(0, k - 50), k + 80);
    return `<a href="#${s.id}" ${s.anchor ? `data-scroll="${s.anchor}"` : ''}><b>${esc(s.title)}</b>${s.sub ? ' · ' + esc(s.sub) : ''}<small>…${esc(snip).replace(new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), m => '<mark>' + m + '</mark>')}…</small></a>`;
  }).join('') : '<p style="padding:8px">Inga träffar.</p>';
});
$('#searchRes').addEventListener('click', e => { if (e.target.closest('a')) { $('#searchRes').hidden = true; $('#search').value = ''; } });
document.addEventListener('click', e => { if (!e.target.closest('.search')) $('#searchRes').hidden = true; });

/* ===================== Start ===================== */
function buildStart() {
  const today = new Date(); const d0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = to => Math.round((to - d0) / 864e5);
  const ex = days(new Date(2026, 11, 18)), pr = days(new Date(2026, 11, 16));
  const cells = [];
  if (ex > 0) cells.push(`<div><b>${ex}</b><span>${ex === 1 ? 'dag' : 'dagar'} till tentan 18/12</span></div>`); else if (ex === 0) cells.push('<div><b>Idag</b><span>tentamen – lycka till</span></div>');
  if (pr > 0) cells.push(`<div><b>${pr}</b><span>${pr === 1 ? 'dag' : 'dagar'} till projektinlämning 16/12</span></div>`);
  cells.push(`<div><b>${topics.length}</b><span>avsnitt · ca ${topics.reduce((s, t) => s + +t.dataset.min, 0)} min</span></div>`);
  $('#countdown').innerHTML = cells.join('');
  const pts = [4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 10, 10, 10];
  $('#pbar').innerHTML = pts.map((p, i) => `<div class="${i >= 15 ? 'big' : ''}"><b>${p}p</b><i style="height:${p * 7}%"></i><span>${i + 1}</span></div>`).join('');
}

/* ===================== Ordlista ===================== */
const GLOSS = [
  ['Databas', 'database', 'Organiserad data som kan sparas, hittas, ändras och användas.'], ['Databashanteringssystem', 'DBMS', 'Programmet som hanterar databasen, t.ex. MySQL Server.'], ['Klient', 'client', 'Program där SQL skrivs och resultat visas, t.ex. DBeaver.'],
  ['Tabell / rad / kolumn / cell', 'table / row / column / cell', 'Hela samlingen / en post / en egenskap / ett värde.'], ['Entitet(styp)', 'entity (type)', 'Sak verksamheten måste minnas, blir oftast en tabell.'], ['Förekomst', 'instance / occurrence', 'En konkret entitet, t.ex. produkt 101.'], ['Attribut', 'attribute', 'Egenskap hos en entitet.'],
  ['Primärnyckel', 'primary key (PK)', 'Identifierar en rad unikt, aldrig NULL.'], ['Främmande nyckel', 'foreign key (FK)', 'Kolumn som refererar till en PK i annan tabell.'], ['Sammansatt nyckel', 'composite key', 'PK av flera kolumner, t.ex. (order_id, product_id).'], ['Kandidatnyckel', 'candidate key', 'Kolumn(er) som också vore unik(a), t.ex. email.'],
  ['Kardinalitet', 'cardinality', 'Hur många förekomster som kan kopplas: 1:1, 1:N, N:M.'], ['Kopplingstabell', 'junction / associative entity', 'Tabell som löser N:M med två FK.'], ['Samband', 'relationship', 'Hur entiteter hör ihop.'],
  ['Funktionellt beroende', 'functional dependency', 'X → Y: samma X ger alltid samma Y.'], ['Transitivt beroende', 'transitive dependency', 'Nyckel → icke-nyckel → icke-nyckel; tillåts inte i 3NF.'], ['Delberoende', 'partial dependency', 'Beroende av en del av en sammansatt nyckel; tillåts inte i 2NF.'], ['Atomärt värde', 'atomic value', 'Ett enda, odelbart värde per cell (1NF).'],
  ['Uppdateringsanomali', 'update anomaly', 'Samma fakta på flera rader måste ändras överallt.'], ['Införingsanomali', 'insertion anomaly', 'Kan inte lagra ett faktum utan ett annat.'], ['Borttagningsanomali', 'deletion anomaly', 'Borttagning raderar oavsiktligt annat fakta.'],
  ['Villkor / begränsning', 'constraint', 'Regel databasen kontrollerar: PK, FK, NOT NULL, UNIQUE, CHECK.'], ['Aggregatfunktion', 'aggregate function', 'COUNT, SUM, AVG, MIN, MAX.'], ['Gruppering', 'GROUP BY', 'En resultatrad per grupp.'], ['Alias', 'alias (AS)', 'Namn på resultatkolumn eller tabell.'],
  ['Inre koppling', 'INNER JOIN', 'Bara rader med matchning i båda tabellerna.'], ['Vänsterkoppling', 'LEFT JOIN', 'Alla rader från vänster tabell, NULL om matchning saknas.'],
  ['Transaktion', 'transaction', 'Ändringar som bekräftas eller ångras tillsammans.'], ['Bekräfta / ångra', 'commit / rollback', 'Spara transaktionen / ångra obekräftade ändringar.'], ['Markör', 'cursor', 'Skickar SQL och hämtar resultat över anslutningen.'], ['Parametriserad fråga', 'parameterized query', 'Värden skickas separat (%s) – skyddar mot SQL-injektion.'],
  ['Objektrelationsmappning', 'ORM', 'Koppling mellan klasser och tabeller.'], ['Session', 'Session', 'SQLAlchemy-objekt som hämtar objekt och följer ändringar.'], ['Motor', 'Engine', 'Tillhandahåller databasanslutningar.'], ['Spola ut', 'flush', 'Skicka väntande SQL i transaktionen utan att bekräfta.'],
  ['Flerskiktad arkitektur', 'layered architecture', 'UI, service, domän, repository, databas.'], ['Ansvarsfördelning', 'separation of concerns', 'Varje del har ett ansvar.'], ['Beroendeinjektion', 'dependency injection', 'Beroendet skickas in (LoanService(repository)).'], ['Verksamhetsregel', 'business rule', 'Regel från verksamheten, t.ex. ett aktivt lån per exemplar.'], ['Domändriven design', 'domain-driven design', 'Koden speglar verksamhetens begrepp och regler.'],
  ['Enhetstest', 'unit test', 'Testar en liten del isolerat, utan databas.'], ['Integrationstest', 'integration test', 'Testar delar tillsammans med riktig testdatabas.'], ['Attrapp', 'fake', 'Förenklad ersättare med samma metoder (lista i minnet).'], ['Gränsvärde', 'boundary value', 'Värde precis vid gränsen, t.ex. 0 och 1.'], ['Arrange–Act–Assert', 'AAA', 'Förbered, utför, kontrollera.'], ['Testpyramid', 'test pyramid', 'Många enhetstester, färre integrationstester.'],
  ['Dokumentdatabas', 'document database', 'Lagrar dokument (JSON/BSON), t.ex. MongoDB.'], ['Samling', 'collection', 'Grupp av dokument i MongoDB.'], ['Inbäddning / referens', 'embedding / reference', 'Kopia i dokumentet / id som pekar på annat dokument.'], ['Nyckel–värde', 'key-value', 'Värde hämtas via känd nyckel, t.ex. Redis.'], ['Livslängd', 'TTL (time to live)', 'Hur länge ett värde finns kvar i cachen.'], ['Cacheträff / -miss', 'cache hit / miss', 'Värdet fanns / fanns inte i cachen.'],
  ['Operativ databehandling', 'OLTP', 'Många små läsningar/skrivningar i drift.'], ['Analytisk databehandling', 'OLAP', 'Sammanställning av stora historiska mängder.'], ['Dataset', 'dataset', 'Behållare för tabeller i ett BigQuery-projekt.']
];
function buildGloss() {
  const body = $('#gloss tbody');
  const render = q => { body.innerHTML = GLOSS.filter(g => !q || g.join(' ').toLowerCase().includes(q)).map(g => `<tr><td><b>${esc(g[0])}</b></td><td>${esc(g[1])}</td><td>${esc(g[2])}</td></tr>`).join(''); };
  render(''); $('#glossFilter').addEventListener('input', e => render(e.target.value.trim().toLowerCase()));
}

/* ===================== SQL-labb ===================== */
const LAB_EXAMPLES = [
  { db: 'webshop', items: [
    { t: 'Orders per status', sql: 'SELECT status, COUNT(*) AS order_count\nFROM orders\nGROUP BY status\nORDER BY order_count DESC;' },
    { t: 'COUNT(*) vs COUNT(description)', sql: 'SELECT COUNT(*) AS product_count,\n       COUNT(description) AS description_count\nFROM products;' },
    { t: 'Alla kunder med antal orders (LEFT JOIN)', sql: 'SELECT c.customer_id, c.first_name, c.last_name,\n       COUNT(o.order_id) AS order_count\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.first_name, c.last_name\nORDER BY order_count, c.customer_id;' },
    { t: 'Kunder med minst 2 orders (HAVING)', sql: 'SELECT customer_id, COUNT(*) AS order_count\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY order_count DESC, customer_id;' },
    { t: 'Ordervärde per order', sql: 'SELECT order_id, SUM(quantity * unit_price) AS order_total\nFROM order_items\nGROUP BY order_id\nORDER BY order_id;' },
    { t: 'Innehåll i order 1001 (3 tabeller)', sql: 'SELECT o.order_id, p.name, oi.quantity, oi.unit_price, p.price AS current_price\nFROM orders AS o\nINNER JOIN order_items AS oi ON oi.order_id = o.order_id\nINNER JOIN products AS p ON p.product_id = oi.product_id\nWHERE o.order_id = 1001;' },
    { t: 'Produkter per kategori, även tomma', sql: 'SELECT cat.name, COUNT(p.product_id) AS product_count\nFROM categories AS cat\nLEFT JOIN products AS p ON p.category_id = cat.category_id\nGROUP BY cat.category_id, cat.name\nORDER BY product_count DESC;' }] },
  { db: 'bibliotek', items: [
    { id: 'bibliotek-q1', t: 'Din fråga 1: aktiva lån (JOIN)', sql: 'SELECT b.first_name, b.last_name, t.title, c.shelf_code, l.loan_date, l.due_date\nFROM loans AS l\nINNER JOIN borrowers AS b ON b.borrower_id = l.borrower_id\nINNER JOIN copies    AS c ON c.copy_id     = l.copy_id\nINNER JOIN titles    AS t ON t.title_id    = c.title_id\nWHERE l.returned_date IS NULL\nORDER BY l.due_date;' },
    { id: 'bibliotek-q2', t: 'Din fråga 2: lån per titel (GROUP BY)', sql: 'SELECT t.title, t.author, COUNT(l.loan_id) AS number_of_loans\nFROM titles AS t\nLEFT JOIN copies AS c ON c.title_id = t.title_id\nLEFT JOIN loans  AS l ON l.copy_id  = c.copy_id\nGROUP BY t.title_id, t.title, t.author\nORDER BY number_of_loans DESC, t.title;' },
    { t: 'Försenade lån per 2026-12-08', sql: "SELECT l.loan_id, b.first_name, l.due_date\nFROM loans AS l\nJOIN borrowers AS b ON b.borrower_id = l.borrower_id\nWHERE l.returned_date IS NULL AND l.due_date < '2026-12-08';" },
    { t: 'Lediga exemplar', sql: 'SELECT c.copy_id, c.shelf_code, t.title\nFROM copies AS c\nJOIN titles AS t ON t.title_id = c.title_id\nLEFT JOIN loans AS l ON l.copy_id = c.copy_id AND l.returned_date IS NULL\nWHERE l.loan_id IS NULL\nORDER BY c.shelf_code;' }] },
  { db: 'gym', items: [
    { t: 'Bokningar per pass (även 0)', sql: 'SELECT cl.class_id, cl.name, cl.class_date, COUNT(b.booking_id) AS bookings\nFROM classes AS cl\nLEFT JOIN bookings AS b ON b.class_id = cl.class_id\nGROUP BY cl.class_id, cl.name, cl.class_date\nORDER BY cl.class_id;' },
    { t: 'Närvaro per medlem', sql: "SELECT m.first_name, COUNT(b.booking_id) AS attended\nFROM members AS m\nLEFT JOIN bookings AS b ON b.member_id = m.member_id AND b.status = 'attended'\nGROUP BY m.member_id, m.first_name\nORDER BY attended DESC;" }] }
];
function openInLab(db, sql) { location.hash = '#sql'; Lab.ensure(); Lab.setMode('free'); $('#dbSel').value = db; Lab.renderSide(); $('#sqlIn').value = sql.trim(); Lab.run(); }

const Lab = {
  inited: false, mode: 'free', task: null,
  ensure() {
    if (this.inited) return; this.inited = true;
    if (!initSQL()) { $('#sqlOut').innerHTML = '<p class="sqlmsg err" style="padding:10px">SQL-motorn kunde inte laddas i den här webbläsaren.</p>'; }
    $('#dbSel').onchange = () => { this.renderSide(); if (this.mode === 'task') this.newTask(); };
    $('#runBtn').onclick = () => this.run();
    $('#checkBtn').onclick = () => this.check();
    $('#showBtn').onclick = () => { if (this.task) { $('#sqlIn').value = this.task.sql; this.run(); } };
    $('#nextTask').onclick = () => this.newTask();
    $('#sqlIn').addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); this.mode === 'task' ? this.check() : this.run(); }
      if (e.key === 'Tab') { e.preventDefault(); const t = e.target, s = t.selectionStart; t.value = t.value.slice(0, s) + '    ' + t.value.slice(t.selectionEnd); t.selectionStart = t.selectionEnd = s + 4; }
    });
    $$('.tab').forEach(b => b.onclick = () => this.setMode(b.dataset.mode));
    this.renderSide(); this.run();
  },
  renderSide() {
    const db = $('#dbSel').value;
    $('#schema').innerHTML = Object.entries(SCHEMA[db]).map(([t, cols]) => `<details open><summary><button type="button" data-ins="${t}" style="padding:0;display:inline;font-weight:700">${t}</button> <small>(${DATA[db][t].length})</small></summary>${cols.map(c => `<button type="button" data-ins="${c.split(' ')[0]}">${esc(c)}</button>`).join('')}</details>`).join('');
    $$('#schema [data-ins]').forEach(b => b.onclick = e => { e.preventDefault(); const ta = $('#sqlIn'), s = ta.selectionStart; ta.value = ta.value.slice(0, s) + b.dataset.ins + ta.value.slice(ta.selectionEnd); ta.focus(); ta.selectionStart = ta.selectionEnd = s + b.dataset.ins.length; });
    const g = LAB_EXAMPLES.find(x => x.db === db);
    $('#examples').innerHTML = g.items.map((it, i) => `<button type="button" data-i="${i}">${esc(it.t)}</button>`).join('');
    $$('#examples button').forEach(b => b.onclick = () => { this.setMode('free'); $('#sqlIn').value = g.items[b.dataset.i].sql; this.run(); });
  },
  setMode(m) {
    this.mode = m; $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    $('#taskBox').hidden = m !== 'task'; $('#checkBtn').hidden = $('#showBtn').hidden = $('#nextTask').hidden = m !== 'task'; $('#runBtn').hidden = false;
    if (m === 'task' && !this.task) this.newTask();
  },
  run() {
    const msg = $('#sqlMsg'); const t0 = performance.now();
    try { const r = runSQL($('#dbSel').value, $('#sqlIn').value); $('#sqlOut').innerHTML = tableHTML(r); msg.className = 'sqlmsg ok'; msg.textContent = `${Array.isArray(r) ? r.length : 0} rader · ${Math.round(performance.now() - t0)} ms`; return r; }
    catch (e) { msg.className = 'sqlmsg err'; msg.textContent = e.message; $('#sqlOut').innerHTML = ''; return null; }
  },
  newTask() {
    const db = $('#dbSel').value; this.task = SqlTasks.make(db);
    $('#taskBox').innerHTML = `<div class="lvl">Uppgift · ${esc(db)} · ${esc(this.task.topic)}</div><p style="margin:.3em 0 0"><b>${this.task.text}</b></p><p class="lvl">Kolumnnamn och kolumnordning spelar ingen roll, men antalet kolumner och värdena ska stämma${this.task.ordered ? ' – och radordningen' : ''}.</p>`;
    $('#sqlIn').value = '-- Skriv din fråga här\nSELECT '; $('#sqlOut').innerHTML = ''; $('#sqlMsg').textContent = ''; $('#sqlIn').focus();
  },
  check() {
    const r = this.run(); if (!r || !this.task) return;
    const exp = runSQL($('#dbSel').value, this.task.sql);
    const ok = sameResult(r, exp, this.task.ordered);
    const st = store.s.labStats ||= { ok: 0, tries: 0 }; st.tries++; if (ok) st.ok++; store.save();
    const msg = $('#sqlMsg');
    msg.className = 'sqlmsg ' + (ok ? 'ok' : 'err');
    msg.textContent = ok ? `Rätt! (${st.ok} rätt av ${st.tries} försök totalt)` : `Inte samma resultat: du fick ${r.length} rader, förväntat ${exp.length}. ${exp.length && r.length && Object.keys(r[0]).length !== Object.keys(exp[0]).length ? 'Antalet kolumner skiljer sig. ' : ''}Tips: ${this.task.hint}`;
  }
};

/* ===================== Genererade SQL-uppgifter (obegränsat) ===================== */
const SqlTasks = {
  gens: {
    webshop: [
      () => { const x = pick([100, 150, 250, 300, 400, 500, 800, 1000]); return { topic: 'WHERE', text: `Visa product_id, name och price för produkter som kostar <b>mindre än ${x}</b> kr.`, sql: `SELECT product_id, name, price FROM products WHERE price < ${x}`, hint: 'WHERE price < … (strikt mindre än).' }; },
      () => { const x = pick([0, 5, 8, 10, 15, 20]); return { topic: 'WHERE', text: `Visa name och stock_quantity för produkter med lagersaldo <b>högst ${x}</b>, lägst saldo först (vid lika: name).`, sql: `SELECT name, stock_quantity FROM products WHERE stock_quantity <= ${x} ORDER BY stock_quantity, name`, ordered: true, hint: 'Använd <= och ORDER BY stock_quantity, name.' }; },
      () => { const s = pick(['pending', 'paid', 'shipped', 'cancelled']); return { topic: 'Aggregat', text: `Hur många orders har status <b>'${s}'</b>? Svara med en rad och en kolumn.`, sql: `SELECT COUNT(*) AS n FROM orders WHERE status = '${s}'`, hint: "COUNT(*) med WHERE status = '…'." }; },
      () => ({ topic: 'GROUP BY', text: 'Visa varje status och antal orders med den statusen.', sql: 'SELECT status, COUNT(*) AS n FROM orders GROUP BY status', hint: 'GROUP BY status.' }),
      () => { const n = pick([2, 3, 4, 5, 6, 7, 8]); return { topic: 'HAVING', text: `Visa customer_id och antal orders för kunder som har <b>minst ${n}</b> orders.`, sql: `SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id HAVING COUNT(*) >= ${n}`, hint: 'Gruppvillkor hör hemma i HAVING, inte WHERE.' }; },
      () => { const c = pick(DATA.webshop.categories); return { topic: 'JOIN', text: `Visa namn och pris på alla produkter i kategorin <b>'${esc(c.name)}'</b> (använd kategorinamnet, inte id).`, sql: `SELECT p.name, p.price FROM products AS p JOIN categories AS c ON c.category_id = p.category_id WHERE c.name = '${c.name}'`, hint: 'JOIN categories ON category_id och WHERE c.name = …' }; },
      () => ({ topic: 'LEFT JOIN', text: 'Visa varje kategorins namn och antal produkter i den. Kategorier utan produkter ska visas med 0.', sql: 'SELECT c.name, COUNT(p.product_id) AS n FROM categories AS c LEFT JOIN products AS p ON p.category_id = c.category_id GROUP BY c.category_id, c.name', hint: 'LEFT JOIN från categories och COUNT(p.product_id), inte COUNT(*).' }),
      () => { const o = pick(DATA.webshop.orders).order_id; return { topic: 'Aggregat', text: `Vad är det totala ordervärdet (summa antal × köppris) för order <b>${o}</b>?`, sql: `SELECT SUM(quantity * unit_price) AS total_value FROM order_items WHERE order_id = ${o}`, hint: 'SUM(quantity * unit_price) i order_items.' }; },
      () => ({ topic: 'LEFT JOIN', text: 'Visa customer_id, first_name och last_name för kunder som <b>aldrig</b> har lagt en order.', sql: 'SELECT c.customer_id, c.first_name, c.last_name FROM customers AS c LEFT JOIN orders AS o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL', hint: 'LEFT JOIN orders … WHERE o.order_id IS NULL.' }),
      () => { const p = pick(DATA.webshop.products.slice(0, 15)); return { topic: 'JOIN 3 tabeller', text: `Visa (utan dubbletter) first_name och last_name på kunder som har köpt produkten <b>'${esc(p.name)}'</b>.`, sql: `SELECT DISTINCT c.first_name, c.last_name FROM customers AS c JOIN orders AS o ON o.customer_id = c.customer_id JOIN order_items AS oi ON oi.order_id = o.order_id JOIN products AS p ON p.product_id = oi.product_id WHERE p.name = '${p.name}'`, hint: 'customers → orders → order_items → products, och DISTINCT.' }; },
      () => ({ topic: 'GROUP BY + JOIN', text: 'Visa varje kategorinamn och totalt antal enheter i lager (SUM av stock_quantity), störst först. Bara kategorier med produkter.', sql: 'SELECT c.name, SUM(p.stock_quantity) AS units FROM categories AS c JOIN products AS p ON p.category_id = c.category_id GROUP BY c.category_id, c.name ORDER BY units DESC', ordered: true, hint: 'SUM(stock_quantity), GROUP BY kategori, ORDER BY … DESC.' }),
      () => { const x = pick([500, 700, 900, 1000, 1200]); return { topic: 'HAVING', text: `Visa category_id och genomsnittligt pris för kategorier där genomsnittspriset är <b>över ${x}</b>.`, sql: `SELECT category_id, AVG(price) AS avg_price FROM products GROUP BY category_id HAVING AVG(price) > ${x}`, hint: 'HAVING AVG(price) > …' }; },
      () => { const m = pick(['2026-01', '2026-02', '2026-03', '2026-04', '2026-05']); return { topic: 'WHERE + GROUP BY', text: `Visa customer_id och antal orders per kund för orders lagda under månaden <b>${m}</b>.`, sql: `SELECT customer_id, COUNT(*) AS n FROM orders WHERE order_date LIKE '${m}%' GROUP BY customer_id`, hint: `WHERE order_date LIKE '${m}%' (eller BETWEEN) före GROUP BY.` }; },
      () => ({ topic: 'Aggregat', text: 'Visa produkternas genomsnittliga, lägsta och högsta pris i en rad.', sql: 'SELECT AVG(price) AS a, MIN(price) AS mi, MAX(price) AS ma FROM products', hint: 'Tre aggregat i samma SELECT.' }),
      () => { const n = pick([3, 5]); return { topic: 'ORDER BY + LIMIT', text: `Visa name och price för de <b>${n}</b> dyraste produkterna, dyrast först.`, sql: `SELECT name, price FROM products ORDER BY price DESC LIMIT ${n}`, ordered: true, hint: 'ORDER BY price DESC LIMIT …' }; }
    ],
    bibliotek: [
      () => { const b = pick(DATA.bibliotek.borrowers.slice(0, 3)); return { topic: 'JOIN + IS NULL', text: `Visa titlarna som <b>${esc(b.first_name)} ${esc(b.last_name)}</b> har lånat just nu (aktiva lån).`, sql: `SELECT t.title FROM loans AS l JOIN copies AS c ON c.copy_id = l.copy_id JOIN titles AS t ON t.title_id = c.title_id WHERE l.borrower_id = ${b.borrower_id} AND l.returned_date IS NULL`, hint: 'loans → copies → titles, returned_date IS NULL.' }; },
      () => ({ topic: 'LEFT JOIN + GROUP BY', text: 'Visa varje låntagares förnamn och totalt antal lån någonsin. Låntagare utan lån ska få 0.', sql: 'SELECT b.first_name, COUNT(l.loan_id) AS n FROM borrowers AS b LEFT JOIN loans AS l ON l.borrower_id = b.borrower_id GROUP BY b.borrower_id, b.first_name', hint: 'COUNT(l.loan_id) efter LEFT JOIN.' }),
      () => { const a = pick(['J.R.R. Tolkien', 'Dan Brown', 'Daniel Defoe']); return { topic: 'WHERE', text: `Visa title och published_year för titlar av <b>${a}</b>.`, sql: `SELECT title, published_year FROM titles WHERE author = '${a}'`, hint: 'WHERE author = …' }; },
      () => ({ topic: 'GROUP BY', text: 'Visa varje titel och hur många exemplar den har.', sql: 'SELECT t.title, COUNT(c.copy_id) AS n FROM titles AS t LEFT JOIN copies AS c ON c.title_id = t.title_id GROUP BY t.title_id, t.title', hint: 'titles LEFT JOIN copies, GROUP BY titel.' }),
      () => { const d = pick(['2026-11-20', '2026-12-01', '2026-12-10', '2026-12-16', '2026-12-18']); return { topic: 'WHERE + NULL', text: `Visa loan_id och due_date för lån som är <b>försenade per ${d}</b> (aktiva och due_date före datumet).`, sql: `SELECT loan_id, due_date FROM loans WHERE returned_date IS NULL AND due_date < '${d}'`, hint: "returned_date IS NULL AND due_date < '…'" }; },
      () => ({ topic: 'HAVING', text: 'Visa borrower_id för låntagare som har <b>fler än ett aktivt lån</b>.', sql: 'SELECT borrower_id FROM loans WHERE returned_date IS NULL GROUP BY borrower_id HAVING COUNT(*) > 1', hint: 'WHERE (aktiva) före GROUP BY, sedan HAVING.' }),
      () => ({ topic: 'LEFT JOIN', text: 'Visa shelf_code för exemplar som <b>aldrig</b> har lånats ut.', sql: 'SELECT c.shelf_code FROM copies AS c LEFT JOIN loans AS l ON l.copy_id = c.copy_id WHERE l.loan_id IS NULL', hint: 'LEFT JOIN loans … IS NULL.' })
    ],
    gym: [
      () => ({ topic: 'LEFT JOIN + GROUP BY', text: 'Visa varje pass (class_id) och antal bokningar oavsett status. Pass utan bokningar ska få 0.', sql: 'SELECT cl.class_id, COUNT(b.booking_id) AS n FROM classes AS cl LEFT JOIN bookings AS b ON b.class_id = cl.class_id GROUP BY cl.class_id', hint: 'COUNT(b.booking_id).' }),
      () => ({ topic: 'LEFT JOIN', text: 'Visa first_name för medlemmar som aldrig har bokat något pass.', sql: 'SELECT m.first_name FROM members AS m LEFT JOIN bookings AS b ON b.member_id = m.member_id WHERE b.booking_id IS NULL', hint: 'LEFT JOIN … IS NULL.' }),
      () => { const t = pick(DATA.gym.trainers); return { topic: 'JOIN', text: `Visa class_id, name och class_date för pass som leds av <b>${esc(t.name)}</b>.`, sql: `SELECT cl.class_id, cl.name, cl.class_date FROM classes AS cl JOIN trainers AS t ON t.trainer_id = cl.trainer_id WHERE t.name = '${t.name}'`, hint: 'JOIN trainers och WHERE t.name = …' }; },
      () => { const n = pick([1, 2, 3]); return { topic: 'HAVING', text: `Visa member_id och antal närvarade pass (status 'attended') för medlemmar med <b>minst ${n}</b> närvarade pass.`, sql: `SELECT member_id, COUNT(*) AS n FROM bookings WHERE status = 'attended' GROUP BY member_id HAVING COUNT(*) >= ${n}`, hint: 'WHERE status före GROUP BY, HAVING efter.' }; },
      () => { const s = pick(['attended', 'cancelled', 'booked']); return { topic: 'GROUP BY', text: `Visa name på passtypen och antal bokningar med status <b>'${s}'</b> per passtyp (namn).`, sql: `SELECT cl.name, COUNT(*) AS n FROM bookings AS b JOIN classes AS cl ON cl.class_id = b.class_id WHERE b.status = '${s}' GROUP BY cl.name`, hint: 'JOIN classes, WHERE status, GROUP BY cl.name.' }; }
    ]
  },
  make(db) {
    for (let k = 0; k < 8; k++) {
      const t = pick(this.gens[db])();
      try { const r = runSQL(db, t.sql); if (r.length) return t; } catch (e) { }
    }
    return this.gens[db][0]();
  }
};
