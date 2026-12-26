/* Books / Other apps switch on every page, with live usage for the chosen apps. */
(function () {
  'use strict';
  var BOOKS = ['books', 'crm', 'sell', 'expenses', 'payroll', 'projects'];
  var OTHER = ['rides', 'bet', 'music', 'archstudio', 'sweetflowers', 'acacicanvas', 'accounting'];
  var scope = 'all', app = '';
  var low = function (v) { return String(v == null ? '' : v).toLowerCase(); };
  var isBooks = function (a) { return BOOKS.indexOf(low(a)) > -1; };
  var inScope = function (u) { return scope === 'all' || (isBooks(u.app) === (scope === 'books') && (!app || low(u.app) === app)); };
  function tokens(list) {
    var cos = {}; (window.__acxCos || []).forEach(function (c) { cos[c.company_id] = [c.company_name, c.email]; });
    var out = {};
    list.forEach(function (u) { [u.company_id, u.user_key].concat(cos[u.company_id] || []).forEach(function (t) { if (t && String(t).length > 3) out[low(t)] = 1; }); });
    return Object.keys(out);
  }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function chip(text, on, fn) { var b = el('button', text, 'hs-chip' + (on ? ' on' : '')); b.type = 'button'; b.onclick = fn; return b; }
  function draw() {
    var page = document.querySelector('.page.active'); if (!page || page.id === 'dashboard') return;
    var bar = page.querySelector(':scope > .hs-bar');
    if (!bar) { bar = el('div', null, 'hs-bar'); page.prepend(bar); }
    var all = window.__acxUsage || [], use = all.filter(inScope), now = Date.now();
    var active = function (days) { return new Set(use.filter(function (u) { return now - new Date(u.last_seen) < days * 864e5; }).map(function (u) { return u.app + '|' + u.user_key; })).size; };
    var tabs = el('div'), apps = el('div');
    [['all', 'All'], ['books', 'Books'], ['other', 'Other apps']].forEach(function (s) {
      tabs.appendChild(chip(s[1], scope === s[0], function () { scope = s[0]; app = ''; apply(); }));
    });
    if (scope !== 'all') (scope === 'books' ? BOOKS : OTHER).forEach(function (a) {
      var n = all.filter(function (u) { return low(u.app) === a; }).length;
      apps.appendChild(chip(a + ' (' + n + ')', app === a, function () { app = app === a ? '' : a; apply(); }));
    });
    var stats = el('div', 'Users: ' + new Set(use.map(function (u) { return u.app + '|' + u.user_key; })).size + ' · active 24h: ' + active(1) + ' · active 7 days: ' + active(7), 'hs-stats');
    bar.replaceChildren(tabs, apps, stats);
  }
  function filterRows() {
    var page = document.querySelector('.page.active'); if (!page || page.id === 'dashboard') return;
    var all = window.__acxUsage || [];
    var mine = tokens(all.filter(inScope)), others = tokens(all.filter(function (u) { return !isBooks(u.app); }));
    page.querySelectorAll('tbody tr').forEach(function (tr) {
      var text = low(tr.textContent), has = function (t) { return text.indexOf(t) > -1; };
      /* Books keeps older records that have never reported usage; it hides only other-app-only records */
      var hide = scope === 'books' && !app ? others.some(has) && !mine.some(has) : scope !== 'all' && !mine.some(has);
      tr.classList.toggle('hs-hide', hide);
    });
  }
  function apply() { draw(); filterRows(); }
  var style = el('style', '.hs-bar{margin:0 0 12px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;display:flex;flex-direction:column;gap:6px}.hs-bar>div{display:flex;flex-wrap:wrap;gap:6px}.hs-chip{padding:5px 12px;border-radius:99px;border:1px solid #cbd5e1;background:#f1f5f9;font-size:12px;cursor:pointer}.hs-chip.on{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.hs-stats{font-size:12px;color:#475569}tr.hs-hide{display:none!important}');
  document.head.appendChild(style);
  var open = window.openPage;
  window.openPage = function (id) { var r = open.apply(this, arguments); setTimeout(apply, 0); return r; };
  setInterval(filterRows, 1000);            /* tables re-render on their own */
  window.__acxScopeDraw = apply;
})();
