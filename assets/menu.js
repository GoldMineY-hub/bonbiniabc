var btn = document.querySelector('.menu-toggle');
var menu = document.getElementById('menu');
btn.addEventListener('click', function () {
  var open = menu.classList.toggle('open');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
});

/* Submenu's in het hoofdmenu */
(function () {
  var items = document.querySelectorAll('.nav .has-sub');
  function closeAll(except) {
    items.forEach(function (li) {
      if (li === except) return;
      li.classList.remove('open');
      var b = li.querySelector('.sub-toggle'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  items.forEach(function (li) {
    var b = li.querySelector('.sub-toggle');
    if (!b) return;
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !li.classList.contains('open');
      closeAll(li);
      li.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) closeAll(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openLi = document.querySelector('.nav .has-sub.open');
    closeAll();
    if (openLi) { var b = openLi.querySelector('.sub-toggle'); if (b) b.focus(); }
  });
  if (window.matchMedia('(max-width: 900px)').matches) {
    var act = document.querySelector('.nav .has-sub.is-active');
    if (act) { act.classList.add('open'); act.querySelector('.sub-toggle').setAttribute('aria-expanded', 'true'); }
  }
})();

(function () {
  var article = document.querySelector('.article');
  if (!article) return;
  var bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  function onScroll() {
    var r = article.getBoundingClientRect();
    var total = article.offsetHeight - window.innerHeight;
    var done = Math.min(Math.max(-r.top, 0), Math.max(total, 1));
    bar.style.width = (done / Math.max(total, 1) * 100) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  var links = document.querySelectorAll('.toc-aside a');
  if (!('IntersectionObserver' in window) || !links.length) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && map[e.target.id]) {
        links.forEach(function (a) { a.classList.remove('active'); });
        map[e.target.id].classList.add('active');
      }
    });
  }, { rootMargin: '-90px 0px -70% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
})();

/* Spiekbrief aanmelden via Brevo */
document.querySelectorAll('.spiek-form').forEach(function (form) {
  var t0 = Date.now();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!window.fetch) return;
    var box = form.parentNode;
    var msg = box.querySelector('.spiek-msg');
    var btn = form.querySelector('button');
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Even geduld...';
    var data = new URLSearchParams(new FormData(form));
    data.set('ts', String(t0)); data.set('js', 'ok-' + (t0 % 9973));
    data.set('page', location.pathname);
    fetch(form.action, { method: 'POST', body: data })
      .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
      .then(function (j) {
        if (j && j.success) { window.location.href = '/spiekbrief/check-je-mail/'; return; }
        var t = 'Er ging iets mis. Probeer het nog eens.';
        if (j && j.errors) { var k = Object.keys(j.errors); if (k.length) t = j.errors[k[0]]; }
        else if (j && j.message && j.message !== 'Invalid token') t = j.message;
        msg.textContent = t; msg.hidden = false;
        btn.disabled = false; btn.textContent = label;
      })
      .catch(function () {
        msg.textContent = 'Er ging iets mis. Probeer het nog eens.'; msg.hidden = false;
        btn.disabled = false; btn.textContent = label;
      });
  });
});

/* Spiekbrief-knop: op een pagina met aanmeldbox scroll je ernaartoe */
document.querySelectorAll('.nav-cta, .js-spiek').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var box = document.querySelector('.spiek-box');
    if (!box) return;
    e.preventDefault();
    if (menu) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    box.classList.add('flash');
    setTimeout(function () { box.classList.remove('flash'); }, 1800);
    var first = box.querySelector('.spiek-when input') || box.querySelector('input[type=email]');
    setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 700);
  });
});

/* Knop: terug naar boven */
(function () {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'to-top';
  b.setAttribute('aria-label', 'Terug naar boven');
  b.title = 'Terug naar boven';
  b.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onScroll() { b.classList.toggle('show', window.scrollY > 600); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  b.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var logo = document.querySelector('.logo');
    if (logo) logo.focus({ preventScroll: true });
  });
})();
