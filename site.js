/* مركز تسنيم الطبي — interactions */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header border on scroll */
  var hdr = document.getElementById('hdr');
  function onScroll() {
    if (!hdr) return;
    hdr.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile drawer */
  var burger = document.getElementById('burger');
  var drawer = document.getElementById('drawer');
  var close = document.getElementById('close');
  if (burger && drawer) {
    burger.addEventListener('click', function () {
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';
      burger.setAttribute('aria-expanded', 'true');
    });
  }
  function shut() {
    if (!drawer) return;
    drawer.classList.remove('open');
    document.body.style.overflow = '';
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }
  if (close) close.addEventListener('click', shut);
  if (drawer) drawer.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') shut();
  });


  /* counters */
  var nf = new Intl.NumberFormat('ar-EG');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = nf.format(target); return; }
    var dur = 1400, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = nf.format(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  if (!('IntersectionObserver' in window)) {
    nums.forEach(runCounter);
  } else {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); io2.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io2.observe(el); });
  }

  /* waffle */
  var wf = document.getElementById('waffle');
  if (wf) {
    var filled = 68;
    for (var i = 0; i < 100; i++) {
      var cell = document.createElement('i');
      if (i < filled) cell.className = 'f';
      wf.appendChild(cell);
    }
    if (!reduce && 'IntersectionObserver' in window) {
      wf.querySelectorAll('i').forEach(function (c) { c.style.background = 'var(--line-2)'; });
      var io3 = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) return;
          wf.querySelectorAll('i.f').forEach(function (c, k) {
            setTimeout(function () { c.style.background = ''; }, k * 9);
          });
          io3.disconnect();
        });
      }, { threshold: 0.4 });
      io3.observe(wf);
    }
  }

  /* rating → WhatsApp */
  var stars = document.getElementById('stars');
  var hint = document.getElementById('rateHint');
  var send = document.getElementById('rateSend');
  if (stars && send) {
    var labels = { 1: 'مش كويس', 2: 'مقبول', 3: 'كويس', 4: 'ممتاز', 5: 'ممتاز جدًا' };
    var AR = '٠١٢٣٤٥٦٧٨٩';
    function ar(n) { return String(n).split('').map(function (d) { return AR[+d]; }).join(''); }
    var value = 0;
    var btns = [].slice.call(stars.querySelectorAll('button'));

    function paint() {
      btns.forEach(function (b, i) {
        b.classList.toggle('on', i < value);
        b.setAttribute('aria-checked', i < value ? 'true' : 'false');
      });
    }
    function link() {
      var n = document.getElementById('rn');
      var c = document.getElementById('rc');
      var lines = ['تقييم لمركز تسنيم الطبي'];
      lines.push('النجوم: ' + (value ? ar(value) : '—') + ' من ٥' + (labels[value] ? ' (' + labels[value] + ')' : ''));
      if (n && n.value.trim()) lines.push('الاسم: ' + n.value.trim());
      if (c && c.value.trim()) lines.push('التعليق: ' + c.value.trim());
      send.href = 'https://wa.me/201020110003?text=' + encodeURIComponent(lines.join('\n'));
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        value = parseInt(b.getAttribute('data-v'), 10);
        paint();
        if (hint) { hint.textContent = ar(value) + ' من ٥ — ' + labels[value]; hint.classList.add('set'); }
        link();
      });
      b.addEventListener('mouseenter', function () {
        var v = parseInt(b.getAttribute('data-v'), 10);
        btns.forEach(function (x, i) { x.classList.toggle('on', i < v); });
      });
    });
    stars.addEventListener('mouseleave', paint);
    ['rn', 'rc'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', link);
    });
    link();
  }


  /* ---------- specialty detail panel ---------- */
  var dlg = document.getElementById('specDlg');
  if (dlg) {
    var dT = document.getElementById('dlgT'),
        dLead = document.getElementById('dlgLead'),
        dWa = document.getElementById('dlgWa'),
        dKick = document.getElementById('dlgKicker'),
        opener = null;

    function openSpec(btn) {
      var name = btn.getAttribute('data-spec') || '';
      var lab = btn.getAttribute('data-lab') === '1';
      opener = btn;
      dT.textContent = name;
      dKick.textContent = lab ? 'المعمل' : 'التخصص';
      /* العيادة: عنوان التخصص + الأطباء والمواعيد + الحجز. مفيش وصف ولا خدمات.
         المعمل هو الوحيد اللي بيفضل فيه سطر تعريف، لأنه مفيش له جدول عيادات. */
      if (lab) {
        dLead.textContent = 'معمل تحاليل داخل المركز، عشان تعمل التحليل وتاخد رأي التخصص في نفس المكان.';
        dLead.style.display = '';
      } else {
        dLead.textContent = '';
        dLead.style.display = 'none';
      }
      dWa.setAttribute('href', (window.TSN_BOOK || function(){ return btn.getAttribute('data-wa') || '#'; })('201020110003', name, ''));
      document.body.classList.add('dlg-open');
      document.documentElement.classList.add('dlg-open');
      if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
      var pn = dlg.querySelector('.dlg-in');
      if (pn) pn.focus();
    }
    document.querySelectorAll('.spec[data-spec]').forEach(function (b) {
      b.addEventListener('click', function () { openSpec(b); });
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll('[data-close]').forEach(function (x) { x.addEventListener('click', function () { dlg.close(); }); });
    dlg.addEventListener('close', function () {
      document.body.classList.remove('dlg-open');
      document.documentElement.classList.remove('dlg-open');
      if (opener) opener.focus();
    });
  }

  /* ---------- hero video slot: shows only when the file is really there ---------- */
  var stage = document.getElementById('stage'),
      vid = document.getElementById('heroVideo');
  if (stage && vid) {
    var picked = false;
    var useVideo = function () {
      if (picked) return;
      picked = true;
      stage.classList.add('has-video');
      if (reduce) { try { vid.pause(); vid.currentTime = 0; } catch (e) {} }
      else { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); }
    };
    var dropVideo = function () { picked = false; stage.classList.remove('has-video'); };
    vid.addEventListener('loadedmetadata', useVideo);
    vid.addEventListener('canplay', useVideo);
    vid.addEventListener('error', dropVideo);
    var src = vid.querySelector('source');
    if (src) { src.addEventListener('error', dropVideo); }
    setTimeout(function () { if (!picked) stage.classList.remove('has-video'); }, 4000);
  }

})();

/* ---------- جدول العيادات: أيام + مواعيد التخصص في البانل ---------- */
(function () {
  var sched = document.querySelector('.sched');
  if (sched) {
    var tabs = [].slice.call(sched.querySelectorAll('.day-tab'));
    var panels = [].slice.call(sched.querySelectorAll('.day-panel'));
    var KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    function show(key, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-day') === key;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.classList.toggle('is-on', p.id === 'p-' + key); });
      if (focus) {
        var t = sched.querySelector('.day-tab[data-day="' + key + '"]');
        if (t) t.focus();
      }
    }
    sched.classList.add('js');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { show(t.getAttribute('data-day'), false); });
      t.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(t), n = null;
        if (e.key === 'ArrowLeft') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowRight') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); show(n.getAttribute('data-day'), true); }
      });
    });
    var today = KEYS[new Date().getDay()];
    var pick = sched.querySelector('.day-tab[data-day="' + today + '"]') ? today : tabs[0].getAttribute('data-day');
    show(pick, false);
  }

  var list = document.getElementById('dlgSched');
  var wrap = document.getElementById('dlgSchedWrap');
  if (list && wrap) {
    var SCH = window.TSN_SCHED || {};
    document.querySelectorAll('.spec[data-spec]').forEach(function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-spec') || '';
        var lab = b.getAttribute('data-lab') === '1';
        var rows = lab ? [] : (SCH[name] || []);
        list.innerHTML = '';
        rows.forEach(function (r) {
          var li = document.createElement('li');
          var d = document.createElement('span'); d.className = 'd'; d.textContent = r[0];
          var n = document.createElement('span'); n.className = 'n'; n.textContent = r[1];
          var t = document.createElement('span'); t.className = 't';
          if (r[2]) { t.textContent = r[2]; } else { t.textContent = 'الوقت تحت التأكيد'; t.className = 't ph'; }
          li.appendChild(d); li.appendChild(n); li.appendChild(t);
          list.appendChild(li);
        });
        wrap.style.display = rows.length ? '' : 'none';
      });
    });
  }
})();

/* ---------- نافذة تفاصيل الخدمة ---------- */
(function () {
  var dlg = document.getElementById('svcDlg');
  if (!dlg) return;
  var T = document.getElementById('svcT'),
      K = document.getElementById('svcKicker'),
      I = document.getElementById('svcItems'),
      B = document.getElementById('svcBook'),
      WA = document.getElementById('svcWa'),
      opener = null;

  function open(btn) {
    var key = btn.getAttribute('data-svc');
    var d = (window.TSN_SVC || {})[key];
    if (!d) return;
    opener = btn;
    K.textContent = 'الخدمة';
    T.textContent = d.t;
    I.innerHTML = '';
    d.items.forEach(function (it) {
      var w = document.createElement('div'); w.className = 'it';
      var b = document.createElement('b'); b.textContent = it.n;
      var p1 = document.createElement('p'); p1.textContent = it.what;
      var p2 = document.createElement('p'); p2.className = 'why'; p2.textContent = it.why;
      w.appendChild(b); w.appendChild(p1); w.appendChild(p2); I.appendChild(w);
    });
    B.textContent = d.book;
    WA.setAttribute('href', (window.TSN_BOOK || function(){ return '#'; })('201020110003', d.t, ''));
    document.body.classList.add('dlg-open');
    document.documentElement.classList.add('dlg-open');
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    var pn = dlg.querySelector('.dlg-in');
    if (pn) pn.focus();
  }

  document.querySelectorAll('[data-svc]').forEach(function (b) {
    b.addEventListener('click', function () { open(b); });
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.querySelectorAll('[data-close]').forEach(function (x) { x.addEventListener('click', function () { dlg.close(); }); });
  dlg.addEventListener('close', function () {
    document.body.classList.remove('dlg-open');
    document.documentElement.classList.remove('dlg-open');
    if (opener) opener.focus();
  });
})();

/* ---------- كارت الطبيب: يتكبّر لما تدوس عليه ---------- */
(function () {
  var grid = document.querySelector('.team-grid');
  var dlg = document.getElementById('docDlg');
  if (!grid || !dlg) return;
  var T = document.getElementById('docT'),
      SP = document.getElementById('docSp'),
      AV = document.getElementById('docAv'),
      LIST = document.getElementById('docSched'),
      WRAP = document.getElementById('docSchedWrap'),
      WA = document.getElementById('docWa'),
      pn = dlg.querySelector('.dlg-in'),
      opener = null,
      closing = false;
  var DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rowsFor(name) {
    var all = window.TSN_SCHED || {}, out = [];
    Object.keys(all).forEach(function (sp) {
      (all[sp] || []).forEach(function (r) {
        if (r[1] === name) out.push(r);
      });
    });
    out.sort(function (a, b) { return DAYS.indexOf(a[0]) - DAYS.indexOf(b[0]); });
    return out;
  }

  function fill(card) {
    var b = card.querySelector('b');
    var name = b ? b.textContent.trim() : '';
    T.textContent = name;
    SP.textContent = card.querySelector('.sp') ? card.querySelector('.sp').textContent : '';

    AV.innerHTML = '';
    var photo = card.querySelector('.av--photo .av-disc img');
    var icon = card.querySelector('.av svg');
    if (photo) {
      var disc = document.createElement('span');
      disc.className = 'av-disc';
      var im = document.createElement('img');
      im.src = photo.getAttribute('src');
      im.alt = '';
      disc.appendChild(im);
      var cut = document.createElement('img');
      cut.className = 'av-cut';
      cut.src = photo.getAttribute('data-cut') || im.src;
      cut.alt = '';
      AV.appendChild(disc);
      AV.appendChild(cut);
    } else if (icon) {
      AV.appendChild(icon.cloneNode(true));
    }

    var rows = rowsFor(name);
    LIST.innerHTML = '';
    rows.forEach(function (r) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = r[0];
      var t = document.createElement('span'); t.className = 't'; t.textContent = r[2];
      li.appendChild(d); li.appendChild(t);
      LIST.appendChild(li);
    });
    WRAP.style.display = rows.length ? '' : 'none';
    WA.href = (window.TSN_BOOK || function(){ return '#'; })('201020110003', SP.textContent.trim(), name);
  }

  function open(card) {
    opener = card;
    closing = false;
    fill(card);
    document.body.classList.add('dlg-open');
    document.documentElement.classList.add('dlg-open');
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    if (pn) pn.focus();
    if (reduce || !pn || !pn.animate) return;
    var r = card.getBoundingClientRect(), r2 = pn.getBoundingClientRect();
    if (!r2.width || !r2.height) return;
    var sx = Math.max(.25, r.width / r2.width),
        sy = Math.max(.25, r.height / r2.height),
        dx = (r.left + r.width / 2) - (r2.left + r2.width / 2),
        dy = (r.top + r.height / 2) - (r2.top + r2.height / 2);
    pn.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: .5 },
      { transform: 'none', opacity: 1 }
    ], { duration: 360, easing: 'cubic-bezier(.22,.7,.28,1)' });
  }

  function shut() {
    if (closing) return;
    closing = true;
    if (reduce || !pn || !pn.animate) { dlg.close(); return; }
    var a = pn.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.95)', opacity: 0 }],
      { duration: 160, easing: 'ease-in' });
    a.onfinish = function () { dlg.close(); };
    a.oncancel = function () { dlg.close(); };
  }

  [].slice.call(grid.querySelectorAll('.doc')).forEach(function (card) {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', function () { open(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        open(card);
      }
    });
  });

  dlg.addEventListener('click', function (e) { if (e.target === dlg) shut(); });
  dlg.querySelectorAll('[data-close]').forEach(function (x) { x.addEventListener('click', shut); });
  dlg.addEventListener('close', function () {
    document.body.classList.remove('dlg-open');
    document.documentElement.classList.remove('dlg-open');
    if (opener) opener.focus();
  });
})();

/* ---------- رسالة واتساب جاهزة للحجز (الاسم/التخصص/الطبيب/اليوم/الفترة) ---------- */
(function () {
  function build(spec, doc) {
    var L = ['مرحبًا، أرغب في طلب حجز موعد في مركز تسنيم الطبي.'];
    L.push('الاسم:');
    L.push('التخصص المطلوب:' + (spec ? ' ' + spec : ''));
    L.push('اسم الطبيب (إن وجد):' + (doc ? ' ' + doc : ''));
    L.push('اليوم المناسب:');
    L.push('الفترة المناسبة:');
    L.push('برجاء إفادتي بالمواعيد المتاحة وتأكيد الحجز. شكرًا لكم.');
    return L.join('\n');
  }
  window.TSN_BOOK = function (phone, spec, doc) {
    return 'https://wa.me/' + (phone || '201020110003') + '?text=' + encodeURIComponent(build(spec, doc));
  };

  function context(el) {
    var spec = '', doc = '';
    var card = el.closest('.doc');
    if (card) {
      var b = card.querySelector('b');
      doc = b ? b.textContent.trim() : '';
      var sp = card.querySelector('.sp');
      spec = sp ? sp.textContent.trim() : '';
    }
    var svc = el.closest('.svc');
    if (svc) {
      var h = svc.querySelector('h3');
      if (h) spec = h.textContent.trim();
    }
    var spc = el.closest('.spec');
    if (spc) spec = spc.getAttribute('data-spec') || spec;
    return { spec: spec, doc: doc };
  }

  function relink() {
    [].slice.call(document.querySelectorAll('a[href*="wa.me/"]')).forEach(function (a) {
      if (a.id === 'rateSend' || a.hasAttribute('data-keep')) return;
      var m = (a.getAttribute('href') || '').match(/wa\.me\/(\d+)/);
      if (!m) return;
      var c = context(a);
      a.setAttribute('href', window.TSN_BOOK(m[1], c.spec, c.doc));
    });
  }
  relink();

  /* تنبيه داخل نوافذ التفاصيل: فتح واتساب مش تأكيد */
  [].slice.call(document.querySelectorAll('dialog .dlg-in')).forEach(function (box) {
    if (box.querySelector('.wa-note')) return;
    var p = document.createElement('p');
    p.className = 'wa-note';
    p.textContent = 'فتح واتساب مش تأكيد حجز — فريق المركز هو اللي بيأكد الموعد.';
    box.appendChild(p);
  });
})();


/* ---------- بحث وفلترة في التخصصات والخدمات ---------- */
(function () {
  var DAYS = [['sat','السبت'],['sun','الأحد'],['mon','الاثنين'],['tue','الثلاثاء'],['wed','الأربعاء'],['thu','الخميس'],['fri','الجمعة']];
  var KEY = {'السبت':'sat','الأحد':'sun','الاثنين':'mon','الثلاثاء':'tue','الأربعاء':'wed','الخميس':'thu','الجمعة':'fri'};
  function norm(s) {
    return (s || '').replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ').toLowerCase().trim();
  }
  function mount(grid, opts) {
    if (!grid || grid.getAttribute('data-filt')) return;
    grid.setAttribute('data-filt', '1');
    var cards = [].slice.call(grid.children);
    var bar = document.createElement('div'); bar.className = 'filt';
    var lab = document.createElement('label'); lab.className = 'filt-q';
    lab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M16.2 16.2 20 20"/></svg>';
    var inp = document.createElement('input');
    inp.type = 'search'; inp.placeholder = opts.placeholder;
    inp.setAttribute('aria-label', opts.placeholder);
    lab.appendChild(inp); bar.appendChild(lab);

    var active = '', dayWrap = null;
    if (opts.days) {
      dayWrap = document.createElement('div'); dayWrap.className = 'filt-days';
      dayWrap.setAttribute('role', 'group'); dayWrap.setAttribute('aria-label', 'فلترة حسب اليوم');
      [['', 'كل الأيام']].concat(DAYS).forEach(function (d) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip' + (d[0] === '' ? ' on' : '');
        b.textContent = d[1];
        b.addEventListener('click', function () {
          active = d[0];
          [].slice.call(dayWrap.children).forEach(function (x) { x.classList.toggle('on', x === b); });
          apply();
        });
        dayWrap.appendChild(b);
      });
      bar.appendChild(dayWrap);
    }
    var empty = document.createElement('p');
    empty.className = 'filt-empty';
    empty.textContent = 'مفيش نتائج — جرّب كلمة تانية أو يوم تاني.';
    empty.hidden = true;
    grid.parentNode.insertBefore(bar, grid);
    grid.parentNode.insertBefore(empty, grid.nextSibling);

    function doctorsOf(spec) {
      var out = [];
      ((window.TSN_SCHED || {})[spec] || []).forEach(function (r) { if (r[1]) out.push(r[1]); });
      return out;
    }
    function daysOf(card) {
      if (!opts.days) return null;
      var out = {};
      if (opts.kind === 'doc') {
        var b = card.querySelector('b');
        var nm = b ? b.textContent.trim() : '';
        Object.keys(window.TSN_SCHED || {}).forEach(function (sp) {
          ((window.TSN_SCHED || {})[sp] || []).forEach(function (r) {
            if (r[1] === nm) { var k2 = KEY[r[0]]; if (k2) out[k2] = 1; }
          });
        });
        return out;
      }
      var spec = card.getAttribute('data-spec') || '';
      ((window.TSN_SCHED || {})[spec] || []).forEach(function (r) { var k = KEY[r[0]]; if (k) out[k] = 1; });
      return out;
    }
    function searchText(card) {
      var t = card.textContent;
      if (opts.kind === 'spec') {
        var spec = card.getAttribute('data-spec') || '';
        doctorsOf(spec).forEach(function (n) { t += ' ' + n; });
      }
      return t;
    }
    function apply() {
      var q = norm(inp.value), shown = 0;
      cards.forEach(function (c) {
        var ok = !q || norm(searchText(c)).indexOf(q) > -1;
        if (ok && active) { var d = daysOf(c); ok = !!(d && d[active]); }
        c.hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown > 0;
    }
    inp.addEventListener('input', apply);
    apply();
  }
  mount(document.querySelector('.spec-grid'), { placeholder: 'ابحث باسم التخصص أو الطبيب', days: true, kind: 'spec' });
  mount(document.querySelector('.team-grid'), { placeholder: 'ابحث باسم الطبيب أو التخصص', days: true, kind: 'doc' });
  mount(document.querySelector('.svc-grid'), { placeholder: 'ابحث في الخدمات', days: false, kind: 'svc' });

/* ===== عيادات النهاردة ===== */
(function () {
  var box = document.getElementById('todayBox');
  if (!box) return;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ad(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function toEn(str) { return String(str).replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }); }
  function fmt(mins) {
    mins = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(mins / 60), m = mins % 60, ap = h >= 12 ? 'م' : 'ص', h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return ad(h12) + ':' + (m < 10 ? '٠' : '') + ad(m) + ' ' + ap;
  }
  function parseRange(str) {
    var parts = String(str).split('–');
    var ap = /ص\s*$/.test(str) ? 'ص' : 'م';
    function one(t) {
      var m = toEn(t).match(/(\d{1,2})\s*:\s*(\d{2})/);
      return m ? { h: +m[1], m: +m[2] } : null;
    }
    function abs(o, isEnd) {
      if (!o) return null;
      var h = o.h;
      if (ap === 'م') return (h < 12 ? h + 12 : h) * 60 + o.m;
      if (h === 12) return (isEnd ? 24 * 60 : 0) + o.m;
      return h * 60 + o.m;
    }
    var a = one(parts[0]);
    if (parts.length < 2) { var st = abs(a); return { start: st, end: st + 60, single: true }; }
    var b = one(parts[1]);
    var start = abs(a), end = abs(b, true);
    if (end <= start) end += 1440;
    return { start: start, end: end, single: false };
  }
  var DAYS = { Sat: 'السبت', Sun: 'الأحد', Mon: 'الاثنين', Tue: 'الثلاثاء', Wed: 'الأربعاء', Thu: 'الخميس', Fri: 'الجمعة' };
  function cairoNow() {
    var p = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { day: DAYS[o.weekday] || '', mins: (+o.hour % 24) * 60 + (+o.minute) };
  }
  var listEl = document.getElementById('todayList');
  var dayEl = document.getElementById('todayDay');
  var liveEl = document.getElementById('todayLive');
  function render() {
    var now = cairoNow(), today = now.day, mins = now.mins, items = [];
    Object.keys(window.TSN_SCHED).forEach(function (spec) {
      (window.TSN_SCHED[spec] || []).forEach(function (row) {
        if (row[0] !== today) return;
        var r = parseRange(row[2]);
        if (!r) return;
        items.push({ spec: spec, doc: row[1], time: row[2], start: r.start, end: r.end });
      });
    });
    items.sort(function (a, b) { return a.start - b.start; });
    if (dayEl) dayEl.textContent = today ? ('— ' + today) : '';
    var running = items.filter(function (it) { return it.start <= mins && mins < it.end; });
    var next = items.filter(function (it) { return it.start > mins; })[0];
    var html = '';
    if (running.length) {
      if (liveEl) liveEl.hidden = false;
      running.forEach(function (it) {
        html += '<div class="today-row"><b>' + it.doc + '</b><span class="sp">' + it.spec + '</span><span class="tm">لحد ' + fmt(it.end) + '</span></div>';
      });
    } else {
      if (liveEl) liveEl.hidden = true;
      if (next) {
        html += '<div class="today-next">مفيش عيادة شغالة دلوقتي — أقرب عيادة النهاردة الساعة ' + fmt(next.start) + '.</div>';
        html += '<div class="today-row"><b>' + next.doc + '</b><span class="sp">' + next.spec + '</span><span class="tm">' + fmt(next.start) + ' – ' + fmt(next.end) + '</span></div>';
      } else {
        html += '<div class="today-empty">مفيش عيادات تانية النهاردة. شوف جدول الأسبوع كامل من صفحة التواصل.</div>';
      }
    }
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var fromCache = !!(nav && nav.transferSize === 0 && nav.duration > 0);
    if (!navigator.onLine || fromCache) {
      html = '<div class="symp-alert" style="margin:0 0 12px"><b>إنت بتشوف نسخة محفوظة من الصفحة</b>'
        + '<p>المواعيد اللي تحت دي من آخر تحديث، ومش تأكيد إن العيادة شغالة دلوقتي. لو محتاج تتأكد، افتح الصفحة والنت شغال أو كلّم المركز على واتساب.</p></div>' + html;
    }
    if (listEl) listEl.innerHTML = html;
  }
  function start() {
    if (!window.TSN_SCHED) { setTimeout(start, 120); return; }
    render();
    setInterval(render, 60000);
  }
  start();
  window.addEventListener('load', function () { if (window.TSN_SCHED) render(); });
})();

/* ===== شارك الموقع ===== */
(function () {
  var siteUrl = location.origin + '/';
  var pageUrl = location.origin + location.pathname;
  function urlFor(el) {
    var box = el.closest ? el.closest('.share') : null;
    return (box && box.getAttribute('data-share') === 'page') ? pageUrl : siteUrl;
  }
  var links = document.querySelectorAll('.share-wa');
  for (var i = 0; i < links.length; i++) {
    var u = urlFor(links[i]);
    links[i].href = 'https://wa.me/?text=' + encodeURIComponent('مركز تسنيم الطبي: ' + u);
  }
  var btns = document.querySelectorAll('.share-copy');
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener('click', function () {
      var label = b.getAttribute('data-label') || b.textContent;
      var url = urlFor(b);
      b.setAttribute('data-label', label);
      function done() {
        b.textContent = 'اتنسخ ✓'; b.classList.add('ok');
        setTimeout(function () { b.textContent = label; b.classList.remove('ok'); }, 1900);
      }
      function fallback() {
        var t = document.createElement('textarea');
        t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(t);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback);
      else fallback();
    });
  });
})();

/* ===== PWA ===== */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}

})();
