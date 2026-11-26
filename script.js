(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ano no rodapé
  document.getElementById('year').textContent = new Date().getFullYear();

  // Menu mobile
  var btn = document.getElementById('menuBtn');
  var menu = document.getElementById('menu');
  btn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  // Barra de progresso + nav
  var progress = document.getElementById('progress');
  var nav = document.getElementById('nav');
  function onScroll() {
    var h = document.documentElement;
    var pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    progress.style.width = pct + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Revelar ao rolar (com atraso escalonado)
  var items = document.querySelectorAll('.reveal');
  items.forEach(function (el, i) {
    el.style.setProperty('--d', (i % 4) * 0.08 + 's');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Link ativo no menu
  var links = document.querySelectorAll('#menu a[href^="#"]:not(.btn-sm)');
  var sections = Array.prototype.map.call(links, function (a) {
    return document.querySelector(a.getAttribute('href'));
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(function (s) { if (s) spy.observe(s); });

  // Contadores
  function count(el) {
    var target = +el.dataset.count;
    if (reduce) { el.textContent = target + '+'; return; }
    var start = null;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / 1200, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? '+' : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  var co = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { count(en.target); co.unobserve(en.target); }
    });
  }, { threshold: 0.6 });
  counters.forEach(function (c) { co.observe(c); });

  // Texto digitado
  var phrases = [
    'php artisan make:sistema --full-stack',
    'npm run build && deploy',
    'chat.ask("como criar um orçamento?")',
    'git push origin main'
  ];
  var out = document.getElementById('typed');
  if (reduce) { out.textContent = phrases[0]; return; }
  var pi = 0, ci = 0, del = false;
  function tick() {
    var word = phrases[pi];
    out.textContent = word.slice(0, ci);
    if (!del && ci < word.length) { ci++; setTimeout(tick, 55); }
    else if (!del) { del = true; setTimeout(tick, 1600); }
    else if (ci > 0) { ci--; setTimeout(tick, 25); }
    else { del = false; pi = (pi + 1) % phrases.length; setTimeout(tick, 350); }
  }
  tick();
})();
