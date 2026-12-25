/* Support page -> Books accounts: find a user, see their activity, delete the account. */
(function(){
  var usage=[], note='';
  var low=function(v){return String(v||'').trim().toLowerCase()};
  var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
  var when=function(d){return d?new Date(d).toLocaleString():'Never seen'};
  function activity(u){
    var ids=[low(u.email),low(u.username)].filter(Boolean), cid=low(u.companyId);
    return usage.filter(function(x){return ids.indexOf(low(x.user_key))>-1&&(!cid||low(x.company_id)===cid)})
      .sort(function(a,b){return new Date(b.last_seen)-new Date(a.last_seen)});
  }
  function draw(){
    var body=document.getElementById('baList');if(!body)return;
    var q=low(document.getElementById('baSearch').value);
    var list=users.filter(function(u){return low([u.email,u.username,u.companyName].join(' ')).indexOf(q)>-1});
    document.getElementById('baNote').textContent=note||(list.length+' account(s)'+(list.length>50?', showing the first 50':''));
    body.innerHTML=list.slice(0,50).map(function(u){
      var a=activity(u);
      return '<tr class="border-t border-gray-100 align-top"><td class="py-2 pr-3">'+esc(u.email||u.username)+'</td>'+
        '<td class="py-2 pr-3">'+esc(u.companyName||u.companyId||'-')+'</td>'+
        '<td class="py-2 pr-3">'+(a.length?'<details><summary class="cursor-pointer">'+esc(when(a[0].last_seen))+'</summary>'+
          a.map(function(x){return '<div class="text-xs text-gray-500">'+esc(x.app)+' ('+esc(x.role||'-')+'): '+esc(when(x.last_seen))+'</div>'}).join('')+'</details>':'Never seen')+'</td>'+
        '<td class="py-2 text-right"><button type="button" data-del="'+esc(u.id)+'" class="text-red-600 font-medium">Delete</button></td></tr>';
    }).join('');
  }
  async function load(){
    var sb=window.__acxSb;note='';
    if(!sb)note='Not connected to Supabase, so activity is unavailable.';
    else{var r=await sb.from('acacia_app_usage').select('company_id,app,user_key,role,last_seen');
      if(r.error)note='Could not load activity: '+r.error.message;else usage=r.data||[];}
    draw();
  }
  function mount(){
    var page=document.getElementById('support');if(!page||document.getElementById('baBox'))return;
    var box=document.createElement('details');box.id='baBox';box.className='bg-white border border-gray-200 rounded-xl p-4 mb-6';
    box.innerHTML='<summary class="cursor-pointer font-bold text-gray-900">Books accounts: track and delete users</summary>'+
      '<input id="baSearch" type="search" placeholder="Search email, username or company" aria-label="Search Books accounts" class="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg text-sm">'+
      '<p id="baNote" class="text-xs text-gray-500 my-2"></p><div class="overflow-x-auto"><table class="w-full text-sm text-left"><thead><tr><th>Account</th><th>Company</th><th>Last seen</th><th></th></tr></thead><tbody id="baList"></tbody></table></div>';
    page.insertBefore(box,page.children[1]||null);
    box.addEventListener('toggle',function(){if(box.open)load()});
    box.querySelector('#baSearch').addEventListener('input',draw);
    box.addEventListener('click',async function(e){
      var b=e.target.closest('[data-del]');if(!b)return;
      var u=users.find(function(x){return String(x.id)===b.dataset.del});if(!u)return;
      await window.deleteUser(u.id); /* existing delete: asks first, removes the login, writes to Logs */
      draw();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
