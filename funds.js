/* Funds module: bank accounts where collected funds are paid out, plus a payout ledger.
   Data is kept in this browser (localStorage), like the other panels. */
(function () {
  var ACC_KEY = "acacia_bank_accounts", PAY_KEY = "acacia_payouts";
  var BANKS = ["Equity Bank", "KCB Bank", "Co-operative Bank", "NCBA Bank", "Absa Bank Kenya", "Standard Chartered", "Stanbic Bank", "I&M Bank", "Family Bank", "DTB (Diamond Trust Bank)", "Family Bank", "Other"];
  BANKS = BANKS.filter(function (b, i) { return BANKS.indexOf(b) === i; });
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || "[]") || []; } catch (e) { return []; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n, cur) { return (cur || "KES") + " " + (Number(n) || 0).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function mask(n) { n = String(n || ""); return n.length > 4 ? "•••• " + n.slice(-4) : n; }
  function log(msg) { try { addLog("Info", "Developer", msg, "Funds"); } catch (e) {} }

  function collected() {
    try { return (payments || []).filter(function (p) { return p.status === "Completed"; }).reduce(function (a, p) { return a + calculateInvoiceAmount(p); }, 0); } catch (e) { return 0; }
  }
  function paidOut() { return load(PAY_KEY).filter(function (p) { return p.status !== "Cancelled"; }).reduce(function (a, p) { return a + Number(p.amount || 0); }, 0); }
  function bankBal(id) { return load(PAY_KEY).filter(function (p) { return String(p.accountId) === String(id) && p.status === "Paid"; }).reduce(function (a, p) { return a + Number(p.amount || 0); }, 0); }
  function bankPending(id) { return load(PAY_KEY).filter(function (p) { return String(p.accountId) === String(id) && p.status === "Pending"; }).reduce(function (a, p) { return a + Number(p.amount || 0); }, 0); }
  var MIN_WITHDRAW = 500;
  function available() { return Math.max(0, Math.round((collected() - paidOut()) * 100) / 100); }

  function render() {
    var root = document.getElementById("fundsRoot"); if (!root) return;
    var accs = load(ACC_KEY), pays = load(PAY_KEY).sort(function (a, b) { return b.id - a.id; });
    var def = accs.filter(function (a) { return a.isDefault; })[0];
    root.innerHTML =
      '<div class="fd-top"><div><h1>Funds</h1><p>Collected funds go to your Wallet by default. Add bank accounts to withdraw to.</p></div>' +
      '<div class="fd-actions"><button class="fd-btn pri" onclick="fundsOpenAccount()">&#10133; Add bank account</button>' +
      '<button class="fd-btn" onclick="fundsOpenPayout()">&#128184; Withdraw to bank</button></div></div>' +
      '<div class="fd-cards">' +
        '<div class="fd-card hi"><small>&#128091; Wallet balance</small><b>' + money(available()) + '</b></div>' +
        '<div class="fd-card"><small>Collected (completed payments)</small><b>' + money(collected()) + '</b></div>' +
        '<div class="fd-card"><small>Withdrawn to banks</small><b>' + money(paidOut()) + '</b></div>' +
        '<div class="fd-card"><small>Default account</small><b class="sm">' + (def ? esc(def.nickname || def.bank) + '<span>' + esc(def.bank) + ' ' + mask(def.number) + '</span>' : 'Wallet<span>Funds stay in your wallet</span>') + '</b></div>' +
      '</div>' +
      '<div class="fd-sec"><h2>Accounts <span>(' + (accs.length + 1) + ')</span></h2><div class="fd-scroll"><table class="fd-table"><thead><tr><th>Account</th><th>Bank</th><th>Account name</th><th>Account number</th><th>Branch</th><th>Currency</th><th class="fd-num">Balance</th><th></th></tr></thead><tbody>' +
      '<tr><td><b>&#128091; Wallet</b>' + (!def ? ' <span class="fd-tag">Default</span>' : '') + '</td><td>Acacia Wallet</td><td>-</td><td>-</td><td>-</td><td>KES</td><td class="fd-num"><b>' + money(available()) + '</b></td><td class="fd-row-acts">' + (def ? '<button onclick="fundsSetDefault(0)">Make default</button>' : '') + '</td></tr>' +
      (accs.length ? accs.map(function (a) {
        return '<tr><td><b>' + esc(a.nickname || a.bank) + '</b>' + (a.isDefault ? ' <span class="fd-tag">Default</span>' : '') + '</td><td>' + esc(a.bank) + '</td><td>' + esc(a.name) + '</td><td>' + mask(a.number) + '</td><td>' + esc(a.branch || "-") + '</td><td>' + esc(a.currency) + '</td>' + '<td class="fd-num"><b>' + money(bankBal(a.id), a.currency) + '</b>' + (bankPending(a.id) ? '<small>' + money(bankPending(a.id), a.currency) + ' pending</small>' : '') + '</td>' +
          '<td class="fd-row-acts">' + (a.isDefault ? '' : '<button onclick="fundsSetDefault(' + a.id + ')">Make default</button>') + '<button onclick="fundsOpenAccount(' + a.id + ')">Edit</button><button class="del" onclick="fundsDeleteAccount(' + a.id + ')">Delete</button></td></tr>';
      }).join("") : '<tr><td colspan="8" class="fd-empty">No bank account yet. Click "Add bank account" to add one you can withdraw to.</td></tr>') +
      '</tbody></table></div></div>' +
      '<div class="fd-sec"><h2>Withdrawals <span>(' + pays.length + ')</span></h2><div class="fd-scroll"><table class="fd-table"><thead><tr><th>Date</th><th>Reference</th><th>To account</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
      (pays.length ? pays.map(function (p) {
        return '<tr><td>' + esc(p.date) + '</td><td>' + esc(p.ref || "-") + '</td><td>' + esc(p.accountLabel) + '</td><td>' + money(p.amount, p.currency) + '</td><td><span class="fd-st ' + p.status.toLowerCase() + '">' + esc(p.status) + '</span></td>' +
          '<td class="fd-row-acts">' + (p.status === "Pending" ? '<button onclick="fundsPayoutStatus(' + p.id + ',\'Paid\')">Mark paid</button><button class="del" onclick="fundsPayoutStatus(' + p.id + ',\'Cancelled\')">Cancel</button>' : '') + '</td></tr>';
      }).join("") : '<tr><td colspan="6" class="fd-empty">No payouts yet.</td></tr>') +
      '</tbody></table></div></div>';
  }

  function dialog(title, bodyHtml, onSave, saveLabel) {
    closeDialog();
    var d = document.createElement("div"); d.id = "fdDialog"; d.className = "fd-overlay";
    d.innerHTML = '<div class="fd-dialog"><h3>' + esc(title) + '</h3><div class="fd-err" id="fdErr"></div>' + bodyHtml +
      '<div class="fd-dbtn"><button class="fd-btn" type="button" onclick="fundsCloseDialog()">Cancel</button><button class="fd-btn pri" type="button" id="fdSave">' + esc(saveLabel || "Save") + '</button></div></div>';
    document.body.appendChild(d);
    document.getElementById("fdSave").onclick = function () { var e = onSave(); if (e) { document.getElementById("fdErr").textContent = e; } else closeDialog(); };
  }
  function closeDialog() { var d = document.getElementById("fdDialog"); if (d) d.remove(); }
  function v(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }

  window.fundsCloseDialog = closeDialog;
  window.fundsOpenAccount = function (id) {
    var accs = load(ACC_KEY), a = accs.filter(function (x) { return x.id === id; })[0] || {};
    var body =
      '<label>Account nickname (optional)</label><input id="fdNick" value="' + esc(a.nickname) + '" placeholder="e.g. Main business account">' +
      '<label>Bank</label><select id="fdBank">' + BANKS.map(function (b) { return '<option ' + (a.bank === b ? "selected" : "") + '>' + esc(b) + '</option>'; }).join("") + '</select>' +
      '<div id="fdOtherWrap" style="display:none"><label>Bank name</label><input id="fdBankOther" value="" placeholder="Bank name"></div>' +
      '<label>Account name</label><input id="fdName" value="' + esc(a.name) + '" placeholder="Name on the account">' +
      '<label>Account number</label><input id="fdNum" value="' + esc(a.number) + '" inputmode="numeric" placeholder="Account number">' +
      '<div class="fd-two"><div><label>Branch</label><input id="fdBranch" value="' + esc(a.branch) + '" placeholder="e.g. Westlands"></div>' +
      '<div><label>SWIFT / branch code</label><input id="fdSwift" value="' + esc(a.swift) + '" placeholder="optional"></div></div>' +
      '<label>Currency</label><select id="fdCur"><option ' + (a.currency === "KES" || !a.currency ? "selected" : "") + '>KES</option><option ' + (a.currency === "USD" ? "selected" : "") + '>USD</option></select>' +
      '<label class="fd-chk"><input type="checkbox" id="fdDef" ' + (a.isDefault ? "checked" : "") + '> Use as default account instead of the Wallet</label>';
    dialog(id ? "Edit bank account" : "Add bank account", body, function () {
      var bank = v("fdBank"); if (bank === "Other") bank = v("fdBankOther");
      var name = v("fdName"), num = v("fdNum").replace(/\s+/g, "");
      if (!bank) return "Enter the bank name.";
      if (!name) return "Enter the account name.";
      if (!/^[0-9A-Za-z-]{6,34}$/.test(num)) return "Enter a valid account number (6 to 34 characters).";
      var list = load(ACC_KEY);
      if (list.some(function (x) { return x.id !== id && x.bank === bank && x.number === num; })) return "This bank account is already added.";
      var rec = { id: id || Date.now(), nickname: v("fdNick"), bank: bank, name: name, number: num, branch: v("fdBranch"), swift: v("fdSwift"), currency: v("fdCur") || "KES", isDefault: document.getElementById("fdDef").checked };
      if (rec.isDefault) list.forEach(function (x) { x.isDefault = false; });
      if (id) list = list.map(function (x) { return x.id === id ? rec : x; }); else list.push(rec);
      save(ACC_KEY, list); log((id ? "Updated" : "Added") + " bank account " + bank + " " + mask(num)); render();
    });
    var sel = document.getElementById("fdBank"), wrap = document.getElementById("fdOtherWrap");
    if (a.bank && BANKS.indexOf(a.bank) < 0) { sel.value = "Other"; document.getElementById("fdBankOther").value = a.bank; }
    function tog() { wrap.style.display = sel.value === "Other" ? "block" : "none"; } sel.onchange = tog; tog();
  };
  window.fundsSetDefault = function (id) { var l = load(ACC_KEY); l.forEach(function (x) { x.isDefault = id !== 0 && x.id === id; }); save(ACC_KEY, l); render(); };
  window.fundsDeleteAccount = function (id) {
    if (!confirm("Remove this bank account? Existing payout records are kept.")) return;
    var l = load(ACC_KEY).filter(function (x) { return x.id !== id; });
    save(ACC_KEY, l); log("Removed a bank account"); render();
  };
  window.fundsOpenPayout = function () {
    var accs = load(ACC_KEY);
    if (!accs.length) { alert("Add a bank account first. Until then your funds stay in the Wallet."); return fundsOpenAccount(); }
    var avail = available();
    if (avail < MIN_WITHDRAW) { alert("Wallet balance is " + money(avail) + ". The minimum withdrawal is " + money(MIN_WITHDRAW) + ", so there is nothing to withdraw yet."); return; }
    var body = '<p class="fd-note">Wallet balance: <b>' + money(avail) + '</b></p>' +
      '<label>Withdraw to</label><select id="fdTo">' + accs.map(function (a) { return '<option value="' + a.id + '" ' + (a.isDefault ? "selected" : "") + '>' + esc((a.nickname || a.bank) + " - " + a.bank + " " + mask(a.number) + " (" + a.currency + ")") + '</option>'; }).join("") + '</select>' +
      '<label>Amount</label><input id="fdAmt" type="number" min="' + MIN_WITHDRAW + '" max="' + avail.toFixed(2) + '" step="0.01" value="' + avail.toFixed(2) + '"><p class="fd-note" style="color:#6b7573;font-size:12px">Minimum ' + money(MIN_WITHDRAW) + ' per withdrawal. Maximum is your wallet balance.</p>' +
      '<label>Reference (optional)</label><input id="fdRef" placeholder="e.g. December payout">';
    dialog("Withdraw to bank", body, function () {
      var amt = Number(v("fdAmt")), a = accs.filter(function (x) { return String(x.id) === v("fdTo"); })[0];
      if (!a) return "Choose a bank account.";
      if (!isFinite(amt) || !(amt > 0)) return "Enter a valid amount.";
      if (amt < MIN_WITHDRAW) return "The minimum withdrawal is " + money(MIN_WITHDRAW) + ".";
      amt = Math.round(amt * 100) / 100;
      if (amt > available()) return "Amount is more than the wallet balance of " + money(available()) + ".";
      var l = load(PAY_KEY); l.push({ id: Date.now(), date: new Date().toLocaleDateString(), ref: v("fdRef"), accountId: a.id, accountLabel: (a.nickname || a.bank) + " - " + a.bank + " " + mask(a.number), amount: amt, currency: a.currency, status: "Pending" });
      save(PAY_KEY, l); log("Created payout of " + money(amt, a.currency) + " to " + a.bank + " " + mask(a.number)); render();
    }, "Withdraw");
  };
  window.fundsPayoutStatus = function (id, st) {
    if (st === "Cancelled" && !confirm("Cancel this payout? The amount returns to your available balance.")) return;
    var l = load(PAY_KEY); l.forEach(function (p) { if (p.id === id) p.status = st; }); save(PAY_KEY, l); log("Payout marked " + st); render();
  };

  /* Where a company's funds go. Stored per company in this browser: { companyId: "wallet" | bankAccountId }. */
  var DEST_KEY = "acacia_company_funds_dest";
  function dests() { try { return JSON.parse(localStorage.getItem(DEST_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function destLabel(id) {
    var d = dests()[String(id)]; if (!d || d === "wallet") return "Wallet";
    var a = load(ACC_KEY).filter(function (x) { return String(x.id) === String(d); })[0];
    return a ? (a.nickname || a.bank) + " " + mask(a.number) : "Wallet";
  }
  window.fundsDestinationLabel = function (companyId) { return destLabel(companyId); };
  window.fundsSetCompanyDest = function (companyId, dest) { var m = dests(); m[String(companyId)] = dest || "wallet"; save(DEST_KEY, m); };
  // Approval dialog: paid-until date + dropdown for where the company's funds go. Resolves {paidUntil, dest} or null.
  window.fundsApproveDialog = function (company, defDate) {
    return new Promise(function (resolve) {
      closeDialog();
      var accs = load(ACC_KEY), def = accs.filter(function (a) { return a.isDefault; })[0];
      var cur = dests()[String(company.companyId)];
      var sel = cur || (def ? String(def.id) : "wallet");
      var d = document.createElement("div"); d.id = "fdDialog"; d.className = "fd-overlay";
      d.innerHTML = '<div class="fd-dialog"><h3>Approve ' + esc(company.companyName || "company") + '</h3><div class="fd-err" id="fdErr"></div>' +
        '<label>Paid until (leave empty for no expiry)</label><input type="date" id="fdPaidUntil" value="' + esc(defDate || "") + '">' +
        '<label>Where will this company\'s funds go?</label><select id="fdDest"><option value="wallet" ' + (sel === "wallet" ? "selected" : "") + '>Wallet (default)</option>' +
        accs.map(function (a) { return '<option value="' + a.id + '" ' + (String(a.id) === sel ? "selected" : "") + '>' + esc((a.nickname || a.bank) + " - " + a.bank + " " + mask(a.number)) + '</option>'; }).join("") + '</select>' +
        (accs.length ? '' : '<p class="fd-note">No bank accounts yet. Add one on the Funds page to choose it here.</p>') +
        '<div class="fd-dbtn"><button class="fd-btn" type="button" id="fdNo">Cancel</button><button class="fd-btn pri" type="button" id="fdYes">Approve</button></div></div>';
      document.body.appendChild(d);
      document.getElementById("fdNo").onclick = function () { closeDialog(); resolve(null); };
      document.getElementById("fdYes").onclick = function () {
        var v1 = document.getElementById("fdPaidUntil").value, dest = document.getElementById("fdDest").value, iso = null;
        if (v1) { var dt = new Date(v1 + "T23:59:59"); if (isNaN(dt)) { document.getElementById("fdErr").textContent = "Invalid date."; return; } iso = dt.toISOString(); }
        closeDialog(); resolve({ paidUntil: iso, dest: dest });
      };
    });
  };
  window.renderFunds = render;
})();
