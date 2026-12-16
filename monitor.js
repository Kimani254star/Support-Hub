/* Live monitor for deployed websites (for example sites on Vercel).
   Pings each site's live URL from this browser, keeps the last checks and shows status, speed and uptime.
   A browser can only tell "reachable" from "unreachable" for other domains, not the HTTP status code. */
(function () {
  var HIST_KEY = "acacia_site_monitor", SLOW_MS = 3000, TIMEOUT_MS = 10000, EVERY_MS = 60000, KEEP = 50;
  function load() { try { return JSON.parse(localStorage.getItem(HIST_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function save(h) { try { localStorage.setItem(HIST_KEY, JSON.stringify(h)); } catch (e) {} }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function liveUrl(site) {
    var u = site.liveUrl || site.url || "";
    return /^https?:\/\//i.test(u) ? u : "";
  }
  function ago(t) { var s = Math.round((Date.now() - t) / 1000); return s < 5 ? "just now" : s < 60 ? s + "s ago" : s < 3600 ? Math.round(s / 60) + " min ago" : Math.round(s / 3600) + " h ago"; }

  function ping(url) {
    var t0 = performance.now(), ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, TIMEOUT_MS);
    var u = url + (url.indexOf("?") < 0 ? "?" : "&") + "_acx=" + Date.now();
    return fetch(u, { mode: "no-cors", cache: "no-store", signal: ctl.signal, redirect: "follow" })
      .then(function () { clearTimeout(timer); return { ok: true, ms: Math.round(performance.now() - t0), t: Date.now() }; })
      .catch(function () { clearTimeout(timer); return { ok: false, ms: Math.round(performance.now() - t0), t: Date.now() }; });
  }

  function summary(site) {
    var h = (load()[site.id] || []), last = h[h.length - 1];
    var url = liveUrl(site);
    if (!url) return '<span class="mon-na">No live URL</span><br><button class="mon-link" onclick="acxMonitorSetUrl(' + site.id + ')">Add live URL</button>';
    if (!last) return '<span class="mon-na">Not checked yet</span>';
    var up = h.filter(function (x) { return x.ok; }).length, pct = Math.round(up / h.length * 100);
    var state = !last.ok ? "down" : last.ms > SLOW_MS ? "slow" : "up";
    var label = state === "down" ? "Offline" : state === "slow" ? "Slow" : "Online";
    var vercel = /\.vercel\.app$/i.test((function () { try { return new URL(url).hostname; } catch (e) { return ""; } })()) ? ' <span class="mon-v" title="Hosted on Vercel">&#9650; Vercel</span>' : "";
    return '<span class="mon-dot ' + state + '"></span><b class="mon-' + state + '">' + label + '</b>' + (last.ok ? ' <small>' + last.ms + ' ms</small>' : "") + vercel +
      '<br><small class="mon-sub">Uptime ' + pct + '% (' + h.length + ' checks) &middot; ' + ago(last.t) + '</small>' +
      '<br><button class="mon-link" onclick="acxMonitorSetUrl(' + site.id + ')">Change URL</button>';
  }
  window.acxMonitorCell = summary;

  var running = false;
  function checkAll(manual) {
    if (running) return; running = true;
    var sites = (typeof websites !== "undefined" ? websites : []).filter(function (s) { return liveUrl(s); });
    var btn = document.getElementById("monCheckBtn"); if (btn) btn.disabled = true;
    return Promise.all(sites.map(function (s) {
      return ping(liveUrl(s)).then(function (r) {
        var all = load(), h = all[s.id] || [], prev = h[h.length - 1];
        h.push(r); if (h.length > KEEP) h = h.slice(-KEEP); all[s.id] = h; save(all);
        if (prev && prev.ok && !r.ok) { try { addLog("Error", "Monitor", s.name + " is offline (" + liveUrl(s) + ")", "Web App"); } catch (e) {} }
        if (prev && !prev.ok && r.ok) { try { addLog("Info", "Monitor", s.name + " is back online", "Web App"); } catch (e) {} }
      });
    })).then(function () { running = false; if (btn) btn.disabled = false; rerender(); });
  }
  function rerender() { try { if (window.renderWebsites) window.renderWebsites(); } catch (e) {} }
  window.acxMonitorCheckNow = function () { checkAll(true); };
  window.acxMonitorSetUrl = function (id) {
    var s = (typeof websites !== "undefined" ? websites : []).filter(function (x) { return String(x.id) === String(id); })[0]; if (!s) return;
    var v = prompt("Live URL of " + s.name + " (for example https://my-app.vercel.app):", liveUrl(s) || "https://");
    if (v === null) return; v = v.trim();
    if (v && !/^https?:\/\//i.test(v)) v = "https://" + v;
    try { if (v) new URL(v); } catch (e) { return alert("That is not a valid URL."); }
    s.liveUrl = v; if (typeof saveWebsites === "function") saveWebsites();
    var all = load(); delete all[s.id]; save(all);
    rerender(); if (v) checkAll(true);
  };
  window.acxMonitorStart = function () {
    setInterval(function () { var p = document.getElementById("websites"); if (p && p.classList.contains("active") && !document.hidden) checkAll(false); }, EVERY_MS);
  };
  document.addEventListener("DOMContentLoaded", function () { acxMonitorStart(); });
  var _open = window.openPage;
  if (typeof _open === "function") window.openPage = function (id) { var r = _open.apply(this, arguments); if (id === "websites") setTimeout(function () { checkAll(false); }, 150); return r; };
})();
