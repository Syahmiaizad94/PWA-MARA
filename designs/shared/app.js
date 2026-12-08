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

  const nav = `
  <header class="nav"><div class="wrap nav-in">
    <a class="brand" href="#"><img src="../shared/logo.jpg" alt="Logo MARA"><span><b>Portal MARA</b><small>Negeri Pulau Pinang</small></span></a>
    <nav class="links"><a href="#kursus">Kursus</a><a href="#papan">Papan pemuka</a><a href="#prestasi">Prestasi unit</a></nav>
    <div class="nav-cta"><a class="btn btn-ghost" href="#">Daftar</a><a class="btn btn-primary" href="#">Log masuk</a></div>
  </div></header>`;

  const hero = `
  <section class="hero"><div class="hero-bg" aria-hidden="true"><span></span><span></span><span></span></div><div class="wrap hero-in">
    <div class="hero-text">
      <span class="eyebrow reveal">Portal rasmi staf &amp; usahawan</span>
      <h1 class="reveal" style="--i:1">Hargai setiap <em>pencapaian</em>, majukan setiap usahawan.</h1>
      <p class="lead reveal" style="--i:2">Staf menghantar pencapaian dan bukti, ketua unit menyemak dan mengeluarkan e-sijil secara automatik, pengarah menilai prestasi unit, dan usahawan memohon kursus yang dianjurkan MARA Negeri Pulau Pinang.</p>
      <div class="cta reveal" style="--i:3"><a class="btn btn-primary btn-lg" href="#kursus">Lihat kursus dibuka</a><a class="btn btn-ghost btn-lg" href="#papan">Lihat papan pemuka</a></div>
    </div>
    <div class="hero-visual">
      <div class="stat reveal" style="--i:2"><b data-count="7">0</b><span>Unit di bawah satu portal</span></div>
      <div class="stat reveal" style="--i:3"><b data-count="96">0</b><span>E-sijil penghargaan dikeluarkan</span></div>
      <div class="stat reveal" style="--i:4"><b data-count="6">0</b><span>Kursus dibuka untuk usahawan</span></div>
    </div>
  </div></section>`;

  const courses = `
  <section id="kursus" class="section"><div class="wrap">
    <div class="sec-head reveal"><span class="eyebrow">Hebahan</span><h2>Kursus yang sedang dibuka</h2><p>Usahawan boleh memohon terus. Ketua unit penganjur akan meluluskan permohonan.</p></div>
    <div class="grid courses">${D.courses.map((c, i) => `
      <article class="card course reveal tilt" style="--i:${i % 3}">
        <div class="course-top"><span class="tag">${c.u}</span><span class="seats">${c.m - c.s} tempat lagi</span></div>
        <h3>${c.t}</h3><p>${c.x}</p>
        <div class="meta"><span>${icon.cal}${c.d}</span><span>${icon.pin}${c.p}</span></div>
        <div class="fill"><i data-w="${Math.round(c.s / c.m * 100)}"></i></div>
        <div class="course-foot"><small>${c.s}/${c.m} sudah memohon</small><a class="btn btn-primary btn-sm" href="#">Mohon</a></div>
      </article>`).join('')}
    </div>
  </div></section>`;

  const dash = `
  <section id="papan" class="section alt"><div class="wrap">
    <div class="sec-head reveal"><span class="eyebrow">Papan pemuka ketua unit</span><h2>Semua semakan di satu tempat</h2><p>Contoh paparan Ketua Unit Pembiayaan.</p></div>
    <div class="kpis">${D.kpis.map((k, i) => `<div class="kpi card reveal" style="--i:${i}"><span>${k[0]}</span><b data-count="${k[1]}" data-suffix="${k[2]}">0</b></div>`).join('')}</div>
    <div class="dash">
      <div class="panel card reveal">
        <div class="panel-head"><h3>Pencapaian menunggu semakan</h3><span class="badge warn">${D.pending.length} baru</span></div>
        <ul class="list">${D.pending.map((p, i) => `
          <li class="reveal" style="--i:${i + 1}"><span class="avatar">${initials(p.n)}</span>
            <div class="li-body"><b>${p.t}</b><small>${p.n} · ${p.c} · ${p.dt}</small></div>
            <div class="li-act"><a class="btn btn-sm btn-ghost" href="#">Tolak</a><a class="btn btn-sm btn-primary" href="#">Lulus</a></div></li>`).join('')}
        </ul>
      </div>
      <div id="prestasi" class="panel card reveal" style="--i:1">
        <div class="panel-head"><h3>Prestasi unit (penilaian pengarah)</h3><span class="badge ok">Disember</span></div>
        <ol class="bars">${D.units.map((u, i) => `
          <li><span class="rank">${i + 1}</span><div class="bar-body"><div class="bar-label"><b>${u[0]}</b><span>${stars(u[1])} ${u[1].toFixed(1)}</span></div>
          <div class="bar"><i data-w="${u[1] / 5 * 100}"></i></div></div></li>`).join('')}
        </ol>
      </div>
    </div>
  </div></section>`;

  const foot = `
  <footer class="foot"><div class="wrap foot-in">
    <div class="brand"><img src="../shared/logo.jpg" alt=""><span><b>MARA Negeri Pulau Pinang</b><small>Majlis Amanah Rakyat</small></span></div>
    <small>© 2026 Portal MARA Negeri Pulau Pinang. Contoh reka bentuk untuk pilihan klien.</small>
  </div></footer>`;

  function render() {
    const b = document.body;
    const content = hero + courses + dash + foot;
    if (b.dataset.layout === 'sidebar') {
      b.insertAdjacentHTML('afterbegin', `<div class="shell"><aside class="side">
        <a class="brand" href="#"><img src="../shared/logo.jpg" alt="Logo MARA"><span><b>Portal MARA</b><small>Negeri Pulau Pinang</small></span></a>
        <nav><a class="on" href="#">Utama</a><a href="#kursus">Kursus</a><a href="#papan">Semakan</a><a href="#prestasi">Prestasi unit</a><a href="#">E-sijil</a><a href="#">Tetapan</a></nav>
        <div class="side-user"><span class="avatar">AR</span><div><b>Ahmad Rizal</b><small>Ketua Unit Pembiayaan</small></div></div>
      </aside><main class="main"><header class="topbar"><input placeholder="Cari kursus, staf atau pencapaian…"><a class="btn btn-primary" href="#">Log masuk</a></header>${content}</main></div>`);
    } else {
      b.insertAdjacentHTML('afterbegin', nav + content);
    }
    if (b.dataset.fab) b.insertAdjacentHTML('beforeend', '<a class="fab" href="#kursus" title="Mohon kursus">+</a>');
    switcher();
  }

  function switcher() {
    const n = +document.body.dataset.design;
    const prev = n === 1 ? 10 : n - 1, next = n === 10 ? 1 : n + 1;
    const el = document.createElement('div');
    el.setAttribute('style', 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;display:flex;gap:6px;align-items:center;padding:6px 8px;border-radius:999px;background:rgba(17,24,39,.88);backdrop-filter:blur(8px);color:#fff;font:600 13px/1 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)');
    const a = 'color:#fff;text-decoration:none;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.1)';
    el.className = 'dsw'; el.innerHTML = `<a style="${a}" href="../d${prev}/">‹</a><span style="padding:0 6px;white-space:nowrap">Design ${n}<span class="dsw-n"> / 10 · ${document.body.dataset.name}</span></span><a style="${a}" href="../d${next}/">›</a><a style="${a}" href="../">Semua</a>`;
    document.body.appendChild(el);
  }

  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const end = parseFloat(el.dataset.count), dec = String(end).includes('.') ? 1 : 0, suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1400;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function animate() {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const t = e.target; t.classList.add('in');
      t.querySelectorAll('[data-count]').forEach(countUp);
      if (t.dataset.count) countUp(t);
      t.querySelectorAll('[data-w]').forEach((i) => setTimeout(() => (i.style.width = i.dataset.w + '%'), 200));
      io.unobserve(t);
    }), { threshold: 0.15 });
    document.querySelectorAll('.reveal, .hero-visual, .kpis, .bars, .fill').forEach((el) => io.observe(el));

    if (document.body.dataset.ripple) document.addEventListener('click', (e) => {
      const b = e.target.closest('.btn, .card'); if (!b) return;
      const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height);
      s.className = 'ripple'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s); setTimeout(() => s.remove(), 650);
    });
    document.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

    if (document.body.dataset.tilt && matchMedia('(hover:hover)').matches) document.querySelectorAll('.tilt').forEach((c) => {
      c.addEventListener('mousemove', (e) => { const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`; });
      c.addEventListener('mouseleave', () => (c.style.transform = ''));
    });

    const nav = document.querySelector('.nav');
    if (nav) addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20), { passive: true });
  }

  render();
  animate();
})();
