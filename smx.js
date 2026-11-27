/* Shared reports, CSV, backup and chart helpers used by both trackers. */
const SMX=(function(){
var $=function(id){return document.getElementById(id)};
var num=function(v){return typeof v==='number'&&isFinite(v)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var cell=function(v){return v==null?'':v};
var cfg=null;

/* ---- csv ---- */
function csvEsc(v){v=cell(v);if(typeof v==='number')return String(v);v=String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function toCSV(head,rows){return '\ufeff'+[head].concat(rows).map(function(r){return r.map(csvEsc).join(',')}).join('\r\n')}
function parseCSV(t){
 t=String(t).replace(/^\ufeff/,'');
 var first=t.split(/\r?\n/)[0]||'',d=first.indexOf('\t')>=0?'\t':(first.split(';').length>first.split(',').length?';':',');
 var rows=[],r=[],f='',q=false,i,c;
 for(i=0;i<t.length;i++){
  c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;
  else if(c===d){r.push(f);f=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);f='';if(r.some(function(x){return x!==''}))rows.push(r);r=[]}
  else f+=c;
 }
 if(f!==''||r.length){r.push(f);if(r.some(function(x){return x!==''}))rows.push(r)}
 return rows;
}
function table(rows){
 if(rows.length<2)return [];
 var h=rows[0].map(function(x){return String(x).trim().toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')});
 return rows.slice(1).map(function(r){var o={};h.forEach(function(k,i){o[k]=r[i]==null?'':String(r[i]).trim()});return o});
}
function parseNum(x){var v=parseFloat(String(x==null?'':x).replace(/[^0-9.\-]/g,''));return isFinite(v)?v:undefined}
function parseDate(s){
 s=String(s||'').trim();var m;
 if((m=s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/)))return [+m[1],+m[2],+m[3]];
 if((m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/)))return [+m[3],+m[2],+m[1]];
 return null;
}

/* ---- files ---- */
function say(t,bad){var e=$('xs');if(!e)return;e.textContent=t;e.className='xs '+(bad===1?'bad':(bad===0?'good':''))}
function save(name,data){
 try{
  var mime=/\.xlsx$/.test(name)?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':(/\.pdf$/.test(name)?'application/pdf':(/\.csv$/.test(name)?'text/csv;charset=utf-8':'application/json'));
  var url=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');
  a.href=url;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(url)},4000);
  say('Downloaded '+name+'.',0);return Promise.resolve(true);
 }catch(e){say('Could not download the file.',1);return Promise.resolve(false)}
}
function xlsx(b){
 return import('xlsx').then(function(X){
  var wb=X.utils.book_new();
  b.sheets.forEach(function(s){
   var ws=X.utils.aoa_to_sheet([s.head].concat(s.rows.map(function(r){return r.map(cell)})));
   ws['!cols']=s.head.map(function(h,c){var w=String(h).length;s.rows.forEach(function(r){w=Math.max(w,String(cell(r[c])).length)});return {wch:Math.min(Math.max(w+2,9),44)}});
   X.utils.book_append_sheet(wb,ws,String(s.name).replace(/[\\\/\?\*\[\]:]/g,' ').slice(0,31));
  });
  return X.write(wb,{bookType:'xlsx',type:'array'});
 });
}
function clean(c){
 if(c==null)return '';
 if(typeof c==='number')return c.toLocaleString('en-US',{maximumFractionDigits:2});
 return String(c).replace(/[\u2212\u2013\u2014]/g,'-').replace(/[\u2019\u2018]/g,"'").replace(/[^\x00-\xFF]/g,'?');
}
function pdf(b){
 return Promise.all([import('jspdf'),import('jspdf-autotable/es')]).then(function(mods){
  var jsPDF=mods[0].jsPDF||mods[0].default,autoTable=typeof mods[1].default==='function'?mods[1].default:mods[1].autoTable;
  var doc=new jsPDF({unit:'pt',format:'a4',orientation:'landscape'}),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
  doc.setFillColor(14,59,61);doc.rect(0,0,W,60,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(18);doc.text(clean(b.title),36,28);
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(clean(b.subtitle),36,46);
  var y=84;
  b.sheets.forEach(function(s){
   if(y>H-110){doc.addPage();y=44}
   doc.setTextColor(16,40,42);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text(clean(s.name),36,y);
   var numCol=s.head.map(function(h,c){return s.rows.some(function(r){return num(r[c])})});
   autoTable(doc,{head:[s.head.map(clean)],body:s.rows.map(function(r){return s.head.map(function(h,c){return clean(r[c])})}),startY:y+8,margin:{left:36,right:36,bottom:34},
    styles:{fontSize:8,cellPadding:3,textColor:[16,40,42]},headStyles:{fillColor:[14,59,61],textColor:255},alternateRowStyles:{fillColor:[242,246,244]},
    didParseCell:function(d){if(numCol[d.column.index])d.cell.styles.halign='right'}});
   y=doc.lastAutoTable.finalY+28;
  });
  var N=doc.internal.getNumberOfPages();
  for(var p=1;p<=N;p++){doc.setPage(p);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(110,125,128);doc.text('StayMetric  |  page '+p+' of '+N,W-36,H-16,{align:'right'})}
  return doc.output('arraybuffer');
 });
}
function slug(s){return String(s).replace(/[^A-Za-z0-9]+/g,'_').replace(/^_|_$/g,'')}
function stamp(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function readFile(file,cb){
 var fr=new FileReader();fr.onload=function(){try{cb(String(fr.result))}catch(e){say(e.message||'Could not read that file.',1)}};
 fr.onerror=function(){say('Could not read that file.',1)};fr.readAsText(file);
}

/* ---- panel ---- */
function mount(c){
 cfg=c;
 var box=document.createElement('details');box.className='xp';box.id='xp-box';
 box.innerHTML='<summary>Reports, CSV and backup</summary><div class="xb">'+
  '<div><p class="xh">Report for <span id="xlab"></span></p><div class="xr"><button class="xbtn pri" type="button" id="x-xlsx">Download Excel (.xlsx)</button><button class="xbtn pri" type="button" id="x-pdf">Download PDF</button>'+
  '<select id="x-sel" aria-label="Data to export as CSV"></select><button class="xbtn" type="button" id="x-csv">Download CSV</button></div>'+
  '<p style="margin-top:6px">Excel and PDF hold every section for this month. For CSV pick one section, such as the daily data or the month summary.</p></div>'+
  '<div><p class="xh">Import daily data from CSV</p><div class="xr"><input type="file" id="x-imp" accept=".csv,text/csv" aria-label="Choose a CSV file to import"><button class="xbtn" type="button" id="x-tpl">Download CSV template</button></div><p style="margin-top:6px">'+esc(c.hint)+'</p></div>'+
  '<div><p class="xh">Backup and restore</p><div class="xr"><button class="xbtn" type="button" id="x-bak">Download backup (.json)</button><input type="file" id="x-res" accept=".json,application/json" aria-label="Choose a backup file to restore"></div><p style="margin-top:6px">Your numbers live in this browser only. Download a backup now and then, and restore it on any device.</p></div>'+
  '<p class="xs" id="xs" role="status" aria-live="polite"></p></div>';
 var host=$('tabs');host.parentNode.insertBefore(box,host);
 var sel=$('x-sel');
 try{c.book().sheets.forEach(function(s,i){var o=document.createElement('option');o.value=i;o.textContent=s.name;sel.appendChild(o)})}catch(e){}
 $('x-xlsx').addEventListener('click',function(){
  try{var b=c.book();say('Preparing the Excel file...');xlsx(b).then(function(buf){return save(c.base()+'_report.xlsx',buf)}).catch(function(e){say(e.message||'Could not create the file.',1)})}catch(e){say(e.message,1)}});
 $('x-pdf').addEventListener('click',function(){
  try{var b=c.book();say('Preparing the PDF...');pdf(b).then(function(buf){return save(c.base()+'_report.pdf',buf)}).catch(function(e){say(e.message||'Could not create the file.',1)})}catch(e){say(e.message,1)}});
 $('x-csv').addEventListener('click',function(){
  try{var b=c.book(),s=b.sheets[+sel.value||0];save(c.base()+'_'+slug(s.name)+'.csv',toCSV(s.head,s.rows))}catch(e){say(e.message,1)}});
 $('x-tpl').addEventListener('click',function(){var t=c.template();save(c.kind+'_daily_template.csv',toCSV(t.head,t.rows))});
 $('x-imp').addEventListener('change',function(){
  var f=this.files&&this.files[0],inp=this;if(!f)return;
  readFile(f,function(txt){var rows=table(parseCSV(txt));if(!rows.length){say('That file has no data rows. Check that the first row holds the column names.',1);return}
   var msg=c.importCSV(rows);say(msg.text,msg.ok?0:1);if(msg.ok)c.refresh()});
  inp.value='';
 });
 $('x-bak').addEventListener('click',function(){save('staymetric-'+c.kind+'-backup-'+stamp()+'.json',JSON.stringify(c.backup()))});
 $('x-res').addEventListener('change',function(){
  var f=this.files&&this.files[0],inp=this;if(!f)return;
  readFile(f,function(txt){var o;try{o=JSON.parse(txt)}catch(e){say('That is not a valid backup file.',1);return}
   if(!c.valid(o)){say('That backup does not match this tracker.',1);return}
   if(!confirm('Replace everything in this tracker with the backup?'))return;
   c.restore(o);say('Backup restored.',0)});
  inp.value='';
 });
 relabel();
}
function relabel(){var e=$('xlab');if(e&&cfg)e.textContent=cfg.label()}

/* ---- chart helpers ---- */
function ax(v,rng){if(rng<8)return (Math.round(v*10)/10)+'';return Math.abs(v)>=1000?(Math.round(v/100)/10)+'k':Math.round(v)+''}
function lgd(a){return '<div class="lg">'+a.map(function(x){return '<span><i style="background:'+x[0]+'"></i>'+esc(x[1])+'</span>'}).join('')+'</div>'}
function frame(o,hi){
 var W=520,H=230,pl=42,pr=8,pt=22,pb=34,i,s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.t)+'">';
 var Y=function(x){return pt+(H-pt-pb)*(1-x/hi)};
 for(i=0;i<=4;i++){var g=hi*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(g)+4)+'" text-anchor="end" font-size="10.5" fill="var(--muted)">'+ax(g,hi)+'</text>'}
 return {s:s,Y:Y,W:W,H:H,pl:pl,pr:pr,pb:pb};
}
function bars(o){
 var vals=o.v.filter(num);
 if(!vals.length)return '<p class="empty">Add numbers to see this chart.</p>';
 var hi=Math.max.apply(null,vals.concat(o.tg!=null?[o.tg]:[]))*1.15||1,f=frame(o,hi),cnt=o.l.length,bw=(f.W-f.pl-f.pr)/cnt,s=f.s,i;
 for(i=0;i<cnt;i++){
  var cx=f.pl+bw*i+bw/2,v=o.v[i];
  s+='<text x="'+cx+'" y="'+(f.H-f.pb+14)+'" text-anchor="middle" font-size="'+(cnt>12?8.5:10.5)+'" fill="var(--muted)">'+esc(o.l[i])+'</text>';
  if(!num(v))continue;
  var y=f.Y(v);
  s+='<rect x="'+(cx-bw*.36)+'" y="'+y+'" width="'+bw*.72+'" height="'+(f.Y(0)-y)+'" rx="2" fill="'+(o.col?o.col(i):'var(--bar)')+'"/>';
  if(!o.nolab)s+='<text x="'+cx+'" y="'+(y-5)+'" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink)">'+ax(v,hi)+'</text>';
 }
 if(o.tg!=null)s+='<line x1="'+f.pl+'" x2="'+(f.W-f.pr)+'" y1="'+f.Y(o.tg)+'" y2="'+f.Y(o.tg)+'" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/>';
 return s+'</svg>';
}
function grp(o){
 var vals=o.a.concat(o.b).filter(num);
 if(!vals.length)return '<p class="empty">Add numbers to see this chart.</p>';
 var hi=Math.max.apply(null,vals)*1.15||1,f=frame(o,hi),cnt=o.l.length,bw=(f.W-f.pl-f.pr)/cnt,w=bw*.4,s=f.s,i;
 for(i=0;i<cnt;i++){
  var cx=f.pl+bw*i+bw/2;
  s+='<text x="'+cx+'" y="'+(f.H-f.pb+14)+'" text-anchor="middle" font-size="'+(cnt>12?8.5:10.5)+'" fill="var(--muted)">'+esc(o.l[i])+'</text>';
  if(num(o.a[i]))s+='<rect x="'+(cx-w-.5)+'" y="'+f.Y(o.a[i])+'" width="'+w+'" height="'+(f.Y(0)-f.Y(o.a[i]))+'" rx="1.5" fill="var(--ghost)"/>';
  if(num(o.b[i]))s+='<rect x="'+(cx+.5)+'" y="'+f.Y(o.b[i])+'" width="'+w+'" height="'+(f.Y(0)-f.Y(o.b[i]))+'" rx="1.5" fill="var(--bar)"/>';
 }
 return s+'</svg>'+lgd([['var(--ghost)',o.na],['var(--bar)',o.nb]]);
}
return {mount:mount,relabel:relabel,bars:bars,grp:grp,lgd:lgd,toCSV:toCSV,parseNum:parseNum,parseDate:parseDate,xlsx:xlsx,pdf:pdf,esc:esc};
})();

export default SMX;
