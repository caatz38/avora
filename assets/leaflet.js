{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const get = (k, d) => { try { const v = localStorage.getItem('avora.leaf.' + k); return v ? JSON.parse(v) : d } catch { return d } };
const put = (k, v) => { try { localStorage.setItem('avora.leaf.' + k, JSON.stringify(v)) } catch {} };
const tpl = t => $('#t-' + t).content.cloneNode(true);
const NAMES = { o3: 'Sampul depan', o1: 'Lipatan dalam', i1: 'Apa itu pubertas?', i2: 'Mitos vs fakta', i3: 'Survival kit', o2: 'Sampul belakang' };
const ORDER = ['o3', 'o1', 'i1', 'i2', 'i3', 'o2'];

/* fill faces and print pages from the templates */
$$('.face').forEach(f => { f.appendChild(tpl(f.dataset.t)); f.setAttribute('role', 'button'); f.setAttribute('aria-label', NAMES[f.dataset.t]) });
$('#print').innerHTML = [['o1', 'o2', 'o3'], ['i1', 'i2', 'i3']].map(() => '<div class="pg"></div>').join('');
$$('#print .pg').forEach((pg, i) => [['o1', 'o2', 'o3'], ['i1', 'i2', 'i3']][i].forEach(t => { const c = document.createElement('div'); c.className = 'cell'; c.appendChild(tpl(t)); pg.appendChild(c) }));

/* shared state: myth cards and self-check */
let myth = get('myth', [0, 0, 0, 0]), chk = get('chk', [0, 0, 0, 0, 0]);
const LV = [[0, 'Level 1', 'Newbie explorer'], [2, 'Level 2', 'Rising player'], [4, 'Level 3', 'Pro grower']];
const sync = () => {
  $$('.myths').forEach(g => $$('.myth', g).forEach((m, i) => { m.classList.toggle('on', !!myth[i]); m.setAttribute('aria-pressed', !!myth[i]) }));
  $$('.mcount').forEach(c => c.textContent = myth.filter(Boolean).length);
  $$('.chk').forEach(c => c.checked = !!chk[+c.dataset.k]);
  const n = chk.filter(Boolean).length, L = [...LV].reverse().find(l => n >= l[0]);
  $$('.lvl-n').forEach(e => e.textContent = `${L[1]} · ${n}/5`); $$('.lvl-t').forEach(e => e.textContent = L[2]);
};
sync();

/* fold states */
const sheet = $('#sheet'), hint = $('#hint');
const HINT = { closed: 'Klik sampul untuk membuka. Saat terbuka, klik panel mana saja untuk memperbesar.', open: 'Ini sisi dalam. Klik panel untuk memperbesar, atau balik ke sisi luar.', out: 'Ini sisi luar: lipatan dalam, sampul belakang, dan sampul depan.' };
const BTN = { closed: '#bClose', open: '#bOpen', out: '#bOut' };
let state = 'closed', tm;
const focusable = () => $$('.face').forEach(f => { const front = f.classList.contains('front'), left = f.parentElement.classList.contains('left');
  f.tabIndex = state === 'closed' ? (left && !front ? 0 : -1) : state === 'open' ? (front ? 0 : -1) : (front ? -1 : 0) });
const setState = s => { if (s === state) return; clearTimeout(tm); const from = state; state = s;
  Object.entries(BTN).forEach(([k, b]) => $(b).setAttribute('aria-pressed', k === s)); hint.textContent = HINT[s]; focusable();
  if (s === 'open') { sheet.classList.remove('out'); sheet.classList.remove('closed') }
  if (s === 'closed') { if (from === 'out') { sheet.classList.remove('out'); tm = setTimeout(() => sheet.classList.add('closed'), 950) } else sheet.classList.add('closed') }
  if (s === 'out') { if (from === 'closed') { sheet.classList.remove('closed'); tm = setTimeout(() => sheet.classList.add('out'), 1300) } else sheet.classList.add('out') } };
focusable();
$('#bClose').onclick = () => setState('closed');
$('#bOpen').onclick = () => setState('open');
$('#bOut').onclick = () => setState('out');

/* click on the sheet: open it, interact in place on wide screens, or zoom a panel */
const panelOf = f => { const pn = f.parentElement; return $(state === 'out' ? '.backf' : '.front', pn).dataset.t };
const act = (e, f) => {
  if (state === 'closed') { setState('open'); return }
  const wide = sheet.clientWidth >= 720, ctl = e.target.closest('.myth,.chks label,.chk');
  if (ctl && wide) return;
  e.preventDefault(); zoom(panelOf(f)) };
sheet.addEventListener('click', e => { const f = e.target.closest('.face'); if (f) act(e, f) });
sheet.addEventListener('keydown', e => { const f = e.target.closest('.face'); if (f && e.target === f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(e, f) } });

/* myth + checkbox interactions anywhere (sheet, zoom, print) */
document.addEventListener('click', e => { const m = e.target.closest('.myth'); if (!m) return;
  if (m.closest('.face') && sheet.clientWidth < 720) return;
  const i = $$('.myth', m.closest('.myths')).indexOf(m); myth[i] = myth[i] ? 0 : 1; put('myth', myth); sync() });
document.addEventListener('change', e => { if (!e.target.classList.contains('chk')) return; chk[+e.target.dataset.k] = e.target.checked ? 1 : 0; put('chk', chk); sync() });

/* reading mode */
const Z = $('#zoom'), ZP = $('#zp'); let zi = 0, back = null;
const zoom = t => { zi = ORDER.indexOf(t); if (Z.hidden) back = document.activeElement; ZP.replaceChildren(tpl(t)); $('#zt').textContent = NAMES[t]; $('#zc').textContent = `${zi + 1} / ${ORDER.length}`;
  $('#zprev').disabled = zi === 0; $('#znext').disabled = zi === ORDER.length - 1; Z.hidden = false; ZP.scrollTop = 0; sync(); $('#zx').focus() };
const unzoom = () => { Z.hidden = true; back?.focus?.() };
$('#zx').onclick = unzoom;
$('#zprev').onclick = () => zi > 0 && zoom(ORDER[zi - 1]);
$('#znext').onclick = () => zi < ORDER.length - 1 && zoom(ORDER[zi + 1]);
Z.addEventListener('click', e => { if (e.target === Z) unzoom() });
$('#bRead').onclick = () => zoom('o3');

/* keyboard */
addEventListener('keydown', e => {
  if (!Z.hidden) { if (e.key === 'Escape') unzoom(); if (e.key === 'ArrowRight') $('#znext').click(); if (e.key === 'ArrowLeft') $('#zprev').click(); return }
  if (e.target.matches('input,textarea')) return;
  if (e.key === 'ArrowRight') setState('open'); if (e.key === 'ArrowLeft') setState('closed');
  if (e.key === 'f' || e.key === 'F') setState(state === 'out' ? 'open' : 'out') });

/* print */
$('#bPrint').onclick = () => { hint.textContent = 'Kalau dialog cetak tidak muncul, tekan Ctrl+P (Windows) atau Cmd+P (Mac). Pilih A4 lanskap, cetak bolak-balik, balik di sisi pendek.'; try { window.print() } catch {} };
}
