/* Developer panel -> Acacia Books look: sidebar icons, top-bar search, Overview/Graphs tabs. */
(function(){
  var ICONS={dashboard:'gauge-high',users:'users',companies:'building',apps:'table-cells-large',payments:'credit-card',
    analytics:'chart-line',reports:'file-lines',notifications:'bell',settings:'gear',logs:'clock-rotate-left',
    websites:'globe',support:'headset',releases:'rocket',webinars:'video'};

  function sidebarIcons(){
    document.querySelectorAll('.sidebar li button').forEach(function(b){
      if(b.querySelector('.bk-ic'))return;
      var m=(b.getAttribute('onclick')||'').match(/openPage\('([^']+)'\)/);
      var ic=m?ICONS[m[1]]:(/logout/.test(b.getAttribute('onclick')||'')?'right-from-bracket':null);
      if(!ic)return;
      var i=document.createElement('i');i.className='bk-ic fa-solid fa-'+ic;b.insertBefore(i,b.firstChild);
    });
    var logo=document.querySelector('.sidebar .logo');
    if(logo&&!logo.dataset.bk){logo.dataset.bk=1;logo.querySelectorAll('img').forEach(function(im){im.classList.remove('w-24','mb-4','mx-auto')});}
  }

  function topbarSearch(){
    var tb=document.querySelector('.topbar');
    if(!tb||tb.querySelector('.bk-search'))return;
    var s=document.createElement('label');s.className='bk-search';
    s.innerHTML='<i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="Search pages (Users, Payments, Logs\u2026)" aria-label="Search pages">';
    var w=tb.querySelector('#role');(w&&w.nextSibling)?tb.insertBefore(s,w.nextSibling):tb.appendChild(s);
    var inp=s.querySelector('input');
    inp.addEventListener('keydown',function(e){
      if(e.key!=='Enter')return;
      var q=inp.value.trim().toLowerCase();if(!q)return;
      var hit=Array.prototype.find.call(document.querySelectorAll('.sidebar li button'),function(b){
        return (b.textContent||'').trim().toLowerCase().indexOf(q)===0||(b.textContent||'').toLowerCase().indexOf(q)>-1;});
      if(hit&&!/logout/.test(hit.getAttribute('onclick')||'')){hit.click();inp.value='';}
    });
  }

  function dashTabs(){
    var d=document.getElementById('dashboard');
    if(!d||d.querySelector('.bk-tabs'))return;
    var head=d.querySelector('.bx-head');if(!head)return;
    var bar=document.createElement('div');bar.className='bk-tabs';bar.setAttribute('role','tablist');
    bar.innerHTML='<button type="button" data-t="overview" role="tab">Overview</button><button type="button" data-t="graphs" role="tab">Graphs</button>';
    head.insertAdjacentElement('afterend',bar);
    function set(t){
      d.setAttribute('data-tab',t);
      bar.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});
      try{sessionStorage.setItem('dev_dash_tab',t)}catch(e){}
      setTimeout(function(){window.dispatchEvent(new Event('resize'))},60); /* let Chart.js re-measure */
    }
    bar.addEventListener('click',function(e){var b=e.target.closest('button');if(b)set(b.dataset.t)});
    var saved='overview';try{saved=sessionStorage.getItem('dev_dash_tab')||'overview'}catch(e){}
    set(saved==='graphs'?'graphs':'overview');
  }

  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.sidebar li button');
    if(!b||/logout/.test(b.getAttribute('onclick')||''))return;
    document.querySelectorAll('.sidebar li button').forEach(function(x){x.classList.remove('sb-active')});
    b.classList.add('sb-active');
  });
  function init(){var f=document.querySelector('.sidebar li button');if(f&&!document.querySelector('.sidebar .sb-active'))f.classList.add('sb-active');sidebarIcons();topbarSearch();dashTabs();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  /* the app shell is revealed after login; re-run cheaply if anything was missed */
  var n=0,t=setInterval(function(){init();if(++n>20)clearInterval(t)},500);
})();
