/* Executive dashboard: Developer and Books views, built from live Hub data. */
(function(){
var D={p:[],f:[],c:[],h:[],ch:[],team:[],err:''},view='dev',days=30,from,to,flt='All',q='',cur='KES',charts=[];
try{view=localStorage.getItem('exd_view')||'dev'}catch(e){}
var iso=function(d){return d.toISOString().slice(0,10)},DAY=864e5;
to=iso(new Date());from=iso(new Date(Date.now()-29*DAY));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return'&#'+m.charCodeAt(0)+';'})}
function sum(a,f){return a.reduce(function(n,x){return n+(Number(f(x))||0)},0)}
function size(n){return n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'}
function when(x){var t=Date.parse(x&&(x.created_at||x.createdAt||x.date||x.paidOn||x.joined));return isNaN(t)?null:t}
function inR(t,shift){var a=Date.parse(from)-(shift||0),b=Date.parse(to)+DAY-(shift||0);return t!=null&&t>=a&&t<b}
function glob(n){try{return n==='u'?users:n==='c'?companies:n==='p'?payments:supportTickets}catch(e){return[]}}
function amt(p){try{return calculateInvoiceAmount(p)}catch(e){return Number(p.amount)||0}}
function money(n){if(cur==='USD'){var r=129;try{r=Number(localStorage.getItem('exd_rate'))||129}catch(e){}return'USD '+Math.round(n/r).toLocaleString()}return'KES '+Math.round(n).toLocaleString()}
function status(p){return p.stage==='archived'?'Archived':p.stage==='development'?'Development':p.monitor_state==='online'?'Online':p.monitor_state==='offline'?'Offline':'Live'}
function series(items,val,shift){var n=Math.max(1,Math.min(400,Math.round((Date.parse(to)-Date.parse(from))/DAY)+1)),a=Array(n).fill(0);
 items.forEach(function(x){var t=when(x);if(inR(t,shift))a[Math.floor((t-Date.parse(from)+(shift||0))/DAY)]+=val(x)});return a}
function labels(){return series([],0).map(function(_,i){return new Date(Date.parse(from)+i*DAY).toLocaleDateString('en-GB',{day:'numeric',month:'short'})})}
function spark(a){var m=Math.max.apply(null,a.concat(1));return'<svg class="sp" viewBox="0 0 90 30" preserveAspectRatio="none"><polyline fill="none" stroke="#1f665c" stroke-width="1.5" points="'+a.map(function(v,i){return(i*90/Math.max(1,a.length-1))+','+(28-v/m*26)}).join(' ')+'"/></svg>'}
function card(t,big,sub,a,hi){return'<div class="c'+(hi?' hi':'')+'"><h3>'+t+'</h3>'+(a?spark(a):'')+'<div class="big">'+big+'</div><div class="m">'+sub+'</div></div>'}
function btn(a,t,c){return'<button type="button" data-a="'+a+'" class="'+(c||'')+'">'+t+'</button>'}
function list(a,none){return a.length?a.join(''):'<p class="m">'+none+'</p>'}
function li(a,b){return'<div class="li"><div>'+a+'</div><div>'+(b||'')+'</div></div>'}
function avatars(){return D.team.slice(0,7).map(function(t){var n=t.full_name||t.name||t.email||'?';return'<span class="av" title="'+esc(n)+'">'+esc(n[0].toUpperCase())+'</span>'}).join('')}

async function load(){
 var sb=window.__acxSb;if(!sb)return;D.err='';
 async function get(t,cols,key,order){var out=[],i=0;for(;;){var r=await sb.from(t).select(cols).order(order,{ascending:false}).range(i,i+999);if(r.error){D.err='Some data could not be loaded: '+r.error.message;break}out=out.concat(r.data);if(r.data.length<1000)break;i+=1000}D[key]=out}
 await Promise.all([get('acacia_studio_projects','*','p','name'),get('acacia_studio_files','project_id,size','f','id'),
  get('acacia_studio_checks','project_id,ok,ms,checked_at','c','checked_at'),get('acacia_studio_history','*','h','created_at'),
  get('acacia_studio_changes','project_id,kind,created_at','ch','created_at'),get('acacia_hub_users','*','team','created_at')]);
 D.p.sort(function(a,b){return String(a.name).localeCompare(b.name)});render()
}
function dev(){
 var ps=D.p.filter(function(p){return p.stage!=='archived'}),mon=ps.filter(function(p){return p.url}),up=mon.filter(function(p){return p.monitor_state==='online'}),
 ms=up.length?Math.round(sum(up,function(p){return p.response_ms})/up.length):0,bytes=sum(D.f,function(f){return f.size}),
 nDev=ps.filter(function(p){return status(p)==='Development'}).length,off=mon.filter(function(p){return p.monitor_state==='offline'}),
 sizes=D.p.map(function(p){var f=D.f.filter(function(x){return x.project_id===p.id});return{p:p,n:sum(f,function(x){return x.size})}}).sort(function(a,b){return b.n-a.n}),max=(sizes[0]||{}).n||1,
 need=[];ps.forEach(function(p){var age=p.last_checked?Math.floor((Date.now()-Date.parse(p.last_checked))/DAY):null,m=p.monitor_state==='offline'?'Website is offline':!p.url?'No website URL, so it is not monitored':age===null?'Never checked':age>=1?'Not checked for '+age+' days':'';if(m)need.push(li('<b>'+esc(p.name)+'</b><div class="m">'+m+'</div>',(p.url?btn('check:'+esc(p.id),'Check'):'')+' '+btn('go:studio','Open')))});
 var dep=D.h.filter(function(x){return x.kind==='deploy'&&inR(when(x))}),chg=D.ch.filter(function(x){return inR(when(x))}),tk=glob('t'),open=tk.filter(function(t){return!/resolved|closed/i.test(t.status)});
 return head('Developer &amp; Projects','App and infrastructure',btn('go:studio','+ New project','lm'))+
 '<div class="c strip"><b>System health: '+(off.length?off.length+' offline':'Healthy')+'</b> &nbsp; '+ps.length+' projects, '+up.length+'/'+mon.length+' websites online, '+ms+' ms average response, '+size(bytes)+' storage</div>'+
 '<div class="g k">'+card('Total projects',ps.length,nDev+' in development',null,1)+card('Website status',(mon.length?Math.round(up.length*100/mon.length):0)+'% reachable',ms+' ms average response')+card('Online websites',up.length+' / '+mon.length+' live',esc(up.map(function(p){return p.name}).join(', '))||'None responding')+card('Total storage',size(bytes),D.f.length.toLocaleString()+' files across '+D.p.length+' projects')+'</div>'+
 '<div class="g two"><div class="c"><h3>Projects by status and size</h3><div class="g half"><div class="cv"><canvas id="exd1"></canvas></div><div>'+sizes.slice(0,7).map(function(s){return li(esc(s.p.name),size(s.n))+'<div class="bar"><i style="width:'+(s.n*100/max)+'%"></i></div>'}).join('')+'</div></div></div>'+
 '<div class="c dk"><h3>Response time</h3><div class="cv"><canvas id="exd2"></canvas></div><div class="r m"><span>In development: '+nDev+'</span><span>Offline: '+off.length+'</span><span>Team: '+D.team.length+'</span></div><div>'+avatars()+'</div></div></div>'+
 '<div class="g half"><div class="c"><h3>Needs attention ('+need.length+')</h3>'+list(need,'Nothing needs attention.')+'</div><div class="c"><h3>Deployments, code and support</h3>'+li('<b>Deployments</b><div class="m">'+(dep.length?dep.length+' in this period':'None logged in this period')+'</div>')+li('<b>Code changes</b><div class="m">'+(chg.length?chg.length+' in this period':'None recorded in this period')+'</div>')+li('<b>Support tickets</b><div class="m">'+open.length+' open</div>',btn('go:support','Open'))+'</div></div>'+
 '<div class="c"><div class="r"><h3>Projects</h3><input data-q placeholder="Search projects" value="'+esc(q)+'"></div><div>'+['All','Online','Offline','Development','Live','Archived'].map(function(f){return btn('flt:'+f,f,flt===f?'on':'')}).join(' ')+'</div><div class="sc"><table><thead><tr><th>Project</th><th>Status</th><th>Size</th><th>Last checked</th><th></th></tr></thead><tbody>'+
 sizes.filter(function(s){return(flt==='All'||status(s.p)===flt)&&String(s.p.name).toLowerCase().indexOf(q.toLowerCase())>-1}).map(function(s){var p=s.p;return'<tr><td><b>'+esc(p.name)+'</b><div class="m">'+esc(p.url||p.category)+'</div></td><td><span class="pill '+status(p)+'">'+status(p)+'</span></td><td>'+size(s.n)+'</td><td>'+(p.last_checked?new Date(p.last_checked).toLocaleDateString('en-GB')+(p.response_ms?', '+p.response_ms+' ms':''):'-')+'</td><td>'+btn('go:studio','Open')+'</td></tr>'}).join('')+'</tbody></table></div></div>'
}
function books(){
 var u=glob('u'),co=glob('c'),all=glob('p'),tk=glob('t'),dated=all.filter(function(p){return inR(when(p))}),done=dated.filter(function(p){return p.status==='Completed'}),pend=dated.filter(function(p){return p.status==='Pending'}),
 rev=sum(done,amt),pct=dated.length?Math.round(done.length*100/dated.length):0,open=tk.filter(function(t){return!/resolved|closed/i.test(t.status)}),nu=u.filter(function(x){return inR(when(x))}),
 sto=(document.getElementById('storageUsed')||{}).textContent||'0',last=tk[0];
 return head('Books &amp; Billing Overview','Acacia Books and accounting',btn('cur',cur==='KES'?'Show USD':'Show KES')+' '+btn('go:payments','+ New entry','lm'))+
 '<div class="c strip"><b>Books health: '+(open.length||pend.length?'Needs review':'Healthy')+'</b> &nbsp; '+pct+'% payments collected, '+u.length+' users, '+co.length+' tenants, '+pend.length+' pending, '+esc(sto)+' storage</div>'+
 '<div class="g k">'+card('Revenue collected',money(rev),done.length+' of '+dated.length+' payments completed',series(done,amt),1)+card('Payments status',pct+'% collected',pend.length+' pending, '+money(sum(pend,amt))+' awaiting')+card('Customers and tenants',u.length+' users, '+co.length+' companies',nu.length+' new users in this period',series(nu,function(){return 1}))+card('Active team',D.team.length+' members',avatars())+'</div>'+
 '<div class="g two"><div class="c"><h3>Revenue and sales performance</h3><div class="cv"><canvas id="exd3"></canvas></div></div><div class="c dk"><h3>Books, team and support</h3>'+li('Active users',u.filter(function(x){return(x.status||'Active')==='Active'}).length)+li('Storage',esc(sto))+li('Open tickets',open.length)+li('Latest ticket<div class="m">'+(last?esc((last.ticket||last.id)+', '+(last.status||'')+', '+(last.priority||'')):'No tickets yet')+'</div>',btn('go:support','View'))+'</div></div>'+
 '<div class="g half"><div class="c"><h3>Books and projects status</h3>'+list(D.p.map(function(p){return li('<b>'+esc(p.name)+'</b>','<span class="pill '+status(p)+'">'+status(p)+'</span> '+(p.url?btn('check:'+esc(p.id),'Check'):'')+' '+btn('go:studio','Open'))}),'No projects yet.')+'</div><div class="c"><h3>Recent activity and support</h3>'+li('New users',nu.length+' this period')+list(done.slice().sort(function(a,b){return when(b)-when(a)}).slice(0,4).map(function(p){return li('Payment received from '+esc(p.company||p.customer||p.user||'customer'),money(amt(p)))}).concat(tk.slice(0,3).map(function(t){return li('Ticket '+esc(t.ticket||t.id),esc(t.status))})),'No activity in this period.')+'</div></div>'
}
function head(t,s,extra){return'<div class="r"><div><div class="m">'+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</div><h1>'+t+'</h1><div class="m">'+s+'</div></div><div class="r">'+btn('export','Export')+extra+btn('reload','Refresh')+btn('go:notifications','Alerts')+btn('go:settings','Settings')+'</div></div>'+(D.err?'<div class="c strip">'+esc(D.err)+'</div>':'')}
function chart(id,cfg){var c=document.getElementById(id);if(c&&window.Chart){cfg.options=Object.assign({maintainAspectRatio:false,animation:false},cfg.options);charts.push(new Chart(c,cfg))}}
function render(){
 var host=document.getElementById('dashboard');if(!host)return;var el=document.getElementById('exd');
 if(!el){el=document.createElement('div');el.id='exd';host.appendChild(el);el.addEventListener('click',click);
  el.addEventListener('change',function(e){var k=e.target.dataset.d;if(!k)return;if(k==='n'){days=+e.target.value;if(days){to=iso(new Date());from=iso(new Date(Date.now()-(days-1)*DAY))}}else{if(!e.target.value)return;days=0;k==='from'?from=e.target.value:to=e.target.value}render()});
  el.addEventListener('input',function(e){if(!e.target.hasAttribute('data-q'))return;q=e.target.value;var pos=e.target.selectionStart;render();var n=el.querySelector('[data-q]');n.focus();n.setSelectionRange(pos,pos)})}
 charts.forEach(function(c){c.destroy()});charts=[];
 el.innerHTML='<div class="r" style="margin-bottom:12px"><div>'+btn('view:dev','Developer',view==='dev'?'on':'')+' '+btn('view:books','Books',view==='books'?'on':'')+'</div><div class="r"><select data-d="n" aria-label="Period">'+[[7,'Last 7 days'],[30,'Last 30 days'],[90,'Last 90 days'],[365,'Last 12 months'],[0,'Custom']].map(function(o){return'<option value="'+o[0]+'"'+(o[0]===days?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select><input type="date" data-d="from" value="'+from+'"> to <input type="date" data-d="to" value="'+to+'"></div></div>'+(view==='dev'?dev():books());
 if(view==='dev'){var names=['Online','Offline','Development','Live','Archived'];
  chart('exd1',{type:'doughnut',data:{labels:names,datasets:[{data:names.map(function(n){return D.p.filter(function(p){return status(p)===n}).length}),backgroundColor:['#16a34a','#dc2626','#f59e0b','#4fae9b','#b8bdbb']}]},options:{cutout:'68%',plugins:{legend:{position:'right'}}}});
  var ok=D.c.filter(function(c){return c.ok}).map(function(c){return{ms:c.ms,created_at:c.checked_at}}),tot=series(ok,function(x){return x.ms}),n=series(ok,function(){return 1});
  chart('exd2',{type:'line',data:{labels:labels(),datasets:[{label:'ms',data:tot.map(function(v,i){return n[i]?Math.round(v/n[i]):null}),borderColor:'#5cc9b0',spanGaps:true,pointRadius:2,tension:.35}]},options:{plugins:{legend:{display:false}},scales:{x:{ticks:{color:'#9fb3ae',maxTicksLimit:6}},y:{beginAtZero:true,ticks:{color:'#9fb3ae'}}}}})
 }else{var done=glob('p').filter(function(p){return p.status==='Completed'}),span=series([],0).length*DAY,v=function(p){return cur==='USD'?amt(p)/(Number(localStorage.getItem('exd_rate'))||129):amt(p)};
  chart('exd3',{data:{labels:labels(),datasets:[{type:'line',label:'This period',data:series(done,v),borderColor:'#1f665c',backgroundColor:'rgba(31,102,92,.12)',fill:true,tension:.35,pointRadius:0},{type:'line',label:'Previous period',data:series(done,v,span),borderColor:'#a5aca9',borderDash:[4,4],tension:.35,pointRadius:0},{type:'bar',label:'Sales count',data:series(done,function(){return 1}),backgroundColor:'rgba(31,102,92,.3)',yAxisID:'n'}]},options:{scales:{y:{beginAtZero:true},n:{position:'right',beginAtZero:true,ticks:{precision:0}},x:{ticks:{maxTicksLimit:10}}}}})}
}
async function click(e){
 var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a.split(':'),k=a[0],v=a.slice(1).join(':');
 if(k==='view'){view=v;try{localStorage.setItem('exd_view',v)}catch(x){}}
 else if(k==='go')return window.openPage(v);
 else if(k==='flt')flt=v;else if(k==='cur')cur=cur==='KES'?'USD':'KES';
 else if(k==='reload')return load();
 else if(k==='export'){if(view==='books')return exportDashboardReport();var l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['Project,Status,URL\n'+D.p.map(function(p){return[p.name,status(p),p.url||''].map(function(x){return'"'+String(x).replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"'}).join(',')}).join('\n')],{type:'text/csv'}));l.download='projects.csv';l.click();return}
 else if(k==='check'){var p=D.p.find(function(x){return String(x.id)===v});if(!p)return;b.textContent='Checking';b.disabled=true;var t=Date.now(),ok=true,err=null,ac=new AbortController(),to_=setTimeout(function(){ac.abort()},10000);
  try{await fetch(p.url,{mode:'no-cors',cache:'no-store',signal:ac.signal})}catch(x){ok=false;err=x.message}clearTimeout(to_);
  var upd={monitor_state:ok?'online':'offline',last_checked:new Date().toISOString(),last_error:err,response_ms:Date.now()-t};Object.assign(p,upd);
  var r=await window.__acxSb.from('acacia_studio_projects').update(upd).eq('id',p.id);if(r.error)D.err='Check ran but was not saved: '+r.error.message;
  else await window.__acxSb.from('acacia_studio_checks').insert({project_id:p.id,ok:ok,ms:upd.response_ms,error:err})}
 render()
}
var loaded=false;
function tick(){var d=document.getElementById('dashboard'),app=document.getElementById('app');if(!d||!app||app.classList.contains('hidden')){loaded=false;return}
 if(!document.getElementById('exd'))render();if(!loaded&&window.__acxSb){loaded=true;window.__acxSb.auth.getSession().then(function(r){if(r.data.session)load();else loaded=false})}}
var old=window.loadDashboard;window.loadDashboard=function(){if(old)old.apply(this,arguments);if(document.getElementById('exd'))render()};
setInterval(tick,1000);
})();
