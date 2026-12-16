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

  /* reveal on scroll */
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  if (reduce || !('IntersectionObserver' in window)) {
    rvs.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var d = getComputedStyle(el).getPropertyValue('--d').trim();
        el.style.transitionDelay = d || '0s';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  }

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
      dWa.setAttribute('href', btn.getAttribute('data-wa') || '#');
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
    WA.setAttribute('href', 'https://wa.me/201020110003?text=' + encodeURIComponent('عايز أعرف أكتر عن: ' + d.t));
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
