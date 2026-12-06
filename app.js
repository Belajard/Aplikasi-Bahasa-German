'use strict';
/* Deutsch bis B1, v1. Semua data disimpan di HP lewat lapisan Store (mudah dipindah ke server nanti). */

/* ---------- util ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => dstr(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dstr(new Date(y, m - 1, d + n)); };
const dowOf = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
const fmtM = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const toM = (t) => { const [h, m] = (t || '00:00').split(':').map(Number); return h * 60 + m; };
const DAYN = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const dateLabel = (s) => { const [y, m, d] = s.split('-').map(Number); return `${DAYN[dowOf(s)]}, ${d} ${MON[m - 1]}`; };

const ICON = {
  home: '<path d="M4 11l8-7 8 7v9H4z"/>',
  path: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  cards: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4zM17 8a5 5 0 010 8"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  book: '<path d="M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h10"/>'
};
const svg = (k, s = 22, sw = 2, lbl = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${lbl ? `role="img" aria-label="${lbl}"` : 'aria-hidden="true"'}>${ICON[k]}</svg>`;

/* ---------- Store ---------- */
const KEY = 'deutsch.v1';
const DEFAULTS = () => ({
  v: 1, day: 1, theme: 'auto', sleepH: 7, travel: 30,
  shifts: [
    { id: 'pagi', name: 'Pagi', start: '06:00', end: '14:00', off: false },
    { id: 'sore', name: 'Sore', start: '14:00', end: '22:00', off: false },
    { id: 'malam', name: 'Malam', start: '22:00', end: '06:00', off: false },
    { id: 'libur', name: 'Libur', start: '00:00', end: '00:00', off: true }
  ],
  assign: {}, cards: {}, progress: {}, sentences: {}, todos: [], finishedOn: {}, lastBackup: '', created: todayStr()
});
const Store = {
  load() { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && typeof x === 'object' ? Object.assign(DEFAULTS(), x) : DEFAULTS(); } catch (e) { return DEFAULTS(); } },
  save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
};
let S = Store.load();
function save() { if (!Store.save(S)) toast('Penyimpanan gagal atau diblokir. Ekspor cadangan sekarang.'); }
const P = (n) => S.progress[n] || (S.progress[n] = {});

function applyTheme() { const r = document.documentElement; if (S.theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', S.theme); }

/* ---------- kata ---------- */
const WORDS = [], WBY = {};
Object.keys(DAYS).forEach((n) => DAYS[n].words.forEach((w, i) => {
  const o = { id: `d${n}w${i + 1}`, day: +n, de: w[0], art: w[1], pl: w[2], id_: w[3], ex: w[4], exid: w[5] };
  WORDS.push(o); WBY[o.id] = o;
}));
const label = (w) => (w.art ? `${w.art} ${w.de}` : w.de);
const dtype = (n) => ((n - 1) % 7) + 1;
const dueIds = () => Object.keys(S.cards).filter((id) => WBY[id] && S.cards[id].due <= Date.now()).sort((a, b) => S.cards[a].due - S.cards[b].due);

function rate(id, q) {
  const c = S.cards[id] || { ivl: 0, reps: 0, lapses: 0, due: 0 };
  const now = Date.now();
  if (q === 0) { c.ivl = 0; c.due = now + 10 * 60000; c.lapses++; }
  else if (q === 1) { c.ivl = Math.max(1, Math.round((c.ivl || 0.5) * 1.2)); c.due = now + c.ivl * 864e5; c.reps++; }
  else { c.ivl = c.ivl < 1 ? 4 : Math.round(c.ivl * 2.5); c.due = now + c.ivl * 864e5; c.reps++; }
  S.cards[id] = c; save();
}
function hintFor(id, q) {
  const c = S.cards[id] || { ivl: 0 };
  if (q === 0) return '10 menit';
  const d = q === 1 ? Math.max(1, Math.round((c.ivl || 0.5) * 1.2)) : (c.ivl < 1 ? 4 : Math.round(c.ivl * 2.5));
  return d === 1 ? '1 hari' : d + ' hari';
}

/* ---------- penjadwal shift ---------- */
function shiftFor(ds) {
  const id = S.assign[ds];
  return S.shifts.find((x) => x.id === id) || S.shifts.find((x) => x.off) || S.shifts[0];
}
const isOff = (sh) => !sh || sh.off || toM(sh.start) === toM(sh.end);
function mergeIv(iv) {
  iv.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const x of iv) {
    if (x[1] <= x[0]) continue;
    const l = out[out.length - 1];
    if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else out.push([x[0], x[1]]);
  }
  return out;
}
function dayInfo(ds) {
  const sh = shiftFor(ds), pv = shiftFor(addDays(ds, -1));
  const T = Number(S.travel) || 0, SL = (Number(S.sleepH) || 7) * 60;
  const shiftSegs = [], sleep = [], busy = [];
  let nightToday = false, spill = null;
  if (!isOff(pv)) { const ps = toM(pv.start), pe = toM(pv.end); if (pe < ps) spill = pe; }
  let shStart = 99999;
  if (!isOff(sh)) {
    const s = toM(sh.start), e = toM(sh.end); shStart = s;
    if (e < s) { shiftSegs.push([s, 1440]); busy.push([Math.max(0, s - T - 30), 1440]); nightToday = true; }
    else { shiftSegs.push([s, e]); busy.push([Math.max(0, s - T - 30), Math.min(1440, e + T)]); }
  }
  if (spill !== null) {
    shiftSegs.push([0, spill]); busy.push([0, Math.min(1440, spill + T)]);
    const ss = Math.min(1440, spill + T), se = Math.min(1440, ss + SL);
    sleep.push([ss, se]); busy.push([ss, se]);
  } else {
    const w = Math.max(0, Math.min(1440, 23 * 60 + SL - 1440));
    if (w > 0) { sleep.push([0, w]); busy.push([0, w]); }
  }
  if (!nightToday) { sleep.push([23 * 60, 1440]); busy.push([23 * 60, 1440]); }
  const bm = mergeIv(busy.slice());
  let free = [], cur = 0;
  for (const b of bm) { if (b[0] > cur) free.push([cur, b[0]]); cur = Math.max(cur, b[1]); }
  if (cur < 1440) free.push([cur, 1440]);
  free = free.map(([a, b]) => [Math.max(a, 330), Math.min(b, 1350)]).filter((x) => x[1] - x[0] >= 25);
  const wakeEnds = sleep.map((x) => x[1]);
  const NEED = 120;
  let blocks = [];
  const full = free.filter((x) => x[1] - x[0] >= NEED);
  if (full.length) {
    const sc = (x) => Math.min(x[1] - x[0], 240) + (x[1] <= shStart ? 30 : 0);
    full.sort((a, b) => sc(b) - sc(a) || a[0] - b[0]);
    const f = full[0];
    const afterWake = wakeEnds.some((w) => Math.abs(w - f[0]) <= 1);
    let s = f[0] + (afterWake ? 60 : 30);
    if (s + NEED > f[1]) s = f[1] - NEED;
    blocks = [[s, s + NEED]];
  } else {
    let rem = NEED;
    const cand = free.slice().sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    for (const x of cand) {
      if (rem <= 0) break;
      const len = x[1] - x[0], take = Math.min(len, rem), s = x[0] + Math.min(30, len - take);
      blocks.push([s, s + take]); rem -= take;
    }
    blocks.sort((a, b) => a[0] - b[0]);
  }
  const total = blocks.reduce((a, b) => a + b[1] - b[0], 0);
  return { sh, off: isOff(sh), shiftSegs, sleep, blocks, total };
}
function tlBar(info, h = 22) {
  const seg = (arr, cls) => arr.map(([a, b]) => `<i class="${cls}" style="left:${a / 14.4}%;width:${(b - a) / 14.4}%"></i>`).join('');
  return `<div class="tl" style="height:${h}px" role="img" aria-label="Jam kerja, tidur, dan saran belajar dalam 24 jam">${seg(info.sleep, 'sl')}${seg(info.shiftSegs, 'sh')}${seg(info.blocks, 'st')}</div>`;
}
const blockText = (info) => info.blocks.map((b) => `${fmtM(b[0])} - ${fmtM(b[1])}`).join(' dan ');

/* ---------- rencana harian ---------- */
function plan(n) {
  const t = dtype(n), c = DAYS[n], p = P(n), due = dueIds().length;
  const T = [];
  const review = (min) => ({ id: 'review', title: 'Review kata jatuh tempo', sub: due ? `${due} kata menunggu` : 'Tidak ada yang jatuh tempo', min, done: !!p.reviewDone || due === 0 });
  if (t <= 5) {
    if (c) T.push({ id: 'new', title: '20 kata baru', sub: c.theme, min: 20, done: !!p.newDone });
    T.push(review(15));
    if (c) {
      T.push({ id: 'grammar', title: 'Catatan tata bahasa', sub: c.gtitle, min: 25, done: !!p.grammar });
      T.push({ id: 'write', title: 'Tulis 5 kalimat', sub: 'Pakai kata hari ini. Koreksi AI menyusul di v1.2', min: 20, done: !!p.write });
      T.push({ id: 'speak', title: 'Dengar dan tirukan', sub: '8 kalimat contoh dengan suara', min: 25, done: !!p.speak });
    } else {
      T.push({ id: 'manual', title: 'Belajar mandiri', sub: 'Paket konten hari ini belum tersedia', min: 90, done: !!p.manual });
    }
    T.push({ id: 'quiz', title: 'Checkpoint harian', sub: 'Lulus 80% untuk melanjutkan', min: 15, done: !!(p.quiz && p.quiz.passed) });
  } else if (t === 6) {
    T.push(review(15));
    T.push({ id: 'quiz', title: 'Ujian kosakata mingguan', sub: 'Kata minggu ini, lulus 85%', min: 20, done: !!(p.quiz && p.quiz.passed) });
    T.push({ id: 'manual', title: 'Ulang materi yang masih lemah', sub: 'Buka kembali catatan atau kata yang sering salah', min: 85, done: !!p.manual });
  } else {
    T.push(review(30));
    T.push({ id: 'quiz', title: 'Ujian gabungan', sub: 'Semua kata yang sudah dipelajari, lulus 80%', min: 20, done: !!(p.quiz && p.quiz.passed) });
    T.push({ id: 'manual', title: 'Latihan modul bergilir', sub: 'Pilih satu: Lesen, Hören, Schreiben, atau Sprechen', min: 70, done: !!p.manual });
  }
  return T;
}
function canFinish(n, tasks) {
  const q = P(n).quiz;
  return tasks.every((x) => {
    if (x.id === 'quiz') return q && (q.passed || q.attempts >= 2);
    if (x.id === 'new' || x.id === 'review') return x.done;
    return true;
  });
}

/* ---------- UI dasar ---------- */
let ui = { tab: 'today', sub: '' };
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
function speak(text) {
  if (!('speechSynthesis' in window)) { toast('Suara tidak tersedia di browser ini.'); return; }
  const u = new SpeechSynthesisUtterance(text.replace(/\//g, ' '));
  u.lang = 'de-DE'; u.rate = 0.85;
  const vs = speechSynthesis.getVoices();
  const v = vs.find((x) => x.lang && x.lang.toLowerCase().replace('_', '-').startsWith('de'));
  if (v) u.voice = v; else if (vs.length) toast('Suara Jerman belum terpasang. Pasang lewat Pengaturan Android, Text-to-speech.');
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function openSheet(html) { const s = $('#sheet'); s.innerHTML = `<div class="in">${html}</div>`; s.hidden = false; s.scrollTop = 0; }
function closeSheet() { const s = $('#sheet'); s.hidden = true; s.innerHTML = ''; s.onclick = null; render(); }
const sheetHead = (title, right = '') => `<div class="row"><button class="ic" data-a="close" aria-label="Tutup">${svg('x', 20)}</button><div class="grow row sp"><strong>${esc(title)}</strong><span class="muted small">${right}</span></div></div>`;

/* ---------- sesi kartu ---------- */
function cardSession(title, ids, onDone) {
  const q = ids.slice(), total = ids.length; let done = 0, rev = false;
  const sh = $('#sheet');
  const draw = () => {
    if (!q.length) { closeSheet(); onDone(); return; }
    const w = WBY[q[0]];
    openSheet(`${sheetHead(title, done + ' / ' + total)}<div class="bar"><i style="width:${(done / total) * 100}%"></i></div>
      <section class="fc">
        <div class="col" style="gap:10px">${w.art ? `<span class="art ${w.art}">${w.art}</span>` : ''}
          <div class="word">${esc(w.de)}</div>
          <div><button class="ic fill" data-a="say" aria-label="Putar suara">${svg('sound', 20)}</button></div></div>
        ${rev ? `<div class="col" style="gap:8px"><div class="eyebrow">Arti</div><div class="big" style="font-size:22px">${esc(w.id_)}</div>
          ${w.pl ? `<div class="muted">Jamak: die ${esc(w.pl)}</div>` : ''}
          <div style="border-top:1px solid var(--line);padding-top:12px;margin-top:6px"><div style="font-weight:500;font-size:17px">${esc(w.ex)}</div><div class="muted">${esc(w.exid)}</div></div></div>`
          : '<div class="muted" style="text-align:center">Ingat dulu artinya, lalu tampilkan jawaban.</div>'}
      </section>
      ${rev ? `<div class="rates"><button class="rate" data-a="r0">Lupa<small>${hintFor(w.id, 0)}</small></button><button class="rate" data-a="r1">Ragu<small>${hintFor(w.id, 1)}</small></button><button class="rate good" data-a="r2">Ingat<small>${hintFor(w.id, 2)}</small></button></div>`
        : '<button class="btn pri block" data-a="show">Tampilkan jawaban</button>'}`);
    sh.onclick = (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'close') return closeSheet();
      if (a === 'say') return speak(label(w));
      if (a === 'show') { rev = true; return draw(); }
      if (a[0] === 'r') {
        const r = Number(a[1]); rate(w.id, r); q.shift();
        if (r === 0) q.push(w.id); else done++;
        rev = false; draw();
      }
    };
  };
  draw();
}
function startNew(n) {
  const c = DAYS[n]; if (!c) return;
  if (dueIds().length > 80) { toast('Antrean review terlalu panjang. Selesaikan review dulu, kata baru ditunda.'); return; }
  const ids = c.words.map((_, i) => `d${n}w${i + 1}`).filter((id) => !S.cards[id]);
  if (!ids.length) { P(n).newDone = true; save(); return render(); }
  cardSession('Kata baru', ids, () => { P(n).newDone = true; save(); toast('20 kata baru selesai.'); render(); });
}
function startReview(n) {
  const ids = dueIds().slice(0, 60);
  if (!ids.length) { P(n).reviewDone = true; save(); toast('Tidak ada kata jatuh tempo.'); return render(); }
  cardSession('Review', ids, () => { P(n).reviewDone = true; save(); toast('Review selesai.'); render(); });
}

/* ---------- kuis ---------- */
function buildQuiz(n) {
  const t = dtype(n), c = DAYS[n];
  const learned = WORDS.filter((w) => S.cards[w.id]);
  const today = c ? c.words.map((_, i) => WBY[`d${n}w${i + 1}`]) : [];
  let name, pass, pick;
  if (t <= 5) {
    name = 'Checkpoint harian'; pass = 0.8;
    const old = learned.filter((w) => w.day !== n);
    pick = shuffle(today).slice(0, 10).concat(shuffle(old).slice(0, 5));
    if (pick.length < 15) pick = pick.concat(shuffle(learned.filter((w) => !pick.includes(w))).slice(0, 15 - pick.length));
  } else if (t === 6) {
    name = 'Ujian kosakata mingguan'; pass = 0.85;
    const wk = learned.filter((w) => w.day > n - 6 && w.day < n);
    pick = shuffle(wk.length ? wk : learned).slice(0, 50);
  } else {
    name = 'Ujian gabungan'; pass = 0.8; pick = shuffle(learned).slice(0, 20);
  }
  if (pick.length < 4) return null;
  const items = shuffle(pick).map((w) => {
    const seen = new Set([w.id_]), dis = [];
    for (const x of shuffle(WORDS)) { if (!seen.has(x.id_)) { seen.add(x.id_); dis.push(x); } if (dis.length === 3) break; }
    return { w, opts: shuffle([{ t: w.id_, ok: true }, ...dis.map((x) => ({ t: x.id_, ok: false }))]) };
  });
  return { name, pass, items };
}
function quizSession(n) {
  const c = DAYS[n];
  if (dtype(n) <= 5 && c && !P(n).newDone) { toast('Selesaikan 20 kata baru dulu.'); return; }
  const cfg = buildQuiz(n);
  if (!cfg) { toast('Belum cukup kata yang dipelajari untuk kuis.'); return; }
  const sh = $('#sheet'), N = cfg.items.length; let i = 0, ok = 0, picked = -1; const wrong = [];
  const result = () => {
    const pct = ok / N, pass = pct >= cfg.pass, p = P(n);
    const q = p.quiz || { attempts: 0, best: 0, passed: false };
    q.attempts++; q.best = Math.max(q.best, Math.round(pct * 100)); q.passed = q.passed || pass; p.quiz = q;
    wrong.forEach((w) => rate(w.id, 0)); save();
    const msg = pass ? 'Lulus.' : q.attempts >= 2 ? 'Belum lulus, tapi hari berikutnya tetap terbuka. Kata yang salah masuk review.' : 'Belum lulus. Coba sekali lagi.';
    openSheet(`${sheetHead(cfg.name)}
      <section class="col" style="gap:12px"><div class="eyebrow">Hasil</div><div class="big" style="font-size:48px">${Math.round(pct * 100)}%</div>
      <p>${ok} dari ${N} benar. Batas lulus ${Math.round(cfg.pass * 100)}%.</p><p class="${pass ? '' : 'acct'}"><strong>${msg}</strong></p>
      ${wrong.length ? `<div class="eyebrow" style="margin-top:8px">Yang perlu diulang</div><div class="list">${wrong.map((w) => `<div style="padding:10px 0"><strong>${esc(label(w))}</strong> <span class="muted">${esc(w.id_)}</span></div>`).join('')}</div>` : ''}</section>
      <div class="row">${!pass && q.attempts < 2 ? '<button class="btn block" data-a="again">Ulangi</button>' : ''}<button class="btn pri block" data-a="done">Selesai</button></div>`);
    sh.onclick = (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'again') return quizSession(n);
      closeSheet();
    };
  };
  const draw = () => {
    if (i >= N) return result();
    const it = cfg.items[i], w = it.w;
    openSheet(`${sheetHead(cfg.name, (i + 1) + ' / ' + N)}<div class="bar"><i style="width:${(i / N) * 100}%"></i></div>
      <section class="col" style="gap:14px;flex:1"><div class="eyebrow">Apa artinya?</div>
        <div class="row" style="align-items:flex-start"><div class="col grow">${w.art ? `<span class="art ${w.art}">${w.art}</span>` : ''}<div class="word" style="font-size:38px">${esc(w.de)}</div></div>
        <button class="ic fill" data-a="say" aria-label="Putar suara">${svg('sound', 20)}</button></div>
        <div class="col" style="gap:10px;margin-top:8px">${it.opts.map((o, k) => `<button class="opt ${picked < 0 ? '' : o.ok ? 'ok' : k === picked ? 'bad' : ''}" data-a="o${k}" ${picked >= 0 ? 'disabled' : ''}><span>${esc(o.t)}</span>${picked >= 0 ? (o.ok ? '<span class="tag">Benar</span>' : k === picked ? '<span class="tag">Salah</span>' : '') : ''}</button>`).join('')}</div></section>
      ${picked >= 0 ? `<button class="btn pri block" data-a="next">${i + 1 < N ? 'Lanjut' : 'Lihat hasil'}</button>` : ''}`);
    sh.onclick = (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'close') return closeSheet();
      if (a === 'say') return speak(label(w));
      if (a === 'next') { i++; picked = -1; return draw(); }
      if (a[0] === 'o' && picked < 0) { picked = Number(a.slice(1)); if (it.opts[picked].ok) ok++; else wrong.push(w); draw(); }
    };
  };
  draw();
}

/* ---------- lembar tugas lain ---------- */
function grammarSheet(n) {
  const c = DAYS[n];
  openSheet(`${sheetHead('Catatan tata bahasa')}<div class="col" style="gap:6px"><div class="eyebrow">Hari ${n}</div><h2>${esc(c.gtitle)}</h2></div>
    <div class="col" style="gap:12px">${c.notes.map((x) => `<div class="box" style="border-width:1px"><span>${esc(x)}</span></div>`).join('')}</div>
    <button class="btn pri block" data-a="ok">Sudah kubaca</button>`);
  $('#sheet').onclick = (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'ok') { P(n).grammar = true; save(); toast('Tercatat.'); }
    closeSheet();
  };
}
function writeSheet(n) {
  const c = DAYS[n], cur = S.sentences[n] || ['', '', '', '', ''];
  const hints = shuffle(c.words).slice(0, 5);
  openSheet(`${sheetHead('Tulis 5 kalimat')}<p class="muted">Buat satu kalimat untuk tiap kata di bawah, lalu bandingkan dengan contoh di kartu kata. Koreksi otomatis oleh AI menyusul di v1.2.</p>
    <div class="row" style="flex-wrap:wrap;gap:8px">${hints.map((w) => `<span class="chip">${esc(label(w))}</span>`).join('')}</div>
    ${[0, 1, 2, 3, 4].map((i) => `<label class="f">Kalimat ${i + 1}<textarea data-i="${i}" maxlength="200" rows="2"></textarea></label>`).join('')}
    <button class="btn pri block" data-a="save">Simpan</button>`);
  const sh = $('#sheet');
  sh.querySelectorAll('textarea').forEach((t) => { t.value = cur[Number(t.dataset.i)] || ''; });
  sh.onclick = (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'save') {
      const arr = [...sh.querySelectorAll('textarea')].map((t) => t.value.trim());
      S.sentences[n] = arr;
      if (arr.filter((x) => x.length >= 3).length >= 5) { P(n).write = true; toast('5 kalimat tersimpan.'); } else toast('Tersimpan. Lengkapi 5 kalimat untuk mencentang tugas.');
      save();
    }
    closeSheet();
  };
}
function speakSheet(n) {
  const c = DAYS[n], ws = shuffle(c.words).slice(0, 8).map((w) => WORDS.find((x) => x.de === w[0] && x.day === n));
  openSheet(`${sheetHead('Dengar dan tirukan')}<p class="muted">Putar tiap kalimat, lalu ucapkan keras-keras dan tiru ritmenya, tiga kali. Aplikasi belum menilai ucapanmu (fitur pronunciation menyusul di v1.2).</p>
    <div class="list">${ws.map((w, i) => `<div class="row" style="padding:12px 0"><button class="ic fill" data-a="say" data-i="${i}" aria-label="Putar kalimat ${i + 1}">${svg('sound', 20)}</button><div class="grow col" style="gap:2px"><strong style="font-weight:500;font-size:17px">${esc(w.ex)}</strong><span class="muted small">${esc(w.exid)}</span></div></div>`).join('')}</div>
    <button class="btn pri block" data-a="ok">Sudah kutirukan semua</button>`);
  $('#sheet').onclick = (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'say') return speak(ws[Number(b.dataset.i)].ex);
    if (a === 'ok') { P(n).speak = true; save(); toast('Tercatat.'); }
    closeSheet();
  };
}

/* ---------- tampilan utama ---------- */
const taskRow = (x) => `<button class="task ${x.done ? 'done' : ''} ${x.id === 'quiz' ? 'gate' : ''}" data-a="task" data-id="${x.id}">
  <span class="chk">${x.done ? svg('check', 14, 3) : ''}</span>
  <span class="grow col" style="gap:2px"><span class="t">${esc(x.title)}</span><span class="muted small">${esc(x.sub)}</span></span>
  <span class="muted small">${x.min} mnt</span></button>`;

function viewToday() {
  const n = S.day;
  if (n > 180) return '<h1>Selamat.</h1><p>180 hari selesai. Jadwalkan simulasi ujian penuh dan cek pendaftaran ujian resmi.</p>';
  const ds = todayStr(), info = dayInfo(ds), hr = new Date().getHours();
  const greet = hr < 11 ? 'Guten Morgen.' : hr < 18 ? 'Guten Tag.' : 'Guten Abend.';
  const tasks = plan(n);
  const tot = tasks.reduce((a, x) => a + x.min, 0), dn = tasks.filter((x) => x.done).reduce((a, x) => a + x.min, 0);
  const bt = blockText(info);
  const shiftLabel = info.off ? 'Hari ini libur' : `Hari ini shift ${info.sh.name.toLowerCase()}, ${info.sh.start}-${info.sh.end}`;
  const sub = !info.blocks.length ? 'Sisihkan 25 menit untuk review kata kalau sempat.' : info.blocks.length === 1 ? 'Satu blok 2 jam di luar jam kerja, perjalanan, dan tidur.' : `Dipecah jadi ${info.blocks.length} blok, ${info.total} menit tersedia.`;
  const bakOld = S.day > 3 && (!S.lastBackup || (Date.now() - new Date(S.lastBackup).getTime()) / 864e5 >= 7);
  const todos = S.todos.map((x) => `<div class="task ${x.done ? 'done' : ''}" style="min-height:52px"><button class="chk" data-a="todo" data-id="${x.id}" aria-label="${x.done ? 'Batalkan centang' : 'Centang'} ${esc(x.text)}" style="background:${x.done ? 'var(--pri)' : 'transparent'};border-color:${x.done ? 'var(--pri)' : 'var(--ink)'}">${x.done ? svg('check', 14, 3) : ''}</button><span class="grow t" style="font-weight:500;overflow-wrap:anywhere">${esc(x.text)}</span><button class="ic" style="width:36px;height:36px;border-color:transparent" data-a="deltodo" data-id="${x.id}" aria-label="Hapus tugas">${svg('trash', 18)}</button></div>`).join('');
  const t = dtype(n);
  const tag = t <= 5 ? `Hari ${n} · materi baru` : t === 6 ? `Hari ${n} · ujian kosakata mingguan` : `Hari ${n} · review gabungan`;
  return `<div class="row sp" style="align-items:flex-end"><div class="col" style="gap:4px"><span class="muted small" style="font-size:13px;font-weight:500">${dateLabel(ds)}</span><h1>${greet}</h1></div>
      <div class="col" style="align-items:flex-end;gap:0"><span class="big" style="font-size:30px;color:var(--pri)">${n}<span class="muted" style="font-size:15px;font-weight:500"> / 180</span></span><span class="muted small">hari belajar</span></div></div>
    <section class="dark"><div class="row sp"><span class="eyebrow">${esc(shiftLabel)}</span></div>
      <div class="col" style="gap:6px"><span class="big">${bt ? 'Belajar jam ' + bt : 'Tidak ada jendela hari ini'}</span><span class="muted" style="font-size:13px">${sub}</span></div>
      ${tlBar(info)}<div class="ticks muted"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
      <button class="btn" style="color:var(--ondark);border-color:var(--darkmuted);min-height:44px" data-a="jadwal">Atur jadwal shift</button></section>
    ${bakOld ? '<div class="box" style="border-color:var(--acc)"><strong>Waktunya cadangan mingguan</strong><span class="muted small">Data hanya ada di HP ini. Ekspor sekarang supaya aman.</span><button class="btn" data-a="tosettings">Buka cadangan</button></div>' : ''}
    <div class="col" style="gap:4px"><div class="row sp"><h2>Rencana 2 jam</h2><span class="muted small" style="font-size:13px">${dn} dari ${tot} menit</span></div><div class="muted small">${tag}</div>
      <div class="bar"><i style="width:${tot ? (dn / tot) * 100 : 0}%"></i></div></div>
    <div>${tasks.map(taskRow).join('')}</div>
    <div class="col" style="gap:8px"><button class="btn acc block" data-a="finish" ${canFinish(n, tasks) ? '' : 'disabled'}>Selesaikan hari ${n}</button>
      ${canFinish(n, tasks) ? '' : '<span class="muted small" style="text-align:center">Tombol aktif setelah kata baru, review, dan checkpoint selesai.</span>'}</div>
    <div class="col" style="gap:8px"><h2>Tugasku</h2>${todos || '<span class="muted small">Belum ada tugas buatan sendiri.</span>'}
      <form data-f="todo" class="row"><input type="text" name="t" maxlength="100" placeholder="Misalnya: tonton satu video Jerman" aria-label="Tugas baru"><button class="btn" type="submit">Tambah</button></form></div>`;
}

function viewJadwal() {
  const days = Array.from({ length: 14 }, (_, i) => addDays(todayStr(), i));
  const opts = (sel) => S.shifts.map((s) => `<option value="${esc(s.id)}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}${s.off ? '' : ` (${s.start}-${s.end})`}</option>`).join('');
  return `<div class="row"><button class="ic" data-a="back" aria-label="Kembali">${svg('back', 20)}</button><h2 style="font-size:28px">Jadwal shift</h2></div>
    <p class="muted" style="font-size:14px;line-height:1.45">Pilih shift untuk 14 hari ke depan. Aplikasi mencari jendela 2 jam terbaik di luar jam kerja, perjalanan, dan tidur, lalu memecahnya kalau perlu.</p>
    <div class="row"><select id="fillSel" aria-label="Shift untuk diisi massal">${opts('')}</select><button class="btn" data-a="fill" style="white-space:nowrap">Isi 14 hari</button></div>
    <div>${days.map((ds) => {
      const inf = dayInfo(ds), cur = shiftFor(ds).id, bt = blockText(inf);
      return `<div class="winrow"><div class="row sp"><strong style="font-size:14px">${dateLabel(ds)}</strong><span class="chip gold">${bt || 'Tidak ada jendela'}</span></div>
        <select data-a="assign" data-d="${ds}" aria-label="Shift ${dateLabel(ds)}">${opts(cur)}</select>${tlBar(inf, 12)}</div>`;
    }).join('')}</div>
    <div class="row small muted" style="gap:16px;flex-wrap:wrap"><span class="row" style="gap:6px"><i style="width:12px;height:12px;background:var(--shiftbar);border-radius:3px;display:inline-block"></i>Jam kerja</span><span class="row" style="gap:6px"><i style="width:12px;height:12px;background:var(--sleep);border-radius:3px;display:inline-block"></i>Tidur</span><span class="row" style="gap:6px"><i style="width:12px;height:12px;background:var(--gold);border-radius:3px;display:inline-block"></i>Saran belajar</span></div>
    <p class="muted small">Waktu tidur dan perjalanan bisa diubah di Pengaturan.</p>`;
}

function viewJalur() {
  const n = S.day, learned = Object.keys(S.cards).length;
  const strong = Object.values(S.cards).filter((c) => c.ivl >= 21).length;
  const curB = BLOCKS.find((b) => n >= b.a && n <= b.b) || BLOCKS[BLOCKS.length - 1];
  const steps = BLOCKS.map((b, i) => {
    const done = n > b.b, cur = b === curB && n <= 180;
    const pct = cur ? Math.round(((n - b.a) / (b.b - b.a + 1)) * 100) : done ? 100 : 0;
    const gate = b.n === 2 ? 'Gerbang A1, hari 60' : b.n === 4 ? 'Gerbang A2, hari 120' : b.n === 6 ? 'Simulasi ujian B1, hari 175' : '';
    return `<div class="step"><span class="node ${done ? 'done' : cur ? 'cur' : ''}"></span><div class="grow col" style="gap:4px"><div class="row sp"><strong>Blok ${b.n}: ${esc(b.lv)}</strong><span class="muted small">Hari ${b.a}-${b.b}</span></div>
      <span class="muted small">${esc(b.t)}</span>${cur || done ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}
      ${gate ? `<span class="small acct" style="font-weight:600">${gate} · ujian ini tersedia di versi berikutnya</span>` : ''}</div></div>`;
  }).join('');
  return `<div class="col" style="gap:4px"><span class="muted small" style="font-size:13px;font-weight:500">Target ujian B1 · 180 hari</span><h1>Jalur kamu</h1></div>
    <div class="grid2"><div class="box"><span class="muted small">Hari belajar</span><span class="big">${Math.min(n, 180)}<span class="muted small"> / 180</span></span></div>
      <div class="box"><span class="muted small">Kata dipelajari</span><span class="big">${learned}</span></div>
      <div class="box"><span class="muted small">Kata kuat (≥ 21 hari)</span><span class="big">${strong}</span></div>
      <div class="box"><span class="muted small">Jatuh tempo</span><span class="big">${dueIds().length}</span></div></div>
    <div class="col" style="gap:8px"><span class="eyebrow">Empat modul ujian</span><div class="grid2">${['Lesen', 'Hören', 'Schreiben', 'Sprechen'].map((m) => `<div class="box" style="border-width:1px"><strong>${m}</strong><span class="muted small">Belum dinilai</span></div>`).join('')}</div>
      <span class="muted small">Penilaian per modul menyusul bersama ujian gerbang dan simulasi.</span></div>
    <div class="col" style="gap:12px;margin-top:4px">${steps}</div>
    <div class="col" style="gap:8px"><h2>Latihan soal resmi Goethe B1</h2>
      <p class="muted small" style="font-size:13px;line-height:1.45">Soal asli dari Goethe-Institut, dibuka di tab baru. Kerjakan Model Soal dulu sebagai simulasi (sekitar hari 175), lalu Soal Latihan untuk modul yang lemah. Kunci jawaban tidak disediakan di halamannya.</p>
      <div class="list">${OFFICIAL.map((o) => `<a class="ext" href="${o.u}" target="_blank" rel="noopener"><span class="grow col" style="gap:2px"><strong>${esc(o.t)}</strong><span class="muted small">${esc(o.d)}</span></span><span class="chip">${o.k}</span></a>`).join('')}</div>
      <a class="link" href="https://www.goethe.de/ins/id/id/sta/jak/prf/gzb1/ueb.html" target="_blank" rel="noopener" style="align-self:flex-start">Halaman resmi di Goethe-Institut Jakarta</a></div>`;
}
const OFFICIAL = [
  { t: 'Model Soal B1 Dewasa', d: 'Simulasi ujian lengkap, 4 modul', k: 'PDF', u: 'https://www.goethe.de/pro/relaunch/prf/materialien/B1/b1_modellsatz_erwachsene.pdf' },
  { t: 'Model Soal B1 Dewasa, Hören', d: 'Rekaman modul mendengar, 37 menit', k: 'Video', u: 'https://goethemp4s.akamaized.net/resources/files/mp454/b1_modellsatz_erwachsene-v19.mp4' },
  { t: 'Soal Latihan B1 Dewasa', d: 'Set latihan tambahan, 4 modul', k: 'PDF', u: 'https://www.goethe.de/pro/relaunch/prf/materialien/B1/B1_Uebungssatz_Erwachsene.pdf' },
  { t: 'Soal Latihan B1 Dewasa, Hören', d: 'Rekaman modul mendengar, 39 menit', k: 'Video', u: 'https://goethemp4s.akamaized.net/resources/files/mp454/b1_uebungssatz_erwachsene-v18.mp4' }
];

function dictResults(q) {
  const k = q.trim().toLowerCase();
  if (!k) return '<p class="muted small" style="padding:12px 0">Ketik kata Jerman atau artinya dalam bahasa Indonesia.</p>';
  const ws = WORDS.filter((w) => w.de.toLowerCase().includes(k) || w.id_.toLowerCase().includes(k)).slice(0, 30);
  const enc = encodeURIComponent(q.trim());
  const ext = `<div class="col" style="gap:8px;padding:12px 0"><span class="muted small">${ws.length ? 'Tidak ketemu yang kamu cari?' : 'Tidak ada di daftar kata aplikasi.'} Cari di kamus online (tab baru):</span>
    <div class="grid2"><a class="btn" href="https://glosbe.com/de/id/${enc}" target="_blank" rel="noopener">Glosbe DE-ID</a><a class="btn" href="https://en.wiktionary.org/wiki/${enc}#German" target="_blank" rel="noopener">Wiktionary</a></div></div>`;
  return ws.map((w) => `<div class="row" style="padding:10px 0"><div class="grow col" style="gap:2px"><span>${w.art ? `<span class="art ${w.art}" style="margin-right:8px;font-size:12px;padding:2px 10px">${w.art}</span>` : ''}<strong>${esc(w.de)}</strong>${w.pl ? `<span class="muted small"> · die ${esc(w.pl)}</span>` : ''}</span><span class="muted small">${esc(w.id_)}</span><span class="small" style="font-size:13px">${esc(w.ex)}</span></div><button class="ic" style="width:40px;height:40px" data-a="say" data-id="${w.id}" aria-label="Putar ${esc(w.de)}">${svg('sound', 18)}</button></div>`).join('') + ext;
}
function viewKamus() {
  return `<div class="col" style="gap:4px"><span class="muted small" style="font-size:13px;font-weight:500">Jerman ↔ Indonesia</span><h1>Kamus</h1></div>
    <input type="search" id="dq" placeholder="Cari kata Jerman atau Indonesia" aria-label="Cari di kamus" autocomplete="off">
    <div id="dlist" class="list">${dictResults('')}</div>
    <p class="muted small">Kamus bawaan berisi kata-kata paket belajar (100 kata saat ini). Untuk kata lain, aplikasi membuka kamus online, jadi perlu internet.</p>`;
}

function vocabList(q) {
  const k = q.trim().toLowerCase();
  const ws = WORDS.filter((w) => S.cards[w.id] && (!k || w.de.toLowerCase().includes(k) || w.id_.toLowerCase().includes(k)));
  if (!ws.length) return `<p class="muted small" style="padding:12px 0">${k ? 'Tidak ada kata yang cocok.' : 'Belum ada kata. Mulai dari kata baru hari ini.'}</p>`;
  return ws.map((w) => `<div class="row" style="padding:10px 0"><div class="grow col" style="gap:2px"><span>${w.art ? `<span class="art ${w.art}" style="margin-right:8px;font-size:12px;padding:2px 10px">${w.art}</span>` : ''}<strong>${esc(w.de)}</strong>${w.pl ? `<span class="muted small"> · die ${esc(w.pl)}</span>` : ''}</span><span class="muted small">${esc(w.id_)}</span></div><button class="ic" style="width:40px;height:40px" data-a="say" data-id="${w.id}" aria-label="Putar ${esc(w.de)}">${svg('sound', 18)}</button></div>`).join('');
}
function viewKosakata() {
  const n = S.day, c = DAYS[n], newLeft = c ? c.words.filter((_, i) => !S.cards[`d${n}w${i + 1}`]).length : 0;
  const due = dueIds().length;
  return `<div class="col" style="gap:4px"><span class="muted small" style="font-size:13px;font-weight:500">Pengulangan berjarak</span><h1>Kosakata</h1></div>
    <div class="grid2"><div class="box"><span class="muted small">Jatuh tempo</span><span class="big">${due}</span><button class="btn pri" data-a="startReview" ${due ? '' : 'disabled'}>Mulai review</button></div>
      <div class="box"><span class="muted small">Kata baru hari ini</span><span class="big">${c ? newLeft : 0}</span><button class="btn" data-a="startNew" ${newLeft ? '' : 'disabled'}>Mulai kata baru</button></div></div>
    <div class="col" style="gap:8px"><h2>Kata yang sudah dipelajari</h2><input type="search" id="vq" placeholder="Cari kata atau arti" aria-label="Cari kata"><div id="vlist" class="list">${vocabList('')}</div></div>`;
}

let deferredPrompt = null;
function viewSettings() {
  const seg = (k, v, t) => `<button class="btn ${S.theme === v ? 'pri' : ''}" style="flex:1;padding:0 8px" data-a="theme" data-v="${v}">${t}</button>`;
  return `<div class="col" style="gap:4px"><span class="muted small" style="font-size:13px;font-weight:500">Versi 1.0</span><h1>Pengaturan</h1></div>
    ${deferredPrompt ? '<button class="btn pri block" data-a="install">Pasang ke layar utama</button>' : ''}
    <div class="col" style="gap:8px"><h2>Tampilan</h2><div class="row">${seg('t', 'auto', 'Otomatis')}${seg('t', 'light', 'Terang')}${seg('t', 'dark', 'Gelap')}</div></div>
    <div class="col" style="gap:8px"><h2>Tidur dan perjalanan</h2><div class="grid2">
      <label class="f">Jam tidur<input type="number" min="4" max="10" step="0.5" data-k="sleepH" value="${S.sleepH}"></label>
      <label class="f">Perjalanan (menit)<input type="number" min="0" max="120" step="5" data-k="travel" value="${S.travel}"></label></div></div>
    <div class="col" style="gap:10px"><h2>Jenis shift</h2>${S.shifts.map((s) => `<div class="box" data-sid="${esc(s.id)}">
      <label class="f">Nama<input type="text" data-sf="name" maxlength="20" value="${esc(s.name)}"></label>
      <div class="grid2"><label class="f">Mulai<input type="time" data-sf="start" value="${esc(s.start)}"></label><label class="f">Selesai<input type="time" data-sf="end" value="${esc(s.end)}"></label></div>
      <div class="row sp"><label class="row" style="font-size:14px"><input type="checkbox" data-sf="off" ${s.off ? 'checked' : ''} style="width:22px;height:22px"> Hari libur</label><button class="link" data-a="delshift" data-id="${esc(s.id)}">Hapus</button></div></div>`).join('')}
      <button class="btn" data-a="addshift">Tambah jenis shift</button><span class="muted small">Shift yang selesai lebih awal dari mulainya dianggap melewati tengah malam.</span></div>
    <div class="col" style="gap:8px"><h2>Cadangan</h2><p class="muted small">Data hanya ada di HP ini. ${S.lastBackup ? 'Cadangan terakhir: ' + esc(S.lastBackup) + '.' : 'Belum pernah dicadangkan.'}</p>
      <div class="grid2"><button class="btn" data-a="export">Ekspor</button><button class="btn" data-a="import">Impor</button></div><input type="file" id="imp" accept="application/json,.json" hidden>
      <button class="link" data-a="reset" style="align-self:flex-start;color:var(--err)">Hapus semua data</button></div>
    <p class="muted small">Konten tersedia untuk hari 1 sampai 7 (100 kata). Paket berikutnya ditambahkan bertahap.</p>`;
}

/* ---------- render dan aksi ---------- */
function render() {
  const tabs = [['today', 'home', 'Hari Ini'], ['jalur', 'path', 'Jalur'], ['kosakata', 'cards', 'Kosakata'], ['kamus', 'book', 'Kamus'], ['settings', 'gear', 'Pengaturan']];
  $('#nav').innerHTML = tabs.map(([k, ic, t]) => `<button data-tab="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}><span class="pill">${svg(ic, 20)}</span>${t}</button>`).join('');
  const v = $('#view');
  v.innerHTML = ui.tab === 'today' ? (ui.sub === 'jadwal' ? viewJadwal() : viewToday()) : ui.tab === 'jalur' ? viewJalur() : ui.tab === 'kosakata' ? viewKosakata() : ui.tab === 'kamus' ? viewKamus() : viewSettings();
}
function openTask(id) {
  const n = S.day, c = DAYS[n];
  if (id === 'new') return startNew(n);
  if (id === 'review') return startReview(n);
  if (id === 'grammar') return grammarSheet(n);
  if (id === 'write') return writeSheet(n);
  if (id === 'speak') return speakSheet(n);
  if (id === 'quiz') return quizSession(n);
  if (id === 'manual') { P(n).manual = !P(n).manual; save(); return render(); }
}
function finishDay() {
  const n = S.day;
  S.finishedOn[n] = todayStr(); S.day = n + 1; save();
  toast(S.day > 180 ? 'Semua 180 hari selesai.' : `Hari ${n} selesai. Besok hari ${S.day}.`);
  render(); window.scrollTo(0, 0);
}
$('#nav').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  ui = { tab: b.dataset.tab, sub: '' }; render(); window.scrollTo(0, 0);
});
$('#view').addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'task') return openTask(b.dataset.id);
  if (a === 'finish') return finishDay();
  if (a === 'jadwal') { ui.sub = 'jadwal'; render(); return window.scrollTo(0, 0); }
  if (a === 'back') { ui.sub = ''; render(); return window.scrollTo(0, 0); }
  if (a === 'tosettings') { ui = { tab: 'settings', sub: '' }; render(); return window.scrollTo(0, 0); }
  if (a === 'todo') { const t = S.todos.find((x) => x.id === b.dataset.id); if (t) { t.done = !t.done; save(); render(); } return; }
  if (a === 'deltodo') { S.todos = S.todos.filter((x) => x.id !== b.dataset.id); save(); return render(); }
  if (a === 'fill') { const id = $('#fillSel').value; for (let i = 0; i < 14; i++) S.assign[addDays(todayStr(), i)] = id; save(); return render(); }
  if (a === 'startReview') return startReview(S.day);
  if (a === 'startNew') return startNew(S.day);
  if (a === 'say') return speak(label(WBY[b.dataset.id]));
  if (a === 'theme') { S.theme = b.dataset.v; save(); applyTheme(); return render(); }
  if (a === 'addshift') { S.shifts.push({ id: 's' + Date.now(), name: 'Shift baru', start: '08:00', end: '16:00', off: false }); save(); return render(); }
  if (a === 'delshift') {
    if (S.shifts.length <= 1) return toast('Minimal satu jenis shift.');
    S.shifts = S.shifts.filter((x) => x.id !== b.dataset.id); save(); return render();
  }
  if (a === 'export') {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = `deutsch-cadangan-${todayStr()}.json`;
    document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(el.href), 1500);
    S.lastBackup = todayStr(); save(); toast('Cadangan diunduh.'); return render();
  }
  if (a === 'import') return $('#imp').click();
  if (a === 'reset') { if (confirm('Hapus semua progres dan pengaturan di HP ini? Tindakan ini tidak bisa dibatalkan.')) { S = DEFAULTS(); save(); applyTheme(); render(); toast('Data dihapus.'); } return; }
  if (a === 'install' && deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; render(); }
});
$('#view').addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.a === 'assign') { S.assign[t.dataset.d] = t.value; save(); return render(); }
  if (t.dataset.k) { const v = Number(t.value); if (!Number.isNaN(v)) { S[t.dataset.k] = t.dataset.k === 'sleepH' ? Math.min(10, Math.max(4, v)) : Math.min(120, Math.max(0, v)); save(); } return; }
  if (t.dataset.sf) {
    const row = t.closest('[data-sid]'), s = S.shifts.find((x) => x.id === row.dataset.sid); if (!s) return;
    const f = t.dataset.sf; s[f] = f === 'off' ? t.checked : t.value; save(); return;
  }
  if (t.id === 'imp' && t.files[0]) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d || typeof d !== 'object' || !d.cards || !Array.isArray(d.shifts)) throw new Error('format');
        S = Object.assign(DEFAULTS(), d); save(); applyTheme(); render(); toast('Cadangan dipulihkan.');
      } catch (err) { toast('Berkas cadangan tidak valid.'); }
    };
    r.readAsText(t.files[0]); t.value = '';
  }
});
$('#view').addEventListener('input', (e) => {
  if (e.target.id === 'vq') $('#vlist').innerHTML = vocabList(e.target.value);
  if (e.target.id === 'dq') $('#dlist').innerHTML = dictResults(e.target.value);
});
$('#view').addEventListener('submit', (e) => {
  if (e.target.dataset.f !== 'todo') return;
  e.preventDefault();
  const v = e.target.t.value.trim(); if (!v) return;
  S.todos.push({ id: 't' + Date.now(), text: v, done: false }); save(); render();
});
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; if (ui.tab === 'settings') render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#sheet').hidden) render(); });
if ('speechSynthesis' in window) speechSynthesis.getVoices();

/* ---------- mulai ---------- */
applyTheme();
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
