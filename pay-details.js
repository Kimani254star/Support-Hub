/* Shows the ACACI PAY account-opening details inside a company's details panel. */
(function () {
  let sb;
  const esc = (v) => String(v || '-').replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';');
  async function fill(el) {
    el.dataset.done = '1';
    sb = sb || window.supabase.createClient('https://xglsampckermarjpczdf.supabase.co', 'sb_publishable_x-dPR7pzhvJgag9soW0I8w_yfKTmi6A', { auth: { storageKey: 'acacia-hub-auth' } });
    const r = await sb.from('pay_applications').select('*').eq('company_id', el.dataset.payapp).maybeSingle();
    const d = r.data;
    if (d) el.innerHTML = '<h4>Account Opening Details</h4><dl class="chx-kv">' + [['Phone', d.phone], ['Registration no.', d.reg_no], ['KRA PIN', d.kra_pin], ['Address', d.address]]
      .map((x) => '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>').join('') + '</dl>';
  }
  new MutationObserver(() => document.querySelectorAll('[data-payapp]:not([data-done])').forEach(fill)).observe(document.documentElement, { childList: true, subtree: true });
})();
