/* GitHub import and sync for the Websites page.
   Registers a repository as a website (name, latest commit, size, live URL from the repo's website field)
   and can re-check GitHub for newer commits, so nothing has to be uploaded by hand. */
(function () {
  var API = "https://api.github.com", TOKEN_KEY = "acacia_gh_token", AUTO_MS = 10 * 60 * 1000;
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function token() { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; } }
  function parseRepo(txt) {
    txt = String(txt || "").trim().replace(/\.git$/i, "").replace(/\/+$/, "");
    var m = txt.match(/github\.com[\/:]([\w.-]+)\/([\w.-]+)(?:\/tree\/([^\s]+))?/i) || txt.match(/^([\w.-]+)\/([\w.-]+)$/);
    if (!m) return null;
    return { owner: m[1], repo: m[2], branch: m[3] || "" };
  }
  function gh(path, tok) {
    var h = { Accept: "application/vnd.github+json" }; if (tok) h.Authorization = "Bearer " + tok;
    return fetch(API + path, { headers: h }).then(function (r) {
      if (r.status === 404) throw new Error("Repository or branch not found. For a private repository, add an access token.");
      if (r.status === 401) throw new Error("The access token was rejected.");
      if (r.status === 403 || r.status === 429) throw new Error("GitHub rate limit reached. Add an access token or try again later.");
      if (!r.ok) throw new Error("GitHub returned " + r.status + ".");
      return r.json();
    });
  }
  function fetchInfo(owner, repo, branch, tok) {
    return gh("/repos/" + owner + "/" + repo, tok).then(function (info) {
      var br = branch || info.default_branch;
      return gh("/repos/" + owner + "/" + repo + "/commits/" + encodeURIComponent(br), tok).then(function (c) {
        return { info: info, branch: br, sha: c.sha, msg: (c.commit.message || "").split("\n")[0], date: c.commit.committer && c.commit.committer.date || info.pushed_at };
      });
    });
  }
  function apply(site, d) {
    site.github = { owner: d.info.owner.login, repo: d.info.name, branch: d.branch, sha: d.sha, msg: d.msg, date: d.date, private: !!d.info.private, checked: Date.now() };
    site.version = d.sha.slice(0, 7);
    site.size = ((d.info.size || 0) / 1024).toFixed(2) + " MB";
    site.uploaded = new Date(d.date).toLocaleString();
    if (!site.liveUrl && d.info.homepage && /^https?:\/\//i.test(d.info.homepage)) site.liveUrl = d.info.homepage;
  }
  function save() { try { saveWebsites(); renderWebsites(); } catch (e) {} }
  function log(m, lvl) { try { addLog(lvl || "Info", "Developer", m, "Web App"); } catch (e) {} }

  window.acxGhBadge = function (site) {
    var g = site.github; if (!g) return "";
    return '<div class="gh-badge"><a href="https://github.com/' + esc(g.owner) + '/' + esc(g.repo) + '/commit/' + esc(g.sha) + '" target="_blank" rel="noopener" title="' + esc(g.msg) + '">&#128025; ' + esc(g.owner + "/" + g.repo) + '@' + esc(g.branch) + '</a>' +
      '<button type="button" onclick="acxGhSync(' + site.id + ')">&#8635; Update</button></div>';
  };

  function dlg(html) {
    close();
    var d = document.createElement("div"); d.id = "ghDialog"; d.className = "fd-overlay"; d.innerHTML = '<div class="fd-dialog">' + html + '</div>'; document.body.appendChild(d); return d;
  }
  function close() { var d = document.getElementById("ghDialog"); if (d) d.remove(); }
  window.acxGhClose = close;

  window.acxGhImportDialog = function () {
    var hasTok = !!token();
    dlg('<h3>Import from GitHub</h3><div class="fd-err" id="ghErr"></div>' +
      '<label>Repository</label><input id="ghRepo" placeholder="owner/repo or https://github.com/owner/repo">' +
      '<label>Branch (optional, default branch if empty)</label><input id="ghBranch" placeholder="main">' +
      '<label>Access token (only for private repositories)</label><input id="ghTok" type="password" placeholder="' + (hasTok ? "Saved token will be used" : "github_pat_...") + '" autocomplete="off">' +
      '<label class="fd-chk"><input type="checkbox" id="ghRemember"> Remember the token in this browser</label>' +
      '<p class="fd-note" style="color:#6b7573;font-size:12px">The hub records the repository, its latest commit and size, and uses the repo\'s website field as the live URL if one is set. Use a fine-grained token with read-only access to that repository.</p>' +
      '<div class="fd-dbtn"><button class="fd-btn" type="button" onclick="acxGhClose()">Cancel</button><button class="fd-btn pri" type="button" id="ghGo">Import</button></div>');
    document.getElementById("ghGo").onclick = function () {
      var err = document.getElementById("ghErr"), r = parseRepo(document.getElementById("ghRepo").value);
      if (!r) { err.textContent = "Enter the repository as owner/repo or a GitHub link."; return; }
      var br = document.getElementById("ghBranch").value.trim() || r.branch, tok = document.getElementById("ghTok").value.trim() || token();
      var exists = (websites || []).some(function (s) { return s.github && s.github.owner.toLowerCase() === r.owner.toLowerCase() && s.github.repo.toLowerCase() === r.repo.toLowerCase() && s.github.branch === (br || s.github.branch); });
      if (exists) { err.textContent = "This repository is already imported."; return; }
      var btn = this; btn.disabled = true; btn.textContent = "Importing...";
      fetchInfo(r.owner, r.repo, br, tok).then(function (d) {
        if (document.getElementById("ghRemember").checked && document.getElementById("ghTok").value.trim()) { try { localStorage.setItem(TOKEN_KEY, tok); } catch (e) {} }
        var site = { id: nextSiteId(), folderId: window.__importTarget || undefined, name: d.info.name, file: "#", status: "Active", version: "", size: "", uploaded: "" };
        apply(site, d); websites.push(site); log("Imported GitHub repository " + d.info.full_name + " (" + d.branch + ")");
        close(); save();
      }).catch(function (e) { err.textContent = e.message || "Import failed."; btn.disabled = false; btn.textContent = "Import"; });
    };
  };

  function syncOne(site, quiet) {
    var g = site.github; if (!g) return Promise.resolve(false);
    return fetchInfo(g.owner, g.repo, g.branch, token()).then(function (d) {
      var changed = d.sha !== g.sha, old = g.sha.slice(0, 7);
      if (changed) { apply(site, d); log("Updated " + site.name + " from GitHub: " + old + " -> " + d.sha.slice(0, 7) + " (" + d.msg + ")"); }
      else { g.checked = Date.now(); }
      return changed;
    });
  }
  window.acxGhSync = function (id) {
    var site = (websites || []).filter(function (s) { return String(s.id) === String(id); })[0]; if (!site) return;
    syncOne(site).then(function (changed) {
      save(); alert(changed ? site.name + " updated to " + site.github.sha.slice(0, 7) + ":\n" + site.github.msg : site.name + " is already up to date (" + site.github.sha.slice(0, 7) + ").");
    }).catch(function (e) { alert("Could not update " + site.name + ": " + e.message); });
  };
  window.acxGhSyncAll = function () {
    var list = (websites || []).filter(function (s) { return s.github; });
    if (!list.length) return alert("No GitHub repositories imported yet.");
    var n = 0, fail = 0;
    list.reduce(function (p, s) { return p.then(function () { return syncOne(s).then(function (c) { if (c) n++; }).catch(function () { fail++; }); }); }, Promise.resolve())
      .then(function () { save(); alert("Checked " + list.length + " repositories: " + n + " updated" + (fail ? ", " + fail + " could not be reached." : ".")); });
  };
  // quiet background check while the Websites page is open
  setInterval(function () {
    var p = document.getElementById("websites"); if (!p || !p.classList.contains("active") || document.hidden) return;
    var list = (websites || []).filter(function (s) { return s.github; }); if (!list.length) return;
    list.reduce(function (pr, s) { return pr.then(function () { return syncOne(s).catch(function () {}); }); }, Promise.resolve()).then(save);
  }, AUTO_MS);
})();
