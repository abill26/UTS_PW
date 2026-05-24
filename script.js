/* ══════════════ NAVIGATION ══════════════ */
const PT = {
  dashboard: 'Dashboard', antrian: 'Manajemen Antrian',
  konsultasi: 'Chat Dokter Spesialis', pasien: 'Data Pasien',
  triage: 'Triage AI', rekam: 'Rekam Medis',
  dokter: 'Dokter Online', laporan: 'Laporan & Analitik', forum: 'Forum Kesehatan'
};
let ci = {};

function goPage(el, id) {
  document.querySelectorAll('.ni').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.getElementById('pageTitle').textContent = PT[id] || id;
  closeExp();
  if (id === 'dashboard' && !ci.d) { initDashCharts(); ci.d = 1; }
  if (id === 'laporan' && !ci.l) { initLapCharts(); ci.l = 1; }
  if (id === 'pasien') { renderPStats(); applyPF(); }
  if (id === 'antrian') { renderKB(); }
  if (id === 'konsultasi') { renderDocs(); }
}

function goPageByName(n) {
  document.querySelectorAll('.ni').forEach(el => {
    if (el.textContent.toLowerCase().includes(n)) el.click();
  });
}

/* ══════════════ DARK MODE ══════════════ */
let dark = false;

function toggleDark() {
  dark = !dark;
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  document.getElementById('dmt').classList.toggle('on', dark);
  document.getElementById('dmlbl').textContent = dark ? 'Mode Terang' : 'Mode Gelap';
  document.getElementById('dmico').className = dark ? 'ti ti-sun' : 'ti ti-moon';
  ci = {};
  setTimeout(() => {
    const a = document.querySelector('.page.active'); if (!a) return;
    const id = a.id.replace('page-', '');
    if (id === 'dashboard') { initDashCharts(); ci.d = 1; }
    if (id === 'laporan') { initLapCharts(); ci.l = 1; }
  }, 60);
  toast(dark ? 'Mode gelap aktif 🌙' : 'Mode terang aktif ☀️', 'info');
}

/* ══════════════ NOTIFICATIONS ══════════════ */
const NOTIFS = [
  { id: 1, ico: 'ti-alert-circle', bg: 'var(--rl)', ic: 'var(--red)', msg: 'Ahmad Fauzi (67th) terdeteksi gejala darurat — nyeri dada', time: '2 mnt lalu', u: true },
  { id: 2, ico: 'ti-calendar-check', bg: 'var(--tl)', ic: 'var(--teal)', msg: 'Booking dr. Ayu dikonfirmasi — 13 Mei 09.00 WIB', time: '15 mnt lalu', u: true },
  { id: 3, ico: 'ti-messages', bg: 'var(--bl)', ic: 'var(--blue)', msg: 'Pesan baru dari dr. Rizky di konsultasi Budi S.', time: '32 mnt lalu', u: true },
  { id: 4, ico: 'ti-user-plus', bg: 'var(--gl)', ic: 'var(--green)', msg: 'Pasien baru terdaftar: Rina Wati (29th)', time: '1 jam lalu', u: true },
  { id: 5, ico: 'ti-check', bg: 'var(--tl)', ic: 'var(--teal)', msg: 'Konsultasi #018 Siti Rahayu selesai — rating 5 bintang', time: '2 jam lalu', u: false },
];
let unread = 4;

function renderNotifs() {
  document.getElementById('nList').innerHTML = NOTIFS.map(n => `
    <div class="ni2${n.u ? ' unread' : ''}" onclick="readN(${n.id})">
      <div class="ni2-icon" style="background:${n.bg}"><i class="ti ${n.ico}" style="color:${n.ic}"></i></div>
      <div style="flex:1"><div style="font-size:12px;font-weight:500;line-height:1.5">${n.msg}</div><div style="font-size:11px;color:var(--hint);margin-top:3px">${n.time}</div></div>
      ${n.u ? '<div class="ni2-dot"></div>' : ''}
    </div>`).join('');
  const b = document.getElementById('nBadge');
  b.textContent = unread;
  b.style.display = unread > 0 ? 'flex' : 'none';
}

function readN(id) {
  const n = NOTIFS.find(x => x.id === id);
  if (n && n.u) { n.u = false; unread = Math.max(0, unread - 1); renderNotifs(); }
}

function markAllRead() {
  NOTIFS.forEach(n => n.u = false); unread = 0; renderNotifs();
  toast('Semua notifikasi telah dibaca', 'success');
}

function toggleNotif() {
  const p = document.getElementById('nPanel'), o = document.getElementById('nOv');
  const open = p.classList.contains('open');
  p.classList.toggle('open', !open);
  o.classList.toggle('show', !open);
}

function closeNotif() {
  document.getElementById('nPanel').classList.remove('open');
  document.getElementById('nOv').classList.remove('show');
}

/* ══════════════ EXPORT ══════════════ */
function toggleExp() {
  const m = document.getElementById('expMenu');
  m.style.display = m.style.display === 'block' ? 'none' : 'block';
}

function closeExp() { document.getElementById('expMenu').style.display = 'none'; }

document.addEventListener('click', e => {
  if (!document.getElementById('expBtn').contains(e.target)) closeExp();
});

function exportCSV() {
  closeExp();
  const rows = [
    ['No.', 'Nama', 'Usia', 'JK', 'Keluhan', 'Dokter', 'Status', 'Kunjungan'],
    ...ALL_P.map(p => [p.id, p.nama, p.usia, p.jk === 'L' ? 'L' : 'P', p.keluhan, p.dokter, p.status, p.kunjungan])
  ];
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `klinik_pasien_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  toast('Data berhasil diexport ke CSV ✓', 'success');
}

function exportPDF() {
  closeExp();
  const w = window.open('', '_blank');
  w.document.write(`<!DOCTYPE html><html><head><title>Laporan KlinikOnline</title><style>body{font-family:Arial,sans-serif;padding:30px;font-size:12px}h1{color:#1D9E75;margin-bottom:4px}p.sub{color:#888;margin-bottom:20px}table{width:100%;border-collapse:collapse}th{background:#1D9E75;color:#fff;padding:8px 10px;text-align:left;font-size:11px}td{padding:8px 10px;border-bottom:1px solid #eee}tr:nth-child(even){background:#f9f9f9}.ft{margin-top:30px;color:#aaa;font-size:10px}</style></head><body><h1>KlinikOnline — Laporan Data Pasien</h1><p class="sub">Dicetak: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p><table><tr><th>No.</th><th>Nama</th><th>Usia</th><th>Keluhan</th><th>Dokter</th><th>Status</th><th>Kunjungan</th></tr>${ALL_P.map(p => `<tr><td>${p.id}</td><td>${p.nama}</td><td>${p.usia}th</td><td>${p.keluhan}</td><td>${p.dokter}</td><td>${p.status}</td><td>${p.kunjungan}</td></tr>`).join('')}</table><div class="ft">KlinikOnline — Sistem Kesehatan Komunitas | ${ALL_P.length} pasien terdaftar</div></body></html>`);
  w.document.close(); w.print();
  toast('Laporan PDF siap dicetak ✓', 'success');
}

/* ══════════════ TOAST ══════════════ */
function toast(msg, type = 'info') {
  const w = document.getElementById('tw');
  const t = document.createElement('div');
  t.className = 'toast';
  const c = { success: 'var(--teal)', error: 'var(--red)', info: 'var(--blue)' };
  const ic = { success: 'ti-circle-check', error: 'ti-circle-x', info: 'ti-info-circle' };
  t.innerHTML = `<i class="ti ${ic[type]}" style="color:${c[type]};font-size:18px;flex-shrink:0"></i><span>${msg}</span>`;
  w.appendChild(t);
  setTimeout(() => {
    t.style.cssText = 'opacity:0;transform:translateY(8px);transition:all .3s';
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

/* ══════════════ DASHBOARD CHARTS ══════════════ */
let cK, cS, cJ;

function gc() {
  return { text: dark ? '#c0c4d0' : '#6b7280', grid: dark ? '#2a2d38' : '#e8e9ed', surf: dark ? '#1a1d26' : '#fff' };
}

function initDashCharts() {
  const c = gc();
  if (cK) cK.destroy(); if (cS) cS.destroy(); if (cJ) cJ.destroy();
  cK = new Chart(document.getElementById('cK'), {
    type: 'bar',
    data: {
      labels: ['6 Mei', '7 Mei', '8 Mei', '9 Mei', '10 Mei', '11 Mei', '12 Mei'],
      datasets: [{ label: 'Kunjungan', data: [18, 22, 15, 28, 31, 20, 24], backgroundColor: 'rgba(29,158,117,.75)', borderRadius: 6, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: c.grid }, ticks: { color: c.text, font: { size: 11 } } },
        y: { grid: { color: c.grid }, ticks: { color: c.text, font: { size: 11 } }, beginAtZero: true }
      }
    }
  });
  const sl = ['Umum', 'Kandungan', 'Anak', 'Jantung', 'Lainnya'];
  const sd = [38, 22, 18, 12, 10];
  const sc = ['#1D9E75', '#378ADD', '#639922', '#E24B4A', '#BA7517'];
  cS = new Chart(document.getElementById('cS'), {
    type: 'doughnut',
    data: { labels: sl, datasets: [{ data: sd, backgroundColor: sc, borderWidth: 2, borderColor: c.surf }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { display: false } } }
  });
  document.getElementById('cLeg').innerHTML = sl.map((l, i) =>
    `<div style="display:flex;align-items:center;gap:5px"><div style="width:7px;height:7px;border-radius:50%;background:${sc[i]};flex-shrink:0"></div><span style="color:${c.text}">${l} ${sd[i]}%</span></div>`
  ).join('');
  cJ = new Chart(document.getElementById('cJ'), {
    type: 'bar',
    data: {
      labels: ['07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17'],
      datasets: [{ data: [2, 8, 14, 18, 12, 5, 9, 13, 10, 7, 3], backgroundColor: ctx => ctx.dataIndex === 3 ? '#1D9E75' : 'rgba(29,158,117,.35)', borderRadius: 4 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: c.text, font: { size: 10 } } },
        y: { display: false, beginAtZero: true }
      }
    }
  });
}

function swDash(el, type) {
  document.querySelectorAll('#page-dashboard .ctab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  if (cK) { cK.config.type = type; cK.update(); }
}

/* ══════════════ LAPORAN CHARTS ══════════════ */
let cLap, cPeny, cTO;

function initLapCharts() {
  const c = gc();
  if (cLap) cLap.destroy(); if (cPeny) cPeny.destroy(); if (cTO) cTO.destroy();
  cLap = new Chart(document.getElementById('cLap'), {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei'],
      datasets: [{ label: 'Kunjungan', data: [210, 245, 198, 290, 342], backgroundColor: 'rgba(29,158,117,.75)', borderRadius: 8, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: c.grid }, ticks: { color: c.text } },
        y: { grid: { color: c.grid }, ticks: { color: c.text }, beginAtZero: true }
      }
    }
  });
  cPeny = new Chart(document.getElementById('cPeny'), {
    type: 'bar',
    data: {
      labels: ['ISPA', 'Hipertensi', 'Diabetes', 'Demam', 'Diare', 'Kulit', 'Lainnya'],
      datasets: [{ label: 'Kasus', data: [82, 61, 45, 52, 38, 29, 35], backgroundColor: ['#378ADD', '#E24B4A', '#BA7517', '#1D9E75', '#D85A30', '#7F77DD', '#9ca3af'], borderRadius: 6 }]
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: c.grid }, ticks: { color: c.text }, beginAtZero: true },
        y: { grid: { display: false }, ticks: { color: c.text } }
      }
    }
  });
  cTO = new Chart(document.getElementById('cTO'), {
    type: 'pie',
    data: {
      labels: ['Ringan', 'Sedang', 'Darurat'],
      datasets: [{ data: [62, 26, 12], backgroundColor: ['#1D9E75', '#BA7517', '#E24B4A'], borderWidth: 2, borderColor: c.surf }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { font: { size: 10 }, color: c.text, padding: 6 } } }
    }
  });
}

function swLap(el, type) {
  document.querySelectorAll('#page-laporan .ctab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  if (!cLap) return;
  if (type === 'area') {
    cLap.config.type = 'line'; cLap.data.datasets[0].fill = true;
    cLap.data.datasets[0].backgroundColor = 'rgba(29,158,117,.15)';
    cLap.data.datasets[0].borderColor = '#1D9E75'; cLap.data.datasets[0].tension = .4;
  } else if (type === 'line') {
    cLap.config.type = 'line'; cLap.data.datasets[0].fill = false;
    cLap.data.datasets[0].borderColor = '#1D9E75'; cLap.data.datasets[0].tension = .4;
  } else {
    cLap.config.type = 'bar';
    delete cLap.data.datasets[0].fill;
    delete cLap.data.datasets[0].borderColor;
    delete cLap.data.datasets[0].tension;
  }
  cLap.update();
}

/* ══════════════ KANBAN ANTRIAN ══════════════ */
let KB = {
  menunggu: [
    { id: 'A001', nama: 'Budi Santoso', usia: 45, kel: 'Sakit kepala, demam', wkt: '08:12', dok: 'dr. Rizky K.', p: 'biasa' },
    { id: 'A002', nama: 'Siti Rahayu', usia: 32, kel: 'Batuk pilek 3 hari', wkt: '08:35', dok: 'dr. Rizky K.', p: 'biasa' },
    { id: 'A004', nama: 'Dewi Kusuma', usia: 28, kel: 'Kontrol kehamilan TM2', wkt: '08:50', dok: 'dr. Ayu P.', p: 'biasa' },
    { id: 'A005', nama: 'Rina Wati', usia: 29, kel: 'Alergi kulit mendadak', wkt: '08:58', dok: 'dr. Rizky K.', p: 'sedang' }
  ],
  dilayani: [
    { id: 'A003', nama: 'Ahmad Fauzi', usia: 67, kel: 'Nyeri dada, sesak nafas', wkt: '08:41', dok: 'dr. Bagas H.', p: 'darurat' }
  ],
  selesai: [
    { id: 'A006', nama: 'Hendra Saputra', usia: 51, kel: 'Diabetes kontrol', wkt: '07:50', dok: 'dr. Hendra W.', p: 'biasa' },
    { id: 'A007', nama: 'Layla Nur', usia: 8, kel: 'Demam dan batuk', wkt: '07:30', dok: 'dr. Lestari M.', p: 'biasa' }
  ]
};
const PC = {
  biasa: ['var(--bl)', 'var(--bd)', 'Normal'],
  sedang: ['var(--al)', 'var(--ad)', 'Prioritas'],
  darurat: ['var(--rl)', 'var(--rd)', 'DARURAT']
};
let dId = null, dFrom = null;

function renderKB() {
  const cols = [
    { k: 'menunggu', l: '⏳ Menunggu', pc: 'p-bl' },
    { k: 'dilayani', l: '🩺 Sedang Dilayani', pc: 'p-tl' },
    { k: 'selesai', l: '✅ Selesai', pc: 'p-gn' }
  ];
  document.getElementById('kb-board').innerHTML = cols.map(col => `
    <div class="kb-col" id="col-${col.k}" ondragover="dOver(event,'${col.k}')" ondrop="dDrop(event,'${col.k}')" ondragleave="dLeave('${col.k}')">
      <div class="kb-hdr"><span class="kb-title">${col.l}</span><span class="pill ${col.pc}">${KB[col.k].length}</span></div>
      <div id="cards-${col.k}">${KB[col.k].map(p => {
        const [bg, fg, pl] = PC[p.p];
        return `<div class="kcard" draggable="true" id="kc-${p.id}" ondragstart="dSt(event,'${p.id}','${col.k}')">
          <span class="k-badge pill" style="background:${bg};color:${fg}">${pl}</span>
          <div class="k-num">#${p.id}</div>
          <div class="k-name">${p.nama}, ${p.usia}th</div>
          <div class="k-dtl">${p.kel}</div>
          <div class="k-ftr">
            <span class="k-time"><i class="ti ti-clock"></i>${p.wkt}</span>
            <span style="font-size:11px;color:var(--muted)">${p.dok}</span>
          </div>
        </div>`;
      }).join('')}</div>
    </div>`).join('');
  document.getElementById('ka-tunggu').textContent = KB.menunggu.length;
  document.getElementById('ka-layan').textContent = KB.dilayani.length;
  document.getElementById('ka-selesai').textContent = KB.selesai.length;
  document.getElementById('b-antrian').textContent = KB.menunggu.length;
}

function dSt(e, id, from) {
  dId = id; dFrom = from;
  setTimeout(() => document.getElementById('kc-' + id)?.classList.add('dragging'), 0);
}

function dOver(e, k) { e.preventDefault(); document.getElementById('col-' + k)?.classList.add('drag-over'); }
function dLeave(k) { document.getElementById('col-' + k)?.classList.remove('drag-over'); }

function dDrop(e, to) {
  e.preventDefault();
  document.getElementById('col-' + to)?.classList.remove('drag-over');
  if (!dId || dFrom === to) { dId = null; return; }
  const i = KB[dFrom].findIndex(p => p.id === dId);
  if (i > -1) { const [c] = KB[dFrom].splice(i, 1); KB[to].push(c); }
  dId = null; dFrom = null; renderKB();
  toast('Pasien berhasil dipindahkan', 'success');
}

function tambahAntrian() {
  const names = ['Yusuf Hidayat', 'Rini Astuti', 'Dian Pratiwi', 'Andi Kurniawan'];
  const kels = ['Demam dan pusing', 'Batuk kronik', 'Nyeri sendi', 'Kontrol gula darah'];
  const n = names[Math.floor(Math.random() * 4)], k = kels[Math.floor(Math.random() * 4)];
  const cnt = KB.menunggu.length + KB.dilayani.length + KB.selesai.length;
  KB.menunggu.push({
    id: 'A' + String(100 + cnt).padStart(3, '0'),
    nama: n, usia: 20 + Math.floor(Math.random() * 50),
    kel: k, wkt: tnow(), dok: 'dr. Rizky K.', p: 'biasa'
  });
  renderKB(); toast(`${n} ditambahkan ke antrian`, 'success');
}

/* ══════════════ TRIAGE ══════════════ */
function runTriage() {
  const s = document.getElementById('pt-symp').value;
  const x = document.getElementById('pt-extra').value;
  const box = document.getElementById('triage-result');
  if (!s) { toast('Pilih gejala terlebih dahulu', 'error'); return; }
  const dar = s === 'dada' || (s === 'kepala' && x === 'kesadaran') || x === 'pingsan';
  const sed = s === 'perut' || s === 'demam' || x === 'keringat' || x === 'mual';
  let lv, col, bg, msg, act;
  if (dar) {
    lv = '🔴 DARURAT'; col = 'var(--rd)'; bg = 'var(--rl)';
    msg = 'Kemungkinan kondisi medis serius. Pasien memerlukan penanganan segera.';
    act = '→ Rujuk ke IGD / hubungi 119 sekarang!';
  } else if (sed) {
    lv = '🟡 SEDANG'; col = 'var(--ad)'; bg = 'var(--al)';
    msg = 'Gejala memerlukan evaluasi dokter dalam waktu dekat.';
    act = '→ Masukkan ke antrian prioritas sedang.';
  } else {
    lv = '🟢 RINGAN'; col = 'var(--gd)'; bg = 'var(--gl)';
    msg = 'Kondisi dapat ditangani secara umum.';
    act = '→ Masukkan ke antrian reguler dan resepkan obat.';
  }
  box.style.cssText = `display:block;background:${bg};border:1px solid ${col};padding:12px 14px;border-radius:var(--rs)`;
  box.innerHTML = `<div style="font-size:11px;color:${col};font-weight:700;margin-bottom:4px">${lv}</div><div style="font-size:13px;font-weight:600;color:${col};margin-bottom:4px">${msg}</div><div style="font-size:12px;color:${col}">${act}</div>`;
  toast(`Triage: ${lv}`, dar ? 'error' : sed ? 'info' : 'success');
}

/* ══════════════ CHAT / KONSULTASI ══════════════ */
const DOCS = [
  { id: 1, name: 'dr. Rizky Kurniawan', spec: 'Dokter Umum', sk: 'umum', rat: '4.9', ul: '1.2rb', on: true, ini: 'RK', bg: 'var(--tl)', fg: 'var(--td)' },
  { id: 2, name: 'dr. Ayu Pratiwi, SpOG', spec: 'Kandungan & Kebidanan', sk: 'kandungan', rat: '4.8', ul: '980', on: true, ini: 'AP', bg: 'var(--bl)', fg: 'var(--bd)' },
  { id: 3, name: 'dr. Bagas Hernawan, SpJP', spec: 'Jantung & Pembuluh Darah', sk: 'jantung', rat: '4.9', ul: '760', on: false, ini: 'BH', bg: 'var(--cl)', fg: 'var(--coral)' },
  { id: 4, name: 'dr. Lestari Maulida, SpA', spec: 'Dokter Anak', sk: 'anak', rat: '5.0', ul: '2.1rb', on: true, ini: 'LM', bg: 'var(--gl)', fg: 'var(--gd)' },
  { id: 5, name: 'dr. Fajar Nugraha, SpKK', spec: 'Kulit & Kelamin', sk: 'kulit', rat: '4.7', ul: '540', on: false, ini: 'FN', bg: 'var(--al)', fg: 'var(--ad)' },
  { id: 6, name: 'drg. Sari Dewi', spec: 'Dokter Gigi', sk: 'gigi', rat: '4.8', ul: '430', on: true, ini: 'SD', bg: 'var(--pl)', fg: 'var(--pd)' },
  { id: 7, name: 'dr. Hendra Wijaya, SpPD', spec: 'Penyakit Dalam', sk: 'umum', rat: '4.9', ul: '890', on: true, ini: 'HW', bg: 'var(--tl)', fg: 'var(--td)' },
];
const REP = {
  umum: [
    "Terima kasih menghubungi saya. Bisa ceritakan keluhan Anda lebih detail?",
    "Sudah berapa lama gejala ini berlangsung? Apakah disertai demam?",
    "Berdasarkan gejala, kemungkinan ini infeksi ringan. Apakah ada riwayat alergi obat?",
    "Saya akan berikan rekomendasi. Mohon istirahat dan banyak minum air putih ya.",
    "Baik, saya resepkan beberapa obat untuk meringankan keluhan Anda."
  ],
  kandungan: [
    "Halo, saya dr. Ayu. Apa yang ingin dikonsultasikan seputar kehamilan?",
    "Usia kehamilan saat ini berapa minggu? Sudah ada pemeriksaan sebelumnya?",
    "Gejala ini cukup umum pada trimester tersebut, namun tetap perlu diperhatikan.",
    "Apakah rutin kontrol ke bidan atau dokter kandungan?",
    "Saya sarankan segera lakukan USG untuk memastikan kondisi janin."
  ],
  jantung: [
    "Selamat datang. Saya bantu konsultasi kesehatan jantung Anda.",
    "Apakah ada riwayat penyakit jantung dalam keluarga?",
    "Gejala yang Anda deskripsikan perlu dievaluasi lebih lanjut segera.",
    "Tolong ukur tekanan darah sekarang dan informasikan hasilnya.",
    "Saya rekomendasikan pemeriksaan EKG dan cek kolesterol segera."
  ],
  anak: [
    "Halo! Saya dr. Lestari. Ada yang bisa saya bantu untuk si kecil?",
    "Berapa usia anak? Apakah sudah imunisasi lengkap?",
    "Demam pada anak di bawah 3 bulan perlu penanganan segera.",
    "Pola makan dan tidur sangat berpengaruh pada imunitas anak.",
    "Bisakah kirimkan foto area yang bermasalah untuk saya periksa?"
  ],
  kulit: [
    "Halo, saya dr. Fajar. Konsultasikan keluhan kulit Anda.",
    "Sejak kapan muncul keluhan? Terasa gatal atau perih?",
    "Apakah pernah menggunakan produk perawatan kulit baru?",
    "Berdasarkan deskripsi, kemungkinan ini dermatitis kontak atau eksim.",
    "Hindari menggaruk ya. Saya akan rekomendasikan krim topikal."
  ],
  gigi: [
    "Halo! Ada keluhan gigi yang ingin dikonsultasikan?",
    "Nyeri giginya sudah berapa hari? Apakah ada pembengkakan?",
    "Apakah rasa sakitnya berdenyut atau ngilu saat makan dingin/panas?",
    "Berdasarkan gejala, kemungkinan ada infeksi pada pulpa gigi.",
    "Saya sarankan segera ke dokter gigi untuk penanganan langsung ya."
  ],
};
let aDoc = null, chatH = {}, specF = 'semua';

function renderDocs(filter, q) {
  filter = filter || specF; q = q || '';
  const list = document.getElementById('doc-list'); if (!list) return;
  const f = DOCS.filter(d =>
    (filter === 'semua' || d.sk === filter) &&
    (!q || d.name.toLowerCase().includes(q.toLowerCase()) || d.spec.toLowerCase().includes(q.toLowerCase()))
  );
  list.innerHTML = f.map(d => `
    <div class="dcard${aDoc && aDoc.id === d.id ? ' sel' : ''}" onclick="selDoc(${d.id})">
      <div class="dav" style="background:${d.bg};color:${d.fg}">${d.ini}</div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:5px">
          <span class="dname" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${d.name}</span>
          <div class="${d.on ? 'odot' : 'xdot'}"></div>
        </div>
        <div class="dspec">${d.spec}</div>
        <div class="dmeta">
          <span class="drat">★ ${d.rat}</span>
          <span style="color:var(--hint)">·</span>
          <span style="font-size:11px;color:var(--muted)">${d.ul} ulasan</span>
          <span style="margin-left:auto;background:var(--tl);color:var(--td);padding:1px 6px;border-radius:99px;font-size:10px;font-weight:700">Gratis</span>
        </div>
      </div>
    </div>`).join('') || '<div style="text-align:center;padding:30px;font-size:13px;color:var(--muted)">Tidak ditemukan</div>';
}

function fSpec(el, spec) {
  document.querySelectorAll('.schip').forEach(c => c.classList.remove('active'));
  el.classList.add('active'); specF = spec; renderDocs(spec);
}

function srchDoc(q) { renderDocs(specF, q); }

function selDoc(id) {
  aDoc = DOCS.find(d => d.id === id); renderDocs();
  document.getElementById('cempty').style.display = 'none';
  const ca = document.getElementById('chat-active'); ca.style.display = 'flex';
  const av = document.getElementById('ch-av'); av.style.background = aDoc.bg; av.style.color = aDoc.fg; av.textContent = aDoc.ini;
  document.getElementById('ch-name').textContent = aDoc.name;
  document.getElementById('ch-status').innerHTML = aDoc.on
    ? `<span style="color:var(--green);font-weight:600">● Online</span> · Biasanya membalas dalam 1 menit`
    : `<span style="color:var(--hint)">● Offline</span> · Tinggalkan pesan`;
  if (!chatH[id]) {
    chatH[id] = [
      { t: 'sys', txt: 'Konsultasi dimulai · ' + tnow() },
      { t: 'in', txt: `Halo! Saya ${aDoc.name}, ${aDoc.spec}. Siap membantu konsultasi Anda. Semua informasi bersifat <strong>rahasia dan aman</strong>. Silakan ceritakan keluhan Anda. 🩺`, tm: tnow() }
    ];
  }
  renderChat(id); renderQR();
  toast(`Terhubung dengan ${aDoc.name}`, 'success');
}

function renderChat(id) {
  const msgs = chatH[id] || [], d = DOCS.find(x => x.id === id), box = document.getElementById('cmsgs');
  box.innerHTML = msgs.map(m => {
    if (m.t === 'sys') return `<div class="msys"><span>${m.txt}</span></div>`;
    if (m.t === 'out') return `<div class="mout"><div class="mtime">${m.tm}</div><div class="bub">${m.txt}</div></div>`;
    if (m.t === 'file') return `<div class="mout"><div class="mtime">${m.tm}</div><div class="bub" style="background:var(--td);padding:10px 12px;display:flex;gap:8px;align-items:center"><i class="ti ti-file-medical" style="font-size:18px"></i><div><div style="font-size:12px;font-weight:600">${m.fn}</div><div style="font-size:10px;opacity:.8">${m.sz}</div></div></div></div>`;
    if (m.t === 'rx') return `<div class="min"><div class="mav" style="background:${d.bg};color:${d.fg}">${d.ini}</div><div><div class="rx"><div class="rx-title"><i class="ti ti-prescription"></i> Rekomendasi Obat</div>${m.items.map(i => `<div class="rx-item">💊 ${i}</div>`).join('')}</div><div class="mtime" style="margin-top:3px">${m.tm}</div></div></div>`;
    return `<div class="min"><div class="mav" style="background:${d.bg};color:${d.fg}">${d.ini}</div><div><div class="bub">${m.txt}</div><div class="mtime" style="margin-top:3px">${m.tm}</div></div></div>`;
  }).join('');
  box.scrollTop = box.scrollHeight;
}

function renderQR() {
  const row = document.getElementById('qr-row'); row.innerHTML = '';
  ['Saya demam tinggi', 'Keluhan sudah 3 hari', 'Riwayat diabetes', 'Perlu periksa lab?', 'Terima kasih dokter'].forEach(r => {
    const b = document.createElement('button'); b.className = 'btn btn-sm';
    b.style.borderRadius = '99px'; b.textContent = r;
    b.onclick = () => { document.getElementById('cinput').value = r; sendMsg(); };
    row.appendChild(b);
  });
}

function sendMsg() {
  const inp = document.getElementById('cinput'), txt = inp.value.trim();
  if (!txt || !aDoc) return;
  chatH[aDoc.id].push({ t: 'out', txt, tm: tnow() });
  inp.value = ''; inp.style.height = 'auto'; renderChat(aDoc.id); showTyping();
}

function showTyping() {
  const box = document.getElementById('cmsgs'), d = aDoc;
  const el = document.createElement('div'); el.className = 'min'; el.id = 'tind';
  el.innerHTML = `<div class="mav" style="background:${d.bg};color:${d.fg}">${d.ini}</div><div class="bub"><div class="tdots"><span></span><span></span><span></span></div></div>`;
  box.appendChild(el); box.scrollTop = box.scrollHeight;
  setTimeout(() => {
    el.remove();
    const reps = REP[aDoc.sk] || REP.umum;
    const cnt = chatH[aDoc.id].filter(m => m.t === 'in').length;
    if (cnt === 3) {
      chatH[aDoc.id].push({ t: 'rx', tm: tnow(), items: ['Paracetamol 500mg — 3x sehari setelah makan', 'Vitamin C 500mg — 1x sehari', 'Ambroxol 30mg — 3x sehari jika batuk'] });
    } else {
      chatH[aDoc.id].push({ t: 'in', txt: reps[cnt % reps.length], tm: tnow() });
    }
    renderChat(aDoc.id);
  }, 1200 + Math.random() * 1000);
}

function simFile() {
  if (!aDoc) return;
  const fs = [['hasil_lab.pdf', '240 KB'], ['foto_keluhan.jpg', '1.2 MB'], ['rekam_lama.pdf', '560 KB']];
  const [fn, sz] = fs[Math.floor(Math.random() * 3)];
  chatH[aDoc.id].push({ t: 'file', fn, sz, tm: tnow() }); renderChat(aDoc.id); showTyping();
}

function hKey(e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); } }
function autoR(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 80) + 'px'; }

function openBook() {
  if (!aDoc) return;
  const d = aDoc;
  const av = document.getElementById('b-av'); av.style.background = d.bg; av.style.color = d.fg; av.textContent = d.ini;
  document.getElementById('b-name').textContent = d.name;
  document.getElementById('b-spec').textContent = d.spec;
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  document.getElementById('dpicker').innerHTML = Array.from({ length: 5 }, (_, i) => {
    const d2 = new Date(); d2.setDate(d2.getDate() + i);
    return `<div class="slot${i === 0 ? ' sel' : ''}" onclick="selD(this)">${i === 0 ? 'Hari ini' : days[d2.getDay()]}<br><strong>${d2.getDate()} ${months[d2.getMonth()]}</strong></div>`;
  }).join('');
  document.getElementById('tpicker').innerHTML = ['08.00', '09.00', '10.00', '11.00', '13.00', '14.00', '15.00', '16.00', '17.00'].map((s, i) =>
    `<div class="slot${[1, 4].includes(i) ? ' taken' : ''}" onclick="selT(this)">${s}</div>`
  ).join('');
  document.getElementById('bmodal').classList.add('show');
}

function selD(el) { document.querySelectorAll('#dpicker .slot').forEach(s => s.classList.remove('sel')); el.classList.add('sel'); }
function selT(el) {
  if (el.classList.contains('taken')) return;
  document.querySelectorAll('#tpicker .slot').forEach(s => s.classList.remove('sel')); el.classList.add('sel');
}
function closeBook() { document.getElementById('bmodal').classList.remove('show'); }

function konfBook() {
  const t = document.querySelector('#tpicker .sel');
  if (!t) { toast('Pilih jam terlebih dahulu', 'error'); return; }
  const dd = document.querySelector('#dpicker .sel');
  chatH[aDoc.id].push({ t: 'sys', txt: `✅ Booking dikonfirmasi: ${aDoc.name} · ${dd.innerText.replace('\n', ' ')} · Pukul ${t.textContent} WIB` });
  closeBook(); renderChat(aDoc.id); toast('Booking jadwal berhasil dikonfirmasi ✓', 'success');
}

/* ══════════════ DATA PASIEN ══════════════ */
const ALL_P = [
  { id: 'P-00124', nama: 'Budi Santoso', ini: 'BS', usia: 45, jk: 'L', telp: '0812-3456-7890', keluhan: 'Hipertensi, Demam', sp: 'Umum', dokter: 'dr. Rizky K.', kunjungan: '12 Mei 2026', status: 'Aktif', alergi: 'Aspirin', darah: 'O+', riwayat: ['Hipertensi (2021)', 'Demam tifoid (2019)'], bg: 'var(--tl)', fg: 'var(--td)' },
  { id: 'P-00125', nama: 'Siti Rahayu', ini: 'SR', usia: 32, jk: 'P', telp: '0813-9876-5432', keluhan: 'ISPA, Batuk pilek', sp: 'Umum', dokter: 'dr. Rizky K.', kunjungan: '12 Mei 2026', status: 'Selesai', alergi: '-', darah: 'A+', riwayat: ['ISPA (2025)'], bg: 'var(--bl)', fg: 'var(--bd)' },
  { id: 'P-00126', nama: 'Ahmad Fauzi', ini: 'AF', usia: 67, jk: 'L', telp: '0856-1122-3344', keluhan: 'Nyeri dada, Sesak nafas', sp: 'Jantung', dokter: 'dr. Bagas H.', kunjungan: '12 Mei 2026', status: 'Darurat', alergi: 'Penisilin', darah: 'B+', riwayat: ['Jantung koroner (2022)', 'Hipertensi (2018)'], bg: 'var(--rl)', fg: 'var(--rd)' },
  { id: 'P-00127', nama: 'Dewi Kusuma', ini: 'DK', usia: 28, jk: 'P', telp: '0877-4455-6677', keluhan: 'Kontrol kehamilan TM2', sp: 'Kandungan', dokter: 'dr. Ayu P.', kunjungan: '12 Mei 2026', status: 'Dalam antrian', alergi: '-', darah: 'AB+', riwayat: ['Kehamilan pertama'], bg: 'var(--gl)', fg: 'var(--gd)' },
  { id: 'P-00128', nama: 'Rina Wati', ini: 'RW', usia: 29, jk: 'P', telp: '0821-8899-0011', keluhan: 'Alergi kulit mendadak', sp: 'Umum', dokter: 'dr. Rizky K.', kunjungan: '12 Mei 2026', status: 'Aktif', alergi: 'Seafood', darah: 'O-', riwayat: ['Urtikaria (2025)'], bg: 'var(--al)', fg: 'var(--ad)' },
  { id: 'P-00119', nama: 'Hendra Saputra', ini: 'HS', usia: 51, jk: 'L', telp: '0895-3322-1100', keluhan: 'Diabetes kontrol rutin', sp: 'Umum', dokter: 'dr. Hendra W.', kunjungan: '11 Mei 2026', status: 'Selesai', alergi: '-', darah: 'A-', riwayat: ['Diabetes tipe 2 (2018)'], bg: 'var(--tl)', fg: 'var(--td)' },
  { id: 'P-00118', nama: 'Layla Nur', ini: 'LN', usia: 8, jk: 'P', telp: '0812-0000-1111', keluhan: 'Demam dan batuk anak', sp: 'Anak', dokter: 'dr. Lestari M.', kunjungan: '11 Mei 2026', status: 'Selesai', alergi: '-', darah: 'B-', riwayat: ['ISPA berulang'], bg: 'var(--gl)', fg: 'var(--gd)' },
  { id: 'P-00117', nama: 'Agus Priyanto', ini: 'AP', usia: 40, jk: 'L', telp: '0831-5566-7788', keluhan: 'Sakit gigi geraham', sp: 'Gigi', dokter: 'drg. Sari D.', kunjungan: '10 Mei 2026', status: 'Selesai', alergi: 'Ibuprofen', darah: 'O+', riwayat: ['Karies (2024)'], bg: 'var(--cl)', fg: 'var(--coral)' },
];
const PPC = { 'Aktif': 'p-tl', 'Selesai': 'p-gn', 'Darurat': 'p-rd', 'Dalam antrian': 'p-bl' };
let PD = [...ALL_P], PQ = '', PS = '', PP = 0;
const SZ = 5;

function renderPStats() {
  const a = ALL_P.filter(p => ['Aktif', 'Dalam antrian'].includes(p.status)).length;
  const d = ALL_P.filter(p => p.status === 'Darurat').length;
  const s = ALL_P.filter(p => p.status === 'Selesai').length;
  document.getElementById('ps-stats').innerHTML = [
    ['Total Terdaftar', ALL_P.length, ''],
    ['Sedang Aktif', a, 'color:var(--teal)'],
    ['Darurat', d, 'color:var(--red)'],
    ['Selesai Hari Ini', s, 'color:var(--green)']
  ].map(([l, v, st]) => `<div class="sc"><div class="sc-val" style="${st}">${v}</div><div class="sc-lbl">${l}</div></div>`).join('');
}

function applyPF() {
  PD = ALL_P.filter(p => {
    const q = PQ.toLowerCase();
    return (!q || p.nama.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.keluhan.toLowerCase().includes(q)) && (!PS || p.status === PS);
  });
  PP = 0; renderPT();
}

function fpQ(v) { PQ = v; applyPF(); }
function fpS(v) { PS = v; applyPF(); }

function renderPT() {
  const st = PP * SZ, sl = PD.slice(st, st + SZ), tbody = document.getElementById('p-tbody');
  if (!tbody) return;
  tbody.innerHTML = sl.length ? sl.map(p => `
    <tr onmouseover="this.style.background='var(--bg)'" onmouseout="this.style.background=''">
      <td><div style="display:flex;align-items:center;gap:9px">
        <div style="width:32px;height:32px;border-radius:50%;background:${p.bg};color:${p.fg};display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0">${p.ini}</div>
        <div><div style="font-weight:600">${p.nama}</div><div style="font-size:11px;color:var(--muted)">${p.usia}th · ${p.jk === 'L' ? 'Laki-laki' : 'Perempuan'}</div></div>
      </div></td>
      <td style="font-size:12px;color:var(--muted);font-family:monospace">${p.id}</td>
      <td>${p.keluhan}</td>
      <td style="font-size:12px;color:var(--muted)">${p.dokter}</td>
      <td style="font-size:12px;color:var(--muted)">${p.kunjungan}</td>
      <td><span class="pill ${PPC[p.status] || 'p-tl'}">${p.status}</span></td>
      <td style="text-align:center"><div style="display:flex;gap:4px;justify-content:center">
        <button class="btn btn-sm" onclick="detailP('${p.id}')"><i class="ti ti-eye"></i></button>
        <button class="btn btn-sm" onclick="openFormPasien('${p.id}')"><i class="ti ti-edit"></i></button>
        <button class="btn btn-sm" style="color:var(--red)" onclick="hapusP('${p.id}')"><i class="ti ti-trash"></i></button>
      </div></td>
    </tr>`).join('') : `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">Tidak ada pasien ditemukan</td></tr>`;
  const tot = PD.length, tp = Math.ceil(tot / SZ);
  document.getElementById('p-info').textContent = `${Math.min(st + 1, tot)}–${Math.min(st + SZ, tot)} dari ${tot} pasien`;
  document.getElementById('p-pg').innerHTML = Array.from({ length: tp }, (_, i) =>
    `<button class="btn btn-sm" style="${i === PP ? 'background:var(--teal);color:#fff;border-color:var(--teal)' : ''}" onclick="PP=${i};renderPT()">${i + 1}</button>`
  ).join('');
}

function detailP(id) {
  const p = ALL_P.find(x => x.id === id);
  document.getElementById('pm-title').textContent = 'Detail Pasien';
  document.getElementById('pm-body').innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;padding:14px;background:var(--bg);border-radius:var(--rs);margin-bottom:14px">
      <div style="width:52px;height:52px;border-radius:50%;background:${p.bg};color:${p.fg};display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700">${p.ini}</div>
      <div><div style="font-size:15px;font-weight:700">${p.nama}</div><div style="font-size:12px;color:var(--muted)">${p.id} · ${p.usia}th · ${p.jk === 'L' ? 'Laki-laki' : 'Perempuan'}</div><div style="margin-top:5px"><span class="pill ${PPC[p.status] || 'p-tl'}">${p.status}</span></div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
      ${[['Telepon', p.telp, ''], ['Gol. Darah', p.darah, ''], ['Alergi', p.alergi, p.alergi !== '-' ? 'color:var(--red)' : ''], ['Dokter', p.dokter, '']].map(([l, v, s]) =>
    `<div style="padding:10px;background:var(--bg);border-radius:var(--rs)"><div style="font-size:11px;color:var(--muted);margin-bottom:2px">${l}</div><div style="font-size:13px;font-weight:600;${s}">${v}</div></div>`).join('')}
    </div>
    <div style="margin-bottom:12px"><div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:6px">KELUHAN SAAT INI</div><div style="padding:10px 12px;border:1px solid var(--border);border-radius:var(--rs);font-size:13px">${p.keluhan}</div></div>
    <div><div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:6px">RIWAYAT PENYAKIT</div>${p.riwayat.map(r =>
    `<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid var(--border);font-size:13px;align-items:center"><i class="ti ti-point-filled" style="color:var(--teal);font-size:10px"></i>${r}</div>`).join('')}</div>`;
  document.getElementById('pm-ftr').innerHTML = `<button class="btn" onclick="closePM()">Tutup</button><button class="btn btn-p" onclick="closePM();openFormPasien('${p.id}')"><i class="ti ti-edit"></i> Edit Data</button>`;
  document.getElementById('pm').classList.add('show');
}

function openFormPasien(id) {
  const p = id ? ALL_P.find(x => x.id === id) : null;
  document.getElementById('pm-title').textContent = p ? 'Edit Data Pasien' : 'Tambah Pasien Baru';
  document.getElementById('pm-body').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <div style="grid-column:1/-1" class="fmb"><div class="flabel">Nama lengkap</div><input type="text" id="f-nama" value="${p ? p.nama : ''}" placeholder="Nama lengkap..."></div>
      <div class="fmb"><div class="flabel">Usia</div><input type="text" id="f-usia" value="${p ? p.usia : ''}" placeholder="35"></div>
      <div class="fmb"><div class="flabel">Jenis kelamin</div><select id="f-jk"><option value="L"${p && p.jk === 'L' ? ' selected' : ''}>Laki-laki</option><option value="P"${p && p.jk === 'P' ? ' selected' : ''}>Perempuan</option></select></div>
      <div class="fmb"><div class="flabel">No. telepon</div><input type="text" id="f-telp" value="${p ? p.telp : ''}" placeholder="08xx-xxxx-xxxx"></div>
      <div class="fmb"><div class="flabel">Golongan darah</div><select id="f-darah">${['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(d => `<option${p && p.darah === d ? ' selected' : ''}>${d}</option>`).join('')}</select></div>
      <div style="grid-column:1/-1" class="fmb"><div class="flabel">Alergi (tulis - jika tidak ada)</div><input type="text" id="f-alrg" value="${p ? p.alergi : ''}" placeholder="-"></div>
      <div style="grid-column:1/-1" class="fmb"><div class="flabel">Keluhan utama</div><input type="text" id="f-kel" value="${p ? p.keluhan : ''}" placeholder="Deskripsikan keluhan..."></div>
      <div class="fmb"><div class="flabel">Spesialisasi</div><select id="f-sp">${['Umum', 'Kandungan', 'Jantung', 'Anak', 'Kulit', 'Gigi'].map(s => `<option${p && p.sp === s ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="fmb"><div class="flabel">Status</div><select id="f-st">${['Aktif', 'Dalam antrian', 'Selesai', 'Darurat'].map(s => `<option${p && p.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
    </div>`;
  document.getElementById('pm-ftr').innerHTML = `<button class="btn" onclick="closePM()">Batal</button><button class="btn btn-p" onclick="simpanP('${id || ''}')"><i class="ti ti-check"></i> ${p ? 'Simpan Perubahan' : 'Tambah Pasien'}</button>`;
  document.getElementById('pm').classList.add('show');
}

function simpanP(id) {
  const nama = document.getElementById('f-nama').value.trim();
  if (!nama) { toast('Nama wajib diisi', 'error'); return; }
  const ini = nama.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  const cls = [['var(--tl)', 'var(--td)'], ['var(--bl)', 'var(--bd)'], ['var(--gl)', 'var(--gd)'], ['var(--al)', 'var(--ad)']];
  const c = cls[Math.floor(Math.random() * 4)];
  const vals = {
    nama, ini, usia: document.getElementById('f-usia').value,
    jk: document.getElementById('f-jk').value,
    telp: document.getElementById('f-telp').value,
    keluhan: document.getElementById('f-kel').value,
    sp: document.getElementById('f-sp').value,
    status: document.getElementById('f-st').value,
    alergi: document.getElementById('f-alrg').value || '-',
    darah: document.getElementById('f-darah').value
  };
  if (id) {
    const i = ALL_P.findIndex(p => p.id === id);
    if (i > -1) Object.assign(ALL_P[i], vals);
  } else {
    const newId = 'P-' + String(Math.max(...ALL_P.map(p => parseInt(p.id.split('-')[1]))) + 1).padStart(5, '0');
    ALL_P.push({ id: newId, dokter: '-', kunjungan: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), riwayat: [], bg: c[0], fg: c[1], ...vals });
  }
  closePM(); applyPF(); renderPStats();
  toast(id ? 'Data pasien diperbarui ✓' : 'Pasien baru ditambahkan ✓', 'success');
}

function hapusP(id) {
  if (!confirm('Hapus data pasien ini?')) return;
  const i = ALL_P.findIndex(p => p.id === id);
  if (i > -1) ALL_P.splice(i, 1);
  applyPF(); renderPStats(); toast('Pasien dihapus', 'info');
}

function closePM() { document.getElementById('pm').classList.remove('show'); }

/* ══════════════ UTILS ══════════════ */
function tnow() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

/* ══════════════ INIT ══════════════ */
renderNotifs();
renderDocList = renderDocs;
renderPStats();
applyPF();
initDashCharts();
ci.d = 1;

// Auto toast
setTimeout(() => toast('3 pasien baru menunggu di antrian 🔔', 'info'), 5000);
setTimeout(() => toast('Triage AI: Ahmad F. perlu perhatian segera!', 'error'), 11000);
setInterval(() => {
  const n = { id: Date.now(), ico: 'ti-bell', bg: 'var(--al)', ic: 'var(--amber)', msg: 'Pengingat: Pasien antrian #005 menunggu 20 menit', time: 'Baru saja', u: true };
  NOTIFS.unshift(n); if (NOTIFS.length > 8) NOTIFS.pop(); unread++; renderNotifs();
}, 30000);
