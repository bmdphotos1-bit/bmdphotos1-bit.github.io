(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };

  // Header and phone menu
  var top = $('.top'), burger = $('.burger'), menu = $('.menu');
  function onScroll() { top.classList.toggle('solid', scrollY > 40 || !$('.hero')); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setMenu(open) {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('menu-open', open);
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).concat($('.logo')).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width:860px)').addEventListener('change', function () { setMenu(false); });

  // Photo filters: photos that don't match are hidden, not faded
  var LEAD = 8;
  $$('[data-gallery]').forEach(function (box) {
    var tiles = $$('.tile', box), tabs = $$('.tabs button', box), count = $('.count', box), more = $('.more', box);
    var noun = box.dataset.gallery, current = 'all', expanded = !more;
    function draw() {
      var shown = 0;
      tiles.forEach(function (t, i) {
        var on = current === 'all' ? (expanded || i < LEAD) : t.dataset.cat.split(' ').indexOf(current) > -1;
        t.hidden = !on; if (on) shown++;
      });
      tabs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === current); });
      if (more) more.hidden = current !== 'all' || expanded;
      if (count) count.textContent = current === 'all' && !expanded ? 'Showing ' + shown + ' of ' + tiles.length + ' ' + noun + 's' : shown + ' ' + noun + (shown === 1 ? '' : 's');
    }
    tabs.forEach(function (b) { b.addEventListener('click', function () { current = b.dataset.filter; draw(); }); });
    if (more) $('button', more).addEventListener('click', function () { expanded = true; draw(); tiles[LEAD].focus(); });
    draw();
  });

  // Full-size viewer: arrows stay inside whatever is showing
  var dlg = $('dialog'), big = $('img', dlg), cap = $('p', dlg), set = [], at = 0, startX = null;
  function show() {
    var t = set[at], i = $('img', t);
    big.src = t.dataset.full; big.alt = i.alt;
    cap.textContent = t.dataset.caption + '  ·  ' + (at + 1) + ' of ' + set.length;
  }
  function step(n) { at = (at + n + set.length) % set.length; show(); }
  $$('.tile[data-full]').forEach(function (t) {
    t.addEventListener('click', function () {
      set = $$('.tile[data-full]', t.parentNode).filter(function (x) { return !x.hidden; });
      at = set.indexOf(t); show(); dlg.showModal(); document.documentElement.style.overflow = 'hidden';
    });
  });
  dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; if (set[at]) set[at].focus(); });
  $('.x', dlg).addEventListener('click', function () { dlg.close(); });
  $('.prev', dlg).addEventListener('click', function () { step(-1); });
  $('.next', dlg).addEventListener('click', function () { step(1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  dlg.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    var d = e.changedTouches[0].clientX - startX; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1);
  });

  // Links like index.html?service=Graphics pick that service in the quote form
  var wanted = new URLSearchParams(location.search).get('service'), sel = document.getElementById('project');
  if (wanted && sel && Array.from(sel.options).some(function (o) { return o.value === wanted; })) sel.value = wanted;
})();
