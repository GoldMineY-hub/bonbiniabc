var btn = document.querySelector('.menu-toggle');
var menu = document.getElementById('menu');
btn.addEventListener('click', function () {
  var open = menu.classList.toggle('open');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
});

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
