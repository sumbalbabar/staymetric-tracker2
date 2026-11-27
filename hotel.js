import SMX from './smx.js';

/* Hotel tracker logic. Mounted by TrackerHost into the markup above. Data is kept in localStorage. */
export function mountHotel(){
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var D=['Rooms','Food & Beverage','Housekeeping','Maintenance','Marketing','Admin & General','Utilities'];
var DS=['Rooms','F&B','Housekpg','Maint.','Marketing','Admin','Utilities'];
var n=function(v){return typeof v==='number'&&isFinite(v)};
var div=function(a,b){return n(a)&&n(b)&&b>0?a/b:null};
var $=function(id){return document.getElementById(id)};
var KEY='staymetric-pro-v1',st,cur='ov';
var cg=function(r){return n(r.open)&&n(r.pur)&&n(r.close)?r.open+r.pur-r.close:null};
var vs=function(p,t){return p==null?null:(p*100>t?'Above target':'On target')};

var S={
 rev:{name:'Revenue',rows:MN,req:['avail','sold','rev'],sum:['ooo','sold','rev','bud','avail'],
  note:'Enter rooms sold and room revenue each month. Rooms available = total rooms × days in the month, minus room-nights out of order. RevPAR = room revenue ÷ rooms available.',
  inp:[['ooo','Out of order (nights)'],['sold','Rooms sold'],['rev','Room revenue'],['bud','Budget revenue']],
  out:[['Rooms available',function(r){return n(r.avail)&&r.avail>0?r.avail:null},'i'],
   ['Occupancy',function(r){return div(r.sold,r.avail)},'p'],
   ['ADR',function(r){return div(r.rev,r.sold)},'m'],
   ['RevPAR',function(r){return div(r.rev,r.avail)},'m1'],
   ['Vs target',function(r){var v=div(r.rev,r.avail);return v==null||!(st.T.rp>0)?null:v-st.T.rp},'d'],
   ['Vs budget',function(r){return n(r.vr)?r.vr:(n(r.rev)&&n(r.bud)?r.rev-r.bud:null)},'e']]},
 bud:{name:'Budget vs actual',rows:D,req:['bud','act'],sum:['bud','act'],
  note:'Enter the budget and the actual expense for each department, for the period you are tracking.',
  inp:[['bud','Budget'],['act','Actual']],
  out:[['Variance',function(r){return n(r.act)&&n(r.bud)?r.act-r.bud:null},'c'],
   ['Variance %',function(r){return n(r.act)&&n(r.bud)&&r.bud>0?(r.act-r.bud)/r.bud:null},'p'],
   ['Status',function(r){return n(r.act)&&n(r.bud)?(r.act>r.bud?'Over budget':'Within budget'):null},'s']]},
 food:{name:'Food cost',rows:MN,req:['sales','open','pur','close'],sum:['sales','open','pur','close'],
  note:'Enter sales, inventory and purchases each month. Food cost % = (opening inventory + purchases − closing inventory) ÷ sales.',
  inp:[['sales','Food sales'],['open','Opening inventory'],['pur','Purchases'],['close','Closing inventory']],
  out:[['Food used',cg,'m'],['Food cost %',function(r){return div(cg(r),r.sales)},'p'],
   ['Status',function(r){return vs(div(cg(r),r.sales),st.T.food)},'s']]},
 labor:{name:'Labor',rows:MN,req:['cost','rev'],sum:['cost','rev','hrs'],
  note:'Enter total labor cost, total revenue (rooms plus food and beverage) and hours worked each month.',
  inp:[['cost','Labor cost'],['rev','Total revenue'],['hrs','Labor hours']],
  out:[['Labor %',function(r){return div(r.cost,r.rev)},'p'],['Revenue / hour',function(r){return div(r.rev,r.hrs)},'m'],
   ['Status',function(r){return vs(div(r.cost,r.rev),st.T.labor)},'s']]},
 hk:{name:'Housekeeping',rows:MN,req:['rooms','hrs'],sum:['rooms','hrs','cost'],
  note:'Enter rooms cleaned, hours worked and housekeeping labor cost each month.',
  inp:[['rooms','Rooms cleaned'],['hrs','Hours worked'],['cost','Labor cost']],
  out:[['Rooms / hour',function(r){return div(r.rooms,r.hrs)},'x'],['Cost / room',function(r){return div(r.cost,r.rooms)},'m'],
   ['Status',function(r){var v=div(r.rooms,r.hrs);return v==null?null:(v>=st.T.hk?'On target':'Below target')},'s']]}
};
var keys=['rev','bud','food','labor','hk'];

function blank(){
 st.d={};keys.forEach(function(k){st.d[k]=S[k].rows.map(function(){return {}})});
}
function fresh(){st={rooms:40,year:2026,cur:'$',T:{rp:90,food:30,labor:30,hk:2}};blank()}
function example(){
 blank();
 var R=[[780,86400,85000],[764,88100,90000],[905,104700,100000],[948,114500,110000],[1010,124800,120000],[1104,141200,130000]];
 var F=[[38000,6500,11800,6100],[36500,6100,11000,5900],[41000,5900,12300,6000],[44500,6000,13100,6200],[47200,6200,13600,6300],[52000,6300,15000,6400]];
 var L=[[41800,124400,4100],[40500,124600,4000],[44200,145700,4250],[46000,159000,4300],[48500,172000,4400],[52600,193200,4600]];
 var H=[[700,380,9000],[690,360,8700],[820,400,9400],[860,410,9700],[910,420,10000],[1000,440,10600]];
 var B=[[30000,31200],[42000,40100],[12000,12900],[8000,7600],[6000,6900],[14000,13800],[9000,9300]];
 for(var i=0;i<6;i++){
  st.d.rev[i]={ooo:0,sold:R[i][0],rev:R[i][1],bud:R[i][2]};
  st.d.food[i]={sales:F[i][0],open:F[i][1],pur:F[i][2],close:F[i][3]};
  st.d.labor[i]={cost:L[i][0],rev:L[i][1],hrs:L[i][2]};
  st.d.hk[i]={rooms:H[i][0],hrs:H[i][1],cost:H[i][2]};
 }
 B.forEach(function(b,i){st.d.bud[i]={bud:b[0],act:b[1]}});
}
function load(){
 fresh();example();
 try{var s=localStorage.getItem(KEY);if(s){var o=JSON.parse(s);if(o&&o.d&&o.T&&o.d.rev&&o.d.rev.length===12)st=o}}catch(e){}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}

function days(i){return new Date(st.year,i+1,0).getDate()}
function row(k,i){
 var r=Object.assign({},st.d[k][i]);
 if(k==='rev')r.avail=st.rooms>0?st.rooms*days(i)-(n(r.ooo)?r.ooo:0):null;
 return r;
}
function totals(k){
 var s=S[k],t={},c=0;
 st.d[k].forEach(function(_,i){
  var r=row(k,i);
  if(!s.req.every(function(q){return n(r[q])}))return;
  c++;
  s.sum.forEach(function(f){if(n(r[f]))t[f]=(t[f]||0)+r[f]});
  if(k==='rev'&&n(r.bud)){t.vr=(t.vr||0)+r.rev-r.bud;t.vb=(t.vb||0)+r.bud}
 });
 t._n=c;return t;
}
function O(k){var t=totals(k);return S[k].out.map(function(o){return o[1](t)})}
function ser(k,j){return st.d[k].map(function(_,i){return S[k].out[j][1](row(k,i))})}

function money(v,d){
 if(!n(v))return '–';
 var c=st.cur||'',sp=/[A-Za-z]$/.test(c)?' ':'';
 return c+sp+v.toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
}
function pct(v,d){return n(v)?(v*100).toFixed(d==null?1:d)+'%':'–'}
function fmt(v,t){
 if(v==null)return '–';
 switch(t){
  case 'p':return pct(v);case 'x':return v.toFixed(2);case 's':return v;
  case 'i':return Math.round(v).toLocaleString('en-US');
  case 'm1':return money(v,1);
  case 'd':return (v>=0?'+':'−')+money(Math.abs(v),1);
  case 'e':case 'c':return (v>=0?'+':'−')+money(Math.abs(v),0);
  default:return money(v,0);
 }
}
var bad=function(s){return /Over|Above|Below|Behind/.test(s)};
function setCell(el,v,t){
 if(t==='s'&&v){el.innerHTML='<span class="'+(bad(v)?'bad':'good')+'">'+v+'</span>';el.className='s';return}
 el.textContent=fmt(v,t);
 el.className=(t==='d'||t==='e')&&v!=null?(v>=0?'pos':'neg'):(t==='c'&&v!=null?(v>0?'neg':'pos'):'');
}

/* ---------- charts ---------- */
function axis(v,o,rng){
 if(o.p)return Math.round(v*100)+'%';
 if(rng<8)return (Math.round(v*10)/10)+'';
 return Math.abs(v)>=1000?(Math.round(v/100)/10)+'k':Math.round(v)+'';
}
function chart(o){
 var vals=o.v.filter(n);
 if(!vals.length)return '<p class="empty">Add numbers to see this chart.</p>';
 var W=520,H=230,pl=42,pr=10,pt=24,pb=26,all=vals.concat(n(o.tg)?[o.tg]:[]);
 var hi=Math.max.apply(null,all),lo=o.bar?0:Math.min.apply(null,all),pad=(hi-lo||hi||1)*.14;
 hi+=pad;if(!o.bar)lo=Math.max(0,lo-pad);
 var Y=function(x){return pt+(H-pt-pb)*(1-(x-lo)/(hi-lo))};
 var cnt=o.l.length,bw=(W-pl-pr)/cnt,s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+o.t+'">',i;
 for(i=0;i<=4;i++){var g=lo+(hi-lo)*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(g)+4)+'" text-anchor="end" font-size="10.5" fill="var(--muted)">'+axis(g,o,hi-lo)+'</text>'}
 var good=function(v){return !n(o.tg)||(o.hb?v>=o.tg:v<=o.tg)};
 var lab=function(v){return o.p?pct(v):(o.x?v.toFixed(2):(o.m1?Math.round(v)+'':fmt(v,'m').replace(/^\D+/,'')))};
 var path='',pen=false;
 for(i=0;i<cnt;i++){
  var cx=pl+bw*i+bw/2,v=o.v[i];
  s+='<text x="'+cx+'" y="'+(H-8)+'" text-anchor="middle" font-size="10.5" fill="var(--muted)">'+o.l[i]+'</text>';
  if(!n(v)){pen=false;continue}
  var y=Y(v),col=good(v)?'var(--bar)':'var(--bar-low)';
  if(o.bar){s+='<rect x="'+(cx-bw*.3)+'" y="'+y+'" width="'+bw*.6+'" height="'+(Y(lo)-y)+'" rx="3" fill="'+col+'"/>'}
  else{path+=(pen?'L':'M')+cx+' '+y+' ';pen=true}
  o['_c'+i]=[cx,y,col,v];
 }
 if(!o.bar){s+='<path d="'+path+'" fill="none" stroke="var(--ghost)" stroke-width="2"/>'}
 for(i=0;i<cnt;i++){var p=o['_c'+i];if(!p)continue;
  if(!o.bar)s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.5" fill="'+p[2]+'"/>';
  s+='<text x="'+p[0]+'" y="'+(p[1]-(o.bar?5:9))+'" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink)">'+lab(p[3])+'</text>';
 }
 if(n(o.tg))s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(o.tg)+'" y2="'+Y(o.tg)+'" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/>';
 return s+'</svg>';
}
function budChart(){
 var idx=[],i;for(i=0;i<7;i++){var r=st.d.bud[i];if(n(r.bud)||n(r.act))idx.push(i)}
 if(!idx.length)return '<p class="empty">Add numbers to see this chart.</p>';
 var W=520,H=230,pl=42,pr=10,pt=20,pb=26,mx=0;
 idx.forEach(function(j){var r=st.d.bud[j];mx=Math.max(mx,r.bud||0,r.act||0)});
 mx*=1.12;if(!(mx>0))mx=1;
 var Y=function(x){return pt+(H-pt-pb)*(1-x/mx)},bw=(W-pl-pr)/idx.length,s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Budget versus actual by department">';
 for(i=0;i<=4;i++){var g=mx*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(g)+4)+'" text-anchor="end" font-size="10.5" fill="var(--muted)">'+axis(g,{},mx)+'</text>'}
 idx.forEach(function(j,q){
  var r=st.d.bud[j],cx=pl+bw*q+bw/2,w=Math.min(bw*.32,26);
  s+='<text x="'+cx+'" y="'+(H-8)+'" text-anchor="middle" font-size="10.5" fill="var(--muted)">'+DS[j].replace('&','&amp;')+'</text>';
  if(n(r.bud))s+='<rect x="'+(cx-w-1)+'" y="'+Y(r.bud)+'" width="'+w+'" height="'+(Y(0)-Y(r.bud))+'" rx="2" fill="var(--ghost)"/>';
  if(n(r.act)){var over=n(r.bud)&&r.act>r.bud;s+='<rect x="'+(cx+1)+'" y="'+Y(r.act)+'" width="'+w+'" height="'+(Y(0)-Y(r.act))+'" rx="2" fill="'+(over?'var(--bar-low)':'var(--bar)')+'"/>'}
 });
 return s+'</svg><div class="lg"><span><i style="background:var(--ghost)"></i>Budget</span><span><i style="background:var(--bar)"></i>Actual, within budget</span><span><i style="background:var(--bar-low)"></i>Actual, over budget</span></div>';
}
var lgT='<div class="lg"><span><i style="background:var(--bar)"></i>On target</span><span><i style="background:var(--bar-low)"></i>Off target</span><span><i style="border-top:2px dashed var(--ink);height:0;width:16px;border-radius:0"></i>Target</span></div>';
var CH={
 rp:function(){return ['RevPAR by month',chart({t:'RevPAR by month',v:ser('rev',3),l:MN,tg:st.T.rp>0?st.T.rp:null,hb:1,bar:1,m1:1})+lgT]},
 occ:function(){return ['Occupancy',chart({t:'Occupancy by month',v:ser('rev',1),l:MN,p:1})]},
 adr:function(){return ['ADR (average daily rate)',chart({t:'ADR by month',v:ser('rev',2),l:MN})]},
 food:function(){return ['Food cost %',chart({t:'Food cost percent by month',v:ser('food',1),l:MN,p:1,tg:st.T.food/100})+lgT]},
 labor:function(){return ['Labor %',chart({t:'Labor percent by month',v:ser('labor',0),l:MN,p:1,tg:st.T.labor/100})+lgT]},
 hk:function(){return ['Rooms cleaned per hour',chart({t:'Rooms per hour by month',v:ser('hk',0),l:MN,x:1,hb:1,tg:st.T.hk})+lgT]},
 bud:function(){return ['Budget vs actual by department',budChart()]}
};
var TABCH={rev:['rp','occ','adr'],bud:['bud'],food:['food'],labor:['labor'],hk:['hk']};
function cards(list){return list.map(function(c){var x=CH[c]();return '<div class="card cc"><h3>'+x[0]+'</h3>'+x[1]+'</div>'}).join('')}

/* ---------- overview ---------- */
function overview(){
 var rv=O('rev'),t=totals('rev'),bg=O('bud'),fd=O('food'),lb=O('labor'),hk=O('hk'),h='';
 var rb=n(t.vr)&&t.vb>0?t.vr/t.vb:null;
 var rp=rv[3],tg=st.T.rp,res=[];
 if(n(rp)&&tg>0)res.push(rp>=tg);
 if(rb!=null)res.push(rb>=0);
 [bg[2],fd[2],lb[2],hk[2]].forEach(function(x){if(x)res.push(!bad(x))});
 var okN=res.filter(Boolean).length;
 h+='<div class="hero"><div class="card big"><small>Year to date RevPAR</small>';
 if(n(rp)){
  h+='<b>'+money(rp,1)+'</b><div class="eq"><div><small>Occupancy</small>'+pct(rv[1])+'</div><span>×</span><div><small>ADR</small>'+money(rv[2],0)+'</div><span>=</span><div><small>RevPAR</small>'+money(rp,1)+'</div></div>';
  if(tg>0){var gap=rp-tg;h+='<span class="chip '+(gap>=0?'good':'bad')+'">'+(gap>=0?'Ahead of target by ':'Behind target by ')+money(Math.abs(gap),1)+'</span>'}
  if(res.length)h+='<span class="chip '+(okN===res.length?'good':'bad')+'">'+okN+' of '+res.length+' measures on target</span>';
  h+='<p style="color:var(--muted);margin:10px 0 0;font-size:.9rem">'+t._n+' month'+(t._n>1?'s':'')+' of data: '+Math.round(t.sold).toLocaleString('en-US')+' rooms sold out of '+Math.round(t.avail).toLocaleString('en-US')+' available.</p>';
 }else h+='<b>–</b><p style="color:var(--muted)">Enter rooms sold and room revenue on the Revenue tab.</p>';
 h+='</div><div class="card ins"><h3>What it takes to hit your target</h3>';
 if(n(rp)&&tg>0&&rv[2]>0&&rv[1]>0){
  var nO=tg/rv[2],nA=tg/rv[1];
  h+=rp>=tg?'<p>You are ahead. At your current ADR you could fall to <b>'+pct(nO)+'</b> occupancy and still reach '+money(tg,0)+'.</p>':
   '<p>Reach '+money(tg,0)+' RevPAR with <b>'+pct(nO)+'</b> occupancy at your current ADR, or an ADR of <b>'+money(nA,0)+'</b> at your current occupancy.</p>';
  h+='<p>One extra occupancy point adds <b>'+money(rv[2]/100,2)+'</b> RevPAR. One extra '+(st.cur||'currency unit')+' of ADR adds <b>'+money(rv[1],2)+'</b>.</p>';
  var b=-1,w=-1,bv=-1,wv=1e18,s3=ser('rev',3);
  s3.forEach(function(v,i){if(n(v)){if(v>bv){bv=v;b=i}if(v<wv){wv=v;w=i}}});
  if(b>=0)h+='<p>Best month: <b>'+MN[b]+'</b> ('+money(bv,1)+'). Weakest: <b>'+MN[w]+'</b> ('+money(wv,1)+').</p>';
 }else h+='<p>Set a target RevPAR above and add revenue numbers to see this.</p>';
 h+='</div></div>';
 var K=[
  ['Room revenue vs budget',pct(rb),rb==null?null:(rb>=0?'Ahead of budget':'Behind budget'),''],
  ['Expenses vs budget',pct(bg[1]),bg[2],''],
  ['Food cost %',pct(fd[1]),fd[2],'Target '+st.T.food+'%'],
  ['Labor %',pct(lb[0]),lb[2],'Target '+st.T.labor+'%'],
  ['Rooms cleaned per hour',fmt(hk[0],'x'),hk[2],'Target '+st.T.hk],
  ['Cost per room cleaned',money(hk[1],0),null,'']
 ];
 h+='<div class="kpis">';
 K.forEach(function(x){h+='<div class="k"><small>'+x[0]+'</small><b>'+x[1]+'</b>'+(x[2]?'<span class="chip '+(bad(x[2])?'bad':'good')+'">'+x[2]+'</span> ':'')+(x[3]?'<i>'+x[3]+'</i>':'')+'</div>'});
 h+='</div><div class="cgrid">'+cards(['rp','occ','adr','food','labor','hk','bud'])+'</div>';
 $('panel').innerHTML=h;
}

/* ---------- data tabs ---------- */
function buildTab(){
 var k=cur,s=S[k],h='<h2>'+s.name+'</h2><p class="note">'+s.note+'</p><div class="cgrid" id="charts"></div><h2>Monthly numbers</h2>';
 h=h.replace('Monthly numbers',k==='bud'?'Department numbers':'Monthly numbers');
 h+='<div class="scroll"><table><thead><tr><th>'+(k==='bud'?'Department':'Month')+'</th>';
 s.inp.forEach(function(p){h+='<th>'+p[1]+'</th>'});
 s.out.forEach(function(o){h+='<th>'+o[0]+'</th>'});
 h+='</tr></thead><tbody>';
 s.rows.forEach(function(name,i){
  h+='<tr><td>'+name.replace('&','&amp;')+'</td>';
  s.inp.forEach(function(p){var v=st.d[k][i][p[0]];h+='<td><input type="number" step="any" inputmode="decimal" aria-label="'+name+' '+p[1]+'" data-i="'+i+'" data-f="'+p[0]+'" value="'+(n(v)?v:'')+'"></td>'});
  s.out.forEach(function(o,j){h+='<td id="c-'+i+'-'+j+'"></td>'});
  h+='</tr>';
 });
 h+='</tbody><tfoot><tr><td>'+(k==='bud'?'Total':'Year to date')+'</td>';
 s.inp.forEach(function(p,j){h+='<td id="t-i'+j+'"></td>'});
 s.out.forEach(function(o,j){h+='<td id="t-'+j+'"></td>'});
 h+='</tr></tfoot></table></div><p class="foot">Totals only count rows where the required numbers are filled in.</p>';
 $('panel').innerHTML=h;
}
function refreshTab(){
 var k=cur,s=S[k];
 st.d[k].forEach(function(_,i){var r=row(k,i);s.out.forEach(function(o,j){setCell($('c-'+i+'-'+j),o[1](r),o[2])})});
 var t=totals(k);
 s.inp.forEach(function(p,j){$('t-i'+j).textContent=n(t[p[0]])?fmt(t[p[0]],'i'):'–'});
 s.out.forEach(function(o,j){setCell($('t-'+j),o[1](t),o[2])});
 $('charts').innerHTML=cards(TABCH[k]);
}
function buildTabs(){
 var h='<button role="tab" type="button" data-k="ov" aria-selected="'+(cur==='ov')+'">Overview</button>';
 keys.forEach(function(k){h+='<button role="tab" type="button" data-k="'+k+'" aria-selected="'+(k===cur)+'">'+S[k].name+'</button>'});
 $('tabs').innerHTML=h;
}
function show(){buildTabs();if(cur==='ov')overview();else{buildTab();refreshTab()}}
function refresh(){if(cur==='ov')overview();else refreshTab()}
function setInputs(){
 $('rooms').value=st.rooms;$('year').value=st.year;$('cur').value=st.cur;
 ['rp','food','labor','hk'].forEach(function(k){$('t-'+k).value=st.T[k]});
}

$('tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cur=b.getAttribute('data-k');show()});
$('panel').addEventListener('input',function(e){
 var el=e.target,f=el.getAttribute('data-f');if(!f)return;
 var v=parseFloat(el.value);st.d[cur][+el.getAttribute('data-i')][f]=isFinite(v)?v:undefined;save();refreshTab();
});
['rooms','year'].forEach(function(k){$(k).addEventListener('input',function(){var v=parseFloat(this.value);st[k]=isFinite(v)?v:0;save();refresh()})});
['rp','food','labor','hk'].forEach(function(k){$('t-'+k).addEventListener('input',function(){var v=parseFloat(this.value);st.T[k]=isFinite(v)?v:0;save();refresh()})});
$('cur').addEventListener('input',function(){st.cur=this.value;save();refresh()});
$('clear').addEventListener('click',function(){if(confirm('Clear every number you entered? Settings stay as they are.')){blank();clearX();save();show()}});
$('ex').addEventListener('click',function(){if(confirm('Replace your numbers with the example data?')){example();exampleX();save();show()}});
/* ===== v2 additions ===== */
KEY='staymetric-hotel-v2';
var HN=['January','February','March','April','May','June','July','August','September','October','November','December'];
var DW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var XT=[['day','Daily'],['pick','Pickup'],['fcast','Forecast'],['pl','Profit']];
var r2=function(v){return n(v)?Math.round(v*100)/100:''};
var p2=function(v){return n(v)?Math.round(v*10000)/100:''};
var tp=function(id,v,k){var e=$(id);if(!e)return;e.textContent=v;if(k!==undefined)e.className=k};
var chip=function(id,t,g){var e=$(id);if(!e)return;e.className='s';e.innerHTML=t?'<span class="'+(g?'good':'bad')+'">'+t+'</span>':''};
var xin=function(sc,i,f,v,lab,x){return '<input type="number" step="any" inputmode="decimal" aria-label="'+lab+'" data-xs="'+sc+'" data-xi="'+i+'" data-xf="'+f+'"'+(x||'')+' value="'+(n(v)?v:'')+'">'};
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function ensure(){
 st.daily=st.daily||{};st.pick=st.pick||{};st.pk=st.pk||{asof:today(),gap:7};st.fa=st.fa||{occ:0,adr:0};
 if(!(st.hm>=0&&st.hm<12))st.hm=new Date().getMonth();
}
function dkey(){return st.year+'-'+(st.hm+1)}
function dimH(){return new Date(st.year,st.hm+1,0).getDate()}
function dd(){var k=dkey();if(!st.daily[k])st.daily[k]=[];var a=st.daily[k];while(a.length<31)a.push({});return a}
function pkA(){var k=dkey();if(!st.pick[k])st.pick[k]=[];var a=st.pick[k];while(a.length<31)a.push({});return a}
function exampleX(){
 st.hm=5;st.daily={};st.pick={};st.oth=42000;st.fa={occ:0,adr:0};st.pk={asof:st.year+'-06-10',gap:7};
 var D=30,w=[],sw=0,i;
 for(i=0;i<D;i++){var g=new Date(st.year,5,i+1).getDay();w.push(g===5||g===6?1.25:(g===0?1:.85));sw+=w[i]}
 var arr=[],ss=0,rs=0;
 for(i=0;i<D;i++){
  var sold=i<D-1?Math.round(1104*w[i]/sw):1104-ss,rev=i<D-1?Math.round(sold*(126+(i%4)*3)):141200-rs;
  ss+=sold;rs+=rev;arr.push({sold:Math.min(sold,40),rev:rev});
 }
 st.daily[st.year+'-6']=arr;
 var pk=[];
 for(i=0;i<D;i++){
  if(i+1<=10){pk.push({otb:arr[i].sold,prev:arr[i].sold});continue}
  var far=i+1-10,otb=Math.max(8,Math.round(st.rooms*(.9-far*.02))),pu=Math.max(0,4-(far%3));
  pk.push({otb:otb,prev:otb-pu});
 }
 st.pick[st.year+'-6']=pk;
 [[110000,114000],[80000,78000],[52000,54500],[36000,34000],[30000,33000],[48000,47000],[34000,35500]].forEach(function(x,j){st.d.bud[j]={bud:x[0],act:x[1]}});
}
function clearX(){st.daily={};st.pick={};st.oth=undefined;st.fa={occ:0,adr:0};st.pk={asof:today(),gap:7}}
function load(){
 fresh();example();exampleX();
 try{var s=localStorage.getItem(KEY)||localStorage.getItem('staymetric-pro-v1');
  if(s){var o=JSON.parse(s);if(o&&o.d&&o.T&&o.d.rev&&o.d.rev.length===12)st=o}}catch(e){}
 ensure();
}

/* daily */
function dcalc(r){
 var av=st.rooms>0?st.rooms-(n(r.ooo)?r.ooo:0):null,has=n(r.sold)&&n(r.rev)&&av>0;
 return {av:av,occ:has?r.sold/av:null,adr:n(r.sold)&&r.sold>0&&n(r.rev)?r.rev/r.sold:null,rp:has?r.rev/av:null,ok:has};
}
function dayB(){
 var D=dimH(),a=dd(),h='<h2>Daily performance: '+HN[st.hm]+' '+st.year+'</h2><p class="note">Enter rooms sold and room revenue for each day. Rooms out of order are taken off rooms available. Change the month with the Month box at the top.</p><div class="card cc" id="xch"></div><p style="margin:14px 0"><button class="xbtn" type="button" data-xa="copy">Copy these totals to the Revenue tab</button></p><div class="scroll"><table><thead><tr><th>Day</th><th>Rooms out of order</th><th>Rooms sold</th><th>Room revenue</th><th>Rooms available</th><th>Occupancy</th><th>ADR</th><th>RevPAR</th></tr></thead><tbody>';
 for(var i=0;i<D;i++){
  h+='<tr><td>'+(i+1)+' '+DW[new Date(st.year,st.hm,i+1).getDay()]+'</td><td>'+xin('d',i,'ooo',a[i].ooo,'Day '+(i+1)+' rooms out of order')+'</td><td>'+xin('d',i,'sold',a[i].sold,'Day '+(i+1)+' rooms sold')+'</td><td>'+xin('d',i,'rev',a[i].rev,'Day '+(i+1)+' room revenue')+'</td><td id="da'+i+'"></td><td id="do'+i+'"></td><td id="dp'+i+'"></td><td id="dr'+i+'"></td></tr>';
 }
 h+='</tbody><tfoot><tr><td>Month</td><td id="xo"></td><td id="xs1"></td><td id="xr1"></td><td id="xa1"></td><td id="xc1"></td><td id="xd1"></td><td id="xv1"></td></tr></tfoot></table></div>';
 $('panel').innerHTML=h;
}
function dayTot(){
 var D=dimH(),a=dd(),t={sold:0,rev:0,av:0,ooo:0,c:0};
 for(var i=0;i<D;i++){var r=a[i],k=dcalc(r);if(k.ok){t.sold+=r.sold;t.rev+=r.rev;t.av+=k.av;t.ooo+=n(r.ooo)?r.ooo:0;t.c++}}
 return t;
}
function dayU(){
 var D=dimH(),a=dd(),v=[],l=[],i;
 for(i=0;i<D;i++){var k=dcalc(a[i]);tp('da'+i,k.av!=null?k.av:'–');tp('do'+i,pct(k.occ));tp('dp'+i,money(k.adr,0));tp('dr'+i,money(k.rp,1));v.push(k.rp);l.push(String(i+1))}
 var t=dayTot();
 tp('xo',t.c?t.ooo:'–');tp('xs1',t.c?t.sold.toLocaleString('en-US'):'–');tp('xr1',t.c?money(t.rev,0):'–');tp('xa1',t.c?t.av.toLocaleString('en-US'):'–');
 tp('xc1',t.c?pct(t.sold/t.av):'–');tp('xd1',t.sold>0?money(t.rev/t.sold,0):'–');tp('xv1',t.c?money(t.rev/t.av,1):'–');
 var tg=st.T.rp>0?st.T.rp:null;
 $('xch').innerHTML='<h3>RevPAR by day</h3>'+SMX.bars({t:'RevPAR by day',v:v,l:l,nolab:true,tg:tg,col:function(j){return tg!=null&&v[j]<tg?'var(--bar-low)':'var(--bar)'}})+SMX.lgd([['var(--bar)','At or above target'],['var(--bar-low)','Below target']]);
}

/* pickup */
function ytdAdr(){var t=totals('rev');return div(t.rev,t.sold)}
function pickRows(){
 var D=dimH(),a=pkA(),R=[],asof=new Date(st.pk.asof+'T00:00:00'),gap=n(st.pk.gap)&&st.pk.gap>0?st.pk.gap:7,adr=n(st.pk.adr)&&st.pk.adr>0?st.pk.adr:ytdAdr();
 for(var i=0;i<D;i++){
  var r=a[i],date=new Date(st.year,st.hm,i+1),out=isFinite(asof)?Math.max(0,Math.round((date-asof)/864e5)):0,has=n(r.otb)&&st.rooms>0;
  var pu=has&&n(r.prev)?r.otb-r.prev:null,proj=has?Math.min(st.rooms,Math.max(0,r.otb+(pu!=null&&out>0?pu/gap*out:0))):null,sig='';
  if(has&&pu!=null){if(pu<0)sig='Cancellations';else if(pu===0&&out>0&&r.otb<st.rooms)sig='No pickup';else if(pu>0)sig='Picking up'}
  R.push({i:i,otb:has?r.otb:null,prev:n(r.prev)?r.prev:null,pu:pu,out:out,occB:has?r.otb/st.rooms:null,proj:proj,occP:proj!=null?proj/st.rooms:null,rev:proj!=null&&adr!=null?proj*adr:null,sig:sig});
 }
 return R;
}
function pickB(){
 var D=dimH(),a=pkA(),p=st.pk,h='<h2>Booking pickup: '+HN[st.hm]+' '+st.year+'</h2><p class="note">Pickup is how many rooms were booked since your last snapshot. Enter rooms on the books today and on the books at an earlier snapshot. The projection assumes the same daily pickup continues until arrival.</p>';
 h+='<div class="ctl"><label>As-of date<input type="date" aria-label="As-of date" data-xs="pk" data-xf="asof" value="'+SMX.esc(p.asof)+'"></label><label>Earlier snapshot (days before)'+xin('pk',0,'gap',p.gap,'Earlier snapshot in days')+'</label><label>Forecast ADR (blank = year to date)'+xin('pk',0,'adr',p.adr,'Forecast ADR')+'</label></div>';
 h+='<div class="card cc" id="xch"></div><div class="scroll" style="margin-top:14px"><table><thead><tr><th>Day</th><th>On the books now</th><th>On the books earlier</th><th>Pickup</th><th>Days out</th><th>Occupancy on books</th><th>Projected rooms</th><th>Projected occupancy</th><th>Projected revenue</th><th>Signal</th></tr></thead><tbody>';
 for(var i=0;i<D;i++){
  h+='<tr><td>'+(i+1)+' '+DW[new Date(st.year,st.hm,i+1).getDay()]+'</td><td>'+xin('p',i,'otb',a[i].otb,'Day '+(i+1)+' rooms on the books now')+'</td><td>'+xin('p',i,'prev',a[i].prev,'Day '+(i+1)+' rooms on the books earlier')+'</td><td id="pu'+i+'"></td><td id="po'+i+'"></td><td id="pb'+i+'"></td><td id="pj'+i+'"></td><td id="pc'+i+'"></td><td id="pv'+i+'"></td><td id="ps'+i+'"></td></tr>';
 }
 h+='</tbody><tfoot><tr><td>Month</td><td id="q1"></td><td id="q2"></td><td id="q3"></td><td></td><td id="q4"></td><td id="q5"></td><td id="q6"></td><td id="q7"></td><td></td></tr></tfoot></table></div>';
 $('panel').innerHTML=h;
}
function pickU(){
 var R=pickRows(),v1=[],v2=[],l=[],t={o:0,p:0,pu:0,pj:0,rv:0,c:0};
 R.forEach(function(r,i){
  tp('pu'+i,r.pu==null?'–':(r.pu>0?'+':'')+r.pu,r.pu==null?'':(r.pu>0?'pos':(r.pu<0?'neg':'')));tp('po'+i,r.otb!=null?r.out:'–');tp('pb'+i,pct(r.occB));
  tp('pj'+i,r.proj!=null?Math.round(r.proj):'–');tp('pc'+i,pct(r.occP));tp('pv'+i,money(r.rev,0));
  chip('ps'+i,r.sig,r.sig==='Picking up');
  v1.push(r.otb);v2.push(r.proj!=null?Math.round(r.proj):null);l.push(String(i+1));
  if(r.otb!=null){t.o+=r.otb;t.pj+=r.proj;t.c++;if(r.prev!=null)t.p+=r.prev;if(r.pu!=null)t.pu+=r.pu;if(r.rev!=null)t.rv+=r.rev}
 });
 tp('q1',t.c?t.o:'–');tp('q2',t.c?t.p:'–');tp('q3',t.c?(t.pu>0?'+':'')+t.pu:'–');tp('q4',t.c?pct(t.o/(st.rooms*dimH())):'–');tp('q5',t.c?Math.round(t.pj):'–');tp('q6',t.c?pct(t.pj/(st.rooms*dimH())):'–');tp('q7',t.c?money(t.rv,0):'–');
 $('xch').innerHTML='<h3>Rooms on the books and projected</h3>'+SMX.grp({t:'Rooms on the books and projected by day',l:l,a:v1,b:v2,na:'On the books now',nb:'Projected'});
}

/* forecast */
function fcRows(){
 var t=totals('rev'),occ=div(t.sold,t.avail),adr=div(t.rev,t.sold),R=[],i;
 var oF=occ==null?null:Math.min(1,Math.max(0,occ+(st.fa.occ||0)/100)),aF=adr==null?null:adr*(1+(st.fa.adr||0)/100);
 for(i=0;i<12;i++){
  var r=row('rev',i),av=r.avail;
  if(['avail','sold','rev'].every(function(q){return n(r[q])}))R.push({m:i,type:'Actual',av:av,sold:r.sold,rev:r.rev});
  else if(oF!=null&&aF!=null&&n(av)&&av>0){var s=av*oF;R.push({m:i,type:'Forecast',av:av,sold:s,rev:s*aF})}
  else R.push({m:i,type:'',av:n(av)?av:null});
 }
 return R;
}
function fcTot(R){
 var t={av:0,sold:0,rev:0,c:0};
 R.forEach(function(r){if(r.type){t.av+=r.av;t.sold+=r.sold;t.rev+=r.rev;t.c++}});
 if(!t.c)return null;
 t.occ=div(t.sold,t.av);t.adr=div(t.rev,t.sold);t.rp=div(t.rev,t.av);return t;
}
function fcB(){
 var h='<h2>Forecast to year end</h2><p class="note">Months with actual numbers stay as entered. Empty months are forecast from your year-to-date occupancy and ADR. Use the two boxes to test a busier season or a rate change.</p>';
 h+='<div class="ctl"><label>Occupancy change (points)'+xin('fa',0,'occ',st.fa.occ,'Occupancy change in points')+'</label><label>ADR change (%)'+xin('fa',0,'adr',st.fa.adr,'ADR change in percent')+'</label></div>';
 h+='<div class="card cc" id="xch"></div><div class="scroll" style="margin-top:14px"><table style="min-width:640px"><thead><tr><th>Month</th><th>Basis</th><th>Rooms available</th><th>Rooms sold</th><th>Occupancy</th><th>ADR</th><th>Room revenue</th><th>RevPAR</th></tr></thead><tbody>';
 for(var i=0;i<12;i++)h+='<tr><td>'+MN[i]+'</td><td id="fb'+i+'"></td><td id="fa'+i+'"></td><td id="fs'+i+'"></td><td id="fo'+i+'"></td><td id="fd'+i+'"></td><td id="fr'+i+'"></td><td id="fv'+i+'"></td></tr>';
 h+='</tbody><tfoot><tr><td>Year end</td><td></td><td id="ft1"></td><td id="ft2"></td><td id="ft3"></td><td id="ft4"></td><td id="ft5"></td><td id="ft6"></td></tr></tfoot></table></div><p class="foot" id="fnote"></p>';
 $('panel').innerHTML=h;
}
function fcU(){
 var R=fcRows(),v=[];
 R.forEach(function(r,i){
  var ok=!!r.type;
  tp('fb'+i,r.type||'–');tp('fa'+i,r.av!=null?Math.round(r.av).toLocaleString('en-US'):'–');
  tp('fs'+i,ok?Math.round(r.sold).toLocaleString('en-US'):'–');tp('fo'+i,ok?pct(r.sold/r.av):'–');tp('fd'+i,ok&&r.sold>0?money(r.rev/r.sold,0):'–');tp('fr'+i,ok?money(r.rev,0):'–');tp('fv'+i,ok?money(r.rev/r.av,1):'–');
  v.push(ok?r.rev/r.av:null);
 });
 var t=fcTot(R);
 if(t){tp('ft1',Math.round(t.av).toLocaleString('en-US'));tp('ft2',Math.round(t.sold).toLocaleString('en-US'));tp('ft3',pct(t.occ));tp('ft4',money(t.adr,0));tp('ft5',money(t.rev,0));tp('ft6',money(t.rp,1))}
 var bt=totals('rev');
 tp('fnote',t&&n(bt.vb)&&bt.vb>0?'Budget revenue entered for months with actual data: '+money(bt.vb,0)+'. Year-end projection: '+money(t.rev,0)+'.':'');
 $('xch').innerHTML='<h3>RevPAR by month: actual and forecast</h3>'+SMX.bars({t:'RevPAR by month, actual and forecast',v:v,l:MN,tg:st.T.rp>0?st.T.rp:null,col:function(i){return R[i].type==='Actual'?'var(--bar)':'var(--ghost)'}})+SMX.lgd([['var(--bar)','Actual'],['var(--ghost)','Forecast']]);
}

/* profit */
function plData(){
 var t=totals('rev');if(!n(t.rev))return null;
 var oth=n(st.oth)?st.oth:0,exp=0,lines=[];
 st.d.bud.forEach(function(r,i){if(n(r.act)){exp+=r.act;lines.push([D[i],r.act])}});
 var tot=t.rev+oth,gop=tot-exp;
 return {room:t.rev,oth:oth,tot:tot,exp:exp,lines:lines,gop:gop,gm:tot>0?gop/tot:null,goppar:div(gop,t.avail),cpor:div(exp,t.sold),trevpar:div(tot,t.avail)};
}
function plB(){
 var h='<h2>Profit view</h2><p class="note">Room revenue comes from the Revenue tab and expenses from the Budget vs actual tab. Add other revenue (food and beverage, spa, events) for the same period. Use the same period everywhere: for example, year to date.</p>';
 h+='<div class="ctl"><label>Other revenue (same period)'+xin('oth',0,'oth',st.oth,'Other revenue')+'</label></div><div class="cgrid"><div class="card cc" id="xch"></div><div class="card" id="xk"></div></div><div id="xt" style="margin-top:14px"></div>';
 $('panel').innerHTML=h;
}
function plU(){
 var p=plData();
 if(!p){$('xch').innerHTML='<p class="empty">Add room revenue on the Revenue tab to see the profit view.</p>';$('xk').innerHTML='';$('xt').innerHTML='';return}
 $('xch').innerHTML='<h3>Where the money goes</h3>'+SMX.bars({t:'Revenue, expenses and gross operating profit',v:[p.room,p.oth,p.exp,Math.max(p.gop,0)],l:['Room revenue','Other revenue','Expenses','GOP'],col:function(i){return i===2?'var(--bar-low)':(i===3?'var(--good)':'var(--bar)')}});
 var k=[['Gross operating profit',money(p.gop,0),p.gop>=0?'Profit':'Loss',p.gop>=0],['GOP margin',pct(p.gm),null],['GOPPAR (GOP per available room)',money(p.goppar,1),null],['Cost per occupied room',money(p.cpor,1),null],['Total revenue per available room',money(p.trevpar,1),null]];
 $('xk').innerHTML='<h3>Key profit measures</h3>'+k.map(function(x){return '<p style="margin:0 0 10px"><span style="color:var(--muted);display:block;font-size:.82rem">'+x[0]+'</span><b style="font:700 1.4rem var(--head)">'+x[1]+'</b>'+(x[2]?' <span class="chip '+(x[3]?'good':'bad')+'" style="display:inline-block;font-size:.8rem;font-weight:600;border-radius:99px;padding:1px 10px;background:var(--'+(x[3]?'good':'bad')+'-bg);color:var(--'+(x[3]?'good':'bad')+')">'+x[2]+'</span>':'')+'</p>'}).join('');
 var h='<div class="scroll"><table style="min-width:420px"><thead><tr><th>Line</th><th>Amount</th><th>% of revenue</th></tr></thead><tbody>';
 var line=function(a,b,bold){return '<tr'+(bold?' style="font-weight:700"':'')+'><td>'+SMX.esc(a)+'</td><td>'+money(b,0)+'</td><td>'+(p.tot>0?pct(b/p.tot):'–')+'</td></tr>'};
 h+=line('Room revenue',p.room)+line('Other revenue',p.oth)+line('Total revenue',p.tot,1);
 p.lines.forEach(function(l){h+=line(l[0],l[1])});
 h+=line('Total expenses',p.exp,1)+line('Gross operating profit',p.gop,1)+'</tbody></table></div>';
 $('xt').innerHTML=h;
}

/* wiring */
var XV={day:[dayB,dayU],pick:[pickB,pickU],fcast:[fcB,fcU],pl:[plB,plU]};
function buildTabs(){
 var h='<button role="tab" type="button" data-k="ov" aria-selected="'+(cur==='ov')+'">Overview</button>';
 keys.forEach(function(k){h+='<button role="tab" type="button" data-k="'+k+'" aria-selected="'+(k===cur)+'">'+S[k].name+'</button>'});
 XT.forEach(function(t){h+='<button role="tab" type="button" data-k="'+t[0]+'" aria-selected="'+(t[0]===cur)+'">'+t[1]+'</button>'});
 $('tabs').innerHTML=h;
}
function show(){
 buildTabs();
 if(cur==='ov')overview();else if(XV[cur]){XV[cur][0]();XV[cur][1]()}else{buildTab();refreshTab()}
 SMX.relabel();
}
function refresh(){if(cur==='ov')overview();else if(XV[cur])XV[cur][1]();else refreshTab()}
$('panel').addEventListener('input',function(e){
 var el=e.target,sc=el.getAttribute('data-xs');if(!sc)return;
 var i=+el.getAttribute('data-xi'),f=el.getAttribute('data-xf'),pv=parseFloat(el.value),v=isFinite(pv)?pv:undefined;
 if(sc==='d')dd()[i][f]=v;
 else if(sc==='p')pkA()[i][f]=v;
 else if(sc==='pk'){if(f==='asof')st.pk.asof=el.value;else st.pk[f]=v}
 else if(sc==='fa')st.fa[f]=v||0;
 else if(sc==='oth')st.oth=v;
 save();XV[cur][1]();
});
$('panel').addEventListener('click',function(e){
 var b=e.target.closest('button[data-xa]');if(!b)return;
 var t=dayTot();
 if(!t.c){alert('Enter rooms sold and room revenue for at least one day first.');return}
 var r=st.d.rev[st.hm];r.sold=t.sold;r.rev=t.rev;r.ooo=t.ooo;save();cur='rev';show();
});

/* reports and files */
function gen(k){
 var s=S[k],t=totals(k),pf=function(o,v){return o[2]==='p'?p2(v):(o[2]==='s'?(v==null?'':v):r2(v))};
 var head=[k==='bud'?'Department':'Month'].concat(s.inp.map(function(p){return p[1]}),s.out.map(function(o){return o[0]+(o[2]==='p'?' %':'')})),rows=[];
 s.rows.forEach(function(nm,i){var r=row(k,i);rows.push([nm].concat(s.inp.map(function(p){return n(r[p[0]])?r[p[0]]:''}),s.out.map(function(o){return pf(o,o[1](r))})))});
 rows.push([k==='bud'?'Total':'Year to date'].concat(s.inp.map(function(p){return n(t[p[0]])?r2(t[p[0]]):''}),s.out.map(function(o){return pf(o,o[1](t))})));
 return {name:s.name,head:head,rows:rows};
}
function hbook(){
 var rv=O('rev'),bg=O('bud'),fd=O('food'),lb=O('labor'),hk=O('hk'),t=totals('rev'),pl=plData(),ft=fcTot(fcRows()),mr=row('rev',st.hm),mo=S.rev.out.map(function(o){return o[1](mr)});
 var rb=n(t.vr)&&t.vb>0?t.vr/t.vb:null;
 var sum=[['Report month',HN[st.hm]+' '+st.year],['Total rooms',st.rooms],['Currency',st.cur],
  ['Month: rooms sold',r2(mr.sold)],['Month: occupancy %',p2(mo[1])],['Month: ADR',r2(mo[2])],['Month: RevPAR',r2(mo[3])],
  ['Year to date: occupancy %',p2(rv[1])],['Year to date: ADR',r2(rv[2])],['Year to date: RevPAR',r2(rv[3])],['Target RevPAR',st.T.rp],
  ['Room revenue vs budget %',p2(rb)],['Expenses vs budget %',p2(bg[1])],['Food cost %',p2(fd[1])],['Labor %',p2(lb[0])],
  ['Housekeeping rooms per hour',r2(hk[0])],['Housekeeping cost per room',r2(hk[1])]];
 if(pl)sum.push(['Gross operating profit',r2(pl.gop)],['GOP margin %',p2(pl.gm)],['GOPPAR',r2(pl.goppar)],['Cost per occupied room',r2(pl.cpor)]);
 if(ft)sum.push(['Year-end projected RevPAR',r2(ft.rp)],['Year-end projected room revenue',r2(ft.rev)]);
 var D=dimH(),a=dd(),dr=[],i;
 for(i=0;i<D;i++){var r=a[i],k=dcalc(r);dr.push([st.year+'-'+('0'+(st.hm+1)).slice(-2)+'-'+('0'+(i+1)).slice(-2),DW[new Date(st.year,st.hm,i+1).getDay()],n(r.ooo)?r.ooo:'',n(r.sold)?r.sold:'',n(r.rev)?r.rev:'',k.av!=null?k.av:'',p2(k.occ),r2(k.adr),r2(k.rp)])}
 var pr=pickRows().map(function(r){return [st.year+'-'+('0'+(st.hm+1)).slice(-2)+'-'+('0'+(r.i+1)).slice(-2),r.otb==null?'':r.otb,r.prev==null?'':r.prev,r.pu==null?'':r.pu,r.otb==null?'':r.out,p2(r.occB),r.proj==null?'':Math.round(r.proj),p2(r.occP),r2(r.rev),r.sig]});
 var fr=fcRows().map(function(r){var ok=!!r.type;return [MN[r.m],r.type,r.av!=null?Math.round(r.av):'',ok?Math.round(r.sold):'',ok?p2(r.sold/r.av):'',ok&&r.sold>0?r2(r.rev/r.sold):'',ok?r2(r.rev):'',ok?r2(r.rev/r.av):'']});
 var pls=[];
 if(pl){pls.push(['Room revenue',r2(pl.room),p2(pl.room/pl.tot)],['Other revenue',r2(pl.oth),p2(pl.oth/pl.tot)],['Total revenue',r2(pl.tot),100]);pl.lines.forEach(function(l){pls.push([l[0],r2(l[1]),p2(l[1]/pl.tot)])});pls.push(['Total expenses',r2(pl.exp),p2(pl.exp/pl.tot)],['Gross operating profit',r2(pl.gop),p2(pl.gm)])}
 return {title:'StayMetric Hotel Report',subtitle:HN[st.hm]+' '+st.year+'  |  '+st.rooms+' rooms  |  generated '+new Date().toLocaleDateString('en-GB'),sheets:[
  {name:'Summary',head:['Measure','Value'],rows:sum},
  gen('rev'),
  {name:'Daily',head:['Date','Weekday','Rooms out of order','Rooms sold','Room revenue','Rooms available','Occupancy %','ADR','RevPAR'],rows:dr},
  {name:'Pickup',head:['Date','On the books now','On the books earlier','Pickup','Days out','Occupancy on books %','Projected rooms','Projected occupancy %','Projected revenue','Signal'],rows:pr},
  {name:'Forecast',head:['Month','Basis','Rooms available','Rooms sold','Occupancy %','ADR','Room revenue','RevPAR'],rows:fr},
  {name:'Profit',head:['Line','Amount','% of revenue'],rows:pls},
  gen('bud'),gen('food'),gen('labor'),gen('hk')]};
}
function pDate(s){var d=SMX.parseDate(s);return d&&d[1]>=1&&d[1]<=12&&d[2]>=1&&d[2]<=31?d:null}
function importH(rows){
 var c=0,bad=0,last=null;
 rows.forEach(function(o){
  var d=pDate(o.date),sold=SMX.parseNum(o.rooms_sold),rev=SMX.parseNum(o.room_revenue);
  if(!d||(sold===undefined&&rev===undefined)){bad++;return}
  var k=d[0]+'-'+d[1];if(!st.daily[k])st.daily[k]=[];while(st.daily[k].length<31)st.daily[k].push({});
  st.daily[k][d[2]-1]={sold:sold,rev:rev,ooo:SMX.parseNum(o.rooms_out_of_order)};c++;last=d;
 });
 if(!c)return {ok:false,text:'No rows could be imported. Use the columns date, rooms_sold, room_revenue (and optionally rooms_out_of_order), with dates like 2026-06-15.'};
 st.year=last[0];st.hm=last[1]-1;save();setInputs();$('hm').value=st.hm;
 return {ok:true,text:'Imported '+c+' day'+(c>1?'s':'')+(bad?' ('+bad+' row'+(bad>1?'s':'')+' skipped)':'')+'. Showing '+HN[st.hm]+' '+st.year+' on the Daily tab.'};
}
function initX(){
 var set=document.querySelector('.set'),lab=document.createElement('label');
 lab.innerHTML='Month (daily data and reports)<select id="hm" aria-label="Month for daily data and reports"></select>';set.appendChild(lab);
 var sel=$('hm');HN.forEach(function(m,i){var o=document.createElement('option');o.value=i;o.textContent=m;sel.appendChild(o)});sel.value=st.hm;
 sel.addEventListener('change',function(){st.hm=+this.value;save();if(XV[cur])show();else SMX.relabel()});
 SMX.mount({kind:'hotel',book:hbook,base:function(){return 'StayMetric_Hotel_'+st.year+'-'+('0'+(st.hm+1)).slice(-2)},label:function(){return HN[st.hm]+' '+st.year},
  hint:'Columns: date, rooms_sold, room_revenue, rooms_out_of_order (optional). Dates like 2026-06-15. One row per day; several months can be in one file.',
  template:function(){var y=st.year,m=('0'+(st.hm+1)).slice(-2);return {head:['date','rooms_sold','room_revenue','rooms_out_of_order'],rows:[[y+'-'+m+'-01',32,4100,0],[y+'-'+m+'-02',35,4480,0],[y+'-'+m+'-03',38,4950,1]]}},
  importCSV:importH,refresh:function(){show()},backup:function(){return st},valid:function(o){return !!(o&&o.d&&o.T&&o.d.rev&&o.d.rev.length===12)},
  restore:function(o){st=o;ensure();save();setInputs();$('hm').value=st.hm;show()}});
}

load();setInputs();initX();show();
}
