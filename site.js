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
})();
