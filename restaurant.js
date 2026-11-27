import SMX from './smx.js';

/* Restaurant tracker logic. Mounted by TrackerHost into the markup above. Data is kept in localStorage. */
export function mountRestaurant(){
var $=function(id){return document.getElementById(id)};
var n=function(v){return typeof v==='number'&&isFinite(v)};
var div=function(a,b){return n(a)&&n(b)&&b>0?a/b:null};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var KEY='staymetric-restaurant-v1',st,cur='ov';
var EXP=['Labor','Utilities','Rent','Marketing','Maintenance','Other'];
var DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var TABS=[['ov','Overview'],['days','Daily sales'],['rec','Recipes'],['menu','Menu profit'],['inv','Inventory'],['cost','Costs and budget']];
var ACT={Star:'Keep and promote',Plowhorse:'Raise price or trim cost',Puzzle:'Promote or reposition',Dog:'Rework or remove'};

/* ---------- state ---------- */
function ymNow(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)}
function ymP(){var p=st.ym.split('-');return [+p[0],+p[1]]}
function dim(){var p=ymP();return new Date(p[0],p[1],0).getDate()}
function dow(i){var p=ymP();return new Date(p[0],p[1]-1,i+1).getDay()}
function newMonth(){
 var m={days:[],inv:[],units:{},exp:EXP.map(function(){return {}})};
 var ks=Object.keys(st.months).filter(function(k){return k<st.ym}).sort();
 if(ks.length){m.inv=st.months[ks[ks.length-1]].inv.map(function(it){return {n:it.n,u:it.u,cost:it.cost,par:it.par,open:n(it.close)?it.close:undefined}})}
 return m;
}
function M(){
 if(!st.months[st.ym])st.months[st.ym]=newMonth();
 var m=st.months[st.ym];while(m.days.length<31)m.days.push({});return m;
}
function fresh(){st={cur:'$',ym:ymNow(),T:{food:30,labor:30},recipes:[],months:{}}}
function example(){
 var keep=st.cur,ym=st.ym;
 st={cur:keep,ym:ym,T:{food:30,labor:30},recipes:[],months:{}};
 st.recipes=[
  {name:'Grilled chicken plate',price:14,yield:1,lines:[{n:'Chicken breast (kg)',q:.25,c:6.5},{n:'Rice (kg)',q:.15,c:1.8},{n:'Vegetables (kg)',q:.12,c:2.5},{n:'Sauce and oil',q:1,c:.45}]},
  {name:'Beef burger',price:11,yield:1,lines:[{n:'Beef patty (kg)',q:.18,c:12},{n:'Bun',q:1,c:.45},{n:'Cheese and toppings',q:1,c:.7},{n:'Fries (kg)',q:.2,c:2.2}]},
  {name:'Creamy pasta',price:12,yield:1,lines:[{n:'Pasta (kg)',q:.12,c:2.4},{n:'Cream and dairy (l)',q:.1,c:3.2},{n:'Chicken (kg)',q:.1,c:6.5},{n:'Seasoning',q:1,c:.3}]},
  {name:'Ribeye steak',price:26,yield:1,lines:[{n:'Steak (kg)',q:.3,c:28},{n:'Potato (kg)',q:.25,c:1.2},{n:'Vegetables (kg)',q:.12,c:2.5},{n:'Butter and sauce',q:1,c:.9}]},
  {name:'Caesar salad',price:9,yield:1,lines:[{n:'Lettuce (kg)',q:.15,c:2},{n:'Chicken (kg)',q:.08,c:6.5},{n:'Dressing and croutons',q:1,c:.8}]},
  {name:'Chocolate dessert',price:6,yield:1,lines:[{n:'Chocolate (kg)',q:.06,c:14},{n:'Cream (l)',q:.05,c:3.2},{n:'Other ingredients',q:1,c:.5}]}
 ];
 var m=M(),D=dim(),lim=Math.min(D,Math.max(10,Math.min(22,new Date().getDate())));
 for(var i=0;i<lim;i++){
  var w=dow(i),base=(w===5||w===6)?820:(w===0?600:430),f=Math.round(base+((i*53)%120)-40),b=Math.round(f*.32);
  m.days[i]={f:f,b:b,c:Math.round((f+b)/19)};
 }
 [260,310,190,90,120,150].forEach(function(u,i){m.units[i]=u});
 [['Chicken','kg',30,130,28,6.5,25],['Beef and steak','kg',20,85,22,14,18],['Rice','kg',40,60,38,1.8,30],['Vegetables','kg',25,180,20,2.5,25],['Dairy','l',20,90,24,3.2,20],['Cooking oil','l',15,30,14,2.5,10],['Coffee and juices','unit',30,120,35,4,25],['Bakery and dry goods','unit',20,75,22,4,15]].forEach(function(x){
  m.inv.push({n:x[0],u:x[1],open:x[2],pur:x[3],close:x[4],cost:x[5],par:x[6]})});
 [[8000,5300],[1500,1100],[3500,2600],[600,520],[500,430],[700,520]].forEach(function(x,i){m.exp[i]={bud:x[0],act:x[1]}});
 m.bs=25000;
}
function load(){
 fresh();example();
 try{var s=localStorage.getItem(KEY);if(s){var o=JSON.parse(s);if(o&&o.months&&o.recipes&&o.T)st=o}}catch(e){}
 if(!st.ym)st.ym=ymNow();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}

/* ---------- calculations ---------- */
function money(v,d){
 if(!n(v))return '–';
 var c=st.cur||'',sp=/[A-Za-z]$/.test(c)?' ':'';
 return c+sp+v.toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
}
function pct(v,d){return n(v)?(v*100).toFixed(d==null?1:d)+'%':'–'}
var bad=function(s){return /Over|Above|Below|Behind|Dog/.test(s)};
var cls=function(s){return s==='Plowhorse'||s==='Puzzle'?'neu':(bad(s)?'bad':'good')};
function stats(){
 var m=M(),D=dim(),s={tot:0,fo:0,be:0,cov:0,cnt:0,last:-1,vals:[],fc:[],D:D},w={},wc={},i;
 for(i=0;i<D;i++){
  var d=m.days[i],t=(n(d.f)||n(d.b))?(n(d.f)?d.f:0)+(n(d.b)?d.b:0):null;
  s.vals.push(t);
  if(t!=null){s.tot+=t;s.fo+=n(d.f)?d.f:0;s.be+=n(d.b)?d.b:0;s.cnt++;s.last=i;var k=dow(i);w[k]=(w[k]||0)+t;wc[k]=(wc[k]||0)+1}
  if(n(d.c))s.cov+=d.c;
 }
 var avg=s.cnt?s.tot/s.cnt:0;s.proj=s.tot;
 for(i=s.last+1;i<D;i++){var k2=dow(i);s.fc[i]=wc[k2]?w[k2]/wc[k2]:avg;s.proj+=s.fc[i]}
 return s;
}
function iu(it){return n(it.open)&&n(it.pur)&&n(it.close)?it.open+it.pur-it.close:null}
function rc(r){
 var sum=0,has=false,y=n(r.yield)&&r.yield>0?r.yield:1;
 (r.lines||[]).forEach(function(l){if(n(l.q)&&n(l.c)){sum+=l.q*l.c;has=true}});
 var cost=has?sum/y:null;
 return {cost:cost,pct:n(r.price)&&r.price>0?div(cost,r.price):null,margin:n(r.price)&&cost!=null?r.price-cost:null};
}
function menu(){
 var m=M(),L=[],tu=0,tm=0,tc=0,tr=0;
 st.recipes.forEach(function(r,i){
  var c=rc(r),u=m.units[i];
  if(!(n(r.price)&&r.price>0)||c.cost==null)return;
  var it={i:i,name:r.name,price:r.price,cost:c.cost,margin:r.price-c.cost,u:n(u)&&u>0?u:null};
  L.push(it);
  if(it.u){tu+=it.u;tm+=it.margin*it.u;tc+=it.cost*it.u;tr+=it.price*it.u}
 });
 var sel=L.filter(function(x){return x.u}),avgM=tu>0?tm/tu:null,thr=sel.length?0.7/sel.length:null;
 sel.forEach(function(x){x.pop=x.u/tu;x.cls=x.margin>=avgM?(x.pop>=thr?'Star':'Puzzle'):(x.pop>=thr?'Plowhorse':'Dog')});
 return {L:L,sel:sel,avgM:avgM,thr:thr,tu:tu,theo:tr>0?tc/tr:null};
}
function agg(){
 var s=stats(),m=M(),a={s:s,inv:0,pur:0,val:0,low:0,hasInv:false},oth=0;
 m.inv.forEach(function(it){
  var u=iu(it);
  if(u!=null&&n(it.cost)){a.inv+=u*it.cost;a.hasInv=true}
  if(n(it.pur)&&n(it.cost))a.pur+=it.pur*it.cost;
  if(n(it.close)&&n(it.cost))a.val+=it.close*it.cost;
  if(n(it.close)&&n(it.par)&&it.close<it.par)a.low++;
 });
 m.exp.forEach(function(e,i){if(i>0&&n(e.act))oth+=e.act});
 a.lab=n(m.exp[0].act)?m.exp[0].act:null;a.oth=oth;
 a.food=a.hasInv?div(a.inv,s.tot):null;
 a.labp=div(a.lab,s.tot);
 a.prime=a.food!=null&&a.labp!=null?a.food+a.labp:null;
 a.profit=s.tot>0&&a.hasInv?s.tot-a.inv-(a.lab||0)-oth:null;
 a.pm=a.profit!=null?a.profit/s.tot:null;
 a.mi=menu();
 a.el=s.last>=0?(s.last+1)/s.D:0;
 return a;
}
var vs=function(p,t){return p==null?null:(p*100>t?'Above target':'On target')};

/* ---------- charts ---------- */
function ax(v,rng){
 if(rng<8)return (Math.round(v*10)/10)+'';
 return Math.abs(v)>=1000?(Math.round(v/100)/10)+'k':Math.round(v)+'';
}
function bars(o){
 var vals=o.v.filter(n);
 if(!vals.length)return '<p class="empty">Add numbers to see this chart.</p>';
 var W=520,H=230,pl=42,pr=8,pt=22,pb=34,hi=Math.max.apply(null,vals)*1.15||1,i;
 var Y=function(x){return pt+(H-pt-pb)*(1-x/hi)},cnt=o.l.length,bw=(W-pl-pr)/cnt;
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.t)+'">';
 for(i=0;i<=4;i++){var g=hi*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(g)+4)+'" text-anchor="end" font-size="10.5" fill="var(--muted)">'+ax(g,hi)+'</text>'}
 for(i=0;i<cnt;i++){
  var cx=pl+bw*i+bw/2,v=o.v[i];
  s+='<text x="'+cx+'" y="'+(H-pb+14)+'" text-anchor="middle" font-size="'+(cnt>12?8.5:10.5)+'" fill="var(--muted)">'+esc(o.l[i])+'</text>';
  if(!n(v))continue;
  var y=Y(v);
  s+='<rect x="'+(cx-bw*.36)+'" y="'+y+'" width="'+bw*.72+'" height="'+(Y(0)-y)+'" rx="2" fill="'+(o.col?o.col(i):'var(--bar)')+'"/>';
  if(!o.nolab)s+='<text x="'+cx+'" y="'+(y-5)+'" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink)">'+ax(v,hi)+'</text>';
 }
 return s+'</svg>';
}
function grp(lbl,bud,act){
 var idx=[],i,mx=0;
 for(i=0;i<lbl.length;i++)if(n(bud[i])||n(act[i])){idx.push(i);mx=Math.max(mx,bud[i]||0,act[i]||0)}
 if(!idx.length)return '<p class="empty">Add numbers to see this chart.</p>';
 mx*=1.12;
 var W=520,H=230,pl=42,pr=10,pt=20,pb=28,Y=function(x){return pt+(H-pt-pb)*(1-x/mx)},bw=(W-pl-pr)/idx.length;
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Budget to date versus actual">';
 for(i=0;i<=4;i++){var g=mx*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(g)+4)+'" text-anchor="end" font-size="10.5" fill="var(--muted)">'+ax(g,mx)+'</text>'}
 idx.forEach(function(j,q){
  var cx=pl+bw*q+bw/2,w=Math.min(bw*.32,26);
  s+='<text x="'+cx+'" y="'+(H-8)+'" text-anchor="middle" font-size="10.5" fill="var(--muted)">'+esc(lbl[j])+'</text>';
  if(n(bud[j]))s+='<rect x="'+(cx-w-1)+'" y="'+Y(bud[j])+'" width="'+w+'" height="'+(Y(0)-Y(bud[j]))+'" rx="2" fill="var(--ghost)"/>';
  if(n(act[j])){var over=n(bud[j])&&act[j]>bud[j];s+='<rect x="'+(cx+1)+'" y="'+Y(act[j])+'" width="'+w+'" height="'+(Y(0)-Y(act[j]))+'" rx="2" fill="'+(over?'var(--bar-low)':'var(--bar)')+'"/>'}
 });
 return s+'</svg><div class="lg"><span><i style="background:var(--ghost)"></i>Budget to date</span><span><i style="background:var(--bar)"></i>Actual, within budget</span><span><i style="background:var(--bar-low)"></i>Actual, over budget</span></div>';
}
function scatter(mi){
 var P=mi.sel;
 if(P.length<2)return '<p class="empty">Enter units sold for at least two dishes to see the menu chart.</p>';
 var W=520,H=300,pl=46,pr=16,pt=18,pb=34,i,xm=0,ym=0,yn=0;
 P.forEach(function(p){xm=Math.max(xm,p.pop);ym=Math.max(ym,p.margin);yn=Math.min(yn,p.margin)});
 xm*=1.2;ym*=1.15;
 var X=function(v){return pl+(W-pl-pr)*v/xm},Y=function(v){return pt+(H-pt-pb)*(1-(v-yn)/(ym-yn))};
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Menu engineering chart: popularity against margin per dish">';
 for(i=0;i<=4;i++){var g=yn+(ym-yn)*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(g)+4)+'" text-anchor="end" font-size="10.5" fill="var(--muted)">'+ax(g,ym-yn)+'</text>'}
 s+='<line x1="'+X(mi.thr)+'" x2="'+X(mi.thr)+'" y1="'+pt+'" y2="'+(H-pb)+'" stroke="var(--ink)" stroke-dasharray="5 5"/>';
 s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(mi.avgM)+'" y2="'+Y(mi.avgM)+'" stroke="var(--ink)" stroke-dasharray="5 5"/>';
 s+='<text x="'+(W-pr-4)+'" y="'+(pt+12)+'" text-anchor="end" font-size="11" fill="var(--muted)">Stars</text><text x="'+(pl+6)+'" y="'+(pt+12)+'" font-size="11" fill="var(--muted)">Puzzles</text><text x="'+(W-pr-4)+'" y="'+(H-pb-6)+'" text-anchor="end" font-size="11" fill="var(--muted)">Plowhorses</text><text x="'+(pl+6)+'" y="'+(H-pb-6)+'" font-size="11" fill="var(--muted)">Dogs</text>';
 var colr={Star:'var(--good)',Plowhorse:'var(--brass)',Puzzle:'var(--bar)',Dog:'var(--bad)'};
 P.forEach(function(p){
  var cx=X(p.pop),cy=Y(p.margin),right=cx>W-110;
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="6" fill="'+colr[p.cls]+'"/><text x="'+(right?cx-10:cx+10)+'" y="'+(cy+4)+'" text-anchor="'+(right?'end':'start')+'" font-size="10.5" fill="var(--ink)">'+esc(String(p.name).slice(0,16))+'</text>';
 });
 s+='<text x="'+((pl+W-pr)/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="10.5" fill="var(--muted)">Popularity (share of units sold) →</text>';
 return s+'</svg><div class="lg"><span>Vertical: margin per dish (price minus ingredient cost)</span><span>Dashed lines: popularity threshold and average margin</span></div>';
}
function salesChart(a){
 var s=a.s,v=[],l=[],i;
 for(i=0;i<s.D;i++){v.push(s.vals[i]!=null?s.vals[i]:(s.fc[i]!=null?s.fc[i]:null));l.push(String(i+1))}
 return bars({t:'Daily sales and forecast',v:v,l:l,nolab:true,col:function(i){return s.vals[i]!=null?'var(--bar)':'var(--ghost)'}})+
  '<div class="lg"><span><i style="background:var(--bar)"></i>Actual</span><span><i style="background:var(--ghost)"></i>Forecast (weekday pattern)</span></div>';
}
function invChart(){
 var m=M(),v=[],l=[];
 m.inv.forEach(function(it){var u=iu(it);v.push(u!=null&&n(it.cost)?u*it.cost:null);l.push(String(it.n||'').slice(0,9))});
 return bars({t:'Ingredient cost used by item',v:v,l:l,col:function(){return 'var(--bar)'}});
}
function expChart(a){
 var m=M(),b=[],c=[];
 m.exp.forEach(function(e){b.push(n(e.bud)?e.bud*a.el:undefined);c.push(e.act)});
 return grp(EXP,b,c);
}
function card(t,h){return '<div class="card cc"><h3>'+t+'</h3>'+h+'</div>'}

/* ---------- inputs ---------- */
function ni(sc,i,f,val,lab,x){return '<input type="number" step="any" inputmode="decimal" aria-label="'+esc(lab)+'" data-s="'+sc+'" data-i="'+i+'" data-f="'+f+'"'+(x||'')+' value="'+(n(val)?val:'')+'">'}
function ti(sc,i,f,val,lab,x){return '<input class="t" type="text" aria-label="'+esc(lab)+'" data-t="1" data-s="'+sc+'" data-i="'+i+'" data-f="'+f+'"'+(x||'')+' value="'+esc(val)+'">'}
function put(id,txt,k){var e=$(id);if(!e)return;e.textContent=txt;if(k!==undefined)e.className=k}
function badge(id,t){var e=$(id);if(!e)return;e.className='s';e.innerHTML=t?'<span class="'+cls(t)+'">'+t+'</span>':''}

/* ---------- overview ---------- */
function ov(){
 var a=agg(),s=a.s,m=M(),h='',mi=a.mi;
 var sb=n(m.bs)&&m.bs>0?m.bs:null,pace=sb&&s.cnt?s.proj/sb:null;
 h+='<div class="hero"><div class="card big"><small>Sales so far this month</small><b>'+money(s.tot,0)+'</b>';
 if(s.cnt){
  h+='<span class="chip neu">Projected month end: '+money(s.proj,0)+'</span>';
  if(pace!=null)h+='<span class="chip '+(pace>=1?'good':'bad')+'">'+(pace>=1?'On pace for ':'Pacing at ')+pct(pace,0)+' of budget</span>';
  h+='<p class="sub">'+s.cnt+' day'+(s.cnt>1?'s':'')+' of sales entered. The forecast repeats your average for each weekday'+(s.cnt<7?' (add more days for a steadier forecast)':'')+'.</p>';
 }else h+='<p class="sub">Enter your daily sales on the Daily sales tab.</p>';
 h+='</div><div class="card"><h3>Where each '+esc(st.cur||'currency')+' of sales goes</h3>';
 if(a.profit!=null){
  var f=a.inv/s.tot,l=(a.lab||0)/s.tot,o=a.oth/s.tot,p=Math.max(a.profit/s.tot,0),tt=f+l+o+p;
  var seg=function(v,c,t){return '<span style="width:'+(v/tt*100)+'%;background:'+c+'">'+(v/tt>.1?Math.round(v*100)+'%':'')+'</span>'};
  h+='<div class="stack" role="img" aria-label="Split of sales into food cost, labor, other costs and profit">'+seg(f,'var(--bar)')+seg(l,'var(--brass)')+seg(o,'var(--ghost)')+(p>0?seg(p,'var(--good)'):'')+'</div>';
  h+='<div class="keys"><span><i style="background:var(--bar)"></i>Food and drink <b>'+pct(f)+'</b></span><span><i style="background:var(--brass)"></i>Labor <b>'+pct(l)+'</b></span><span><i style="background:var(--ghost)"></i>Other costs <b>'+pct(o)+'</b></span><span><i style="background:var(--good)"></i>Profit <b>'+pct(a.pm)+'</b></span></div>';
  if(a.profit<0)h+='<p class="sub"><span class="chip bad">Operating loss of '+money(-a.profit,0)+' so far</span></p>';
 }else h+='<p class="sub">Add sales, inventory and costs to see the split.</p>';
 h+='</div></div>';
 var theoGap=a.food!=null&&mi.theo!=null?a.food-mi.theo:null;
 var K=[
  ['Average spend per guest',s.cov>0?money(s.tot/s.cov,2):'–',null,s.cov>0?s.cov.toLocaleString('en-US')+' guests':''],
  ['Food and drink cost %',pct(a.food),vs(a.food,st.T.food),'Target '+st.T.food+'%'],
  ['Cost % from recipes',pct(mi.theo),null,theoGap!=null?(theoGap>0.02?'Actual is '+pct(theoGap)+' higher: check waste and portions':(theoGap<-0.02?'Actual is '+pct(-theoGap)+' lower: check that stock counts are complete':'Actual and recipe cost are close')):'Add units sold on Menu profit'],
  ['Labor %',pct(a.labp),vs(a.labp,st.T.labor),'Target '+st.T.labor+'%'],
  ['Prime cost %',pct(a.prime),a.prime==null?null:vs(a.prime,st.T.food+st.T.labor),'Food plus labor, target '+(st.T.food+st.T.labor)+'%'],
  ['Operating profit so far',money(a.profit,0),null,a.pm!=null?pct(a.pm)+' of sales':''],
  ['Stock value',money(a.val,0),null,a.low?'':'All items above par'],
  ['Low stock items',String(a.low),a.low?'Below par':null,'Below the par level you set']
 ];
 h+='<div class="kpis">';
 K.forEach(function(x){h+='<div class="k"><small>'+x[0]+'</small><b>'+x[1]+'</b>'+(x[2]?'<span class="chip '+(bad(x[2])?'bad':'good')+'">'+x[2]+'</span> ':'')+(x[3]?'<i>'+x[3]+'</i>':'')+'</div>'});
 h+='</div><div class="cgrid">'+card('Daily sales and forecast',salesChart(a))+card('Menu engineering',scatter(mi))+card('Budget to date vs actual costs',expChart(a))+card('Ingredient cost used by item',invChart())+'</div>';
 $('panel').innerHTML=h;
}

/* ---------- daily sales ---------- */
function daysBuild(){
 var m=M(),D=dim(),p=ymP(),h='<h2>Daily sales</h2><p class="note">Enter food sales, beverage sales and guests for each day. Leave future days empty and the tracker forecasts them from your weekday pattern.</p><div class="cgrid" id="ch"></div><div class="scroll"><table><thead><tr><th>Day</th><th>Food sales</th><th>Beverage sales</th><th>Guests</th><th>Total sales</th><th>Per guest</th><th>Forecast</th></tr></thead><tbody>';
 for(var i=0;i<D;i++){
  h+='<tr><td>'+(i+1)+' '+DOW[dow(i)]+'</td><td>'+ni('day',i,'f',m.days[i].f,'Day '+(i+1)+' food sales')+'</td><td>'+ni('day',i,'b',m.days[i].b,'Day '+(i+1)+' beverage sales')+'</td><td>'+ni('day',i,'c',m.days[i].c,'Day '+(i+1)+' guests')+'</td><td id="dt'+i+'"></td><td id="dp'+i+'"></td><td id="df'+i+'" class="fc"></td></tr>';
 }
 h+='</tbody><tfoot><tr><td>Total</td><td id="tf"></td><td id="tb"></td><td id="tc"></td><td id="tt"></td><td id="tp"></td><td id="tj"></td></tr></tfoot></table></div>';
 $('panel').innerHTML=h;
}
function daysUpd(){
 var a=agg(),s=a.s,m=M();
 for(var i=0;i<s.D;i++){
  var d=m.days[i],t=s.vals[i];
  put('dt'+i,t!=null?money(t,0):'–');
  put('dp'+i,t!=null&&n(d.c)&&d.c>0?money(t/d.c,2):'–');
  put('df'+i,s.fc[i]!=null?money(s.fc[i],0):'');
 }
 put('tf',money(s.fo,0));put('tb',money(s.be,0));put('tc',s.cov?s.cov.toLocaleString('en-US'):'–');put('tt',money(s.tot,0));
 put('tp',s.cov>0?money(s.tot/s.cov,2):'–');put('tj',s.cnt?'Month end: '+money(s.proj,0):'');
 $('ch').innerHTML=card('Daily sales and forecast',salesChart(a));
}

/* ---------- recipes ---------- */
function recBuild(){
 var h='<h2>Recipe costing</h2><p class="note">List each ingredient with the quantity used and its cost per unit. If one batch makes several portions, set Portions. Cost per portion and food cost % calculate for you.</p>';
 st.recipes.forEach(function(r,ri){
  h+='<div class="card dish"><div class="hd"><label>Dish name'+ti('rc',ri,'name',r.name,'Dish name')+'</label><label>Selling price'+ni('rc',ri,'price',r.price,'Selling price','')+'</label><label>Portions made'+ni('rc',ri,'yield',r.yield,'Portions made','')+'</label>'+
   '<div class="res"><span>Cost per portion<b id="rcost'+ri+'"></b></span><span>Food cost %<b id="rpct'+ri+'"></b></span><span>Margin<b id="rmar'+ri+'"></b></span></div></div>'+
   '<div class="scroll"><table style="min-width:520px"><thead><tr><th>Ingredient</th><th>Quantity</th><th>Cost per unit</th><th>Line cost</th><th></th></tr></thead><tbody>';
  (r.lines||[]).forEach(function(l,li){
   h+='<tr><td>'+ti('rl',li,'n',l.n,'Ingredient name',' data-r="'+ri+'"')+'</td><td>'+ni('rl',li,'q',l.q,'Quantity',' data-r="'+ri+'"')+'</td><td>'+ni('rl',li,'c',l.c,'Cost per unit',' data-r="'+ri+'"')+'</td><td id="rlc'+ri+'-'+li+'"></td><td><button class="btn sm x" type="button" data-a="delLine" data-r="'+ri+'" data-i="'+li+'" aria-label="Remove ingredient">Remove</button></td></tr>';
  });
  h+='</tbody></table></div><button class="btn sm" type="button" data-a="addLine" data-r="'+ri+'">Add ingredient</button> <button class="btn sm x" type="button" data-a="delDish" data-r="'+ri+'">Delete dish</button></div>';
 });
 h+='<button class="btn sm" type="button" data-a="addDish">Add dish</button>';
 $('panel').innerHTML=h;
}
function recUpd(){
 st.recipes.forEach(function(r,ri){
  var c=rc(r);
  put('rcost'+ri,money(c.cost,2));put('rpct'+ri,pct(c.pct));put('rmar'+ri,money(c.margin,2));
  (r.lines||[]).forEach(function(l,li){put('rlc'+ri+'-'+li,n(l.q)&&n(l.c)?money(l.q*l.c,2):'–')});
 });
}

/* ---------- menu profit ---------- */
function menuBuild(){
 var h='<h2>Menu profitability</h2><p class="note">Enter how many of each dish you sold this month. Dishes are grouped by popularity and margin: Stars sell well and earn well, Plowhorses sell well but earn little, Puzzles earn well but sell slowly, Dogs do neither.</p><div class="cgrid" id="ch"></div><div class="scroll"><table><thead><tr><th>Dish</th><th>Price</th><th>Cost per portion</th><th>Food cost %</th><th>Margin</th><th>Units sold</th><th>Share of sales</th><th>Group</th><th>Suggested action</th></tr></thead><tbody>';
 var m=M();
 st.recipes.forEach(function(r,i){
  h+='<tr><td>'+esc(r.name)+'</td><td id="mp'+i+'"></td><td id="mc'+i+'"></td><td id="mf'+i+'"></td><td id="mm'+i+'"></td><td>'+ni('units',i,'u',m.units[i],esc(r.name)+' units sold')+'</td><td id="ms'+i+'"></td><td id="mg'+i+'"></td><td id="ma'+i+'" style="text-align:left"></td></tr>';
 });
 h+='</tbody><tfoot><tr><td>Menu total</td><td></td><td></td><td id="mt1"></td><td id="mt2"></td><td id="mt3"></td><td></td><td></td><td></td></tr></tfoot></table></div><p class="foot">Food cost % here comes from your recipes (the theoretical cost). Compare it with the actual food cost on the Overview tab: a big gap usually means waste, over-portioning or unrecorded stock.</p>';
 $('panel').innerHTML=h;
}
function menuUpd(){
 var mi=menu(),m=M();
 st.recipes.forEach(function(r,i){
  var c=rc(r),x=null;mi.L.forEach(function(y){if(y.i===i)x=y});
  put('mp'+i,n(r.price)?money(r.price,2):'–');put('mc'+i,money(c.cost,2));put('mf'+i,pct(c.pct));put('mm'+i,money(c.margin,2));
  put('ms'+i,x&&x.pop!=null?pct(x.pop):'–');
  badge('mg'+i,x&&x.cls);
  put('ma'+i,x&&x.cls?ACT[x.cls]:'');
 });
 put('mt1',pct(mi.theo));put('mt2',mi.avgM!=null?money(mi.avgM,2)+' avg':'–');put('mt3',mi.tu?mi.tu.toLocaleString('en-US'):'–');
 $('ch').innerHTML=card('Menu engineering',scatter(mi));
}

/* ---------- inventory ---------- */
function invBuild(){
 var m=M(),h='<h2>Inventory and purchasing</h2><p class="note">Enter opening stock, purchases and closing stock for the month. Usage = opening + purchases − closing. A new month starts with the previous month\u2019s closing stock as opening stock. Set a par level to get low-stock warnings.</p><div class="cgrid" id="ch"></div><div class="scroll"><table style="min-width:960px"><thead><tr><th>Item</th><th>Unit</th><th>Opening</th><th>Purchased</th><th>Closing</th><th>Cost per unit</th><th>Par level</th><th>Used</th><th>Cost used</th><th>Purchases value</th><th>Stock value</th><th>Stock</th><th></th></tr></thead><tbody>';
 m.inv.forEach(function(it,i){
  h+='<tr><td>'+ti('inv',i,'n',it.n,'Item name')+'</td><td>'+ti('inv',i,'u',it.u,'Unit',' style="min-width:56px"')+'</td><td>'+ni('inv',i,'open',it.open,'Opening stock')+'</td><td>'+ni('inv',i,'pur',it.pur,'Purchased')+'</td><td>'+ni('inv',i,'close',it.close,'Closing stock')+'</td><td>'+ni('inv',i,'cost',it.cost,'Cost per unit')+'</td><td>'+ni('inv',i,'par',it.par,'Par level')+'</td><td id="iu'+i+'"></td><td id="ic'+i+'"></td><td id="ip'+i+'"></td><td id="iv'+i+'"></td><td id="is'+i+'"></td><td><button class="btn sm x" type="button" data-a="delItem" data-i="'+i+'" aria-label="Remove item">Remove</button></td></tr>';
 });
 h+='</tbody><tfoot><tr><td>Total</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td id="it1"></td><td id="it2"></td><td id="it3"></td><td id="it4"></td><td></td></tr></tfoot></table></div><button class="btn sm" type="button" data-a="addItem">Add item</button>';
 $('panel').innerHTML=h;
}
function invUpd(){
 var a=agg(),m=M();
 m.inv.forEach(function(it,i){
  var u=iu(it);
  put('iu'+i,u!=null?(Math.round(u*100)/100).toLocaleString('en-US'):'–');
  put('ic'+i,u!=null&&n(it.cost)?money(u*it.cost,0):'–');
  put('ip'+i,n(it.pur)&&n(it.cost)?money(it.pur*it.cost,0):'–');
  put('iv'+i,n(it.close)&&n(it.cost)?money(it.close*it.cost,0):'–');
  badge('is'+i,n(it.close)&&n(it.par)?(it.close<it.par?'Below par':'On target'):'');
 });
 put('it1',a.hasInv?money(a.inv,0):'–');put('it2',money(a.pur,0));put('it3',money(a.val,0));put('it4',a.low?a.low+' low':'');
 $('ch').innerHTML=card('Ingredient cost used by item',invChart());
}

/* ---------- costs and budget ---------- */
function costBuild(){
 var m=M(),h='<h2>Costs and budget</h2><p class="note">Enter the budget for the full month and the actual cost so far. The tracker prorates the budget to the days you have entered sales for, so the comparison is fair mid-month. Labor feeds the labor % on the Overview.</p><div class="cgrid" id="ch"></div>';
 h+='<div class="set" style="margin-top:0"><label>Sales budget (full month)'+ni('bs',0,'bs',m.bs,'Sales budget for the month')+'</label></div><div class="scroll"><table style="min-width:640px"><thead><tr><th>Category</th><th>Budget (full month)</th><th>Budget to date</th><th>Actual so far</th><th>Variance</th><th>Status</th></tr></thead><tbody>';
 h+='<tr><td>Sales</td><td id="e0b"></td><td id="e0t"></td><td id="e0a"></td><td id="e0v"></td><td id="e0s"></td></tr>';
 EXP.forEach(function(c,i){
  h+='<tr><td>'+c+'</td><td>'+ni('exp',i,'bud',m.exp[i].bud,c+' budget')+'</td><td id="eb'+i+'"></td><td>'+ni('exp',i,'act',m.exp[i].act,c+' actual')+'</td><td id="ev'+i+'"></td><td id="es'+i+'"></td></tr>';
 });
 h+='</tbody><tfoot><tr><td>Total costs</td><td id="x1"></td><td id="x2"></td><td id="x3"></td><td id="x4"></td><td id="x5"></td></tr></tfoot></table></div><p class="foot">Food and drink cost comes from the Inventory tab. Sales actual comes from Daily sales. A sales variance above zero is good; a cost variance above zero means you are over budget.</p>';
 $('panel').innerHTML=h;
}
function costUpd(){
 var a=agg(),m=M(),sb=n(m.bs)?m.bs:null;
 put('e0b',money(sb,0));put('e0t',sb!=null?money(sb*a.el,0):'–');put('e0a',money(a.s.tot,0));
 var sv=sb!=null&&a.s.cnt?a.s.tot-sb*a.el:null;
 put('e0v',sv==null?'–':(sv>=0?'+':'−')+money(Math.abs(sv),0),sv==null?'':(sv>=0?'pos':'neg'));
 badge('e0s',sv==null?'':(sv>=0?'On target':'Behind budget'));
 var tb=0,tt=0,ta=0;
 m.exp.forEach(function(e,i){
  var bt=n(e.bud)?e.bud*a.el:null;
  put('eb'+i,bt!=null?money(bt,0):'–');
  var v=bt!=null&&n(e.act)?e.act-bt:null;
  put('ev'+i,v==null?'–':(v>=0?'+':'−')+money(Math.abs(v),0),v==null?'':(v>0?'neg':'pos'));
  badge('es'+i,v==null?'':(v>0?'Over budget':'Within budget'));
  if(n(e.bud)){tb+=e.bud;tt+=bt}
  if(n(e.act))ta+=e.act;
 });
 put('x1',money(tb,0));put('x2',money(tt,0));put('x3',money(ta,0));
 var tv=tt>0?ta-tt:null;
 put('x4',tv==null?'–':(tv>=0?'+':'−')+money(Math.abs(tv),0),tv==null?'':(tv>0?'neg':'pos'));
 badge('x5',tv==null?'':(tv>0?'Over budget':'Within budget'));
 $('ch').innerHTML=card('Budget to date vs actual costs',expChart(a));
}

/* ---------- wiring ---------- */
var VIEW={days:[daysBuild,daysUpd],rec:[recBuild,recUpd],menu:[menuBuild,menuUpd],inv:[invBuild,invUpd],cost:[costBuild,costUpd]};
function tabs(){
 $('tabs').innerHTML=TABS.map(function(t){return '<button role="tab" type="button" data-k="'+t[0]+'" aria-selected="'+(t[0]===cur)+'">'+t[1]+'</button>'}).join('');
}
function show(){tabs();if(cur==='ov')ov();else{VIEW[cur][0]();VIEW[cur][1]()}}
function upd(){if(cur==='ov')ov();else VIEW[cur][1]()}
function setInputs(){$('ym').value=st.ym;$('cur').value=st.cur;$('t-food').value=st.T.food;$('t-labor').value=st.T.labor}

$('tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cur=b.getAttribute('data-k');show()});
$('panel').addEventListener('input',function(e){
 var el=e.target,sc=el.getAttribute('data-s');if(!sc)return;
 var i=+el.getAttribute('data-i'),f=el.getAttribute('data-f'),r=+el.getAttribute('data-r'),m=M(),pv=parseFloat(el.value);
 var v=el.getAttribute('data-t')?el.value:(isFinite(pv)?pv:undefined);
 if(sc==='day')m.days[i][f]=v;
 else if(sc==='inv')m.inv[i][f]=v;
 else if(sc==='exp')m.exp[i][f]=v;
 else if(sc==='units')m.units[i]=v;
 else if(sc==='bs')m.bs=v;
 else if(sc==='rc')st.recipes[i][f]=v;
 else if(sc==='rl')st.recipes[r].lines[i][f]=v;
 save();upd();
});
$('panel').addEventListener('click',function(e){
 var b=e.target.closest('button[data-a]');if(!b)return;
 var a=b.getAttribute('data-a'),r=+b.getAttribute('data-r'),i=+b.getAttribute('data-i'),m=M();
 if(a==='addDish')st.recipes.push({name:'New dish',price:undefined,yield:1,lines:[{n:'',q:undefined,c:undefined}]});
 else if(a==='delDish'){if(!confirm('Delete this dish?'))return;st.recipes.splice(r,1);var nu={};Object.keys(st.months).forEach(function(k){var u={};Object.keys(st.months[k].units).forEach(function(j){j=+j;if(j<r)u[j]=st.months[k].units[j];else if(j>r)u[j-1]=st.months[k].units[j]});st.months[k].units=u})}
 else if(a==='addLine')st.recipes[r].lines.push({n:'',q:undefined,c:undefined});
 else if(a==='delLine')st.recipes[r].lines.splice(i,1);
 else if(a==='addItem')m.inv.push({n:'',u:''});
 else if(a==='delItem')m.inv.splice(i,1);
 save();show();
});
$('ym').addEventListener('change',function(){if(this.value){st.ym=this.value;save();show()}});
$('cur').addEventListener('input',function(){st.cur=this.value;save();upd()});
$('t-food').addEventListener('input',function(){var v=parseFloat(this.value);st.T.food=isFinite(v)?v:0;save();upd()});
$('t-labor').addEventListener('input',function(){var v=parseFloat(this.value);st.T.labor=isFinite(v)?v:0;save();upd()});
$('clear').addEventListener('click',function(){
 if(confirm('Clear every number and recipe you entered? This cannot be undone.')){var c=st.cur,y=st.ym,T=st.T;st={cur:c,ym:y,T:T,recipes:[],months:{}};save();show()}
});
$('ex').addEventListener('click',function(){if(confirm('Replace what you have entered with the example data?')){example();save();show()}});
/* ===== v2 additions ===== */
KEY='staymetric-restaurant-v2';
var r2=function(v){return n(v)?Math.round(v*100)/100:''};
var p2=function(v){return n(v)?Math.round(v*10000)/100:''};
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function ymLabel(){var p=ymP();return MON[p[1]-1]+' '+p[0]}
function dstr(i){var p=ymP();return p[0]+'-'+('0'+p[1]).slice(-2)+'-'+('0'+(i+1)).slice(-2)}
function load(){
 fresh();example();
 try{var s=localStorage.getItem(KEY)||localStorage.getItem('staymetric-restaurant-v1');
  if(s){var o=JSON.parse(s);if(o&&o.months&&o.recipes&&o.T)st=o}}catch(e){}
 if(!st.ym)st.ym=ymNow();
}
function show(){tabs();if(cur==='ov')ov();else{VIEW[cur][0]();VIEW[cur][1]()}SMX.relabel()}

function rbook(){
 var a=agg(),s=a.s,m=M(),mi=a.mi,sb=n(m.bs)?m.bs:null,D=dim(),i;
 var sum=[['Month',ymLabel()],['Currency',st.cur],['Days with sales entered',s.cnt],['Sales so far',r2(s.tot)],['Food sales',r2(s.fo)],['Beverage sales',r2(s.be)],
  ['Projected month-end sales',s.cnt?r2(s.proj):''],['Sales budget (full month)',r2(sb)],['Pace vs sales budget %',sb&&s.cnt?p2(s.proj/sb):''],
  ['Guests',s.cov||''],['Average spend per guest',s.cov>0?r2(s.tot/s.cov):''],
  ['Food and drink cost',a.hasInv?r2(a.inv):''],['Food and drink cost %',p2(a.food)],['Target food cost %',st.T.food],['Cost % from recipes',p2(mi.theo)],
  ['Labor cost',r2(a.lab)],['Labor %',p2(a.labp)],['Target labor %',st.T.labor],['Prime cost %',p2(a.prime)],['Other costs',r2(a.oth)],
  ['Operating profit so far',r2(a.profit)],['Operating profit margin %',p2(a.pm)],['Stock value',r2(a.val)],['Items below par level',a.low]];
 var daily=[];
 for(i=0;i<D;i++){var d=m.days[i],t=s.vals[i];daily.push([dstr(i),DOW[dow(i)],n(d.f)?d.f:'',n(d.b)?d.b:'',n(d.c)?d.c:'',t!=null?r2(t):'',t!=null&&n(d.c)&&d.c>0?r2(t/d.c):'',s.fc[i]!=null?r2(s.fc[i]):''])}
 var rec=[],ing=[],mn=[];
 st.recipes.forEach(function(r,ri){
  var c=rc(r),x=null;mi.L.forEach(function(y){if(y.i===ri)x=y});
  rec.push([r.name,n(r.price)?r.price:'',n(r.yield)?r.yield:'',r2(c.cost),p2(c.pct),r2(c.margin)]);
  (r.lines||[]).forEach(function(l){ing.push([r.name,l.n||'',n(l.q)?l.q:'',n(l.c)?l.c:'',n(l.q)&&n(l.c)?r2(l.q*l.c):''])});
  mn.push([r.name,n(r.price)?r.price:'',r2(c.cost),r2(c.margin),n(m.units[ri])?m.units[ri]:'',x&&x.pop!=null?p2(x.pop):'',x&&x.cls?x.cls:'',x&&x.cls?ACT[x.cls]:'']);
 });
 var inv=m.inv.map(function(it){var u=iu(it);return [it.n||'',it.u||'',n(it.open)?it.open:'',n(it.pur)?it.pur:'',n(it.close)?it.close:'',n(it.cost)?it.cost:'',n(it.par)?it.par:'',u!=null?r2(u):'',u!=null&&n(it.cost)?r2(u*it.cost):'',n(it.pur)&&n(it.cost)?r2(it.pur*it.cost):'',n(it.close)&&n(it.cost)?r2(it.close*it.cost):'',n(it.close)&&n(it.par)?(it.close<it.par?'Below par':'OK'):'']});
 var cost=[],sv=sb!=null&&s.cnt?s.tot-sb*a.el:null;
 cost.push(['Sales',r2(sb),sb!=null?r2(sb*a.el):'',r2(s.tot),sv==null?'':r2(sv),sv==null?'':(sv>=0?'On target':'Behind budget')]);
 m.exp.forEach(function(e,j){var bt=n(e.bud)?e.bud*a.el:null,v=bt!=null&&n(e.act)?e.act-bt:null;cost.push([EXP[j],n(e.bud)?e.bud:'',r2(bt),n(e.act)?e.act:'',r2(v),v==null?'':(v>0?'Over budget':'Within budget')])});
 return {title:'StayMetric Restaurant Report',subtitle:ymLabel()+'  |  generated '+new Date().toLocaleDateString('en-GB'),sheets:[
  {name:'Summary',head:['Measure','Value'],rows:sum},
  {name:'Daily sales',head:['Date','Weekday','Food sales','Beverage sales','Guests','Total sales','Per guest','Forecast'],rows:daily},
  {name:'Recipes',head:['Dish','Selling price','Portions made','Cost per portion','Food cost %','Margin'],rows:rec},
  {name:'Ingredients',head:['Dish','Ingredient','Quantity','Cost per unit','Line cost'],rows:ing},
  {name:'Menu profit',head:['Dish','Price','Cost per portion','Margin','Units sold','Share of sales %','Group','Suggested action'],rows:mn},
  {name:'Inventory',head:['Item','Unit','Opening','Purchased','Closing','Cost per unit','Par level','Used','Cost used','Purchases value','Stock value','Stock'],rows:inv},
  {name:'Costs and budget',head:['Category','Budget (full month)','Budget to date','Actual so far','Variance','Status'],rows:cost}]};
}
function importR(rows){
 var c=0,bad=0,keep=st.ym,last=null;
 rows.forEach(function(o){
  var d=SMX.parseDate(o.date),f=SMX.parseNum(o.food_sales),b=SMX.parseNum(o.beverage_sales),g=SMX.parseNum(o.guests),ym,day;
  if(d&&d[1]>=1&&d[1]<=12&&d[2]>=1&&d[2]<=31){ym=d[0]+'-'+('0'+d[1]).slice(-2);day=d[2]}
  else if(/^\d{1,2}$/.test(String(o.date||'').trim())){ym=keep;day=+o.date}
  if(!ym||day<1||day>31||(f===undefined&&b===undefined)){bad++;return}
  st.ym=ym;M().days[day-1]={f:f,b:b,c:g};c++;last=ym;
 });
 st.ym=last||keep;
 if(!c)return {ok:false,text:'No rows could be imported. Use the columns date, food_sales, beverage_sales, guests, with dates like 2026-11-15.'};
 save();setInputs();
 return {ok:true,text:'Imported '+c+' day'+(c>1?'s':'')+(bad?' ('+bad+' row'+(bad>1?'s':'')+' skipped)':'')+'. Showing '+ymLabel()+'.'};
}
function initX(){
 SMX.mount({kind:'restaurant',book:rbook,base:function(){return 'StayMetric_Restaurant_'+st.ym},label:ymLabel,
  hint:'Columns: date, food_sales, beverage_sales, guests. Dates like 2026-11-15, or just the day number for the selected month. Several months can be in one file.',
  template:function(){var p=ymP();return {head:['date','food_sales','beverage_sales','guests'],rows:[[dstr(0),520,160,34],[dstr(1),480,150,31],[dstr(2),760,240,52]]}},
  importCSV:importR,refresh:function(){show()},backup:function(){return st},valid:function(o){return !!(o&&o.months&&o.recipes&&o.T)},
  restore:function(o){st=o;if(!st.ym)st.ym=ymNow();save();setInputs();show()}});
}

load();setInputs();initX();show();
}
