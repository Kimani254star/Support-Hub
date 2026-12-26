/* Apps & licences: per app, its companies, users, plan and payments, with Approve / Extend / Revoke. */
(function () {
  'use strict';
  var sb, box, btn, app = '', q = '', data = { co: [], use: [], pay: [] };
  function el(tag, text, css) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (css) e.style.cssText = css; return e; }
  function day(v) { return v ? String(v).slice(0, 10) : '-'; }
  function state(c) { return c.status === 'active' && c.paid_until && new Date(c.paid_until) < new Date() ? 'expired' : (c.status || '-'); }

  async function load() {
    var r = await Promise.all([
      sb.from('acacia_company_status').select('*'),
      sb.from('acacia_app_usage').select('company_id,app,user_key,role,last_seen'),
      sb.from('acacia_payments').select('*').order('created_at', { ascending: false })]);
    var bad = r.find(function (x) { return x.error; });
    if (bad) alert('Could not load: ' + bad.error.message);
    var av = await sb.from('acacia_app_activity').select('company_id,app,user_key,role,last_seen');
    data = { co: r[0].data || [], use: (r[1].data || []).concat(av.data || []), pay: r[2].data || [] };
    draw();
  }
  async function act(fn, id, days) {
    if (!window[fn]) return alert('This action is not available yet. Wait for the hub to finish loading.');
    await window[fn](id, days); await load();
  }
  function button(text, fn, color) { var b = el('button', text, 'margin:2px;padding:5px 10px;border:0;border-radius:6px;cursor:pointer;color:#fff;background:' + color); b.onclick = fn; return b; }
  function table(title, head, rows) {
    var w = el('div', null, 'overflow-x:auto;margin-top:18px'), t = el('table', null, 'width:100%;border-collapse:collapse;font-size:13px');
    w.appendChild(el('h3', title + ' (' + rows.length + ')', 'font-weight:700;margin:0 0 6px'));
    [head].concat(rows).forEach(function (row, i) {
      var tr = el('tr');
      row.forEach(function (v) { var td = el(i ? 'td' : 'th', null, 'border:1px solid #cbd5e1;padding:6px;text-align:left'); if (v && v.nodeType) td.appendChild(v); else td.textContent = v == null || v === '' ? '-' : v; tr.appendChild(td); });
      t.appendChild(tr);
    });
    w.appendChild(t); return w;
  }
  function draw() {
    var body = box.querySelector('[data-body]'); body.textContent = '';
    var names = {}; data.co.forEach(function (c) { names[c.company_id] = c.company_name || c.company_id; });
    var apps = Array.from(new Set(data.use.map(function (u) { return u.app; }))).sort();
    var bar = el('div'); [''].concat(apps).forEach(function (a) {
      var n = new Set(data.use.filter(function (u) { return !a || u.app === a; }).map(function (u) { return u.company_id + '|' + u.user_key; })).size;
      bar.appendChild(button((a || 'All apps') + ' (' + n + ')', function () { app = a; draw(); }, a === app ? '#1d4ed8' : '#64748b'));
    }); body.appendChild(bar);
    var use = data.use.filter(function (u) { return !app || u.app === app; });
    var has = {}; use.forEach(function (u) { has[u.company_id] = 1; });
    var match = function (id) { return !q || (String(names[id] || id) + ' ' + id).toLowerCase().indexOf(q) > -1; };
    var cos = data.co.filter(function (c) { return (!app || has[c.company_id]) && match(c.company_id); });
    var ids = {}; cos.forEach(function (c) { ids[c.company_id] = c; });

    body.appendChild(table('Companies and plans', ['Company', 'Owner / email', 'Plan', 'Apps in plan', 'Users', 'Status', 'Paid until', 'Actions'], cos.map(function (c) {
      var id = c.company_id, s = state(c), a = el('div');
      if (s === 'pending') a.appendChild(button('Approve', function () { act('hubApprove', id); }, '#16a34a'));
      else {
        a.appendChild(button('+30 days', function () { act('hubExtend', id, 30); }, '#1d4ed8'));
        a.appendChild(button('+1 year', function () { act('hubExtend', id, 365); }, '#1d4ed8'));
        if (s === 'active' || s === 'expired') a.appendChild(button('Revoke', function () { act('hubSuspend', id); }, '#dc2626'));
        else a.appendChild(button('Reactivate', function () { act('hubReactivate', id); }, '#16a34a'));
      }
      var users = new Set(use.filter(function (u) { return u.company_id === id; }).map(function (u) { return u.user_key; })).size;
      return [names[id], [c.owner_name, c.email].filter(Boolean).join(' · '), c.plan, c.all_apps === true ? 'All apps' : c.apps, users, s, day(c.paid_until), a];
    })));
    body.appendChild(table('Users per app', ['App', 'User', 'Company', 'Role', 'Plan', 'Last seen'], use.filter(function (u) { return match(u.company_id); }).map(function (u) {
      return [u.app, u.user_key, names[u.company_id] || u.company_id, u.role, (ids[u.company_id] || {}).plan, day(u.last_seen)];
    })));
    body.appendChild(table('Payments', ['Date', 'Company', 'Plan', 'Billing', 'Amount (KES)', 'Method', 'Reference', 'Status'], data.pay.filter(function (p) {
      var id = p.company_id || p.company; return (!app || has[id]) && match(id);
    }).map(function (p) {
      var id = p.company_id || p.company;
      return [day(p.created_at), names[id] || p.customer || id, p.plan, p.billing, Number(p.amount || 0).toLocaleString(), p.method, p.reference, p.status];
    })));
  }
  function open() {
    if (!box) {
      box = el('div', null, 'position:fixed;inset:0;z-index:9000;background:#fff;color:#0f172a;overflow:auto;padding:16px');
      var top = el('div', null, 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px');
      var find = el('input', null, 'border:1px solid #cbd5e1;border-radius:6px;padding:6px;flex:1;min-width:160px'); find.placeholder = 'Search company';
      find.oninput = function () { q = find.value.trim().toLowerCase(); draw(); };
      top.append(el('h2', 'Apps & licences', 'font-size:20px;font-weight:700'), find, button('Refresh', load, '#64748b'), button('Close', function () { box.style.display = 'none'; }, '#0f172a'));
      var body = el('div'); body.setAttribute('data-body', '');
      box.append(top, body); document.body.appendChild(box);
    }
    box.style.display = 'block'; load();
  }
  /* the button appears only while a hub admin is signed in */
  setInterval(async function () {
    sb = window.__acxSb; if (!sb) return;
    var on = !!(await sb.auth.getSession()).data.session;
    if (!btn) { btn = button('Apps & licences', open, '#1d4ed8'); btn.style.cssText += ';position:fixed;right:16px;bottom:16px;z-index:8999;padding:10px 16px'; document.body.appendChild(btn); }
    btn.style.display = on ? 'block' : 'none';
    if (!on && box) box.style.display = 'none';
  }, 2000);
})();
