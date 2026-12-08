/* Kandungan dan animasi dikongsi untuk semua 10 cadangan design Portal MARA */
(function () {
  const D = {
    courses: [
      { t: 'Kursus Asas Keusahawanan Digital', u: 'Unit PUSMA', d: '12 – 14 Jan 2027', p: 'Dewan MARA, Georgetown', s: 18, m: 30, x: 'Bina kedai dalam talian, pemasaran media sosial dan pengurusan stok asas.' },
      { t: 'Bengkel Pengurusan Kewangan Perniagaan', u: 'Unit Pembiayaan', d: '20 Jan 2027', p: 'Bilik Latihan Aras 3', s: 9, m: 25, x: 'Aliran tunai, rekod akaun ringkas dan persediaan memohon pembiayaan MARA.' },
      { t: 'Program Pemasaran Premis Komersial', u: 'Unit Infrastruktur Komersial', d: '3 Feb 2027', p: 'Kompleks MARA Bukit Mertajam', s: 22, m: 40, x: 'Cara menarik pelanggan ke premis sewaan MARA dan susun atur kedai.' },
      { t: 'Kelas Pembungkusan & Penjenamaan Produk', u: 'Unit Teknikal', d: '10 – 11 Feb 2027', p: 'Pusat Latihan Teknikal, Seberang Jaya', s: 6, m: 20, x: 'Reka bentuk label, bahan pembungkusan dan pematuhan piawaian.' },
      { t: 'Klinik Pengurusan Hutang Usahawan', u: 'Unit Kawalan Kredit', d: '17 Feb 2027', p: 'Pejabat MARA Negeri', s: 14, m: 30, x: 'Sesi bersemuka menyusun semula bayaran balik dan rancangan pemulihan.' },
      { t: 'Seminar Laluan Kerjaya & Pendidikan', u: 'Unit Pelajaran & Kerjaya', d: '24 Feb 2027', p: 'Auditorium MARA, Georgetown', s: 31, m: 60, x: 'Peluang pengajian, biasiswa dan latihan kemahiran untuk anak usahawan.' }
    ],
    pending: [
      { n: 'Nur Aisyah binti Rahman', c: 'Inovasi', t: 'Sistem semakan pinjaman dalam talian', u: 'Unit Pembiayaan', dt: '5 Dis 2026' },
      { n: 'Muhammad Hafiz bin Zainal', c: 'Khidmat pelanggan', t: 'Anugerah Pelanggan Cemerlang Suku 4', u: 'Unit Pembiayaan', dt: '3 Dis 2026' },
      { n: 'Siti Mariam binti Osman', c: 'Latihan', t: 'Sijil Profesional Pengurusan Kredit', u: 'Unit Pembiayaan', dt: '1 Dis 2026' }
    ],
    units: [
      ['Unit Pembiayaan', 4.8], ['Unit PUSMA', 4.5], ['Unit Pelajaran & Kerjaya', 4.3], ['Unit Teknikal', 4.0],
      ['Unit Admin', 3.7], ['Unit Kawalan Kredit', 3.4], ['Unit Infrastruktur Komersial', 3.1]
    ],
    kpis: [['Pencapaian dihantar', 128, ''], ['Diluluskan', 96, ''], ['E-sijil dikeluarkan', 96, ''], ['Purata penilaian', 4.2, '★']]
  };

  const icon = {
    cal: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
  };
  const stars = (r) => '<span class="stars" aria-label="' + r + ' bintang">' + [1,2,3,4,5].map(i => '<i class="' + (r >= i - 0.25 ? 'on' : '') + '">★</i>').join('') + '</span>';
  const initials = (n) => n.split(' ').filter(w => !/^bin|binti$/.test(w)).slice(0, 2).map(w => w[0]).join('');

  const UNITS = ['Unit PUSMA', 'Unit Pembiayaan', 'Unit Infrastruktur Komersial', 'Unit Admin', 'Unit Pelajaran & Kerjaya', 'Unit Kawalan Kredit', 'Unit Teknikal'];
  const SCREENS = [
    ['utama', 'Muka depan'], ['log-masuk', 'Log masuk'], ['daftar', 'Daftar akaun'], ['menunggu', 'Status menunggu'],
    ['staf', 'Staf'], ['ketua', 'Ketua unit'], ['pengarah', 'Pengarah'], ['usahawan', 'Usahawan'], ['esijil', 'E-sijil']
  ];
  const badge = (st) => ({ lulus: '<span class="badge ok">Diluluskan</span>', tunggu: '<span class="badge warn">Menunggu</span>', tolak: '<span class="badge bad">Ditolak</span>' })[st];
  const field = (l, inp) => `<label class="field"><span>${l}</span>${inp}</label>`;
  const pageHead = (eb, h, p, act = '') => `<div class="page-head"><div><span class="eyebrow reveal">${eb}</span><h1 class="page-title reveal" style="--i:1">${h}</h1><p class="reveal" style="--i:2">${p}</p></div>${act}</div>`;
  const kpiRow = (arr) => `<div class="kpis">${arr.map((k, i) => `<div class="kpi card reveal" style="--i:${i}"><span>${k[0]}</span><b data-count="${k[1]}" data-suffix="${k[2] || ''}">0</b></div>`).join('')}</div>`;
  const courseCard = (c, i) => `
      <article class="card course reveal tilt" style="--i:${i % 3}">
        <div class="course-top"><span class="tag">${c.u}</span><span class="seats">${c.m - c.s} tempat lagi</span></div>
        <h3>${c.t}</h3><p>${c.x}</p>
        <div class="meta"><span>${icon.cal}${c.d}</span><span>${icon.pin}${c.p}</span></div>
        <div class="fill"><i data-w="${Math.round(c.s / c.m * 100)}"></i></div>
        <div class="course-foot"><small>${c.s}/${c.m} sudah memohon</small><a class="btn btn-primary btn-sm" href="#log-masuk">Mohon</a></div>
      </article>`;
  const perfPanel = (i = 1) => `
      <div id="prestasi" class="panel card reveal" style="--i:${i}">
        <div class="panel-head"><h3>Prestasi unit (penilaian pengarah)</h3><span class="badge ok">Disember</span></div>
        <ol class="bars">${D.units.map((u, k) => `
          <li><span class="rank">${k + 1}</span><div class="bar-body"><div class="bar-label"><b>${u[0]}</b><span>${stars(u[1])} ${u[1].toFixed(1)}</span></div>
          <div class="bar"><i data-w="${u[1] / 5 * 100}"></i></div></div></li>`).join('')}
        </ol>
      </div>`;
  const listPanel = (title, b, items, i = 0) => `
      <div class="panel card reveal" style="--i:${i}">
        <div class="panel-head"><h3>${title}</h3>${b}</div>
        <ul class="list">${items.map((it, k) => `<li class="reveal" style="--i:${k + 1}">${it}</li>`).join('')}</ul>
      </div>`;
  const row = (av, title, sub, act) => `<span class="avatar">${av}</span><div class="li-body"><b>${title}</b><small>${sub}</small></div><div class="li-act">${act}</div>`;
  const okNo = (no = 'Tolak', ok = 'Lulus') => `<a class="btn btn-sm btn-ghost" href="#">${no}</a><a class="btn btn-sm btn-primary" href="#">${ok}</a>`;

  const V = {};
  V.utama = () => `
  <section class="hero"><div class="hero-bg" aria-hidden="true"><span></span><span></span><span></span></div><div class="wrap hero-in">
    <div class="hero-text">
      <span class="eyebrow reveal">Portal rasmi staf &amp; usahawan</span>
      <h1 class="reveal" style="--i:1">Hargai setiap <em>pencapaian</em>, majukan setiap usahawan.</h1>
      <p class="lead reveal" style="--i:2">Staf menghantar pencapaian dan bukti, ketua unit menyemak dan mengeluarkan e-sijil secara automatik, pengarah menilai prestasi unit, dan usahawan memohon kursus yang dianjurkan MARA Negeri Pulau Pinang.</p>
      <div class="cta reveal" style="--i:3"><a class="btn btn-primary btn-lg" href="#kursus">Lihat kursus dibuka</a><a class="btn btn-ghost btn-lg" href="#daftar">Daftar akaun</a></div>
    </div>
    <div class="hero-visual">
      <div class="stat reveal" style="--i:2"><b data-count="7">0</b><span>Unit di bawah satu portal</span></div>
      <div class="stat reveal" style="--i:3"><b data-count="96">0</b><span>E-sijil penghargaan dikeluarkan</span></div>
      <div class="stat reveal" style="--i:4"><b data-count="6">0</b><span>Kursus dibuka untuk usahawan</span></div>
    </div>
  </div></section>
  <section id="kursus" class="section"><div class="wrap">
    <div class="sec-head reveal"><span class="eyebrow">Hebahan</span><h2>Kursus yang sedang dibuka</h2><p>Usahawan boleh memohon terus. Ketua unit penganjur akan meluluskan permohonan.</p></div>
    <div class="grid courses">${D.courses.map(courseCard).join('')}</div>
  </div></section>`;

  const authShell = (h, p, form, alt) => `
  <section class="auth"><div class="hero-bg" aria-hidden="true"><span></span><span></span><span></span></div><div class="wrap auth-in">
    <div class="auth-side"><span class="eyebrow reveal">Portal MARA Negeri Pulau Pinang</span><h1 class="reveal" style="--i:1">${h}</h1><p class="lead reveal" style="--i:2">${p}</p>
      <ul class="ticks reveal" style="--i:3"><li>E-sijil penghargaan automatik</li><li>Semakan terus oleh ketua unit</li><li>Permohonan kursus dalam talian</li></ul></div>
    <form class="card auth-card reveal" style="--i:2" onsubmit="return false">${form}<p class="alt">${alt}</p></form>
  </div></section>`;
  V['log-masuk'] = () => authShell('Selamat <em>kembali</em>.', 'Log masuk untuk menghantar pencapaian, menyemak permohonan atau memohon kursus.',
    `<h2>Log masuk</h2>${field('Emel', '<input type="email" placeholder="nama@mara.gov.my">')}${field('Kata laluan', '<input type="password" value="password">')}
     <div class="row-between"><label class="check"><input type="checkbox" checked> Ingat saya</label><a href="#">Lupa kata laluan?</a></div>
     <a class="btn btn-primary btn-block" href="#staf">Log masuk</a>`, 'Belum ada akaun? <a href="#daftar">Daftar di sini</a>');
  V.daftar = () => authShell('Sertai <em>portal</em> kami.', 'Staf perlu disahkan oleh ketua unit sebelum boleh menghantar pencapaian. Usahawan boleh terus memohon kursus.',
    `<h2>Daftar akaun</h2><div class="seg"><button type="button" class="on" data-seg="staf">Staf MARA</button><button type="button" data-seg="usahawan">Usahawan</button><i></i></div>
     ${field('Nama penuh', '<input placeholder="Seperti dalam kad pengenalan">')}
     <div class="two">${field('Emel', '<input type="email" placeholder="nama@contoh.com">')}${field('No. telefon', '<input placeholder="012-345 6789">')}</div>
     <div class="unit-f">${field('Unit', `<select>${UNITS.map((u) => `<option>${u}</option>`).join('')}</select>`)}</div>
     ${field('Kata laluan', '<input type="password" placeholder="Sekurang-kurangnya 8 aksara">')}
     <a class="btn btn-primary btn-block" href="#menunggu">Daftar</a>`, 'Sudah ada akaun? <a href="#log-masuk">Log masuk</a>');

  V.menunggu = () => `<section class="page"><div class="wrap narrow">
    <div class="card status-card reveal"><div class="pulse"><span>⏳</span></div>
      <h1 class="page-title">Akaun anda sedang menunggu pengesahan</h1>
      <p>Terima kasih, <b>Amirul bin Hassan</b>. Ketua <b>Unit Pembiayaan</b> akan mengesahkan bahawa anda staf unit tersebut. Anda akan boleh menghantar pencapaian sebaik sahaja akaun disahkan.</p>
      <ol class="steps"><li class="done reveal" style="--i:1"><b>Pendaftaran diterima</b><small>8 Dis 2026, 10:14 pagi</small></li><li class="now reveal" style="--i:2"><b>Semakan ketua unit</b><small>Sedang diproses</small></li><li class="reveal" style="--i:3"><b>Akaun aktif</b><small>Boleh hantar pencapaian &amp; terima e-sijil</small></li></ol>
      <div class="cta center"><a class="btn btn-ghost" href="#utama">Kembali ke muka depan</a><a class="btn btn-primary" href="#log-masuk">Log keluar</a></div>
    </div></div></section>`;

  V.staf = () => `<section class="page"><div class="wrap">
    ${pageHead('Staf · Unit Pembiayaan', 'Selamat datang, <em>Nur Aisyah</em>', 'Hantar pencapaian berserta bukti. Bila ketua unit meluluskan, e-sijil penghargaan dikeluarkan secara automatik.', '<a class="btn btn-primary" href="#borang">+ Pencapaian baru</a>')}
    ${kpiRow([['Pencapaian dihantar', 8], ['Diluluskan', 5], ['Menunggu semakan', 2], ['E-sijil diterima', 5]])}
    <div class="dash">
      <form id="borang" class="panel card reveal" onsubmit="return false"><div class="panel-head"><h3>Hantar pencapaian</h3></div>
        ${field('Tajuk pencapaian', '<input value="Sistem semakan pinjaman dalam talian">')}
        <div class="two">${field('Kategori', '<select><option>Inovasi</option><option>Khidmat pelanggan</option><option>Latihan</option><option>Anugerah</option></select>')}${field('Tarikh', '<input type="date" value="2026-12-05">')}</div>
        ${field('Keterangan', '<textarea rows="3">Membangunkan borang semakan kelayakan pinjaman yang mengurangkan masa menunggu pelanggan daripada 3 hari kepada 1 hari.</textarea>')}
        <div class="drop"><b>Seret fail bukti ke sini</b><small>PDF, JPG atau PNG, maksimum 10 MB</small><div class="file reveal">📎 laporan-sistem-semakan.pdf <span>2.4 MB</span><div class="fill"><i data-w="100"></i></div></div></div>
        <a class="btn btn-primary btn-block" href="#">Hantar untuk semakan</a></form>
      ${listPanel('Pencapaian saya', '<span class="badge ok">5 e-sijil</span>', [
        row('🏆', 'Sistem semakan pinjaman dalam talian', 'Inovasi · 5 Dis 2026', badge('tunggu')),
        row('⭐', 'Anugerah Pelanggan Cemerlang Suku 3', 'Khidmat pelanggan · 2 Okt 2026', badge('lulus') + '<a class="btn btn-sm btn-ghost" href="#esijil">E-sijil</a>'),
        row('📘', 'Sijil Profesional Pengurusan Kredit', 'Latihan · 14 Ogo 2026', badge('lulus') + '<a class="btn btn-sm btn-ghost" href="#esijil">E-sijil</a>'),
        row('📝', 'Kertas cadangan kaunter bergerak', 'Inovasi · 3 Jul 2026 · <i>Catatan: sila lampirkan minit mesyuarat</i>', badge('tolak'))
      ], 1)}
    </div></div></section>`;

  V.ketua = () => `<section class="page"><div class="wrap">
    ${pageHead('Ketua Unit · Unit Pembiayaan', 'Papan pemuka <em>ketua unit</em>', 'Sahkan staf baru, semak pencapaian, urus kursus dan luluskan permohonan usahawan.', '<a class="btn btn-primary" href="#">+ Tambah kursus</a>')}
    ${kpiRow(D.kpis)}
    <div class="tabs reveal"><button class="on" data-tab="t1">Semakan pencapaian <em>3</em></button><button data-tab="t2">Staf <em>2</em></button><button data-tab="t3">Kursus</button><button data-tab="t4">Permohonan kursus <em>3</em></button><i></i></div>
    <div class="tabpanes">
    <div class="dash tab-pane on" id="t1">
      ${listPanel('Pencapaian menunggu semakan', `<span class="badge warn">${D.pending.length} baru</span>`, D.pending.map((p) => row(initials(p.n), p.t, `${p.n} · ${p.c} · ${p.dt} · <a href="#">Lihat bukti</a>`, okNo())))}
      ${perfPanel()}
    </div>
    <div class="dash tab-pane" id="t2">
      ${listPanel('Staf menunggu pengesahan', '<span class="badge warn">2 baru</span>', [
        row('AH', 'Amirul bin Hassan', 'amirul.h@mara.gov.my · 013-552 8810 · daftar 8 Dis', okNo('Tolak', 'Sahkan')),
        row('FZ', 'Farah Zulaikha binti Idris', 'farah.z@mara.gov.my · 017-409 3321 · daftar 7 Dis', okNo('Tolak', 'Sahkan'))])}
      ${listPanel('Staf aktif unit', '<span class="badge ok">12 orang</span>', [
        row('NA', 'Nur Aisyah binti Rahman', 'Pegawai Pembiayaan · 5 pencapaian diluluskan', '<span class="badge ok">Aktif</span>'),
        row('MH', 'Muhammad Hafiz bin Zainal', 'Pembantu Tadbir · 3 pencapaian diluluskan', '<span class="badge ok">Aktif</span>'),
        row('SM', 'Siti Mariam binti Osman', 'Penolong Pegawai · 4 pencapaian diluluskan', '<span class="badge ok">Aktif</span>')], 1)}
    </div>
    <div class="dash tab-pane" id="t3">
      ${listPanel('Kursus anjuran unit', '<span class="badge ok">2 dibuka</span>', [
        row('📅', 'Bengkel Pengurusan Kewangan Perniagaan', '20 Jan 2027 · Bilik Latihan Aras 3 · 9/25 memohon', '<label class="switch"><input type="checkbox" checked><i></i></label>'),
        row('📅', 'Klinik Permohonan Pembiayaan Mikro', '9 Mac 2027 · Pejabat MARA Negeri · 0/30 memohon', '<label class="switch"><input type="checkbox" checked><i></i></label>'),
        row('📅', 'Taklimat Skim Pembiayaan 2026', '12 Sep 2026 · Selesai', '<label class="switch"><input type="checkbox"><i></i></label>')])}
      <form class="panel card reveal" style="--i:1" onsubmit="return false"><div class="panel-head"><h3>Kursus baru</h3></div>
        ${field('Nama kursus', '<input placeholder="cth. Bengkel Pemasaran Digital">')}
        <div class="two">${field('Tarikh', '<input type="date">')}${field('Tempat duduk', '<input type="number" value="30">')}</div>
        ${field('Lokasi', '<input placeholder="cth. Dewan MARA, Georgetown">')}<a class="btn btn-primary btn-block" href="#">Simpan &amp; buka permohonan</a></form>
    </div>
    <div class="dash tab-pane" id="t4">
      ${listPanel('Permohonan usahawan', '<span class="badge warn">3 baru</span>', [
        row('RK', 'Rosli bin Kassim · Kedai Runcit Rosli', 'Bengkel Pengurusan Kewangan Perniagaan · 6 Dis', okNo()),
        row('ZA', 'Zainab binti Ahmad · Zainab Kek &amp; Pastri', 'Bengkel Pengurusan Kewangan Perniagaan · 5 Dis', okNo()),
        row('LT', 'Lim Tee Hock · LTH Servis Aircond', 'Bengkel Pengurusan Kewangan Perniagaan · 4 Dis', okNo())])}
      ${perfPanel()}
    </div></div>
  </div></section>`;

  const rateCards = [['Sistem semakan pinjaman dalam talian', 'Nur Aisyah binti Rahman', 'Unit Pembiayaan', 'Diluluskan oleh Ahmad Rizal · 6 Dis'],
    ['Pelan pemulihan 40 akaun tertunggak', 'Kamal bin Yusof', 'Unit Kawalan Kredit', 'Diluluskan oleh Hasnah Ali · 5 Dis'],
    ['Penganjuran Karnival Usahawan PUSMA', 'Aina Sofea binti Musa', 'Unit PUSMA', 'Diluluskan oleh Faizal Omar · 4 Dis']];
  V.pengarah = () => `<section class="page"><div class="wrap">
    ${pageHead('Pengarah · MARA Negeri Pulau Pinang', 'Prestasi <em>semua unit</em>', 'Nilai pencapaian yang telah diluluskan ketua unit. Purata bintang menentukan kedudukan unit.')}
    ${kpiRow([['Unit dipantau', 7], ['Untuk dinilai', 6], ['Sudah dinilai', 41], ['Purata keseluruhan', 4.2, '★']])}
    <div class="dash">
      ${perfPanel(0)}
      <div class="panel card reveal" style="--i:1"><div class="panel-head"><h3>Untuk dinilai</h3><span class="badge warn">6 pencapaian</span></div>
        <div class="rate-list">${rateCards.map((r, i) => `<div class="rate reveal" style="--i:${i + 1}"><div><b>${r[0]}</b><small>${r[1]} · ${r[2]}</small><small>${r[3]}</small></div>
          <div class="rate-act"><div class="pick" data-v="${[4, 0, 5][i]}">${[1, 2, 3, 4, 5].map((v) => `<button type="button" data-v="${v}">★</button>`).join('')}</div><a class="btn btn-sm btn-primary" href="#">Hantar</a></div></div>`).join('')}</div></div>
    </div></div></section>`;

  V.usahawan = () => `<section class="page"><div class="wrap">
    ${pageHead('Usahawan', 'Hai, <em>Rosli</em>', 'Mohon kursus anjuran unit-unit MARA Negeri Pulau Pinang dan semak status permohonan anda.')}
    <div class="dash one">${listPanel('Permohonan saya', '<span class="badge ok">1 diluluskan</span>', [
      row('✅', 'Kursus Asas Keusahawanan Digital', 'Unit PUSMA · 12 – 14 Jan 2027 · Dewan MARA, Georgetown', badge('lulus')),
      row('⏳', 'Bengkel Pengurusan Kewangan Perniagaan', 'Unit Pembiayaan · 20 Jan 2027 · dimohon 6 Dis', badge('tunggu'))])}</div>
    <div class="sec-head reveal" style="margin-top:44px"><span class="eyebrow">Kursus dibuka</span><h2>Pilih kursus seterusnya</h2></div>
    <div class="grid courses">${D.courses.map((c, i) => courseCard(c, i).replace('href="#log-masuk">Mohon', 'href="#">Mohon')).join('')}</div>
  </div></section>`;

  V.esijil = () => `<section class="page"><div class="wrap">
    ${pageHead('E-sijil penghargaan', 'Sijil anda <em>sedia</em>', 'Dikeluarkan secara automatik sebaik ketua unit meluluskan pencapaian.', '<a class="btn btn-primary" href="#">⬇ Muat turun PDF</a>')}
    <div class="cert-wrap reveal"><div class="cert">
      <div class="cert-in"><img src="../shared/logo.jpg" alt=""><small class="cert-org">MAJLIS AMANAH RAKYAT (MARA) NEGERI PULAU PINANG</small>
        <h2>Sijil Penghargaan</h2><p>Dengan ini diperakui bahawa</p><h3>Nur Aisyah binti Rahman</h3><p>Unit Pembiayaan</p>
        <p>atas pencapaian cemerlang</p><h4>Anugerah Pelanggan Cemerlang Suku 3</h4>
        <div class="cert-foot"><div><b>Ahmad Rizal bin Ismail</b><small>Ketua Unit Pembiayaan</small></div><div class="seal">MARA</div><div><b>No. MARA-PP-2026-0042</b><small>Tarikh: 4 Okt 2026</small></div></div>
      </div></div></div>
  </div></section>`;

  const foot = `
  <footer class="foot"><div class="wrap foot-in">
    <div class="brand"><img src="../shared/logo.jpg" alt=""><span><b>MARA Negeri Pulau Pinang</b><small>Majlis Amanah Rakyat</small></span></div>
    <small>© 2026 Portal MARA Negeri Pulau Pinang. Contoh reka bentuk untuk pilihan klien.</small>
  </div></footer>`;

  const navLinks = () => {
    const r = cur();
    const set = ['staf', 'ketua', 'pengarah', 'usahawan', 'esijil', 'menunggu'].includes(r)
      ? [['utama', 'Utama'], ['staf', 'Staf'], ['ketua', 'Ketua unit'], ['pengarah', 'Pengarah'], ['usahawan', 'Usahawan']]
      : [['utama', 'Utama'], ['utama#kursus', 'Kursus'], ['daftar', 'Daftar'], ['log-masuk', 'Log masuk']];
    return set.map(([h, t]) => `<a href="#${h}" class="${h === r ? 'on' : ''}">${t}</a>`).join('');
  };
  const cur = () => { const h = location.hash.slice(1).split('#')[0]; return V[h] ? h : (h === 'kursus' ? 'utama' : (h ? cur.last || 'utama' : 'utama')); };

  function shell() {
    const b = document.body;
    if (b.dataset.layout === 'sidebar') {
      b.insertAdjacentHTML('afterbegin', `<div class="shell"><aside class="side">
        <a class="brand" href="#utama"><img src="../shared/logo.jpg" alt="Logo MARA"><span><b>Portal MARA</b><small>Negeri Pulau Pinang</small></span></a>
        <nav>${SCREENS.map(([h, t]) => `<a href="#${h}" data-r="${h}">${t}</a>`).join('')}</nav>
        <div class="side-user"><span class="avatar">AR</span><div><b>Ahmad Rizal</b><small>Ketua Unit Pembiayaan</small></div></div>
      </aside><main class="main"><header class="topbar"><input placeholder="Cari kursus, staf atau pencapaian…"><a class="btn btn-primary" href="#log-masuk">Log masuk</a></header><div id="view"></div>${foot}</main></div>`);
    } else {
      b.insertAdjacentHTML('afterbegin', `<header class="nav"><div class="wrap nav-in">
        <a class="brand" href="#utama"><img src="../shared/logo.jpg" alt="Logo MARA"><span><b>Portal MARA</b><small>Negeri Pulau Pinang</small></span></a>
        <nav class="links"></nav>
        <div class="nav-cta"><span class="who"></span></div>
      </div></header><div id="view"></div>${foot}`);
    }
    if (b.dataset.fab) b.insertAdjacentHTML('beforeend', '<a class="fab" href="#staf" title="Pencapaian baru">+</a>');
    switcher();
  }

  function switcher() {
    const n = +document.body.dataset.design;
    const prev = n === 1 ? 10 : n - 1, next = n === 10 ? 1 : n + 1;
    const el = document.createElement('div'); el.className = 'dsw';
    el.setAttribute('style', 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;display:flex;gap:6px;align-items:center;padding:6px 8px;border-radius:999px;background:rgba(17,24,39,.9);backdrop-filter:blur(8px);color:#fff;font:600 13px/1 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25);max-width:calc(100vw - 16px)');
    const a = 'color:#fff;text-decoration:none;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.12)';
    el.innerHTML = `<a style="${a}" data-d="${prev}" href="../d${prev}/">‹</a><span style="padding:0 4px;white-space:nowrap">Design ${n}<span class="dsw-n"> · ${document.body.dataset.name}</span></span><a style="${a}" data-d="${next}" href="../d${next}/">›</a>
      <select aria-label="Pilih skrin" style="font:600 13px system-ui,sans-serif;color:#fff;background:rgba(255,255,255,.12);border:0;border-radius:999px;padding:8px 10px;max-width:150px">${SCREENS.map(([h, t]) => `<option value="${h}" style="color:#111">${t}</option>`).join('')}</select>
      <a style="${a}" href="../">Semua</a>`;
    document.body.appendChild(el);
    const sel = el.querySelector('select'); sel.onchange = () => (location.hash = sel.value);
    // kekalkan skrin semasa bila tukar design
    el.querySelectorAll('[data-d]').forEach((x) => x.addEventListener('click', (e) => { e.preventDefault(); location.href = `../d${x.dataset.d}/#${cur()}`; }));
    switcher.sel = sel;
  }

  function route() {
    const r = cur(); cur.last = r;
    const v = document.getElementById('view');
    v.innerHTML = V[r](); v.className = 'view view-' + r; document.body.dataset.screen = r;
    const links = document.querySelector('.links'); if (links) links.innerHTML = navLinks();
    const who = document.querySelector('.who');
    if (who) who.innerHTML = { staf: ['NA', 'Nur Aisyah · Staf'], ketua: ['AR', 'Ahmad Rizal · Ketua Unit'], pengarah: ['HS', 'Dato\' Hashim · Pengarah'], usahawan: ['RK', 'Rosli · Usahawan'], esijil: ['NA', 'Nur Aisyah · Staf'], menunggu: ['AH', 'Amirul · Menunggu'] }[r]
      ? (([av, t]) => `<span class="avatar sm">${av}</span><span class="who-t">${t}</span><a class="btn btn-ghost btn-sm" href="#log-masuk">Log keluar</a>`)({ staf: ['NA', 'Nur Aisyah · Staf'], ketua: ['AR', 'Ahmad Rizal · Ketua Unit'], pengarah: ['HS', 'Dato\' Hashim · Pengarah'], usahawan: ['RK', 'Rosli · Usahawan'], esijil: ['NA', 'Nur Aisyah · Staf'], menunggu: ['AH', 'Amirul · Menunggu'] }[r])
      : '<a class="btn btn-ghost" href="#daftar">Daftar</a><a class="btn btn-primary" href="#log-masuk">Log masuk</a>';
    document.querySelectorAll('.side nav a').forEach((a) => a.classList.toggle('on', a.dataset.r === r));
    if (switcher.sel) switcher.sel.value = r;
    const sub = location.hash.split('#')[2];
    document.documentElement.style.scrollBehavior = 'auto';
    if (sub && document.getElementById(sub)) document.getElementById(sub).scrollIntoView(); else scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = '';
    wire(v); (FXV[+document.body.dataset.design] || (() => {}))(v); observe(v);
  }

  function wire(v) {
    v.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
      v.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x === b));
      v.querySelector('.seg').classList.toggle('right', b.dataset.seg === 'usahawan');
      v.querySelector('.unit-f').classList.toggle('hide', b.dataset.seg === 'usahawan'); }));
    v.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
      const tabs = b.parentElement; tabs.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      const ind = tabs.querySelector('i'); ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px';
      v.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('on', p.id === b.dataset.tab));
      const pane = v.querySelector('#' + b.dataset.tab);
      pane.querySelectorAll('.reveal').forEach((r) => r.classList.remove('in'));
      pane.querySelectorAll('[data-w]').forEach((i) => (i.style.width = 0));
      requestAnimationFrame(() => requestAnimationFrame(() => { pane.querySelectorAll('.reveal').forEach((r) => r.classList.add('in')); pane.querySelectorAll('[data-w]').forEach((i) => (i.style.width = i.dataset.w + '%')); }));
    }));
    const t0 = v.querySelector('.tabs button.on'); if (t0) setTimeout(() => { const ind = t0.parentElement.querySelector('i'); ind.style.left = t0.offsetLeft + 'px'; ind.style.width = t0.offsetWidth + 'px'; }, 50);
    v.querySelectorAll('.pick').forEach((p) => { const paint = (n) => p.querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.v <= n));
      paint(+p.dataset.v); p.querySelectorAll('button').forEach((x) => { x.addEventListener('mouseenter', () => paint(+x.dataset.v)); x.addEventListener('click', () => { p.dataset.v = x.dataset.v; x.classList.add('pop'); setTimeout(() => x.classList.remove('pop'), 400); }); });
      p.addEventListener('mouseleave', () => paint(+p.dataset.v)); });
    v.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    if (document.body.dataset.tilt && matchMedia('(hover:hover)').matches) v.querySelectorAll('.tilt').forEach((c) => {
      c.addEventListener('mousemove', (e) => { const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`; });
      c.addEventListener('mouseleave', () => (c.style.transform = ''));
    });
  }

  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const end = parseFloat(el.dataset.count), dec = String(end).includes('.') ? 1 : 0, suf = el.dataset.suffix || '';
    const mode = document.body.dataset.num || 'static', fin = end.toFixed(dec) + suf;
    if (mode === 'static') { el.textContent = fin; return; }
    if (mode === 'scramble') { // digit rawak seperti mesin slot, berhenti satu demi satu
      let k = 0; const len = fin.length, iv = setInterval(() => {
        k++; const fixed = Math.floor(k / 4);
        el.textContent = fin.split('').map((ch, i) => i < fixed || !/\d/.test(ch) ? ch : Math.floor(Math.random() * 10)).join('');
        if (fixed >= len) { clearInterval(iv); el.textContent = fin; }
      }, 45); return; }
    if (mode === 'odometer') { // digit bergolek dari bawah
      el.innerHTML = fin.split('').map((ch, i) => /\d/.test(ch)
        ? `<span class="odo"><span style="--d:${ch};--i:${i}">${'0123456789'.split('').join('<br>')}</span></span>` : ch).join('');
      requestAnimationFrame(() => el.classList.add('odo-go')); return; }
    const t0 = performance.now(), dur = mode === 'slow' ? 2600 : 1400;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------- kesan animasi khas setiap design ---------- */
  function split(el, unit, auto = true) {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const parts = c.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((t) => {
          if (/^\s+$/.test(t) || t === '') { frag.appendChild(document.createTextNode(t)); return; }
          const s = document.createElement('span'); s.className = unit === 'char' ? 'wd' : 'w';
          if (unit === 'char') { t.split('').forEach((ch) => { const x = document.createElement('span'); x.className = 'ch'; x.style.setProperty('--k', i++); x.textContent = ch; s.appendChild(x); }); frag.appendChild(s); return; }
          s.style.setProperty('--k', i++);
          if (unit === 'mask') { s.className = 'mask'; s.innerHTML = '<span class="w"></span>'; s.firstChild.textContent = t; s.firstChild.style.setProperty('--k', i - 1); }
          else s.textContent = t;
          frag.appendChild(s);
        });
        c.replaceWith(frag);
      } else walk(c);
    });
    walk(el); el.classList.remove('reveal'); el.classList.add('split');
    if (auto) setTimeout(() => el.classList.add('go'), 150);
  }

  const $$ = (v, q) => [...v.querySelectorAll(q)];
  const titles = (v) => $$(v, 'h1');
  // kesan sekali sahaja (global)
  const FXO = {
    2() { addEventListener('mousemove', (e) => { document.body.style.setProperty('--px', e.clientX / innerWidth - 0.5); document.body.style.setProperty('--py', e.clientY / innerHeight - 0.5); }); },
    5() { const inp = document.querySelector('.topbar input'), words = ['Cari kursus…', 'Cari staf…', 'Cari pencapaian…', 'Cari e-sijil…']; let w = 0, c = 0, del = false;
      inp.placeholder = ''; setInterval(() => { const t = words[w];
        if (!del) { c++; if (c > t.length + 8) del = true; } else { c--; if (c === 0) { del = false; w = (w + 1) % words.length; } }
        inp.placeholder = t.slice(0, Math.min(c, t.length)); }, 85); },
    10() { document.addEventListener('click', (e) => { const b = e.target.closest('.btn-primary, .pick button'); if (!b) return;
        const cols = ['#fde047', '#86efac', '#fda4af', '#a78bfa', '#93c5fd'];
        for (let i = 0; i < 22; i++) { const c = document.createElement('i'); c.className = 'confetti';
          const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
          c.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${cols[i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 40}px;--r:${Math.random() * 720}deg`;
          document.body.appendChild(c); setTimeout(() => c.remove(), 1000); } }); }
  };
  // kesan setiap kali skrin bertukar
  const FXV = {
    1(v) { titles(v).forEach((h) => split(h, 'word')); },
    3(v) { titles(v).forEach((h) => split(h, 'char'));
      $$(v, '.card').forEach((c) => c.addEventListener('mousemove', (e) => { const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); })); },
    4(v) { titles(v).forEach((h) => split(h, 'mask'));
      $$(v, '.sec-head h2').forEach((h) => { split(h, 'mask', false); h.closest('.sec-head').addEventListener('revealed', () => h.classList.add('go')); }); },
    5(v) { document.body.classList.add('loading'); clearTimeout(FXV.t); FXV.t = setTimeout(() => document.body.classList.remove('loading'), 1100); },
    7(v) { $$(document, '.btn').forEach((b) => { if (b.dataset.mag) return; b.dataset.mag = 1;
        b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect();
          b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px,${(e.clientY - r.top - r.height / 2) * 0.4}px)`; });
        b.addEventListener('mouseleave', () => (b.style.transform = '')); });
      const h = v.querySelector('.hero, .auth, .page-head');
      if (h) h.insertAdjacentHTML(h.classList.contains('page-head') ? 'beforebegin' : 'afterend', '<div class="marquee"><div>' + Array(2).fill('<span>Pencapaian</span><span>E-sijil</span><span>Kursus</span><span>Usahawan</span><span>Prestasi unit</span><span>MARA P.Pinang</span>').join('') + '</div></div>'); },
    9(v) { $$(v, '.hero-bg').forEach((bg) => { for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.className = 'tw';
        s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${Math.random() * 4}s;transform:scale(${0.5 + Math.random()})`; bg.appendChild(s); } });
      $$(v, '.rank').forEach((r) => (r.innerHTML = '<span>' + r.textContent + '</span>')); }
  };

  let io;
  function observe(v) {
    if (io) io.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const t = e.target; t.classList.add('in'); t.dispatchEvent(new Event('revealed'));
      t.querySelectorAll('[data-count]').forEach(countUp);
      if (t.dataset.count) countUp(t);
      t.querySelectorAll('[data-w]').forEach((i) => setTimeout(() => (i.style.width = i.dataset.w + '%'), 200));
      io.unobserve(t);
    }), { threshold: 0.12 });
    v.querySelectorAll('.reveal, .hero-visual, .kpis, .bars, .fill, .cert-wrap').forEach((el) => { if (!el.closest('.tab-pane:not(.on)')) io.observe(el); });
  }

  function once() {
    if (document.body.dataset.ripple) document.addEventListener('click', (e) => {
      const b = e.target.closest('.btn, .card'); if (!b) return;
      const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height);
      s.className = 'ripple'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s); setTimeout(() => s.remove(), 650);
    });
    const nav = document.querySelector('.nav');
    if (nav) addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20), { passive: true });
    (FXO[+document.body.dataset.design] || (() => {}))();
    addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'kursus' || h === 'borang' || h === 'prestasi') { const el = document.getElementById(h); if (el) { el.scrollIntoView({ behavior: 'smooth' }); return; } } route(); });
  }

  shell(); once(); route();
})();
