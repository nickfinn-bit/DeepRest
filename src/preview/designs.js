// Design switcher for the DeepRest preview: sets data-design on <html> before the page is drawn,
// then adds a bar to click through the designs. The choice is kept across pages.
(function () {
  var DESIGNS = [
    { id: 'perel', name: 'Esther Perel style (live since 13 Dec)' },
    { id: 'guralnik', name: 'Orna Guralnik style' },
    { id: 'winch', name: 'Guy Winch style' },
    { id: 'epstein', name: 'Mark Epstein style' },
    { id: 'current', name: 'New York design (before Perel)' },
  ];
  var KEY = 'deeprest-design';
  var ids = DESIGNS.map(function (d) { return d.id; });
  var fromUrl = new URLSearchParams(location.search).get('design');
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var current = ids.indexOf(fromUrl) >= 0 ? fromUrl : (ids.indexOf(stored) >= 0 ? stored : 'perel');

  function apply(id) {
    current = id;
    if (id === 'current') document.documentElement.removeAttribute('data-design');
    else document.documentElement.setAttribute('data-design', id);
    try { localStorage.setItem(KEY, id); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.set('design', id);
    history.replaceState(null, '', u);
    render();
  }

  var bar;
  function render() {
    if (!bar) return;
    var i = ids.indexOf(current);
    bar.querySelector('.dn-label').innerHTML = '<b>Design ' + (i + 1) + ' of ' + DESIGNS.length + '</b> · ' + DESIGNS[i].name;
    bar.querySelectorAll('.dn-dot').forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
  }

  // Each link keeps the design in its address, so a copied link shows the same design.
  function carry(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.origin !== location.origin) return;
    var u = new URL(a.href);
    if (u.pathname === location.pathname && u.hash) return;
    u.searchParams.set('design', current);
    a.href = u.toString();
  }

  apply(current);

  document.addEventListener('DOMContentLoaded', function () {
    // The name split into words, so a design can set each its own way.
    document.querySelectorAll('.portrait-band h1').forEach(function (h) {
      var words = h.textContent.trim().split(/\s+/);
      h.innerHTML = words.map(function (w) { return '<span class="dn-w">' + w + '</span>'; }).join(' ');
    });

    bar = document.createElement('div');
    bar.className = 'dn-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Design preview');
    bar.innerHTML = '<span class="dn-label"></span><span class="dn-dots">' +
      DESIGNS.map(function (d, j) { return '<button type="button" class="dn-dot" title="' + d.name + '">' + (j + 1) + '</button>'; }).join('') +
      '</span><button type="button" class="dn-next">Next<span class="dn-next-more"> design</span> →</button>';
    document.body.appendChild(bar);
    bar.querySelectorAll('.dn-dot').forEach(function (b, j) { b.addEventListener('click', function () { apply(ids[j]); }); });
    bar.querySelector('.dn-next').addEventListener('click', function () { apply(ids[(ids.indexOf(current) + 1) % ids.length]); });
    document.addEventListener('click', carry, true);
    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight' && e.altKey) apply(ids[(ids.indexOf(current) + 1) % ids.length]);
    });
    render();
  });
})();
