{
const D = window.AV, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const get = (k, d) => { try { const v = localStorage.getItem('avora.' + k); return v ? JSON.parse(v) : d } catch { return d } };
const set = (k, v) => { try { localStorage.setItem('avora.' + k, JSON.stringify(v)) } catch {} };
const ico = (id, cls = '') => `<svg class="${cls}" viewBox="0 0 48 48"><use href="#${id}"/></svg>`;
const ctrl = '<div class="ctrls"><i>–</i><i>□</i></div>';

/* ---------- path data ---------- */
const UNITS = [
  { k: 'puberty', uc: 'var(--pink)', nc: '#f9b3cc', nd: '#d9789d', nodes: [['log', 'Body Update Log', 'i-update'], ['quiz', 'Kuis: level berapa kamu?', 'i-star'], ['wall', 'Aku kira cuma aku', 'i-chat'], ['glossP', 'Glosarium pubertas', 'i-book'], ['leaf', 'Leaflet interaktif', 'i-env']] },
  { k: 'habits', uc: 'var(--mint)', nc: '#cbeeb9', nd: '#7fbf6a', nodes: [['lab', 'Reality Check Lab', 'i-cup'], ['habit', 'Cek kebiasaanmu', 'i-moon'], ['chal', 'Tantangan 30 hari', 'i-cal'], ['glossH', 'Glosarium gizi', 'i-book']] },
  { k: 'character', uc: 'var(--blue)', nc: '#c4e2f6', nd: '#7fb0d6', lock: true, nodes: [['c1', 'Kelola stres', 'i-lock'], ['c2', 'Tekanan akademik & sosial', 'i-lock'], ['c3', 'Kesehatan mental digital', 'i-lock'], ['c4', 'Tamat!', 'i-trophy']] }
];
const OPEN = UNITS.filter(u => !u.lock).flatMap(u => u.nodes.map(n => n[0]));
const X = [0, 72, 104, 72, 0, -72, -104, -72];
let done = new Set(get('done', []));

/* ---------- toast ---------- */
const pop = $('#pop'); let pt;
const unlock = t => { $('#popt').textContent = t; pop.classList.add('show'); clearTimeout(pt); pt = setTimeout(() => pop.classList.remove('show'), 3200) };

/* ---------- mascot ---------- */
const tips = ['Minum air putih dulu sebelum jajan yang manis.', 'Taruh HP di luar kamar 1 jam sebelum tidur.', 'Jerawat itu efek hormon, bukan karena kamu jorok.', 'Tiap tubuh punya jadwal update sendiri.', 'Gerak 60 menit bisa dicicil: jalan kaki juga dihitung.', 'Cek label gizi: lihat gula per kemasan, bukan per takaran.'];
let ti = 0; const orb = $('#orb');
const blink = () => { orb.classList.add('blink'); setTimeout(() => orb.classList.remove('blink'), 150) };
orb.addEventListener('click', () => { blink(); unlock(tips[ti++ % tips.length]) });
setInterval(blink, 4200);

/* ---------- units (path) ---------- */
const offl = s => `<details class="win" style="margin-top:18px"><summary class="tb" style="--tb:var(--paper);cursor:pointer;list-style:none"><span>season_${s.no}/di_luar_website.txt (klik untuk buka)</span></summary><div class="wb"><div class="offl" style="margin-top:0"><div><h4>Media pembelajaran fisik</h4><ul>${s.print.map(x => `<li>${ico('i-star')}${x}</li>`).join('')}</ul></div><div><h4>Konten rutin</h4><ul>${s.social.map(x => `<li>${ico('i-heart')}${x}</li>`).join('')}</ul></div></div></div></details>`;
const drawPath = () => {
  const pubDone = UNITS[0].nodes.every(n => done.has(n[0])), first = OPEN.find(id => !done.has(id));
  $('#units').innerHTML = UNITS.map((u, ui) => { const s = D.seasons[u.k];
    const bar = `<div class="ubar" style="--uc:${u.uc}"><div><small>SEASON ${s.no} · ${s.months.toUpperCase()}</small><h3>${s.name}</h3><p>${s.title} ${u.lock ? 'Fokus: ' + s.topics.join(', ').toLowerCase() + '.' : ''}</p></div>${u.lock ? '<span class="yn" style="--b:var(--paper)">TERKUNCI</span>' : `<a class="yn" href="#${u.k}" data-jump="${u.nodes[0][0]}">${ui === 0 ? 'MULAI' : 'LOMPAT'}</a>`}</div>`;
    const path = `<div class="path">${u.nodes.map((n, i) => { const id = n[0], dn = done.has(id), lock = u.lock;
      let bub = '';
      if (!lock && id === first) bub = `<span class="bub">${done.size ? 'LANJUT' : 'MULAI'}</span>`;
      else if (ui === 1 && i === 0 && !pubDone && !done.has(id)) bub = '<span class="bub" style="--bc:var(--greend)">LOMPAT KE SINI?</span>';
      return `<div class="nd" style="--x:${X[(i + ui * 2) % X.length]};--nc:${u.nc};--nd:${u.nd}">${bub}<button class="node ${dn ? 'done' : ''} ${lock ? 'lock' : ''} ${id === 'leaf' ? 'chest' : ''}" data-n="${id}" aria-label="${n[1]}${dn ? ', selesai' : lock ? ', terkunci' : ''}">${dn ? ico('i-check') : ico(n[2])}</button><span>${n[1]}</span></div>` }).join('')}</div>`;
    return `<div class="unit" id="${u.k}">${bar}${path}${u.lock ? '' : offl(s)}</div>${ui < 2 ? `<div class="sep">${D.seasons[UNITS[ui + 1].k].name}</div>` : ''}` }).join('');
};
$('#units').addEventListener('click', e => { const n = e.target.closest('[data-n]'), j = e.target.closest('[data-jump]');
  if (j) { e.preventDefault(); openApp(j.dataset.jump, j); return }
  if (!n) return; const id = n.dataset.n;
  if (id.startsWith('c')) { unlock('Season 3 terbuka di bulan 9. Sabar ya!'); return }
  if (id === 'leaf') { finish('leaf', true); location.href = 'assets/leaflet.html'; return }
  openApp(id, n) });

/* ---------- stats, quests, hud ---------- */
const stats = () => {
  const days = D.challenges.map(c => get('chal-' + c[0], [])), best = get('best', null);
  const streak = Math.max(0, ...days.map(d => { let s = 0; if (d.length) for (let x = Math.max(...d); d.includes(x); x--) s++; return s }));
  const tdays = days.reduce((a, d) => a + d.length, 0), maxd = Math.max(0, ...days.map(d => d.length));
  const xp = done.size * 10 + (best || 0) * 2 + tdays * 5;
  $('#hStreak').textContent = $('#rStreak').textContent = streak;
  $('#hXp').textContent = $('#rXp').textContent = xp;
  $('#hDone').textContent = $('#rDone').textContent = done.size;
  const L = best === null ? null : [...D.levels].reverse().find(l => best >= l.min);
  $('#rLevel').textContent = L ? `Level kuis: ${L.lv}, ${L.n} (skor terbaik ${best}/12)` : 'Level kuis: belum dicoba';
  const pub = UNITS[0].nodes.filter(n => done.has(n[0])).length, pct = Math.max(4, Math.round(pub / UNITS[0].nodes.length * 100));
  $('#loadBar').style.setProperty('--w', pct + '%'); $('#loadPct').textContent = Math.round(pub / UNITS[0].nodes.length * 100) + '%';
  const Q = [['i-star', 'Selesaikan 3 node', done.size, 3], ['i-flame', 'Centang 7 hari tantangan', maxd, 7], ['i-trophy', 'Raih Level 3 di kuis', best || 0, 10]];
  $('#quests').innerHTML = '<h3>Quest kamu</h3>' + Q.map(q => `<div class="quest">${ico(q[0])}<b>${q[1]}</b><div class="qline"><i style="width:${Math.min(100, q[2] / q[3] * 100)}%"></i><small>${Math.min(q[2], q[3])} / ${q[3]}</small></div></div>`).join('');
};
const finish = (id, quiet) => { if (done.has(id)) return; done.add(id); set('done', [...done]); drawPath(); stats(); drawFoot(id);
  if (!quiet) unlock(OPEN.every(x => done.has(x)) ? 'Semua node terbuka sudah selesai!' : '+10 XP. Node selesai!');
  if (UNITS[0].nodes.every(n => done.has(n[0])) && id !== 'leaf' && UNITS[0].nodes.some(n => n[0] === id)) setTimeout(() => unlock('Season 1 tamat! Lanjut ke Habits.'), 1600) };

/* ---------- app windows ---------- */
const APPS = {
  log: ['body_update_log.exe', 'var(--pink)', 'Perubahan tubuh dikemas seperti changelog aplikasi. Klik versi untuk lihat detail patch.'],
  quiz: ['kuis_level.exe', 'var(--butter)', 'Enam pertanyaan ringan buat ngecek seberapa paham kamu soal pubertas.'],
  wall: ['aku_kira_cuma_aku.txt', 'var(--pink)', 'Tulis cerita anonim. Ternyata banyak yang ngalamin hal yang sama, dan itu normal.'],
  glossP: ['glosarium_pubertas.doc', 'var(--blue)', 'Istilah yang sering bikin bingung, dijelaskan singkat.'],
  lab: ['reality_check_lab.exe', 'var(--mint)', 'Berapa gula di minuman favoritmu? Centang yang kamu minum hari ini.'],
  habit: ['cek_kebiasaan.exe', 'var(--butter)', 'Geser sesuai kebiasaanmu sehari-hari, skor langsung berubah.'],
  chal: ['tantangan_30_hari.exe', 'var(--mint)', 'Pilih satu tantangan, lalu tandai setiap hari yang berhasil kamu jalani.'],
  glossH: ['glosarium_gizi.doc', 'var(--blue)', 'Biar nggak bingung baca label dan istilah kesehatan.']
};
const ov = $('#ov');
ov.innerHTML = Object.entries(APPS).map(([id, a]) => `<div class="win app" id="app-${id}" role="dialog" aria-modal="true" aria-label="${a[0]}" hidden><div class="tb" style="--tb:${a[1]}"><span>${a[0]}</span>${ctrl}<button data-x aria-label="Tutup jendela">✕</button></div><div class="wb"><p class="intro">${a[2]}</p><div id="b-${id}"></div></div><div class="foot" id="f-${id}"></div></div>`).join('');
const drawFoot = id => { const f = $('#f-' + id); if (!f) return;
  f.innerHTML = done.has(id) ? `<small>✓ node ini sudah selesai</small><button class="btn sm blue" data-x>Tutup</button>` : `<small>selesai menjelajah?</small><button class="btn sm" data-done="${id}">Tandai selesai · +10 XP</button>` };
Object.keys(APPS).forEach(drawFoot);
let cur = null, back = null;
const openApp = (id, from) => { if (!APPS[id]) return; back = from || document.activeElement; cur = id; ov.hidden = false; $$('.app', ov).forEach(a => a.hidden = a.id !== 'app-' + id);
  document.body.style.overflow = 'hidden'; $(`#app-${id} [data-x]`).focus() };
const closeApp = () => { ov.hidden = true; document.body.style.overflow = ''; cur = null; const n = back && back.dataset && back.dataset.n ? $(`[data-n="${back.dataset.n}"]`) : back; n?.focus?.() };
ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-x]')) closeApp(); const d = e.target.closest('[data-done]'); if (d) finish(d.dataset.done) });
addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) closeApp() });

/* ---------- features ---------- */
$('#b-log').innerHTML = `<div class="log">${D.log.map((l, i) => `<details ${i === 0 ? 'open' : ''}><summary><span class="v">${l.v}</span><b>${l.t}</b></summary><ul>${l.items.map(x => `<li><span class="k-${x[0]}">${{ new: 'BARU', upd: 'UPDATE', fix: 'NORMAL', tip: 'TIPS' }[x[0]]}</span>${x[1]}</li>`).join('')}</ul></details>`).join('')}</div>`;

const glossBox = k => `<div style="display:grid;gap:12px"><label class="sr" for="q-${k}">Cari istilah</label><input type="search" id="q-${k}" data-g="${k}" placeholder="Cari istilah, misalnya hormon"><div class="gl" id="gl-${k}"></div></div>`;
$('#b-glossP').innerHTML = glossBox('puberty'); $('#b-glossH').innerHTML = glossBox('habits');
const gloss = k => { const q = $('#q-' + k).value.trim().toLowerCase(), list = D.glossary.filter(g => g[0] === k && (g[1] + g[2]).toLowerCase().includes(q));
  $('#gl-' + k).innerHTML = list.length ? list.map(g => `<div class="term"><b>${g[1]}</b><p>${g[2]}</p></div>`).join('') : `<div class="empty">Belum ada istilah "${esc(q)}". Coba kata lain.</div>` };
$$('[data-g]').forEach(i => { i.addEventListener('input', () => gloss(i.dataset.g)); gloss(i.dataset.g) });

/* quiz */
$('#b-quiz').innerHTML = '<div class="quiz" id="quiz"></div>';
let qi = 0, qs = [], picked = null;
const quiz = () => { const el = $('#quiz');
  if (qi >= D.quiz.length) { const sc = qs.reduce((a, b) => a + b, 0), L = [...D.levels].reverse().find(l => sc >= l.min), best = Math.max(sc, get('best', 0)); set('best', best);
    el.innerHTML = `<div class="result"><span class="mono" style="font-weight:700">${L.lv} · skor ${sc}/${D.quiz.length * 2}</span><div class="lv">${L.n}</div><p>${L.d}</p></div><div class="row"><button class="btn sm" id="qr">Ulangi kuis</button></div>`;
    $('#qr').onclick = () => { qi = 0; qs = []; picked = null; quiz() }; stats(); finish('quiz', true); if (L.lv === 'Level 3') unlock('Pro grower: paham pubertas!'); return }
  const Q = D.quiz[qi];
  el.innerHTML = `<div class="qtop"><span>soal ${qi + 1}/${D.quiz.length}</span><span>skor ${qs.reduce((a, b) => a + b, 0)}</span></div><div class="qbar"><i style="width:${Math.max(3, qi / D.quiz.length * 100)}%"></i></div><p class="qq">${Q.q}</p>
  <div class="opts">${Q.o.map((o, i) => `<button class="opt" data-i="${i}">${o[0]}</button>`).join('')}</div><div id="qe"></div>`;
  $$('.opt', el).forEach(b => b.onclick = () => { if (picked !== null) return; picked = +b.dataset.i; const pts = Q.o[picked][1];
    $$('.opt', el).forEach(x => { x.disabled = true; if (Q.o[+x.dataset.i][1] === 2) x.classList.add('right') }); if (pts < 2) b.classList.add('pick');
    $('#qe').innerHTML = `<div class="fb" style="${pts === 2 ? '' : '--fb:#fdeef4;--fbc:var(--hotd)'}"><b>${pts === 2 ? 'Tepat!' : 'Hampir!'}</b><p>${Q.e}</p></div><div class="row" style="margin-top:12px"><button class="btn sm" id="qn" style="${pts === 2 ? '--b:var(--green)' : ''}">${qi === D.quiz.length - 1 ? 'Lihat level' : 'Lanjut'}</button></div>`;
    $('#qn').onclick = () => { qs.push(pts); qi++; picked = null; quiz() }; $('#qn').focus() }) };
quiz();

/* confession wall */
$('#b-wall').innerHTML = `<form class="post" id="post"><label class="sr" for="wallText">Ceritamu</label><textarea id="wallText" maxlength="200" placeholder="Aku kira cuma aku yang…" required></textarea><div class="row" style="justify-content:space-between"><span class="hint" id="wallHint">Jangan tulis nama, sekolah, atau info pribadi. Maks 200 karakter.</span><button class="btn sm" type="submit">Tempel ke wall</button></div></form><div class="wall" id="wall" style="margin-top:16px"></div><p class="hint">Enam cerita pertama adalah contoh dari tim AVORA. Ceritamu tersimpan di perangkat ini; versi online akan dimoderasi sebelum tampil.</p>`;
const tints = ['var(--pink)', 'var(--butter)', 'var(--mint)', 'var(--blue)', 'var(--orange)'];
const wall = () => { const mine = get('wall', []), likes = get('likes', {}), all = [...mine.map(t => [t, 1]), ...D.wall.map(t => [t, 0])];
  $('#wall').innerHTML = all.map(([t, m], i) => { const id = 'w' + t.length + t.slice(0, 12), on = !!likes[id];
    return `<figure class="note" style="--n:${tints[i % tints.length]};--r:${(i % 3 - 1) * .7}deg"><div class="nb"></div><p>${esc(t)}</p><footer><span>${m ? 'ceritamu' : 'contoh'}</span><button class="metoo ${on ? 'on' : ''}" data-id="${esc(id)}" aria-pressed="${on}">aku juga${on ? ' ✓' : ''}</button></footer></figure>` }).join('') };
$('#wall').addEventListener('click', e => { const b = e.target.closest('.metoo'); if (!b) return; const l = get('likes', {}); l[b.dataset.id] = !l[b.dataset.id]; set('likes', l); wall() });
$('#post').addEventListener('submit', e => { e.preventDefault(); const ta = $('#wallText'); let t = ta.value.trim(); if (t.length < 8) { $('#wallHint').textContent = 'Ceritanya kependekan, tambah sedikit lagi ya.'; return }
  if (!/^aku kira cuma aku/i.test(t)) t = 'Aku kira cuma aku ' + t.replace(/^\w/, c => c.toLowerCase());
  const m = get('wall', []); m.unshift(t); set('wall', m.slice(0, 30)); ta.value = ''; $('#wallHint').textContent = 'Tertempel! Kamu nggak sendirian.'; wall(); unlock('Berani cerita!') });
wall();

/* reality check lab */
const lab = () => { const sel = get('lab', [3]), tot = sel.reduce((a, i) => a + D.lab[i][2], 0), pct = Math.min(100, tot / 50 * 100), over = tot > 50;
  $('#b-lab').innerHTML = `<div class="lab"><div class="score" style="--p:${pct};--sc2:${over ? 'var(--hot)' : tot > 25 ? 'var(--oranged)' : 'var(--green)'}"><div class="ring2"><span>${tot}g</span></div><div><b class="t">${over ? 'Lewat batas harian!' : tot > 25 ? 'Sudah lewat anjuran ideal WHO' : 'Masih aman'}</b><p>Total gula dari minuman yang kamu centang: sekitar ${(tot / 4).toFixed(1).replace('.0', '')} sendok teh. Batas Kemenkes 50 g, ideal WHO 25 g, dan itu belum termasuk makanan.</p></div></div>
  <div class="legend"><span>- - - = 25 g (ideal WHO)</span><span>bar penuh = 50 g (batas Kemenkes)</span></div>
  ${D.lab.map((d, i) => `<label class="drink" style="--c:${d[2] > 30 ? 'var(--hot)' : d[2] > 15 ? 'var(--orange)' : 'var(--mint)'}"><span><input type="checkbox" data-i="${i}" ${sel.includes(i) ? 'checked' : ''}><b>${d[0]}</b><small style="display:block;margin-left:28px">${d[1]}</small></span><span class="sbar"><i style="width:${Math.min(100, d[2] / 50 * 100)}%"></i></span><span class="g">${d[2]} g<small>${(d[2] / 4).toFixed(1).replace('.0', '')} sdt</small></span></label>`).join('')}
  <p class="hint">Angka adalah perkiraan dari label kemasan yang umum dan berbeda tiap merek. Hasil uji jajanan populer oleh tim AVORA akan ditampilkan di sini.</p></div>` };
$('#b-lab').addEventListener('change', e => { const i = +e.target.dataset.i, s = get('lab', [3]); set('lab', e.target.checked ? [...s, i] : s.filter(x => x !== i)); lab() });
lab();

/* habit check */
const HB = [['sleep', 'Tidur per malam', 4, 11, 7, ' jam'], ['screen', 'Layar untuk hiburan', 0, 10, 5, ' jam'], ['sweet', 'Minuman manis per hari', 0, 5, 2, ' gelas'], ['move', 'Aktivitas fisik', 0, 120, 30, ' menit']];
const hv = get('habit', {});
$('#b-habit').innerHTML = '<div style="display:grid;gap:14px">' + HB.map(h => `<div class="sl"><label for="hb-${h[0]}">${h[1]}<output id="o-${h[0]}"></output></label><input type="range" id="hb-${h[0]}" min="${h[2]}" max="${h[3]}" step="${h[0] === 'move' ? 10 : 1}" value="${hv[h[0]] ?? h[4]}"></div>`).join('') + '<div id="hres"></div></div>';
const habit = () => { const v = {}; HB.forEach(h => { v[h[0]] = +$('#hb-' + h[0]).value; $('#o-' + h[0]).textContent = v[h[0]] + h[5] }); set('habit', v);
  const s = { sleep: v.sleep >= 8 && v.sleep <= 10 ? 25 : v.sleep > 10 ? 18 : v.sleep === 7 ? 15 : v.sleep === 6 ? 8 : 2, screen: v.screen <= 2 ? 25 : v.screen <= 4 ? 18 : v.screen <= 6 ? 10 : 4, sweet: [25, 18, 10, 3, 3, 3][v.sweet], move: v.move >= 60 ? 25 : v.move >= 30 ? 15 : 6 };
  const tot = s.sleep + s.screen + s.sweet + s.move, tip = [];
  if (s.sleep < 25) tip.push(v.sleep > 10 ? 'Tidur lebih dari 10 jam terus-menerus? Coba cek apakah kamu sering capek.' : 'Tambah jam tidur sampai 8–10 jam: mulai dengan tidur 15 menit lebih awal.');
  if (s.screen < 25) tip.push('Kurangi layar hiburan ke 2 jam: aktifkan batas waktu aplikasi.');
  if (s.sweet < 25) tip.push('Ganti satu minuman manis dengan air putih atau teh tawar.');
  if (s.move < 25) tip.push('Kejar 60 menit gerak: jalan kaki, sepeda, atau main basket juga dihitung.');
  $('#hres').innerHTML = `<div class="score" style="--p:${tot};--sc2:${tot >= 85 ? 'var(--green)' : tot >= 60 ? 'var(--oranged)' : 'var(--hot)'}"><div class="ring2"><span>${tot}</span></div><div><b class="t">${tot >= 85 ? 'Healthy pro' : tot >= 60 ? 'On track' : 'Perlu upgrade'}</b><ul>${(tip.length ? tip : ['Pertahankan! Kebiasaanmu sudah sesuai anjuran.']).map(t => `<li>${t}</li>`).join('')}</ul></div></div>` };
$('#b-habit').addEventListener('input', habit); habit();

/* 30-day challenge */
let ck = get('chalNow', 'nosugar');
const chal = () => { const days = get('chal-' + ck, []), n = days.length; let streak = 0;
  if (n) for (let d = Math.max(...days); days.includes(d); d--) streak++;
  $('#b-chal').innerHTML = `<div style="display:grid;gap:16px"><div class="cpick" role="group" aria-label="Pilih tantangan">${D.challenges.map(c => `<button data-c="${c[0]}" aria-pressed="${c[0] === ck}">${c[1]}</button>`).join('')}</div>
  <div class="cstats"><div><b>${ico('i-cal')}${n}/30</b>hari selesai</div><div><b>${ico('i-flame')}${streak}</b>streak saat ini</div></div>
  <div class="qbar"><i style="width:${Math.max(3, n / 30 * 100)}%"></i></div>
  <div class="days">${Array.from({ length: 30 }, (_, i) => `<button class="day ${days.includes(i + 1) ? 'done' : ''}" data-d="${i + 1}" aria-pressed="${days.includes(i + 1)}" aria-label="Hari ${i + 1}">${i + 1}</button>`).join('')}</div>
  <div class="row" style="justify-content:space-between"><span class="hint">Klik hari untuk menandai atau membatalkan. Badge muncul di hari ke-7, 14, dan 30.</span><button class="btn sm alt" id="creset">Mulai ulang</button></div></div>` };
$('#b-chal').addEventListener('click', e => { const c = e.target.closest('[data-c]'), d = e.target.closest('[data-d]');
  if (c) { ck = c.dataset.c; set('chalNow', ck); chal() }
  if (d) { const n = +d.dataset.d; let days = get('chal-' + ck, []); const add = !days.includes(n); days = add ? [...days, n] : days.filter(x => x !== n); set('chal-' + ck, days); chal(); stats();
    if (add && [7, 14, 30].includes(days.length)) unlock(`${days.length} hari: ${D.challenges.find(x => x[0] === ck)[1]}`); $(`[data-d="${n}"]`).focus() }
  if (e.target.id === 'creset') { set('chal-' + ck, []); chal(); stats() } });
chal();

/* ---------- boot ---------- */
drawPath(); stats();
const jump = () => { const h = location.hash.slice(1); if (UNITS.some(u => u.k === h)) $('#' + h).scrollIntoView() };
addEventListener('hashchange', jump); if (location.hash) setTimeout(jump, 60);
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('nav.scroll a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)) }), { rootMargin: '-40% 0px -55% 0px' });
$$('main section[id]').forEach(s => navObs.observe(s));
const tick = () => { const d = new Date(); $('#clock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') };
tick(); setInterval(tick, 30000);
}
