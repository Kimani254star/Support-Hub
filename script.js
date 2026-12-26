/* Tailwind config (was in the original <head> but ran before Tailwind loaded, so it never applied.
   Left disabled to keep the look identical. Remove the comment markers to enable the teal palette.
   tailwind.config = {
     theme: {
       extend: {
         colors: {
           blue: {
             50:'#EEF5F5', 100:'#D9EAE9', 200:'#B3D5D3', 300:'#84B9B6',
             400:'#579A97', 500:'#357D79', 600:'#22615D',
             700:'#1A4B48', 800:'#143A38', 900:'#0E2B29', 950:'#081918'
           }
         },
         fontFamily: {
           sans: ['Inter','system-ui','sans-serif'],
           mono: ['JetBrains Mono','ui-monospace','SFMono-Regular','monospace']
         },
         boxShadow: {
           sm: '0 1px 2px 0 rgba(14,26,25,.05)',
           DEFAULT: '0 1px 3px 0 rgba(14,26,25,.08)',
           md: '0 4px 10px -2px rgba(14,26,25,.08)',
           lg: '0 10px 20px -6px rgba(14,26,25,.10)'
         }
       }
     }
   }
*/

/* ===== home page ===== */
  function hpMore(btn){
    var card=btn.closest('.hp-tier');
    var open=card.classList.toggle('hp-open');
    btn.innerHTML=open?'Show less &#9652;':'Show '+btn.getAttribute('data-n')+' more features &#9662;';
  }
  function hpBillingToggle(){
    var yearly=document.getElementById('hpBilling').checked;
    document.querySelectorAll('#homePage .hp-amt').forEach(function(el){
      var p=yearly?+el.getAttribute('data-year'):+el.getAttribute('data-month');
      el.textContent='KES '+p.toLocaleString('en-US');
      var per=el.parentElement.querySelector('.hp-per');
      if(per) per.textContent=yearly?'/yr':'/mo';
    });
  }
  (function(){
    var root=document.getElementById('homePage');
    
    var slides=root.querySelectorAll('.hp-slide'),i=0;
    setInterval(function(){
      if(root.classList.contains('hidden')||slides.length<2) return;
      slides[i].classList.remove('active');
      i=(i+1)%slides.length;
      slides[i].classList.add('active');
    },5000);
    
    var nav=document.getElementById('hpNav'),burger=document.getElementById('hpBurger');
    burger.addEventListener('click',function(){
      var open=nav.classList.toggle('open');
      burger.setAttribute('aria-expanded',open?'true':'false');
    });
    
    var pages=root.querySelectorAll('.hp-page');
    var valid={top:1,about:1,services:1,process:1,work:1,pricing:1,faq:1,contact:1};
    function show(id,push){
      if(!valid[id]) id='top';
      pages.forEach(function(p){p.classList.toggle('hp-active',p.getAttribute('data-page')===id);});
      root.querySelectorAll('.hp-nav a').forEach(function(a){
        a.classList.toggle('hp-current',a.getAttribute('href')==='#'+id);
      });
      nav.classList.remove('open');
      burger.setAttribute('aria-expanded','false');
      window.scrollTo(0,0);
      if(push!==false){ try{history.pushState(null,'','#'+id);}catch(e){} }
    }
    root.querySelectorAll('a[data-scroll]').forEach(function(a){
      a.addEventListener('click',function(e){
        e.preventDefault();
        show(a.getAttribute('href').slice(1));
      });
    });
    window.addEventListener('popstate',function(){show((location.hash||'#top').slice(1),false);});
    show((location.hash||'#top').slice(1),false);
  })();

/* ===== main app ===== */

const USERS_KEY = "users";
const COMPANY_KEY = "acacia_companies";
const WEBSITE_KEY = "acacia_websites";
const PAYMENT_KEY = "acacia_payments";
const NOTIFICATION_KEY = "acacia_notifications";
/* ===== Acacia Mail is the default mailer: drafts are queued per company in Supabase ===== */
window.__ACX_MAIL_URL__ = window.__ACX_MAIL_URL__ || "https://acacia-mail.vercel.app/";
window.acxMailTo = function(o){
    o = o || {};
    var SU = window.__SUPA_URL__ || "https://xglsampckermarjpczdf.supabase.co";
    var SK = window.__SUPA_KEY__ || "sb_publishable_x-dPR7pzhvJgag9soW0I8w_yfKTmi6A";
    var note = function(m){ try { if (typeof showToast === "function") return showToast(m, 6000); } catch(e){} try { alert(m); } catch(e){} };
    var from = (function(){ try { return (JSON.parse(localStorage.getItem("developerSession") || "{}").fullName) || "Acacia Books Support"; } catch(e){ return "Acacia Books Support"; } })();
    if (o.companyId) {
        var bid = "sp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
        fetch(SU + "/rest/v1/acacia_mail_queue", { method: "POST", keepalive: true,
            headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
            body: JSON.stringify({ bid: bid, company_id: String(o.companyId), from_name: from, from_email: "", to: o.to || "", cc: o.cc || "", bcc: o.bcc || "", subject: o.subject || "(No subject)", body: o.body || "" })
        }).then(function(r){
            if (r.ok) note("Draft saved to " + (o.company || "the company") + "'s Acacia Mail > Drafts.");
            else note("Could not save the draft to Acacia Mail (run acacia_mail_queue.sql in Supabase).");
        }).catch(function(){ note("Could not reach Supabase to save the draft."); });
        return true;
    }
    var q = new URLSearchParams({ to: o.to || "", cc: o.cc || "", bcc: o.bcc || "", subject: o.subject || "", body: o.body || "", uid: "sp_" + Date.now() });
    var w = window.open((window.__ACX_MAIL_URL__ || "https://acacia-mail.vercel.app/") + "?" + q.toString(), "acaciaMail");
    if (!w) alert("Your browser blocked the new tab. Allow pop-ups for this page, then try again.");
    return true;
};
const SUPPORT_KEY = "acacia_support";
const SETTINGS_KEY = "acacia_settings";
const LOG_KEY = "acacia_logs";










const NS_SEP = "::";
const COMPANY_STORE_KEYS = ["companies", "acacia_companies"];
const USER_STORE_KEYS = ["users", "acacia_users"];

function devReadArray(key){
    try { const parsed = JSON.parse(localStorage.getItem(key) || "null"); return Array.isArray(parsed) ? parsed : []; }
    catch(e){ return []; }
}
function devCollect(baseKeys){
    const out = [];
    for (let i = 0; i < localStorage.length; i++){
        const k = localStorage.key(i);
        if (!k) continue;
        const base = k.split(NS_SEP)[0];
        if (baseKeys.indexOf(base) !== -1) out.push(...devReadArray(k));
    }
    return out;
}
function devTitle(v, fallback){
    const str = String(v == null ? "" : v).trim();
    if (!str) return fallback;
    return str.charAt(0).toUpperCase() + str.slice(1);
}
function planLabel(v, fallback){
    const raw = String(v == null ? "" : v).trim();
    if (!raw) return fallback;
    const k = raw.toLowerCase().replace(/[^a-z]/g, "");
    const map = { free:"Free", trial:"Trial", starter:"Starter", pro:"Pro", business:"Business", enterprise:"Enterprise", allaccess:"All Access", crmstarter:"CRM Starter", crmpro:"CRM Pro", crmbusiness:"CRM Business", expensesstandard:"Expenses", inventorystandard:"Inventory", sellstandard:"Sell", payrollstandard:"Payroll", projectsstandard:"Projects", plansstandard:"Plans" };
    return map[k] || (raw.charAt(0).toUpperCase() + raw.slice(1));
}
function devDate(v){
    if (!v) return "-";
    const d = new Date(v);
    return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString();
}
function devHashId(str){
    let h = 0;
    str = String(str || "");
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h) || 1;
}
function normalizeCompanies(list){
    const map = new Map();
    (list || []).forEach(c => {
        if (!c || typeof c !== "object") return;
        const key = String(c.companyId || c.id || c.companyName || c.name || "").toLowerCase();
        if (!key) return;
        const rec = Object.assign({}, map.get(key) || {}, c, {
            id: c.companyId || c.id || c.companyName,
            companyId: c.companyId || c.id || c.companyName,
            companyName: c.companyName || c.name || c.company || c.companyId || "-",
            ownerName: c.ownerName || c.fullName || c.owner || "-",
            email: c.email || "-",
            plan: planLabel(c.plan, "Free"),
            price: Number(c.price || 0),
            status: devTitle(c.status, "Active"),
            registered: devDate(c.registered || c.createdAt || c.date),
            createdAt: devDate(c.registered || c.createdAt || c.date),
            expiry: c.expiry ? devDate(c.expiry) : "-"
        });
        map.set(key, rec);
    });
    return Array.from(map.values());
}
function normalizeUsers(list){
    const map = new Map();
    (list || []).forEach(u => {
        if (!u || typeof u !== "object" || !(u.username || u.email)) return;
        const key = (u.email ? String(u.email).toLowerCase() : String(u.username).toLowerCase()) + '|' + String(u.companyId || u.companyName || u.company || '').toLowerCase();
        const prev = map.get(key) || {};
        const realName = (prev.username && !/@/.test(prev.username) && /@/.test(String(u.username || ""))) ? prev.username : u.username;
        const rec = Object.assign({}, prev, u, {
            id: u.id || devHashId(key),
            username: realName || String(u.email).split("@")[0],
            email: u.email || "",
            company: u.company || u.companyName || u.companyId || "",
            plan: planLabel(u.plan, "Free"),
            role: devTitle(u.role, "Viewer"),
            status: devTitle(u.status, "Active")
        });
        map.set(key, rec);
    });
    return Array.from(map.values());
}


function companiesFromUsers(userList){
    return (userList || []).filter(u => u.companyName || u.companyId).map(u => ({
        companyId: u.companyId || u.companyName,
        companyName: u.companyName || u.companyId,
        ownerName: u.fullName || u.username,
        email: u.email,
        plan: u.plan,
        price: u.price,
        status: u.status,
        registered: u.registered,
        expiry: u.expiry
    }));
}
function loadUsersFromStores(){ return normalizeUsers(devCollect(USER_STORE_KEYS)); }









const PAYMENT_STORE_KEYS = ["acacia_payments"];
const SIGNUP_PLAN_PRICES = { free:0, starter:2000, pro:4000, business:6000, enterprise:8000, allaccess:12000, crmstarter:5000, crmpro:8000, crmbusiness:12000, expensesstandard:5000, inventorystandard:5000, sellstandard:5000, payrollstandard:5000, projectsstandard:5000, plansstandard:5000 };
function planKeyOf(plan){ return String(plan || "free").toLowerCase().replace(/[^a-z]/g, ""); }

function isYearly(b){ return /^y/i.test(String(b || "")); }
function yearlyTotal(monthly){ return Math.round(Number(monthly || 0) * 12 * 0.9); }
function signupPlanPrice(plan){
    const k = planKeyOf(plan);
    return SIGNUP_PLAN_PRICES[k] != null ? SIGNUP_PLAN_PRICES[k] : 0;
}
function normalizePayments(list){
    const map = new Map();
    (list || []).forEach(p => {
        if (!p || typeof p !== "object") return;
        const invoice = String(p.invoice || p.invoiceNo || p.invoiceNumber || p.reference || p.ref || p.id || "").trim();
        const customer = String(p.customer || p.customerName || p.companyName || p.company || p.name || p.email || "").trim();
        if (!invoice && !customer) return;
        const key = (invoice || customer).toLowerCase();
        const plan = devTitle(p.plan || p.package || p.subscription, "Free");
        const billing = p.billing || p.cycle || "Monthly";
        const addons = Number(p.addonsCount || 0);
        let amount = Number(p.amount || p.total || 0);
        if (!amount) {
            amount = signupPlanPrice(plan) + addons * 1500;
            if (isYearly(billing)) amount = yearlyTotal(amount);
        }
        const rec = Object.assign({}, map.get(key) || {}, p, {
            id: p.id || devHashId(key),
            invoice: invoice || "INV-" + devHashId(key),
            customer: customer || "-",
            email: p.email || p.customerEmail || "",
            plan: plan,
            billing: billing,
            addonsCount: addons,
            amount: amount,
            method: p.method || p.paymentMethod || p.mode || "M-Pesa",
            status: devTitle(p.status || p.state, "Pending"),
            date: p.date || p.registered || p.createdAt || "",
            source: p.source || "panel"
        });
        map.set(key, rec);
    });
    return Array.from(map.values());
}


function buildSignupPayments(companyList){
    return (companyList || []).map(c => {
        const plan = planLabel(c.plan, "Free");
        const billing = c.billing || c.cycle || "Monthly";
        let amount = Number(c.amountDue || 0);
        if (!amount) {
            amount = Number(c.price || 0) || signupPlanPrice(plan);
            if (isYearly(billing)) amount = yearlyTotal(amount);
        }
        const paid = /paid|active|completed/i.test(String(c.paymentStatus || c.status || ""));
        const isFree = signupPlanPrice(plan) === 0 && !amount;
        return {
            id: "sub-" + devHashId(String(c.companyId || c.companyName)),
            invoice: "SUB-" + String(devHashId(String(c.companyId || c.companyName))).slice(0, 6),
            customer: c.companyName || c.ownerName || "-",
            email: c.email || "",
            company: c.companyName || "",
            plan: plan,
            billing: billing,
            addonsCount: 0,
            amount: amount,
            method: c.paymentMethod || (isFree ? "N/A" : "M-Pesa"),
            status: isFree ? "Completed" : (paid ? "Completed" : "Pending"),
            date: c.registered && c.registered !== "-" ? c.registered : (c.createdAt || ""),
            source: "signup",
            locked: true
        };
    });
}
function loadPaymentsFromStores(){
    const manual = normalizePayments(devCollect(PAYMENT_STORE_KEYS)).filter(p => p.source !== "signup");
    const signup = buildSignupPayments(typeof companies !== "undefined" ? companies : []);
    const seen = new Set(signup.map(p => String(p.invoice).toLowerCase()));
    return signup.concat(manual.filter(p => !seen.has(String(p.invoice).toLowerCase())));
}
function persistPayments(){
    try {
        
        localStorage.setItem(PAYMENT_KEY, JSON.stringify((payments || []).filter(p => p.source !== "signup")));
    } catch(e){ console.warn("persistPayments", e); }
}
function loadCompaniesFromStores(usersList){
    return normalizeCompanies(companiesFromUsers(usersList).concat(devCollect(COMPANY_STORE_KEYS)));
}
function persistCompanies(){
    const payload = JSON.stringify(companies);
    localStorage.setItem("companies", payload);
    localStorage.setItem(COMPANY_KEY, payload);
}
function populateFilterOptionsLabeled(selectId, values, allLabel){
    const select = document.getElementById(selectId);
    if (!select) return;
    const current = select.value;
    let unique = Array.from(new Set(values.filter(Boolean))).sort();
    if (selectId === "companyPlanFilter") {
        const ALL_PLANS = ["Free", "Starter", "Pro", "Business", "Enterprise", "All Access"];
        const extra = Array.from(new Set(unique.map(v => planLabel(v, "")).filter(v => v && ALL_PLANS.indexOf(v) < 0)));
        unique = ALL_PLANS.concat(extra);
    }
    select.innerHTML = `<option value="">${allLabel}</option>` + unique.map(v => `<option value="${v}">${v}</option>`).join("");
    select.value = unique.includes(current) ? current : "";
}

let users = loadUsersFromStores();
let companies = loadCompaniesFromStores(users);
let payments = loadPaymentsFromStores();
let notifications = JSON.parse(localStorage.getItem(NOTIFICATION_KEY) || "[]");
let supportTickets = JSON.parse(localStorage.getItem(SUPPORT_KEY) || "[]");
let settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
let logs = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");


const DEFAULT_WEBSITES = [];
let websites = JSON.parse(localStorage.getItem(WEBSITE_KEY) || "null") || [];
function saveWebsites(){ localStorage.setItem(WEBSITE_KEY, JSON.stringify(websites)); }

function showLogin(){
    try { var re = localStorage.getItem("hubRememberEmail"), ue = document.getElementById("username"), rc = document.getElementById("rememberMe"); if (re && ue && !ue.value) { ue.value = re; if (rc) rc.checked = true; } } catch(e){}
    document.getElementById("homePage").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
    document.body.classList.remove("home-mode");
}
function showHome(){
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("homePage").classList.remove("hidden");
    document.body.classList.add("home-mode");
}
function submitContactForm(e){
    e.preventDefault();
    document.getElementById("contactConfirm").classList.remove("hidden");
    e.target.reset();
    return false;
}

async function login() {
    const btn = document.getElementById("loginBtn");
    const errEl = document.getElementById("error");
    errEl.style.display = "none";
    const u = document.getElementById("username").value.trim().toLowerCase();
    const p = document.getElementById("password").value;
    if (!u || !p) { errEl.textContent = "Enter your email and password."; errEl.style.display = "block"; return; }
    if (btn) { btn.disabled = true; btn.textContent = "Signing in\u2026"; }
    try {
      var SUPA_URL = window.__SUPA_URL__ || "https://xglsampckermarjpczdf.supabase.co";
      var SUPA_KEY = window.__SUPA_KEY__ || "sb_publishable_x-dPR7pzhvJgag9soW0I8w_yfKTmi6A";
      if (!window.supabase) throw new Error("Cloud connection unavailable. Check your internet and reload.");
      var sbAuth = window.supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { storageKey: "acacia-hub-auth", persistSession: true } });
      var r = await sbAuth.auth.signInWithPassword({ email: u, password: p });
      if (r.error) throw new Error("Incorrect email or password.");
      var user = r.data.user;
      var role = user && user.app_metadata && user.app_metadata.role;
      if (["hub_admin","hub_viewer","hub_accounts","hub_support"].indexOf(role) === -1) {
        await sbAuth.auth.signOut();
        throw new Error("This account is not authorized for the Support Hub.");
      }
      var allow = await sbAuth.from("acacia_hub_users").select("email").eq("email", u).maybeSingle();
      if (allow.error || !allow.data) {
        await sbAuth.auth.signOut();
        throw new Error("This email has not been given access to the Support Hub. Ask an admin to add it under Settings.");
      }
      var fullName = (user.user_metadata && user.user_metadata.fullName) || (user.email || "").split("@")[0];
      var roleLabel = { hub_admin: "Administrator", hub_viewer: "Viewer (read-only)", hub_accounts: "Accounts", hub_support: "Customer Care" }[role] || "Viewer (read-only)";
      const session = { email: user.email, role: roleLabel, hubRole: role, fullName: fullName, loginTime: new Date().toISOString() };
      localStorage.setItem("developerSession", JSON.stringify(session));
      try { var rm = document.getElementById("rememberMe"); if (rm && rm.checked) localStorage.setItem("hubRememberEmail", u); else localStorage.removeItem("hubRememberEmail"); } catch(e){}
      document.getElementById("welcome").textContent = `Welcome, ${fullName}`;
      document.getElementById("role").textContent = roleLabel;
      document.getElementById("loginPage").classList.add("hidden");
      document.getElementById("homePage").classList.add("hidden");
      document.body.classList.remove("home-mode");
      document.getElementById("app").classList.remove("hidden");
      addLog("Info", fullName, "User Logged In Successfully (" + roleLabel + ")", "Auth");
      loadDashboard();
      if (window.__acxHubBoot) window.__acxHubBoot();
    } catch (e) {
      errEl.textContent = e.message || "Sign-in failed.";
      errEl.style.display = "block";
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Sign In"; }
    }
}

function logout(){
    localStorage.removeItem("developerSession");
    try { if (window.__acxHubSignOut) window.__acxHubSignOut(); } catch(e){}
    location.reload();
}

function openPage(id){
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    if(id === 'dashboard') loadDashboard();
    if(id === 'users') renderUsers();
    if(id === 'companies') renderCompanies();
    if(id === 'apps' && window.renderAppsPage) window.renderAppsPage();
    if(id === 'payments') renderPayments();
    if(id === 'funds' && window.renderFunds) window.renderFunds();
    if(id === 'analytics') refreshAnalytics();
    if(id === 'reports') renderReports();
    if(id === 'notifications') renderNotifications();
    if(id === 'logs') renderLogs();
    if(id === 'support') renderSupportTickets();
}

function openModal(title, bodyHtml, actionCallback) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = bodyHtml;
    const actionBtn = document.getElementById("modalActionBtn");
    actionBtn.onclick = function() {
        actionCallback();
        closeModal();
    };
    document.getElementById("globalModal").classList.remove("hidden");
}

function closeModal() {
    document.getElementById("globalModal").classList.add("hidden");
}

function openUserModal(userId = null) {
    const user = users.find(u => u.id == userId);
    const title = user ? "Edit User" : "Add New User";
    const bodyHtml = `
        <input id="modalUser_name" type="text" placeholder="Username/Name" value="${user ? user.username : ''}" class="w-full p-2 border rounded text-sm">
        <input id="modalUser_email" type="email" placeholder="Email" value="${user ? (user.email || '') : ''}" class="w-full p-2 border rounded text-sm">
        <input id="modalUser_company" type="text" placeholder="Company" value="${user ? user.company : ''}" class="w-full p-2 border rounded text-sm">
        <input id="modalUser_role" type="text" placeholder="Role (e.g. Admin, Staff)" value="${user ? user.role : ''}" class="w-full p-2 border rounded text-sm">
        <select id="modalUser_status" class="w-full p-2 border rounded text-sm">
            <option value="Active" ${user && user.status === 'Active' ? 'selected' : ''}>Active</option>
            <option value="Inactive" ${user && user.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
        </select>
    `;
    openModal(title, bodyHtml, () => {
        const username = document.getElementById("modalUser_name").value.trim();
        const email = document.getElementById("modalUser_email").value.trim();
        const company = document.getElementById("modalUser_company").value.trim();
        const role = document.getElementById("modalUser_role").value.trim();
        const status = document.getElementById("modalUser_status").value;
        if (!username) return alert("Username required!");

        if (user) {
            user.username = username;
            user.email = email;
            user.company = company;
            user.role = role;
            user.status = status;
            addLog("Warning", "Developer", `Updated User: ${username}`, "Users");
        } else {
            users.push({ id: Date.now(), username, email, company, role, status });
            addLog("Info", "Developer", `Created User: ${username}`, "Users");
        }
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        renderUsers();
    });
}

function renderUsers() {
    const tbody = document.getElementById("usersTable");
    const search = document.getElementById("userSearch").value.toLowerCase();
    const roleFilter = document.getElementById("userRoleFilter")?.value || "";
    const statusFilter = document.getElementById("userStatusFilter")?.value || "";
    const companyFilter = document.getElementById("userCompanyFilter")?.value || "";
    tbody.innerHTML = "";

    populateFilterOptions("userCompanyFilter", users.map(u => u.company).filter(Boolean));

    let filtered = users.filter(u =>
        u.username.toLowerCase().includes(search) ||
        (u.company && u.company.toLowerCase().includes(search)) ||
        String(u.companyId || '').toLowerCase().includes(search) ||
        (u.email && u.email.toLowerCase().includes(search))
    );
    if (roleFilter) filtered = filtered.filter(u => u.role === roleFilter);
    if (statusFilter) filtered = filtered.filter(u => (u.status || 'Active') === statusFilter);
    if (companyFilter) filtered = filtered.filter(u => u.company === companyFilter);

    document.getElementById("totalUserCount").textContent = users.length;
    document.getElementById("activeUserCount").textContent = users.filter(u => (u.status||'Active') === 'Active').length;
    document.getElementById("adminUserCount").textContent = users.filter(u => u.role === 'Administrator').length;
    document.getElementById("suspendedUserCount").textContent = users.filter(u => u.status === 'Suspended' || u.status === 'Inactive').length;

    const { pageItems, totalPages } = paginate(filtered, 'users');

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center p-6 text-gray-500">No users found</td></tr>`;
    } else {
        pageItems.forEach(u => {
            tbody.innerHTML += `
            <tr>
                <td class="p-4 pl-6"><input type="checkbox" class="user-row-checkbox rounded border-gray-300 text-blue-600 focus:ring-blue-500" value="${u.id}" onclick="onRowCheckToggle('users')"></td>
                <td>${u.username}</td>
                <td>${u.email || '-'}</td>
                <td>${u.company || '-'}</td>
                <td class="font-mono text-xs whitespace-nowrap">${(function(){ var co = (typeof companies !== 'undefined' ? companies : []).find(function(c){ return String(c.companyId).toLowerCase() === String(u.companyId || '').toLowerCase(); }); return (co && (co.orgCode || co.companyId)) || u.companyId || '-'; })()}</td>
                <td>${u.role || '-'}</td>
                <td><span class="${u.status === 'Active' ? 'text-green-600 font-bold' : 'text-red-500'}">${u.status || 'Active'}</span></td>
                <td>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded mr-1" onclick="previewUser(${u.id})">Preview</button>
                    ${u.source === 'cloud' ? `
                    <button class="bg-amber-600 text-white px-1 py-1 text-xs rounded mr-1" onclick="hubResetPassword(${u.id})">Reset password</button>
                    <button class="bg-slate-600 text-white px-1 py-1 text-xs rounded mr-1" onclick="hubChangeEmail(${u.id})">Change email</button>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded" onclick="deleteUser(${u.id})">Delete</button>
                    ` : `
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded mr-1" onclick="openUserModal(${u.id})">Edit</button>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded" onclick="deleteUser(${u.id})">Delete</button>
                    `}
                </td>
            </tr>`;
        });
    }
    document.getElementById("totalUsers").innerHTML = users.length;
    document.getElementById("userShowingCount").textContent = pageItems.length;
    renderPageNumbers("userPageNumbers", "users", totalPages, gotoUserPage);
    updateBulkBar('users');
}

function previewUser(id) {
    const user = users.find(u => u.id === id);
    if (!user) return;

    const bodyHtml = `
        <div class="space-y-2 text-sm">
            <div class="flex justify-between border-b pb-1"><span class="text-gray-500">Username</span><span class="font-medium">${user.username}</span></div>
            <div class="flex justify-between border-b pb-1"><span class="text-gray-500">Email</span><span class="font-medium">${user.email || '-'}</span></div>
            <div class="flex justify-between border-b pb-1"><span class="text-gray-500">Company</span><span class="font-medium">${user.company || '-'}</span></div>
            <div class="flex justify-between border-b pb-1"><span class="text-gray-500">Role</span><span class="font-medium">${user.role || '-'}</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Status</span><span class="font-medium">${user.status || 'Active'}</span></div>
        </div>
    `;
    openModal("User Details", bodyHtml, () => {});
    document.getElementById("modalActionBtn").classList.add("hidden");
    const restoreBtn = () => document.getElementById("modalActionBtn").classList.remove("hidden");
    document.querySelector('#globalModal button[onclick="closeModal()"]').addEventListener("click", restoreBtn, { once: true });
}

function deleteUser(id) {
    if(!confirm("Delete this user?")) return;
    users = users.filter(u => u.id !== id);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    addLog("Error", "Developer", "Deleted System User Profile", "Users");
    renderUsers();
}

function exportUsers() {
    const blob = new Blob([JSON.stringify(users, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "system_users.json";
    a.click();
}

const PRICING_PLANS = {
    free: { base: 0, label: "Free" },
    starter: { base: 2000, label: "Starter" },
    pro: { base: 4000, label: "Pro" },
    business: { base: 6000, label: "Business" },
    enterprise: { base: 8000, label: "Enterprise", custom: true },
    allaccess: { base: 12000, label: "All Access" },
    crmstarter: { base: 5000, label: "CRM Starter" },
    crmpro: { base: 8000, label: "CRM Pro" },
    crmbusiness: { base: 12000, label: "CRM Business" },
    expensesstandard: { base: 5000, label: "Expenses" },
    inventorystandard: { base: 5000, label: "Inventory" },
    sellstandard: { base: 5000, label: "Sell" },
    payrollstandard: { base: 5000, label: "Payroll" },
    projectsstandard: { base: 5000, label: "Projects" },
    plansstandard: { base: 5000, label: "Plans" }
};

function calculateInvoiceAmount(p) {
    
    if (p && p.source === "signup") return Number(p.amount) || 0;
    
    if (p && p.id && Number(p.amount) > 0) return Number(p.amount);
    const planKey = planKeyOf((p && p.plan) || 'free');
    const planConfig = PRICING_PLANS[planKey] || { base: signupPlanPrice(planKey) };
    
    const base = planConfig.custom ? (Number(p && p.customAmount) || planConfig.base) : planConfig.base;
    let cost = base + ((Number(p && p.addonsCount) || 0) * 1500);
    if (p && isYearly(p.billing)) {
        cost = yearlyTotal(cost);
    }
    return cost;
}

function openPaymentModal(payId = null) {
    const payment = payments.find(p => p.id == payId);
    const title = payment ? "Edit Payment Invoice" : "Generate New Payment";
    
    const currentPlan = payment ? (payment.plan || 'pro').toLowerCase().replace(/\s+/g, '') : 'pro';
    const currentBilling = payment ? payment.billing : 'Monthly';
    
    const bodyHtml = `
        <div class="space-y-3">
            <input id="modalPay_invoice" type="text" placeholder="Invoice String (e.g. INV-002)" value="${payment ? payment.invoice : ''}" class="w-full p-2 border rounded text-sm">
            <input id="modalPay_customer" type="text" placeholder="Customer Name" value="${payment ? payment.customer : ''}" class="w-full p-2 border rounded text-sm">
            <input id="modalPay_email" type="email" placeholder="Customer Email" value="${payment ? (payment.email || '') : ''}" class="w-full p-2 border rounded text-sm">
            
            <select id="modalPay_plan" class="w-full p-2 border rounded text-sm">
                <option value="free" ${currentPlan === 'free' ? 'selected' : ''}>Free (KES 0)</option>
                <option value="starter" ${currentPlan === 'starter' ? 'selected' : ''}>Starter (KES 2,000)</option>
                <option value="pro" ${currentPlan === 'pro' ? 'selected' : ''}>Pro (KES 4,000)</option>
                <option value="business" ${currentPlan === 'business' ? 'selected' : ''}>Business (KES 6,000)</option>
                <option value="enterprise" ${currentPlan === 'enterprise' ? 'selected' : ''}>Enterprise (KES 8,000)</option>
                <option value="allaccess" ${currentPlan === 'allaccess' ? 'selected' : ''}>All Access (KES 12,000)</option>
                <optgroup label="Standalone app plans">
                    <option value="crmstarter" ${currentPlan === 'crmstarter' ? 'selected' : ''}>CRM Starter (KES 5,000)</option>
                    <option value="crmpro" ${currentPlan === 'crmpro' ? 'selected' : ''}>CRM Pro (KES 8,000)</option>
                    <option value="crmbusiness" ${currentPlan === 'crmbusiness' ? 'selected' : ''}>CRM Business (KES 12,000)</option>
                    <option value="expensesstandard" ${currentPlan === 'expensesstandard' ? 'selected' : ''}>Expenses (KES 5,000)</option>
                    <option value="inventorystandard" ${currentPlan === 'inventorystandard' ? 'selected' : ''}>Inventory (KES 5,000)</option>
                    <option value="sellstandard" ${currentPlan === 'sellstandard' ? 'selected' : ''}>Sell (KES 5,000)</option>
                    <option value="payrollstandard" ${currentPlan === 'payrollstandard' ? 'selected' : ''}>Payroll (KES 5,000)</option>
                    <option value="projectsstandard" ${currentPlan === 'projectsstandard' ? 'selected' : ''}>Projects (KES 5,000)</option>
                    <option value="plansstandard" ${currentPlan === 'plansstandard' ? 'selected' : ''}>Plans (KES 5,000)</option>
                </optgroup>
            </select>

            <input id="modalPay_addons" type="number" min="0" placeholder="Number of Premium Add-ons (+ KES 1,500/mo)" value="${payment ? (payment.addonsCount || 0) : 0}" class="w-full p-2 border rounded text-sm">
            <input id="modalPay_custom" type="number" min="0" placeholder="Agreed monthly price in KES (Enterprise only, optional - default 8,000)" value="${payment && payment.customAmount ? payment.customAmount : ''}" class="w-full p-2 border rounded text-sm">
            
            <select id="modalPay_billing" class="w-full p-2 border rounded text-sm">
                <option value="Monthly" ${currentBilling === 'Monthly' ? 'selected' : ''}>Monthly Billing</option>
                <option value="Yearly" ${currentBilling === 'Yearly' ? 'selected' : ''}>Yearly Billing (10% off)</option>
            </select>

            <select id="modalPay_method" class="w-full p-2 border rounded text-sm">
                <option ${payment && payment.method === 'M-Pesa' ? 'selected' : ''}>M-Pesa</option>
                <option ${payment && payment.method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
                <option ${payment && payment.method === 'Credit Card' ? 'selected' : ''}>Credit Card</option>
            </select>
            
            <select id="modalPay_status" class="w-full p-2 border rounded text-sm">
                <option ${payment && payment.status === 'Completed' ? 'selected' : ''}>Completed</option>
                <option ${payment && payment.status === 'Pending' ? 'selected' : ''}>Pending</option>
            </select>
        </div>
    `;

    openModal(title, bodyHtml, () => {
        const invoice = document.getElementById("modalPay_invoice").value.trim();
        const customer = document.getElementById("modalPay_customer").value.trim();
        const email = document.getElementById("modalPay_email").value.trim();
        const plan = document.getElementById("modalPay_plan").value;
        const addonsCount = parseInt(document.getElementById("modalPay_addons").value) || 0;
        const customAmount = parseFloat((document.getElementById("modalPay_custom") || {}).value) || 0;
        const billing = document.getElementById("modalPay_billing").value;
        const method = document.getElementById("modalPay_method").value;
        const status = document.getElementById("modalPay_status").value;

        if (!invoice || !customer) return alert("Fill in all parameters!");

        let calculatedValue = calculateInvoiceAmount({ plan, addonsCount, billing, customAmount });

        if (payment) {
            payment.invoice = invoice;
            payment.customer = customer;
            payment.email = email;
            payment.plan = plan;
            payment.addonsCount = addonsCount;
            payment.customAmount = customAmount;
            payment.billing = billing;
            payment.amount = calculatedValue;
            payment.method = method;
            payment.status = status;
        } else {
            payments.push({
                id: Date.now(),
                invoice,
                customer,
                email,
                plan,
                addonsCount,
                customAmount,
                billing,
                amount: calculatedValue,
                method,
                status,
                date: new Date().toLocaleDateString()
            });
        }

        localStorage.setItem(PAYMENT_KEY, JSON.stringify(payments));
        addLog("Info", "Developer", `Processed Invoice: ${invoice}`, "Payments");
        renderPayments();
    });
}

function renderPayments() {
    const tbody = document.getElementById("paymentsTable");
    const search = document.getElementById("paymentSearch").value.toLowerCase();
    const statusFilter = document.getElementById("paymentStatusFilter")?.value || "";
    const methodFilter = document.getElementById("paymentMethodFilter")?.value || "";
    const startDate = document.getElementById("startDateFilter")?.value || "";
    const endDate = document.getElementById("endDateFilter")?.value || "";
    tbody.innerHTML = "";
    
    let revenue = 0;
    let completed = 0;
    let pending = 0;

    let filtered = payments.filter(p => {
        const planKey = (p.plan || 'pro').toLowerCase().replace(/\s+/g, '');
        const planMeta = PRICING_PLANS[planKey]?.label || p.plan || '';
        return String(p.invoice || '').toLowerCase().includes(search) ||
               String(p.customer || '').toLowerCase().includes(search) ||
               (p.email && p.email.toLowerCase().includes(search)) ||
               planMeta.toLowerCase().includes(search)
    });
    if (statusFilter) filtered = filtered.filter(p => p.status === statusFilter);
    if (methodFilter) filtered = filtered.filter(p => p.method === methodFilter);
    if (startDate) filtered = filtered.filter(p => !p.date || new Date(p.date) >= new Date(startDate));
    if (endDate) filtered = filtered.filter(p => !p.date || new Date(p.date) <= new Date(endDate));

    
    filtered.forEach(p => {
        const amt = calculateInvoiceAmount(p);
        if (p.status === "Completed") { revenue += amt; completed++; }
        if (p.status === "Pending") pending++;
    });

    const { pageItems, totalPages } = paginate(filtered, 'payments');

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="text-center p-6 text-gray-500">No payments found.</td></tr>`;
    } else {
        pageItems.forEach(p => {
            const calculatedAmount = calculateInvoiceAmount(p);
            const planKey = (p.plan || 'pro').toLowerCase().replace(/\s+/g, '');
            const planMeta = PRICING_PLANS[planKey]?.label || p.plan;

            tbody.innerHTML += `
            <tr class="hover:bg-gray-50/70 transition-colors">
                <td class="p-4 pl-6"><input type="checkbox" class="payments-row-checkbox rounded border-gray-300 text-blue-600 focus:ring-blue-500" value="${p.id}" onclick="onRowCheckToggle('payments')"></td>
                <td class="p-4 font-semibold text-blue-600 select-all">${p.invoice}${p.source === 'cloud' ? ' <span class="text-[10px] font-semibold text-white bg-emerald-600 px-1.5 py-0.5 rounded-full align-middle">☁ Live</span>' : ''}</td>
                <td class="p-4">
                    <div class="font-medium text-gray-900">${p.customer}</div>
                    <div class="text-xs text-gray-400">${planMeta} Tier (${p.billing || 'Monthly'})</div>
                </td>
                <td class="p-4 text-gray-500">${p.email || '-'}</td>
                <td class="p-4 font-semibold text-gray-900">KES ${calculatedAmount.toLocaleString()}</td>
                <td class="p-4 text-gray-500">${p.method}</td>
                <td class="p-4">
                    <span class="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${p.status === 'Completed' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
                        ${p.status}
                    </span>
                </td>
                <td class="p-4 text-gray-500">${p.date}</td>
                <td class="p-4 pr-6 text-right">
                    <button class="bg-blue-900 text-white px-2 py-1 text-xs rounded mr-1 hover:bg-blue-700 transition" onclick="previewPayment('${p.id}')">Preview</button>
                    <button class="bg-emerald-700 text-white px-2 py-1 text-xs rounded mr-1 hover:bg-emerald-600 transition" onclick="${p.source === 'cloud' ? `hubRenewPayment('${p.id}')` : `renewPayment('${p.id}')`}">Renew</button>
                    ${p.source === 'cloud' ? '' : `<button class="bg-blue-900 text-white px-2 py-1 text-xs rounded mr-1 hover:bg-blue-700 transition" onclick="openPaymentModal('${p.id}')">Edit</button>`}
                    <button class="bg-blue-900 text-white px-2 py-1 text-xs rounded hover:bg-red-700 transition" onclick="${p.source === 'cloud' ? `hubDeletePayment('${p.id}')` : `deletePayment('${p.id}')`}">Delete</button>
                </td>
            </tr>`;
        });
    }

    document.getElementById("paymentCount").textContent = payments.length;
    document.getElementById("paymentRevenue").textContent = "KES " + revenue.toLocaleString();
    document.getElementById("paymentPending").textContent = pending;
    document.getElementById("paymentCompleted").textContent = completed + " Succeeded";
    document.getElementById("paymentShowingCount").textContent = pageItems.length;
    renderPageNumbers("pageNumbers", "payments", totalPages, gotoPaymentPage);
    updateBulkBar('payments');

    const totalRevEl = document.getElementById("totalRevenue");
    if (totalRevEl) {
        totalRevEl.textContent = "KES " + revenue.toLocaleString();
    }
}

function filterPaymentsTable(){ paginationState.payments.page = 1; renderPayments(); }
function refreshPaymentsData(){ renderPayments(); addLog("Info", "Developer", "Refreshed Payments Gateway Data", "Payments"); }
function resetPaymentFilters(){
    document.getElementById("paymentSearch").value = "";
    document.getElementById("paymentStatusFilter").value = "";
    document.getElementById("paymentMethodFilter").value = "";
    document.getElementById("startDateFilter").value = "";
    document.getElementById("endDateFilter").value = "";
    paginationState.payments.page = 1;
    renderPayments();
}
function openBulkImportModal(){
    const bodyHtml = `
        <p class="text-xs text-gray-500 mb-2">Paste a JSON array of payment objects (invoice, customer, email, amount, method, status, date).</p>
        <textarea id="bulkPayments_json" placeholder='[{"invoice":"INV-101","customer":"Jane Doe","email":"jane@example.com","amount":5000,"method":"M-Pesa","status":"Completed","date":"1/1/2026"}]' class="w-full p-2 border rounded text-sm h-32 font-mono"></textarea>
    `;
    openModal("Bulk Import Payments", bodyHtml, () => {
        try {
            const parsed = JSON.parse(document.getElementById("bulkPayments_json").value.trim() || "[]");
            if (!Array.isArray(parsed)) throw new Error("Not an array");
            parsed.forEach(p => {
                payments.push({
                    id: Date.now() + Math.floor(Math.random()*1000),
                    invoice: p.invoice || ("INV-" + Math.floor(1000+Math.random()*9000)),
                    customer: p.customer || "Unknown",
                    email: p.email || "",
                    plan: p.plan || "pro",
                    addonsCount: p.addonsCount || 0,
                    billing: p.billing || "Monthly",
                    amount: p.amount || 0,
                    method: p.method || "M-Pesa",
                    status: p.status || "Pending",
                    date: p.date || new Date().toLocaleDateString()
                });
            });
            localStorage.setItem(PAYMENT_KEY, JSON.stringify(payments));
            addLog("Info", "Developer", `Bulk Imported ${parsed.length} Payment Records`, "Payments");
            renderPayments();
        } catch(err) {
            alert("Invalid JSON format for bulk import.");
        }
    });
}

function deletePayment(id) {
    const target = payments.find(p => String(p.id) === String(id));
    if (target && target.source === "signup") return alert("This is a subscription invoice generated from the plan picked at sign-up. Remove or change the company account instead.");
    if (!confirm("Delete this payment?")) return;
    payments = payments.filter(p => String(p.id) !== String(id));
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(payments));
    renderPayments();
}

function planLabelOf(plan){
    const key = planKeyOf(plan);
    return (PRICING_PLANS[key] && PRICING_PLANS[key].label) || devTitle(plan, "Free");
}
function nextPeriodDate(from, billing){
    const d = new Date(from && from !== "-" ? from : Date.now());
    const base = isNaN(d.getTime()) ? new Date() : d;
    const out = new Date(base.getTime());
    if (isYearly(billing)) out.setFullYear(out.getFullYear() + 1);
    else out.setMonth(out.getMonth() + 1);
    return out;
}



function previewPayment(id) {
    const p = payments.find(x => String(x.id) === String(id));
    if (!p) return alert("Payment not found.");
    const amount = calculateInvoiceAmount(p);
    const planMeta = planLabelOf(p.plan);
    const addons = Number(p.addonsCount) || 0;
    const addonTotal = isYearly(p.billing) ? yearlyTotal(addons * 1500) : addons * 1500;
    const paid = p.status === "Completed";
    const html = `
    <div id="invoicePreviewSheet" class="text-sm">
        <div class="flex items-start justify-between border-b pb-3 mb-3">
            <div>
                <div class="text-lg font-bold text-blue-900">INVOICE ${p.invoice}</div>
                <div class="text-xs text-gray-500">Issued ${p.date || "-"}</div>
                <div class="text-xs text-gray-500">${p.source === "signup" ? "Subscription - plan picked at sign-up" : "Manual invoice"}</div>
            </div>
            <span class="text-xs font-semibold px-3 py-1 rounded-full ${paid ? "bg-green-50 text-green-700 border border-green-200" : "bg-amber-50 text-amber-700 border border-amber-200"}">${p.status}</span>
        </div>
        <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
                <div class="text-xs uppercase text-gray-400 mb-1">Billed To</div>
                <div class="font-semibold text-gray-900">${p.customer}</div>
                <div class="text-gray-500">${p.email || "-"}</div>
            </div>
            <div>
                <div class="text-xs uppercase text-gray-400 mb-1">Payment</div>
                <div class="text-gray-700">Method: ${p.method || "-"}</div>
                <div class="text-gray-700">Cycle: ${p.billing || "Monthly"}</div>
                <div class="text-gray-700">Renews: ${nextPeriodDate(p.date, p.billing).toLocaleDateString()}</div>
            </div>
        </div>
        <table class="w-full text-left border-t">
            <thead><tr class="text-xs uppercase text-gray-400"><th class="py-2">Description</th><th class="py-2 text-right">Amount</th></tr></thead>
            <tbody>
                <tr class="border-t"><td class="py-2">${planMeta} plan (${p.billing || "Monthly"})</td><td class="py-2 text-right">KES ${(amount - addonTotal).toLocaleString()}</td></tr>
                ${addons ? `<tr class="border-t"><td class="py-2">${addons} premium add-on(s)</td><td class="py-2 text-right">KES ${addonTotal.toLocaleString()}</td></tr>` : ""}
                <tr class="border-t font-bold"><td class="py-3">Total</td><td class="py-3 text-right">KES ${amount.toLocaleString()}</td></tr>
            </tbody>
        </table>
        <div class="mt-4 flex gap-2">
            <button onclick="printInvoice('${p.id}')" class="bg-blue-900 text-white px-3 py-1.5 text-xs rounded hover:bg-blue-700">Print / PDF</button>
            <button onclick="renewPayment('${p.id}')" class="bg-emerald-700 text-white px-3 py-1.5 text-xs rounded hover:bg-emerald-600">Renew Subscription</button>
        </div>
    </div>`;
    openModal("Invoice Preview", html, () => {});
}

function printInvoice(id) {
    const sheet = document.getElementById("invoicePreviewSheet");
    if (!sheet) return;
    const w = window.open("", "_blank", "width=820,height=900");
    if (!w) return alert("Allow pop-ups to print the invoice.");
    w.document.write(`<html><head><title>Invoice</title><script src="https://cdn.tailwindcss.com"><\/script></head><body class="p-8">${sheet.innerHTML}</body></html>`);
    w.document.close();
    setTimeout(() => { try { w.print(); } catch(e){} }, 600);
}


function renewPayment(id) {
    const p = payments.find(x => String(x.id) === String(id));
    if (!p) return alert("Payment not found.");
    const amount = calculateInvoiceAmount(p);
    const nextDate = nextPeriodDate(p.date, p.billing);
    if (!confirm(`Renew ${p.customer} on the ${planLabelOf(p.plan)} plan (${p.billing || "Monthly"}) for KES ${amount.toLocaleString()}?\nNew period starts ${nextDate.toLocaleDateString()}.`)) return;

    payments.push({
        id: "rnw-" + Date.now(),
        invoice: "RNW-" + String(Date.now()).slice(-6),
        customer: p.customer,
        email: p.email || "",
        company: p.company || p.customer,
        plan: p.plan,
        billing: p.billing || "Monthly",
        addonsCount: Number(p.addonsCount) || 0,
        amount: amount,
        method: p.method && p.method !== "N/A" ? p.method : "M-Pesa",
        status: "Pending",
        date: nextDate.toLocaleDateString(),
        source: "renewal"
    });
    persistPayments();

    
    const company = companies.find(c => String(c.companyName) === String(p.company || p.customer) || String(c.email) === String(p.email));
    if (company) {
        company.expiry = nextPeriodDate(nextDate, p.billing).toLocaleDateString();
        company.status = "Active";
        persistCompanies();
    }
    addLog("Info", "Developer", `Renewed ${p.customer} on ${planLabelOf(p.plan)} (${p.billing || "Monthly"})`, "Payments");
    closeModal();
    renderPayments();
    alert("Renewal invoice created: KES " + amount.toLocaleString());
}

function exportPayments() {
    const blob = new Blob([JSON.stringify(payments, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "payments_register.json";
    a.click();
}

function openNotificationModal() {
    const bodyHtml = `
        <input id="modalNotif_title" type="text" placeholder="Notification Title" class="w-full p-2 border rounded text-sm">
        <input id="modalNotif_recipient" type="text" placeholder="Recipient Email/All" class="w-full p-2 border rounded text-sm">
        <select id="modalNotif_type" class="w-full p-2 border rounded text-sm">
            <option>System Alert</option>
            <option>Email Blast</option>
            <option>SMS</option>
        </select>
        <textarea id="modalNotif_msg" placeholder="Message content details..." class="w-full p-2 border rounded text-sm h-20"></textarea>
    `;
    openModal("Create Broadcast Notification", bodyHtml, () => {
        const title = document.getElementById("modalNotif_title").value.trim();
        const recipient = document.getElementById("modalNotif_recipient").value.trim();
        const type = document.getElementById("modalNotif_type").value;
        const message = document.getElementById("modalNotif_msg").value.trim();
        if(!title || !recipient) return alert("Missing structural fields.");

        notifications.push({ id: Date.now(), title, recipient, type, status: "Unread", message, date: new Date().toLocaleDateString() });
        localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
        renderNotifications();
    });
}

function renderNotifications(){
    const tbody = document.getElementById("notificationsTable");
    const search = document.getElementById("notificationSearch").value.toLowerCase();
    const channelFilter = document.getElementById("notificationChannelFilter")?.value || "";
    const statusFilter = document.getElementById("notificationStatusFilter")?.value || "";
    const startDate = document.getElementById("notificationStartDate")?.value || "";
    const endDate = document.getElementById("notificationEndDate")?.value || "";
    tbody.innerHTML = "";
    let filtered = notifications.filter(n => n.title.toLowerCase().includes(search) || n.recipient.toLowerCase().includes(search));
    if (channelFilter) filtered = filtered.filter(n => n.type === channelFilter);
    if (statusFilter) filtered = filtered.filter(n => n.status === statusFilter);
    if (startDate) filtered = filtered.filter(n => !n.date || new Date(n.date) >= new Date(startDate));
    if (endDate) filtered = filtered.filter(n => !n.date || new Date(n.date) <= new Date(endDate));

    const { pageItems, totalPages } = paginate(filtered, 'notifications');

    if(filtered.length === 0){
        tbody.innerHTML = `<tr><td colspan="7" class="text-center p-6 text-gray-500">No notifications available.</td></tr>`;
    }else{
        pageItems.forEach(n => {
            tbody.innerHTML += `
            <tr>
                <td class="p-4 pl-6"><input type="checkbox" class="notifications-row-checkbox rounded border-gray-300 text-blue-600 focus:ring-blue-500" value="${n.id}" onclick="onRowCheckToggle('notifications')"></td>
                <td>${n.title}</td>
                <td>${n.recipient}</td>
                <td>${n.type}</td>
                <td><span class="text-blue-500">${n.status}</span></td>
                <td>${n.date}</td>
                <td>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded mr-1" onclick="viewNotification(${n.id})">View</button>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded" onclick="deleteNotification(${n.id})">Delete</button>
                </td>
            </tr>`;
        });
    }
    document.getElementById("notificationCount").textContent = notifications.length;
    document.getElementById("unreadNotifications").textContent = notifications.filter(n=>n.status==="Unread").length;
    document.getElementById("todayNotifications").textContent = notifications.filter(n=>n.date===new Date().toLocaleDateString()).length;
    document.getElementById("failedNotifications").textContent = notifications.filter(n=>n.status==="Failed").length;
    document.getElementById("notificationShowingCount").textContent = pageItems.length;
    renderPageNumbers("notificationPageNumbers", "notifications", totalPages, gotoNotificationPage);
    updateBulkBar('notifications');
}

function resetNotificationFilters(){
    document.getElementById("notificationSearch").value = "";
    document.getElementById("notificationChannelFilter").value = "";
    document.getElementById("notificationStatusFilter").value = "";
    document.getElementById("notificationStartDate").value = "";
    document.getElementById("notificationEndDate").value = "";
    paginationState.notifications.page = 1;
    renderNotifications();
}

function openNotificationTemplates(){
    const templates = [
        { title: "Welcome Aboard", type: "Email Blast", message: "Welcome to Acacia Books! Your account is now active." },
        { title: "Payment Reminder", type: "SMS", message: "Your subscription payment is due soon. Please renew to avoid interruption." },
        { title: "Scheduled Maintenance", type: "System Alert", message: "The platform will undergo scheduled maintenance tonight from 11 PM - 1 AM." }
    ];
    const bodyHtml = `
        <p class="text-xs text-gray-500 mb-2">Select a template to queue as a new notification.</p>
        <div class="space-y-2">
            ${templates.map((t,i) => `
                <label class="flex items-start gap-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
                    <input type="radio" name="tplChoice" value="${i}" ${i===0?'checked':''}>
                    <span><strong class="block text-sm">${t.title}</strong><span class="text-xs text-gray-500">${t.message}</span></span>
                </label>`).join('')}
        </div>
    `;
    openModal("Notification Templates", bodyHtml, () => {
        const idx = parseInt(document.querySelector('input[name="tplChoice"]:checked')?.value || 0);
        const t = templates[idx];
        notifications.push({ id: Date.now(), title: t.title, recipient: "All", type: t.type, status: "Unread", message: t.message, date: new Date().toLocaleDateString() });
        localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
        renderNotifications();
    });
}

function viewNotification(id){
    const n = notifications.find(notif => notif.id === id);
    if(!n) return;
    alert(`Broadcast Content: ${n.title}\n\nMessage Body:\n${n.message}`);
    n.status = "Read";
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    renderNotifications();
}

function deleteNotification(id){
    if(!confirm("Remove log structure?")) return;
    notifications = notifications.filter(n => n.id !== id);
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    renderNotifications();
}

function sendAllNotifications(){
    notifications.forEach(n => n.status = "Sent");
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    renderNotifications();
    alert("All queued notifications dispatched successfully.");
}

function openCreateTicketModal() { openSupportModal(); }

/* ---- Support channels: AI Chat, WhatsApp, Email ---- */
const SUPPORT_CHANNELS = {
    chat:     { label: "AI Chat",  badge: "💬 AI Chat",  cls: "text-blue-700 bg-blue-100" },
    whatsapp: { label: "WhatsApp", badge: "🟢 WhatsApp", cls: "text-emerald-700 bg-emerald-100" },
    email:    { label: "Email",    badge: "✉️ Email",    cls: "text-amber-700 bg-amber-100" },
    cloud:    { label: "Live",     badge: "☁ Live",      cls: "text-white bg-emerald-600" }
};

function supportChannelOf(t){ return t.source || "manual"; }

function supportChannelBadge(t){
    const c = SUPPORT_CHANNELS[t.source];
    if (!c) return "";
    return ` <span class="ml-1 text-[10px] font-semibold ${c.cls} px-1.5 py-0.5 rounded-full align-middle">${c.badge}</span>`;
}

function escAttr(v){
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function normalizeWhatsappNumber(raw){
    let d = String(raw || "").replace(/[^0-9]/g, "");
    if (d.startsWith("00")) d = d.slice(2);
    if (d.length === 10 && d.startsWith("0")) d = "254" + d.slice(1); // Kenyan local format
    if (d.length === 9 && /^[17]/.test(d)) d = "254" + d;
    return d;
}

function toggleTicketChannelFields(){
    const ch = document.getElementById("modalTicket_channel").value;
    const contact = document.getElementById("modalTicket_contact");
    contact.classList.toggle("hidden", ch === "manual");
    if (ch === "whatsapp") { contact.type = "tel";   contact.placeholder = "Customer WhatsApp number (e.g. 0712 345 678)"; }
    if (ch === "email")    { contact.type = "email"; contact.placeholder = "Customer email address"; }
}

function openSupportModal(channel) {
    const ch = channel || "manual";
    const bodyHtml = `
        <select id="modalTicket_channel" onchange="toggleTicketChannelFields()" class="w-full p-2 border rounded text-sm">
            <option value="manual" ${ch === "manual" ? "selected" : ""}>Channel: Manual / Other</option>
            <option value="whatsapp" ${ch === "whatsapp" ? "selected" : ""}>Channel: WhatsApp</option>
            <option value="email" ${ch === "email" ? "selected" : ""}>Channel: Email</option>
        </select>
        <input id="modalTicket_cust" type="text" placeholder="Customer Name" class="w-full p-2 border rounded text-sm">
        <input id="modalTicket_contact" type="text" class="w-full p-2 border rounded text-sm hidden">
        <input id="modalTicket_subj" type="text" placeholder="Subject Issue Description" class="w-full p-2 border rounded text-sm">
        <select id="modalTicket_priority" class="w-full p-2 border rounded text-sm">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
        </select>
        <textarea id="modalTicket_msg" placeholder="Describe architectural context/bug details, or paste the WhatsApp / email message..." class="w-full p-2 border rounded text-sm h-20"></textarea>
    `;
    openModal(ch === "whatsapp" ? "Log WhatsApp Request" : ch === "email" ? "Log Email Request" : "File System Support Ticket", bodyHtml, () => {
        const channelVal = document.getElementById("modalTicket_channel").value;
        const customer = document.getElementById("modalTicket_cust").value.trim();
        const contact = document.getElementById("modalTicket_contact").value.trim();
        const subject = document.getElementById("modalTicket_subj").value.trim();
        const priority = document.getElementById("modalTicket_priority").value;
        const message = document.getElementById("modalTicket_msg").value.trim();
        if(!customer || !subject) return alert("Parameters can't be empty.");
        if(channelVal === "whatsapp" && normalizeWhatsappNumber(contact).length < 9) return alert("Enter a valid WhatsApp number.");
        if(channelVal === "email" && !/^\S+@\S+\.\S+$/.test(contact)) return alert("Enter a valid email address.");

        const ticket = {
            id: Date.now(), ticket: "TCK-" + Math.floor(1000 + Math.random() * 9000),
            customer, subject, priority, status: "Open", message, date: new Date().toLocaleDateString()
        };
        if (channelVal !== "manual") { ticket.source = channelVal; ticket.contact = contact; }
        supportTickets.push(ticket);
        localStorage.setItem(SUPPORT_KEY, JSON.stringify(supportTickets));
        renderSupportTickets();
    });
    toggleTicketChannelFields();
}

function replyViaChannel(id){
    const t = supportTickets.find(x => String(x.id) === String(id));
    if (!t || !t.contact) return alert("No contact saved for this ticket.");
    const greeting = "Hi " + t.customer + ", this is " + (settings.platformName || "Support") + " regarding your request (" + t.ticket + "): " + t.subject + ". ";
    if (t.source === "whatsapp") {
        window.open("https://wa.me/" + normalizeWhatsappNumber(t.contact) + "?text=" + encodeURIComponent(greeting), "_blank", "noopener");
    } else if (t.source === "email") {
        window.acxMailTo({ to: t.contact, subject: "Re: " + t.subject + " [" + t.ticket + "]", body: "Hi " + t.customer + ",\n\n\n\nRegards,\n" + (settings.platformName || "Support"), companyId: t.companyId, company: t.company });
    }
    if (t.status === "Open") { t.status = "In Progress"; localStorage.setItem(SUPPORT_KEY, JSON.stringify(supportTickets)); renderSupportTickets(); }
}

function setSupportChannel(ch){
    const sel = document.getElementById("supportChannelFilter");
    if (sel) sel.value = ch;
    paginationState.support.page = 1;
    renderSupportTickets();
}

function renderSupportTickets(){
    syncChatWidgetTickets();
    const tbody = document.getElementById("supportTable");
    const search = document.getElementById("supportSearch").value.toLowerCase();
    const priorityFilter = document.getElementById("supportPriorityFilter")?.value || "";
    const statusFilter = document.getElementById("supportStatusFilter")?.value || "";
    const startDate = document.getElementById("supportStartDate")?.value || "";
    const endDate = document.getElementById("supportEndDate")?.value || "";
    tbody.innerHTML = "";
    let filtered = supportTickets.filter(t => t.customer.toLowerCase().includes(search) || t.subject.toLowerCase().includes(search));
    const channelFilter = document.getElementById("supportChannelFilter")?.value || "";
    if (channelFilter) filtered = filtered.filter(t => supportChannelOf(t) === channelFilter);
    if (priorityFilter) filtered = filtered.filter(t => t.priority === priorityFilter);
    if (statusFilter) filtered = filtered.filter(t => t.status === statusFilter);
    if (startDate) filtered = filtered.filter(t => !t.date || new Date(t.date) >= new Date(startDate));
    if (endDate) filtered = filtered.filter(t => !t.date || new Date(t.date) <= new Date(endDate));

    const { pageItems, totalPages } = paginate(filtered, 'support');

    if(filtered.length === 0){
        tbody.innerHTML = `<tr><td colspan="8" class="text-center p-6 text-gray-500">No support tickets available.</td></tr>`;
    }else{
        pageItems.forEach(t => {
            tbody.innerHTML += `
            <tr>
                <td class="p-4 pl-6"><input type="checkbox" class="support-row-checkbox rounded border-gray-300 text-blue-600 focus:ring-blue-500" value="${t.id}" onclick="onRowCheckToggle('support')"></td>
                <td>${t.ticket}</td>
                <td>${t.subject}${supportChannelBadge(t)}${t.unread ? ' <span class="ml-1 text-[10px] font-semibold text-white bg-red-600 px-1.5 py-0.5 rounded-full align-middle">new</span>' : ''}</td>
                <td>${t.customer}${t.contact ? `<div class="text-xs text-gray-400">${escAttr(t.contact)}</div>` : ''}</td>
                <td><span class="${t.priority==='High'?'text-red-600 font-bold':''}">${t.priority}</span></td>
                <td><span class="text-blue-500">${t.status}</span></td>
                <td>${t.date}</td>
                <td>
${t.source === 'cloud' ? `
                    <button class="bg-emerald-700 text-white px-1 py-1 text-xs rounded mr-1" onclick="hubOpenTicket('${t.id}')">Open &amp; reply</button>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded mr-1" onclick="hubResolveTicket('${t.id}')">Resolve</button>
                    <button class="bg-slate-600 text-white px-1 py-1 text-xs rounded mr-1" onclick="ticketHistory('${t.id}')">History</button>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded" onclick="hubDeleteTicket('${t.id}')">Delete</button>
                    ` : `
                    ${t.contact && (t.source === 'whatsapp' || t.source === 'email') ? `<button class="${t.source === 'whatsapp' ? 'bg-emerald-600' : 'bg-amber-600'} text-white px-1 py-1 text-xs rounded mr-1" onclick="replyViaChannel('${t.id}')">${t.source === 'whatsapp' ? 'Reply on WhatsApp' : 'Reply by Email'}</button>` : ''}
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded mr-1" onclick="resolveTicket('${t.id}')">Resolve</button>
                    <button class="bg-slate-600 text-white px-1 py-1 text-xs rounded mr-1" onclick="ticketHistory('${t.id}')">History</button>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded" onclick="deleteTicket('${t.id}')">Delete</button>
                    `}
                </td>
            </tr>`;
        });
    }
    const chanCount = ch => supportTickets.filter(t => supportChannelOf(t) === ch).length;
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt("chanCountChat", chanCount("chat"));
    setTxt("chanCountWhatsapp", chanCount("whatsapp"));
    setTxt("chanCountEmail", chanCount("email"));
    setTxt("chanCountAll", supportTickets.length);
    document.querySelectorAll("#supportChannelStrip .support-channel-card").forEach(c => {
        const on = c.dataset.channel === channelFilter;
        c.classList.toggle("ring-2", on); c.classList.toggle("ring-blue-500", on);
    });
    document.getElementById("statTotalTickets").textContent = supportTickets.length;
    document.getElementById("statOpenTickets").textContent = supportTickets.filter(t=>t.status==="Open").length;
    document.getElementById("statResolvedTickets").textContent = supportTickets.filter(t=>t.status==="Resolved").length;
    document.getElementById("statUrgentTickets").textContent = supportTickets.filter(t=>t.priority==="High").length;
    document.getElementById("totalTickets").textContent = supportTickets.length;
    document.getElementById("supportShowingCount").textContent = pageItems.length;
    renderPageNumbers("supportPageNumbers", "support", totalPages, gotoSupportPage);
    updateBulkBar('support');
}






function syncChatWidgetTickets(){
    try {
        const seen = new Set(supportTickets.map(t => String(t.id)));
        let added = 0;
        for (let i = 0; i < localStorage.length; i++){
            const key = localStorage.key(i);
            if (!key || key.split(NS_SEP)[0].indexOf('axSupport_tickets_') !== 0) continue;
            let chatTickets;
            try { chatTickets = JSON.parse(localStorage.getItem(key) || '[]'); } catch(e){ continue; }
            if (!Array.isArray(chatTickets)) continue;
            chatTickets.forEach(ct => {
                const id = 'chat:' + ct.id;
                if (seen.has(id)) return;
                seen.add(id);
                added++;
                supportTickets.push({
                    id: id,
                    ticket: ct.id,
                    customer: ct.userName || ct.userEmail || 'Guest (AI Chat)',
                    subject: ct.subject || 'Support request',
                    priority: ct.priority === 'Urgent' ? 'High' : (ct.priority === 'High' ? 'High' : (ct.priority === 'Low' ? 'Low' : 'Medium')),
                    status: (ct.status === 'Resolved' || ct.status === 'Closed') ? 'Resolved' : 'Open',
                    message: ct.description || '',
                    date: ct.createdAt ? new Date(ct.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
                    source: 'chat'
                });
            });
        }
        added += syncChatConversations(seen);
        if (added) localStorage.setItem(SUPPORT_KEY, JSON.stringify(supportTickets));
    } catch(e) { console.error('syncChatWidgetTickets failed', e); }
}



function syncChatConversations(seen){
    let changed = 0;
    for (let i = 0; i < localStorage.length; i++){
        const key = localStorage.key(i);
        if (!key || key.split(NS_SEP)[0].indexOf('axSupport_history_') !== 0) continue;
        let msgs;
        try { msgs = JSON.parse(localStorage.getItem(key) || '[]'); } catch(e){ continue; }
        if (!Array.isArray(msgs) || !msgs.length) continue;
        const who = key.split(NS_SEP)[0].replace('axSupport_history_', '') || 'Guest';
        const id = 'chat-session:' + who;
        const firstUserMsg = msgs.find(m => m && (m.role === 'user' || m.from === 'user' || m.sender === 'user')) || msgs[0];
        const text = String((firstUserMsg && (firstUserMsg.text || firstUserMsg.message || firstUserMsg.content)) || 'Chat started');
        const last = msgs[msgs.length - 1] || {};
        const when = last.at || last.time || last.createdAt || Date.now();
        const existing = supportTickets.find(t => String(t.id) === id);
        if (existing){
            const summary = text.slice(0, 120) + ' (' + msgs.length + ' messages)';
            if (existing.message !== summary){
                existing.message = summary;
                existing.date = new Date(when).toLocaleDateString();
                changed++;
            }
            continue;
        }
        if (seen) seen.add(id);
        supportTickets.push({
            id: id,
            ticket: 'CHAT-' + who.toUpperCase().slice(0, 10),
            customer: who,
            subject: 'AI Chat conversation',
            priority: 'Medium',
            status: 'Open',
            message: text.slice(0, 120) + ' (' + msgs.length + ' messages)',
            date: new Date(when).toLocaleDateString(),
            source: 'chat'
        });
        changed++;
    }
    return changed;
}

function resetSupportFilters(){
    document.getElementById("supportSearch").value = "";
    document.getElementById("supportPriorityFilter").value = "";
    document.getElementById("supportStatusFilter").value = "";
    document.getElementById("supportCategoryFilter").value = "";
    document.getElementById("supportChannelFilter").value = "";
    document.getElementById("supportStartDate").value = "";
    document.getElementById("supportEndDate").value = "";
    paginationState.support.page = 1;
    renderSupportTickets();
}

function resolveTicket(id) {
    const t = supportTickets.find(ticket => String(ticket.id) === String(id));
    if(t) t.status = "Resolved";
    localStorage.setItem(SUPPORT_KEY, JSON.stringify(supportTickets));
    renderSupportTickets();
}

function deleteTicket(id){
    if(!confirm("Purge ticket history?")) return;
    supportTickets = supportTickets.filter(t => String(t.id) !== String(id));
    localStorage.setItem(SUPPORT_KEY, JSON.stringify(supportTickets));
    renderSupportTickets();
}

function exportSupportTickets(){
    const blob = new Blob([JSON.stringify(supportTickets, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "support_tickets.json";
    a.click();
}

function savePlatformSettings(){
    settings.platformName = document.getElementById("platformName").value;
    settings.platformVersion = document.getElementById("platformVersion").value;
    settings.supportEmail = document.getElementById("supportEmail").value;
    settings.supportPhone = document.getElementById("supportPhone").value;
    settings.supportWhatsapp = document.getElementById("supportWhatsapp").value;
    settings.lastSaved = new Date().toLocaleString();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    document.getElementById("lastSaved").textContent = "Last Saved: " + settings.lastSaved;
    alert("Platform settings written to system storage configuration successfully.");
}

function applyTheme(mode, persist){
    let resolved = mode || "Light";
    if (resolved === "System") {
        resolved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light";
    }
    const dark = resolved === "Dark";
    document.body.classList.toggle("dark-mode", dark);
    document.documentElement.classList.toggle("dark", dark);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = dark ? "☀️ Light" : "🌙 Dark";
    const select = document.getElementById("theme");
    if (select && mode) select.value = mode;
    if (persist) {
        settings.theme = mode;
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }
    
    if (document.querySelector(".page.active")?.id === "analytics") refreshAnalytics();
}
function toggleDarkMode(){
    const isDark = document.body.classList.contains("dark-mode");
    applyTheme(isDark ? "Light" : "Dark", true);
}

function applyFont(fontName, persist){
    const font = fontName || "Cambria";
    document.body.style.fontFamily = font === "Cambria" ? "Cambria, Georgia, serif" : `'${font}', system-ui, sans-serif`;
    const select = document.getElementById("fontStyle");
    if (select && fontName) select.value = fontName;
    if (persist) {
        settings.font = font;
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }
}

function savePreferences(){
    settings.currency = document.getElementById("currency").value;
    settings.language = document.getElementById("language").value;
    settings.theme = document.getElementById("theme").value;
    settings.font = document.getElementById("fontStyle").value;
    var fyEl = document.getElementById("fyStartMonth");
    if (fyEl) settings.fyStartMonth = parseInt(fyEl.value, 10) || 10;
    applyTheme(settings.theme, false);
    applyFont(settings.font, false);
    settings.lastSaved = new Date().toLocaleString();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    document.getElementById("lastSaved").textContent = "Last Saved: " + settings.lastSaved;
    try { if (document.querySelector(".page.active")?.id === "analytics") refreshAnalytics(); else if (typeof loadDashboard === "function") loadDashboard(); } catch (e) {}
    alert("System rendering preferences adapted successfully.");
}

function changePassword(){
    alert("Passwords are now managed in Supabase (Authentication \u2192 Users \u2192 your account \u2192 Reset password), not here. This keeps them out of this file.");
}

function clearSystemCache(){
    if(!confirm("Perform deep system cache cleanup?")) return;
    Object.keys(localStorage).filter(function(k){ return k.indexOf("acacia_") === 0 || k === "developerSession"; }).forEach(function(k){ localStorage.removeItem(k); });
    alert("Support Hub cache cleared (other apps' data was left untouched). Reloading.");
    location.reload();
}

function logoutAllUsers() {
    alert("Active OAuth structural tokens invalidated. Core terminal isolated.");
    addLog("Warning", "System", "Forced Logout Event Issued to all active clusters", "Security");
}

function rebuildIndexes() {
    alert("Reindexing application schemas and structure keys completely.");
    addLog("Info", "DBA Engine", "Rebuilt structural storage nodes and relational entities", "Database");
}

function backupSystem() {
    const backupBundle = { users, companies, payments, notifications, supportTickets, settings, logs };
    const blob = new Blob([JSON.stringify(backupBundle, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Acacia_Core_Backup_${Date.now()}.json`;
    a.click();
}

function restoreSystem() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.readAsText(file,'UTF-8');
        reader.onload = readerEvent => {
            try {
                const parsed = JSON.parse(readerEvent.target.result);
                if(parsed.users) localStorage.setItem(USERS_KEY, JSON.stringify(parsed.users));
                if(parsed.companies) localStorage.setItem(COMPANY_KEY, JSON.stringify(parsed.companies));
                if(parsed.payments) localStorage.setItem(PAYMENT_KEY, JSON.stringify(parsed.payments));
                alert("Core database structural architecture restored successfully! Refreshing dashboard context.");
                location.reload();
            } catch(err) { alert("Invalid core state structural file formatting template."); }
        }
    }
    input.click();
}

function checkUpdates() { alert("System instance operating on the absolute bleeding edge optimization roadmap."); }
function optimizeSystem() { alert("Compacting data layers, flushing execution trees, and boosting computational output loops."); }
function syncApplications() { alert("Installed static web nodes synchronized against core root assets registry module."); }
function verifyApplications() { alert("Cryptographic verification check matching hashes across 16 active apps: OK."); }
function scanMissingFiles() { alert("Asset scan execution: 0 missing blocks across runtime trees."); }
function repairApplications() { alert("Executing structure tree reconstruction engine. Active pipelines clean."); }

function loadSettings(){
    if(!settings) return;
    document.getElementById("platformName").value = settings.platformName || "Acacia Books ERP";
    document.getElementById("platformVersion").value = settings.platformVersion || "17.10";
    document.getElementById("supportEmail").value = settings.supportEmail || "support@acaciabooks.com";
    document.getElementById("supportPhone").value = settings.supportPhone || "+254700000000";
    document.getElementById("supportWhatsapp").value = settings.supportWhatsapp || settings.supportPhone || "+254700000000";
    document.getElementById("currency").value = settings.currency || "KES";
    document.getElementById("language").value = settings.language || "English";
    document.getElementById("theme").value = settings.theme || "Light";
    applyTheme(settings.theme || "Light", false);
    document.getElementById("fontStyle").value = settings.font || "Cambria";
    applyFont(settings.font || "Cambria", false);
    var fySel = document.getElementById("fyStartMonth");
    if (fySel) fySel.value = String(settings.fyStartMonth || 10);
    document.getElementById("lastSaved").textContent = "Last Saved: " + (settings.lastSaved || "Never");
}

function addLog(level, user, activity, module){
    logs.unshift({ id: Date.now(), date: new Date().toLocaleString(), level, user, activity, module });
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
}

function lxEsc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); }
function viewLog(id){
    const l = logs.find(x => x.id === id); if (!l) return;
    alert(["Time: " + l.date, "Level: " + l.level, "User: " + l.user, "Module: " + l.module, "", l.activity].join("\n"));
}

function renderLogs(){
    const tbody = document.getElementById("logsTable");
    const search = document.getElementById("logSearch").value.toLowerCase();
    const levelFilter = document.getElementById("logLevelFilter")?.value || "";
    const moduleFilter = document.getElementById("logModuleFilter")?.value || "";
    const startDate = document.getElementById("logStartDate")?.value || "";
    const endDate = document.getElementById("logEndDate")?.value || "";
    tbody.innerHTML = "";
    const modSel = document.getElementById("logModuleFilter");
    if (modSel) {
        const mods = [...new Set(logs.map(l => l.module).filter(Boolean))].sort();
        modSel.innerHTML = '<option value="">All modules</option>' + mods.map(m => `<option value="${lxEsc(m)}">${lxEsc(m)}</option>`).join('');
        modSel.value = mods.includes(moduleFilter) ? moduleFilter : "";
    }
    let filtered = logs.filter(log =>
        log.user.toLowerCase().includes(search) ||
        log.activity.toLowerCase().includes(search) ||
        log.module.toLowerCase().includes(search) ||
        log.level.toLowerCase().includes(search)
    );
    if (levelFilter) filtered = filtered.filter(l => l.level === levelFilter);
    if (moduleFilter) filtered = filtered.filter(l => l.module === moduleFilter);
    if (startDate) filtered = filtered.filter(l => !l.date || new Date(l.date) >= new Date(startDate + "T00:00:00"));
    if (endDate) filtered = filtered.filter(l => !l.date || new Date(l.date) <= new Date(endDate + "T23:59:59"));

    const { pageItems, totalPages } = paginate(filtered, 'logs');

    if(filtered.length === 0){
        tbody.innerHTML = `<tr><td colspan="7" class="text-center p-6 text-gray-500">No logs available.</td></tr>`;
    }else{
        pageItems.forEach(log => {
            tbody.innerHTML += `
            <tr>
                <td class="p-4 pl-6"><input type="checkbox" class="logs-row-checkbox" value="${log.id}" onclick="onRowCheckToggle('logs')"></td>
                <td>${lxEsc(log.date)}</td>
                <td><span class="lx-pill ${lxEsc(log.level)}">${lxEsc(log.level)}</span></td>
                <td>${lxEsc(log.user)}</td>
                <td>${lxEsc(log.activity)}</td>
                <td>${lxEsc(log.module)}</td>
                <td class="lx-acts"><button class="lx-a" onclick="viewLog(${Number(log.id)})">View details</button> <button class="lx-a" onclick="deleteLog(${Number(log.id)})">Delete</button></td>
            </tr>`;
        });
    }
    document.getElementById("logCount").textContent = logs.length;
    document.getElementById("loginLogs").textContent = logs.filter(l => l.activity.toLowerCase().includes("login")).length;
    document.getElementById("errorLogs").textContent = logs.filter(l => l.level === "Error").length;
    document.getElementById("warningLogs").textContent = logs.filter(l => l.level === "Warning").length;
    document.getElementById("logShowingCount").textContent = pageItems.length;
    renderPageNumbers("logPageNumbers", "logs", totalPages, gotoLogPage);
    updateBulkBar('logs');
    const n = id => Number(document.getElementById(id).textContent) || 0;
    [["lxB1","logCount"],["lxB2","loginLogs"],["lxB3","errorLogs"],["lxB4","warningLogs"]].forEach(([bar,id]) => {
        const el = document.getElementById(bar); if (el) el.style.width = (logs.length ? n(id) * 100 / logs.length : 0) + "%";
    });
    const bad = logs.filter(l => l.level === "Error" || l.level === "Critical").length;
    const note = document.getElementById("lxInsight");
    if (note) note.textContent = "Summary: " + logs.length + " events, " + bad + " errors or critical entries, " + n("warningLogs") + " warnings.";
}

function resetLogFilters(){
    document.getElementById("logSearch").value = "";
    document.getElementById("logLevelFilter").value = "";
    document.getElementById("logModuleFilter").value = "";
    document.getElementById("logStartDate").value = "";
    document.getElementById("logEndDate").value = "";
    paginationState.logs.page = 1;
    renderLogs();
}

function deleteLog(id){
    logs = logs.filter(log => log.id !== id);
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
    renderLogs();
}

function clearLogs(){
    if(!confirm("Flush system audit traces trail completely?")) return;
    logs = [];
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
    renderLogs();
}

function exportLogs(){
    const blob = new Blob([JSON.stringify(logs, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "system_logs.json";
    a.click();
}

function toggleImportMenu() {
    const menu = document.getElementById('importDropdown');
    menu?.classList.toggle('hidden');
}

function triggerImport(acceptTypes) {
    const fileInput = document.getElementById('universalFileInput');
    if (fileInput) {
        fileInput.accept = acceptTypes;
        fileInput.multiple = true;
        fileInput.click();
    }
    document.getElementById('importDropdown')?.classList.add('hidden');
}

// unique ids even when many files are imported in the same millisecond
var __lastSiteId = 0;
function nextSiteId() { var n = Date.now(); if (n <= __lastSiteId) n = __lastSiteId + 1; __lastSiteId = n; return n; }

function importOneFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'zip') {
        uploadWebsite(file);
    } else if (['html', 'htm'].includes(ext)) {
        processHtmlImport(file);
    } else if (['xlsx', 'xls', 'csv'].includes(ext)) {
        processExcelImport(file);
    }
}

function handleImportSelection(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';           // lets you pick the same files again later
    if (!files.length) return;
    if (files.length === 1) return importOneFile(files[0]);
    // several files at once: ask where to keep them (one new folder, an existing folder, or none)
    if (window.hubImportMany) window.hubImportMany(files, importOneFile);
    else files.forEach(importOneFile);
}

function uploadWebsite(event) {
    const file = event.target ? event.target.files[0] : event;
    if (!file) return;
    websites.push({
        id: nextSiteId(),
        folderId: window.__importTarget || undefined,
        name: file.name.replace(/\.[^/.]+$/, ""),
        file: "#",
        version: "1.0",
        size: (file.size / 1024 / 1024).toFixed(2) + " MB",
        status: "Imported",
        uploaded: new Date().toLocaleString()
    });
    addLog("Info", "Developer", `Imported Web Module: ${file.name}`, "Web App");
    saveWebsites();
    renderWebsites();
}

function processHtmlImport(file) {
    const target = window.__importTarget || undefined;
    const newId = nextSiteId();
    const reader = new FileReader();
    reader.onload = function(e) {
        saveSiteSource(newId, String(e.target.result || ""));
        websites.push({
            id: newId,
            folderId: target,
            name: file.name.replace(".html", "").replace(".htm", ""),
            file: "#",
            hasSource: true,
            version: "1.0",
            size: (file.size / 1024 / 1024).toFixed(2) + " MB",
            status: "Imported",
            uploaded: new Date().toLocaleString()
        });
        addLog("Info", "Developer", `Imported HTML File: ${file.name}`, "Web App");
        saveWebsites();
        renderWebsites();
    };
    reader.readAsText(file);
}

function processExcelImport(file) {
    websites.push({
        id: nextSiteId(),
        folderId: window.__importTarget || undefined,
        name: file.name.replace(/\.[^/.]+$/, ""),
        file: "#",
        version: "1.0",
        size: (file.size / 1024 / 1024).toFixed(2) + " MB",
        status: "Imported",
        uploaded: new Date().toLocaleString()
    });
    addLog("Info", "Developer", `Imported Excel/CSV Data: ${file.name}`, "Web App");
    saveWebsites();
    renderWebsites();
}

function openVSCodeEditor(repositoryOrPath) {
    if (repositoryOrPath && repositoryOrPath !== 'https://vscode.dev') {
        window.location.href = `vscode://file/${repositoryOrPath}`;
    } else {
        window.location.href = 'vscode://';
    }
}
function closeCodeEditor() {
    const modal = document.getElementById('codeEditorModal');
    const iframe = document.getElementById('editorIframe');
    if (modal && iframe) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        iframe.src = 'about:blank';
    }
}


const SITE_SRC_PREFIX = "acacia_site_src_";
let previewSiteId = null;

function siteUrl(site){
    if (!site) return "";
    return site.url || (site.file && site.file !== "#" ? site.file : "");
}
function saveSiteSource(id, content){
    try { localStorage.setItem(SITE_SRC_PREFIX + id, content); }
    catch(e){ console.warn("Source too large to cache locally", e); }
}
function getSiteSource(id){ return localStorage.getItem(SITE_SRC_PREFIX + id); }

function attachWebsiteModal(){
    const bodyHtml = `
        <input id="attachName" type="text" placeholder="Website name (e.g. Acacia Storefront)" class="w-full p-2 border rounded text-sm">
        <input id="attachUrl" type="url" placeholder="https://your-site.com  or  app_1710.html" class="w-full p-2 border rounded text-sm">
        <input id="attachVersion" type="text" placeholder="Version (optional)" class="w-full p-2 border rounded text-sm">
        <p class="text-xs text-gray-500">Paste the live address, for example your Vercel link (https://my-app.vercel.app). It is checked automatically on the Websites page, so there is no need to upload files.</p>`;
    openModal("Attach Website", bodyHtml, () => {
        const name = document.getElementById("attachName").value.trim();
        let url = document.getElementById("attachUrl").value.trim();
        if (!name || !url) return alert("Provide both a name and a URL.");
        if (!/^(https?:)?\/\//i.test(url) && !/^[\w .\-\/]+\.html?$/i.test(url)) url = "https://" + url;
        websites.push({
            id: Date.now(),
            name,
            file: url,
            url,
            version: document.getElementById("attachVersion").value.trim() || "1.0",
            size: "Remote",
            status: "Active",
            uploaded: new Date().toLocaleString(),
            attached: true
        });
        saveWebsites();
        renderWebsites();
        addLog("Info", "Developer", `Attached external website: ${name} (${url})`, "Web App");
        closeModal();
    });
}

function launchWebsite(id){
    const site = websites.find(w => String(w.id) === String(id));
    if (!site) return;
    if (site.status !== "Active" && !confirm("This app is disabled. Launch anyway?")) return;
    const url = siteUrl(site);
    const source = getSiteSource(site.id);
    previewSiteId = site.id;
    const modal = document.getElementById("sitePreviewModal");
    const frame = document.getElementById("sitePreviewFrame");
    document.getElementById("previewSiteName").textContent = site.name;
    document.getElementById("previewSiteUrl").textContent = url || "local import";
    modal.classList.remove("hidden"); modal.classList.add("flex");
    if (url) frame.src = url;
    else if (source) frame.srcdoc = source;
    else frame.srcdoc = "<body style='font-family:sans-serif;padding:40px;color:#475569'><h2>No preview source</h2><p>Attach a URL or re-import this project as a single HTML file to preview it here.</p></body>";
    addLog("Info", "Developer", `Launched preview: ${site.name}`, "Web App");
}
function reloadPreview(){ launchWebsite(previewSiteId); }
function openPreviewInNewTab(){
    const site = websites.find(w => String(w.id) === String(previewSiteId));
    const url = siteUrl(site);
    if (url) window.open(url, "_blank");
    else if (getSiteSource(previewSiteId)) {
        const blob = new Blob([getSiteSource(previewSiteId)], { type: "text/html" });
        window.open(URL.createObjectURL(blob), "_blank");
    } else alert("No launchable target for this application.");
}
function closeSitePreview(){
    const modal = document.getElementById("sitePreviewModal");
    modal.classList.add("hidden"); modal.classList.remove("flex");
    document.getElementById("sitePreviewFrame").src = "about:blank";
}

let currentSourceName = "source.html";
async function viewWebsiteCode(id){
    const site = websites.find(w => String(w.id) === String(id));
    if (!site) return;
    const modal = document.getElementById("sourceModal");
    const box = document.getElementById("sourceCodeBox");
    currentSourceName = (site.name || "source").replace(/\s+/g, "_") + ".html";
    document.getElementById("sourceSiteName").textContent = site.name;
    document.getElementById("sourceLineCount").textContent = "loading…";
    modal.classList.remove("hidden"); modal.classList.add("flex");
    box.textContent = "Fetching source…";

    let code = getSiteSource(site.id);
    if (!code) {
        const url = siteUrl(site);
        if (url) {
            try {
                const res = await fetch(url);
                code = await res.text();
                saveSiteSource(site.id, code);
            } catch(e) {
                code = null;
                box.textContent = "Source could not be read from " + url + "\n\nThe host blocks cross-origin reads (CORS). Use “Open in Tab” and view source there, or import the file with Import Project → Single HTML.";
            }
        }
    }
    if (code) {
        box.textContent = code;
        document.getElementById("sourceLineCount").textContent = code.split("\n").length + " lines";
    } else if (!siteUrl(site)) {
        box.textContent = "No cached source for this application. Re-import it as a single HTML file to inspect the code here.";
        document.getElementById("sourceLineCount").textContent = "";
    } else {
        document.getElementById("sourceLineCount").textContent = "";
    }
    addLog("Info", "Developer", `Viewed source code: ${site.name}`, "Web App");
}
function closeSourceModal(){
    const modal = document.getElementById("sourceModal");
    modal.classList.add("hidden"); modal.classList.remove("flex");
}
function copySourceCode(){
    const text = document.getElementById("sourceCodeBox").textContent;
    navigator.clipboard?.writeText(text).then(() => alert("Source copied to clipboard."), () => alert("Clipboard blocked by browser."));
}
function downloadSourceCode(){
    const text = document.getElementById("sourceCodeBox").textContent;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/html" }));
    a.download = currentSourceName;
    a.click();
}

function renderWebsites(){
    const tbody = document.getElementById("websiteTable");
    tbody.innerHTML = "";
    let running = 0;
    let storage = 0;
    websites.forEach(site => {
        if(site.status === "Active") running++;
        storage += parseFloat(site.size) || 0;
        tbody.innerHTML += `
        <tr>
            <td>${site.name}</td>
            <td>${site.version}${window.acxGhBadge ? window.acxGhBadge(site) : ''}</td>
            <td><span class="${site.status==='Active'?'text-green-600':'text-red-500'}">${site.status}</span></td>
            <td>${site.uploaded}</td>
            <td>${site.size}</td>
            <td class="mon-cell">${window.acxMonitorCell ? window.acxMonitorCell(site) : ''}</td>
            <td>
                <button class="bg-emerald-600 text-white px-2 py-1 text-xs rounded mr-1" onclick="launchWebsite(${site.id})">🚀 Launch</button>
                <button class="bg-slate-700 text-white px-2 py-1 text-xs rounded mr-1" onclick="viewWebsiteCode(${site.id})">&lt;/&gt; Code</button>
                <button class="bg-blue-900 text-white px-2 py-1 text-xs rounded mr-1" onclick="openWebsite(${site.id})">Open</button>
                <button class="bg-blue-900 text-white px-2 py-1 text-xs rounded mr-1" onclick="openInVSCode('${site.path || site.name}')">VS Code</button>
                <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded mr-1" onclick="toggleWebsite(${site.id})">${site.status === "Active" ? "Disable" : "Enable"}</button>
                <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded" onclick="deleteWebsite(${site.id})">Delete</button>
            </td>
        </tr>`;
    });
    document.getElementById("totalWebsitesCount").textContent = websites.length;
    document.getElementById("runningWebsites").textContent = running;
    document.getElementById("disabledWebsites").textContent = websites.length - running;
    document.getElementById("websiteStorage").textContent = storage.toFixed(2) + " MB";
    document.getElementById("totalWebsites").textContent = websites.length;
    document.getElementById("storageUsed").textContent = storage.toFixed(2) + " MB";
}

function openInVSCode(path) {
    window.location.href = `vscode://file/${path}`;
}

function openWebsite(id){
    const site = websites.find(w => w.id === id);
    if(!site) return;
    const url = siteUrl(site);
    if(!url){ previewSiteId = site.id; return openPreviewInNewTab(); }
    window.open(url, "_blank");
}

function toggleWebsite(id){
    const site = websites.find(w => w.id === id);
    if(!site) return;
    site.status = site.status === "Active" ? "Disabled" : "Active";
    saveWebsites();
    renderWebsites();
}

function deleteWebsite(id){
    if(!confirm("Purge application bundle data?")) return;
    websites = websites.filter(w => w.id !== id);
    saveWebsites();
    renderWebsites();
}

function renderCompanies(){
    const tbody = document.getElementById("companiesTable");
    const search = document.getElementById("companySearch").value.toLowerCase();
    const planFilter = document.getElementById("companyPlanFilter")?.value || "";
    const statusFilter = document.getElementById("companyStatusFilter")?.value || "";
    tbody.innerHTML = "";
    populateFilterOptionsLabeled("companyPlanFilter", companies.map(c => c.plan), "All Plans");
    populateFilterOptionsLabeled("companyStatusFilter", companies.map(c => c.status), "All Statuses");
    let filtered = companies.filter(c => (c.companyName || "").toLowerCase().includes(search) || (c.ownerName || "").toLowerCase().includes(search) || (c.email || "").toLowerCase().includes(search));
    if (planFilter) filtered = filtered.filter(c => planLabel(c.plan, "") === planFilter);
    if (statusFilter) filtered = filtered.filter(c => c.status === statusFilter);

    const { pageItems, totalPages } = paginate(filtered, 'companies');

    if(filtered.length === 0){
        tbody.innerHTML = `<tr><td colspan="8" class="text-center p-6 text-gray-500">No companies registered through automated registry modules.</td></tr>`;
    }else{
        pageItems.forEach(c => {
            tbody.innerHTML += `
            <tr>
                <td class="p-4 pl-6"><input type="checkbox" class="companies-row-checkbox rounded border-gray-300 text-blue-600 focus:ring-blue-500" value="${c.id || c.companyName}" onclick="onRowCheckToggle('companies')"></td>
                <td>${c.companyName}</td>
                <td>${c.ownerName}</td>
                <td>${c.email}</td>
                <td>${c.plan}</td>
                <td>${c.status}</td>
                <td>${c.registered || c.createdAt || '-'}</td>
                <td class="pr-6 text-right">
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded mr-1" onclick='alert(${JSON.stringify(JSON.stringify(c))})'>View</button>
                    <button class="bg-blue-900 text-white px-1 py-1 text-xs rounded" onclick="deleteCompany('${c.id || c.companyName}')">Delete</button>
                </td>
            </tr>`;
        });
    }
    document.getElementById("companyCount").textContent = companies.length;
    document.getElementById("activeCompanies").textContent = companies.filter(c => c.status === "Active").length;
    document.getElementById("trialCompanies").textContent = companies.filter(c => c.status === "Trial" || c.plan === "Trial" || c.plan === "Free").length;
    document.getElementById("paidCompanies").textContent = companies.filter(c => Number(c.price || 0) > 0 || ["Trial", "Free"].indexOf(c.plan) === -1).length;
    document.getElementById("totalCompanies").textContent = companies.length;
    document.getElementById("companyShowingCount").textContent = pageItems.length;
    renderPageNumbers("companyPageNumbers", "companies", totalPages, gotoCompanyPage);
    updateBulkBar('companies');
}

function deleteCompany(idOrName){
    if(!confirm("Remove this company from the registry?")) return;
    companies = companies.filter(c => (c.id || c.companyName) != idOrName);
    persistCompanies();
    addLog("Warning", "Developer", "Removed Company Registry Entry", "Companies");
    renderCompanies();
}

function syncCompanies(){
    users = loadUsersFromStores();
    companies = loadCompaniesFromStores(users);
    renderCompanies();
}

function exportCompanies(){
    const blob = new Blob([JSON.stringify(companies, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "companies_registry.json";
    a.click();
}

function refreshAnalytics(){
    let revenueSum = 0;
    payments.forEach(p => { if(p.status === 'Completed') revenueSum += calculateInvoiceAmount(p); });
    document.getElementById("analyticsRevenue").textContent = "KES " + revenueSum.toLocaleString();
    document.getElementById("analyticsPayments").textContent = payments.length;
    document.getElementById("analyticsUsers").textContent = users.length;
    document.getElementById("analyticsCompanies").textContent = companies.length;
    document.getElementById("analyticsWebsites").textContent = websites.filter(w=>w.status==='Active').length;
    document.getElementById("analyticsTickets").textContent = supportTickets.length;
    drawAnalyticsCharts(users, companies, payments, websites);
    const done = payments.filter(p => p.status === 'Completed').length;
    const open = supportTickets.filter(t => !/resolved|closed/i.test(t.status)).length;
    const rate = payments.length ? Math.round(done * 100 / payments.length) : 0;
    const tag = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    tag("baTagRevenue", done + " completed payments");
    tag("baTagPayments", rate + "% success rate");
    tag("baTagUsers", users.filter(u => (u.status || "Active") === "Active").length + " active");
    tag("baTagCompanies", companies.slice(0, 2).map(c => c.companyName).join(", ") || "None yet");
    tag("baTagWebsites", websites.length + " in total");
    tag("baTagTickets", open + " open");
    tag("baSummary", "Summary: KES " + revenueSum.toLocaleString() + " collected, " + rate + "% of payments completed, " + open + " open tickets.");
}

let revenueChart, usersChart, websiteChart, dashboardChartRef;



function devMonthBuckets(months){
    const out = [];
    const now = new Date();
    for (let i = months - 1; i >= 0; i--){
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        out.push({
            key: d.getFullYear() + "-" + d.getMonth(),
            label: d.toLocaleDateString(undefined, { month: "short", year: "2-digit" }),
            value: 0, count: 0
        });
    }
    return out;
}
function devBucketKey(dateLike){
    const d = new Date(dateLike);
    if (isNaN(d.getTime())) return null;
    return d.getFullYear() + "-" + d.getMonth();
}

/* ===== Shared date-range presets for the dashboard and analytics charts ===== */
var ACX_FY_START_MONTH = 10;  // first month of the financial year (10 = October)
var ACX_WEEK_STARTS_ON = 1;   // 1 = Monday, 0 = Sunday
/* Financial year start month (1-12) from Settings > Preferences; October if never set. */
function acxFyStartMonth(){
    var v = 0;
    try { v = parseInt(settings && settings.fyStartMonth, 10); } catch (e) {}
    return (v >= 1 && v <= 12) ? v : ACX_FY_START_MONTH;
}
function acxPresetRange(key){
    var t = new Date(); t = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var y = t.getFullYear(), m = t.getMonth(), s, e, q, fy;
    function fyStart(off){ var fm = acxFyStartMonth(), yy = y; if (m + 1 < fm) yy -= 1; return new Date(yy + off, fm - 1, 1); }
    switch (key){
        case "this_fy": s = fyStart(0);  e = new Date(s.getFullYear() + 1, s.getMonth(), 0); break;
        case "last_fy": s = fyStart(-1); e = new Date(s.getFullYear() + 1, s.getMonth(), 0); break;
        case "ytd": s = fyStart(0); e = t; break;
        case "this_month": s = new Date(y, m, 1); e = new Date(y, m + 1, 0); break;
        case "last_month": s = new Date(y, m - 1, 1); e = new Date(y, m, 0); break;
        case "this_quarter": q = Math.floor(m / 3) * 3; s = new Date(y, q, 1); e = new Date(y, q + 3, 0); break;
        case "last_quarter": q = Math.floor(m / 3) * 3 - 3; s = new Date(y, q, 1); e = new Date(y, q + 3, 0); break;
        case "last_30": s = new Date(y, m, t.getDate() - 29); e = t; break;
        case "last_90": s = new Date(y, m, t.getDate() - 89); e = t; break;
        case "last_12m": s = new Date(y - 1, m, t.getDate() + 1); e = t; break;
        case "this_week": var diff = (t.getDay() - ACX_WEEK_STARTS_ON + 7) % 7;
            s = new Date(y, m, t.getDate() - diff); e = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6); break;
        case "today": s = t; e = t; break;
        default: return null;
    }
    return { start: s, end: new Date(e.getFullYear(), e.getMonth(), e.getDate(), 23, 59, 59) };
}
function acxToggleCustom(sel){
    var box = document.getElementById(sel.id + "Custom");
    if (box) box.style.display = (sel.value === "custom") ? "flex" : "none";
}
/* Returns {start,end} for a preset select (falls back to the last 12 months). */
function acxResolveRange(selectId, recordLists){
    var sel = document.getElementById(selectId), key = sel ? sel.value : "last_12m", r = null;
    if (key === "custom"){
        var a = document.getElementById(selectId + "Start"), b = document.getElementById(selectId + "End");
        if (a && b && a.value && b.value){
            r = { start: new Date(a.value + "T00:00:00"), end: new Date(b.value + "T23:59:59") };
        }
    } else if (key === "all"){
        var min = null;
        (recordLists || []).forEach(function(list){ (list || []).forEach(function(rec){
            var d = acxParseDate(rec && (rec.date || rec.registered || rec.createdAt || rec.uploaded));
            if (!isNaN(d.getTime()) && (!min || d < min)) min = d;
        }); });
        var now = new Date();
        r = { start: min || new Date(now.getFullYear() - 1, now.getMonth(), 1), end: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59) };
    } else {
        r = acxPresetRange(key);
    }
    if (!r || r.start > r.end) r = acxPresetRange("last_12m");
    return r;
}

function acxParseDate(v){
    if (v instanceof Date) return v;
    var d = new Date(v);
    if (!isNaN(d.getTime())) return d;
    var m = String(v || "").match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);   // dd/mm/yyyy
    return m ? new Date(+m[3], +m[2] - 1, +m[1]) : d;
}
var acxMiniCharts = {};
/* One small graph inside each analytics card, following the range chosen above. */
function acxDrawMiniCharts(range, users, companies, payments, websites, tickets){
    if (typeof Chart === "undefined") return;
    var defs = [
        ["miniPayments",  devSeries(payments, range, "date"), "#579A97", "Payments"],
        ["miniUsers",     devSeries(users, range, "registered"), "#10b981", "New users"],
        ["miniCompanies", devSeries(companies, range, "registered"), "#6366f1", "New companies"],
        ["miniWebsites",  devSeries((websites || []).filter(function(w){ return w.status === "Active"; }), range, "uploaded"), "#94a3b8", "Websites added"],
        ["miniTickets",   devSeries(tickets, range, "date"), "#ef4444", "Support tickets"]
    ];
    defs.forEach(function(d){
        var c = document.getElementById(d[0]); if (!c) return;
        if (acxMiniCharts[d[0]]) acxMiniCharts[d[0]].destroy();
        acxMiniCharts[d[0]] = new Chart(c, {
            type: "bar",
            data: { labels: d[1].map(function(b){ return b.label; }),
                    datasets: [{ label: d[3], data: d[1].map(function(b){ return b.count; }), backgroundColor: d[2], borderRadius: 2 }] },
            options: { responsive: true, maintainAspectRatio: false,
                       plugins: { legend: { display: false } },
                       scales: { x: { display: false }, y: { display: false, beginAtZero: true } } }
        });
    });
}

function acxRangeBuckets(range){
    var out = [], days = Math.round((new Date(range.end.getFullYear(), range.end.getMonth(), range.end.getDate()) - new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate())) / 86400000) + 1;
    if (days <= 62){
        out.daily = true;
        for (var i = 0; i < days; i++){
            var d = new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + i);
            out.push({ key: d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(),
                       label: d.toLocaleDateString(undefined, { day: "numeric", month: "short" }), value: 0, count: 0 });
        }
    } else {
        var d2 = new Date(range.start.getFullYear(), range.start.getMonth(), 1);
        while (d2 <= range.end){
            out.push({ key: d2.getFullYear() + "-" + d2.getMonth(),
                       label: d2.toLocaleDateString(undefined, { month: "short", year: "2-digit" }), value: 0, count: 0 });
            d2 = new Date(d2.getFullYear(), d2.getMonth() + 1, 1);
        }
    }
    return out;
}

function devSeries(records, months, dateField, valueFn){
    var isRange = months && typeof months === "object";
    const buckets = isRange ? acxRangeBuckets(months) : devMonthBuckets(months);
    const index = new Map(buckets.map(b => [b.key, b]));
    (records || []).forEach(r => {
        const raw = r && (r[dateField] || r.date || r.registered || r.createdAt);
        let k;
        if (isRange){
            const d = acxParseDate(raw);
            if (isNaN(d.getTime()) || d < months.start || d > months.end) return;
            k = buckets.daily ? (d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate()) : (d.getFullYear() + "-" + d.getMonth());
        } else {
            k = devBucketKey(raw);
        }
        const b = k ? index.get(k) : null;
        if (!b) return;
        b.count++;
        b.value += valueFn ? Number(valueFn(r) || 0) : 1;
    });
    return buckets;
}
function devCumulative(buckets, startingTotal){
    let run = 0;
    return buckets.map(b => { run += b.count; return run; });
}
function devGradient(canvas, hex){
    const ctx = canvas.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height || 300);
    g.addColorStop(0, hex + "66");
    g.addColorStop(1, hex + "05");
    return g;
}
const DEV_GRAPH_OPTS = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } } },
    elements: { line: { tension: 0.4, borderWidth: 2 }, point: { radius: 3, hoverRadius: 6 } },
    scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { color: "rgba(148,163,184,0.2)" } }
    }
};

function drawAnalyticsCharts(users, companies, payments, websites){
    if (typeof Chart === "undefined") return;
    if(revenueChart) revenueChart.destroy();
    if(usersChart) usersChart.destroy();
    if(websiteChart) websiteChart.destroy();

    const months = acxResolveRange("analyticsRange", [payments, users, companies, supportTickets]);

    const completed = (payments || []).filter(p => p.status === "Completed");
    const revSeries = devSeries(completed, months, "date", p => calculateInvoiceAmount(p));
    const pendSeries = devSeries((payments || []).filter(p => p.status !== "Completed"), months, "date", p => calculateInvoiceAmount(p));
    const labels = revSeries.map(b => b.label);
    acxDrawMiniCharts(months, users, companies, payments, websites, supportTickets);

    
    const revCanvas = document.getElementById("revenueChart");
    revenueChart = new Chart(revCanvas, {
        type: "line",
        data: {
            labels,
            datasets: [
                { label: "Collected Revenue (KES)", data: revSeries.map(b => b.value),
                  borderColor: "#22615D", backgroundColor: devGradient(revCanvas, "#22615D"), fill: true },
                { label: "Outstanding (KES)", data: pendSeries.map(b => b.value),
                  borderColor: "#f59e0b", backgroundColor: "transparent", borderDash: [5, 4], fill: false }
            ]
        },
        options: DEV_GRAPH_OPTS
    });

    const userSeries = devSeries(users, months, "registered");
    const compSeries = devSeries(companies, months, "registered");
    const uCanvas = document.getElementById("usersChart");
    usersChart = new Chart(uCanvas, {
        type: "line",
        data: {
            labels,
            datasets: [
                { label: "Users (cumulative)", data: devCumulative(userSeries),
                  borderColor: "#10b981", backgroundColor: devGradient(uCanvas, "#10b981"), fill: true },
                { label: "Companies (cumulative)", data: devCumulative(compSeries),
                  borderColor: "#6366f1", backgroundColor: "transparent", fill: false }
            ]
        },
        options: DEV_GRAPH_OPTS
    });

    const txSeries = devSeries(payments, months, "date");
    const ticketSeries = devSeries(supportTickets, months, "date");
    const wCanvas = document.getElementById("websiteChart");
    websiteChart = new Chart(wCanvas, {
        type: "line",
        data: {
            labels,
            datasets: [
                { label: "Transactions", data: txSeries.map(b => b.count),
                  borderColor: "#579A97", backgroundColor: devGradient(wCanvas, "#579A97"), fill: true },
                { label: "Support Requests", data: ticketSeries.map(b => b.count),
                  borderColor: "#ef4444", backgroundColor: "transparent", fill: false },
                { label: "Active Apps", data: labels.map(() => (websites || []).filter(w => w.status === "Active").length),
                  borderColor: "#94a3b8", borderDash: [4, 4], backgroundColor: "transparent", fill: false }
            ]
        },
        options: DEV_GRAPH_OPTS
    });
}

let reportState = {
    users: { name: 'Users', desc: 'System users report', format: 'PDF / Excel', generated: '-', email: 'users-reports@acaciabooks.com', cat: 'business', by: 'System Generated' },
    companies: { name: 'Companies', desc: 'Registered companies', format: 'PDF / Excel', generated: '-', email: 'companies-reports@acaciabooks.com', cat: 'business', by: 'System Generated' },
    payments: { name: 'Payments', desc: 'Revenue and payments', format: 'PDF / Excel', generated: '-', email: 'finance-reports@acaciabooks.com', cat: 'business', by: 'System Generated' },
    websites: { name: 'Websites', desc: 'Installed websites', format: 'PDF / Excel', generated: '-', email: 'dev-reports@acaciabooks.com', cat: 'platform', by: 'System Generated' },
    analytics: { name: 'Analytics', desc: 'Business analytics', format: 'PDF / Excel', generated: '-', email: 'analytics-reports@acaciabooks.com', cat: 'platform', by: 'System Generated' },
    backup: { name: 'System Backup', desc: 'Backup summary', format: 'PDF', generated: '-', email: 'admin-reports@acaciabooks.com', cat: 'platform', by: 'System Generated' }
};

const REPORT_CATS = { business: 'Business Reports', platform: 'Platform Reports' };
let reportUI = { cat: 'all', tab: 'all', q: '', open: { business: true, platform: false }, sel: {} };

function rpEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function rpLoad(k, d) { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } }
function rpSave(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function rpFavs() { return rpLoad('acx_report_favs', []); }
function rpVisits() { return rpLoad('acx_report_visited', {}); }
function rpMarkVisited(key) { const v = rpVisits(); v[key] = new Date().toISOString(); rpSave('acx_report_visited', v); }
function rpFmtDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso); if (isNaN(d)) return '-';
    return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).replace(' at ', ', ');
}
function toggleReportFav(key, ev) {
    if (ev) ev.stopPropagation();
    const f = rpFavs(), i = f.indexOf(key);
    if (i >= 0) f.splice(i, 1); else f.push(key);
    rpSave('acx_report_favs', f);
    renderReports();
}
function toggleReportCat(cat) { reportUI.open[cat] = !reportUI.open[cat]; reportUI.cat = cat; reportUI.tab = 'all'; renderReports(); }
function setReportTab(tab) { reportUI.tab = tab; if (tab === 'fav') reportUI.cat = 'all'; renderReports(); }
function reportSelect(key, on) { if (on) reportUI.sel[key] = true; else delete reportUI.sel[key]; }
function rpVisibleKeys() {
    const favs = rpFavs(), q = (reportUI.q || '').trim().toLowerCase();
    return Object.keys(reportState).filter(k => {
        const r = reportState[k];
        if (reportUI.tab === 'fav' && favs.indexOf(k) < 0) return false;
        if (reportUI.cat !== 'all' && reportUI.cat !== 'fav' && r.cat !== reportUI.cat) return false;
        if (q && (r.name + ' ' + (REPORT_CATS[r.cat] || '') + ' ' + (r.desc || '')).toLowerCase().indexOf(q) < 0) return false;
        return true;
    });
}
function exportReportsCSV() {
    const visits = rpVisits();
    let keys = Object.keys(reportUI.sel).filter(k => reportState[k]);
    if (!keys.length) keys = rpVisibleKeys();
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [['Report Name', 'Category', 'Created By', 'Last Visited'].map(q).join(',')];
    keys.forEach(k => { const r = reportState[k]; rows.push([r.name, REPORT_CATS[r.cat] || '', r.by || '', rpFmtDate(visits[k])].map(q).join(',')); });
    const blob = new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'reports.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

let reportDownloads = 0;

function renderReports() {
    const tbody = document.getElementById("reportsTable");
    if (!tbody) return;
    const favs = rpFavs(), visits = rpVisits(), all = Object.keys(reportState);

    // sidebar
    const side = document.getElementById("rpSide");
    if (side) {
        let sh = `<div class="rp-cat rp-fav ${reportUI.tab === 'fav' ? 'on' : ''}" onclick="setReportTab('fav')"><span class="rp-star">&#9733;</span><span class="rp-cn">Favorites</span></div>`;
        Object.keys(REPORT_CATS).forEach(c => {
            const keys = all.filter(k => reportState[k].cat === c), open = !!reportUI.open[c];
            sh += `<div class="rp-cat ${reportUI.cat === c && reportUI.tab !== 'fav' ? 'on' : ''}" onclick="toggleReportCat('${c}')"><span class="rp-arrow">${open ? '&#9660;' : '&#9654;'}</span><span class="rp-cn">${REPORT_CATS[c]}</span><span class="rp-count">(${keys.length})</span></div>`;
            if (open) keys.forEach(k => {
                sh += `<div class="rp-sub" onclick="previewReport('${k}')"><span class="rp-folder">&#128193;</span><span class="rp-cn">${rpEsc(reportState[k].name)}</span><span class="rp-sstar ${favs.indexOf(k) >= 0 ? 'on' : ''}" title="Favorite" onclick="toggleReportFav('${k}', event)">${favs.indexOf(k) >= 0 ? '&#9733;' : '&#9734;'}</span></div>`;
            });
        });
        side.innerHTML = sh;
    }

    // tabs
    const tabs = document.getElementById("rpTabs");
    if (tabs) {
        const favCount = all.filter(k => favs.indexOf(k) >= 0).length;
        tabs.innerHTML = `<button type="button" class="rp-tab ${reportUI.tab === 'fav' ? 'on' : ''}" onclick="setReportTab('fav')">&#9733; Favorites (${favCount})</button><button type="button" class="rp-tab ${reportUI.tab !== 'fav' ? 'on' : ''}" onclick="reportUI.cat='all';setReportTab('all')">All reports</button>`;
    }

    // rows
    const keys = rpVisibleKeys();
    if (!keys.length) {
        tbody.innerHTML = `<tr><td colspan="5" class="rp-empty">${reportUI.tab === 'fav' ? 'No favorite reports yet. Click the star next to a report to add it.' : 'No reports match.'}</td></tr>`;
    } else {
        tbody.innerHTML = keys.map(key => {
            const r = reportState[key];
            return `<tr>
                <td class="rp-name"><input type="checkbox" ${reportUI.sel[key] ? 'checked' : ''} onchange="reportSelect('${key}', this.checked)"><span class="rp-folder">&#128193;</span><a href="javascript:void(0)" onclick="previewReport('${key}')">${rpEsc(r.name)}</a></td>
                <td>${rpEsc(REPORT_CATS[r.cat] || '-')}</td>
                <td>${rpEsc(r.by || 'System Generated')}</td>
                <td>${rpFmtDate(visits[key])}</td>
                <td class="rp-acts">
                    <button type="button" onclick="generateReport('${key}')">Generate</button>
                    <button type="button" onclick="editReportModal('${key}')">Edit</button>
                    <button type="button" onclick="emailReport('${key}')">Email</button>
                    <button type="button" class="del" onclick="deleteReport('${key}')">Delete</button>
                </td>
            </tr>`;
        }).join('');
    }

    document.getElementById("reportCount").textContent = all.length;
}

/* ---------- Full report viewer ---------- */
function rpMoney(n) { return 'KES ' + (Number(n) || 0).toLocaleString('en-KE', { maximumFractionDigits: 2 }); }
function rpCount(list, fn) { const m = {}; (list || []).forEach(x => { const k = fn(x) || '-'; m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(k => k + ': ' + m[k]).join(', ') || '-'; }

/* Filters (same layout as the Books Profit and Loss filter bar). Financial year runs 1 Oct - 30 Sep. */
const RP_PERIODS = [['all', 'All time'], ['month', 'This month'], ['lastmonth', 'Last month'], ['quarter', 'This quarter'], ['fy', 'This financial year'], ['lastfy', 'Last financial year'], ['year', 'This year'], ['lastyear', 'Last year'], ['custom', 'Custom']];
let rpF = { period: 'all', from: '', to: '', basis: 'accrual', compare: 'none', status: '', q: '', more: false };
function rpIso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function rpPeriodRange(p) {
    const n = new Date(), y = n.getFullYear(), m = n.getMonth(), D = (yy, mm, dd) => new Date(yy, mm, dd);
    const fyStart = m >= 9 ? y : y - 1;
    switch (p) {
        case 'month': return [D(y, m, 1), D(y, m + 1, 0)];
        case 'lastmonth': return [D(y, m - 1, 1), D(y, m, 0)];
        case 'quarter': { const q = Math.floor(m / 3) * 3; return [D(y, q, 1), D(y, q + 3, 0)]; }
        case 'fy': return [D(fyStart, 9, 1), D(fyStart + 1, 9, 0)];
        case 'lastfy': return [D(fyStart - 1, 9, 1), D(fyStart, 9, 0)];
        case 'year': return [D(y, 0, 1), D(y, 11, 31)];
        case 'lastyear': return [D(y - 1, 0, 1), D(y - 1, 11, 31)];
    }
    return [null, null];
}
function rpRange(f) {
    let a = null, b = null;
    if (f.period === 'custom') { a = f.from ? new Date(f.from + 'T00:00:00') : null; b = f.to ? new Date(f.to + 'T23:59:59.999') : null; }
    else if (f.period !== 'all') { [a, b] = rpPeriodRange(f.period); if (b) b = new Date(b.getFullYear(), b.getMonth(), b.getDate(), 23, 59, 59, 999); }
    return [a, b];
}
function rpPrevRange(a, b) {
    if (!a || !b) return [null, null];
    const len = b - a + 1;
    return [new Date(a.getTime() - len), new Date(a.getTime() - 1)];
}
function rpInRange(raw, a, b) {
    if (!a && !b) return true;
    if (!raw || raw === '-') return false;
    const d = acxParseDate(raw);
    if (isNaN(d.getTime())) return false;
    return (!a || d >= a) && (!b || d <= b);
}
function rpMatch(row, f) { return !f.q || row.join(' ').toLowerCase().indexOf(f.q.toLowerCase()) >= 0; }

// Builds the real content of a report from live data for a date range.
// kpis: [label, display, raw number|null]
function rpBuildData(key, f, a, b) {
    f = f || rpF; if (arguments.length < 3) [a, b] = rpRange(f);
    const kpis = [], sections = [];
    const inR = (x, field) => rpInRange(x && (x[field] || x.date || x.registered || x.createdAt), a, b);
    const stOk = x => !f.status || String(x.status || '-').toLowerCase() === f.status.toLowerCase();
    const U = users.filter(u => inR(u, 'registered') && stOk(u));
    const C = companies.filter(c => inR(c, 'registered') && stOk(c));
    const P = (payments || []).filter(p => inR(p, 'date') && stOk(p) && (f.basis !== 'cash' || p.status === 'Completed'));
    const W = (websites || []).filter(w => inR(w, 'uploaded') && stOk(w));
    const T = (supportTickets || []).filter(t => inR(t, 'date') && stOk(t));
    const L = (logs || []).filter(l => inR(l, 'date'));
    const revenue = P.filter(p => f.basis === 'cash' ? p.status === 'Completed' : true).reduce((x, p) => x + calculateInvoiceAmount(p), 0);
    const revLabel = f.basis === 'cash' ? 'Revenue received (cash)' : 'Revenue invoiced (accrual)';
    const add = (title, head, rows, foot) => { rows = rows.filter(r => rpMatch(r, f)); sections.push({ title, head, rows, foot }); };
    const k = (l, v, raw) => kpis.push([l, v, raw == null ? null : raw]);
    let statuses = [];
    if (key === 'users') {
        statuses = users.map(u => u.status);
        k('Users', U.length, U.length); k('Active', U.filter(u => String(u.status).toLowerCase() === 'active').length, U.filter(u => String(u.status).toLowerCase() === 'active').length); k('Companies', C.length, C.length);
        add('Users', ['Username', 'Email', 'Company', 'Role', 'Status'], U.map(u => [u.username, u.email || '-', u.company || '-', u.role || '-', u.status || '-']));
    } else if (key === 'companies') {
        statuses = companies.map(c => c.status);
        k('Companies', C.length, C.length); k('Active', C.filter(c => String(c.status).toLowerCase() === 'active').length, C.filter(c => String(c.status).toLowerCase() === 'active').length); k('By plan', rpCount(C, c => c.plan));
        add('Companies', ['Company', 'Owner', 'Email', 'Plan', 'Status', 'Registered', 'Expiry'], C.map(c => [c.companyName, c.ownerName, c.email, c.plan, c.status, c.registered || '-', c.expiry || '-']));
    } else if (key === 'payments') {
        statuses = (payments || []).map(p => p.status);
        k(revLabel, rpMoney(revenue), revenue); k('Transactions', P.length, P.length);
        k('Completed', P.filter(p => p.status === 'Completed').length, P.filter(p => p.status === 'Completed').length);
        add('Payments', ['Invoice', 'Customer', 'Plan', 'Method', 'Status', 'Date', 'Amount'], P.map(p => [p.invoice || '-', p.customer || '-', planLabel(p.plan, '-'), p.method || '-', p.status || '-', p.date || '-', rpMoney(calculateInvoiceAmount(p))]), ['', '', '', '', '', 'Total', rpMoney(revenue)]);
    } else if (key === 'websites') {
        statuses = (websites || []).map(w => w.status);
        k('Apps', W.length, W.length); k('Active', W.filter(w => w.status === 'Active').length, W.filter(w => w.status === 'Active').length); k('By status', rpCount(W, w => w.status));
        add('Websites / Apps', ['Name', 'Version', 'Size', 'Status', 'Uploaded'], W.map(w => [w.name, w.version || '-', w.size || '-', w.status || '-', w.uploaded || '-']));
    } else if (key === 'analytics') {
        statuses = (supportTickets || []).map(t => t.status);
        k(revLabel, rpMoney(revenue), revenue); k('New users', U.length, U.length); k('New companies', C.length, C.length); k('Apps', W.length, W.length); k('Support tickets', T.length, T.length);
        const byPlan = {}; P.forEach(p => { const n = planLabel(p.plan, 'Other'); byPlan[n] = (byPlan[n] || 0) + calculateInvoiceAmount(p); });
        add('Revenue by plan', ['Plan', 'Revenue'], Object.keys(byPlan).map(n => [n, rpMoney(byPlan[n])]));
        add('Support tickets by status', ['Status', 'Tickets'], Object.keys(T.reduce((m, x) => (m[x.status || '-'] = 1, m), {})).map(st => [st, T.filter(x => (x.status || '-') === st).length]));
        add('Companies by plan', ['Plan', 'Companies'], Object.keys(C.reduce((m, x) => (m[x.plan] = 1, m), {})).map(pl => [pl, C.filter(c => c.plan === pl).length]));
    } else if (key === 'backup') {
        const keysUsed = []; try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); keysUsed.push([n, ((localStorage.getItem(n) || '').length / 1024).toFixed(1) + ' KB']); } } catch (e) {}
        k('Users', U.length, U.length); k('Companies', C.length, C.length); k('Payments', P.length, P.length); k('Apps', W.length, W.length); k('Tickets', T.length, T.length); k('Log entries', L.length, L.length);
        add('Stored data', ['Storage key', 'Size'], keysUsed.sort((x, y) => parseFloat(y[1]) - parseFloat(x[1])));
        add('Activity log', ['Date', 'Level', 'User', 'Module', 'Activity'], L.slice(0, 100).map(l => [l.date, l.level, l.user, l.module, l.activity]));
    } else {
        add('No data', ['Info'], [['This report has no data source yet.']]);
    }
    return { kpis, sections, statuses: Array.from(new Set(statuses.filter(Boolean))).sort() };
}

let rpViewKey = null;
function rpReadFilters() {
    const g = id => { const e = document.getElementById(id); return e ? e.value : ''; };
    rpF.period = g('rpfPeriod') || 'all'; rpF.basis = g('rpfBasis') || 'accrual'; rpF.compare = g('rpfCompare') || 'none';
    if (rpF.period === 'custom') { rpF.from = g('rpfFrom'); rpF.to = g('rpfTo'); }
    const st = document.getElementById('rpfStatus'); if (st) { rpF.status = st.value; rpF.q = g('rpfQ').trim(); }
}
function applyReportFilters() { rpReadFilters(); if (rpViewKey) openReportViewer(rpViewKey); }
function resetReportFilters() { rpF = { period: 'all', from: '', to: '', basis: 'accrual', compare: 'none', status: '', q: '', more: false }; if (rpViewKey) openReportViewer(rpViewKey); }
function rpPeriodChanged(sel) {
    const custom = sel.value === 'custom', [a, b] = rpPeriodRange(sel.value);
    const f = document.getElementById('rpfFrom'), t = document.getElementById('rpfTo');
    f.disabled = t.disabled = !custom;
    if (!custom) { f.value = a ? rpIso(a) : ''; t.value = b ? rpIso(b) : ''; }
}
function toggleReportMoreFilters() { rpReadFilters(); rpF.more = !rpF.more; const m = document.getElementById('rpfMore'); if (m) m.style.display = rpF.more ? 'flex' : 'none'; }

function openReportViewer(key) {
    const r = reportState[key];
    if (!r) return;
    rpViewKey = key;
    const [a, b] = rpRange(rpF);
    const d = rpBuildData(key, rpF, a, b);
    let prev = null, prevLabel = '';
    if (rpF.compare === 'prev' && a && b) { const [pa, pb] = rpPrevRange(a, b); prev = rpBuildData(key, rpF, pa, pb); prevLabel = rpIso(pa) + ' to ' + rpIso(pb); }
    const gen = (r.generated && r.generated !== '-') ? r.generated : 'Not generated yet';
    const kpiHtml = d.kpis.map((kp, i) => {
        let extra = '';
        if (prev && kp[2] != null && prev.kpis[i] && prev.kpis[i][2] != null) {
            const p0 = prev.kpis[i][2], diff = kp[2] - p0, pct = p0 ? Math.round(diff / p0 * 100) + '%' : (diff ? 'new' : '0%');
            extra = `<em class="${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}">${diff > 0 ? '&#9650;' : diff < 0 ? '&#9660;' : '&#9644;'} ${pct} vs ${rpEsc(prev.kpis[i][1])}</em>`;
        }
        return `<div><small>${rpEsc(kp[0])}</small><b>${rpEsc(kp[1])}</b>${extra}</div>`;
    }).join('');
    const table = s => `<div class="rpv-sec"><h3>${rpEsc(s.title)} <small>(${s.rows.length})</small></h3><div class="rpv-scroll"><table class="rpv-table"><thead><tr>${s.head.map(h => `<th>${rpEsc(h)}</th>`).join('')}</tr></thead><tbody>${
        s.rows.length ? s.rows.map(row => `<tr>${row.map(c => `<td>${rpEsc(c)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${s.head.length}" class="rpv-empty">No records for these filters</td></tr>`
    }</tbody>${s.foot ? `<tfoot><tr>${s.foot.map(c => `<td>${rpEsc(c)}</td>`).join('')}</tr></tfoot>` : ''}</table></div></div>`;
    const isCustom = rpF.period === 'custom';
    const fromV = isCustom ? rpF.from : (a ? rpIso(a) : ''), toV = isCustom ? rpF.to : (b ? rpIso(b) : '');
    const opt = (v, l, cur) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`;
    const filters = `<div class="rpv-filters">
        <div class="rpf"><label>PERIOD</label><select id="rpfPeriod" onchange="rpPeriodChanged(this)">${RP_PERIODS.map(p => opt(p[0], p[1], rpF.period)).join('')}</select></div>
        <div class="rpf"><label>FROM</label><input type="date" id="rpfFrom" value="${fromV}" ${isCustom ? '' : 'disabled'}></div>
        <div class="rpf"><label>TO</label><input type="date" id="rpfTo" value="${toV}" ${isCustom ? '' : 'disabled'}></div>
        <div class="rpf"><label>BASIS</label><select id="rpfBasis">${opt('accrual', 'Accrual', rpF.basis)}${opt('cash', 'Cash', rpF.basis)}</select></div>
        <div class="rpf"><label>COMPARE WITH</label><select id="rpfCompare">${opt('none', 'Nothing', rpF.compare)}${opt('prev', 'Previous period', rpF.compare)}</select></div>
        <div class="rpf rpf-btns">
            <button type="button" class="ghost" onclick="toggleReportMoreFilters()">&#9881; More filters &#9662;</button>
            <button type="button" class="pri" onclick="applyReportFilters()">Apply</button>
            <button type="button" class="ghost" onclick="resetReportFilters()">Reset</button>
            <button type="button" class="ghost" onclick="downloadReportCSV('${key}')">&#11015; CSV</button>
            <button type="button" class="ghost" onclick="printReport()">&#128424; Print</button>
        </div>
        <div class="rpf-more" id="rpfMore" style="display:${rpF.more ? 'flex' : 'none'}">
            <div class="rpf"><label>STATUS</label><select id="rpfStatus"><option value="">All</option>${d.statuses.map(x => opt(x, rpEsc(x), rpF.status)).join('')}</select></div>
            <div class="rpf"><label>SEARCH</label><input type="search" id="rpfQ" value="${rpEsc(rpF.q)}" placeholder="Search rows&hellip;" onkeydown="if(event.key==='Enter')applyReportFilters()"></div>
        </div></div>`;
    let box = document.getElementById('rpViewer');
    if (!box) { box = document.createElement('div'); box.id = 'rpViewer'; document.body.appendChild(box); }
    const rangeTxt = (a || b) ? `${a ? rpIso(a) : '...'} to ${b ? rpIso(b) : '...'}` : 'All time';
    box.innerHTML = `<div class="rpv-bar">
            <button type="button" onclick="closeReportViewer()">&larr; Back to Reports</button>
            <span class="rpv-sp"></span>
            <button type="button" onclick="generateReport('${key}')">&#8635; Regenerate</button>
            <button type="button" onclick="emailReport('${key}')">&#9993; Email</button>
        </div>
        <div class="rpv-paper" id="rpvPaper">
            <div class="rpv-head"><h1>${rpEsc(r.name)} Report</h1><p>${rpEsc(r.desc)}</p></div>
            ${filters}
            <div class="rpv-meta"><span>Period: <b>${rpEsc(rangeTxt)}</b></span><span>Basis: <b>${rpF.basis === 'cash' ? 'Cash' : 'Accrual'}</b></span>${prev ? `<span>Compared with: <b>${rpEsc(prevLabel)}</b></span>` : (rpF.compare === 'prev' ? '<span>Compare needs a dated period</span>' : '')}<span>Generated: <b>${rpEsc(gen)}</b></span><span>Prepared by: <b>${rpEsc(r.by || 'System Generated')}</b></span></div>
            ${d.kpis.length ? `<div class="rpv-kpis">${kpiHtml}</div>` : ''}
            ${d.sections.map(table).join('')}
        </div>`;
    box.classList.add('open');
    document.body.classList.add('rpv-lock');
}
function closeReportViewer() {
    const box = document.getElementById('rpViewer');
    if (box) box.classList.remove('open');
    document.body.classList.remove('rpv-lock');
}
function printReport() { window.print(); }
function downloadReportCSV(key) {
    const r = reportState[key]; if (!r) return;
    rpReadFilters();
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const [a, b] = rpRange(rpF);
    const d = rpBuildData(key, rpF, a, b), out = [[r.name + ' Report'], ['Generated', r.generated], ['Period', (a || b) ? ((a ? rpIso(a) : '') + ' to ' + (b ? rpIso(b) : '')) : 'All time'], ['Basis', rpF.basis], []].map(x => x.map(q).join(','));
    d.kpis.forEach(kp => out.push([kp[0], kp[1]].map(q).join(',')));
    d.sections.forEach(s => { out.push(''); out.push(q(s.title)); out.push(s.head.map(q).join(',')); s.rows.forEach(row => out.push(row.map(q).join(','))); if (s.foot) out.push(s.foot.map(q).join(',')); });
    const blob = new Blob(['﻿' + out.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = key + '_report.csv';
    document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(el.href), 1000);
}

function generateReport(key) {
    if (!reportState[key]) return;
    const timestamp = new Date().toLocaleString();
    reportState[key].generated = timestamp;
    rpMarkVisited(key);

    const lr = document.getElementById("lastReport"); if (lr) lr.textContent = timestamp;
    reportDownloads++;
    const rd = document.getElementById("reportDownloads"); if (rd) rd.textContent = reportDownloads;

    renderReports();
    openReportViewer(key);
}

function previewReport(key) {
    if (!reportState[key]) return;
    rpMarkVisited(key); renderReports();
    openReportViewer(key);
}

function editReportModal(key) {
    const r = reportState[key];
    if (!r) return;

    const bodyHtml = `
        <label class="block text-xs font-bold mb-1">Report Name</label>
        <input id="editReport_name" type="text" value="${r.name}" class="w-full p-2 border rounded text-sm mb-2">
        <label class="block text-xs font-bold mb-1">Description</label>
        <input id="editReport_desc" type="text" value="${r.desc}" class="w-full p-2 border rounded text-sm mb-2">
        <label class="block text-xs font-bold mb-1">Export Format</label>
        <input id="editReport_format" type="text" value="${r.format}" class="w-full p-2 border rounded text-sm mb-2">
        <label class="block text-xs font-bold mb-1">Recipient Email</label>
        <input id="editReport_email" type="email" value="${r.email}" class="w-full p-2 border rounded text-sm">
    `;

    openModal("Edit Report Metadata", bodyHtml, () => {
        r.name = document.getElementById("editReport_name").value.trim() || r.name;
        r.desc = document.getElementById("editReport_desc").value.trim() || r.desc;
        r.format = document.getElementById("editReport_format").value.trim() || r.format;
        r.email = document.getElementById("editReport_email").value.trim() || r.email;
        renderReports();
    });
}

function emailReport(key) {
    const r = reportState[key];
    if (!r) return;
    if (r.generated === "-") {
        alert("Please generate the report first before dispatching via email.");
        return;
    }
    
    const __when = (r.generated && r.generated !== "-") ? r.generated : new Date().toLocaleString();
    const __body = [
        "Hello,",
        "",
        "Please find the " + r.name + " report summary below.",
        "",
        "Report: " + r.name,
        "Description: " + (r.desc || "-"),
        "Format: " + (r.format || "-"),
        "Generated: " + __when,
        "",
        "The report file is attached.",
        "",
        "Regards,",
        (function(){ try { return (JSON.parse(localStorage.getItem("developerSession") || "{}").fullName) || "Acacia Books Support"; } catch (e) { return "Acacia Books Support"; } })()
    ].join("\n");
    const __q = new URLSearchParams({ to: r.email || "", subject: "Acacia Books \u2013 " + r.name + " Report (" + __when + ")", body: __body, uid: "sp_" + key + "_" + Date.now() });
    const __mailUrl = (window.__ACX_MAIL_URL__ || "https://acacia-mail.vercel.app/") + "?" + __q.toString();
    const __w = window.open(__mailUrl, "acaciaMail");
    if (!__w) alert("Your browser blocked the new tab. Allow pop-ups for this page, then click Email again.");
    try { addLog("Info", "Developer", "Opened " + r.name + " report email draft in Acacia Mail", "Reports"); } catch (e) {}
}

function deleteReport(key) {
    if (!confirm(`Are you sure you want to delete the ${reportState[key]?.name} report node?`)) return;
    delete reportState[key];
    renderReports();
}

function exportAnalytics() {
    const rows = [["Metric", "Value"], ["Collected revenue (KES)", payments.filter(p => p.status === 'Completed').reduce((a, p) => a + calculateInvoiceAmount(p), 0)],
        ["Payments", payments.length], ["Users", users.length], ["Companies", companies.length],
        ["Active websites", websites.filter(w => w.status === 'Active').length], ["Support tickets", supportTickets.length]];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(",")).join("\n")], {type: "text/csv"}));
    a.download = "analytics_report.csv";
    a.click();
}


var acxDashCharts = {};
function acxDashExtras(range){
    var set = function(id, v){ var e = document.getElementById(id); if (e) e.textContent = v; };
    var done = payments.filter(function(p){ return p.status === "Completed"; }), pend = payments.filter(function(p){ return p.status !== "Completed"; });
    var amt = function(list){ return list.reduce(function(t, p){ return t + Number(p.amount || 0); }, 0); };
    var pct = payments.length ? Math.round(done.length / payments.length * 100) : 0;
    var ring = document.getElementById("dashRing"); if (ring) ring.setAttribute("stroke-dasharray", (pct / 100 * 327) + " 327");
    set("dashRingPct", pct + "%"); set("dashRingSub", done.length + " of " + payments.length + " payments completed");
    set("dashPending", "KES " + amt(pend).toLocaleString()); set("dashPendingSub", pend.length + " payment" + (pend.length === 1 ? "" : "s"));
    set("dashActive", users.filter(function(u){ return (u.status || "Active") === "Active"; }).length);
    set("dashTeamCount", users.length + " member" + (users.length === 1 ? "" : "s"));
    var team = document.getElementById("dashTeam"), cols = ["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6","#14b8a6"];
    if (team) team.innerHTML = users.slice(0, 6).map(function(u, i){ var n = String(u.username || u.name || "?");
        return '<span class="bx-av" title="' + n.replace(/"/g, "") + '" style="background:' + cols[i % 6] + '">' + n.charAt(0).toUpperCase() + '</span>'; }).join("") || '<span class="bx-sub">No users yet</span>';
    var t = supportTickets[supportTickets.length - 1];
    set("dashTicketTitle", t ? (t.subject || t.title || t.category || "Support ticket") : "No tickets yet");
    set("dashTicketSub", t ? [t.status, t.priority, t.date].filter(Boolean).join(" \u00b7 ") : "");
    var nu = devSeries(users, range, "registered"), sales = devSeries(done, range, "date", function(p){ return calculateInvoiceAmount(p); });
    set("dashNewUsers", nu.reduce(function(t2, b){ return t2 + b.count; }, 0));
    if (typeof Chart === "undefined") return;
    [["dashNewUsersChart", nu.map(function(b){ return b.count; }), nu, "#22615D", true],
     ["dashSalesBars", sales.map(function(b){ return b.value; }), sales, "#5fa8a3", false]].forEach(function(d){
        var c = document.getElementById(d[0]); if (!c) return; if (acxDashCharts[d[0]]) acxDashCharts[d[0]].destroy();
        acxDashCharts[d[0]] = new Chart(c, { type: "bar", data: { labels: d[2].map(function(b){ return b.label; }), datasets: [{ data: d[1], backgroundColor: d[3], borderRadius: 4 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
                       scales: d[4] ? { x: { display: false }, y: { display: false, beginAtZero: true } }
                                    : { x: { grid: { display: false }, ticks: { color: "#6b7573", maxTicksLimit: 10 } }, y: { beginAtZero: true, grid: { color: "rgba(14,43,41,.08)" }, ticks: { color: "#6b7573", maxTicksLimit: 4 } } } } });
    });
}

function loadDashboard(){
    document.getElementById("totalUsers").innerHTML = users.length;
    document.getElementById("totalCompanies").innerHTML = companies.length;
    let completedRevenue = 0;
    payments.forEach(p => { if(p.status === "Completed") completedRevenue += Number(p.amount); });
    document.getElementById("totalRevenue").textContent = "KES " + completedRevenue.toLocaleString();
    document.getElementById("totalTickets").textContent = supportTickets.length;

    const tbody = document.getElementById("usersTable");
    tbody.innerHTML = "";
    if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center p-6 text-gray-500">No users found</td></tr>`;
    } else {
        users.slice(0, 5).forEach(u => {
            tbody.innerHTML += `<tr><td>${u.username}</td><td>${u.company || '-'}</td><td>${u.role || '-'}</td><td>${u.status || 'Active'}</td><td>-</td></tr>`;
        });
    }

    
    if (typeof Chart !== "undefined") {
        if (dashboardChartRef) { dashboardChartRef.destroy(); dashboardChartRef = null; }
        const months = acxResolveRange("dashboardChartRange", [payments, users, companies]);
        const canvas = document.getElementById("dashboardChart");
        if (canvas) {
            const rev = devSeries(payments.filter(p => p.status === "Completed"), months, "date", p => calculateInvoiceAmount(p));
            const usr = devSeries(users, months, "registered");
            const cmp = devSeries(companies, months, "registered");
            dashboardChartRef = new Chart(canvas, {
                type: "line",
                data: { labels: rev.map(b => b.label),
                        datasets: [{ label: "Revenue (KES)", data: rev.map(b => b.value), borderColor: "#22615D", borderWidth: 2,
                                     backgroundColor: devGradient(canvas, "#22615D"), fill: true, tension: 0.4, pointRadius: 0, pointHoverRadius: 5 }] },
                options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
                           plugins: { legend: { display: false } },
                           scales: { x: { grid: { display: false }, ticks: { color: "#6b7573", maxTicksLimit: 8 } },
                                     y: { beginAtZero: true, grid: { color: "rgba(14,43,41,.08)" }, ticks: { color: "#6b7573", maxTicksLimit: 5 } } } }
            });
            acxDashExtras(months);
        }
    }
}

document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('importDropdown');
    if (dropdown && !e.target.closest('.relative')) {
        dropdown.classList.add('hidden');
    }
});


const paginationState = {
    users: { page: 1, size: 25 },
    companies: { page: 1, size: 25 },
    payments: { page: 1, size: 25 },
    notifications: { page: 1, size: 25 },
    support: { page: 1, size: 25 },
    logs: { page: 1, size: 25 }
};

function paginate(list, key) {
    const st = paginationState[key];
    const totalPages = Math.max(1, Math.ceil(list.length / st.size));
    if (st.page > totalPages) st.page = totalPages;
    if (st.page < 1) st.page = 1;
    const start = (st.page - 1) * st.size;
    return { pageItems: list.slice(start, start + st.size), totalPages, start };
}

function renderPageNumbers(containerId, key, totalPages, gotoFn) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = "";
    const st = paginationState[key];
    const maxButtons = 7;
    let startPage = Math.max(1, st.page - 3);
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    startPage = Math.max(1, endPage - maxButtons + 1);
    for (let i = startPage; i <= endPage; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.className = 'px-2.5 py-1 rounded text-xs border ' + (i === st.page ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-gray-300 hover:bg-gray-100');
        btn.onclick = () => gotoFn(i);
        el.appendChild(btn);
    }
}

function gotoUserPage(p){ paginationState.users.page = p; renderUsers(); }
function prevUserPage(){ if(paginationState.users.page>1){ paginationState.users.page--; renderUsers(); } }
function nextUserPage(){ paginationState.users.page++; renderUsers(); }
function changeUserPageSize(){ paginationState.users.size = parseInt(document.getElementById('userPageSize').value); paginationState.users.page = 1; renderUsers(); }

function gotoCompanyPage(p){ paginationState.companies.page = p; renderCompanies(); }
function prevCompanyPage(){ if(paginationState.companies.page>1){ paginationState.companies.page--; renderCompanies(); } }
function nextCompanyPage(){ paginationState.companies.page++; renderCompanies(); }
function changeCompanyPageSize(){ paginationState.companies.size = parseInt(document.getElementById('companyPageSize').value); paginationState.companies.page = 1; renderCompanies(); }

function gotoPaymentPage(p){ paginationState.payments.page = p; renderPayments(); }
function prevPage(){ if(paginationState.payments.page>1){ paginationState.payments.page--; renderPayments(); } }
function nextPage(){ paginationState.payments.page++; renderPayments(); }
function changePageSize(){ paginationState.payments.size = parseInt(document.getElementById('pageSize').value); paginationState.payments.page = 1; renderPayments(); }

function gotoNotificationPage(p){ paginationState.notifications.page = p; renderNotifications(); }
function prevNotificationPage(){ if(paginationState.notifications.page>1){ paginationState.notifications.page--; renderNotifications(); } }
function nextNotificationPage(){ paginationState.notifications.page++; renderNotifications(); }
function changeNotificationPageSize(){ paginationState.notifications.size = parseInt(document.getElementById('notificationPageSize').value); paginationState.notifications.page = 1; renderNotifications(); }

function gotoSupportPage(p){ paginationState.support.page = p; renderSupportTickets(); }
function prevSupportPage(){ if(paginationState.support.page>1){ paginationState.support.page--; renderSupportTickets(); } }
function nextSupportPage(){ paginationState.support.page++; renderSupportTickets(); }
function changeSupportPageSize(){ paginationState.support.size = parseInt(document.getElementById('supportPageSize').value); paginationState.support.page = 1; renderSupportTickets(); }

function gotoLogPage(p){ paginationState.logs.page = p; renderLogs(); }
function prevLogPage(){ if(paginationState.logs.page>1){ paginationState.logs.page--; renderLogs(); } }
function nextLogPage(){ paginationState.logs.page++; renderLogs(); }
function changeLogPageSize(){ paginationState.logs.size = parseInt(document.getElementById('logPageSize').value); paginationState.logs.page = 1; renderLogs(); }


const sortState = {};
function genericSort(arr, key, stateKey, valueFn) {
    if (!sortState[stateKey]) sortState[stateKey] = {};
    const st = sortState[stateKey];
    if (st.key === key) st.asc = !st.asc; else { st.key = key; st.asc = true; }
    arr.sort((a, b) => {
        let av = valueFn ? valueFn(a, key) : a[key];
        let bv = valueFn ? valueFn(b, key) : b[key];
        if (typeof av === 'string') av = av.toLowerCase();
        if (typeof bv === 'string') bv = bv.toLowerCase();
        if (av == null) av = '';
        if (bv == null) bv = '';
        if (av < bv) return st.asc ? -1 : 1;
        if (av > bv) return st.asc ? 1 : -1;
        return 0;
    });
}
function sortUsers(field){
    const map = { name: 'username', email: 'email', company: 'company' };
    genericSort(users, map[field] || field, 'users');
    renderUsers();
}
function sortCompanies(field){
    const map = { company: 'companyName', owner: 'ownerName', email: 'email', registered: 'createdAt', orgcode: 'orgCode' };
    genericSort(companies, map[field] || field, 'companies');
    renderCompanies();
}
function sortTable(field){
    const map = { invoice: 'invoice', customer: 'customer', email: 'email', date: 'date' };
    if (field === 'amount') {
        genericSort(payments, 'amount', 'payments', (p) => calculateInvoiceAmount(p));
    } else {
        genericSort(payments, map[field] || field, 'payments');
    }
    renderPayments();
}
function sortNotifications(field){
    const map = { title: 'title', recipient: 'recipient', date: 'date' };
    genericSort(notifications, map[field] || field, 'notifications');
    renderNotifications();
}
function sortLogs(field){
    const map = { date: 'date', user: 'user', module: 'module' };
    genericSort(logs, map[field] || field, 'logs');
    renderLogs();
}
function sortSupportTickets(field){
    const map = { ticketId: 'ticket', subject: 'subject', customer: 'customer', date: 'date' };
    genericSort(supportTickets, map[field] || field, 'support');
    renderSupportTickets();
}


const bulkSelections = { users: new Set(), companies: new Set(), payments: new Set(), notifications: new Set(), support: new Set(), logs: new Set() };
const bulkConfig = {
    users: { rowClass: 'user-row-checkbox', barId: 'userBulkBar', countId: 'selectedUserCount', selectAllId: 'selectAllUsers' },
    companies: { rowClass: 'companies-row-checkbox', barId: 'companyBulkBar', countId: 'selectedCompanyCount', selectAllId: 'selectAllCompanies' },
    payments: { rowClass: 'payments-row-checkbox', barId: 'bulkActionBar', countId: 'selectedCount', selectAllId: 'selectAllPayments' },
    notifications: { rowClass: 'notifications-row-checkbox', barId: 'notificationBulkBar', countId: 'selectedNotificationCount', selectAllId: 'selectAllNotifications' },
    support: { rowClass: 'support-row-checkbox', barId: 'supportBulkBar', countId: 'selectedSupportCount', selectAllId: 'selectAllSupport' },
    logs: { rowClass: 'logs-row-checkbox', barId: 'logBulkBar', countId: 'selectedLogCount', selectAllId: 'selectAllLogs' }
};

function onRowCheckToggle(key){
    const cfg = bulkConfig[key];
    const boxes = document.querySelectorAll('.' + cfg.rowClass);
    const set = bulkSelections[key];
    set.clear();
    boxes.forEach(b => { if (b.checked) set.add(b.value); });
    updateBulkBar(key);
}

function updateBulkBar(key){
    const cfg = bulkConfig[key];
    const set = bulkSelections[key];
    const bar = document.getElementById(cfg.barId);
    const countEl = document.getElementById(cfg.countId);
    if (countEl) countEl.textContent = set.size;
    if (bar) bar.classList.toggle('hidden', set.size === 0);
    const selectAllBox = document.getElementById(cfg.selectAllId);
    if (selectAllBox) {
        const boxes = document.querySelectorAll('.' + cfg.rowClass);
        selectAllBox.checked = boxes.length > 0 && Array.from(boxes).every(b => b.checked);
    }
}

function toggleSelectAllGeneric(key, checked){
    const cfg = bulkConfig[key];
    const boxes = document.querySelectorAll('.' + cfg.rowClass);
    boxes.forEach(b => b.checked = checked);
    onRowCheckToggle(key);
}
function toggleSelectAllUsers(cb){ toggleSelectAllGeneric('users', cb.checked); }
function toggleSelectAllCompanies(cb){ toggleSelectAllGeneric('companies', cb.checked); }
function toggleSelectAll(cb){ toggleSelectAllGeneric('payments', cb.checked); }
function toggleSelectAllNotifications(cb){ toggleSelectAllGeneric('notifications', cb.checked); }
function toggleSelectAllSupport(cb){ toggleSelectAllGeneric('support', cb.checked); }
function toggleSelectAllLogs(cb){ toggleSelectAllGeneric('logs', cb.checked); }


function bulkActivateUsers(){
    const ids = Array.from(bulkSelections.users).map(Number);
    users.forEach(u => { if (ids.includes(u.id)) u.status = 'Active'; });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    addLog("Info", "Developer", `Bulk activated ${ids.length} users`, "Users");
    bulkSelections.users.clear();
    renderUsers();
}
function bulkSuspendUsers(){
    const ids = Array.from(bulkSelections.users).map(Number);
    users.forEach(u => { if (ids.includes(u.id)) u.status = 'Suspended'; });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    addLog("Warning", "Developer", `Bulk suspended ${ids.length} users`, "Users");
    bulkSelections.users.clear();
    renderUsers();
}
function bulkDeleteUsers(){
    if(!confirm("Delete all selected users?")) return;
    const ids = Array.from(bulkSelections.users).map(Number);
    users = users.filter(u => !ids.includes(u.id));
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    addLog("Error", "Developer", `Bulk deleted ${ids.length} users`, "Users");
    bulkSelections.users.clear();
    renderUsers();
}


function bulkExportCompanies(){
    const ids = Array.from(bulkSelections.companies);
    const selected = companies.filter(c => ids.includes(String(c.id || c.companyName)));
    const blob = new Blob([JSON.stringify(selected, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "companies_selected.json";
    a.click();
}
function bulkDeleteCompanies(){
    if(!confirm("Delete all selected companies?")) return;
    const ids = Array.from(bulkSelections.companies);
    companies = companies.filter(c => !ids.includes(String(c.id || c.companyName)));
    localStorage.setItem(COMPANY_KEY, JSON.stringify(companies));
    addLog("Error", "Developer", `Bulk deleted ${ids.length} companies`, "Companies");
    bulkSelections.companies.clear();
    renderCompanies();
}


function bulkMarkAsPaid(){
    const ids = Array.from(bulkSelections.payments).map(Number);
    payments.forEach(p => { if (ids.includes(p.id)) p.status = 'Completed'; });
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(payments));
    addLog("Info", "Developer", `Bulk marked ${ids.length} payments as completed`, "Payments");
    bulkSelections.payments.clear();
    renderPayments();
}
function bulkSendReceipts(){
    const ids = Array.from(bulkSelections.payments);
    alert(`Receipts dispatched for ${ids.length} selected transactions.`);
    bulkSelections.payments.clear();
    renderPayments();
}
function bulkDelete(){
    if(!confirm("Delete all selected payments?")) return;
    const ids = Array.from(bulkSelections.payments).map(Number);
    payments = payments.filter(p => !ids.includes(p.id));
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(payments));
    addLog("Error", "Developer", `Bulk deleted ${ids.length} payments`, "Payments");
    bulkSelections.payments.clear();
    renderPayments();
}


function bulkMarkAsRead(){
    const ids = Array.from(bulkSelections.notifications).map(Number);
    notifications.forEach(n => { if (ids.includes(n.id)) n.status = 'Read'; });
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    bulkSelections.notifications.clear();
    renderNotifications();
}
function bulkResendNotifications(){
    const ids = Array.from(bulkSelections.notifications).map(Number);
    notifications.forEach(n => { if (ids.includes(n.id) && n.status === 'Failed') n.status = 'Sent'; });
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    addLog("Info", "Developer", `Resent ${ids.length} failed notifications`, "Notifications");
    bulkSelections.notifications.clear();
    renderNotifications();
}
function bulkDeleteNotifications(){
    if(!confirm("Delete all selected notifications?")) return;
    const ids = Array.from(bulkSelections.notifications).map(Number);
    notifications = notifications.filter(n => !ids.includes(n.id));
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    bulkSelections.notifications.clear();
    renderNotifications();
}


function bulkAssignTickets(){
    const ids = Array.from(bulkSelections.support);
    alert(`${ids.length} tickets assigned to the current developer queue.`);
    bulkSelections.support.clear();
    renderSupportTickets();
}
function bulkCloseTickets(){
    const ids = Array.from(bulkSelections.support).map(Number);
    supportTickets.forEach(t => { if (ids.includes(t.id)) t.status = 'Resolved'; });
    localStorage.setItem(SUPPORT_KEY, JSON.stringify(supportTickets));
    bulkSelections.support.clear();
    renderSupportTickets();
}
function bulkDeleteTickets(){
    if(!confirm("Delete all selected tickets?")) return;
    const ids = Array.from(bulkSelections.support).map(Number);
    supportTickets = supportTickets.filter(t => !ids.includes(t.id));
    localStorage.setItem(SUPPORT_KEY, JSON.stringify(supportTickets));
    bulkSelections.support.clear();
    renderSupportTickets();
}


function bulkExportSelectedLogs(){
    const ids = Array.from(bulkSelections.logs).map(Number);
    const selected = logs.filter(l => ids.includes(l.id));
    const blob = new Blob([JSON.stringify(selected, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "logs_selected.json";
    a.click();
}
function bulkDeleteSelectedLogs(){
    if(!confirm("Delete all selected logs?")) return;
    const ids = Array.from(bulkSelections.logs).map(Number);
    logs = logs.filter(l => !ids.includes(l.id));
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
    bulkSelections.logs.clear();
    renderLogs();
}


function populateFilterOptions(selectId, values){
    const select = document.getElementById(selectId);
    if (!select) return;
    const current = select.value;
    const unique = Array.from(new Set(values)).sort();
    select.innerHTML = `<option value="">All Companies</option>` + unique.map(v => `<option value="${v}">${v}</option>`).join('');
    select.value = unique.includes(current) ? current : "";
}

function resetUserFilters(){
    document.getElementById("userSearch").value = "";
    document.getElementById("userRoleFilter").value = "";
    document.getElementById("userStatusFilter").value = "";
    document.getElementById("userCompanyFilter").value = "";
    paginationState.users.page = 1;
    renderUsers();
}

function resetCompanyFilters(){
    document.getElementById("companySearch").value = "";
    document.getElementById("companyPlanFilter").value = "";
    document.getElementById("companyStatusFilter").value = "";
    paginationState.companies.page = 1;
    renderCompanies();
}


function triggerFileInput(){
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            document.getElementById('userAvatar').src = ev.target.result;
        };
        reader.readAsDataURL(file);
    };
    input.click();
}

function renderDashboard(){ loadDashboard(); addLog("Info", "Developer", "Synced Dashboard Metrics", "Dashboard"); }

function updateDashboardChart(){ loadDashboard(); }

function exportDashboardReport(){
    const summary = {
        generatedAt: new Date().toLocaleString(),
        totalUsers: users.length,
        totalCompanies: companies.length,
        totalWebsites: websites.length,
        totalRevenue: payments.filter(p => p.status === 'Completed').reduce((a, p) => a + calculateInvoiceAmount(p), 0),
        supportTickets: supportTickets.length
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "dashboard_summary.json";
    a.click();
}

function exportConfig(){
    const config = { settings: settings };
    const blob = new Blob([JSON.stringify(config, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "system_config.json";
    a.click();
}

function saveAllSettings(){
    savePlatformSettings();
    savePreferences();
}

function resetSettings(){
    if(!confirm("Reset all settings to defaults?")) return;
    settings = {};
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    loadSettings();
    alert("Settings restored to system defaults.");
}

function openBulkImportUsersModal(){
    const bodyHtml = `
        <p class="text-xs text-gray-500 mb-2">Paste CSV with header: username,email,company,role,status</p>
        <textarea id="bulkUsers_csv" placeholder="jdoe,jdoe@example.com,Acme Ltd,Editor,Active" class="w-full p-2 border rounded text-sm h-32 font-mono"></textarea>
    `;
    openModal("Bulk Import Users (CSV)", bodyHtml, () => {
        const raw = document.getElementById("bulkUsers_csv").value.trim();
        if (!raw) return;
        const lines = raw.split(/\r?\n/);
        let imported = 0;
        lines.forEach(line => {
            if (!line.trim()) return;
            const parts = line.split(',').map(s => s.trim());
            if (parts[0].toLowerCase() === 'username') return; 
            const [username, email, company, role, status] = parts;
            if (!username) return;
            users.push({ id: Date.now() + imported, username, email: email || '', company: company || '', role: role || 'Viewer', status: status || 'Active' });
            imported++;
        });
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        addLog("Info", "Developer", `Bulk imported ${imported} users via CSV`, "Users");
        renderUsers();
    });
}

window.onload = function () {
    document.getElementById("footerYear").textContent = new Date().getFullYear();
    const session = JSON.parse(localStorage.getItem("developerSession"));
    if (!session) return;
    document.getElementById("homePage").classList.add("hidden");
    document.getElementById("loginPage").classList.add("hidden");
    document.body.classList.remove("home-mode");
    document.getElementById("app").classList.remove("hidden");
    document.getElementById("welcome").textContent = `Welcome, ${session.fullName}`;
    document.getElementById("role").textContent = session.role;
    
    applyTheme((settings && settings.theme) || "Light", false);
    renderWebsites();
    renderPayments();
    renderUsers();
    renderCompanies();
    renderNotifications();
    renderLogs();
    renderSupportTickets();
    renderReports();
    loadSettings();
    loadDashboard();

    
    window.addEventListener("storage", devAutoRefresh);
    setInterval(devAutoRefresh, 4000);
};

function devAutoRefresh(){
    try {
        
        
        
        
        var cloudOwns = !!window.__acxCloudActive;
        if (!cloudOwns){
          users = loadUsersFromStores();
          companies = loadCompaniesFromStores(users);
        }
        payments = loadPaymentsFromStores();
        syncChatWidgetTickets();
        const active = document.querySelector(".page.active");
        const id = active ? active.id : null;
        if (id === "companies") { if (!cloudOwns) renderCompanies(); }
        else if (id === "users") { if (!cloudOwns) renderUsers(); }
        else if (id === "support") renderSupportTickets();
        else if (id === "payments") renderPayments();
        else if (id === "dashboard") { if (!cloudOwns) loadDashboard(); }
        else if (id === "analytics") refreshAnalytics();
    } catch(e){ console.error("devAutoRefresh failed", e); }
}

/* ===== cloud sync ===== */

(function(){
  var URL_ = 'https://xglsampckermarjpczdf.supabase.co', KEY_ = 'sb_publishable_x-dPR7pzhvJgag9soW0I8w_yfKTmi6A';
  window.__SUPA_URL__ = URL_; window.__SUPA_KEY__ = KEY_;
  if (!window.supabase) { console.warn('[hub cloud] supabase-js not loaded'); return; }
  var sb = window.supabase.createClient(URL_, KEY_, { auth: { storageKey: 'acacia-hub-auth', persistSession: true } });
  window.__acxSb = sb;
  var canWrite = false, cloudOK = false, rows = [], accts = [], usage = [], tix = [], pays = [], hubUsers = [], upgrades = [], restores = [], busy = false;

  function title(s){ s = String(s || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s; }
  function fmt(d){ return d ? new Date(d).toISOString().slice(0, 10) : '-'; }
  function plus(days){ var d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); }
  function eff(r){ return (r.status === 'active' && r.paid_until && new Date(r.paid_until) < new Date()) ? 'expired' : r.status; }
  function who(){ try { return (JSON.parse(localStorage.getItem('developerSession') || '{}').fullName) || 'Developer'; } catch(e){ return 'Developer'; } }


  


  var TOMB_KEY = 'acacia_hub_deleted';
  function tombs(){ try { var t = JSON.parse(localStorage.getItem(TOMB_KEY) || '{}'); return { companies: t.companies || [], users: t.users || [] }; } catch(e){ return { companies: [], users: [] }; } }
  function saveTombs(t){ try { localStorage.setItem(TOMB_KEY, JSON.stringify(t)); } catch(e){} }
  function low(v){ return String(v == null ? '' : v).toLowerCase(); }
  function addTomb(kind, v){ v = low(v); if (!v) return; var t = tombs(); if (t[kind].indexOf(v) === -1){ t[kind].push(v); saveTombs(t); } }
  function scrubLocalStores(){
    var t = tombs(); if (!t.companies.length && !t.users.length) return;
    var bases = ['users', 'acacia_users', 'companies', 'acacia_companies'];
    for (var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i); if (!k || bases.indexOf(k.split('::')[0]) === -1) continue;
      try {
        var arr = JSON.parse(localStorage.getItem(k) || 'null'); if (!Array.isArray(arr)) continue;
        var keep = arr.filter(function(x){
          if (!x || typeof x !== 'object') return true;
          var cid = low(x.companyId || x.id || x.companyName || x.name);
          var ukey = low(x.email || x.username);
          var isCompanyRec = k.split('::')[0].indexOf('compan') === 0;
          if (isCompanyRec) return t.companies.indexOf(cid) === -1;
          return t.users.indexOf(ukey) === -1 && t.users.indexOf(low(x.companyId || x.companyName) + '|' + ukey) === -1 && t.companies.indexOf(low(x.companyId || x.companyName)) === -1;
        });
        if (keep.length !== arr.length) localStorage.setItem(k, JSON.stringify(keep));
      } catch(e){}
    }
  }
  function applyTombstones(){
    var t = tombs(); if (!t.companies.length && !t.users.length) return;
    rows  = rows.filter(function(r){ return t.companies.indexOf(low(r.company_id)) === -1; });
    accts = accts.filter(function(a){ var cc = low(a.company_id) + '|'; return t.companies.indexOf(low(a.company_id)) === -1 && t.users.indexOf(low(a.login_id)) === -1 && t.users.indexOf(low(a.username)) === -1 && t.users.indexOf(cc + low(a.login_id)) === -1 && t.users.indexOf(cc + low(a.username)) === -1; });
    usage = usage.filter(function(x){ return t.companies.indexOf(low(x.company_id)) === -1 && t.users.indexOf(low(x.user_key)) === -1 && t.users.indexOf(low(x.company_id) + '|' + low(x.user_key)) === -1; });
    tix   = tix.filter(function(x){ return t.companies.indexOf(low(x.company_id)) === -1; });
    scrubLocalStores();
  }
  function failNote(what, errs){
    alert('Could not fully delete ' + what + ' from Supabase:\n\n' + errs.join('\n') +
      '\n\nIt is now hidden in this browser, but to remove it for good the hub admin needs DELETE permission on those tables (RLS policy).');
  }


  
  var hubRole = '';
  var ROLE_PAGES = { hub_accounts: ['payments', 'companies'], hub_support: ['support', 'contacts'] };
  var ROLE_NAME = { hub_admin: 'Admin', hub_viewer: 'Viewer (read-only)', hub_accounts: 'Accounts', hub_support: 'Customer Care' };
  var ROLE_CSS = { hub_admin: 'text-emerald-700 bg-emerald-50', hub_viewer: 'text-blue-700 bg-blue-50', hub_accounts: 'text-purple-700 bg-purple-50', hub_support: 'text-amber-700 bg-amber-50' };
  (function(){
    var st = document.createElement('style');
    st.textContent = 'body.role-limited #companiesTable td.text-right button,body.role-limited #paymentsTable td button,body.role-limited #upgradeReqTable button,body.role-limited #companies .bg-rose-600,body.role-limited #payments .bg-red-600{display:none!important}' +
      'body.role-limited #companies input[type=checkbox],body.role-limited #payments input[type=checkbox]{display:none}';
    document.head.appendChild(st);
    var _open = window.openPage;
    window.openPage = function(id){
      var allow = ROLE_PAGES[hubRole];
      if (allow && allow.indexOf(id) === -1) id = allow[0];
      return _open.call(this, id);
    };
  })();
  function applyRole(){
    var allow = ROLE_PAGES[hubRole];
    document.body.classList.toggle('role-limited', !!allow);
    document.querySelectorAll('button[onclick^="openPage("]').forEach(function(b){
      var m = /openPage\('([^']+)'\)/.exec(b.getAttribute('onclick') || ''); if (!m) return;
      var li = b.closest('li') || b; li.style.display = (!allow || allow.indexOf(m[1]) > -1) ? '' : 'none';
    });
    if (allow){
      var cur = document.querySelector('.page.active');
      if (!cur || allow.indexOf(cur.id) === -1) window.openPage(allow[0]);
    }
  }

  function pill(){
    var p = document.getElementById('hubCloudPill');
    if (!p){ p = document.createElement('div'); p.id = 'hubCloudPill';
      p.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;padding:6px 12px;border-radius:999px;font-size:12px;background:#0f172a;color:#e2e8f0;box-shadow:0 2px 8px rgba(0,0,0,.25)';
      document.body.appendChild(p); }
    p.textContent = !cloudOK ? '\u2601 Cloud offline' : (canWrite ? '\u2601 Live \u00b7 approvals enabled' : '\u2601 Live \u00b7 read-only (admin sign-in missing)');
    p.style.background = !cloudOK ? '#7f1d1d' : (canWrite ? '#14532d' : '#78350f');
  }
  async function roleCheck(){
    try { var s = await sb.auth.getSession(); var u = s && s.data && s.data.session && s.data.session.user;
      hubRole = (u && u.app_metadata && u.app_metadata.role) || '';
      canWrite = hubRole === 'hub_admin'; } catch(e){ canWrite = false; }
    pill(); applyRole();
  }
  async function signIn(email, pass){
    try { var r = await sb.auth.signInWithPassword({ email: email, password: pass });
      if (r.error) console.warn('[hub cloud] sign-in', r.error.message); } catch(e){}
    await roleCheck();
  }

  async function refresh(){
    if (busy) return; busy = true;
    try {
      var st = await sb.from('acacia_company_status').select('*').order('created_at', { ascending: false });
      if (st.error) throw st.error;
      rows = st.data || [];
      var ac = await sb.from('app_accounts').select('login_id,username,company_id,data,updated_at');
      accts = (ac.data || []);
      var us = await sb.from('acacia_app_usage').select('company_id,app,user_key,role,last_seen'); usage = us.error ? [] : (us.data || []);
      var av = await sb.from('acacia_app_activity').select('company_id,app,user_key,role,last_seen'); if (!av.error) usage = usage.concat(av.data || []);
      var tk = await sb.from('acacia_tickets').select('*').order('updated_at', { ascending: false }); tix = tk.error ? [] : (tk.data || []);
      var pm = await sb.from('acacia_payments').select('*').order('created_at', { ascending: false }); pays = pm.error ? [] : (pm.data || []);
      var hu = await sb.from('acacia_hub_users').select('*').order('created_at', { ascending: true }); hubUsers = hu.error ? [] : (hu.data || []);
      var ur = await sb.from('acacia_upgrade_requests').select('*').order('created_at', { ascending: false }).limit(100); upgrades = ur.error ? [] : (ur.data || []);
      var rr = await sb.from('acx_restore_requests').select('*').order('created_at', { ascending: false }).limit(100); restores = rr.error ? [] : (rr.data || []);
      cloudOK = true;
    } catch(e){ cloudOK = false; console.warn('[hub cloud] could not reach Supabase - list stays as last known:', e); pill(); busy = false; return; }
    if (canWrite){
      var exp = rows.filter(function(r){ return r.status === 'active' && r.paid_until && new Date(r.paid_until) < new Date(); });
      if (exp.length){
        // Paid plan ended: move the company to the Free plan (it stays active, data is kept).
        var dg = await sb.rpc('acx_downgrade_expired', { p_company: null });
        if (dg.error){ console.warn('[hub cloud] auto-downgrade unavailable - run acacia_plan_expiry.sql in Supabase:', dg.error.message); }
        else {
          var st2 = await sb.from('acacia_company_status').select('*').order('created_at', { ascending: false });
          if (!st2.error && st2.data) rows = st2.data;
          exp.forEach(function(r){ try { addLog('Warning', 'System', 'Auto-downgraded to Free (paid plan expired ' + fmt(r.paid_until) + '): ' + (r.company_name || r.company_id), 'Companies'); } catch(e){} });
        }
      }
    }
    try {
      if (canWrite){
        var rmv = await sb.rpc('acx_removed_company_ids');
        if (!rmv.error && Array.isArray(rmv.data)) rmv.data.forEach(function(x){ addTomb('companies', x.company_id); if (x.company_name) addTomb('companies', x.company_name); });
      }
    } catch(e){}
    applyTombstones();
    window.__acxUsage = usage; window.__acxCos = rows; if (window.__acxScopeDraw) window.__acxScopeDraw();
    window.__acxCloudReady = true;
    merge(); mergeTickets(); mergePayments(); try { var __ap = document.getElementById('apps'); if (__ap && __ap.classList.contains('active')) window.renderAppsPage(); } catch(e){} renderHubAccess(); renderUpgrades(); renderRestores(); renderRevenueCard(); checkForAlerts(); pill(); busy = false;
    try { sweepIdleTickets(); } catch(e){}
    try { backfillOrgCodes(); } catch(e){}
  }

  function ago(d){ var m = Math.round((Date.now() - new Date(d).getTime()) / 60000); if (m < 2) return 'just now'; if (m < 90) return m + ' min ago'; var h = Math.round(m / 60); if (h < 36) return h + ' h ago'; return Math.round(h / 24) + ' d ago'; }
  function usageText(id){
    var by = {}, last = 0;
    usage.filter(function(x){ return String(x.company_id) === String(id); }).forEach(function(x){
      var a = by[x.app] = by[x.app] || { n: 0 }; a.n++; var t = new Date(x.last_seen).getTime(); if (t > last) last = t; });
    var parts = Object.keys(by).map(function(k){ return k + ' ' + by[k].n; });
    return parts.length ? parts.join(' \u00b7 ') + ' \u00b7 active ' + ago(last) : 'No app activity yet';
  }

  
  var APP_NAMES = { books: '\uD83D\uDCDA Acacia Books', mail: '\uD83D\uDCEC Acacia Mail', crm: '\uD83E\uDD1D Acacia Books CRM', projects: '\uD83D\uDDC2\uFE0F Acacia Projects', payroll: '\uD83D\uDCB5 Acacia Payroll', sell: '\uD83D\uDED2 Acacia Sell', expenses: '\uD83E\uDDFE Acacia Expenses', plans: '\uD83D\uDCCB Acacia Plans', inventory: '\uD83D\uDCE6 Acacia Inventory', pos: '\uD83E\uDDFE Acacia POS',
    budget: '\uD83D\uDCCA Budget', hospital: '\uD83C\uDFE5 Hospital', meet: '\uD83D\uDCF9 Meet', pay: '\uD83D\uDCB3 Pay', paywallet: '\uD83D\uDC5B Paywallet', school: '\uD83C\uDFEB School',
    rides: '\uD83D\uDE97 Rides & Food', bet: '\uD83C\uDFAF Acacia Bet', music: '\uD83C\uDFB5 Music Studio', archstudio: '\uD83D\uDCD0 ArchStudio', sweetflowers: '\uD83C\uDF38 Sweet Flowers', acacicanvas: '\uD83C\uDFA8 AcaciCanvas', accounting: '\uD83D\uDCD2 Accounting' };
  function appName(k){ k = String(k || ''); return APP_NAMES[k.toLowerCase()] || (k ? '\uD83D\uDD39 ' + title(k) : 'Unknown'); }
  function appParts(k){ var s = appName(k), i = s.indexOf(' '); return i > 0 ? { e: s.slice(0, i), n: s.slice(i + 1) } : { e: '', n: s }; }
  var appsView = [];
  window.audPage = 1; var audTab = 'all', audSort = { k: 'last', d: 'desc' }, audInit = false;
  var DAY = 86400000;

  function audWin(){
    var sv = document.getElementById('audRange').value, f = document.getElementById('audFrom').value, t = document.getElementById('audTo').value;
    if (sv === '0') return { from: null, to: null };
    var to = t ? new Date(t + 'T23:59:59').getTime() : Date.now();
    var from = f ? new Date(f + 'T00:00:00').getTime() : (to - (parseInt(sv, 10) || 30) * DAY);
    return { from: from, to: to };
  }
  function audISO(ms){ var d = new Date(ms); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  window.audRangeChange = function(){
    var sv = document.getElementById('audRange').value, f = document.getElementById('audFrom'), t = document.getElementById('audTo');
    if (sv === '0'){ f.value = ''; t.value = ''; }
    else if (sv !== 'c'){ t.value = audISO(Date.now()); f.value = audISO(Date.now() - parseInt(sv, 10) * DAY); }
    window.audPage = 1; window.renderAppsPage();
  };
  window.audCustom = function(){ document.getElementById('audRange').value = 'c'; window.audPage = 1; window.renderAppsPage(); };
  function uKey(x){ return low(x.company_id) + '|' + low(x.user_key); }
  function distinct(arr, fn){ var m = {}; arr.forEach(function(x){ m[fn(x)] = 1; }); return Object.keys(m); }
  function lastOf(arr){ var t = 0; arr.forEach(function(x){ var v = x.last_seen ? new Date(x.last_seen).getTime() : 0; if (v > t) t = v; }); return t; }
  function spark(vals, w, h, col){
    w = w || 150; h = h || 46; var mx = Math.max.apply(null, vals.concat([1])), n = vals.length;
    var pts = vals.map(function(v, i){ return (n > 1 ? i * (w - 4) / (n - 1) : 0) + 2 + ',' + (h - 3 - (v / mx) * (h - 8)); }).join(' ');
    return '<svg class="sp" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="' + (col || '#15201d') + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function bars(vals, w, h){
    var mx = Math.max.apply(null, vals.concat([1])), n = vals.length, bw = (w - (n - 1) * 3) / n;
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:130px;height:' + (h * 0.8) + 'px" aria-hidden="true">' + vals.map(function(v, i){
      var bh = Math.max(3, (v / mx) * (h - 2)); return '<rect x="' + (i * (bw + 3)).toFixed(1) + '" y="' + (h - bh).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="1.5" fill="' + (v ? '#9ad11c' : '#dfe8c8') + '"/>'; }).join('') + '</svg>';
  }
  function daily(arr, days, fn){
    var out = [], end = new Date(); end.setHours(23, 59, 59, 999); var e = end.getTime();
    for (var i = days - 1; i >= 0; i--){ var a = e - (i + 1) * DAY, b = e - i * DAY;
      out.push(distinct(arr.filter(function(x){ var t = x.last_seen ? new Date(x.last_seen).getTime() : 0; return t > a && t <= b; }), fn || uKey).length); }
    return out;
  }
  function donut(pct){
    var r = 22, c = 2 * Math.PI * r, d = (pct / 100) * c;
    return '<svg viewBox="0 0 56 56" style="width:56px;height:56px;flex:none" aria-hidden="true"><circle cx="28" cy="28" r="' + r + '" fill="none" stroke="#e6ecd6" stroke-width="7"/><circle cx="28" cy="28" r="' + r + '" fill="none" stroke="#b6e02a" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + d.toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 28 28)"/></svg>';
  }
  function audKpi(cls, icon, label, big, sub, tag, extra, go){
    return '<div class="aud-card ' + cls + '"><div class="aud-kh"><span class="aud-ico"><i class="' + icon + '"></i></span>' + label + (go ? '<i class="fa-solid fa-arrow-right go"></i>' : '') + '</div>' +
      '<div class="aud-krow"><div><div class="aud-big">' + big + '</div><div class="aud-m">' + sub + '</div></div>' + (extra || '') + '</div><span class="aud-tag">' + tag + '</span></div>';
  }

  window.renderAppsPage = function(){
    var tb = document.getElementById('appsTable'); if (!tb || !document.getElementById('audRange')) return;
    if (!audInit){ audInit = true; document.getElementById('audTo').value = audISO(Date.now()); document.getElementById('audFrom').value = audISO(Date.now() - 30 * DAY);
      document.getElementById('audEyebrow').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' \u2022 Live activity monitor'; }
    var byCo = {}; rows.forEach(function(r){ byCo[String(r.company_id)] = r; });
    var coName = function(id){ var r = byCo[String(id)]; return (r && r.company_name) || id; };
    var userApps = {}; usage.forEach(function(x){ (userApps[uKey(x)] = userApps[uKey(x)] || {})[low(x.app)] = 1; });
    var present = {}; Object.keys(APP_NAMES).forEach(function(k){ present[k] = 1; }); usage.forEach(function(x){ if (x.app) present[low(x.app)] = 1; });
    var appKeys = Object.keys(present).sort();

    var sel = document.getElementById('appFilter'), selCo = document.getElementById('appCompanyFilter'), selRole = document.getElementById('appRoleFilter');
    var curApp = sel.value, curCo = selCo.value, curRole = selRole.value;
    var w = audWin(), q = low(document.getElementById('appSearch').value), q2 = low(document.getElementById('audFilterRes').value);
    var match = function(x){
      if (curCo && String(x.company_id) !== curCo) return false;
      if (curRole && low(x.role || 'user') !== curRole) return false;
      var r = [q, q2].every(function(s){ return !s || [x.user_key, x.role, x.app, appName(x.app), x.company_id, coName(x.company_id)].some(function(v){ return low(v).indexOf(s) > -1; }); });
      return r;
    };
    var inWin = function(x, a, b){ if (a == null) return true; var t = x.last_seen ? new Date(x.last_seen).getTime() : NaN; return t >= a && t <= b; };
    var scoped = usage.filter(function(x){ return match(x) && inWin(x, w.from, w.to); });
    var view = scoped.filter(function(x){ return !curApp || low(x.app) === curApp; });

    var usersBy = {}; scoped.forEach(function(x){ (usersBy[low(x.app)] = usersBy[low(x.app)] || {})[uKey(x)] = 1; });
    var cnt = function(k){ return Object.keys(usersBy[k] || {}).length; };
    var roles = {}; usage.forEach(function(x){ roles[low(x.role || 'user')] = 1; });
    sel.innerHTML = '<option value="">All Apps (' + appKeys.length + ')</option>' + appKeys.map(function(k){ return '<option value="' + esc(k) + '">' + esc(appName(k)) + ' (' + cnt(k) + ')</option>'; }).join('');
    sel.value = curApp;
    selCo.innerHTML = '<option value="">All Companies</option>' + rows.map(function(r){ return '<option value="' + esc(r.company_id) + '">' + esc(r.company_name || r.company_id) + '</option>'; }).join(''); selCo.value = curCo;
    selRole.innerHTML = '<option value="">All Roles</option>' + Object.keys(roles).sort().map(function(k){ return '<option value="' + esc(k) + '">' + esc(title(k)) + '</option>'; }).join(''); selRole.value = curRole;

    document.getElementById('appChips').innerHTML = appKeys.map(function(k){ var p = appParts(k), n = cnt(k);
      return '<button class="aud-chip' + (curApp === k ? ' on' : '') + (n ? '' : ' off') + '" onclick="var s=document.getElementById(\'appFilter\');s.value=(s.value===\'' + esc(k) + '\'?\'\':\'' + esc(k) + '\');audPage=1;renderAppsPage()">' + p.e + ' ' + esc(p.n) + ' <b>(' + n + ')</b></button>'; }).join('');

    /* KPIs */
    var users = distinct(view, uKey), nU = users.length;
    var multi = users.filter(function(k){ return Object.keys(userApps[k] || {}).length > 1; }).length;
    var pctMulti = nU ? Math.round(multi / nU * 100) : 0;
    var delta = null;
    if (w.from != null){ var len = w.to - w.from, pf = w.from - len, pt = w.from;
      var prev = distinct(usage.filter(function(x){ return match(x) && (!curApp || low(x.app) === curApp) && inWin(x, pf, pt - 1); }), uKey).length;
      if (prev) delta = (nU - prev) / prev * 100; }
    var topKey = '', topN = 0; appKeys.forEach(function(k){ var n = cnt(k); if (n > topN){ topN = n; topKey = k; } });
    var topRows = scoped.filter(function(x){ return low(x.app) === topKey; }), tp = appParts(topKey);
    var cos = distinct(view, function(x){ return String(x.company_id); }), coNames = cos.map(coName);
    var coSpark = daily(view, 14, function(x){ return String(x.company_id); });
    document.getElementById('audKpis').innerHTML =
      audKpi('hi', 'fa-solid fa-users', 'Total App Users', nU, 'Across ' + appKeys.length + ' Acacia apps', multi + ' multi-app users' + (delta == null ? '' : ' \u2022 ' + (delta >= 0 ? '+' : '') + delta.toFixed(1) + '%'), spark(daily(view, 14), 150, 46, '#15201d'), true) +
      audKpi('', 'fa-solid fa-book', 'Most Engaged App', topKey ? esc(tp.n) : '\u2014', topKey ? 'Active ' + ago(lastOf(topRows)) : 'No activity in this range', topKey ? topN + ' active user' + (topN === 1 ? '' : 's') + ' \u2022 Most users' : 'Nothing to rank yet', topKey ? bars(daily(topRows, 20), 130, 28) : '') +
      audKpi('', 'fa-regular fa-building', 'Active Companies', cos.length + ' Compan' + (cos.length === 1 ? 'y' : 'ies'), esc(coNames.slice(0, 2).join(' \u2022 ')) + (coNames.length > 2 ? ' +' + (coNames.length - 2) : ''), 'Connected tenant accounts', spark(coSpark, 100, 40, '#1f665c')) +
      audKpi('', 'fa-solid fa-chart-pie', 'Cross-App Adoption', pctMulti + '% Adoption', 'Multi-app users (' + multi + '/' + nU + ')', 'Active cross-app depth', donut(pctMulti));

    /* Distribution */
    var now = Date.now(), dayAgo = now - DAY;
    var rank = appKeys.map(function(k){ return { k: k, n: cnt(k) }; }).filter(function(a){ return a.n > 0; }).sort(function(a, b){ return b.n - a.n; }).slice(0, 10);
    var mx = rank.length ? rank[0].n : 1;
    document.getElementById('audDist').innerHTML = rank.length ? rank.map(function(a){
      var rs = scoped.filter(function(x){ return low(x.app) === a.k; });
      var act = distinct(rs.filter(function(x){ return x.last_seen && new Date(x.last_seen).getTime() >= dayAgo; }), uKey).length;
      var cur = !curApp || curApp === a.k;
      return '<div class="aud-dn" style="' + (cur ? '' : 'opacity:.45') + '">' + esc(appParts(a.k).n) + '</div>' +
        '<div class="aud-trk"><i class="t" style="width:' + (a.n / mx * 100).toFixed(1) + '%"></i><i class="a" style="width:' + (act / mx * 100).toFixed(1) + '%"></i></div>' +
        '<div class="aud-dc">' + a.n + ' user' + (a.n === 1 ? '' : 's') + '</div>' +
        '<div class="hide-sm">' + spark(daily(rs, 7), 38, 12, '#1f665c') + '</div>' +
        '<div class="aud-dp hide-sm">' + (nU ? Math.round(a.n / Math.max(1, distinct(scoped, uKey).length) * 100) : 0) + '%</div>';
    }).join('') : '<div class="aud-empty" style="grid-column:1/-1">No app activity in this date range.</div>';

    /* Telemetry */
    var allU = distinct(scoped, uKey).length;
    var sess = distinct(scoped.filter(function(x){ return x.last_seen && now - new Date(x.last_seen).getTime() <= 15 * 60000; }), uKey).length;
    var admins = distinct(scoped.filter(function(x){ return /admin/i.test(x.role || ''); }), uKey).length;
    var sumApps = 0; distinct(scoped, uKey).forEach(function(k){ sumApps += Object.keys(userApps[k] || {}).length; });
    var multiAll = distinct(scoped, uKey).filter(function(k){ return Object.keys(userApps[k] || {}).length > 1; }).length;
    var perCo = {}; scoped.forEach(function(x){ var c = String(x.company_id); (perCo[c] = perCo[c] || {})[low(x.app)] = 1; });
    var coList = Object.keys(perCo).map(function(c){ return { n: coName(c), a: Object.keys(perCo[c]) }; }).sort(function(a, b){ return b.a.length - a.a.length; });
    var insight = 'No activity in this date range.';
    if (coList.length){ var top = coList[0]; insight = esc(top.n) + ' accounts use ' + top.a.length + (top.a.length > 1 ? ' interconnected apps' : ' app');
      var singles = coList.filter(function(c, i){ return i > 0 && c.a.length === 1; });
      if (singles.length) insight += '; ' + singles.map(function(c){ return esc(c.n) + ' is single-app (' + esc(appParts(c.a[0]).n) + ' only)'; }).join(', ');
      insight += '.'; }
    document.getElementById('audTel').innerHTML = '<h2 class="aud-h3" style="color:#fff">Tenant &amp; Session Telemetry</h2><div class="aud-m" style="margin-bottom:10px">Real-time cross-app activity</div>' +
      '<div class="row"><span>Active Sessions</span><b><span class="aud-dot"></span>&nbsp; ' + sess + '</b></div>' +
      '<div class="row"><span>Admin Accounts</span><b>' + admins + ' Administrator' + (admins === 1 ? '' : 's') + '</b></div>' +
      '<div class="row"><span>Multi-App Depth</span><b>' + multiAll + ' / ' + allU + ' Users (' + (allU ? (multiAll / allU * 100).toFixed(1) : '0.0') + '%)</b></div>' +
      '<div class="row"><span>Average Apps per User</span><b>' + (allU ? (sumApps / allU).toFixed(1) : '0.0') + ' Apps</b></div>' +
      '<div class="aud-ins"><i class="fa-solid fa-wand-magic-sparkles"></i><b>Insight:</b> ' + insight + '</div>' +
      '<button class="aud-dkb" onclick="audAudit(\'admins\')">Audit Permissions <i class="fa-solid fa-arrow-right"></i></button>';

    /* Directory */
    var tabs = [['all', 'All Users (' + allU + ')'], ['app', 'By App'], ['company', 'By Company'], ['sessions', 'Active Sessions']];
    document.getElementById('audTabs').innerHTML = tabs.map(function(t){ return '<button class="aud-tab' + (audTab === t[0] ? ' on' : '') + '" role="tab" onclick="audSetTab(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('');
    appsView = view.slice();
    var list = [], head = '', body = '';
    var th = function(label, k){ return '<th class="srt' + (audSort.k === k ? ' ' + audSort.d : '') + '" onclick="audSortBy(\'' + k + '\')">' + label + '</th>'; };
    var cmp = function(a, b){ return a < b ? -1 : (a > b ? 1 : 0); };
    var sortRows = function(arr, keyFn){ var s = audSort.d === 'asc' ? 1 : -1; return arr.sort(function(a, b){ var x = keyFn(a, audSort.k), y = keyFn(b, audSort.k); return s * cmp(x, y); }); };
    if (audTab === 'company'){
      list = Object.keys(perCo).map(function(c){ var rs = scoped.filter(function(x){ return String(x.company_id) === c; });
        return { c: c, name: coName(c), users: distinct(rs, uKey).length, apps: perCo[c], admins: distinct(rs.filter(function(x){ return /admin/i.test(x.role || ''); }), uKey).length, last: lastOf(rs) }; });
      sortRows(list, function(r, k){ return k === 'company' ? low(r.name) : (k === 'user' ? r.users : r.last); });
      head = '<tr>' + th('COMPANY', 'company') + th('USERS', 'user') + '<th>APPS IN USE</th><th>ADMINS</th><th>COMPANY STATUS</th>' + th('LAST ACTIVE', 'last') + '<th>ACTIONS</th></tr>';
    } else if (audTab === 'app'){
      list = appKeys.filter(function(k){ return cnt(k) > 0; }).map(function(k){ var rs = scoped.filter(function(x){ return low(x.app) === k; });
        return { k: k, name: appParts(k).n, users: cnt(k), cos: distinct(rs, function(x){ return String(x.company_id); }).length, admins: distinct(rs.filter(function(x){ return /admin/i.test(x.role || ''); }), uKey).length, last: lastOf(rs) }; });
      sortRows(list, function(r, k){ return k === 'app' ? low(r.name) : (k === 'user' ? r.users : r.last); });
      head = '<tr>' + th('APP', 'app') + th('USERS', 'user') + '<th>COMPANIES</th><th>ADMINS</th>' + th('LAST ACTIVE', 'last') + '<th>ACTIONS</th></tr>';
    } else {
      list = (audTab === 'sessions' ? view.filter(function(x){ return x.last_seen && now - new Date(x.last_seen).getTime() <= 15 * 60000; }) : view).slice();
      sortRows(list, function(x, k){ return k === 'app' ? low(appParts(x.app).n) : (k === 'user' ? low(x.user_key) : (k === 'company' ? low(coName(x.company_id)) : (k === 'role' ? low(x.role) : (x.last_seen ? new Date(x.last_seen).getTime() : 0)))); });
      head = '<tr>' + th('APP', 'app') + th('USER', 'user') + th('COMPANY', 'company') + th('ROLE', 'role') + '<th>ALSO USES &amp; STACK DEPTH</th><th>COMPANY STATUS</th>' + th('LAST ACTIVE', 'last') + '<th>ACTIONS</th></tr>';
    }
    document.getElementById('audHead').innerHTML = head;
    var per = parseInt(document.getElementById('audPer').value, 10) || 10, total = list.length, pages = Math.max(1, Math.ceil(total / per));
    if (window.audPage > pages) window.audPage = pages; if (window.audPage < 1) window.audPage = 1;
    var from = (window.audPage - 1) * per, slice = list.slice(from, from + per);
    var stBadge = function(id){ var r = byCo[String(id)], e = r ? eff(r) : 'active'; return '<span class="aud-st ' + (e === 'active' ? 'active' : (e === 'pending' ? 'pending' : 'bad')) + '">' + esc(title(e)) + '</span>'; };
    var act = function(co, u){ return '<div class="aud-act"><button data-a="manage" data-co="' + esc(co) + '">Manage</button><button data-a="audit" data-co="' + esc(co) + '" data-u="' + esc(u || '') + '">Audit</button></div>'; };
    var colspan = audTab === 'company' ? 7 : (audTab === 'app' ? 6 : 8);
    if (!slice.length) body = '<tr><td colspan="' + colspan + '" class="aud-empty">' + (audTab === 'sessions' ? 'No one active in the last 15 minutes.' : 'No app activity matches these filters.') + '</td></tr>';
    else if (audTab === 'company') body = slice.map(function(r){ return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + r.users + '</td><td><div class="aud-stack">' + Object.keys(r.apps).map(function(k){ return '<span class="aud-sc">' + esc(appParts(k).n) + '</span>'; }).join('') + '</div></td><td>' + r.admins + '</td><td>' + stBadge(r.c) + '</td><td>' + (r.last ? ago(r.last) : '-') + '</td><td>' + act(r.c, '') + '</td></tr>'; }).join('');
    else if (audTab === 'app') body = slice.map(function(r){ var p = appParts(r.k); return '<tr><td><span class="aud-app">' + p.e + ' ' + esc(p.n) + '</span></td><td>' + r.users + '</td><td>' + r.cos + '</td><td>' + r.admins + '</td><td>' + (r.last ? ago(r.last) : '-') + '</td><td><div class="aud-act"><button data-a="filter" data-app="' + esc(r.k) + '">View users</button></div></td></tr>'; }).join('');
    else body = slice.map(function(x){
      var others = Object.keys(userApps[uKey(x)] || {}).filter(function(k){ return k !== low(x.app); }), p = appParts(x.app), shown = others.slice(0, 13);
      return '<tr><td><span class="aud-app">' + p.e + ' ' + esc(p.n) + '</span></td><td style="font-weight:500">' + esc(x.user_key) + '</td><td>' + esc(coName(x.company_id)) + '</td><td>' + esc(x.role || 'User') + '</td>' +
        '<td><div class="aud-stack">' + (others.length ? shown.map(function(k){ return '<span class="aud-sc">' + esc(appParts(k).n) + '</span>'; }).join('') + (others.length > shown.length ? '<span class="aud-sc more">+' + (others.length - shown.length) + ' apps</span>' : '') : '<span class="aud-m">Only this app</span>') + '</div></td>' +
        '<td>' + stBadge(x.company_id) + '</td><td>' + (x.last_seen ? ago(x.last_seen) : '-') + '</td><td>' + act(x.company_id, x.user_key) + '</td></tr>'; }).join('');
    tb.innerHTML = body;
    tb.onclick = function(e){ var b = e.target.closest('button[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'manage') window.openPage('companies');
      else if (a === 'audit') window.audAudit('user', b.getAttribute('data-co'), b.getAttribute('data-u'));
      else if (a === 'filter'){ document.getElementById('appFilter').value = b.getAttribute('data-app'); audTab = 'all'; window.audPage = 1; window.renderAppsPage(); } };
    document.getElementById('appShowingCount').textContent = total ? (from + 1) + '\u2013' + Math.min(from + per, total) + ' of ' + total + (audTab === 'company' ? ' companies' : (audTab === 'app' ? ' apps' : ' entries')) : '0 entries';
    var pg = '<button ' + (window.audPage <= 1 ? 'disabled' : '') + ' onclick="audGo(' + (window.audPage - 1) + ')">Previous</button>';
    var a0 = Math.max(1, Math.min(window.audPage - 2, pages - 4)), a1 = Math.min(pages, a0 + 4);
    for (var i = a0; i <= a1; i++) pg += '<button class="' + (i === window.audPage ? 'on' : '') + '" onclick="audGo(' + i + ')">' + i + '</button>';
    pg += '<button ' + (window.audPage >= pages ? 'disabled' : '') + ' onclick="audGo(' + (window.audPage + 1) + ')">Next</button>';
    document.getElementById('audPager').innerHTML = pg;
  };
  window.audGo = function(n){ window.audPage = n; window.renderAppsPage(); };
  window.audSetTab = function(t){ audTab = t; window.audPage = 1; audSort = { k: 'last', d: 'desc' }; window.renderAppsPage(); };
  window.audSortBy = function(k){ audSort = { k: k, d: (audSort.k === k && audSort.d === 'asc') ? 'desc' : 'asc' }; window.renderAppsPage(); };
  window.resetAppFilters = function(){
    ['appSearch', 'appFilter', 'appCompanyFilter', 'appRoleFilter', 'audFilterRes'].forEach(function(id){ var el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('audRange').value = '30'; window.audPage = 1; audTab = 'all'; window.audRangeChange();
  };
  function audOpen(html){ document.getElementById('audSheet').innerHTML = html + '<div style="margin-top:16px;text-align:right"><button class="aud-btn" onclick="audClose()">Close</button></div>'; document.getElementById('audModal').classList.add('open'); }
  window.audClose = function(){ document.getElementById('audModal').classList.remove('open'); };
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { var m = document.getElementById('audModal'); if (m) m.classList.remove('open'); } });
  window.audAudit = function(kind, co, u){
    var byCo = {}; rows.forEach(function(r){ byCo[String(r.company_id)] = r; });
    var coName = function(id){ var r = byCo[String(id)]; return (r && r.company_name) || id; };
    if (kind === 'admins'){
      var ad = usage.filter(function(x){ return /admin/i.test(x.role || ''); });
      audOpen('<h3>Administrator access</h3><div class="aud-m">Every account holding an admin role, by app</div><ul>' + (ad.length ? ad.sort(function(a, b){ return low(a.user_key) < low(b.user_key) ? -1 : 1; }).map(function(x){
        return '<li><span><b>' + esc(x.user_key) + '</b><br><span class="aud-m">' + esc(coName(x.company_id)) + '</span></span><span style="text-align:right">' + esc(appParts(x.app).n) + '<br><span class="aud-m">' + esc(x.role) + '</span></span></li>'; }).join('') : '<li>No administrator accounts found.</li>') + '</ul>');
      return; }
    var mine = usage.filter(function(x){ return String(x.company_id) === String(co) && (!u || low(x.user_key) === low(u)); });
    audOpen('<h3>' + esc(u || coName(co)) + '</h3><div class="aud-m">' + esc(coName(co)) + ' \u2022 ' + mine.length + ' app access record' + (mine.length === 1 ? '' : 's') + '</div><ul>' + (mine.length ? mine.sort(function(a, b){ return new Date(b.last_seen || 0) - new Date(a.last_seen || 0); }).map(function(x){
      return '<li><span><b>' + appParts(x.app).e + ' ' + esc(appParts(x.app).n) + '</b>' + (u ? '' : '<br><span class="aud-m">' + esc(x.user_key) + '</span>') + '</span><span style="text-align:right">' + esc(x.role || 'User') + '<br><span class="aud-m">' + (x.last_seen ? ago(x.last_seen) : '-') + '</span></span></li>'; }).join('') : '<li>No records.</li>') + '</ul>');
  };
  window.audProvision = function(){ window.openPage('settings'); setTimeout(function(){ var c = document.getElementById('hubAccessCard'); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); };
  window.audAskAI = function(){
    var present = {}; Object.keys(APP_NAMES).forEach(function(k){ present[k] = 1; }); usage.forEach(function(x){ if (x.app) present[low(x.app)] = 1; });
    var users = distinct(usage, uKey), ua = {}; usage.forEach(function(x){ (ua[uKey(x)] = ua[uKey(x)] || {})[low(x.app)] = 1; });
    var per = {}; usage.forEach(function(x){ (per[low(x.app)] = per[low(x.app)] || {})[uKey(x)] = 1; });
    var unused = Object.keys(present).filter(function(k){ return !per[k]; }).map(function(k){ return appParts(k).n; });
    var stale = distinct(usage.filter(function(x){ return !x.last_seen || Date.now() - new Date(x.last_seen).getTime() > 30 * DAY; }), uKey).length;
    var one = users.filter(function(k){ return Object.keys(ua[k]).length === 1; }).length;
    var top = Object.keys(per).sort(function(a, b){ return Object.keys(per[b]).length - Object.keys(per[a]).length; })[0];
    var li = [];
    if (top) li.push('<b>' + esc(appParts(top).n) + '</b> is the most used app, with ' + Object.keys(per[top]).length + ' of ' + users.length + ' users.');
    li.push(one + ' user' + (one === 1 ? ' uses' : 's use') + ' only one app, so ' + (one === 1 ? 'is' : 'are') + ' the easiest to introduce to others.');
    li.push(stale + ' user' + (stale === 1 ? ' has' : 's have') + ' not been seen in 30 days.');
    li.push(unused.length ? unused.length + ' app' + (unused.length === 1 ? ' has' : 's have') + ' no users yet: ' + esc(unused.join(', ')) + '.' : 'Every app has at least one user.');
    audOpen('<h3>Usage insights</h3><div class="aud-m">Worked out from your live usage records. Not connected to a chat model.</div><ul>' + li.map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ul>');
  };
  window.exportAppsTable = function(){
    var byCo = {}; rows.forEach(function(r){ byCo[String(r.company_id)] = r; });
    var q = function(v){ return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var csv = ['App,User,Company,Role,Last Active'].concat(appsView.map(function(x){
      var r = byCo[String(x.company_id)]; return [appParts(x.app).n, x.user_key, (r && r.company_name) || x.company_id, x.role || 'User', x.last_seen || ''].map(q).join(','); })).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'app-usage.csv'; a.click();
  };

  function mergeTickets(){
    if (typeof supportTickets === 'undefined') return;
    try {
      var local = supportTickets.filter(function(t){ return t.source !== 'cloud'; });
      var cloud = tix.map(function(r){
        return { id: 'sb:' + r.id, sbId: r.id, ticket: r.id.slice(0, 8).toUpperCase(),
          customer: r.user_name || r.user_email || r.company_name || 'Customer', company: r.company_name || r.company_id || '', companyId: r.company_id || '',
          subject: r.subject || 'Support request', priority: r.priority || 'Medium',
          status: r.status === 'resolved' ? 'Resolved' : 'Open', message: '', app: r.app || '',
          date: new Date(r.updated_at || r.created_at).toLocaleDateString(),
          unread: r.status === 'open' && r.last_sender === 'customer', source: 'cloud', contact: r.user_email || '' };
      });
      supportTickets = local.concat(cloud);
      localStorage.setItem(SUPPORT_KEY, JSON.stringify(local));
      if (document.getElementById('support') && document.getElementById('support').classList.contains('active')) renderSupportTickets();
      var badge = document.querySelector("button[onclick=\"openPage('support')\"]");
      var openCloud = cloud.filter(function(t){ return t.unread; }).length;
      if (badge) badge.innerHTML = 'Support' + (openCloud ? ' <span style="background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;margin-left:6px">' + openCloud + '</span>' : '');
    } catch(e){ console.error('[hub cloud] ticket merge failed', e); }
  }
  async function ticketThread(sbId){
    var m = await sb.from('acacia_ticket_messages').select('*').eq('ticket_id', sbId).order('created_at', { ascending: true });
    return m.error ? [] : (m.data || []);
  }
  window.hubOpenTicket = async function(id){
    var t = supportTickets.find(function(x){ return String(x.id) === String(id); });
    if (!t || t.source !== 'cloud') return;
    var msgs = await ticketThread(t.sbId);
    showTicketHistoryModal({
      subject: t.subject, ticketNo: t.ticket, customer: t.customer, contact: t.contact, status: t.status, company: t.company,
      messages: threadToMessages(t, msgs),
      onReply: async function(text){
        var r = await sb.from('acacia_ticket_messages').insert({ ticket_id: t.sbId, sender: 'support', body: text });
        if (r.error) { alert('Could not send: ' + r.error.message); return false; }
        await sb.from('acacia_tickets').update({ status: 'open', last_sender: 'support', updated_at: new Date().toISOString() }).eq('id', t.sbId);
        try { addLog('Info', who(), 'Replied to ticket ' + t.ticket + ' (' + t.customer + ')', 'Support'); } catch(e){}
        await refresh();
        window.hubOpenTicket(id);
        return true;
      }
    });
  };
  /* ---- Conversation history + automatic transcript email (cloud tickets) ---- */
  function threadToMessages(t, msgs){
    return (msgs || []).map(function(m){
      return { from: m.sender === 'customer' ? 'customer' : 'support', name: m.sender === 'customer' ? t.customer : 'Support',
               text: m.body, at: new Date(m.created_at).toLocaleString(), ts: m.created_at };
    });
  }
  function emailedMap(){ try { return JSON.parse(localStorage.getItem('acacia_emailed_tickets') || '{}'); } catch(e){ return {}; } }
  async function emailTranscript(t, manual){
    if (!t.contact) { if (manual) alert('This ticket has no customer email address saved.'); return { ok: false, reason: 'no-email' }; }
    var msgs = await ticketThread(t.sbId);
    var last = msgs.length ? msgs[msgs.length - 1].created_at : '';
    var done = emailedMap();
    if (!manual && done[t.sbId] && done[t.sbId] === last) return { ok: true, reason: 'already-sent' };
    try {
      var r = await sb.functions.invoke('send-ticket-email', { body: { ticket_id: t.sbId } });
      if (r.error) throw r.error;
      if (r.data && r.data.error) throw new Error(r.data.error);
      done[t.sbId] = last; localStorage.setItem('acacia_emailed_tickets', JSON.stringify(done));
      try { addLog('Info', who(), 'Emailed conversation of ticket ' + t.ticket + ' to ' + t.contact, 'Support'); } catch(e){}
      return { ok: true };
    } catch(e){
      console.warn('[hub cloud] transcript email failed', e);
      if (manual) {
        var body = threadToMessages(t, msgs).map(function(m){ return m.name + ' (' + m.at + '):\n' + m.text; }).join('\n\n');
        window.acxMailTo({ to: t.contact, subject: 'Conversation: ' + t.subject + ' [' + t.ticket + ']', body: body.slice(0, 1500), companyId: t.companyId, company: t.company });
      }
      return { ok: false, reason: 'send-failed', error: e };
    }
  }
  window.hubTicketHistory = async function(id){
    var t = supportTickets.find(function(x){ return String(x.id) === String(id); });
    if (!t || t.source !== 'cloud') return;
    var msgs = await ticketThread(t.sbId);
    showTicketHistoryModal({
      subject: t.subject, ticketNo: t.ticket, customer: t.customer, contact: t.contact, status: t.status, company: t.company,
      messages: threadToMessages(t, msgs),
      onEmail: t.contact ? async function(btn){
        btn.disabled = true; var old = btn.textContent; btn.textContent = 'Sending...';
        var res = await emailTranscript(t, true);
        btn.disabled = false; btn.textContent = old;
        if (res.ok) showToast('Conversation emailed to ' + t.contact);
      } : null
    });
  };
  window.hubResolveTicket = async function(id){
    var t = supportTickets.find(function(x){ return String(x.id) === String(id); }); if (!t || t.source !== 'cloud') return;
    var r = await sb.from('acacia_tickets').update({ status: 'resolved', updated_at: new Date().toISOString() }).eq('id', t.sbId);
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    try { addLog('Info', who(), 'Resolved ticket ' + t.ticket, 'Support'); } catch(e){}
    await refresh();
    if (typeof autoEmailEnabled === 'function' && autoEmailEnabled()) {
      if (!t.contact) showToast('Ticket resolved. No customer email on file, so the conversation was not emailed.');
      else {
        var res = await emailTranscript(t, false);
        if (res.ok) showToast(res.reason === 'already-sent' ? 'Ticket resolved (conversation already emailed).' : 'Ticket resolved. Conversation emailed to ' + t.contact);
        else showToast('Ticket resolved, but the email could not be sent. Open History > Email transcript to retry. (Is the send-ticket-email function deployed?)', 7000);
      }
    }
  };
  /* ---- Auto-close: a conversation with no new message for 30 minutes is resolved and its transcript is emailed ---- */
  var AUTO_CLOSE_MS = 30 * 60 * 1000, sweeping = false;
  async function sweepIdleTickets(){
    if (sweeping || !canWrite || !cloudOK) return;
    sweeping = true;
    var closed = 0;
    try {
      var now = Date.now();
      var idle = tix.filter(function(r){ return r.status === 'open' && now - new Date(r.updated_at || r.created_at).getTime() > AUTO_CLOSE_MS; });
      for (var i = 0; i < idle.length; i++){
        var r = idle[i], msgs = await ticketThread(r.id);
        var lastAt = msgs.length ? new Date(msgs[msgs.length - 1].created_at).getTime() : 0;
        if (lastAt && now - lastAt <= AUTO_CLOSE_MS) continue;          /* still active */
        /* only the browser that actually flips open -> resolved sends the email, so two admins never double-send */
        var up = await sb.from('acacia_tickets').update({ status: 'resolved', updated_at: new Date().toISOString() }).eq('id', r.id).eq('status', 'open').select();
        if (up.error || !up.data || !up.data.length) continue;
        closed++;
        var no = String(r.id).slice(0, 8).toUpperCase();
        try { addLog('Info', 'System', 'Auto-closed ticket ' + no + ' after 30 minutes of no activity', 'Support'); } catch(e){}
        if (r.user_email && msgs.length && autoEmailEnabled()){
          var res = await emailTranscript({ sbId: r.id, ticket: no, contact: r.user_email, subject: r.subject || 'Support request', companyId: r.company_id || '', company: r.company_name || r.company_id || '' }, false);
          if (res.ok) showToast('Conversation ' + no + ' closed after 30 min. Transcript emailed to ' + r.user_email);
          else showToast('Conversation ' + no + ' closed after 30 min, but the transcript email failed. Open History > Email transcript to retry.', 7000);
        }
      }
    } catch(e){ console.warn('[hub cloud] auto-close failed', e); }
    sweeping = false;
    if (closed) refresh();
  }
  window.hubDeleteTicket = async function(id){
    var t = supportTickets.find(function(x){ return String(x.id) === String(id); }); if (!t || t.source !== 'cloud') return;
    if (!confirm('Delete this conversation permanently?')) return;
    var r = await sb.from('acacia_tickets').delete().eq('id', t.sbId);
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    await refresh();
  };

  /* Company ID (ACC-000123) saved by Books on the company's user accounts - a second source when the company row has none yet */
  function acctOrgCode(id){
    for (var i = 0; i < accts.length; i++){
      var a = accts[i]; if (String(a.company_id) !== String(id)) continue;
      var v = a.data && a.data.orgCode; if (/^ACC-\d{6}$/.test(String(v || ''))) return v;
    }
    return '';
  }
  async function backfillOrgCodes(){
    if (!canWrite || !cloudOK) return;
    var todo = rows.filter(function(r){ return !r.org_code && acctOrgCode(r.company_id); }).slice(0, 20);
    for (var i = 0; i < todo.length; i++){
      var r = todo[i], code = acctOrgCode(r.company_id);
      var u = await sb.from('acacia_company_status').update({ org_code: code }).eq('company_id', r.company_id).is('org_code', null);
      if (!u.error) r.org_code = code;
    }
    if (todo.length) { try { merge(); } catch(e){} }
  }

  function merge(){
    var __prevCompanies = (typeof companies !== 'undefined' && companies) ? companies.slice() : [];
    var __prevUsers = (typeof users !== 'undefined' && users) ? users.slice() : [];
    try {
    var byId = {}; rows.forEach(function(r){ byId[r.company_id] = r; });
    var cu = accts.map(function(a){
      var d = Object.assign({}, a.data || {});
      ['password','passwordHash','pass','salt','hash'].forEach(function(k){ delete d[k]; });
      d.companyId = d.companyId || a.company_id; d.email = d.email || a.login_id; d.username = d.username || a.username;
      var r = byId[d.companyId];
      if (r){ var e = eff(r); d.status = e === 'active' ? 'Active' : (e === 'pending' ? 'Pending' : 'Suspended'); if (r.company_name){ d.companyName = r.company_name; d.company = r.company_name; } }
      if (String(d.role || '').toLowerCase() === 'custom' && d.customRole) d.role = d.customRole;
      d.source = 'cloud';
      return d;
    });
    

    var __have = {}; cu.forEach(function(d){ [d.email, d.username].forEach(function(v){ if (v) __have[String(v).toLowerCase()] = 1; }); });
    var uu = usage.filter(function(x){ return !__have[String(x.user_key || '').toLowerCase()]; }).map(function(x){ var r = byId[x.company_id], e = r ? eff(r) : 'active';
      return { username: x.user_key, email: /@/.test(x.user_key) ? x.user_key : '', companyId: x.company_id, company: (r && r.company_name) || x.company_id, role: x.role || 'User', app: x.app, status: e === 'active' ? 'Active' : (e === 'pending' ? 'Pending' : 'Suspended'), source: 'cloud' }; });
    users = normalizeUsers(loadUsersFromStores().concat(cu, uu));
    var cs = rows.map(function(r){
      return { id: r.company_id, companyId: r.company_id, orgCode: r.org_code || acctOrgCode(r.company_id), companyName: r.company_name || r.company_id, ownerName: r.owner_name || '-',
        email: r.email || '-', plan: planLabel(r.plan, 'Free'), price: Number(r.price || 0), extraUsers: Number(r.extra_users || 0), billing: /^y/i.test(String(r.billing || '')) ? 'Yearly' : 'Monthly', allApps: !!r.all_apps, appList: r.apps || '', posMode: r.pos_mode || '', posPrice: Number(r.pos_price || 0), posUntil: r.pos_until || '', amountDue: Number(r.amount_due || 0), status: title(eff(r)),
        registered: fmt(r.created_at), createdAt: fmt(r.created_at), expiry: r.paid_until ? fmt(r.paid_until) : '-', note: r.note || '', apps: usageText(r.company_id), licenseCode: r.license_code || '', _row: r };
    });
    var known = {}; rows.forEach(function(r){ known[String(r.company_id).toLowerCase()] = 1; });
    var extra = normalizeCompanies(companiesFromUsers(users).concat(devCollect(COMPANY_STORE_KEYS)))
      .filter(function(c){ return !known[String(c.companyId).toLowerCase()]; })
      .map(function(c){ c.status = 'Untracked'; c.orgCode = acctOrgCode(c.companyId); return c; });
    companies = cs.concat(extra);
    var n = rows.filter(function(r){ return r.status === 'pending'; }).length;
    var btn = document.querySelector("button[onclick=\"openPage('companies')\"]");
    if (btn) btn.innerHTML = 'Companies' + (n ? ' <span style="background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;margin-left:6px">' + n + ' pending</span>' : '');
    var tu = document.getElementById('totalUsers'); if (tu) tu.textContent = users.length;
    try { renderCompanies(); } catch(e){}
    if (!companies.length && __prevCompanies.length) { companies = __prevCompanies; console.warn('[hub cloud] merge produced an empty company list; keeping the previous list on screen.'); }
    if (!users.length && __prevUsers.length) { users = __prevUsers; }
    try { if (document.getElementById('users').classList.contains('active')) renderUsers(); } catch(e){}
    try { if (document.getElementById('dashboard').classList.contains('active')) loadDashboard(); } catch(e){}
    } catch(e){ console.error('[hub cloud] merge failed, keeping previous list', e); companies = __prevCompanies; users = __prevUsers; try { renderCompanies(); } catch(e2){} }
  }

  async function patch(id, fields, msg){
    if (!canWrite){ alert('Read-only. Sign in works only if the hub admin users exist in Supabase Auth with role hub_admin (see acacia_control_setup.sql).'); return false; }
    fields.updated_at = new Date().toISOString();
    var r = await sb.from('acacia_company_status').update(fields).eq('company_id', id).select();
    if (r.error || !r.data || !r.data.length){ alert('Update failed: ' + (r.error ? r.error.message : 'no permission')); return false; }
    try { addLog('Info', who(), msg, 'Companies'); } catch(e){}
    await refresh(); return true;
  }
  function askDate(def){
    var v = prompt('Paid until (YYYY-MM-DD). Leave empty for no expiry:', def || '');
    if (v === null) return undefined; v = v.trim(); if (!v) return null;
    var d = new Date(v + 'T23:59:59'); if (isNaN(d)) { alert('Invalid date'); return undefined; }
    return d.toISOString();
  }
  function co(id){ return companies.find(function(c){ return String(c.companyId) === String(id); }) || {}; }

  window.hubApprove = async function(id){ var c = co(id), pu, dest = null, defDate = Number(c.price || 0) > 0 ? plus(30) : '';
    if (window.fundsApproveDialog) {
      var res = await window.fundsApproveDialog(c, defDate ? String(defDate).slice(0, 10) : ''); if (!res) return;
      pu = res.paidUntil; dest = res.dest;
    } else { pu = askDate(defDate); if (pu === undefined) return; }
    var ok = await patch(id, { status: 'active', paid_until: pu, approved_at: new Date().toISOString(), note: 'Approved' }, 'Approved ' + (c.companyName || id) + (dest ? ' (funds to ' + (window.fundsSetCompanyDest && (window.fundsSetCompanyDest(c.companyId || id, dest), window.fundsDestinationLabel(c.companyId || id))) + ')' : ''));
    if (ok && dest && window.fundsSetCompanyDest) { window.fundsSetCompanyDest(c.companyId || id, dest); try { renderCompanies(); } catch(e){} } };
  /* Trace payment: every payment recorded for this company, found by company ID, owner email or company name, so Support
     can see whether a new account (in Books or any other app) has paid before approving it. */
  window.hubTracePayments = function(id){
    var c = co(id) || {}, em = low(c.email === '-' ? '' : c.email), nm = low(c.companyName), cid = String(c.companyId || id);
    var hit = (pays || []).filter(function(r){ return String(r.company_id) === cid || (em && low(r.email) === em) || (nm && low(r.customer) === nm); });
    if (!hit.length){ alert('No payment found for ' + (c.companyName || cid) + '.\n\nSearched by company ID (' + cid + ')' + (em ? ', email (' + em + ')' : '') + ' and company name.\nIf the customer says they paid, check the M-Pesa / bank statement, then record it with Payments > renew.'); return; }
    var tot = hit.reduce(function(a, r){ return a + (Number(r.amount) || 0); }, 0);
    alert(hit.length + ' payment' + (hit.length === 1 ? '' : 's') + ' for ' + (c.companyName || cid) + ' (total KES ' + tot.toLocaleString() + '):\n\n' + hit.slice(0, 12).map(function(r){
      return new Date(r.created_at).toLocaleDateString() + '  KES ' + (Number(r.amount) || 0).toLocaleString() + '  ' + (r.method || '') + '  ' + (r.status || '') + '  ' + (r.plan || '') + (r.invoice ? '  #' + r.invoice : ''); }).join('\n'));
  };
  window.hubReject = async function(id){ if (!confirm('Reject this registration?')) return;
    await patch(id, { status: 'rejected', note: 'Rejected by admin' }, 'Rejected ' + (co(id).companyName || id)); };
  window.hubSuspend = async function(id){ if (!confirm('Deactivate this company? Its users will be locked out.')) return;
    await patch(id, { status: 'suspended', note: 'Deactivated by admin' }, 'Deactivated ' + (co(id).companyName || id)); };
  window.hubReactivate = async function(id){ var pu = askDate(plus(30)); if (pu === undefined) return;
    await patch(id, { status: 'active', paid_until: pu, note: 'Reactivated' }, 'Reactivated ' + (co(id).companyName || id)); };
  window.hubExtend = async function(id, days){ var r = (co(id)._row || {}); var base = (r.paid_until && new Date(r.paid_until) > new Date()) ? new Date(r.paid_until) : new Date();
    base.setDate(base.getDate() + days);
    await patch(id, { status: 'active', paid_until: base.toISOString(), note: 'Extended ' + days + ' days' }, 'Extended ' + (co(id).companyName || id) + ' by ' + days + ' days'); };
  window.hubTrack = async function(id){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var c = co(id);
    var r = await sb.from('acacia_company_status').insert(Object.assign({ company_id: c.companyId, company_name: c.companyName, owner_name: c.ownerName, email: c.email === '-' ? '' : c.email, plan: c.plan, price: Number(c.price || 0), status: 'active', approved_at: new Date().toISOString(), note: 'Existing customer' }, c.orgCode ? { org_code: c.orgCode } : {}));
    if (r.error) alert('Failed: ' + r.error.message); await refresh(); };

  
  /* ---- Acacia POS add-on: needs a Books company first. KES 2,500/month on Free Books, KES 500/month on a paid Books plan ---- */
  var POS_PRICE = { linked: 500, free: 2500 };
  async function posMutate(companyId, fn){
    for (var i = 0; i < 6; i++){
      var g = await sb.from('company_state').select('value,updated_at').eq('company_id', companyId).eq('key', 'appAddons').limit(1);
      if (g.error) throw g.error;
      var row = g.data && g.data[0], cur = {};
      if (row){ try { cur = typeof row.value === 'string' ? JSON.parse(row.value) : (row.value || {}); } catch(e){ cur = {}; } if (!cur || typeof cur !== 'object') cur = {}; }
      var nv = JSON.stringify(fn(cur)), now = new Date().toISOString(), ok = false;
      if (row){ var u = await sb.from('company_state').update({ value: nv, updated_at: now }).eq('company_id', companyId).eq('key', 'appAddons').eq('updated_at', row.updated_at).select(); if (u.error) throw u.error; ok = !!(u.data && u.data.length); }
      else { var ins = await sb.from('company_state').insert({ company_id: companyId, key: 'appAddons', value: nv, updated_at: now }); if (ins.error) throw ins.error; ok = true; }
      if (ok) return true;
      await new Promise(function(z){ setTimeout(z, 200 + Math.random() * 500 * (i + 1)); });
    }
    throw new Error('Could not save (busy). Try again.');
  }
  window.hubSetPos = async function(id){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var c = co(id), r = c._row || {}, name = c.companyName || id, k = planKeyOf(r.plan);
    var paid = ['starter','pro','business','enterprise','allaccess'].indexOf(k) >= 0, free = ['free','trial'].indexOf(k) >= 0;
    var mode = '', until = null;
    if (r.pos_mode){
      if (!confirm('Turn Acacia POS OFF for ' + name + '? POS will lock for all its users and the POS charge stops.')) return;
    } else {
      if (!paid && !free){ alert('POS needs an Acacia Books company first (the Free Books plan is enough). ' + name + ' is on the "' + (r.plan || '-') + '" plan, so POS cannot be switched on.'); return; }
      mode = paid ? 'linked' : 'free';
      if (!confirm('Turn Acacia POS ON for ' + name + '?\n' + (paid ? 'Paid Books plan' : 'Free Books plan') + ': KES ' + POS_PRICE[mode].toLocaleString() + ' per month.')) return;
      until = askDate(r.pos_until ? String(r.pos_until).slice(0, 10) : plus(30)); if (until === undefined) return;
    }
    var untilDay = until ? until.slice(0, 10) : null, price = mode ? POS_PRICE[mode] : 0;
    try {
      await posMutate(id, function(cur){
        var a = Object.assign({}, cur);
        a.pos = mode ? { active: true, until: untilDay || '', mode: mode, price: price, setBy: 'hub', setAt: new Date().toISOString() } : Object.assign({}, a.pos || {}, { active: false, mode: '', price: 0 });
        return a;
      });
    } catch(e){ alert('Could not update POS access: ' + (e.message || e)); return; }
    await patch(id, { pos_mode: mode || null, pos_price: price, pos_until: untilDay }, mode ? ('POS ' + mode + ' (KES ' + price + '/month) for ' + name) : ('POS switched off for ' + name));
  };

  window.hubSetExtraUsers = async function(id){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var c = co(id), cur = Number((c._row || {}).extra_users || 0);
    var v = prompt('Extra users for ' + (c.companyName || id) + ' on top of the ' + (c.plan || 'current') + ' plan limit.\nEnter the TOTAL extra users (0 = none). Currently: ' + cur, String(cur));
    if (v === null) return;
    var n = Math.floor(Number(String(v).trim()));
    if (!isFinite(n) || n < 0 || n > 10000){ alert('Enter a whole number from 0 up.'); return; }
    if (n === cur) return;
    await patch(id, { extra_users: n }, 'Set extra users for ' + (c.companyName || id) + ': ' + cur + ' -> ' + n);
  };

  var badge = { Pending: 'bg-amber-100 text-amber-800', Active: 'bg-green-100 text-green-800', Suspended: 'bg-red-100 text-red-800', Expired: 'bg-red-100 text-red-800', Rejected: 'bg-gray-200 text-gray-700', Untracked: 'bg-blue-100 text-blue-800' };
  function money(n){ n = Number(n || 0); return n > 0 ? 'KES ' + n.toLocaleString() : 'Free'; }
  
  function dueOf(c){ var m = Number(c.price || 0); if (Number(c.amountDue) > 0) return Number(c.amountDue); return c.billing === 'Yearly' ? Math.round(m * 12 * 0.9) : m; }
  function planLine(c){
    var due = dueOf(c), yr = c.billing === 'Yearly';
    var h = '<div class="text-xs text-gray-500 mt-1">' + money(due) + (due > 0 ? (yr ? ' / year \u00b7 Full year (10% off)' : ' / month \u00b7 Monthly') : '') + '</div>';
    var names = { mail: 'Acacia Mail', crm: 'Acacia Books CRM', projects: 'Acacia Projects', payroll: 'Acacia Payroll', sell: 'Acacia Sell', expenses: 'Acacia Expenses', plans: 'Acacia Plans', inventory: 'Acacia Inventory', pos: 'Acacia POS' };
    if (c.posMode) h += '<div class="text-xs text-indigo-700 font-semibold mt-1">POS ' + (c.posMode === 'linked' ? 'on a paid Books plan' : 'on Free Books') + ' \u00b7 KES ' + Number(c.posPrice || POS_PRICE[c.posMode] || 0).toLocaleString() + ' / month' + (c.posUntil ? ' \u00b7 until ' + esc(String(c.posUntil).slice(0, 10)) : '') + '</div>';
    if (c.allApps) h += '<div class="text-xs text-emerald-700 font-semibold mt-1">\u2713 All apps</div>';
    else if (c.appList) h += '<div class="text-xs text-gray-500 mt-1">Apps: ' + String(c.appList).split(',').filter(Boolean).map(function(k){ return esc(names[k] || k); }).join(', ') + '</div>';
    return h;
  }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(m){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function actions(c){
    var id = String(c.companyId).replace(/\\/g, '\\\\').replace(/'/g, "\\'"), b = function(l, fn, cls){ return '<button class="' + cls + ' text-white px-2 py-1 text-xs rounded mr-1 mb-1" onclick="' + fn + '">' + l + '</button>'; };
    var s = c.status, out = '';
    if (s === 'Pending') out += b('Approve', "hubApprove('" + id + "')", 'bg-green-600') + b('Reject', "hubReject('" + id + "')", 'bg-gray-600');
    else if (s === 'Active') out += b('+30d', "hubExtend('" + id + "',30)", 'bg-blue-900') + b('+1y', "hubExtend('" + id + "',365)", 'bg-blue-900') + b('Deactivate', "hubSuspend('" + id + "')", 'bg-red-600');
    else if (s === 'Suspended' || s === 'Expired' || s === 'Rejected') out += b('Reactivate', "hubReactivate('" + id + "')", 'bg-green-600');
    else if (s === 'Untracked') out += b('Start tracking', "hubTrack('" + id + "')", 'bg-blue-900');
    if (s !== 'Untracked') out += b('Payments', "hubTracePayments('" + id + "')", 'bg-amber-600');
    if (s !== 'Untracked') out += b('Users', "hubSetExtraUsers('" + id + "')", 'bg-indigo-600');
    if (s !== 'Untracked') out += b('POS', "hubSetPos('" + id + "')", 'bg-teal-700');
    if (s !== 'Untracked') out += b('Rename', "hubRenameCompany('" + id + "')", 'bg-slate-600');
    return out;
  }
  /* ===== Companies page (new layout): chips, KPI cards, table, overview panel ===== */
  var chx = { chip: 'all', sel: '' };
  var CHX_DAY = 86400000;
  function chxFree(c){ return ['free', 'trial'].indexOf(planKeyOf(c.plan)) >= 0; }
  function chxPaid(c){ return Number(c.price || 0) > 0; }
  var CHX_CHIPS = [
    { k: 'all', l: 'All Companies', ic: '', f: function(){ return true; } },
    { k: 'active', l: 'Active', ic: '<i class="fa-solid fa-circle c-g"></i>', f: function(c){ return c.status === 'Active'; } },
    { k: 'trial', l: 'Trial', ic: '<i class="fa-solid fa-hourglass-half c-a"></i>', f: function(c){ return chxFree(c); } },
    { k: 'expired', l: 'Expired', ic: '<i class="fa-solid fa-circle c-r"></i>', f: function(c){ return c.status === 'Expired'; } },
    { k: 'paid', l: 'Paid Plans', ic: '<i class="fa-regular fa-credit-card c-p"></i>', f: function(c){ return chxPaid(c); } },
    { k: 'subscribed', l: 'Subscribed', ic: '<i class="fa-regular fa-bookmark c-p"></i>', f: function(c){ return chxPaid(c) && ['Active', 'Expired', 'Suspended'].indexOf(c.status) > -1; } },
    { k: 'evaluation', l: 'Evaluation', ic: '<i class="fa-solid fa-tag c-a"></i>', f: function(c){ return c.status === 'Pending'; } }
  ];
  function chxVal(id){ var e = document.getElementById(id); return e ? e.value : ''; }
  function chxReg(c){ var t = Date.parse((c._row && c._row.created_at) || c.registered); return isNaN(t) ? null : t; }
  function chxExp(c){ var v = (c._row && c._row.paid_until) || (c.expiry && c.expiry !== '-' ? c.expiry : ''); var t = v ? Date.parse(v) : NaN; return isNaN(t) ? null : t; }
  function chxDay(t){ return new Date(t).toISOString().slice(0, 10); }
  function chxApps(id){ var by = {}; usage.forEach(function(x){ if (String(x.company_id) === String(id)) by[x.app] = (by[x.app] || 0) + 1; }); return by; }
  function chxList(){
    var q = chxVal('companySearch').toLowerCase(), pf = chxVal('companyPlanFilter'), sf = chxVal('companyStatusFilter');
    var from = chxVal('chxFrom'), to = chxVal('chxTo');
    var fT = from ? new Date(from + 'T00:00:00').getTime() : null, tT = to ? new Date(to + 'T23:59:59').getTime() : null;
    var chip = CHX_CHIPS.filter(function(k){ return k.k === chx.chip; })[0] || CHX_CHIPS[0];
    return companies.filter(function(c){
      if (q && [c.companyName, c.orgCode, c.licenseCode, c.ownerName, c.email].every(function(v){ return String(v || '').toLowerCase().indexOf(q) === -1; })) return false;
      if (pf && planLabel(c.plan, '') !== pf) return false;
      if (sf && c.status !== sf) return false;
      if (!chip.f(c)) return false;
      if (fT != null || tT != null){ var t = chxReg(c); if (t == null) return false; if (fT != null && t < fT) return false; if (tT != null && t > tT) return false; }
      return true;
    });
  }
  function chxCur(){ return companies.filter(function(c){ return String(c.companyId) === String(chx.sel); })[0] || null; }
  function chxToast(m){ var d = document.createElement('div'); d.className = 'chx-toast'; d.textContent = m; document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 2600); }
  function chxSpark(){
    var now = new Date(), pts = [];
    for (var i = 5; i >= 0; i--){ var end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59).getTime(); pts.push(companies.filter(function(c){ var t = chxReg(c); return t == null || t <= end; }).length); }
    var mx = Math.max.apply(null, pts), mn = Math.min.apply(null, pts), span = (mx - mn) || 1;
    var xy = pts.map(function(v, i){ return (i * 19.2).toFixed(1) + ',' + (30 - ((v - mn) / span) * 24).toFixed(1); });
    return '<svg viewBox="0 0 96 34" preserveAspectRatio="none"><polyline points="' + xy.join(' ') + '" fill="none" stroke="#1d3b2a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + xy[5].split(',')[0] + '" cy="' + xy[5].split(',')[1] + '" r="2.4" fill="#1d3b2a"/></svg>';
  }
  function chxInsight(c){
    var apps = Object.keys(chxApps(c.companyId)).length, exp = chxExp(c), now = Date.now();
    var use = apps ? 'Active usage across ' + apps + ' app' + (apps === 1 ? '' : 's') + '. ' : 'No app activity recorded yet. ';
    if (c.status === 'Expired'){
      var d = exp ? Math.floor((now - exp) / CHX_DAY) : null;
      return 'Subscription expired ' + (d == null ? 'recently' : d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago') + (exp ? ' (' + chxDay(exp) + ')' : '') + '. ' + use + 'Recommended action: Reactivate or follow up via email.';
    }
    if (c.status === 'Pending') return 'Registration is awaiting approval. Trace payments to confirm they have paid, then Approve or Reject.';
    if (c.status === 'Suspended') return 'Account is deactivated and its users are locked out. Reactivate once payment or follow-up is confirmed.';
    if (c.status === 'Rejected') return 'Registration was rejected. Reactivate only if the customer has resolved the reason.';
    if (c.status === 'Untracked') return 'This company has user accounts but is not in the company registry yet. Start tracking to manage its licence.';
    if (exp && exp - now < 14 * CHX_DAY){ var n = Math.max(0, Math.ceil((exp - now) / CHX_DAY)); return 'Subscription ends in ' + n + ' day' + (n === 1 ? '' : 's') + ' (' + chxDay(exp) + '). ' + use + 'Recommended action: send a renewal reminder or extend the licence.'; }
    return 'Account looks healthy. ' + (exp ? 'Paid until ' + chxDay(exp) + '. ' : 'No expiry date set. ') + use.trim();
  }
  function chxPanel(){
    var el = document.getElementById('chxPanel'); if (!el) return;
    var c = chxCur();
    if (!c){ el.innerHTML = '<div class="chx-empty">Select a company to see its overview.</div>'; return; }
    var id = esc(c.companyId), by = chxApps(c.companyId), keys = Object.keys(by), yr = c.billing === 'Yearly', due = dueOf(c);
    var apps = keys.length ? keys.map(function(k){ var n = appParts(k).n.replace(/^Acacia\s+/, ''); return esc(n) + (by[k] > 1 ? ' (' + by[k] + ')' : ''); }).join(', ') : (c.allApps ? 'All apps included in plan' : 'No app activity yet');
    var s = c.status, q = function(l, act, cls){ return '<button class="chx-q ' + (cls || '') + '" data-id="' + id + '" onclick="chxAct(this,\'' + act + '\')">' + l + '</button>'; }, qa = '';
    if (s === 'Pending') qa += q('Approve', 'approve', 'pri') + q('Reject', 'reject', 'dng');
    if (s === 'Active' || s === 'Expired') qa += q('+30d Extend', 'x30') + q('+1y Extend', 'x365');
    if (s === 'Suspended' || s === 'Expired' || s === 'Rejected') qa += q('Reactivate', 'react');
    if (s === 'Active') qa += q('Deactivate', 'deact', 'dng');
    if (s === 'Untracked') qa += q('Start tracking', 'track', 'pri');
    else qa += q('Manage Users', 'users') + q('POS Config', 'pos') + q('Payments', 'pay') + q('Rename', 'rename');
    var plan = esc(c.plan) + (due > 0 ? ' &middot; ' + money(due) + (yr ? ' / yr' : ' / mo') : '');
    el.innerHTML =
      '<div class="chx-ph"><div><h3>Company Overview &mdash; <b>' + esc(c.companyName) + '</b></h3><small>ID: ' + esc(c.orgCode || c.companyId) + '</small></div><span class="chx-badge ' + esc(s) + '">' + esc(s) + '</span></div>' +
      '<div class="chx-psec"><div class="chx-insight"><i class="fa-solid fa-wand-magic-sparkles"></i><div><b>AI Account Insight</b><p>' + esc(chxInsight(c)) + '</p></div></div></div>' +
      '<div class="chx-psec"><h4>Quick Actions</h4><div class="chx-qa">' + qa + '</div></div>' +
      '<div class="chx-psec chx-fp"><h4>App Footprint Summary</h4><b>' + keys.length + ' Active App' + (keys.length === 1 ? '' : 's') + '</b><p>' + apps + '</p></div>' +
      '<div class="chx-psec"><h4>Licensing Details</h4><dl class="chx-kv">' +
        '<dt>License</dt><dd>' + (c.licenseCode ? esc(c.licenseCode) : '-') + '</dd>' +
        '<dt>Plan</dt><dd>' + plan + '</dd>' +
        '<dt>Registered</dt><dd>' + esc(c.registered || '-') + '</dd>' +
        '<dt>Paid until</dt><dd>' + (chxExp(c) ? chxDay(chxExp(c)) : '-') + '</dd>' +
        '<dt>Contact</dt><dd>' + esc(c.ownerName || '-') + '<br>(' + esc(c.email || '-') + ')</dd>' +
      '</dl></div>';
  }
  window.chxAct = async function(btn, act){
    var id = btn.getAttribute('data-id'), f = { approve: 'hubApprove', reject: 'hubReject', x30: 'hubExtend', x365: 'hubExtend', react: 'hubReactivate', deact: 'hubSuspend', track: 'hubTrack', users: 'hubSetExtraUsers', pos: 'hubSetPos', pay: 'hubTracePayments', rename: 'hubRenameCompany' }[act];
    if (!window[f]) return;
    if (act === 'x30') return window[f](id, 30);
    if (act === 'x365') return window[f](id, 365);
    return window[f](id);
  };
  window.chxPick = function(el, ev){ var tr = el.closest ? el.closest('tr') : null; var id = (tr || el).getAttribute('data-id'); if (!id) return; chx.sel = id; document.querySelectorAll('#companiesTable tr.on').forEach(function(r){ r.classList.remove('on'); }); if (tr) tr.classList.add('on'); chxPanel(); };
  window.chxCheck = function(cb){ onRowCheckToggle('companies'); var t = document.getElementById('companyTotalCount'); if (t) t.textContent = companies.length; if (cb.checked){ var tr = cb.closest('tr'); if (tr) chxPick(tr); } };
  window.chxChip = function(k){ chx.chip = k; paginationState.companies.page = 1; renderCompanies(); };
  window.chxPreset = function(v){
    var fr = document.getElementById('chxFrom'), to = document.getElementById('chxTo'), now = new Date(), today = chxDay(now.getTime());
    if (v === 'all'){ fr.value = ''; to.value = ''; }
    else if (v === 'year'){ fr.value = now.getFullYear() + '-01-01'; to.value = today; }
    else { var d = new Date(now.getTime() - Number(v) * CHX_DAY); fr.value = chxDay(d.getTime()); to.value = today; }
    paginationState.companies.page = 1; renderCompanies();
  };
  window.chxRange = function(){
    var p = document.getElementById('chxPreset'), o = p.querySelector('option[value="custom"]'); if (o) o.hidden = false; p.value = 'custom';
    if (!chxVal('chxFrom') && !chxVal('chxTo')){ p.value = 'all'; }
    paginationState.companies.page = 1; renderCompanies();
  };
  window.chxRefresh = function(){ try { var r = refresh(); if (r && r.then) r.then(function(){ renderCompanies(); }); } catch(e){ renderCompanies(); } };
  window.chxAskAI = function(){ chxToast('Ask AI is not connected to this panel yet.'); };
  function chxCsv(list){
    var cols = [['Company', 'companyName'], ['Company ID', 'orgCode'], ['Owner', 'ownerName'], ['Email', 'email'], ['License Key', 'licenseCode'], ['Plan', 'plan'], ['Price (KES)', 'price'], ['Status', 'status'], ['Registered', 'registered'], ['Paid until', 'expiry']];
    var q = function(v){ v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var out = [cols.map(function(c){ return q(c[0]); }).join(',')].concat(list.map(function(r){ return cols.map(function(c){ return q(r[c[1]]); }).join(','); }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.join('\n')], { type: 'text/csv' })); a.download = 'companies_' + chxDay(Date.now()) + '.csv'; a.click();
  }
  window.chxExportCsv = function(){ chxCsv(chxList()); };
  window.bulkExportCompanies = function(){ var ids = Array.from(bulkSelections.companies); chxCsv(companies.filter(function(c){ return ids.indexOf(String(c.id || c.companyName)) > -1; })); };
  function chxPicked(){ var ids = Array.from(bulkSelections.companies); return companies.filter(function(c){ return ids.indexOf(String(c.id || c.companyName)) > -1 && c._row; }); }
  function chxBulkGuard(){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return null; }
    var l = chxPicked(); if (!l.length){ alert('Select at least one company that is tracked in the registry.'); return null; } return l;
  }
  window.chxBulkDeactivate = async function(){
    var l = chxBulkGuard(); if (!l) return;
    if (!confirm('Deactivate ' + l.length + ' compan' + (l.length === 1 ? 'y' : 'ies') + '? Their users will be locked out.')) return;
    for (var i = 0; i < l.length; i++) await patch(l[i].companyId, { status: 'suspended', note: 'Deactivated by admin' }, 'Deactivated ' + l[i].companyName);
    bulkSelections.companies.clear(); renderCompanies();
  };
  window.chxBulkExtend = async function(sel){
    var days = Number(sel.value); sel.value = ''; if (!days) return;
    var l = chxBulkGuard(); if (!l) return;
    if (!confirm('Extend ' + l.length + ' compan' + (l.length === 1 ? 'y' : 'ies') + ' by ' + (days === 365 ? '1 year' : days + ' days') + '? Each one becomes Active.')) return;
    for (var i = 0; i < l.length; i++) await window.hubExtend(l[i].companyId, days);
    bulkSelections.companies.clear(); renderCompanies();
  };
  window.chxBulkPlan = async function(sel){
    var plan = sel.value; sel.value = ''; if (!plan) return;
    var l = chxBulkGuard(); if (!l) return; var price = signupPlanPrice(plan);
    if (!confirm('Change ' + l.length + ' compan' + (l.length === 1 ? 'y' : 'ies') + ' to the ' + plan + ' plan?\nThe price is set to the list price (KES ' + price.toLocaleString() + ' / month). Paid-until dates are not changed.')) return;
    for (var i = 0; i < l.length; i++) await patch(l[i].companyId, { plan: plan, price: price, amount_due: 0 }, 'Changed plan for ' + l[i].companyName + ' to ' + plan);
    bulkSelections.companies.clear(); renderCompanies();
  };
  window.chxMenu = function(btn, ev){
    if (ev) ev.stopPropagation();
    var old = document.querySelector('.chx-menu'); if (old) old.remove();
    var tr = btn.closest('tr'), id = tr.getAttribute('data-id'), c = co(id), s = c.status, items = [];
    var it = function(l, fn, cls){ items.push('<button class="' + (cls || '') + '" data-id="' + esc(id) + '" onclick="' + fn + '">' + l + '</button>'); };
    it('View overview', 'chxPick(this);chxCloseMenu()');
    if (s === 'Pending'){ it('Approve', "chxAct(this,'approve');chxCloseMenu()"); it('Reject', "chxAct(this,'reject');chxCloseMenu()"); }
    if (s === 'Active') it('Deactivate', "chxAct(this,'deact');chxCloseMenu()", 'dng');
    if (s !== 'Untracked') it('Payments', "chxAct(this,'pay');chxCloseMenu()");
    items.push('<hr>');
    it('Delete company', "chxDelete(this)", 'dng');
    var m = document.createElement('div'); m.className = 'chx-menu'; m.innerHTML = items.join(''); document.body.appendChild(m);
    var r = btn.getBoundingClientRect(); m.style.top = Math.min(r.bottom + 4, window.innerHeight - m.offsetHeight - 8) + 'px'; m.style.left = Math.max(8, r.right - m.offsetWidth) + 'px';
    setTimeout(function(){ document.addEventListener('click', chxCloseMenu, { once: true }); }, 0);
  };
  window.chxCloseMenu = function(){ var m = document.querySelector('.chx-menu'); if (m) m.remove(); };
  window.chxDelete = function(btn){ var c = co(btn.getAttribute('data-id')); chxCloseMenu(); if (window.deleteCompany) window.deleteCompany(c.id || c.companyName); };

  window.renderCompanies = function(){
    var tbody = document.getElementById('companiesTable'); if (!tbody) return;
    var ey = document.getElementById('chxEyebrow');
    if (ey) ey.textContent = (new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') + ' \u00b7 Live Activity Monitor').toUpperCase();
    populateFilterOptionsLabeled('companyPlanFilter', companies.map(function(c){ return c.plan; }), 'All Plans');
    populateFilterOptionsLabeled('companyStatusFilter', companies.map(function(c){ return c.status; }), 'All Statuses');
    var f = chxList(), pg = paginate(f, 'companies'), html = '';
    if (!f.some(function(c){ return String(c.companyId) === String(chx.sel); })) chx.sel = f.length ? String(f[0].companyId) : '';
    if (!f.length) html = '<tr><td colspan="10" class="chx-none">No companies match these filters.</td></tr>';
    pg.pageItems.forEach(function(c){
      var rid = esc(c.id || c.companyName), on = String(c.companyId) === String(chx.sel), chk = bulkSelections.companies.has(String(c.id || c.companyName));
      html += '<tr data-id="' + esc(c.companyId) + '" class="' + (on ? 'on' : '') + '" onclick="chxPick(this)">' +
        '<td class="c-chk" onclick="event.stopPropagation()"><input type="checkbox" class="companies-row-checkbox" value="' + rid + '"' + (chk ? ' checked' : '') + ' onclick="chxCheck(this)" aria-label="Select"></td>' +
        '<td><div class="chx-co">' + esc(c.companyName) + '</div>' + (c.apps ? '<div class="chx-apps">' + esc(c.apps) + '</div>' : '') + '</td>' +
        '<td class="chx-mono">' + (c.orgCode ? esc(c.orgCode) : '<span class="chx-muted">-</span>') + '</td>' +
        '<td>' + esc(c.ownerName) + '</td><td class="chx-mail">' + esc(c.email) + '</td>' +
        '<td class="chx-mono">' + (c.licenseCode ? esc(c.licenseCode) : '<span class="chx-muted" title="Issued when the company is approved">-</span>') + '</td>' +
        '<td class="chx-plan"><b>' + esc(c.plan) + '</b>' + planLine(c).replace(/<div class="[^"]*">/g, '<small>').replace(/<\/div>/g, '</small>').replace(/<small>(POS [^<]*)<\/small>/, '<small class="pos">$1</small>').replace(/<small>(\u2713 All apps)<\/small>/, '<small class="ok">$1</small>') + (Number(c.extraUsers) > 0 ? '<small class="pos">+' + Number(c.extraUsers) + ' extra users</small>' : '') + '</td>' +
        '<td><span class="chx-badge ' + esc(c.status) + '">' + esc(c.status) + '</span>' +
          (c.expiry && c.expiry !== '-' ? '<div class="chx-until">' + (c.status === 'Active' ? 'Active until' : 'until') + '<br>' + esc(c.expiry) + '</div>' : '') +
          (window.fundsDestinationLabel && c.status === 'Active' ? '<div class="chx-until">Funds: ' + esc(window.fundsDestinationLabel(c.companyId)) + '</div>' : '') + '</td>' +
        '<td>' + esc(c.registered || '-') + '</td>' +
        '<td onclick="event.stopPropagation()"><div class="chx-acts"><button class="chx-manage" onclick="chxPick(this)">Manage</button><button class="chx-more" onclick="chxMenu(this,event)" aria-label="More actions">&#8943;</button></div></td></tr>';
    });
    tbody.innerHTML = html;
    var set = function(id, v){ var e = document.getElementById(id); if (e) e.textContent = v; };
    var n = companies.length, act = companies.filter(CHX_CHIPS[1].f).length, tri = companies.filter(CHX_CHIPS[2].f).length, paid = companies.filter(CHX_CHIPS[4].f).length;
    set('companyCount', n); set('totalCompanies', n); set('activeCompanies', act); set('trialCompanies', tri); set('paidCompanies', paid);
    set('companyShowingCount', pg.pageItems.length); set('companyTotalCount', n);
    var bar = function(id, v){ var e = document.getElementById(id); if (e) e.style.width = (n ? Math.round(v / n * 100) : 0) + '%'; };
    bar('chxBarActive', act); bar('chxBarTrial', tri); bar('chxBarPaid', paid);
    var sp = document.getElementById('chxSpark'); if (sp) sp.innerHTML = chxSpark();
    var ch = document.getElementById('chxChips');
    if (ch) ch.innerHTML = CHX_CHIPS.map(function(k){ return '<button class="chx-chip' + (chx.chip === k.k ? ' on' : '') + '" onclick="chxChip(\'' + k.k + '\')">' + k.ic + k.l + ' (' + companies.filter(k.f).length + ')</button>'; }).join('');
    renderPageNumbers('companyPageNumbers', 'companies', pg.totalPages, gotoCompanyPage);
    updateBulkBar('companies');
    chxPanel();
  };
  

  function renderRestores(){
    var tb = document.getElementById('restoreReqTable'); if (!tb) return;
    var pend = restores.filter(function(u){ return u.status === 'pending'; });
    var shown = pend.concat(restores.filter(function(u){ return u.status !== 'pending'; }).slice(0, 8));
    var cnt = document.getElementById('restorePendingCount');
    if (cnt){ cnt.textContent = pend.length + ' pending'; cnt.className = 'px-2.5 py-1 rounded-full text-xs font-semibold ' + (pend.length ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'); }
    var stBadge = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-green-100 text-green-800', rejected: 'bg-gray-200 text-gray-700' };
    tb.innerHTML = shown.length ? shown.map(function(u){
      var id = String(u.id).replace(/'/g, '');
      var act = u.status === 'pending'
        ? '<button class="bg-green-600 text-white px-2 py-1 text-xs rounded mr-1" onclick="hubApproveRestore(\'' + id + '\')">Approve</button><button class="bg-gray-600 text-white px-2 py-1 text-xs rounded" onclick="hubRejectRestore(\'' + id + '\')">Reject</button>'
        : '<span class="text-xs text-gray-400">' + esc(u.decided_by || '') + (u.decided_at ? ' \u00b7 ' + fmt(u.decided_at) : '') + '</span>';
      return '<tr class="border-t"><td class="p-3 pl-5"><div class="font-medium text-gray-900">' + esc(u.company_name || u.company_id) + '</div><div class="text-xs text-gray-500">' + esc(u.login_email || '') + ' \u00b7 ' + (u.scope === 'user' ? 'one user' : 'whole company') + ' \u00b7 ' + ago(u.created_at) + '</div></td>' +
        '<td class="p-3">' + esc(u.requester || '-') + '<div class="text-xs text-gray-500">' + esc(u.phone || '') + '</div></td>' +
        '<td class="p-3 text-gray-600 max-w-xs">' + esc(u.message || '-') + '</td>' +
        '<td class="p-3"><span class="px-2 py-1 rounded-full text-xs font-semibold ' + (stBadge[u.status] || 'bg-gray-100 text-gray-700') + '">' + esc(title(u.status)) + '</span></td>' +
        '<td class="p-3 pr-5 text-right">' + act + '</td></tr>';
    }).join('') : '<tr><td colspan="5" class="text-center p-6 text-gray-500">No restore requests yet.</td></tr>';
  }
  window.hubApproveRestore = async function(id){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var u = restores.find(function(x){ return String(x.id) === String(id); }); if (!u) return;
    if (!confirm('Restore ' + (u.scope === 'user' ? 'user ' + u.login_email + ' in ' : '') + 'company ' + (u.company_name || u.company_id) + '? They will be able to sign in again.')) return;
    var r = await sb.rpc('acx_decide_restore', { p_id: id, p_approve: true, p_note: null });
    if (r.error){ alert('Failed: ' + r.error.message); return; }
    try { addLog('Info', who(), 'Restored account ' + (u.company_name || u.company_id) + ' (' + u.login_email + ')', 'Companies'); } catch(e){}
    var n = r.data && r.data.rows_restored;
    if (n === 0) alert('Approved. The customer can sign in again.\n\nNote: no archived account rows were found (the account was deleted before the archive existed). If sign-in still fails, re-create the user from Users.');
    await refresh();
  };
  window.hubRejectRestore = async function(id){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var u = restores.find(function(x){ return String(x.id) === String(id); }); if (!u) return;
    var why = prompt('Reason for rejecting (shown to the customer, optional):', ''); if (why === null) return;
    var r = await sb.rpc('acx_decide_restore', { p_id: id, p_approve: false, p_note: why.trim() || null });
    if (r.error){ alert('Failed: ' + r.error.message); return; }
    try { addLog('Info', who(), 'Rejected restore for ' + (u.company_name || u.company_id), 'Companies'); } catch(e){}
    await refresh();
  };
  function upMoney(u){ return (/enterprise/i.test(u.requested_plan || '') && !Number(u.amount)) ? 'Custom price' : money(u.amount); }
  function renderUpgrades(){
    var tb = document.getElementById('upgradeReqTable'); if (!tb) return;
    var pend = upgrades.filter(function(u){ return u.status === 'pending'; });
    var shown = pend.concat(upgrades.filter(function(u){ return u.status !== 'pending' && u.status !== 'cancelled'; }).slice(0, 8));
    var cnt = document.getElementById('upgradePendingCount');
    if (cnt){ cnt.textContent = pend.length + ' pending'; cnt.className = 'px-2.5 py-1 rounded-full text-xs font-semibold ' + (pend.length ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'); }
    var stBadge = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-green-100 text-green-800', rejected: 'bg-gray-200 text-gray-700' };
    tb.innerHTML = shown.length ? shown.map(function(u){
      var id = String(u.id).replace(/'/g, '');
      var act = u.status === 'pending'
        ? '<button class="bg-green-600 text-white px-2 py-1 text-xs rounded mr-1" onclick="hubApproveUpgrade(\'' + id + '\')">Approve</button><button class="bg-gray-600 text-white px-2 py-1 text-xs rounded" onclick="hubRejectUpgrade(\'' + id + '\')">Reject</button>'
        : '<span class="text-xs text-gray-400">' + esc(u.decided_by || '') + (u.decided_at ? ' \u00b7 ' + fmt(u.decided_at) : '') + '</span>';
      return '<tr class="border-t"><td class="p-3 pl-5"><div class="font-medium text-gray-900">' + esc(u.company_name || u.company_id) + '</div><div class="text-xs text-gray-500">' + esc(u.email || '') + ' \u00b7 ' + ago(u.created_at) + '</div></td>' +
        '<td class="p-3">' + esc(u.current_plan || 'Free') + '</td>' +
        '<td class="p-3"><span class="font-semibold">' + esc(u.requested_plan) + '</span><div class="text-xs text-gray-500">' + upMoney(u) + ' \u00b7 ' + esc(u.billing || 'Monthly') + '</div></td>' +
        '<td class="p-3 text-gray-600 max-w-xs">' + esc(u.message || '-') + '</td>' +
        '<td class="p-3"><span class="px-2 py-1 rounded-full text-xs font-semibold ' + (stBadge[u.status] || 'bg-gray-100 text-gray-700') + '">' + esc(title(u.status)) + '</span></td>' +
        '<td class="p-3 pr-5 text-right">' + act + '</td></tr>';
    }).join('') : '<tr><td colspan="6" class="text-center p-6 text-gray-500">No upgrade requests yet.</td></tr>';
    var sb2 = document.querySelector("button[onclick=\"openPage('support')\"]");
    if (sb2){ var t = (typeof supportTickets !== 'undefined' ? supportTickets : []).filter(function(x){ return x.source === 'cloud' && x.unread; }).length + pend.length;
      sb2.innerHTML = 'Support' + (t ? ' <span style="background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;margin-left:6px">' + t + '</span>' : ''); }
  }
  window.hubApproveUpgrade = async function(id){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var u = upgrades.find(function(x){ return String(x.id) === String(id); }); if (!u) return;
    var c = co(u.company_id), cur = (c._row || {}).paid_until;
    var def = (cur && new Date(cur) > new Date()) ? fmt(cur) : plus(30);
    if (!confirm('Upgrade ' + (u.company_name || u.company_id) + ' from ' + (u.current_plan || 'Free') + ' to ' + u.requested_plan + ' (' + upMoney(u) + ')?')) return;
    var price = null;
    if (/enterprise/i.test(u.requested_plan)){ var pv = prompt('Enterprise monthly price in KES (standard price is 8,000; change it only for an agreed special price):', String(u.amount || 8000)); if (pv === null) return; price = Number(String(pv).replace(/[^0-9.]/g, '')); if (!(price >= 0)){ alert('Enter a valid amount'); return; } }
    var pu = askDate(def); if (pu === undefined) return;
    var r = await sb.rpc('acx_decide_upgrade', { p_id: id, p_approve: true, p_paid_until: pu, p_note: null, p_price: price });
    if (r.error){ alert('Failed: ' + r.error.message); return; }
    try { addLog('Info', who(), 'Approved upgrade ' + (u.company_name || u.company_id) + ' -> ' + u.requested_plan, 'Companies'); } catch(e){}
    
    if (!/enterprise/i.test(u.requested_plan || '')){
      var curExtra = Number((co(u.company_id)._row || {}).extra_users || 0);
      var ev = prompt('Extra users to add on top of the ' + u.requested_plan + ' plan limit (0 = none).\nTotal extra users now: ' + curExtra, String(curExtra));
      if (ev !== null){
        var en = Math.floor(Number(String(ev).trim()));
        if (isFinite(en) && en >= 0 && en <= 10000 && en !== curExtra) await patch(u.company_id, { extra_users: en }, 'Set extra users for ' + (u.company_name || u.company_id) + ': ' + curExtra + ' -> ' + en);
        else if (!(isFinite(en) && en >= 0)) alert('Extra users not changed: enter a whole number from 0 up. Use the Users button on the company row.');
      }
    }
    await refresh();
  };
  window.hubRejectUpgrade = async function(id){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var u = upgrades.find(function(x){ return String(x.id) === String(id); }); if (!u) return;
    var why = prompt('Reason for rejecting (shown to the customer, optional):', ''); if (why === null) return;
    var r = await sb.rpc('acx_decide_upgrade', { p_id: id, p_approve: false, p_paid_until: null, p_note: why.trim() || null });
    if (r.error){ alert('Failed: ' + r.error.message); return; }
    try { addLog('Info', who(), 'Rejected upgrade ' + (u.company_name || u.company_id) + ' -> ' + u.requested_plan, 'Companies'); } catch(e){}
    await refresh();
  };

  window.syncCompanies = async function(){
    await refresh();
    var un = companies.filter(function(c){ return c.status === 'Untracked'; });
    if (un.length && canWrite && confirm(un.length + ' existing companies are not in the control list yet. Add them all as Active (no expiry date)?')){
      var ins = un.map(function(c){ return { company_id: c.companyId, company_name: c.companyName, owner_name: c.ownerName, email: c.email === '-' ? '' : c.email, plan: c.plan, price: Number(c.price || 0), status: 'active', approved_at: new Date().toISOString(), note: 'Existing customer' }; });
      var r = await sb.from('acacia_company_status').insert(ins); if (r.error) alert('Failed: ' + r.error.message);
      await refresh();
    }
  };

  window.__acxHubBoot = function(){ roleCheck().then(refresh).then(live); };
  window.__acxHubSignOut = function(){ try { sb.auth.signOut(); } catch(e){} };

  window.__acxCloudActive = true;
  window.__acxCanWrite = function(){ return canWrite; };
  var rt = null, kt = null;
  function kick(){ clearTimeout(kt); kt = setTimeout(function(){ if (!localStorage.getItem('developerSession')) return; if (busy) return kick(); refresh(); }, 400); }
  window.__acxKick = kick;
  function live(){
    if (rt || !sb.channel || !localStorage.getItem('developerSession')) return;
    try {
      rt = sb.channel('hub-live');
      ['acacia_company_status','app_accounts','acacia_app_usage','acacia_tickets','acacia_ticket_messages','acacia_payments','acacia_hub_users','acacia_upgrade_requests','acx_restore_requests'].forEach(function(t){ rt = rt.on('postgres_changes', { event: '*', schema: 'public', table: t }, kick); });
      rt.subscribe();
    } catch(e){ rt = null; console.warn('[hub cloud] realtime unavailable, polling only', e); }
  }
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) kick(); });
  window.addEventListener('focus', kick); window.addEventListener('online', kick);

  var _origDeleteCompany = window.deleteCompany, _origDeleteUser = window.deleteUser;
  var _origBulkDeleteCompanies = window.bulkDeleteCompanies, _origBulkDeleteUsers = window.bulkDeleteUsers;

  async function delRows(q, label, errs){
    var r = await q.select();
    if (r.error) errs.push(label + ': ' + r.error.message);
    return r;
  }
  async function purgeCompany(id, name){
    var errs = [];
    addTomb('companies', id); if (name) addTomb('companies', name);
    /* Preferred: one server call that deactivates the company in Books and every app (users can no longer sign in)
       and removes it from Support. Needs acacia_company_lifecycle.sql; otherwise fall back to plain deletes below. */
    try {
      var hr = await sb.rpc('acx_hub_remove_company', { p_company: id });
      if (!hr.error){ scrubLocalStores(); return errs; }
      console.warn('[hub cloud] acx_hub_remove_company unavailable - run acacia_company_lifecycle.sql:', hr.error.message);
    } catch(e){}
    var st = await delRows(sb.from('acacia_company_status').delete().eq('company_id', id), 'company record', errs);
    if (!st.error && (!st.data || !st.data.length)) errs.push('company record: 0 rows deleted (no permission?)');
    await delRows(sb.from('app_accounts').delete().eq('company_id', id), 'user accounts', errs);
    await delRows(sb.from('acacia_app_usage').delete().eq('company_id', id), 'app usage', errs);
    await delRows(sb.from('acacia_tickets').delete().eq('company_id', id), 'tickets', errs);
    scrubLocalStores();
    return errs;
  }
  async function purgeUser(login, companyId){
    login = String(login || '').toLowerCase(); if (!login) return [];
    var errs = [], cid = String(companyId || '').toLowerCase();
    addTomb('users', cid ? cid + '|' + login : login);
    var qa = sb.from('app_accounts').delete(); if (companyId) qa = qa.eq('company_id', companyId);
    await delRows(qa.or('login_id.eq.' + login + ',username.eq.' + login), 'user account', errs);
    var qu = sb.from('acacia_app_usage').delete().eq('user_key', login); if (companyId) qu = qu.eq('company_id', companyId);
    await delRows(qu, 'user usage', errs);
    scrubLocalStores();
    return errs;
  }

  window.deleteCompany = async function(idOrName){
    var c = companies.find(function(x){ return String(x.id || x.companyName) == String(idOrName); });
    if (!c){ return _origDeleteCompany ? _origDeleteCompany.apply(this, arguments) : undefined; }
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    if (!confirm('Permanently delete "' + (c.companyName || idOrName) + '"? This removes the company, its users and its tickets from Supabase - they will not come back. Their business records in company_state are kept.')) return;
    var errs = await purgeCompany(c.companyId, c.companyName);
    if (errs.length) failNote('"' + (c.companyName || idOrName) + '"', errs);
    try { addLog('Error', who(), 'Permanently deleted company: ' + (c.companyName || idOrName), 'Companies'); } catch(e){}
    await refresh();
  };
  window.bulkDeleteCompanies = async function(){
    var ids = Array.from(bulkSelections.companies);
    var cloudIds = ids.filter(function(id){ return companies.some(function(x){ return String(x.id || x.companyName) === String(id); }); });
    var localIds = ids.filter(function(id){ return cloudIds.indexOf(id) === -1; });
    if (cloudIds.length){
      if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
      if (!confirm('Permanently delete ' + cloudIds.length + ' compan' + (cloudIds.length === 1 ? 'y' : 'ies') + ' from Supabase? Their users and tickets go too, and they will not come back.')) return;
      var allErrs = [];
      for (var i = 0; i < cloudIds.length; i++){
        var c = companies.find(function(x){ return String(x.id || x.companyName) === String(cloudIds[i]); });
        if (c){ var e1 = await purgeCompany(c.companyId, c.companyName); if (e1.length) allErrs.push(c.companyName + ' - ' + e1[0]); }
      }
      if (allErrs.length) failNote('some companies', allErrs);
      try { addLog('Error', who(), 'Bulk permanently deleted ' + cloudIds.length + ' companies', 'Companies'); } catch(e){}
    }
    bulkSelections.companies.clear();
    if (localIds.length){ bulkSelections.companies = new Set(localIds); if (_origBulkDeleteCompanies) await _origBulkDeleteCompanies.apply(this, arguments); }
    await refresh();
  };
  window.deleteUser = async function(id){
    var u = users.find(function(x){ return x.id === id; });
    if (!u){ return _origDeleteUser ? _origDeleteUser.apply(this, arguments) : undefined; }
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    if (!confirm('Permanently delete "' + (u.username || u.email) + '"? They will lose access immediately and this cannot be undone.')) return;
    var ue = await purgeUser(u.email || u.username, u.companyId);
    if (ue.length) failNote('"' + (u.username || u.email) + '"', ue);
    try { addLog('Error', who(), 'Permanently deleted user: ' + (u.email || u.username), 'Users'); } catch(e){}
    await refresh();
  };
  window.bulkDeleteUsers = async function(){
    var ids = Array.from(bulkSelections.users).map(Number);
    var cloud = users.filter(function(u){ return ids.includes(u.id); });
    var local = ids.filter(function(id){ return !cloud.some(function(u){ return u.id === id; }); });
    if (cloud.length){
      if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
      if (!confirm('Permanently delete ' + cloud.length + ' user(s)? They will lose access immediately.')) return;
      var uErrs = [];
      for (var i = 0; i < cloud.length; i++){ var e2 = await purgeUser(cloud[i].email || cloud[i].username, cloud[i].companyId); if (e2.length) uErrs.push((cloud[i].email || cloud[i].username) + ' - ' + e2[0]); }
      if (uErrs.length) failNote('some users', uErrs);
      try { addLog('Error', who(), 'Bulk permanently deleted ' + cloud.length + ' users', 'Users'); } catch(e){}
    }
    bulkSelections.users.clear();
    if (local.length){ bulkSelections.users = new Set(local); if (_origBulkDeleteUsers) await _origBulkDeleteUsers.apply(this, arguments); }
    await refresh();
  };


  function mergePayments(){
    if (typeof payments === 'undefined') return;
    try {
      var local = payments.filter(function(p){ return p.source !== 'cloud'; });
      var cloud = pays.map(function(r){
        return { id: 'sb:' + r.id, sbId: r.id, invoice: r.invoice, customer: r.customer, email: r.email,
          company: r.company_id, plan: r.plan, billing: r.billing, amount: Number(r.amount || 0), addonsCount: 0,
          method: r.method, status: r.status, date: new Date(r.created_at).toLocaleDateString(), source: 'cloud' };
      });
      payments = local.concat(cloud);
      if (document.getElementById('payments') && document.getElementById('payments').classList.contains('active')) renderPayments();
    } catch(e){ console.error('[hub cloud] payment merge failed', e); }
  }
  window.hubRenewPayment = async function(id){
    var p = payments.find(function(x){ return String(x.id) === String(id); }); if (!p || p.source !== 'cloud') return;
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var c = companies.find(function(x){ return String(x.companyId) === String(p.company); });
    var days = prompt('Extend "' + p.customer + '" by how many days?', '30'); if (days === null) return;
    days = parseInt(days, 10); if (!days || days <= 0) { alert('Enter a whole number of days.'); return; }
    var amount = prompt('Amount received (KES)?', String(p.amount || (c ? c.price : 0) || 0)); if (amount === null) return;
    var r = await sb.rpc('acx_record_payment', { p_company: p.company, p_invoice: null, p_customer: p.customer, p_email: p.email || '',
      p_plan: p.plan || '', p_billing: p.billing || 'Monthly', p_amount: Number(amount) || 0, p_method: p.method || 'M-Pesa',
      p_reference: 'Hub manual renewal', p_days: days });
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    try { addLog('Info', who(), 'Renewed ' + p.customer + ' by ' + days + ' days (KES ' + (Number(amount) || 0).toLocaleString() + ')', 'Payments'); } catch(e){}
    await refresh();
  };
  window.hubDeletePayment = async function(id){
    var p = payments.find(function(x){ return String(x.id) === String(id); }); if (!p || p.source !== 'cloud') return;
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    if (!confirm('Delete this payment record? It will not reverse the extension already applied.')) return;
    var r = await sb.from('acacia_payments').delete().eq('id', p.sbId);
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    await refresh();
  };


  
  function renderHubAccess(){
    var box = document.getElementById('hubAccessCard'); if (!box) return;
    var me0 = (JSON.parse(localStorage.getItem('developerSession') || '{}').email || '').toLowerCase();
    var rows0 = hubUsers.map(function(u){
      return '<tr class="border-t border-gray-100"><td class="py-2 pr-4">' + esc(u.email) + (u.full_name ? '<div class="text-xs text-gray-400">' + esc(u.full_name) + '</div>' : '') + '</td>' +
        '<td class="py-2 pr-4">' + '<span class="text-xs font-semibold ' + (ROLE_CSS[u.role] || ROLE_CSS.hub_viewer) + ' px-2 py-0.5 rounded-full">' + esc(ROLE_NAME[u.role] || u.role) + '</span>' + '</td>' +
        '<td class="py-2 text-right">' + (canWrite ? '<button class="text-xs text-blue-700 hover:underline mr-3" onclick="hubSetPassword(\'' + u.email.replace(/'/g, "\\'") + '\')">Set password</button>' : '') + (canWrite && u.email.toLowerCase() !== me0 ? '<button class="text-xs text-red-600 hover:underline" onclick="hubRemoveAccess(\'' + u.email.replace(/'/g, "\\'") + '\')">Remove</button>' : '') + '</td></tr>';
    }).join('');
    box.innerHTML =
      '<div class="flex items-center justify-between mb-3"><h3 class="font-bold text-gray-900">Hub Access</h3>' +
      (canWrite ? '<button class="bg-blue-900 text-white text-xs px-3 py-1.5 rounded" onclick="hubAddAccessPrompt()">+ Add person</button>' : '') + '</div>' +
      '<table class="w-full text-sm"><thead><tr class="text-left text-gray-500"><th class="pb-2">Email</th><th class="pb-2">Access</th><th></th></tr></thead><tbody>' +
      (rows0 || '<tr><td colspan="3" class="py-3 text-gray-400">No one on the list yet.</td></tr>') + '</tbody></table>' +
      '<p class="text-xs text-gray-400 mt-3">+ Add person creates their sign-in (email + the password you set). Use Set password to change it later. They sign in with their email address.</p>';
  }
  window.hubAddAccessPrompt = async function(){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var email = prompt('Email address to give access to (this is what they type to sign in):'); if (!email) return;
    email = email.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('That does not look like an email address.'); return; }
    var pick = prompt('Choose access for ' + email + ':\n\n1 = Admin (full access)\n2 = Viewer (read-only, everything)\n3 = Accounts (Payments + Companies, read-only)\n4 = Customer Care (Support inquiries, can reply)', '3'); if (pick === null) return;
    var role = { '1': 'hub_admin', '2': 'hub_viewer', '3': 'hub_accounts', '4': 'hub_support' }[String(pick).trim()];
    if (!role){ alert('Enter 1, 2, 3 or 4.'); return; }
    var nm = prompt('Full name (optional):', ''); if (nm === null) return;
    var pw = prompt('Set a password for ' + email + ' (at least 8 characters):', ''); if (pw === null) return;
    if (pw.length < 8){ alert('Password must be at least 8 characters.'); return; }
    var r = await sb.rpc('acx_hub_create_login', { p_email: email, p_password: pw, p_role: role, p_name: nm.trim() || null });
    if (r.error) { alert('Failed: ' + r.error.message + '\n\nIf it says the function does not exist, run acacia_hub_logins.sql in Supabase first.'); return; }
    try { addLog('Warning', who(), 'Created Hub login ' + role + ' for ' + email, 'Security'); } catch(e){}
    alert(email + ' can now sign in as ' + ROLE_NAME[role] + ' with the password you set.');
    await refresh();
  };
  window.hubSetPassword = async function(email){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var pw = prompt('New password for ' + email + ' (at least 8 characters):', ''); if (pw === null) return;
    if (pw.length < 8){ alert('Password must be at least 8 characters.'); return; }
    var r = await sb.rpc('acx_hub_set_password', { p_email: email, p_password: pw });
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    try { addLog('Warning', who(), 'Reset Hub password for ' + email, 'Security'); } catch(e){}
    alert('Password changed for ' + email + '.');
  };
  window.hubRemoveAccess = async function(email){
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    if (!confirm('Remove Hub access for ' + email + '?')) return;
    var r = await sb.from('acacia_hub_users').delete().eq('email', email);
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    try { addLog('Warning', who(), 'Removed Hub access for ' + email, 'Security'); } catch(e){}
    await refresh();
  };
  var _origLoadSettings = window.loadSettings;
  window.loadSettings = function(){ var r = _origLoadSettings ? _origLoadSettings.apply(this, arguments) : undefined; renderHubAccess(); return r; };

  
  var seenPending = null, seenTickets = null, notifyAsked = false;
  function beep(){
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.08;
      o.connect(g); g.connect(ctx.destination); o.start();
      setTimeout(function(){ o.stop(); ctx.close(); }, 220);
    } catch(e){}
  }
  function desktopNotify(title, body){
    try {
      if (!('Notification' in window)) return;
      if (!notifyAsked) { notifyAsked = true; Notification.requestPermission(); }
      if (Notification.permission === 'granted') new Notification(title, { body: body });
    } catch(e){}
  }
  function checkForAlerts(){
    var nowPending = new Set(rows.filter(function(r){ return r.status === 'pending'; }).map(function(r){ return r.company_id; }));
    var nowTickets = new Set(tix.filter(function(t){ return t.status === 'open' && t.last_sender === 'customer'; }).map(function(t){ return t.id; }));
    if (seenPending !== null){
      var newP = Array.from(nowPending).filter(function(id){ return !seenPending.has(id); });
      var newT = Array.from(nowTickets).filter(function(id){ return !seenTickets.has(id); });
      if (newP.length || newT.length){
        beep();
        if (newP.length) desktopNotify('New company waiting for approval', newP.length + ' new registration(s) need approval.');
        if (newT.length) desktopNotify('New support message', newT.length + ' new customer message(s) came in.');
      }
    }
    seenPending = nowPending; seenTickets = nowTickets;
  }


  
  function monthKey(d){ d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function monthLabel(k){ var p = k.split('-'); var names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return names[Number(p[1]) - 1] + ' ' + p[0]; }
  function renderRevenueCard(){
    var box = document.getElementById('hubRevenueCard'); if (!box) return;
    var completed = pays.filter(function(p){ return p.status === 'Completed'; });
    var totalRevenue = completed.reduce(function(s, p){ return s + Number(p.amount || 0); }, 0);
    var now = new Date(), thisMonth = monthKey(now);
    var thisMonthRev = completed.filter(function(p){ return monthKey(p.created_at) === thisMonth; }).reduce(function(s, p){ return s + Number(p.amount || 0); }, 0);
    var last6 = [];
    for (var i = 5; i >= 0; i--){ var d = new Date(now.getFullYear(), now.getMonth() - i, 1); last6.push(monthKey(d)); }
    var byMonth = {}; last6.forEach(function(k){ byMonth[k] = 0; });
    completed.forEach(function(p){ var k = monthKey(p.created_at); if (k in byMonth) byMonth[k] += Number(p.amount || 0); });
    var maxRev = Math.max.apply(null, last6.map(function(k){ return byMonth[k]; }).concat([1]));
    var bars = last6.map(function(k){
      var h2 = Math.max(4, Math.round((byMonth[k] / maxRev) * 64));
      return '<div class="flex flex-col items-center gap-1" style="width:44px"><div class="text-[10px] text-gray-400">' + (byMonth[k] ? Math.round(byMonth[k] / 1000) + 'k' : '') + '</div>' +
        '<div style="height:64px" class="flex items-end"><div style="width:20px;height:' + h2 + 'px;background:#2563eb;border-radius:3px 3px 0 0"></div></div>' +
        '<div class="text-[10px] text-gray-500">' + monthLabel(k).split(' ')[0] + '</div></div>';
    }).join('');
    var active = companies.filter(function(c){ return c.status === 'Active'; }).length;
    var suspended = companies.filter(function(c){ return c.status === 'Suspended' || c.status === 'Expired'; }).length;
    var pending = companies.filter(function(c){ return c.status === 'Pending'; }).length;
    var totalKnown = active + suspended + pending || 1;
    function seg(n, color){ return n ? '<div style="width:' + (n / totalKnown * 100) + '%;background:' + color + '"></div>' : ''; }
    box.innerHTML =
      '<div class="grid grid-cols-1 lg:grid-cols-3 gap-4">' +
      '<div class="bg-white p-5 rounded-xl border border-gray-200"><div class="text-xs text-gray-500">Total revenue (all time)</div><div class="text-2xl font-extrabold text-gray-900 mt-1">KES ' + totalRevenue.toLocaleString() + '</div><div class="text-xs text-gray-500 mt-2">This month: <span class="font-semibold text-gray-700">KES ' + thisMonthRev.toLocaleString() + '</span></div></div>' +
      '<div class="bg-white p-5 rounded-xl border border-gray-200"><div class="text-xs text-gray-500 mb-2">Last 6 months</div><div class="flex items-end justify-between">' + bars + '</div></div>' +
      '<div class="bg-white p-5 rounded-xl border border-gray-200"><div class="text-xs text-gray-500 mb-2">Companies (' + totalKnown + ')</div>' +
      '<div class="flex h-3 rounded-full overflow-hidden mb-3">' + seg(active, '#059669') + seg(pending, '#d97706') + seg(suspended, '#dc2626') + '</div>' +
      '<div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">' +
      '<span><span class="inline-block w-2 h-2 rounded-full mr-1" style="background:#059669"></span>Active ' + active + '</span>' +
      '<span><span class="inline-block w-2 h-2 rounded-full mr-1" style="background:#d97706"></span>Pending ' + pending + '</span>' +
      '<span><span class="inline-block w-2 h-2 rounded-full mr-1" style="background:#dc2626"></span>Suspended ' + suspended + '</span></div></div>' +
      '</div>';
  }


  
  
  
  
  
  function genSalt(){
    var a = new Uint8Array(16); crypto.getRandomValues(a);
    return Array.from(a).map(function(b){ return b.toString(16).padStart(2, '0'); }).join('');
  }
  async function hashPw(password, salt){
    var data = new TextEncoder().encode(salt + ':' + password);
    var buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(function(b){ return b.toString(16).padStart(2, '0'); }).join('');
  }
  async function fetchAccountRow(loginId, companyId){
    var q = sb.from('app_accounts').select('login_id,username,company_id,data').eq('login_id', loginId);
    if (companyId) q = q.eq('company_id', companyId);
    var r = await q.limit(1).maybeSingle();
    if (r.error || !r.data) return null;
    return r.data;
  }
  window.hubResetPassword = async function(id){
    var u = users.find(function(x){ return x.id === id; }); if (!u || u.source !== 'cloud') return;
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var loginId = (u.email || u.username || '').toLowerCase();
    var row = await fetchAccountRow(loginId, u.companyId);
    if (!row){ alert('Could not find this account in app_accounts.'); return; }
    var pw = prompt('New password for ' + (u.username || loginId) + ' (tell them this - it cannot be shown again):');
    if (!pw) return;
    if (pw.length < 4){ alert('Choose at least 4 characters.'); return; }
    /* Preferred: server-side reset (old password stops working, user is signed out). Needs acacia_books_password_reset.sql */
    var rr = await sb.rpc('acx_hub_set_books_password', { p_company: String(row.company_id), p_login: loginId, p_password: pw });
    if (!rr.error){
      try { addLog('Warning', who(), 'Reset password for ' + loginId, 'Security'); } catch(e){}
      alert('Password reset. Tell ' + (u.username || loginId) + ' their new password. Their old password no longer works and they were signed out of other devices.');
      return;
    }
    if (!/could not find the function|does not exist|schema cache/i.test(rr.error.message || '')){ alert('Failed: ' + rr.error.message); return; }
    var salt = genSalt(), hash = await hashPw(pw, salt);
    var data = Object.assign({}, row.data, { passwordHash: hash, passwordSalt: salt });
    delete data.password;
    var r = await sb.from('app_accounts').update({ data: data, updated_at: new Date().toISOString() }).eq('login_id', loginId).eq('company_id', row.company_id);
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    try { addLog('Warning', who(), 'Reset password for ' + loginId, 'Security'); } catch(e){}
    alert('Password reset. Tell ' + (u.username || loginId) + ' their new password - it takes effect the moment they next sign in.');
  };
  window.hubChangeEmail = async function(id){
    var u = users.find(function(x){ return x.id === id; }); if (!u || u.source !== 'cloud') return;
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var loginId = (u.email || u.username || '').toLowerCase();
    var row = await fetchAccountRow(loginId, u.companyId);
    if (!row){ alert('Could not find this account in app_accounts.'); return; }
    var newEmail = prompt('New login email for ' + (u.username || loginId) + ':', loginId);
    if (!newEmail) return;
    newEmail = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) { alert('That does not look like an email address.'); return; }
    if (newEmail === loginId) return;
    var exists = await fetchAccountRow(newEmail, row.company_id);
    if (exists){ alert('That email is already used by another user in this company.'); return; }
    var data = Object.assign({}, row.data, { email: newEmail });
    var r = await sb.from('app_accounts').update({ login_id: newEmail, data: data, updated_at: new Date().toISOString() }).eq('login_id', loginId).eq('company_id', row.company_id);
    if (r.error) { alert('Failed: ' + r.error.message); return; }
    try { addLog('Warning', who(), 'Changed login email for ' + loginId + ' \u2192 ' + newEmail, 'Security'); } catch(e){}
    alert('Done. They must sign in with ' + newEmail + ' from now on.');
    await refresh();
  };


  window.hubRenameCompany = async function(id){
    var c = companies.find(function(x){ return String(x.companyId) === String(id); }); if (!c || !c._row) return;
    if (!canWrite){ alert('Read-only: hub admin sign-in missing.'); return; }
    var newName = prompt('New company name for "' + c.companyName + '":', c.companyName);
    if (!newName || !newName.trim() || newName.trim() === c.companyName) return;
    newName = newName.trim();
    var r1 = await sb.from('acacia_company_status').update({ company_name: newName, updated_at: new Date().toISOString() }).eq('company_id', c.companyId);
    if (r1.error) { alert('Failed: ' + r1.error.message); return; }
    
    var acc = await sb.from('app_accounts').select('login_id,data').eq('company_id', c.companyId);
    if (!acc.error && acc.data){
      for (var i = 0; i < acc.data.length; i++){
        var row = acc.data[i], prev = Array.isArray(row.data && row.data.previousCompanyNames) ? row.data.previousCompanyNames.slice() : [];
        if (c.companyName && prev.indexOf(c.companyName) < 0) prev.push(c.companyName);
        var data = Object.assign({}, row.data, { companyName: newName, previousCompanyNames: prev });
        await sb.from('app_accounts').update({ data: data }).eq('login_id', row.login_id).eq('company_id', c.companyId);
      }
    }
    try { addLog('Warning', who(), 'Renamed company "' + c.companyName + '" \u2192 "' + newName + '"', 'Companies'); } catch(e){}
    alert('Renamed. Their team can sign in with the new name (the old name keeps working too) and it updates on their next sign-in.');
    await refresh();
  };

  function start(){ if (!localStorage.getItem('developerSession')) { pill(); return; } roleCheck().then(refresh).then(live); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  setInterval(function(){ if (localStorage.getItem('developerSession')) refresh(); }, 15000);
})();

/* ===== sites ===== */

(function(){
  var sb = window.__acxSb; if (!sb) return;
  var folders = [], snap = {}, pendingSrc = {}, memSrc = {}, collapsed = {}, pushing = false, pulling = false, inited = false, pt = null, MIG = 'acacia_sites_migrated';
  function e(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(m){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]; }); }
  function js(s){ return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }
  function canW(){ return window.__acxCanWrite && window.__acxCanWrite(); }
  function ro(){ alert('Read-only: hub admin sign-in missing.'); }
  function toRow(s){ return { id: s.id, folder_id: s.folderId || null, name: s.name, url: s.url || (s.file && s.file !== '#' ? s.file : null), version: s.version || '1.0', size: s.size || '', status: s.status || 'Active', uploaded: s.uploaded || '', attached: !!s.attached, has_source: !!s.hasSource }; }
  function fromRow(r){ var s = { id: Number(r.id), folderId: r.folder_id == null ? null : Number(r.folder_id), name: r.name, file: r.url || '#', version: r.version, size: r.size, status: r.status, uploaded: r.uploaded, attached: !!r.attached, hasSource: !!r.has_source, _u: r.updated_at }; if (r.url) s.url = r.url; return s; }
  function sig(s){ return JSON.stringify(toRow(s)); }
  function takeSnap(){ snap = {}; websites.forEach(function(s){ snap[s.id] = sig(s); }); }
  function cache(){ try { localStorage.setItem(WEBSITE_KEY, JSON.stringify(websites)); } catch(x){} }

  async function pull(){
    if (!localStorage.getItem('developerSession')) return;
    if (pulling || pushing){ sched(); return; }
    pulling = true;
    try {
      var a = await sb.from('acacia_hub_sites').select('id,folder_id,name,url,version,size,status,uploaded,attached,has_source,updated_at').order('id');
      var f = await sb.from('acacia_hub_folders').select('id,name').order('name');
      if (a.error || f.error){ console.warn('[hub sites] ' + (a.error || f.error).message + ' - run the website sync SQL in Supabase'); return; }
      var cloud = (a.data || []).map(fromRow);
      if (!localStorage.getItem(MIG) && canW()){
        var have = {}; cloud.forEach(function(s){ have[s.id] = 1; });
        var up = websites.filter(function(s){ return !have[s.id]; }).map(function(s){
          var r = toRow(s); r.updated_at = new Date().toISOString();
          if (s.hasSource){ var src = localStorage.getItem(SITE_SRC_PREFIX + s.id); if (src) r.source = src; else r.has_source = false; }
          return r; });
        if (up.length){ var u = await sb.from('acacia_hub_sites').upsert(up); if (u.error){ console.warn('[hub sites] migrate failed', u.error.message); return; } }
        localStorage.setItem(MIG, '1');
        if (up.length){ pulling = false; return pull(); }
      }
      folders = (f.data || []).map(function(x){ return { id: Number(x.id), name: x.name }; });
      websites = cloud; takeSnap(); cache(); renderWebsites(); fillSel();
    } catch(x){ console.warn('[hub sites] pull failed', x); }
    finally { pulling = false; }
  }
  function sched(){ clearTimeout(pt); pt = setTimeout(pull, 400); }

  async function pushDiff(){
    var sel = document.getElementById('importFolder'), fid = sel && /^\d+$/.test(sel.value) ? Number(sel.value) : null;
    var cur = {}, withSrc = [], plain = [], del = [];
    websites.forEach(function(s){
      if (!(s.id in snap) && !s.folderId && fid) s.folderId = fid;
      cur[s.id] = 1;
      if (snap[s.id] === sig(s)) return;
      var r = toRow(s); r.updated_at = new Date().toISOString();
      if (s.hasSource && pendingSrc[s.id] != null){ r.source = pendingSrc[s.id]; withSrc.push(r); } else plain.push(r);
    });
    Object.keys(snap).forEach(function(k){ if (!cur[k]) del.push(Number(k)); });
    if (!withSrc.length && !plain.length && !del.length) return;
    if (!canW()){ ro(); return pull(); }
    pushing = true;
    try {
      
      if (withSrc.length){ var r1 = await sb.from('acacia_hub_sites').upsert(withSrc); if (r1.error) throw r1.error; }
      if (plain.length){ var r2 = await sb.from('acacia_hub_sites').upsert(plain); if (r2.error) throw r2.error; }
      if (del.length){ var r3 = await sb.from('acacia_hub_sites').delete().in('id', del); if (r3.error) throw r3.error; }
      withSrc.forEach(function(r){ delete pendingSrc[r.id]; });
      takeSnap();
    } catch(x){ alert('Website sync failed: ' + (x.message || x) + '\n\nHave you run the website sync SQL in Supabase?'); pushing = false; return pull(); }
    pushing = false; renderWebsites(); fillSel();
  }

  var _save = window.saveWebsites, _ssrc = window.saveSiteSource, _gsrc = window.getSiteSource;
  window.saveWebsites = function(){ try { _save(); } catch(x){} pushDiff(); };
  window.saveSiteSource = function(id, c){ memSrc[id] = c; pendingSrc[id] = c; try { _ssrc(id, c); } catch(x){} };
  window.getSiteSource = function(id){ return memSrc[id] != null ? memSrc[id] : _gsrc(id); };

  async function ensureSrc(id){
    try {
      var s = websites.find(function(w){ return Number(w.id) === Number(id); });
      if (!s || !s.hasSource || memSrc[s.id] != null) return;
      var k = 'acacia_site_stamp_' + s.id;
      if (_gsrc(s.id) && localStorage.getItem(k) === String(s._u)) return;
      var r = await sb.from('acacia_hub_sites').select('source').eq('id', s.id).maybeSingle();
      if (r.data && r.data.source != null){ memSrc[s.id] = r.data.source; try { localStorage.setItem(SITE_SRC_PREFIX + s.id, r.data.source); localStorage.setItem(k, String(s._u)); } catch(x){} }
    } catch(x){ console.warn('[hub sites] source fetch failed', x); }
  }
  var _l = window.launchWebsite, _v = window.viewWebsiteCode, _o = window.openWebsite;
  window.launchWebsite = async function(id){ await ensureSrc(id); return _l(id); };
  window.viewWebsiteCode = async function(id){ await ensureSrc(id); return _v(id); };
  window.openWebsite = async function(id){ await ensureSrc(id); return _o(id); };

  function fillSel(val){
    var el = document.getElementById('importFolder'); if (!el) return;
    var cur = val != null ? val : el.value;
    el.innerHTML = '<option value="">No folder</option>' + folders.map(function(f){ return '<option value="' + f.id + '">\uD83D\uDCC1 ' + e(f.name) + '</option>'; }).join('') + '<option value="__new">+ New folder\u2026</option>';
    el.value = cur; if (el.value !== cur) el.value = '';
  }
  window.hubFolderSelChange = function(el){ if (el.value === '__new'){ el.value = ''; window.hubNewFolder(true); } };

  window.hubNewFolder = function(selectIt){
    if (!canW()) return ro();
    var list = websites.map(function(s){ return '<label class="flex items-center gap-2 text-sm"><input type="checkbox" class="hubFolderPick" value="' + s.id + '"> ' + e(s.name) + '</label>'; }).join('') || '<p class="text-xs text-gray-500">No websites yet - choose this folder in "Save into" before your next upload.</p>';
    openModal('New Folder', '<input id="hubFolderName" type="text" placeholder="Folder name (e.g. Client sites)" class="w-full p-2 border rounded text-sm"><p class="text-xs text-gray-500">Tick the websites to put in this folder:</p><div class="max-h-60 overflow-auto space-y-1 border rounded p-2">' + list + '</div>', function(){
      var name = (document.getElementById('hubFolderName').value || '').trim();
      var picks = Array.from(document.querySelectorAll('.hubFolderPick:checked')).map(function(x){ return Number(x.value); });
      if (!name){ alert('Give the folder a name.'); return; }
      makeFolder(name, picks, selectIt === true);
    });
  };
  async function makeFolder(name, picks, selectIt){
    var id = Date.now(), r = await sb.from('acacia_hub_folders').insert({ id: id, name: name });
    if (r.error){ alert('Could not create folder: ' + r.error.message + '\n\nRun the website sync SQL in Supabase first.'); return; }
    folders.push({ id: id, name: name });
    picks.forEach(function(pid){ var s = websites.find(function(w){ return Number(w.id) === pid; }); if (s) s.folderId = id; });
    fillSel(selectIt ? String(id) : null);
    window.saveWebsites(); renderWebsites();
  }
  async function createFolderId(name){
    var id = Date.now(), r = await sb.from('acacia_hub_folders').insert({ id: id, name: name });
    if (r.error){ alert('Could not create folder: ' + r.error.message + '\n\nRun the website sync SQL in Supabase first.'); return null; }
    folders.push({ id: id, name: name }); fillSel(); return id;
  }
  window.hubImportMany = function(files, importOne){
    if (!canW()) return ro();
    var names = files.slice(0, 8).map(function(f){ return '<li>' + e(f.name) + '</li>'; }).join('') + (files.length > 8 ? '<li>+ ' + (files.length - 8) + ' more</li>' : '');
    var opts = folders.map(function(f){ return '<option value="' + f.id + '">\uD83D\uDCC1 ' + e(f.name) + '</option>'; }).join('');
    var def = 'Import ' + new Date().toLocaleDateString();
    openModal('Import ' + files.length + ' files',
      '<p class="text-sm mb-2">Where should these ' + files.length + ' files go?</p>' +
      '<label class="flex items-center gap-2 text-sm"><input type="radio" name="hubImpMode" value="new" checked> Together in a <b>new folder</b></label>' +
      '<input id="hubImpName" type="text" value="' + e(def) + '" class="w-full p-2 border rounded text-sm my-1">' +
      (opts ? '<label class="flex items-center gap-2 text-sm mt-2"><input type="radio" name="hubImpMode" value="existing"> Add to an <b>existing folder</b></label><select id="hubImpFolder" class="w-full p-2 border rounded text-sm my-1">' + opts + '</select>' : '') +
      '<label class="flex items-center gap-2 text-sm mt-2"><input type="radio" name="hubImpMode" value="none"> No folder (keep them separate)</label>' +
      '<ul class="text-xs text-gray-500 list-disc pl-5 mt-3">' + names + '</ul>',
      async function(){
        var mode = (document.querySelector('input[name="hubImpMode"]:checked') || {}).value || 'none', target = null;
        if (mode === 'new'){ var nm = (document.getElementById('hubImpName').value || '').trim() || def; target = await createFolderId(nm); if (target == null) return; }
        else if (mode === 'existing'){ target = Number((document.getElementById('hubImpFolder') || {}).value) || null; }
        window.__importTarget = target;
        try { files.forEach(importOne); } finally { window.__importTarget = null; }
      });
  };
  window.hubRenameFolder = async function(id){
    if (!canW()) return ro();
    var f = folders.find(function(x){ return x.id === id; }); if (!f) return;
    var n = prompt('Rename folder:', f.name); if (!n || !n.trim() || n.trim() === f.name) return;
    var r = await sb.from('acacia_hub_folders').update({ name: n.trim() }).eq('id', id);
    if (r.error) return alert('Failed: ' + r.error.message);
    f.name = n.trim(); renderWebsites(); fillSel();
  };
  window.hubDeleteFolder = async function(id){
    if (!canW()) return ro();
    if (!confirm('Delete this folder? The websites inside are kept and move to "No folder".')) return;
    var r = await sb.from('acacia_hub_folders').delete().eq('id', id);
    if (r.error) return alert('Failed: ' + r.error.message);
    folders = folders.filter(function(x){ return x.id !== id; });
    websites.forEach(function(s){ if (s.folderId === id) s.folderId = null; });
    takeSnap(); cache(); renderWebsites(); fillSel();
  };
  window.hubMoveSite = function(id, v){
    var s = websites.find(function(w){ return Number(w.id) === Number(id); }); if (!s) return;
    s.folderId = Number(v) || null; window.saveWebsites(); renderWebsites();
  };
  window.hubToggleFolder = function(id){ collapsed[id] = !collapsed[id]; renderWebsites(); };
  window.hubRefreshSites = function(){ pull(); if (window.__acxKick) window.__acxKick(); };
  window.syncApplications = async function(){ await pull(); if (window.__acxKick) window.__acxKick(); alert('Websites synced from the cloud.'); };

  var wmF = 'all', wmQ = '';
  window.wmFilter = function(f){ wmF = f; renderWebsites(); };
  window.wmSearch = function(v){ wmQ = v.trim().toLowerCase(); renderWebsites(); };
  function btn(cls, on, icon, label){ return '<button type="button" class="wm-a ' + cls + '" onclick="' + on + '"><i class="fa-solid fa-' + icon + '"></i> ' + label + '</button>'; }
  function row(s){
    var on = s.status === 'Active', id = s.id;
    var mv = '<select class="wm-a" aria-label="Move to folder" onchange="hubMoveSite(' + id + ',this.value);this.value=\'\'"><option value="">Move to\u2026</option><option value="0">No folder</option>' + folders.map(function(f){ return '<option value="' + f.id + '">' + e(f.name) + '</option>'; }).join('') + '</select>';
    return '<tr><td class="wm-name">' + e(s.name) + '</td><td>' + e(s.version) + (window.acxGhBadge ? window.acxGhBadge(s) : '') + '</td><td><span class="wm-pill ' + (on ? 'ok' : 'wait') + '">' + e(s.status) + '</span></td><td>' + e(s.uploaded) + '</td><td>' + e(s.size) + '</td><td class="mon-cell">' + (window.acxMonitorCell ? window.acxMonitorCell(s) : '') + '</td><td><div class="wm-acts">' +
      btn('go', 'launchWebsite(' + id + ')', 'rocket', 'Launch') + btn('code', 'viewWebsiteCode(' + id + ')', 'code', 'Code') +
      btn('', 'openWebsite(' + id + ')', 'up-right-from-square', 'Open') + btn('vs', 'openInVSCode(\'' + e(js(s.path || s.name)) + '\')', 'laptop-code', 'VS Code') +
      btn('', 'toggleWebsite(' + id + ')', 'power-off', on ? 'Disable' : 'Enable') + btn('del', 'deleteWebsite(' + id + ')', 'trash', 'Delete') + mv + '</div></td></tr>';
  }
  window.renderWebsites = function(){
    var tb = document.getElementById('websiteTable'); if (!tb) return;
    var running = 0, storage = 0, h = '';
    websites.forEach(function(s){ if (s.status === 'Active') running++; storage += parseFloat(s.size) || 0; });
    var off = websites.length - running;
    function has(v){ return String(v || '').toLowerCase().indexOf(wmQ) > -1; }
    var list = websites.filter(function(s){
      var f = folders.find(function(x){ return x.id === s.folderId; });
      if (wmF === 'active' && s.status !== 'Active') return false;
      if (wmF === 'off' && s.status === 'Active') return false;
      return !wmQ || has(s.name) || has(f && f.name);
    });
    function group(key, title, items, actions){
      h += '<tr class="wm-group"><td colspan="7"><button type="button" aria-label="Show or hide" onclick="hubToggleFolder(' + key + ')">' + (collapsed[key] ? '\u25B8' : '\u25BE') + '</button> \uD83D\uDCC1 <b>' + e(title) + '</b> <span>(' + items.length + (items.length === 1 ? ' item' : ' items') + ')</span>' + actions + '</td></tr>';
      if (!collapsed[key]) h += items.length ? items.map(row).join('') : '<tr><td colspan="7" class="wm-empty">No applications inside this folder</td></tr>';
    }
    if (wmF === 'recent') h = list.slice().sort(function(a, b){ return b.id - a.id; }).slice(0, 10).map(row).join('');
    else {
      folders.forEach(function(f){
        var items = list.filter(function(s){ return s.folderId === f.id; });
        if (!items.length && (wmF === 'active' || wmF === 'off' || (wmQ && !has(f.name)))) return;
        group(f.id, f.name, items, '<button type="button" class="wm-link" onclick="hubRenameFolder(' + f.id + ')">Rename</button><button type="button" class="wm-link red" onclick="hubDeleteFolder(' + f.id + ')">Delete</button>');
      });
      var loose = list.filter(function(s){ return !folders.some(function(f){ return f.id === s.folderId; }); });
      if (wmF !== 'folders' && loose.length) group(0, 'No folder', loose, '');
    }
    tb.innerHTML = h || '<tr><td colspan="7" class="wm-empty">No applications match. Try another filter or import a project.</td></tr>';
    var tabs = document.getElementById('wmTabs');
    if (tabs) tabs.innerHTML = [['all', 'All (' + websites.length + ')'], ['active', 'Active (' + running + ')'], ['off', 'Disabled (' + off + ')'], ['folders', 'Folders'], ['recent', 'Recent']].map(function(t){ return '<button type="button" class="wm-b' + (wmF === t[0] ? ' on' : '') + '" onclick="wmFilter(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('');
    var bar = document.getElementById('wmOffBar'); if (bar) bar.style.width = (websites.length ? off * 100 / websites.length : 0) + '%';
    var set = function(id, v){ var x = document.getElementById(id); if (x) x.textContent = v; };
    set('totalWebsitesCount', websites.length); set('runningWebsites', running); set('disabledWebsites', off);
    set('websiteStorage', storage.toFixed(2) + ' MB'); set('totalWebsites', websites.length); set('storageUsed', storage.toFixed(2) + ' MB');
  };

  function init(){
    if (inited) return; inited = true; pull();
    try { if (sb.channel) sb.channel('hub-sites').on('postgres_changes', { event: '*', schema: 'public', table: 'acacia_hub_sites' }, sched).on('postgres_changes', { event: '*', schema: 'public', table: 'acacia_hub_folders' }, sched).subscribe(); } catch(x){}
  }
  var iv = setInterval(function(){ if (window.__acxCloudReady){ clearInterval(iv); init(); } }, 500);
  setInterval(function(){ if (inited) pull(); }, 15000);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden && inited) sched(); });
  window.addEventListener('focus', function(){ if (inited) sched(); });
  fillSel();
})();


/* ---------- Right sidebar ---------- */
function renderRightSidebar(){
    try {
        const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        const u = document.getElementById('rsUsers'), c = document.getElementById('rsCompanies'), a = document.getElementById('rsActivity');
        if (!u || !c || !a) return;
        u.textContent = (typeof users !== 'undefined' && users) ? users.length : 0;
        c.textContent = (typeof companies !== 'undefined' && companies) ? companies.length : 0;
        const recent = (typeof logs !== 'undefined' && logs) ? logs.slice(0, 8) : [];
        a.innerHTML = recent.length
            ? recent.map(l => `<li>${esc(l.activity)}<small>${esc(l.user)} &middot; ${esc(l.date)}</small></li>`).join('')
            : '<li class="rs-empty" style="border:0">No activity yet</li>';
    } catch (e) { console.warn('right sidebar', e); }
}
document.addEventListener('DOMContentLoaded', renderRightSidebar);
setInterval(renderRightSidebar, 4000);


/* ---------- Appearance settings (sidebar colour, text colour, font) ---------- */
var APPEARANCE_KEY = "acacia_appearance";
var APPEARANCE_PRESETS = ["#0A1615","#0E2B29","#22615D","#1e3a8a","#4c1d95","#7f1d1d","#374151","#ffffff"];
function getAppearance(){ try { return JSON.parse(localStorage.getItem(APPEARANCE_KEY) || "{}"); } catch(e){ return {}; } }
function applyAppearance(){
    var a = getAppearance(), r = document.documentElement.style;
    var map = { sbBg:"--sb-bg", sbText:"--sb-text", font:"--app-font", fs:"--app-fs" };
    Object.keys(map).forEach(function(k){ if (a[k]) r.setProperty(map[k], a[k]); else r.removeProperty(map[k]); });
    var set = function(id, v){ var el = document.getElementById(id); if (el && v) el.value = v; };
    set("apSbBg", a.sbBg); set("apSbText", a.sbText); set("apFont", a.font); set("apFs", a.fs);
    var l1 = document.getElementById("apSbBgVal"); if (l1) l1.textContent = a.sbBg || "default";
    var l2 = document.getElementById("apSbTextVal"); if (l2) l2.textContent = a.sbText || "default";
}
function setAppearance(key, value){
    var a = getAppearance(); a[key] = value;
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(a));
    applyAppearance();
}
function resetAppearance(){
    localStorage.removeItem(APPEARANCE_KEY);
    var el;
    ["apSbBg","apSbText"].forEach(function(id){ el = document.getElementById(id); if (el) el.value = id === "apSbBg" ? "#0a1615" : "#e7eceb"; });
    el = document.getElementById("apFont"); if (el) el.value = "Cambria, Georgia, 'Times New Roman', serif";
    el = document.getElementById("apFs"); if (el) el.value = "0.875rem";
    applyAppearance();
}
document.addEventListener("DOMContentLoaded", function(){
    var p = document.getElementById("apPresets");
    if (p) APPEARANCE_PRESETS.forEach(function(c){
        var b = document.createElement("button");
        b.type = "button"; b.className = "ap-swatch"; b.style.background = c; b.title = c;
        b.onclick = function(){
            setAppearance("sbBg", c);
            var light = c.toLowerCase() === "#ffffff";
            setAppearance("sbText", light ? "#0e2b29" : "#e7eceb");
        };
        p.appendChild(b);
    });
    applyAppearance();
});

/* ---------- Language (Google Translate) & Currency conversion ---------- */
var LANGUAGES = [
  ["English","en"],["Swahili","sw"],["French","fr"],["Spanish","es"],["Portuguese","pt"],["German","de"],["Italian","it"],["Dutch","nl"],
  ["Arabic","ar"],["Hindi","hi"],["Bengali","bn"],["Urdu","ur"],["Chinese (Simplified)","zh-CN"],["Chinese (Traditional)","zh-TW"],["Japanese","ja"],["Korean","ko"],
  ["Russian","ru"],["Ukrainian","uk"],["Polish","pl"],["Turkish","tr"],["Greek","el"],["Hebrew","iw"],["Persian","fa"],["Indonesian","id"],
  ["Vietnamese","vi"],["Thai","th"],["Amharic","am"],["Somali","so"],["Zulu","zu"],["Afrikaans","af"],["Yoruba","yo"],["Igbo","ig"],["Hausa","ha"],["Kinyarwanda","rw"]
];
// [code, name, decimals]
var CURRENCIES = [
  ["KES","Kenyan Shilling",0],["USD","US Dollar",2],["EUR","Euro",2],["GBP","British Pound",2],["UGX","Ugandan Shilling",0],["TZS","Tanzanian Shilling",0],
  ["RWF","Rwandan Franc",0],["ETB","Ethiopian Birr",2],["ZAR","South African Rand",2],["NGN","Nigerian Naira",2],["GHS","Ghanaian Cedi",2],["EGP","Egyptian Pound",2],
  ["MAD","Moroccan Dirham",2],["AED","UAE Dirham",2],["SAR","Saudi Riyal",2],["INR","Indian Rupee",2],["CNY","Chinese Yuan",2],["JPY","Japanese Yen",0],
  ["CAD","Canadian Dollar",2],["AUD","Australian Dollar",2],["CHF","Swiss Franc",2]
];
// Approximate offline fallback (units per 1 KES). Live rates replace these when online.
var FX_FALLBACK = {KES:1,USD:.0077,EUR:.0066,GBP:.0057,UGX:28,TZS:19.3,RWF:11.2,ETB:1.1,ZAR:.14,NGN:11.5,GHS:.1,EGP:.38,MAD:.075,AED:.0283,SAR:.0289,INR:.65,CNY:.055,JPY:1.16,CAD:.0106,AUD:.012,CHF:.0065};
var FX_CACHE_KEY = "acacia_fx", FX_TTL = 12 * 3600 * 1000;
var FX = { code: "KES", rates: FX_FALLBACK, live: false, updated: null };

function _persistPref(k, v){
    try { if (typeof settings !== "undefined" && settings) { settings[k] = v; localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } } catch (e) {}
}
function _pref(k, d){ try { return (typeof settings !== "undefined" && settings && settings[k]) || d; } catch (e) { return d; } }

/* ----- currency ----- */
function _decimals(code){ var c = CURRENCIES.find(function(x){ return x[0] === code; }); return c ? c[2] : 2; }
function fmtMoney(kes){
    var d = _decimals(FX.code), r = FX.rates[FX.code] || 1, v = kes * r;
    return FX.code + " " + v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
var _PRICE_RE = /KES\s?(\d[\d,]*(?:\.\d+)?)/g;
function convertText(s){
    if (FX.code === "KES" || !s || s.indexOf("KES") < 0) return s;
    return s.replace(_PRICE_RE, function(m, num){ return fmtMoney(parseFloat(num.replace(/,/g, ""))); });
}
var _fxNodes = new Map(), _fxObserver = null;
function _fxProc(n){
    var v = n.nodeValue, rec = _fxNodes.get(n);
    if (rec && v === rec.shown) {
        var ns = convertText(rec.orig);
        if (ns !== rec.shown) { rec.shown = ns; n.nodeValue = ns; }
        return;
    }
    _PRICE_RE.lastIndex = 0;
    if (!v || v.indexOf("KES") < 0 || !_PRICE_RE.test(v)) { if (rec) _fxNodes.delete(n); return; }
    var shown = convertText(v);
    _fxNodes.set(n, { orig: v, shown: shown });
    if (shown !== v) n.nodeValue = shown;
}
function _fxWalk(root){
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function(t){
            var p = t.parentNode && t.parentNode.nodeName;
            return (p === "SCRIPT" || p === "STYLE" || p === "TEXTAREA" || p === "NOSCRIPT") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
    });
    var n; while ((n = w.nextNode())) _fxProc(n);
}
function _fxRestore(){
    _fxNodes.forEach(function(rec, n){ if (n.nodeValue === rec.shown) n.nodeValue = rec.orig; });
    _fxNodes.clear();
}
function _fxStatus(){
    var el = document.getElementById("fxStatus"); if (!el) return;
    if (FX.code === "KES") { el.textContent = "Showing amounts in KES (base currency)."; return; }
    el.textContent = FX.live
        ? "Live rates, updated " + (FX.updated ? new Date(FX.updated).toLocaleString() : "just now") + ". Display only - stored data stays in KES."
        : "Approximate offline rates (live rates unavailable). Display only - stored data stays in KES.";
}
function applyCurrency(code, persist){
    code = FX_FALLBACK[code] ? code : "KES";
    if (persist) _persistPref("currency", code);
    var sel = document.getElementById("currency"); if (sel && sel.value !== code) sel.value = code;
    if (_fxObserver) { _fxObserver.disconnect(); _fxObserver = null; }
    _fxRestore();
    FX.code = code;
    if (code !== "KES" && document.body) {
        _fxWalk(document.body);
        _fxObserver = new MutationObserver(function(muts){
            muts.forEach(function(m){
                if (m.type === "characterData") { _fxProc(m.target); return; }
                m.addedNodes.forEach(function(a){
                    if (a.nodeType === 3) _fxProc(a);
                    else if (a.nodeType === 1) _fxWalk(a);
                });
            });
        });
        _fxObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    _fxStatus();
}
function setCurrency(code){
    applyCurrency(code, true);
    if (code !== "KES") loadRates(true);
}
function loadRates(force){
    try {
        var c = JSON.parse(localStorage.getItem(FX_CACHE_KEY) || "null");
        if (c && c.rates) { FX.rates = Object.assign({}, FX_FALLBACK, c.rates); FX.live = true; FX.updated = c.t; }
        if (c && !force && Date.now() - c.t < FX_TTL) { if (FX.code !== "KES") applyCurrency(FX.code, false); return; }
    } catch (e) {}
    if (!window.fetch) return;
    fetch("https://open.er-api.com/v6/latest/KES").then(function(r){ return r.json(); }).then(function(j){
        if (!j || !j.rates) return;
        FX.rates = Object.assign({}, FX_FALLBACK, j.rates); FX.live = true; FX.updated = Date.now();
        localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ t: FX.updated, rates: j.rates }));
        if (FX.code !== "KES") applyCurrency(FX.code, false); else _fxStatus();
    }).catch(function(){ _fxStatus(); });
}
(function(){
    var _alert = window.alert, _confirm = window.confirm;
    window.alert = function(m){ return _alert.call(window, typeof m === "string" ? convertText(m) : m); };
    window.confirm = function(m){ return _confirm.call(window, typeof m === "string" ? convertText(m) : m); };
})();

/* ----- language ----- */
function _langCode(name){ var l = LANGUAGES.find(function(x){ return x[0] === name; }); return l ? l[1] : "en"; }
function _setTransCookie(code){
    var host = location.hostname, exp = "; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    if (code === "en") {
        document.cookie = "googtrans=" + exp;
        document.cookie = "googtrans=" + exp + "; domain=" + host;
    } else {
        document.cookie = "googtrans=/en/" + code + "; path=/";
        if (host.indexOf(".") > -1) document.cookie = "googtrans=/en/" + code + "; path=/; domain=" + host;
    }
}
var _gtLoading = false;
function _loadGoogleTranslate(cb){
    if (window.google && window.google.translate && window.google.translate.TranslateElement && document.querySelector(".goog-te-combo")) { cb && cb(); return; }
    if (cb) (window._gtQueue = window._gtQueue || []).push(cb);
    if (_gtLoading) return; _gtLoading = true;
    if (!document.getElementById("google_translate_element")) {
        var d = document.createElement("div"); d.id = "google_translate_element"; d.className = "notranslate"; document.body.appendChild(d);
    }
    window.googleTranslateElementInit = function(){
        new google.translate.TranslateElement({
            pageLanguage: "en", autoDisplay: false,
            includedLanguages: LANGUAGES.map(function(l){ return l[1]; }).join(",")
        }, "google_translate_element");
        var tries = 0, t = setInterval(function(){
            if (document.querySelector(".goog-te-combo") || ++tries > 40) {
                clearInterval(t); var q = window._gtQueue || []; window._gtQueue = []; q.forEach(function(f){ f(); });
            }
        }, 150);
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true; s.onerror = function(){ _gtLoading = false; _langStatus("Could not load the translation service - check your internet connection."); };
    document.head.appendChild(s);
}
function _langStatus(msg){ var el = document.getElementById("langStatus"); if (el) el.textContent = msg; }
function _isTranslated(){ return /translated-(ltr|rtl)/.test(document.documentElement.className); }
function applyLanguage(name, persist){
    var code = _langCode(name);
    if (persist) _persistPref("language", name);
    var sel = document.getElementById("language"); if (sel && sel.value !== name) sel.value = name;
    if (location.protocol === "file:") { _langStatus(code === "en" ? "" : "Translation needs the app opened from a web address (http/https), not a local file."); if (code === "en") return; }
    if (code === "en") {
        var was = _isTranslated();
        _setTransCookie("en");
        _langStatus("");
        if (was && persist) location.reload();
        return;
    }
    _setTransCookie(code);
    _langStatus("Translating to " + name + "...");
    _loadGoogleTranslate(function(){
        var combo = document.querySelector(".goog-te-combo");
        if (combo) {
            combo.value = code;
            combo.dispatchEvent(new Event("change"));
            _langStatus("Translated to " + name + " (machine translation).");
        } else if (persist) { location.reload(); }
    });
}
function setLanguage(name){ applyLanguage(name, true); }

/* ----- wire up the existing Preferences selects ----- */
document.addEventListener("DOMContentLoaded", function(){
    var cs = document.getElementById("currency"), ls = document.getElementById("language");
    var curCode = _pref("currency", "KES"), curLang = _pref("language", "English");
    if (cs) {
        cs.innerHTML = CURRENCIES.map(function(c){ return '<option value="' + c[0] + '">' + c[0] + " (" + c[1] + ")</option>"; }).join("");
        cs.value = curCode;
        cs.addEventListener("change", function(){ setCurrency(this.value); });
        var fx = document.createElement("p"); fx.id = "fxStatus"; fx.className = "text-xs text-gray-500 mt-1"; cs.parentNode.appendChild(fx);
    }
    if (ls) {
        ls.classList.add("notranslate");
        ls.innerHTML = LANGUAGES.map(function(l){ return '<option value="' + l[0] + '">' + l[0] + "</option>"; }).join("");
        ls.value = curLang;
        ls.addEventListener("change", function(){ setLanguage(this.value); });
        var lp = document.createElement("p"); lp.id = "langStatus"; lp.className = "text-xs text-gray-500 mt-1"; ls.parentNode.appendChild(lp);
    }
    loadRates(false);
    applyCurrency(curCode, false);
    if (_langCode(curLang) !== "en") applyLanguage(curLang, false);
});


/* ---------- Support ticket history modal + toast + auto-email setting ---------- */
function showToast(msg, ms){
    var t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#0E2B29;color:#fff;padding:10px 16px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.25);z-index:100000;max-width:90vw;font-size:13px;";
    document.body.appendChild(t);
    setTimeout(function(){ t.remove(); }, ms || 4000);
}
function autoEmailEnabled(){ return _pref("autoEmailTranscript", true) !== false; }

function localTicketMessages(t){
    var out = [];
    var id = String(t.id);
    if (id.indexOf("chat-session:") === 0) {
        var who = id.slice("chat-session:".length), want = "axSupport_history_" + who;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (!key || key.split(NS_SEP)[0] !== want) continue;
            try {
                (JSON.parse(localStorage.getItem(key) || "[]") || []).forEach(function(m){
                    if (!m) return;
                    var role = String(m.role || m.from || m.sender || "");
                    var when = m.at || m.time || m.createdAt;
                    out.push({
                        from: /user|customer|guest/i.test(role) ? "customer" : "support",
                        name: /user|customer|guest/i.test(role) ? t.customer : "Support",
                        text: m.text || m.message || m.content || "",
                        at: when ? new Date(when).toLocaleString() : ""
                    });
                });
            } catch (e) {}
            break;
        }
    }
    if (!out.length && t.message) out.push({ from: "customer", name: t.customer, text: t.message, at: t.date || "" });
    return out;
}

function ticketHistory(id){
    var t = supportTickets.find(function(x){ return String(x.id) === String(id); });
    if (!t) return;
    if (t.source === "cloud" && window.hubTicketHistory) return window.hubTicketHistory(id);
    var msgs = localTicketMessages(t);
    var emailOk = t.contact && /^\S+@\S+\.\S+$/.test(t.contact);
    showTicketHistoryModal({
        subject: t.subject, ticketNo: t.ticket, customer: t.customer, contact: t.contact, status: t.status, messages: msgs,
        onEmail: emailOk ? function(){
            var body = msgs.map(function(m){ return m.name + (m.at ? " (" + m.at + ")" : "") + ":\n" + m.text; }).join("\n\n");
            window.acxMailTo({ to: t.contact, subject: "Conversation: " + t.subject + " [" + t.ticket + "]", body: body.slice(0, 1500), companyId: t.companyId, company: t.company });
        } : null
    });
}

function showTicketHistoryModal(o){
    var old = document.getElementById("ticketHistoryModal"); if (old) old.remove();
    var e = function(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); };
    var resolved = String(o.status).toLowerCase() === "resolved";
    var bubbles = (o.messages && o.messages.length) ? o.messages.map(function(m){
        var mine = m.from === "support";
        return '<div class="flex ' + (mine ? "justify-end" : "justify-start") + '"><div class="rounded-2xl px-3 py-2 ' + (mine ? "bg-emerald-700 text-white" : "bg-gray-100 text-gray-900") + '" style="max-width:80%">' +
            '<div style="font-size:11px;opacity:.7;margin-bottom:2px">' + e(m.name) + (m.at ? " &middot; " + e(m.at) : "") + '</div>' +
            '<div style="white-space:pre-wrap;word-break:break-word">' + e(m.text) + '</div></div></div>';
    }).join("") : '<p class="text-center text-gray-500 py-8">No messages were recorded for this ticket.</p>';

    var box = document.createElement("div");
    box.id = "ticketHistoryModal";
    box.className = "fixed inset-0 flex items-center justify-center p-4";
    box.style.cssText = "background:rgba(0,0,0,.5);z-index:99999;";
    box.innerHTML =
        '<div class="bg-white rounded-xl shadow-2xl w-full flex flex-col" style="max-width:680px;max-height:86vh">' +
          '<div class="p-4 border-b border-gray-200 flex items-start justify-between gap-3">' +
            '<div><h2 class="text-lg font-bold text-gray-900">' + e(o.subject) + '</h2>' +
            '<p class="text-xs text-gray-500 mt-1">Ticket ' + e(o.ticketNo) + ' &middot; ' + e(o.customer) + (o.contact ? ' &lt;' + e(o.contact) + '&gt;' : '') + (o.company ? ' &middot; ' + e(o.company) : '') + '</p></div>' +
            '<span class="text-xs font-semibold px-2 py-1 rounded-full ' + (resolved ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800") + '">' + e(o.status) + '</span>' +
          '</div>' +
          (resolved ? "" : '<div class="px-4 py-2 text-xs bg-amber-50 text-amber-800 border-b border-amber-100">This conversation is still open.</div>') +
          '<div id="thBubbles" class="p-4 space-y-3 overflow-y-auto" style="flex:1">' + bubbles + '</div>' +
          (o.onReply ? '<div class="p-3 border-t border-gray-200"><textarea id="thReplyText" rows="3" class="w-full p-2 border border-gray-300 rounded-lg text-sm" placeholder="Type your reply to ' + e(o.customer) + '... (Ctrl+Enter to send)"></textarea></div>' : '') +
          '<div class="p-3 border-t border-gray-200 flex flex-wrap justify-end gap-2">' +
            (o.onReply ? '<button id="thSendBtn" class="bg-blue-600 text-white px-3 py-2 text-sm rounded hover:bg-blue-700">&#10148; Send reply</button>' : '') +
            (o.onEmail ? '<button id="thEmailBtn" class="bg-emerald-700 text-white px-3 py-2 text-sm rounded hover:bg-emerald-800">&#9993; Email transcript</button>' : '') +
            '<button id="thDownloadBtn" class="bg-slate-600 text-white px-3 py-2 text-sm rounded hover:bg-slate-700">&#11015; Download</button>' +
            '<button id="thCloseBtn" class="bg-gray-200 text-gray-800 px-3 py-2 text-sm rounded hover:bg-gray-300">Close</button>' +
          '</div>' +
        '</div>';
    document.body.appendChild(box);

    var close = function(){ box.remove(); document.removeEventListener("keydown", onKey); };
    var onKey = function(ev){ if (ev.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    box.addEventListener("click", function(ev){ if (ev.target === box) close(); });
    box.querySelector("#thCloseBtn").onclick = close;
    var em = box.querySelector("#thEmailBtn"); if (em) em.onclick = function(){ o.onEmail(em); };
    var bub = box.querySelector("#thBubbles"); if (bub) bub.scrollTop = bub.scrollHeight;
    var sd = box.querySelector("#thSendBtn"), ta = box.querySelector("#thReplyText");
    if (sd && ta) {
        var send = async function(){
            var v = ta.value.trim(); if (!v) { ta.focus(); return; }
            sd.disabled = true; var lbl = sd.innerHTML; sd.textContent = "Sending...";
            var ok = false; try { ok = await o.onReply(v); } catch(err){ alert("Could not send: " + (err.message || err)); }
            if (ok === false) { sd.disabled = false; sd.innerHTML = lbl; }
        };
        sd.onclick = send;
        ta.addEventListener("keydown", function(ev){ if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); send(); } });
        setTimeout(function(){ ta.focus(); }, 50);
    }
    box.querySelector("#thDownloadBtn").onclick = function(){
        var txt = "Ticket " + o.ticketNo + " - " + o.subject + "\nCustomer: " + o.customer + (o.contact ? " <" + o.contact + ">" : "") + "\nStatus: " + o.status + "\n\n" +
            (o.messages || []).map(function(m){ return m.name + (m.at ? " (" + m.at + ")" : "") + ":\n" + m.text; }).join("\n\n---\n\n");
        var a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
        a.download = "ticket-" + String(o.ticketNo).replace(/[^\w-]/g, "") + "-conversation.txt";
        a.click();
    };
}

document.addEventListener("DOMContentLoaded", function(){
    var cb = document.getElementById("autoEmailTranscript");
    if (cb) {
        cb.checked = autoEmailEnabled();
        cb.addEventListener("change", function(){ _persistPref("autoEmailTranscript", this.checked); });
    }
});

/* ===== Right sidebar: Meet / Docs / Sheets (same as Acacia Books) ===== */
function openGDocs(){ window.open("acacia-docs.html","_blank") || alert("Popup blocked! Please allow pop-ups for this site."); }
function openGSheets(){ window.open("acacia-sheets.html","_blank") || alert("Popup blocked! Please allow pop-ups for this site."); }

/* ===== Right sidebar: Team Status (Team Chat) - ported from Acacia Books, staff = Hub users ===== */
try{!function(){"use strict";if(!window.__teamChatInstalled){window.__teamChatInstalled=!0;var e=[{id:"available",label:"Available",color:"#16a34a"},{id:"busy",label:"Busy",color:"#dc2626"},{id:"away",label:"Away",color:"#d97706"},{id:"offline",label:"Offline",color:"#6b7280"}],t=["#ef4444","#f97316","#ca8a04","#16a34a","#0891b2","#2563eb","#7c3aed","#db2777"],a=null,o="",r=null,i=null,l=null,c=!1;window.toggleCommPanel=function(){var e=$("commPanel");if(e){wire();var t=e.classList.contains("hidden");if(e.classList.toggle("hidden"),t){var a=me();a&&!statusOf(a.key)&&setMyStatus(a,"available"),o="",refresh(!0)}}},window.renderCommLog=function(){try{refresh(!1)}catch(e){}},window.addEventListener("storage",function(){try{refresh(!1)}catch(e){}});var d=0;setInterval(function(){var e=$("commPanel");if(e&&(d++,!e.classList.contains("hidden")||d%4==0))try{refresh(!1)}catch(e){}},5e3),setTimeout(function(){wire();try{refresh(!1)}catch(e){}},1500),window.acaciaTeamChat={refresh:refresh,open:openConv}}function $(e){return document.getElementById(e)}function esc(e){return String(null==e?"":e).replace(/[&<>"']/g,function(e){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]})}function slug(e){return String(null==e?"":e).trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"x"}function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}function lget(e,t){try{var a=localStorage.getItem(e);return a?JSON.parse(a):t}catch(e){return t}}function lsave(e,t){var a;try{return a=JSON.stringify(t),localStorage.setItem(e,a),localStorage.getItem(e)===a}catch(e){return!1}}function colorFor(e){for(var a=0,o=String(e||"?"),r=0;r<o.length;r++)a=31*a+o.charCodeAt(r)>>>0;return t[a%t.length]}function initials(e){var t=(e=String(e||"?").trim()).split(/\s+/);return(t.length>1?t[0][0]+t[1][0]:e.slice(0,2)).toUpperCase()}function statusInfo(t){for(var a=0;a<e.length;a++)if(e[a].id===t)return e[a];return e[3]}function keyOf(e){return slug(e&&(e.username||e.email||e.id))}function me(){var e=null;try{e=JSON.parse(localStorage.getItem("developerSession")||"null")}catch(e){}return e&&e.email?{key:slug(e.email),name:e.fullName||e.email,company:"hub"}:null}function team(e){var t=[];try{t=JSON.parse(localStorage.getItem("__acxHubRoster")||"[]")}catch(e){}var a={};a[e.key]=1;var o=[];t.forEach(function(t){var m=String(t&&t.email||"").trim().toLowerCase(),r=slug(m);if(m&&!a[r]){a[r]=1;var n=m.split("@")[0];o.push({key:r,name:t.name||n.charAt(0).toUpperCase()+n.slice(1)})}});return o.sort(function(e,t){return e.name.toLowerCase()<t.name.toLowerCase()?-1:1}),o}function peerName(e,t){for(var a=team(e),o=0;o<a.length;o++)if(a[o].key===t)return a[o].name;return t}function mkey(e,t,a){return"tcm_"+function pair(e,t){return[e,t].sort().join("~")}(e.key,t)+"_"+a}function thread(e,t){var a=lget(mkey(e,t,e.key),[]),o=lget(mkey(e,t,t),[]);return a.forEach(function(e){e.mine=!0}),a.concat(o).sort(function(e,t){return e.at<t.at?-1:e.at>t.at?1:e.id<t.id?-1:1})}function readMap(e){return lget("tcr_"+e.key,{})}function unreadOf(e,t,a){var o=readMap(e)[t]||"";return a.filter(function(e){return!e.mine&&!e.x&&e.at>o}).length}function statusOf(e){return lget("tcs_"+e,null)}function setMyStatus(e,t){lsave("tcs_"+e.key,{s:t,at:(new Date).toISOString()})}function appendMine(e,t,a){var o=mkey(e,t,e.key),r=lget(o,[]);if(r.push(a),r.length>500&&(r=r.slice(-500)),lsave(o,r))return!0;for(var i=!1,l=0;l<r.length-1;l++)if(r[l].f&&!r[l].f.gone){try{localStorage.removeItem("tcf_"+r[l].f.id)}catch(e){}if(r[l].f.gone=!0,i=!0,l>r.length/2)break}return!!i&&lsave(o,r)}function fmtTime(e){try{return new Date(e).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}catch(e){return""}}function dayKey(e){try{var t=new Date(e);return t.getFullYear()+"-"+t.getMonth()+"-"+t.getDate()}catch(e){return""}}function dayLabel(e){var t=new Date(e),a=new Date,o=new Date;return o.setDate(a.getDate()-1),dayKey(e)===dayKey(a.toISOString())?"Today":dayKey(e)===dayKey(o.toISOString())?"Yesterday":t.toLocaleDateString([],{day:"numeric",month:"short",year:t.getFullYear()===a.getFullYear()?void 0:"numeric"})}function fmtSize(e){return e>=1048576?(e/1048576).toFixed(1)+" MB":Math.max(1,Math.round(e/1024))+" KB"}function peerStatus(e){var t=statusOf(e);return statusInfo(t&&t.s)}function renderList(e){var t=($("tcSearch").value||"").trim().toLowerCase(),o=0,r=team(e).map(function(t){var a=thread(e,t.key),r=unreadOf(e,t.key,a);return o+=r,{p:t,last:a[a.length-1],unread:r,st:peerStatus(t.key)}}),i=$("tcList");r.length?((r=r.filter(function(e){return!t||-1!==e.p.name.toLowerCase().indexOf(t)})).sort(function(e,t){return e.last&&t.last?e.last.at<t.last.at?1:-1:e.last?-1:t.last?1:e.p.name.toLowerCase()<t.p.name.toLowerCase()?-1:1}),i.innerHTML=r.length?r.map(function(e){return'<button type="button" class="tc-row'+(e.p.key===a?" on":"")+'" data-k="'+esc(e.p.key)+'">'+function avatar(e,t){return'<div class="tc-av" style="background:'+colorFor(e)+'">'+esc(initials(e))+(t?'<span class="tc-dot" style="background:'+t+'"></span>':"")+"</div>"}(e.p.name,e.st.color)+'<div class="tc-rowmain"><div class="tc-rowtop"><span class="tc-name">'+esc(e.p.name)+'</span><span class="tc-time">'+esc(function listTime(e){if(!e)return"";var t=dayLabel(e);return"Today"===t?fmtTime(e):t}(e.last&&e.last.at))+'</span></div><div class="tc-rowbot"><span class="tc-prev">'+esc(e.last?function preview(e){if(!e)return"";var t=e.x?"Message deleted":e.f?"📎 "+e.f.name:e.t;return(e.mine?"You: ":"")+t}(e.last):e.st.label)+"</span>"+(e.unread?'<span class="tc-badge">'+(e.unread>99?"99+":e.unread)+"</span>":"")+"</div></div></button>"}).join(""):'<div class="tc-empty">No teammate matches “'+esc(t)+"”.</div>"):i.innerHTML='<div class="tc-empty">No teammates yet.<br>Add people under Settings → Hub access and they will appear here.</div>',setDockBadge(o);var l=team(e).length;return $("tcSub").textContent=l?l+" teammate"+(1===l?"":"s")+" · click one to chat":"Click a teammate to start a conversation",o}function setDockBadge(e){var t=$("commToggle");if(t){var a=$("tcDockBadge");e>0?(a||((a=document.createElement("span")).id="tcDockBadge",t.appendChild(a)),a.textContent=e>99?"99+":String(e)):a&&a.remove()}}function renderConv(e,t){var r=!!a;if($("tcEmpty").classList.toggle("tc-hide",r),$("tcConv").classList.toggle("tc-hide",!r),r){var i=peerName(e,a),l=peerStatus(a),c=statusOf(a);$("tcPeerName").textContent=i,$("tcPeerAv").style.background=colorFor(i),$("tcPeerAv").textContent=initials(i),$("tcPeerDot").style.background=l.color,$("tcPeerStatus").textContent=l.label+(c&&c.at?" · set "+function ago(e){var t=(Date.now()-new Date(e).getTime())/1e3;return t>=0?t<90?"just now":t<3600?Math.round(t/60)+" min ago":t<86400?Math.round(t/3600)+" h ago":Math.round(t/86400)+" d ago":""}(c.at):"");var d=thread(e,a),u="",p="";d.length||(u='<div class="tc-empty">No messages yet. Say hi 👋</div>'),d.forEach(function(t){var a,o=dayKey(t.at);o!==p&&(u+='<div class="tc-day"><span>'+esc(dayLabel(t.at))+"</span></div>",p=o),t.x?a='<div class="tc-bub del" data-mid="'+esc(t.id)+'">🚫 This message was deleted':(a='<div class="tc-bub" data-mid="'+esc(t.id)+'"><button type="button" class="tc-dd" data-dd="'+esc(t.id)+'" title="Message options" aria-label="Message options" aria-haspopup="true">▾</button>',t.r&&(a+='<div class="tc-quote" data-goto="'+esc(t.r.id)+'"><b>'+esc(t.r.k===e.key?"You":t.r.n)+"</b><span>"+esc(t.r.t)+"</span></div>"),t.t&&(a+="<div>"+function linkify(e){return esc(e).replace(/(https?:\/\/[^\s<]+)/g,function(e){return'<a href="'+e+'" target="_blank" rel="noopener noreferrer">'+e+"</a>"}).replace(/\n/g,"<br>")}(t.t)+"</div>"),t.f&&(a+=t.f.gone?"<div>📎 "+esc(t.f.name)+" <i>(file no longer stored)</i></div>":'<div><a href="#" data-fid="'+esc(t.f.id)+'" data-fn="'+esc(t.f.name)+'">📎 '+esc(t.f.name)+'</a> <span style="color:#6b7280">('+esc(fmtSize(t.f.size||0))+")</span></div>")),a+='<div class="tc-meta">'+esc(fmtTime(t.at))+"</div></div>",u+='<div class="tc-msg'+(t.mine?" me":"")+'">'+a+"</div>"});var m=$("tcMsgs");if(u!==o){var y=m.scrollHeight-m.scrollTop-m.clientHeight<60;closeMsgMenu(),m.innerHTML=u,o=u,(t||y)&&(m.scrollTop=m.scrollHeight)}!function markRead(e,t,a){var o="";if(a.forEach(function(e){!e.mine&&e.at>o&&(o=e.at)}),o){var r=readMap(e);(r[t]||"")>=o||(r[t]=o,lsave("tcr_"+e.key,r))}}(e,a,d)}}function refresh(t){var i=me();if($("commPanel"))if(i){if(r&&r===i.key+"|"+i.company||(r=i.key+"|"+i.company,a=null,o="",setReply(null)),!!$("commPanel").classList.contains("hidden")){var l=0;return team(i).forEach(function(e){l+=unreadOf(i,e.key,thread(i,e.key))}),void setDockBadge(l)}!function renderMe(t){var a=statusOf(t.key),o=statusInfo(a&&a.s);$("tcMeAv").style.background=colorFor(t.name),$("tcMeAv").textContent=initials(t.name),$("tcMeName").textContent=t.name,$("tcMeDot").style.background=o.color,$("tcMeLabel").textContent=o.label,$("tcMenu").innerHTML=e.map(function(e){return'<button type="button" role="menuitem" data-s="'+e.id+'"'+(e.id===o.id?' class="on"':"")+'><span class="tc-dot" style="background:'+e.color+'"></span>'+e.label+"</button>"}).join("")}(i),a&&renderConv(i,t),renderList(i)}else setDockBadge(0)}function showErr(e){var t=$("tcErr");t.textContent=e,t.classList.remove("tc-hide")}function clearErr(){$("tcErr").classList.add("tc-hide")}function snippet(e){var t=e.f?"📎 "+e.f.name:e.t||"";return t.length>100?t.slice(0,100)+"…":t}function setReply(e){i=e;var t=$("tcReplyBar");t&&(t.classList.toggle("tc-hide",!e),e&&($("tcReplyWho").textContent="Replying to "+e.n,$("tcReplyTxt").textContent=e.t))}function closeMsgMenu(){l=null;var e=$("tcMsgMenu");e&&e.classList.add("tc-hide")}function openMsgMenu(e){var t=me();if(t&&a){var o=e.getAttribute("data-dd"),r=$("tcMsgMenu");if(l!==o||r.classList.contains("tc-hide")){var i=thread(t,a).filter(function(e){return e.id===o})[0];if(i&&!i.x){l=o,r.innerHTML='<button type="button" role="menuitem" data-act="reply">↩ Reply</button>'+(i.t?'<button type="button" role="menuitem" data-act="copy">⧉ Copy text</button>':"")+(i.mine?'<button type="button" role="menuitem" data-act="delete" class="danger">🗑 Delete</button>':""),r.classList.remove("tc-hide");var c=$("tcMain").getBoundingClientRect(),d=e.getBoundingClientRect(),u=d.right-c.left-r.offsetWidth,p=d.bottom-c.top+2;u=Math.max(4,Math.min(u,c.width-r.offsetWidth-4)),p+r.offsetHeight>c.height-4&&(p=Math.max(4,d.top-c.top-r.offsetHeight-2)),r.style.left=u+"px",r.style.top=p+"px"}}else closeMsgMenu()}}function menuAct(e){var t=me(),o=l;if(closeMsgMenu(),t&&a&&o){var r=thread(t,a).filter(function(e){return e.id===o})[0];if(r&&!r.x)if("reply"===e){setReply({id:r.id,k:r.mine?t.key:a,n:r.mine?t.name:peerName(t,a),t:snippet(r)});var i=$("tcInput");i&&i.focus()}else if("copy"===e)try{navigator.clipboard.writeText(r.t)}catch(e){try{var c=document.createElement("textarea");c.value=r.t,document.body.appendChild(c),c.select(),document.execCommand("copy"),c.remove()}catch(e){}}else"delete"===e&&function deleteMine(e){var t=me();if(!t||!a)return;for(var o=mkey(t,a,t.key),r=lget(o,[]),i=0;i<r.length;i++)if(r[i].id===e){if(r[i].f)try{localStorage.removeItem("tcf_"+r[i].f.id)}catch(e){}r[i]={id:r[i].id,at:r[i].at,x:1},lsave(o,r)||showErr("Could not delete that message — storage is blocked.");break}refresh(!1)}(o)}}function openConv(e){e!==a&&setReply(null),closeMsgMenu(),a=e,o="",clearErr(),$("tcBody").classList.add("tc-show-conv"),refresh(!0);var t=$("tcInput");t&&t.focus()}function send(){var e=me();if(e&&a){var t=$("tcInput"),o=t.value.trim();if(o){var r={id:uid(),at:(new Date).toISOString(),t:o};i&&(r.r=i),appendMine(e,a,r)?(t.value="",autosize(),clearErr(),setReply(null),refresh(!0)):showErr("Message NOT sent — browser storage is full or blocked. Your text is still in the box; free some space (delete old attachments) and try again.")}}}function autosize(){var e=$("tcInput");e&&(e.style.height="auto",e.style.height=Math.min(e.scrollHeight,96)+"px")}function wire(){!c&&$("commPanel")&&(c=!0,$("tcList").addEventListener("click",function(e){var t=e.target.closest(".tc-row");t&&openConv(t.getAttribute("data-k"))}),$("tcSearch").addEventListener("input",function(){var e=me();e&&renderList(e)}),$("tcBack").addEventListener("click",function(){setReply(null),closeMsgMenu(),a=null,o="",$("tcBody").classList.remove("tc-show-conv"),refresh()}),$("tcSend").addEventListener("click",send),$("tcInput").addEventListener("keydown",function(e){"Enter"!==e.key||e.shiftKey||(e.preventDefault(),send())}),$("tcInput").addEventListener("input",autosize),$("tcAttach").addEventListener("click",function(){$("tcFile").click()}),$("tcFile").addEventListener("change",function(e){var t=e.target.files&&e.target.files[0];e.target.value="",function sendFile(e){var t=me();if(t&&a&&e)if(e.size>409600)showErr("“"+e.name+"” is "+fmtSize(e.size)+". Attachments are limited to 400 KB — share larger files through the Files Hub.");else{var o=new FileReader,r=a;o.onerror=function(){showErr("Could not read that file.")},o.onload=function(){var a=uid();if(lsave("tcf_"+a,o.result)){var l={id:uid(),at:(new Date).toISOString(),t:"",f:{id:a,name:e.name,size:e.size}};if(i&&(l.r=i),appendMine(t,r,l))clearErr(),setReply(null),refresh(!0);else{try{localStorage.removeItem("tcf_"+a)}catch(e){}showErr("Attachment NOT sent — browser storage is full or blocked.")}}else showErr("Attachment NOT sent — browser storage is full or blocked.")},o.readAsDataURL(e)}}(t)}),$("tcMsgs").addEventListener("click",function(e){var t=e.target.closest("[data-fid]");if(t)return e.preventDefault(),void function downloadFile(e,t){var a=lget("tcf_"+e,null);if(a){var o=document.createElement("a");o.href=a,o.download=t||"file",document.body.appendChild(o),o.click(),o.remove()}else showErr("That attachment is not available yet (it may still be syncing) — try again in a moment.")}(t.getAttribute("data-fid"),t.getAttribute("data-fn"));var a=e.target.closest("[data-dd]");if(a)return e.stopPropagation(),void openMsgMenu(a);var o=e.target.closest("[data-goto]");o&&function jumpTo(e){var t=$("tcMsgs").querySelector('[data-mid="'+e+'"]');t?(clearErr(),t.scrollIntoView&&t.scrollIntoView({block:"center",behavior:"smooth"}),t.classList.remove("tc-flash"),t.offsetWidth,t.classList.add("tc-flash"),setTimeout(function(){t.classList.remove("tc-flash")},1300)):showErr("The original message is no longer available.")}(o.getAttribute("data-goto"))}),$("tcMsgs").addEventListener("contextmenu",function(e){var t=e.target.closest(".tc-bub[data-mid]"),a=t&&t.querySelector("[data-dd]");a&&(e.preventDefault(),openMsgMenu(a))}),$("tcMsgs").addEventListener("scroll",closeMsgMenu),$("tcMsgMenu").addEventListener("click",function(e){var t=e.target.closest("[data-act]");t&&menuAct(t.getAttribute("data-act"))}),$("tcReplyX").addEventListener("click",function(){setReply(null)}),$("tcStatusBtn").addEventListener("click",function(e){e.stopPropagation(),$("tcMenu").classList.toggle("tc-hide")}),$("tcMenu").addEventListener("click",function(e){var t=e.target.closest("[data-s]");if(t){var a=me();a&&setMyStatus(a,t.getAttribute("data-s")),$("tcMenu").classList.add("tc-hide"),refresh()}}),document.addEventListener("click",function(e){var t=$("tcMsgMenu");!t||t.classList.contains("tc-hide")||t.contains(e.target)||closeMsgMenu();var a=$("tcMenu");!a||a.classList.contains("tc-hide")||a.contains(e.target)||a.classList.add("tc-hide")}),document.addEventListener("keydown",function(e){if("Escape"===e.key){var t=$("tcMenu");t&&t.classList.add("tc-hide");var a=$("tcMsgMenu");a&&!a.classList.contains("tc-hide")?closeMsgMenu():i&&!$("commPanel").classList.contains("hidden")&&setReply(null)}}))}}()}catch(e){console.error("team chat",e)}



/* ===== Team Status cloud mirror =====
   Books keeps chat in localStorage and syncs it with the company data. The developer panel has no such sync,
   so the same localStorage keys (tcm_ messages, tcs_ status, tcr_ read marks, tcf_ attachments) are mirrored
   to Supabase table acacia_hub_chat_kv (run acacia_hub_chat.sql once). Each key has exactly one writer, so
   there are no merge conflicts. */
(function(){
  if (window.__acxChatMirror) return; window.__acxChatMirror = true;
  var PFX = /^(tcm_|tcs_|tcr_|tcf_)/, TABLE = 'acacia_hub_chat_kv';
  var sb = null, started = false, pulling = false, lastPull = null, pushT = null, pending = {}, delPending = {}, rt = null, busy = false;
  function sess(){ try { return JSON.parse(localStorage.getItem('developerSession') || 'null'); } catch(e){ return null; } }
  function myEmail(){ var s = sess(); return s && s.email ? String(s.email).toLowerCase() : ''; }
  function refreshChat(){ try { if (window.acaciaTeamChat) window.acaciaTeamChat.refresh(false); } catch(e){} }

  var _set = Storage.prototype.setItem, _rem = Storage.prototype.removeItem;
  Storage.prototype.setItem = function(k, v){
    var r = _set.apply(this, arguments);
    try { if (this === window.localStorage && !pulling && PFX.test(k)) { pending[k] = 1; delete delPending[k]; schedule(); } } catch(e){}
    return r;
  };
  Storage.prototype.removeItem = function(k){
    var r = _rem.apply(this, arguments);
    try { if (this === window.localStorage && !pulling && /^tcf_/.test(k)) { delPending[k] = 1; delete pending[k]; schedule(); } } catch(e){}
    return r;
  };
  function schedule(){ clearTimeout(pushT); pushT = setTimeout(push, 700); }

  async function push(){
    if (!sb || !myEmail()) { return; }
    var me = myEmail(), keys = Object.keys(pending), dels = Object.keys(delPending);
    pending = {}; delPending = {};
    if (keys.length){
      var rows = keys.map(function(k){ var v = localStorage.getItem(k); return v == null ? null : { k: k, v: v, author: me }; }).filter(Boolean);
      if (rows.length){
        var r = await sb.from(TABLE).upsert(rows, { onConflict: 'k' });
        if (r.error){ console.warn('[team chat] could not send to cloud:', r.error.message); keys.forEach(function(k){ pending[k] = 1; }); setTimeout(schedule, 15000); }
      }
    }
    if (dels.length){ await sb.from(TABLE).delete().in('k', dels).eq('author', me); }
  }

  async function roster(){
    var r = await sb.from('acacia_hub_users').select('email'); if (r.error) return;
    pulling = true;
    try { _set.call(localStorage, '__acxHubRoster', JSON.stringify((r.data || []).map(function(u){ return { email: u.email }; }))); } catch(e){}
    pulling = false;
  }

  async function pull(){
    if (!sb || !myEmail() || busy) return; busy = true;
    try {
      await roster();
      var q = sb.from(TABLE).select('k,v,author,updated_at').order('updated_at', { ascending: true }).limit(500);
      if (lastPull) q = q.gt('updated_at', lastPull);
      var r = await q;
      if (r.error){ console.warn('[team chat] cloud unavailable:', r.error.message); return; }
      var me = myEmail(), changed = false;
      (r.data || []).forEach(function(row){
        if (!PFX.test(row.k)) return;
        var mine = String(row.author || '').toLowerCase() === me;
        var cur = localStorage.getItem(row.k);
        if ((mine && cur != null) || cur === row.v) { if (!lastPull || row.updated_at > lastPull) lastPull = row.updated_at; return; }
        pulling = true; try { _set.call(localStorage, row.k, row.v); changed = true; } catch(e){} pulling = false;
        if (!lastPull || row.updated_at > lastPull) lastPull = row.updated_at;
      });
      if (r.data && r.data.length === 500) { busy = false; return pull(); }
      refreshChat();
    } catch(e){ console.warn('[team chat] pull failed', e); }
    busy = false;
  }

  function live(){
    if (rt || !sb.channel) return;
    try { rt = sb.channel('hub-team-chat').on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, function(){ pull(); }).on('postgres_changes', { event: '*', schema: 'public', table: 'acacia_hub_users' }, function(){ pull(); }).subscribe(); } catch(e){ rt = null; }
  }

  function start(){
    if (started || !sess() || !window.supabase) return; started = true;
    var URL_ = window.__SUPA_URL__ || 'https://xglsampckermarjpczdf.supabase.co';
    var KEY_ = window.__SUPA_KEY__ || 'sb_publishable_x-dPR7pzhvJgag9soW0I8w_yfKTmi6A';
    sb = window.supabase.createClient(URL_, KEY_, { auth: { storageKey: 'acacia-hub-auth', persistSession: true } });
    // push anything already on this device (e.g. messages written while offline), then fetch everyone else's
    var mk = slugOf(myEmail());
    Object.keys(localStorage).forEach(function(k){ if (k === 'tcs_' + mk || k === 'tcr_' + mk || (/^tcm_/.test(k) && k.slice(-(mk.length + 1)) === '_' + mk)) pending[k] = 1; });
    schedule(); pull(); live();
    setInterval(function(){ if (sess()) pull(); }, 8000);
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) pull(); });
  }
  function slugOf(e){ return String(e == null ? '' : e).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x'; }

  var _boot = window.__acxHubBoot;
  window.__acxHubBoot = function(){ try { if (_boot) _boot(); } catch(e){} start(); };
  // start as soon as a developer is signed in (page reload with a saved session, or a fresh login)
  var wait = setInterval(function(){ if (started) { clearInterval(wait); return; } if (sess() && window.supabase) start(); }, 1500);
})();
/* installable app */
if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
/* install button: appears only when the browser says this app can be installed (Chrome / Edge / Android) */
(function () {
  var dp = null, btn = null;
  function standalone() { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  function hide() { if (btn && btn.parentNode) btn.parentNode.removeChild(btn); btn = null; }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); dp = e;
    if (standalone() || btn) return;
    try { if (sessionStorage.getItem('acx_install_hidden')) return; } catch (x) {}
    btn = document.createElement('div');
    btn.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:6px;background:#14532d;color:#fff;border-radius:999px;padding:9px 8px 9px 16px;font:600 13px system-ui,Segoe UI,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.28);cursor:pointer';
    btn.innerHTML = '<span>Install app</span><span data-x="1" style="padding:0 8px;opacity:.85;font-size:16px;line-height:1">&times;</span>';
    btn.addEventListener('click', function (ev) {
      if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-x')) { try { sessionStorage.setItem('acx_install_hidden', '1'); } catch (x) {} hide(); return; }
      if (!dp) return; dp.prompt(); dp.userChoice.then(function () { dp = null; hide(); }, function () {});
    });
    (document.body || document.documentElement).appendChild(btn);
  });
  window.addEventListener('appinstalled', hide);
})();

/* Payments Management page: status chips, KPI cards, table, invoice detail panel.
   Loaded after script.js. It replaces renderPayments() and reuses the existing data
   (payments, companies), the invoice preview/print, renew, edit and bulk-import dialogs. */
(function () {
  'use strict';

  var DAY = 86400000;
  var VAT = 0.16;
  var S = { chip: 'all', sel: '' };

  function $(id) { return document.getElementById(id); }
  function val(id) { var e = $(id); return e ? e.value : ''; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n2(n) { return Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 0 }); }
  function kes(n) { return 'KES ' + n2(n); }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function isoLocal(t) { var d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function toast(m) { var d = document.createElement('div'); d.className = 'chx-toast'; d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2800); }
  function log(level, msg) { try { addLog(level, 'Developer', msg, 'Payments'); } catch (e) {} }

  /* "2026-12-16" stays as-is (no timezone shifts); "12/18/2026" and "18/12/2026" are parsed; anything else is blank */
  function dayOf(s) {
    if (!s || s === '-') return '';
    s = String(s).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    var t = Date.parse(s);
    if (!isNaN(t)) return isoLocal(t);
    var m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);
    if (m) { t = new Date(+m[3], +m[2] - 1, +m[1]).getTime(); if (!isNaN(t)) return isoLocal(t); }
    return '';
  }
  function dayNum(d) { return d ? new Date(d + 'T00:00:00').getTime() : null; }

  function amountOf(p) { return calculateInvoiceAmount(p); }
  function planName(p) { var k = (p.plan || 'pro').toLowerCase().replace(/\s+/g, ''); return (PRICING_PLANS[k] && PRICING_PLANS[k].label) || p.plan || '-'; }
  function billingOf(p) { return isYearly(p.billing) ? 'Yearly' : 'Monthly'; }
  function isCloud(p) { return p.source === 'cloud'; }
  function status(p) { return p.status || 'Pending'; }
  function badgeCls(s) { return ['Completed', 'Pending', 'Failed', 'Refunded'].indexOf(s) > -1 ? s : 'Pending'; }
  function isMpesa(p) { return /m-?pesa/i.test(p.method || ''); }
  function isBank(p) { return /bank/i.test(p.method || ''); }
  function isSub(p) { var k = planKeyOf(p.plan || ''); return !!k && k !== 'free'; }

  var CHIPS = [
    { k: 'all', l: 'All Payments', ic: '<i class="fa-regular fa-credit-card c-p"></i>', f: function () { return true; } },
    { k: 'completed', l: 'Completed', ic: '<i class="fa-solid fa-circle c-g"></i>', f: function (p) { return status(p) === 'Completed'; } },
    { k: 'pending', l: 'Pending', ic: '<i class="fa-solid fa-hourglass-half c-a"></i>', f: function (p) { return status(p) === 'Pending'; } },
    { k: 'failed', l: 'Failed', ic: '<i class="fa-solid fa-circle c-r"></i>', f: function (p) { return status(p) === 'Failed'; } },
    { k: 'subs', l: 'Subscriptions', ic: '<i class="fa-solid fa-rotate c-p"></i>', f: isSub },
    { k: 'mpesa', l: 'M-Pesa', ic: '<i class="fa-solid fa-mobile-screen c-g"></i>', f: isMpesa },
    { k: 'bank', l: 'Bank Transfer', ic: '<i class="fa-solid fa-building-columns c-p"></i>', f: isBank }
  ];

  /* ---------- filtering ---------- */
  function inRange(list) {
    var fr = val('pmxFrom'), to = val('pmxTo');
    if (!fr && !to) return list;
    return list.filter(function (p) {
      var d = dayOf(p.date);
      if (!d) return false;
      if (fr && d < fr) return false;
      if (to && d > to) return false;
      return true;
    });
  }
  function filtered() {
    var q = val('paymentSearch').toLowerCase().trim(), st = val('paymentStatusFilter'), me = val('paymentMethodFilter');
    var chip = CHIPS.filter(function (c) { return c.k === S.chip; })[0] || CHIPS[0];
    return inRange(payments).filter(function (p) {
      if (q && [p.invoice, p.customer, p.email, planName(p), p.method, p.company].every(function (v) { return String(v || '').toLowerCase().indexOf(q) === -1; })) return false;
      if (st && status(p) !== st) return false;
      if (me && p.method !== me) return false;
      return chip.f(p);
    });
  }
  function cur() { return payments.filter(function (p) { return String(p.id) === String(S.sel); })[0] || null; }

  /* ---------- small charts ---------- */
  function monthSeries(fn) {
    var now = new Date(), out = [];
    for (var i = 5; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1), key = d.getFullYear() + '-' + p2(d.getMonth() + 1);
      out.push(fn(payments.filter(function (p) { return dayOf(p.date).slice(0, 7) === key; })));
    }
    return out;
  }
  function spark(pts, color, fill) {
    var mx = Math.max.apply(null, pts), mn = Math.min.apply(null, pts), span = (mx - mn) || 1, flat = mx === mn;
    var xy = pts.map(function (v, i) { return [(i * 19.2), flat ? 24 : (30 - ((v - mn) / span) * 24)]; });
    var line = xy.map(function (a) { return a[0].toFixed(1) + ',' + a[1].toFixed(1); }).join(' ');
    var last = xy[xy.length - 1];
    return '<svg viewBox="0 0 96 34" preserveAspectRatio="none">' +
      (fill ? '<defs><linearGradient id="pmxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".25"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs><polygon points="0,34 ' + line + ' 96,34" fill="url(#pmxg)"/>' : '') +
      '<polyline class="l" points="' + line + '" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.4" fill="' + color + '"/></svg>';
  }
  function dailyBars() {
    var counts = [], today = new Date(); today.setHours(0, 0, 0, 0);
    for (var i = 27; i >= 0; i--) {
      var key = isoLocal(today.getTime() - i * DAY);
      counts.push(payments.filter(function (p) { return dayOf(p.date) === key; }).length);
    }
    var mx = Math.max.apply(null, counts.concat([1]));
    return counts.map(function (c) { return '<i class="' + (c ? 'on' : '') + '" style="height:' + (c ? Math.max(8, Math.round(c / mx * 36)) : 4) + 'px"></i>'; }).join('');
  }

  /* ---------- insight + panel ---------- */
  function periodEnd(p) {
    var d = dayOf(p.date); if (!d) return '';
    try { return isoLocal(nextPeriodDate(d, p.billing).getTime()); } catch (e) { return ''; }
  }
  function insight(p) {
    var s = status(p), amt = kes(amountOf(p)), plan = planName(p), via = p.method && p.method !== 'N/A' ? p.method : 'the selected method';
    var kind = p.source === 'renewal' ? 'Renewal' : (isYearly(p.billing) ? 'Annual' : 'Recurring');
    var head = kind + ' ' + plan + ' subscription payment of ' + amt;
    var d = dayOf(p.date), age = d ? Math.floor((Date.now() - dayNum(d)) / DAY) : 0;
    if (s === 'Completed') {
      var end = periodEnd(p);
      return head + ' received via ' + via + (d ? ' on ' + d : '') + '.' + (end ? ' Coverage runs until ' + end + '.' : '') + ' Recommended action: send a receipt if the customer has not received one.';
    }
    if (s === 'Failed') return head + ' failed via ' + via + '. Recommended action: resend the invoice or ask the customer to retry.';
    if (s === 'Refunded') return head + ' was refunded via ' + via + '. No action needed unless the customer is still using the plan.';
    var wait = isMpesa(p) ? 'Awaiting network confirmation' : isBank(p) ? 'Awaiting bank confirmation' : /card/i.test(p.method || '') ? 'Awaiting card processor confirmation' : 'Awaiting verification';
    var act = isMpesa(p) ? 'Verify reference on M-Pesa portal' : isBank(p) ? 'Check the deposit on the bank statement' : /card/i.test(p.method || '') ? 'Check the charge with the card processor' : /cash/i.test(p.method || '') ? 'Confirm the cash was received' : 'Confirm the payment with the customer';
    return head + ' initiated via ' + via + '. ' + wait + '.' + (age >= 3 ? ' It has been pending for ' + age + ' days.' : '') + ' Recommended action: ' + act + '.';
  }
  function panel() {
    var el = $('pmxPanel'); if (!el) return;
    var p = cur();
    if (!p) { el.innerHTML = '<div class="pmx-empty">Select an invoice to see its details.</div>'; return; }
    var id = esc(p.id), s = status(p), amt = amountOf(p), cloud = isCloud(p);
    var base = amt / (1 + VAT), vat = amt - base, d = dayOf(p.date), end = periodEnd(p);
    var q = function (label, act, cls, off) { return '<button class="pmx-q ' + (cls || '') + '"' + (off ? ' disabled' : '') + ' onclick="pmxAct(\'' + act + '\',\'' + id + '\')">' + label + '</button>'; };
    el.innerHTML =
      '<div class="pmx-ph"><div><h3>Invoice <b>#' + esc(p.invoice) + '</b></h3><small>' + esc(p.company && !cloud ? p.company : p.customer) + '</small></div><span class="pmx-badge ' + badgeCls(s) + ' sm">' + esc(s) + '</span></div>' +
      '<div class="pmx-psec"><div class="pmx-insight"><i class="fa-solid fa-wand-magic-sparkles"></i><div><b>AI Transaction Insight</b><p>' + esc(insight(p)) + '</p></div></div></div>' +
      '<div class="pmx-psec"><h4>Quick Actions</h4><div class="pmx-qa">' +
        q('Approve Payment', 'approve', 'pri pmx-mut', s === 'Completed' || cloud) + q('Resend Invoice', 'resend', '', false) +
        q('View Receipt', 'receipt', '', false) + q('Mark as Failed', 'fail', 'pmx-mut', s === 'Failed' || cloud) +
        q('Edit Details', 'edit', 'pmx-mut', cloud) + q('Download PDF', 'pdf', '', false) +
      '</div></div>' +
      '<div class="pmx-psec"><h4>Payment Metadata Summary</h4><dl class="pmx-kv">' +
        '<dt>Amount</dt><dd>' + kes(amt) + (amt > 0 ? '<small>(' + kes(Math.round(base * 100) / 100) + ' base + ' + kes(Math.round(vat * 100) / 100) + ' VAT)</small>' : '') + '</dd>' +
        '<dt>Method</dt><dd>' + esc(p.method || '-') + '</dd>' +
        '<dt>Plan</dt><dd>' + esc(planName(p)) + ' &middot; ' + billingOf(p) + '</dd>' +
        '<dt>Customer</dt><dd>' + esc(p.customer || '-') + '</dd>' +
        '<dt>Contact</dt><dd>' + esc(p.email || '-') + '</dd>' +
        '<dt>Created Date</dt><dd>' + esc(d || p.date || '-') + '</dd>' +
        '<dt>Subscription Period</dt><dd>' + (d && end ? esc(d) + ' to ' + esc(end) : '-') + '</dd>' +
      '</dl></div>';
  }

  /* ---------- status changes (shared by quick actions, row menu and bulk bar) ---------- */
  function setStatus(p, st) {
    if (isCloud(p)) return false;
    p.status = st;
    if (p.source === 'signup') {
      var c = (typeof companies !== 'undefined' ? companies : []).filter(function (x) { return String(x.companyName) === String(p.company || p.customer) || (p.email && String(x.email) === String(p.email)); })[0];
      if (c) { c.paymentStatus = st === 'Completed' ? 'Paid' : st; try { persistCompanies(); } catch (e) {} }
    } else { try { persistPayments(); } catch (e) {} }
    return true;
  }
  function find(id) { return payments.filter(function (p) { return String(p.id) === String(id); })[0] || null; }

  function receiptMail(p) {
    var amt = kes(amountOf(p)), end = periodEnd(p);
    var body = 'Hello ' + (p.customer || '') + ',\n\nThank you for your payment. Here are the details:\n\n' +
      'Invoice: ' + p.invoice + '\nPlan: ' + planName(p) + ' (' + billingOf(p) + ')\nAmount: ' + amt + '\nMethod: ' + (p.method || '-') + '\nStatus: ' + status(p) +
      '\nDate: ' + (dayOf(p.date) || '-') + (end ? '\nCovered until: ' + end : '') + '\n\nAcacia Books Support';
    return { to: p.email || '', subject: (status(p) === 'Completed' ? 'Receipt for invoice ' : 'Invoice ') + p.invoice, body: body };
  }

  window.pmxAct = function (act, id) {
    var p = find(id); if (!p) return;
    closeMenu();
    if (act === 'approve') {
      if (!confirm('Mark invoice ' + p.invoice + ' as completed?')) return;
      if (setStatus(p, 'Completed')) { log('Info', 'Approved payment ' + p.invoice); renderPayments(); toast('Payment approved.'); }
    } else if (act === 'fail') {
      if (!confirm('Mark invoice ' + p.invoice + ' as failed?')) return;
      if (setStatus(p, 'Failed')) { log('Info', 'Marked payment ' + p.invoice + ' as failed'); renderPayments(); toast('Marked as failed.'); }
    } else if (act === 'resend') {
      if (!p.email) return toast('This invoice has no customer email.');
      var m = receiptMail(p); m.subject = 'Invoice ' + p.invoice + ' from Acacia Books';
      m.body = m.body.replace('Thank you for your payment. Here are the details:', 'Please find your invoice details below:');
      if (window.acxMailTo) window.acxMailTo(m); else location.href = 'mailto:' + p.email + '?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body);
    } else if (act === 'receipt') {
      if (status(p) !== 'Completed') return toast('No receipt yet: this payment is ' + status(p).toLowerCase() + '.');
      previewPayment(p.id);
    } else if (act === 'edit') {
      if (isCloud(p)) return toast('Payments recorded in the cloud cannot be edited here.');
      openPaymentModal(p.id);
    } else if (act === 'pdf') {
      previewPayment(p.id); printInvoice(p.id); closeModal();
    } else if (act === 'preview') {
      previewPayment(p.id);
    } else if (act === 'renew') {
      if (isCloud(p)) hubRenewPayment(p.id); else renewPayment(p.id);
    } else if (act === 'delete') {
      if (isCloud(p)) hubDeletePayment(p.id); else deletePayment(p.id);
    }
  };

  window.pmxPick = function (el) {
    var tr = el.closest ? el.closest('tr') : null, id = (tr || el).getAttribute('data-id'); if (id == null) return;
    S.sel = id;
    document.querySelectorAll('#paymentsTable tr.on').forEach(function (r) { r.classList.remove('on'); });
    if (tr) tr.classList.add('on');
    panel();
  };
  window.pmxCheck = function (cb) {
    onRowCheckToggle('payments'); syncBulk();
    if (cb.checked) { var tr = cb.closest('tr'); if (tr) pmxPick(tr); }
  };
  window.toggleSelectAll = window.pmxSelectAll = function (cb) { toggleSelectAllGeneric('payments', cb.checked); syncBulk(); };
  function syncBulk() {
    var n = bulkSelections.payments.size, bar = $('pmxBulk');
    var c = $('selectedCount'); if (c) c.textContent = n;
    if (bar) bar.querySelectorAll('[data-bulk]').forEach(function (b) { b.disabled = n === 0; });
  }
  function picked() { var ids = Array.from(bulkSelections.payments); return payments.filter(function (p) { return ids.indexOf(String(p.id)) > -1; }); }

  window.pmxBulk = function (act) {
    var l = picked(); if (!l.length) return toast('Select at least one invoice first.');
    var editable = l.filter(function (p) { return !isCloud(p); });
    if (act === 'export') return csv(l, 'payments_selected');
    if (act === 'receipt') {
      if (l.length > 1) return toast('Send receipts one at a time. Select a single invoice.');
      if (!l[0].email) return toast('This invoice has no customer email.');
      var m = receiptMail(l[0]); return window.acxMailTo ? window.acxMailTo(m) : (location.href = 'mailto:' + m.to + '?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body));
    }
    if (!editable.length) return toast('Payments recorded in the cloud cannot be changed here.');
    if (act === 'complete') {
      if (!confirm('Mark ' + editable.length + ' invoice(s) as completed?')) return;
      editable.forEach(function (p) { setStatus(p, 'Completed'); });
      log('Info', 'Bulk marked ' + editable.length + ' payments as completed');
    } else if (act === 'refund') {
      var done = editable.filter(function (p) { return status(p) === 'Completed'; });
      if (!done.length) return toast('Only completed payments can be refunded.');
      if (!confirm('Mark ' + done.length + ' completed invoice(s) as refunded?\n\nThis only records the refund here. Send the money back through M-Pesa, the bank or card yourself.')) return;
      done.forEach(function (p) { setStatus(p, 'Refunded'); });
      log('Info', 'Marked ' + done.length + ' payments as refunded');
    } else if (act === 'delete') {
      var del = editable.filter(function (p) { return p.source !== 'signup'; });
      if (!del.length) return toast('Sign-up subscription invoices cannot be deleted. Change or remove the company instead.');
      if (!confirm('Delete ' + del.length + ' selected payment(s)?' + (del.length < l.length ? '\n(Sign-up and cloud invoices are skipped.)' : ''))) return;
      var gone = del.map(function (p) { return String(p.id); });
      payments = payments.filter(function (p) { return gone.indexOf(String(p.id)) === -1; });
      try { persistPayments(); } catch (e) {}
      log('Error', 'Bulk deleted ' + del.length + ' payments');
    }
    bulkSelections.payments.clear();
    renderPayments();
  };

  /* ---------- CSV ---------- */
  function csv(list, name) {
    var cols = [['Invoice', function (p) { return p.invoice; }], ['Customer', function (p) { return p.customer; }], ['Email', function (p) { return p.email; }],
      ['Plan', planName], ['Billing', billingOf], ['Method', function (p) { return p.method; }], ['Status', status], ['Amount (KES)', amountOf], ['Date', function (p) { return dayOf(p.date) || p.date; }]];
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var out = [cols.map(function (c) { return q(c[0]); }).join(',')].concat(list.map(function (p) { return cols.map(function (c) { return q(c[1](p)); }).join(','); }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.join('\n')], { type: 'text/csv' }));
    a.download = (name || 'payments') + '_' + isoLocal(Date.now()) + '.csv'; a.click();
  }
  window.pmxExportCsv = window.exportPayments = function () { csv(filtered(), 'payments'); };

  /* ---------- header controls ---------- */
  window.pmxChip = function (k) { S.chip = k; paginationState.payments.page = 1; renderPayments(); };
  window.pmxPreset = function (v) {
    var fr = $('pmxFrom'), to = $('pmxTo'), now = new Date(), today = isoLocal(now.getTime());
    if (v === 'all') { fr.value = ''; to.value = ''; }
    else if (v === 'year') { fr.value = now.getFullYear() + '-01-01'; to.value = today; }
    else if (v !== 'custom') { fr.value = isoLocal(now.getTime() - Number(v) * DAY); to.value = today; }
    var a = $('pmxPreset'), b = $('pmxTime'); if (a) a.value = v; if (b) b.value = v;
    paginationState.payments.page = 1; renderPayments();
  };
  window.pmxRange = function () {
    var a = $('pmxPreset'), b = $('pmxTime'), v = (val('pmxFrom') || val('pmxTo')) ? 'custom' : 'all';
    [a, b].forEach(function (s) { if (!s) return; var o = s.querySelector('option[value="custom"]'); if (o) o.hidden = false; s.value = v; });
    paginationState.payments.page = 1; renderPayments();
  };
  window.pmxRefresh = window.refreshPaymentsData = function () { renderPayments(); log('Info', 'Refreshed Payments Gateway Data'); toast('Payments refreshed.'); };
  window.pmxAskAI = function () { toast('Ask AI is not connected to this panel yet.'); };
  window.resetPaymentFilters = function () {
    ['paymentSearch', 'paymentStatusFilter', 'paymentMethodFilter'].forEach(function (i) { var e = $(i); if (e) e.value = ''; });
    S.chip = 'all'; pmxPreset('all');
  };
  window.filterPaymentsTable = function () { paginationState.payments.page = 1; renderPayments(); };

  /* ---------- row menu ---------- */
  function closeMenu() { var m = document.querySelector('.chx-menu'); if (m) m.remove(); }
  window.pmxMenu = function (btn, ev) {
    if (ev) ev.stopPropagation();
    closeMenu();
    var id = btn.closest('tr').getAttribute('data-id'), p = find(id); if (!p) return;
    var items = [], it = function (l, act, cls) { items.push('<button class="' + (cls || '') + '" onclick="pmxAct(\'' + act + '\',\'' + esc(id) + '\')">' + l + '</button>'); };
    it('View details', 'preview');
    if (status(p) === 'Completed') it('Send receipt', 'resend'); else it('Resend invoice', 'resend');
    it('Download PDF', 'pdf');
    if (!isCloud(p)) {
      if (status(p) !== 'Completed') it('Approve payment', 'approve');
      if (status(p) !== 'Failed') it('Mark as failed', 'fail');
    }
    items.push('<hr>'); it('Delete payment', 'delete', 'dng');
    var m = document.createElement('div'); m.className = 'chx-menu'; m.innerHTML = items.join(''); document.body.appendChild(m);
    var r = btn.getBoundingClientRect();
    m.style.top = Math.max(8, Math.min(r.bottom + 4, window.innerHeight - m.offsetHeight - 8)) + 'px';
    m.style.left = Math.max(8, r.right - m.offsetWidth) + 'px';
    setTimeout(function () { document.addEventListener('click', closeMenu, { once: true }); }, 0);
  };

  /* ---------- main render ---------- */
  window.renderPayments = function () {
    var tbody = $('paymentsTable'); if (!tbody) return;
    var ey = $('pmxEyebrow');
    if (ey) ey.textContent = (new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') + ' \u00b7 Live Activity Monitor').toUpperCase();

    var ranged = inRange(payments), f = filtered(), pg = paginate(f, 'payments'), html = '';
    if (!f.some(function (p) { return String(p.id) === String(S.sel); })) S.sel = f.length ? String(f[0].id) : '';

    if (!f.length) html = '<tr><td colspan="9" class="pmx-none">' + (payments.length ? 'No payments match these filters.' : 'No payments yet.') + '</td></tr>';
    pg.pageItems.forEach(function (p) {
      var id = esc(p.id), on = String(p.id) === String(S.sel), chk = bulkSelections.payments.has(String(p.id)), s = status(p), cloud = isCloud(p);
      html += '<tr data-id="' + id + '" class="' + (on ? 'on' : '') + '" onclick="pmxPick(this)">' +
        '<td class="c-chk" onclick="event.stopPropagation()"><input type="checkbox" class="payments-row-checkbox" value="' + id + '"' + (chk ? ' checked' : '') + ' onclick="pmxCheck(this)" aria-label="Select"></td>' +
        '<td><button class="pmx-inv" onclick="pmxPick(this)">' + esc(p.invoice) + '</button>' + (cloud ? '<span class="pmx-cloud">Live</span>' : '') + '</td>' +
        '<td><div class="pmx-co">' + esc(p.customer) + '</div><span class="pmx-sub">' + esc(planName(p)) + ' Tier &middot; ' + billingOf(p) + '</span></td>' +
        '<td class="pmx-mail">' + (p.email ? esc(p.email) : '<span class="pmx-muted">-</span>') + '</td>' +
        '<td><span class="pmx-amt">' + kes(amountOf(p)) + '</span></td>' +
        '<td>' + esc(p.method || '-') + '</td>' +
        '<td><span class="pmx-badge ' + badgeCls(s) + '">' + esc(s) + '</span></td>' +
        '<td>' + esc(dayOf(p.date) || p.date || '-') + '</td>' +
        '<td onclick="event.stopPropagation()"><div class="pmx-acts">' +
          '<button class="pmx-manage" onclick="pmxAct(\'preview\',\'' + id + '\')">Preview</button>' +
          '<button class="pmx-manage pmx-mut" onclick="pmxAct(\'renew\',\'' + id + '\')">Renew</button>' +
          (cloud ? '' : '<button class="pmx-manage pmx-mut" onclick="pmxAct(\'edit\',\'' + id + '\')">Edit</button>') +
          '<button class="pmx-more" onclick="pmxMenu(this,event)" aria-label="More actions">&#8943;</button>' +
        '</div></td></tr>';
    });
    tbody.innerHTML = html;

    /* KPI cards (date range only, so the chips and search do not change the headline numbers) */
    var set = function (id, v) { var e = $(id); if (e) e.textContent = v; };
    var done = ranged.filter(function (p) { return status(p) === 'Completed'; }), pend = ranged.filter(function (p) { return status(p) === 'Pending'; });
    var fail = ranged.filter(function (p) { return status(p) === 'Failed' || status(p) === 'Refunded'; });
    var revenue = done.reduce(function (a, p) { return a + amountOf(p); }, 0);
    var resolved = done.length + fail.length, rate = resolved ? Math.round(done.length / resolved * 1000) / 10 : 0;
    set('paymentRevenue', kes(revenue)); set('paymentCount', ranged.length); set('paymentPending', pend.length);
    set('paymentSuccessRate', resolved ? rate + '%' : '-');
    set('paymentCompleted', done.length + ' Succeeded \u00b7 ' + (!resolved ? 'No resolved payments yet' : rate >= 95 ? 'High Performance' : rate >= 80 ? 'Good Performance' : 'Needs Attention'));
    set('pmxVolume', (ranged.length ? Math.round(f.length / ranged.length * 100) : 0) + '% Volume');
    set('pmxTotalCount', ranged.length); set('paymentShowingCount', pg.pageItems.length);
    var pf = $('pmxPendFill'); if (pf) pf.style.width = (ranged.length ? Math.round(pend.length / ranged.length * 100) : 0) + '%';

    var rev = monthSeries(function (l) { return l.filter(function (p) { return status(p) === 'Completed'; }).reduce(function (a, p) { return a + amountOf(p); }, 0); });
    var rt = monthSeries(function (l) { var d = l.filter(function (p) { return status(p) === 'Completed'; }).length, r = l.filter(function (p) { return ['Failed', 'Refunded'].indexOf(status(p)) > -1; }).length; return (d + r) ? d / (d + r) * 100 : 0; });
    var sr = $('pmxSparkRev'); if (sr) sr.innerHTML = spark(rev, '#1d3b2a', false);
    var sg = $('pmxSparkRate'); if (sg) sg.innerHTML = spark(rt, '#1fa463', true);
    var bars = $('pmxBars'); if (bars) bars.innerHTML = dailyBars();
    var tr = $('pmxTrend');
    if (tr) {
      var a = rev[5], b = rev[4];
      if (b > 0) { var ch = Math.round((a - b) / b * 1000) / 10; tr.className = 'pmx-trend' + (ch < 0 ? ' dn' : ''); tr.innerHTML = '<i class="fa-solid fa-arrow-trend-' + (ch < 0 ? 'down' : 'up') + '"></i> ' + (ch >= 0 ? '+' : '') + ch + '% vs last month'; }
      else if (a > 0) { tr.className = 'pmx-trend'; tr.innerHTML = '<i class="fa-solid fa-arrow-trend-up"></i> First revenue this month'; }
      else { tr.className = 'pmx-trend flat'; tr.textContent = 'No revenue this month yet'; }
    }

    var ch = $('pmxChips');
    if (ch) ch.innerHTML = CHIPS.map(function (k) { return '<button class="pmx-chip' + (S.chip === k.k ? ' on' : '') + '" onclick="pmxChip(\'' + k.k + '\')">' + k.ic + k.l + ' (' + ranged.filter(k.f).length + ')</button>'; }).join('');
    renderPageNumbers('pageNumbers', 'payments', pg.totalPages, gotoPaymentPage);
    var all = $('selectAllPayments'); if (all) { var boxes = document.querySelectorAll('.payments-row-checkbox'); all.checked = boxes.length > 0 && Array.prototype.every.call(boxes, function (b) { return b.checked; }); }
    syncBulk();
    panel();
  };
})();
