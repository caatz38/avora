{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const get = (k, d) => { try { const v = localStorage.getItem('avora.leaf.' + k); return v ? JSON.parse(v) : d } catch { return d } };
const put = (k, v) => { try { localStorage.setItem('avora.leaf.' + k, JSON.stringify(v)) } catch {} };

/* contact details printed on the brochure: edit here if they change */
const PHONE = '+62 851-6862-2934', WA = 'https://wa.me/6285168622934', IG = 'aavvoorraaproject';

const P = {
  o3: ['Sampul depan', 'Sampul AVORA project: Empowering Teen Health & Daily Balance.'],
  o1: ['See you in our journey', 'See you in our journey. Contact us: +62 851-6862-2934 (Rafat).'],
  i1: ['Teen Wellness!', 'Teen Wellness: kenapa AVORA fokus pada kesehatan remaja, menggantikan begadang scrolling, kurang istirahat, dan sugar crash dengan kebiasaan yang membangun energi dan percaya diri.'],
  i2: ['What is AVORA Project?', 'What is AVORA Project: inisiatif kesehatan yang dipimpin pelajar untuk remaja 13–19 tahun, selaras dengan SDG 3. Tiga pilar: Understanding Physical Growth, Building Healthy Daily Habits, Strengthening Mental Well-being. Plus misi AVORA.'],
  i3: ['Our Focus', 'Our Focus dan How we make it happen: pertumbuhan fisik, kebiasaan harian seperti screen time dan gula, kesehatan mental; lewat panduan edukatif, alat digital, dan workshop bersama sekolah, nakes, dan organisasi pemuda. Follow Instagram AVORA.'],
  o2: ['Puzzle Time', 'Puzzle Time: teka-teki silang tentang AVORA dan cari kata berisi FOKUS, KEBIASAAN, NUTRISI, BUGAR, KESEIMBANGAN, REMAJA, EMOSIONAL, OLAHRAGA, HIDRASI, SEHAT.']
};
const ORDER = ['o3', 'o1', 'i1', 'i2', 'i3', 'o2'];
const img = t => `<img src="leaflet/${t}.jpg" alt="${P[t][1]}" draggable="false">`;
$$('.face').forEach(f => { f.innerHTML = img(f.dataset.t); f.setAttribute('role', 'button'); f.setAttribute('aria-label', P[f.dataset.t][0]) });

/* ---------- fold states ---------- */
const sheet = $('#sheet'), hint = $('#hint');
const HINT = { closed: 'Klik sampul untuk membuka. Saat terbuka, klik panel mana saja untuk memperbesar.', open: 'Ini sisi dalam. Klik panel untuk memperbesar, atau balik ke sisi luar.', out: 'Ini sisi luar: kontak, Puzzle Time, dan sampul. Klik panel puzzle untuk main.' };
const BTN = { closed: '#bClose', open: '#bOpen', out: '#bOut' };
let state = 'closed', tm;
const focusable = () => $$('.face').forEach(f => { const front = f.classList.contains('front'), left = f.parentElement.classList.contains('left');
  f.tabIndex = state === 'closed' ? (left && !front ? 0 : -1) : state === 'open' ? (front ? 0 : -1) : (front ? -1 : 0) });
const setState = s => { if (s === state) return; clearTimeout(tm); const from = state; state = s;
  Object.entries(BTN).forEach(([k, b]) => $(b).setAttribute('aria-pressed', k === s)); hint.textContent = HINT[s]; focusable();
  if (s === 'open') sheet.classList.remove('out', 'closed');
  if (s === 'closed') { if (from === 'out') { sheet.classList.remove('out'); tm = setTimeout(() => sheet.classList.add('closed'), 950) } else sheet.classList.add('closed') }
  if (s === 'out') { if (from === 'closed') { sheet.classList.remove('closed'); tm = setTimeout(() => sheet.classList.add('out'), 1300) } else sheet.classList.add('out') } };
focusable();
$('#bClose').onclick = () => setState('closed');
$('#bOpen').onclick = () => setState('open');
$('#bOut').onclick = () => setState('out');
const panelOf = f => $(state === 'out' ? '.backf' : '.front', f.parentElement).dataset.t;
const act = f => { if (state === 'closed') { setState('open'); return } zoom(panelOf(f)) };
sheet.addEventListener('click', e => { const f = e.target.closest('.face'); if (f) act(f) });
sheet.addEventListener('keydown', e => { const f = e.target.closest('.face'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(f) } });

/* ---------- dialogs ---------- */
let back = null;
const openOv = (ov, focus) => { if ($('#zoom').hidden && $('#game').hidden) back = document.activeElement; $$('.ov').forEach(o => o.hidden = o !== ov); document.body.style.overflow = 'hidden'; focus?.focus() };
const closeOv = () => { $$('.ov').forEach(o => o.hidden = true); document.body.style.overflow = ''; back?.focus?.() };
$$('.ov').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeOv() }));
$('#zx').onclick = closeOv; $('#gx').onclick = closeOv;

/* reading mode */
let zi = 0;
const ACT = {
  o1: `<a href="${WA}" target="_blank" rel="noopener">Chat WhatsApp Rafat</a><small>atau hubungi ${PHONE}</small>`,
  i3: `<a href="https://www.instagram.com/${IG}/" target="_blank" rel="noopener">Buka Instagram</a><small>@${IG}</small>`,
  o2: '<button type="button" data-game>Main Puzzle Time</button>'
};
const zoom = t => { zi = ORDER.indexOf(t); $('#zp').innerHTML = img(t); $('#zp').scrollTop = 0; $('#zt').textContent = P[t][0].toLowerCase();
  $('#za').innerHTML = ACT[t] || ''; $('#zc').textContent = `${zi + 1} / ${ORDER.length}`; $('#zprev').disabled = zi === 0; $('#znext').disabled = zi === ORDER.length - 1;
  openOv($('#zoom'), $('#zx')) };
$('#zprev').onclick = () => zi > 0 && zoom(ORDER[zi - 1]);
$('#znext').onclick = () => zi < ORDER.length - 1 && zoom(ORDER[zi + 1]);
$('#za').addEventListener('click', e => { if (e.target.closest('[data-game]')) openGame() });
$('#bRead').onclick = () => zoom('o3');

/* ---------- puzzle: crossword ---------- */
const CW = [ // number, dir, row, col, answer, clue (as printed on the brochure)
  [1, 'a', 3, 0, 'EMOTIONAL', "One of AVORA's three core pillars: building strong _______ well-being to handle daily stress."],
  [2, 'a', 6, 1, 'BALANCE', 'Finding healthy _______ between schoolwork, rest, physical activity, and screen time.'],
  [3, 'a', 9, 1, 'PROTECT', 'Taking smart daily actions to _______ your physical and mental health.'],
  [4, 'd', 0, 3, 'YOUTH', 'Young people aged 13–19 empowered by the AVORA Project.'],
  [5, 'd', 1, 5, 'GROWING', 'Developing physically, mentally, and emotionally during your teenage years.'],
  [6, 'd', 6, 2, 'AVORA', 'The student-led health and wellness initiative created for teens.'],
  [7, 'd', 9, 5, 'ENERGY', 'Natural focus and vitality you get from balanced meals, water, and good sleep.']
];
const ROWS = 15, COLS = 9, sol = {}, num = {}, owner = {};
CW.forEach(([n, d, r, c, w]) => { num[r + ',' + c] = n; [...w].forEach((ch, i) => { const k = d === 'a' ? r + ',' + (c + i) : (r + i) + ',' + c; sol[k] = ch; (owner[k] ||= []).push(n) }) });
let cwv = get('cw', {}), dir = 'a', active = null;
$('#cgrid').innerHTML = Array.from({ length: ROWS * COLS }, (_, i) => { const r = Math.floor(i / COLS), c = i % COLS, k = r + ',' + c;
  if (!sol[k]) return '<div></div>';
  return `<div class="cell ${k === '14,5' ? 'extra' : ''}" data-k="${k}">${num[k] ? `<b>${num[k]}</b>` : ''}<input maxlength="1" autocomplete="off" autocapitalize="characters" aria-label="Kotak ${owner[k].join(' dan ')}" value="${cwv[k] || ''}"></div>` }).join('');
const clueLi = d => CW.filter(x => x[1] === d).map(x => `<li data-n="${x[0]}"><span>${x[0]}.</span>${x[5]}</li>`).join('');
$('#cAcross').innerHTML = clueLi('a'); $('#cDown').innerHTML = clueLi('d');
const cellIn = k => $(`.cell[data-k="${k}"] input`);
const cellsOf = n => { const [, d, r, c, w] = CW.find(x => x[0] === n); return [...w].map((_, i) => d === 'a' ? r + ',' + (c + i) : (r + i) + ',' + c) };
const mark = n => { active = n; $$('.clues li').forEach(l => l.classList.toggle('on', +l.dataset.n === n)) };
$('#cgrid').addEventListener('focusin', e => { const k = e.target.closest('.cell')?.dataset.k; if (!k) return;
  const os = owner[k].map(n => CW.find(x => x[0] === n)); const pick = os.find(x => x[1] === dir) || os[0]; dir = pick[1]; mark(pick[0]) });
$('#cgrid').addEventListener('input', e => { const cell = e.target.closest('.cell'), k = cell.dataset.k; e.target.value = e.target.value.replace(/[^a-z]/gi, '').slice(-1).toUpperCase();
  cwv[k] = e.target.value; put('cw', cwv); cell.classList.remove('ok', 'bad');
  if (e.target.value && active) { const cs = cellsOf(active), i = cs.indexOf(k); if (i > -1 && i < cs.length - 1) cellIn(cs[i + 1]).focus() } });
$('#cgrid').addEventListener('keydown', e => { const k = e.target.closest('.cell')?.dataset.k; if (!k) return; let [r, c] = k.split(',').map(Number);
  const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (mv) { e.preventDefault(); dir = mv[0] ? 'd' : 'a'; for (let s = 1; s < 15; s++) { const nk = (r + mv[0] * s) + ',' + (c + mv[1] * s); if (sol[nk]) { cellIn(nk).focus(); break } } }
  if (e.key === 'Backspace' && !e.target.value && active) { const cs = cellsOf(active), i = cs.indexOf(k); if (i > 0) { e.preventDefault(); const p = cellIn(cs[i - 1]); p.value = ''; cwv[cs[i - 1]] = ''; put('cw', cwv); p.focus() } } });
$$('.clues li').forEach(l => l.onclick = () => { const n = +l.dataset.n; dir = CW.find(x => x[0] === n)[1]; const cs = cellsOf(n); mark(n); cellIn(cs.find(k => !cwv[k]) || cs[0]).focus() });
$('#cCheck').onclick = () => { let right = 0, filled = 0; Object.keys(sol).forEach(k => { const v = cwv[k], cell = $(`.cell[data-k="${k}"]`); cell.classList.remove('ok', 'bad'); if (!v) return; filled++; const ok = v === sol[k]; right += ok; cell.classList.add(ok ? 'ok' : 'bad') });
  const total = Object.keys(sol).length; $('#cMsg').textContent = right === total ? 'Mantap! Semua jawaban benar.' : `${right} dari ${total} kotak benar${filled < total ? `, ${total - filled} masih kosong` : ''}.` };
$('#cReveal').onclick = () => { const ks = active ? cellsOf(active) : Object.keys(sol), k = ks.find(k => cwv[k] !== sol[k]) || Object.keys(sol).find(k => cwv[k] !== sol[k]); if (!k) return;
  cwv[k] = sol[k]; put('cw', cwv); const i = cellIn(k); i.value = sol[k]; i.parentElement.classList.add('ok'); i.focus() };
$('#cReset').onclick = () => { cwv = {}; put('cw', cwv); $$('.cell input').forEach(i => { i.value = ''; i.parentElement.classList.remove('ok', 'bad') }); $('#cMsg').textContent = '' };

/* ---------- puzzle: word search (grid as printed) ---------- */
const WS = ['KEBIASAANFMK', 'RHWNMRZDOHYE', 'REJRULQKCIWS', 'RVMFKTUSVDFE', 'BUGARSRTMRGI', 'XQGFJHJIGAYM', 'OITVWAQYSSFB', 'PSDLYVXBXIKA', 'EMOSIONALCWN', 'BCYLERSEHATG', 'BZUZPAGSPTRA', 'ROLAHRAGAHON'];
const WORDS = ['FOKUS', 'KEBIASAAN', 'NUTRISI', 'BUGAR', 'KESEIMBANGAN', 'REMAJA', 'EMOSIONAL', 'OLAHRAGA', 'HIDRASI', 'SEHAT'];
let found = get('ws', []), first = null;
$('#wgrid').innerHTML = WS.map((row, r) => [...row].map((ch, c) => `<button data-r="${r}" data-c="${c}" aria-label="${ch}, baris ${r + 1} kolom ${c + 1}">${ch}</button>`).join('')).join('');
const wcell = (r, c) => $(`#wgrid [data-r="${r}"][data-c="${c}"]`);
const line = (a, b) => { const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
  if (a[0] !== b[0] && a[1] !== b[1] && Math.abs(b[0] - a[0]) !== Math.abs(b[1] - a[1])) return null; return Array.from({ length: n + 1 }, (_, i) => [a[0] + dr * i, a[1] + dc * i]) };
const locate = w => { for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]]) {
  const cs = [...w].map((_, i) => [r + dr * i, c + dc * i]); if (cs.every(([y, x], i) => WS[y]?.[x] === w[i])) return cs } };
const drawWs = () => { $$('#wgrid button').forEach(b => b.classList.remove('found'));
  found.forEach(w => locate(w).forEach(([r, c]) => wcell(r, c).classList.add('found')));
  $('#words').innerHTML = WORDS.map(w => `<li class="${found.includes(w) ? 'got' : ''}">${w}</li>`).join('');
  $('#wMsg').textContent = found.length === WORDS.length ? 'Semua 10 kata ketemu! Keren.' : `${found.length} / ${WORDS.length} kata ditemukan` };
$('#wgrid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = [+b.dataset.r, +b.dataset.c];
  if (!first) { first = p; b.classList.add('sel'); return }
  wcell(...first).classList.remove('sel'); const cs = line(first, p); first = null; if (!cs) return;
  const s = cs.map(([r, c]) => WS[r][c]).join(''), w = WORDS.find(x => x === s || x === [...s].reverse().join(''));
  if (w && !found.includes(w)) { found.push(w); put('ws', found) } drawWs() });
$('#wReset').onclick = () => { found = []; put('ws', found); drawWs() };
drawWs();

/* game dialog + tabs */
const tab = id => { ['cw', 'ws'].forEach(x => { $('#tab-' + x).setAttribute('aria-selected', x === id); $('#p-' + x).hidden = x !== id }) };
$('#tab-cw').onclick = () => tab('cw'); $('#tab-ws').onclick = () => tab('ws');
const openGame = () => openOv($('#game'), $('#gx'));
$('#bGame').onclick = openGame;

/* keyboard */
addEventListener('keydown', e => {
  if (!$('#zoom').hidden || !$('#game').hidden) { if (e.key === 'Escape') closeOv();
    if (!$('#zoom').hidden && e.key === 'ArrowRight') $('#znext').click(); if (!$('#zoom').hidden && e.key === 'ArrowLeft') $('#zprev').click(); return }
  if (e.target.matches('input,textarea')) return;
  if (e.key === 'ArrowRight') setState('open'); if (e.key === 'ArrowLeft') setState('closed');
  if (e.key === 'f' || e.key === 'F') setState(state === 'out' ? 'open' : 'out') });

/* print */
$('#bPrint').onclick = () => { hint.textContent = 'Kalau dialog cetak tidak muncul, tekan Ctrl+P (Windows) atau Cmd+P (Mac). Pilih lanskap, cetak bolak-balik, balik di sisi pendek.'; try { window.print() } catch {} };
}
