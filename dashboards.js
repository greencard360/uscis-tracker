/* Sidebar dashboards: Bulletin Signals, Backlog Radar, I-485 Tracker, Spillover Tracker, I-765 Tracker, What If. */
(()=>{
const C=['ROW','CN','IN','MX','PH'],K=['EB1','EB2','EB3'],MON='JFMAMJJASOND';
let H=null,Q=null,O=null,view=null,chart='f',rc=null,alt=null;
document.head.insertAdjacentHTML('beforeend',`<style>.wg{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}.wb{display:flex;flex-direction:column;gap:3px;align-items:flex-start;text-align:left;background:var(--panel);color:inherit;font:inherit;border:1px solid var(--line);border-radius:14px;padding:12px;cursor:pointer}
.wb.on{border:2px solid var(--ac);background:var(--sub);padding:11px}.wk{color:var(--q);font-weight:600}
.ot-g{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));margin-bottom:16px}.ot{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px}
.ot-a{border-left:4px solid var(--ac);background:var(--sub);border-radius:8px;padding:10px 14px}.ot-a p{margin:4px 0;font-size:16px}
.ot-t{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.ot-t th,.ot-t td{padding:9px 10px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}.ot-t th:first-child{text-align:left}.ot-t td.oc,.ot-t .oc{color:var(--q);font-weight:600}.ot-t thead th{font-size:12px;color:var(--mute)}.ot-t tbody tr:nth-child(even){background:var(--sub)}
#dash{grid-column:2/-1;min-width:0;padding:28px 32px}@media(max-width:860px){#dash{grid-column:1/-1;padding:16px}}
#dash[hidden]{display:none}#dnav button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:8px 10px;border-radius:10px;cursor:pointer}#dnav button.on{background:var(--sub);font-weight:600}
.dg{display:grid;gap:4px;font-size:12px;overflow-x:auto}.dg>*{padding:7px 4px;text-align:center;border-radius:6px;background:var(--sub);white-space:nowrap}
.dg .adv{background:color-mix(in srgb,var(--ok) 25%,transparent)}.dg .back{background:color-mix(in srgb,var(--warn) 35%,transparent)}.dg .mine{outline:2px solid var(--ac);outline-offset:-2px}#dash svg{width:100%;height:auto;fill:currentColor;font-size:12px}</style>`);
const IC={'sig': '<path d="M5 20v-6M12 20V4M19 20V10"/>', 'rad': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>', 'off': '<path d="M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4"/>', 'spill': '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>', 'ead': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12h18"/>', 'what': '<path d="M4 7h14l-3-3M20 17H6l3 3"/>'};
const nav=document.createElement('div');nav.id='dnav';
nav.innerHTML='<p class="meta">Insights</p>'+[['sig','Bulletin Signals'],['rad','Backlog Radar'],['off','I-485 Tracker'],['spill','Spillover Tracker'],['ead','I-765 Tracker'],['what','What If']].map(([k,l])=>`<button data-d="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>${l}</button>`).join('');
$('#list').after(nav);
const dash=document.createElement('div');dash.id='dash';dash.hidden=true;$('#main').after(dash);
// Faded Statue of Liberty behind every Insights page, reusing the Priority date tracker artwork.
if(typeof HEROART==='string'){
  // inline (not a data URL) so it keeps the page's theme colors; ids renamed to avoid clashing with the original
  dash.insertAdjacentHTML('afterend',`<div id="dashart">${HEROART.replace(/\bha-/g,'dha-')}</div>`);
  document.head.insertAdjacentHTML('beforeend',`<style>#dash{position:relative;z-index:1}
#dashart{position:fixed;z-index:0;right:0;bottom:0;width:min(640px,55vw);aspect-ratio:360/230;opacity:.45;pointer-events:none}#dashart svg{width:100%;height:100%}
#dash[hidden]+#dashart{display:none}
#dash .panel,#dash .ot{background:color-mix(in srgb,var(--panel) 72%,transparent)}
@media(max-width:860px){#dashart{width:90vw;opacity:.22}}</style>`)}
const card=(t,b)=>`<div class="panel qc"><div class="ph"><h2>${t}</h2></div><div class="pb">${b}</div></div>`;
const grid=(cols,cells)=>`<div class="dg" style="grid-template-columns:${cols}">${cells}</div>`;
const months=()=>Object.keys(H.months).sort();
const cut=(m,t,k,c)=>H.months[m]?.[t]?.[k]?.[H.countries.indexOf(c)]??null;
// days moved between two cutoffs; C = current, anything else non-date = unavailable
const rank=(v,m)=>v==='C'?Date.parse(m+'-01'):/^\d{4}-/.test(v)?Date.parse(v):null;
function move(a,b,am,bm){if(a===b)return 0;const x=rank(a,am),y=rank(b,bm);if(x===null&&y===null)return 0;if(x===null)return 1;if(y===null)return -1;if(b==='C')return 1;if(a==='C')return -1;return Math.round((y-x)/864e5)}
const cls=d=>d>0?'adv':d<0?'back':'';
const show=v=>v==='C'?'Current':/^\d{4}-/.test(v)?fmtI(v):'Unavailable';
function signals(me){if(!H)return card('Bulletin Signals','Visa Bulletin history has not loaded.');
  const ms=months(),b=ms.at(-1),a=ms.at(-2);
  const top=grid('60px repeat(5,minmax(92px,1fr))','<b></b>'+C.map(c=>`<b>${CSHORT[c]}</b>`).join('')+K.map(k=>`<b>${k.replace('EB','EB-')}</b>`+C.map(c=>{const x=cut(a,chart,k,c),y=cut(b,chart,k,c),d=move(x,y,a,b);return`<span class="${cls(d)}${k===me.cat&&c===me.cty?' mine':''}">${d>0?'▲ Advanced':d<0?'▼ Moved back':'■ No change'}<br><small>${show(y)}</small></span>`}).join('')).join(''));
  const years=[...new Set(ms.map(m=>m.slice(0,4)))];
  const heat=grid('48px repeat(12,minmax(34px,1fr))','<b></b>'+[...MON].map(x=>`<b>${x}</b>`).join('')+years.map(y=>`<b>${y}</b>`+[...MON].map((_,i)=>{const m=y+'-'+String(i+1).padStart(2,'0'),n=ms.indexOf(m);if(n<1)return'<span></span>';const p=ms[n-1],d=move(cut(p,chart,me.cat,me.cty),cut(m,chart,me.cat,me.cty),p,m);return`<span class="${cls(d)}" title="${m}: ${d} days">${d>0?'▲':d<0?'▼':'■'}</span>`}).join('')).join(''));
  return `<p><button class="btn sm ${chart==='f'?'pri':''}" data-c="f">Final Action</button> <button class="btn sm ${chart==='d'?'pri':''}" data-c="d">Dates for Filing</button></p>`+card(`This month: ${b} compared with ${a}`,top)+card(`Monthly movement: ${me.cat.replace('EB','EB-')}, ${CSHORT[me.cty]}`,heat+'<p class="fine">▲ advanced, ▼ moved back, ■ no change. Past movement does not predict the next bulletin.</p>')}
const toggle=()=>`<p><button class="btn sm ${chart==='f'?'pri':''}" data-c="f">Final Action</button> <button class="btn sm ${chart==='d'?'pri':''}" data-c="d">Dates for Filing</button></p>`;
const who=x=>`${x.cat.replace('EB','EB-')}, ${CSHORT[x.cty]}`;
function season(me){if(!H)return card('Season Patterns','Visa Bulletin history has not loaded.');
  const ms=months(),r=Array.from({length:12},()=>({a:0,s:0,b:0}));
  for(let i=1;i<ms.length;i++){const d=move(cut(ms[i-1],chart,me.cat,me.cty),cut(ms[i],chart,me.cat,me.cty),ms[i-1],ms[i]),x=r[+ms[i].slice(5)-1];x[d>0?'a':d<0?'b':'s']++}
  const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return toggle()+card(`Season Patterns: ${who(me)}`,`<div class="qk">${qcBadge('ok','▲','Advanced')}${qcBadge('flat','■','No change')}${qcBadge('up','▼','Moved back')}</div>${[9,10,11,0,1,2,3,4,5,6,7,8].map(i=>{const x=r[i],n=x.a+x.s+x.b||1,seg=(v,c)=>`<u class="${c}" style="width:${v/n*100}%"></u>`;return`<div class="qr"><span>${names[i]}${i===9?' (new FY)':''}</span><i style="display:flex">${seg(x.a,'ok')}${seg(x.s,'flat')}${seg(x.b,'up')}</i><b>▲${x.a} ■${x.s} ▼${x.b}</b></div>`}).join('')}<p class="fine">Counts of bulletins from ${ms[1]} to ${ms.at(-1)}, listed in fiscal-year order. Each month has only a few years behind it, so treat this as history, not a forecast.</p>`)}
function whatif(me){if(!H)return card('What If','Visa Bulletin history has not loaded.');
  alt=alt||{cat:me.cat==='EB2'?'EB3':'EB2',cty:me.cty,pd:me.pd};
  const ms=months(),b=ms.at(-1),a=ms.at(-13),isDate=v=>/^\d{4}-/.test(v),passed=(v,pd)=>v==='C'||(isDate(v)&&!!pd&&pd<v);
  const facts=x=>{const f=cut(b,'f',x.cat,x.cty),d=cut(b,'d',x.cat,x.cty),old=cut(a,'f',x.cat,x.cty),g=INV?.groups[x.cty+'|'+x.cat],my=(x.pd||'').slice(0,7),q=Object.keys(Q?.waiting||{}).sort().pop();
    return{f,d,fa:passed(f,x.pd),fl:passed(d,x.pd),mv:old!==f&&[old,f].some(v=>!isDate(v))?null:move(old,f,a,b)/30.4,
      ahead:g&&my&&+my.slice(0,4)>=INV.firstYear?ahead(g,my).n:null,wait:Q?.waiting?.[q]?.[x.cty]?.[x.cat]??null}};
  const m=facts(me),w=facts(alt),yes=ok=>ok?qcBadge('ok','✓','Passed'):qcBadge('up','⏳','Not yet');
  const block=(k,v,title,sub,ok)=>`<button class="wb ${alt[k]===v?'on':''}" data-wk="${k}" data-wv="${v}" aria-pressed="${alt[k]===v}"><b>${title}${me[k]===v?' ★':''}</b><small>${sub}</small><small class="${ok?'ok':'up'} wk">${ok?'✓ Date passed':'⏳ Not yet'}</small></button>`;
  const cats=K.map(v=>{const c=cut(b,'f',v,alt.cty);return block('cat',v,v.replace('EB','EB-'),show(c),passed(c,alt.pd))}).join('');
  const ctys=C.map(v=>{const c=cut(b,'f',alt.cat,v);return block('cty',v,CSHORT[v],show(c),passed(c,alt.pd))}).join('');
  const n=v=>v==null?'n/a':nf(v),mv=v=>v==null?qcBadge('flat','?','Cannot compare'):Math.abs(v)<.5?qcBadge('flat','■','Little or none'):v>0?qcBadge('ok','▲',v.toFixed(0)+' months forward'):qcBadge('up','▼',(-v).toFixed(0)+' months back');
  const verdict=m.fa===w.fa&&m.fl===w.fl?['flat','■','Same filing and approval position']:(+w.fa+ +w.fl)>(+m.fa+ +m.fl)?['ok','▲','The scenario passes more cutoffs']:(+w.fa+ +w.fl)<(+m.fa+ +m.fl)?['up','▼','The scenario passes fewer cutoffs']:['me','↔','The scenario passes different cutoffs'];
  const diff=m.ahead!=null&&w.ahead!=null&&m.ahead!==w.ahead?qcBadge(w.ahead<m.ahead?'ok':'up',w.ahead<m.ahead?'▼':'▲',nf(Math.abs(w.ahead-m.ahead))+(w.ahead<m.ahead?' fewer':' more')+' I-485s listed ahead'):'';
  const rows=[['Final Action cutoff',show(m.f),show(w.f)],['Your date for approval',yes(m.fa),yes(w.fa)],['Dates for Filing cutoff',show(m.d),show(w.d)],['Your date on filing chart',yes(m.fl),yes(w.fl)],['Cutoff movement, 12 months',mv(m.mv),mv(w.mv)],['Pending I-485s ahead',n(m.ahead),n(w.ahead)],['Approved petitions waiting',n(m.wait),n(w.wait)]];
  return `<div class="panel qc"><div class="pb"><h2 style="margin:0 0 4px;font-size:26px">What if my details were different?</h2><p class="meta">Pick a scenario below. ★ marks your current choice. Nothing is saved.</p>
    <p><b>1. Category</b></p><div class="wg">${cats}</div><p><b>2. Country of chargeability</b></p><div class="wg">${ctys}</div>
    <p><b>3. Priority date</b></p><p><input type="date" data-w="pd" aria-label="Scenario priority date" value="${alt.pd||''}"> ${[[-12,'1 year earlier'],[-6,'6 months earlier'],[6,'6 months later'],[12,'1 year later']].map(([v,l])=>`<button class="btn sm" data-ws="${v}">${l}</button>`).join(' ')} <button class="btn sm" data-wr="1">Reset</button></p></div></div>`
   +card('Result',`<div class="ot-a"><small>SHORT ANSWER</small><p>${who(alt)}, ${alt.pd?fmtI(alt.pd):'no date'}: approval cutoff <b>${w.fa?'passed':'not passed'}</b>, filing chart cutoff <b>${w.fl?'passed':'not passed'}</b>.</p></div><div class="qk">${qcBadge(...verdict)}${diff}</div>
    <div style="overflow-x:auto"><table class="ot-t"><thead><tr><th>Compare</th><th>Current<br>${who(me)}<br>${me.pd?fmtI(me.pd):''}</th><th>What if<br>${who(alt)}<br>${alt.pd?fmtI(alt.pd):''}</th></tr></thead><tbody>${rows.map(([l,x,y])=>`<tr><th>${l}</th><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table></div>
    <p class="fine">Cutoffs are for the ${b} bulletin. This month USCIS uses the ${esc(VB.uscisChart)} chart. Passing a cutoff does not mean you are eligible. Changing category or keeping a priority date has legal conditions, so ask an immigration attorney.</p>`)}
const kv=(k,v)=>`<div class="kvr"><span>${k}</span><b>${v}</b></div>`;
const YC=['#4c6ef5','#e8590c','#2b9a66','#9c36b5','#868e96'];
function compareYears(){if(!O)return card('I-485 Tracker','Office data has not loaded.');
  const qs=Object.keys(O.quarters).sort(),all=[...new Set(qs.map(k=>k.slice(0,6)))],code=O.quarters[qs.at(-1)][S.office]?S.office:'TOT',cat=S.ocat??1,c=cat*4;
  let ys=(S.oyears||[]).filter(y=>all.includes(y)).sort();if(!ys.length)ys=all.slice(-2);
  const color=y=>YC[all.indexOf(y)%YC.length],cats=['Family','Employment','Humanitarian','Other','Total'],N=['Received','Approved','Denied','Pending'];
  const val=(k,i,o=code)=>O.quarters[k]?.[o]?.[c+i]??null,f=n=>n==null?'n/a':nf(n),short=n=>n==null?'':new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n);
  const opts=Object.keys(O.quarters[qs.at(-1)]).sort((x,y)=>x==='TOT'?-1:y==='TOT'?1:O.names[x].localeCompare(O.names[y])).map(k=>`<option value="${k}" ${k===code?'selected':''}>${esc(O.names[k])}${k==='TOT'?'':' ('+k+')'}</option>`).join('');
  const years=all.map(y=>`<button class="btn sm ${ys.includes(y)?'pri':''}" data-y="${y}" aria-pressed="${ys.includes(y)}">${ys.includes(y)?'✓ ':''}${y}</button>`).join(' ');
  const summary=ys.map(y=>{const have=qs.filter(k=>k.startsWith(y));
    const sum=i=>{const v=have.map(k=>val(k,i));return v.includes(null)?null:v.reduce((t,n)=>t+n,0)};
    const ap=sum(1),de=sum(2);
    return`<div class="qt" style="border-top:4px solid ${color(y)}"><h3>${y}</h3><p class="meta">${have.length} of 4 quarters</p>${kv('📥 Received',f(sum(0)))}${kv('✓ Approved',f(ap))}${kv('✕ Denied',f(de))}${kv('⏳ Pending, '+have.at(-1).slice(-2),f(val(have.at(-1),3)))}${kv('Denial share',ap!=null&&de!=null&&ap+de?(de/(ap+de)*100).toFixed(1)+'%':'n/a')}</div>`}).join('');
  const chart=i=>{const max=Math.max(1,...ys.flatMap(y=>[1,2,3,4].map(n=>val(y+' Q'+n,i)||0)));
    return card(i===3?'Pending at quarter end':N[i],`<div style="display:flex;gap:10px;align-items:flex-end">${[1,2,3,4].map(n=>`<div style="flex:1;min-width:0;text-align:center"><div style="display:flex;gap:2px;align-items:flex-end;height:150px;border-bottom:1px solid var(--line)">${ys.map(y=>{const v=val(y+' Q'+n,i);return`<div title="${y} Q${n}: ${f(v)}" style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;height:100%"><small style="font-size:10px">${ys.length<4?short(v):''}</small><span style="height:${(v||0)/max*85}%;background:${color(y)};border-radius:4px 4px 0 0"></span></div>`}).join('')}</div><small>Q${n}</small></div>`).join('')}</div>`)};
  const table=`<details><summary>All numbers</summary><div style="overflow-x:auto">${grid(`90px repeat(4,minmax(80px,1fr))`,'<b>Quarter</b>'+N.map(x=>`<b>${x}</b>`).join('')+qs.filter(k=>ys.includes(k.slice(0,6))).map(k=>`<b>${k}</b>`+N.map((_,i)=>`<span>${f(val(k,i))}</span>`).join('')).join(''))}</div></details>`;
  const two='display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))';
  return `<div class="panel qc"><div class="pb"><p><label>Office <select data-o="office">${opts}</select></label></p><p>${cats.map((x,i)=>`<button class="btn sm ${i===cat?'pri':''}" data-cat="${i}">${x}</button>`).join(' ')}</p><p>Fiscal years (pick one or more): ${years}</p></div></div>`
   +card(`${esc(O.names[code])}: ${cats[cat]}`,`<div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">${summary}</div>`)
   +`<div class="qk">${ys.map(y=>`<span class="qb" style="color:${color(y)}">● ${y}</span>`).join('')}</div><div style="${two}">${[0,1,2,3].map(chart).join('')}</div>`+table
   +'<p class="fine">Fiscal years run October to September. Yearly totals for years with fewer than 4 quarters are partial, so compare them with care. n/a means withheld or not loaded. Denial share is not your chance of denial.</p>'}
function snapshot(){const qs=Object.keys(O.quarters).sort(),q=qs.at(-1),code=O.quarters[q][S.office]?S.office:'TOT',last=qs.slice(-12);
  const at=(k,i,o=code)=>O.quarters[k]?.[o]?.[i]??null,f=n=>n==null?'n/a':nf(n),sum=v=>v.includes(null)?null:v.reduce((t,n)=>t+n,0);
  const num=k=>+k.slice(2,6)*4+ +k.slice(-1),year=qs.filter(k=>num(q)-num(k)<4),prior='FY'+(+q.slice(2,6)-1)+q.slice(6),name=esc(O.names[code]);
  const stats=o=>{if(year.length<4)return{};const x=sum(year.map(k=>at(k,17,o))),d=sum(year.map(k=>at(k,18,o))),p=at(q,19,o),ok=x!=null&&d!=null&&x+d>0;
    return{share:ok?x/(x+d)*100:null,months:ok&&p!=null?p/((x+d)/12):null}};
  const me=stats(code),us=stats('TOT'),mo=v=>v==null?'n/a':v>0&&v<1?'<1 mo':Math.round(v)+' mo',pc=v=>v==null?'n/a':v.toFixed(1)+'%';
  const ranked=Object.keys(O.quarters[q]).filter(k=>k!=='TOT'&&at(q,19,k)!=null).sort((x,y)=>at(q,19,y)-at(q,19,x)),rank=ranked.indexOf(code)+1;
  const delta=i=>{const n=at(q,i),o=at(prior,i);if(n==null||!o)return'<small class="meta">no year-earlier figure</small>';const d=(n-o)/o*100;const good=i===17?d>0:(i===18||i===19)?d<0:null,t=good===null||Math.abs(d)<1?'flat':good?'ok':'up';
    return`<div>${qcBadge(t,d>0?'▲':d<0?'▼':'■',Math.abs(d).toFixed(0)+'% vs a year earlier')}</div>`};
  // signals shown under the summary; small differences count as "about the same"
  const tags=[];const p0=at(prior,19),p1=at(q,19),r=at(q,16),a1=at(q,17),d1=at(q,18);
  if(p0&&p1!=null){const c=(p1-p0)/p0*100;tags.push(Math.abs(c)<5?['flat','■','Pending steady']:c<0?['ok','▼','Pending falling']:['up','▲','Pending rising'])}
  if(r!=null&&a1!=null&&d1!=null)tags.push(r>a1+d1?['up','⚠','More received than decided']:['ok','✓','Decisions keeping pace']);
  if(code!=='TOT'&&me.share!=null&&us.share!=null){const g=me.share-us.share;tags.push(Math.abs(g)<3?['flat','■','Approval share near average']:g>0?['ok','▲','Approval share above average']:['up','▼','Approval share below average'])}
  if(code!=='TOT'&&me.months!=null&&us.months){const g=me.months/us.months;tags.push(g>.85&&g<1.15?['flat','■','Clearing pace near average']:g<1?['ok','⚡','Clearing faster than average']:['up','🐢','Clearing slower than average'])}
  if(rank)tags.push(rank<=ranked.length/3?['up','●','High pending volume']:rank<=ranked.length*2/3?['me','●','Medium pending volume']:['ok','●','Low pending volume']);
  const spark=(i,col)=>{const v=last.map(k=>at(k,i)),max=Math.max(1,...v.map(n=>n||0));let pen=false;
    const d=v.map((n,x)=>{if(n==null){pen=false;return''}const p=(pen?'L':'M')+(x*100/Math.max(1,v.length-1)).toFixed(1)+' '+(28-n/max*26).toFixed(1);pen=true;return p}).join('');
    const h=chReg({W:100,H:30,L:0,R:0,T:2,B:2,n:v.length,X:x=>x*100/Math.max(1,v.length-1)},last.map(String),[{a:v,n:'Value',f:n=>n.toLocaleString('en-US')}]);
    return`<svg ${h} viewBox="0 0 100 30" preserveAspectRatio="none" style="height:34px;touch-action:pan-y" aria-hidden="true"><path d="${d}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`};
  const tiles=[['Received',16,'var(--ac)'],['Approved',17,'var(--ok)'],['Denied',18,'var(--warn)'],['Pending',19,'var(--mute)']].map(([l,i,c])=>`<div class="ot" style="border-top:3px solid ${c}"><small class="meta">${l}</small><div class="qn">${f(at(q,i))}</div>${delta(i)}${spark(i,c)}</div>`).join('');
  const versus=(title,x,y,fmt,max,note)=>`<div class="ot"><b>${title}</b>${[[code==='TOT'?'All offices':'This office',x,'me'],['All offices',y,'flat']].slice(0,code==='TOT'?1:2).map(([l,v,c])=>`<div class="qr"><span>${l}</span><i><u class="${c}" style="width:${v==null?0:Math.min(100,v/max*100)}%"></u></i><b>${fmt(v)}</b></div>`).join('')}<small class="meta">${note}</small></div>`;
  const max=Math.max(1,...last.flatMap(k=>[at(k,17)||0,at(k,18)||0]));
  const chart=`<div style="overflow-x:auto"><div style="display:flex;gap:8px;min-width:${last.length*40}px">${last.map(k=>`<div style="flex:1;text-align:center"><div style="display:flex;gap:2px;height:160px;align-items:flex-end;border-bottom:1px solid var(--line)">${[[17,'var(--ok)','Approved'],[18,'var(--warn)','Denied']].map(([i,c,l])=>`<span title="${k} ${l}: ${f(at(k,i))}" style="flex:1;height:${(at(k,i)||0)/max*100}%;background:${c};border-radius:3px 3px 0 0"></span>`).join('')}</div><small>${k.slice(6)}<br>${k.slice(0,6)}</small></div>`).join('')}</div></div>`;
  const table=(first,rows)=>`<div style="overflow-x:auto"><table class="ot-t"><thead><tr><th>${first}</th><th>Received</th><th>Approved</th><th>Denied</th><th>Pending</th></tr></thead><tbody>${rows.map(([l,v],x)=>{const b=first==='Category'?null:rows[x+1]?.[1][3],m=v[3]!=null&&b!=null&&v[3]!==b?(v[3]<b?'<span class="ok oc"> ▼</span>':'<span class="up oc"> ▲</span>'):'';
    return`<tr><th>${l}</th>${v.map((n,i)=>`<td class="${i===1?'ok oc':i===2?'up oc':''}">${f(n)}${i===3?m:''}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>`;
  const cats=[['Family-based',0],['Employment-based',4],['Humanitarian',8],['Other',12],['Total',16]].map(([l,c])=>[l,[0,1,2,3].map(i=>at(q,c+i))]);
  const hist=last.slice().reverse().map(k=>[k,[16,17,18,19].map(i=>at(k,i))]);
  const fy=[...new Set(qs.map(k=>k.slice(0,6)))].reverse().map(y=>{const h=qs.filter(k=>k.startsWith(y));return[y+(h.length<4?` <small>(${h.length} of 4 qtrs)</small>`:''),[...[16,17,18].map(i=>sum(h.map(k=>at(k,i)))),at(h.at(-1),19)]]});
  const opts=Object.keys(O.quarters[q]).sort((x,y)=>x==='TOT'?-1:y==='TOT'?1:O.names[x].localeCompare(O.names[y])).map(k=>`<option value="${k}" ${k===code?'selected':''}>${esc(O.names[k])}${k==='TOT'?'':' ('+k+')'}</option>`).join('');
  return `<div class="panel qc"><div class="pb"><label>Office <select data-o="office">${opts}</select></label>
    <h2 style="margin:14px 0 6px;font-size:26px">${name}: received, approved and pending</h2><p class="meta">Form I-485 · ${q} · official USCIS data${code==='TOT'?'':' · office code '+code}</p>
    <div class="ot-a"><small>SHORT ANSWER</small><p><b>${f(at(q,19))}</b> I-485s were pending at the end of ${q}. In that quarter, <b>${f(at(q,17))}</b> were approved and <b>${f(at(q,18))}</b> denied.${rank?` By pending cases, this office ranks <b>${rank} of ${ranked.length}</b> (1 has the most).`:''}</p></div><div class="qk">${tags.map(t=>qcBadge(...t)).join('')}</div></div></div>
   <div class="ot-g">${tiles}</div><div class="ot-g">${versus('Approved share of decisions, 12 months',me.share,us.share,pc,100,'Not your chance of approval.')}${versus('Months to clear at the past year’s pace',me.months,us.months,mo,Math.max(me.months||0,us.months||0,1),'Our estimate, not a USCIS processing time.')}</div>`
   +card('Approved and denied by quarter',`<div class="qk">${qcBadge('ok','●','Approved')}${qcBadge('up','●','Denied')}</div>${chart}`)+card(`By category, ${q}`,table('Category',cats))+card('Quarter by quarter',table('Quarter',hist)+'<p class="fine">Pending: ▲ rose and ▼ fell compared with the previous loaded quarter.</p>')+card('By fiscal year (October to September)',table('Fiscal year',fy)+'<p class="fine">Pending is the count at the end of the last loaded quarter; do not add it up. n/a means withheld by USCIS or not available. Source: USCIS I-485 quarterly reports.</p>')}
function office(){if(!O)return card('I-485 Tracker','Office data has not loaded.');const v=S.oview||'snap';
  return `<p>${[['snap','Snapshot'],['years','Compare years']].map(([k,l])=>`<button class="btn sm ${k===v?'pri':''}" data-v="${k}">${l}</button>`).join(' ')}</p>`+(v==='years'?compareYears():snapshot())}
function radar(me){const q=Object.keys(Q?.waiting||{}).sort().pop();
  if(!H||!INV||!q)return card('Backlog Radar','Needs bulletin history, inventory data and quarterly data. One of them has not loaded.');
  const ms=months(),b=ms.at(-1),a=ms.at(-13),c=rc||me.cty;
  const data=K.map(k=>{const g=INV.groups[c+'|'+k],x=cut(a,'f',k,c),y=cut(b,'f',k,c);
    const unknown=x!==y&&(rank(x,a)===null||rank(y,b)===null||x==='C'||y==='C');
    return{k,y,mv:unknown?null:Math.round(move(x,y,a,b)/30.4),p:g?g.prior[0]+Object.values(g.months).reduce((t,v)=>t+v[0],0):null,w:Q.waiting[q][c]?.[k]??null}});
  const max=Math.max(1,...data.flatMap(d=>[d.p||0,d.w||0]));
  const badge=d=>{const [t,l]=d.mv===null?['flat',d.y==='C'?'✓ Now current':'? Cannot compare']:d.y==='C'?['ok','✓ Current']:d.mv>0?['ok',`▲ Moved ${d.mv} months forward`]:d.mv<0?['up',`▼ Moved ${-d.mv} months back`]:['up','■ Under a month of movement'];return`<span class="qb ${t}">${l}</span>`};
  const bar=(l,n,t)=>n===null?`<div class="qr"><span>${l}</span><i></i><b>No data</b></div>`:`<div class="qr"><span>${l}</span><i><u class="${t}" style="width:${n/max*100}%"></u></i><b>${nf(n)}</b></div>`;
  const chips=C.map(x=>`<button class="btn sm ${x===c?'pri':''}" data-r="${x}" aria-pressed="${x===c}">${CSHORT[x]}${x===me.cty?' ★':''}</button>`).join(' ');
  return `<p>${chips}</p>`+card(`Backlog Radar: ${CSHORT[c]}`,`<p class="meta">How many are waiting, and has the line moved in the past year?</p><div class="qg" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${data.map(d=>`<div class="qt"${d.k===me.cat&&c===me.cty?' style="border:2px solid var(--ac)"':''}><h3>${d.k.replace('EB','EB-')}${d.k===me.cat&&c===me.cty?' ★ You':''}</h3>${badge(d)}<p class="meta">Final Action cutoff: <b>${show(d.y)}</b></p>${bar('Waiting for a visa',d.w,'up')}${bar('I-485 pending',d.p,'me')}</div>`).join('')}</div><p class="fine">Waiting for a visa: approved petitions, primary applicants only (${q}). I-485 pending: as of ${esc(INV.asOf)}. These can overlap, so do not add them. Movement compares ${a} with ${b} and does not predict what comes next.</p>`)}
function radarMore(me){if(!H||!INV)return'';
  const c=rc||me.cty,t=chart==='d'?'d':'f',ms=months(),last=ms.at(-1),col={EB1:'var(--ac)',EB2:'var(--ok)',EB3:'var(--warn)'},nm=k=>k.replace('EB','EB-');
  const inv=k=>INV.groups[c+'|'+k],tot=g=>g.prior[0]+Object.values(g.months).reduce((s,v)=>s+v[0],0),pd=(me.pd||'').slice(0,7);
  const ahead=g=>g&&pd?g.prior[0]+Object.entries(g.months).reduce((s,[m,v])=>s+(m<pd?v[0]:0),0):null;
  const moved=(k,a,b)=>{const x=cut(a,t,k,c),y=cut(b,t,k,c);return x!==y&&(x==='C'||y==='C'||rank(x,a)===null||rank(y,b)===null)?null:Math.round(move(x,y,a,b)/30.4)};
  const mv=d=>d===null?'<td>n/a</td>':`<td style="color:var(--${d<0?'warn':d>0?'ok':'mute'})">${d>0?'▲ +':d<0?'▼ ':''}${d} mo</td>`;
  const table=`<div style="overflow-x:auto"><table class="ot-t"><thead><tr><th>Category</th><th>Final Action</th><th>Dates for Filing</th><th>1 yr</th><th>3 yr</th><th>5 yr</th><th>Pending I-485</th><th>Ahead of your date</th></tr></thead><tbody>${K.map(k=>{const g=inv(k),n=ahead(g);return`<tr><th>${nm(k)}</th><td>${show(cut(last,'f',k,c))}</td><td>${show(cut(last,'d',k,c))}</td>${[13,37,61].map(i=>mv(ms.length>=i?moved(k,ms.at(-i),last):null)).join('')}<td>${g?nf(tot(g)):'n/a'}</td><td>${n===null?'n/a':nf(n)}</td></tr>`}).join('')}</tbody></table></div>`;
  // cutoff history: x = bulletin month, y = cutoff date (Current plots at the bulletin month)
  const pts=K.map(k=>ms.map(m=>rank(cut(m,t,k,c),m))),vals=pts.flat().filter(v=>v!==null);
  let line='<p class="meta">No history to plot.</p>';
  if(vals.length){const lo=Math.min(...vals),hi=Math.max(...vals,lo+864e5),X=i=>52+i/Math.max(1,ms.length-1)*578,Y=v=>220-(v-lo)/(hi-lo)*205,yr=v=>new Date(v).getUTCFullYear();
    const gridY=[0,.25,.5,.75,1].map(f=>{const v=lo+(hi-lo)*f;return`<line x1="52" x2="630" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v)+4}">${new Date(v).toISOString().slice(0,7)}</text>`}).join('');
    const gridX=ms.map((m,i)=>m.endsWith('-01')?`<text x="${X(i)}" y="240" text-anchor="middle">${m.slice(0,4)}</text>`:'').join('');
    const lines=K.map((k,j)=>{let d='',pen='M';pts[j].forEach((v,i)=>{if(v===null){pen='M';return}d+=pen+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen='L'});
      const dots=pts[j].map((v,i)=>v===null?'':`<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="transparent"><title>${nm(k)}, ${ms[i]} bulletin: ${show(cut(ms[i],t,k,c))}</title></circle>`).join('');return`<path d="${d}" fill="none" stroke="${col[k]}" stroke-width="2.5"/>${dots}`}).join('');
    const mine=Date.parse(me.pd),ml=mine>=lo&&mine<=hi?`<line x1="52" x2="630" y1="${Y(mine)}" y2="${Y(mine)}" stroke="currentColor" stroke-dasharray="5 4"/><text x="630" y="${Y(mine)-5}" text-anchor="end">Your priority date</text>`:'';
    line=`<svg ${chReg({W:640,H:248,L:52,R:10,T:15,B:28,n:ms.length,X},ms.map(m=>m+' bulletin'),K.map((k,j)=>({a:pts[j],n:nm(k),f:(v,i)=>show(cut(ms[i],t,k,c))})))} viewBox="0 0 640 248" role="img" aria-label="Cutoff date history">${gridY}${gridX}${ml}${lines}</svg>`}
  const legend=K.map(k=>`<span style="margin-right:14px"><b style="color:${col[k]}">●</b> ${nm(k)}</span>`).join('');
  const toggle=[['f','Final Action'],['d','Dates for Filing']].map(([v,l])=>`<button class="btn sm ${v===t?'pri':''}" data-c="${v}" aria-pressed="${v===t}">${l}</button>`).join(' ');
  // movement by fiscal year: September bulletin to September bulletin
  const fys=[...new Set(ms.map(m=>+m.slice(0,4)+(+m.slice(5,7)>=10?1:0)))].filter(y=>ms.includes(y-1+'-09'));
  const heat=grid(`56px repeat(${fys.length},minmax(62px,1fr))`,'<b></b>'+fys.map(y=>`<b>FY${y}</b>`).join('')+K.map(k=>`<b>${nm(k)}</b>`+fys.map(y=>{const end=ms.filter(m=>m<=y+'-09').at(-1),d=moved(k,y-1+'-09',end);return`<span class="${d===null?'':cls(d)}">${d===null?'n/a':(d>0?'+':'')+d+' mo'}</span>`}).join('')).join(''));
  const years=[...new Set(K.flatMap(k=>Object.keys(inv(k)?.months||{}).map(m=>m.slice(0,4))))].sort();
  const count=(k,y)=>Object.entries(inv(k)?.months||{}).reduce((s,[m,v])=>s+(m.startsWith(y)?v[0]:0),0),max=Math.max(1,...years.flatMap(y=>K.map(k=>count(k,y))));
  const bars=`<div style="overflow-x:auto"><div style="display:flex;gap:6px;min-width:${years.length*36}px">${years.map(y=>`<div style="flex:1;text-align:center"><div style="display:flex;gap:2px;height:170px;align-items:flex-end;border-bottom:1px solid var(--line)">${K.map(k=>`<span title="${nm(k)}, ${y}: ${nf(count(k,y))}" style="flex:1;height:${count(k,y)/max*100}%;background:${col[k]}"></span>`).join('')}</div><small style="font-size:10px">${y}</small></div>`).join('')}</div></div>`;
  return card(`At a glance: ${CSHORT[c]}`,table+`<p class="fine">Movement columns follow the ${t==='d'?'Dates for Filing':'Final Action'} chart. “Ahead of your date” counts listed I-485s with an earlier priority month, as of ${esc(INV.asOf)}.</p>`)
    +card('Cutoff date history',`<p>${toggle}</p><p>${legend}</p>${line}<p class="fine">A higher line means a later cutoff. A drop is a retrogression.</p>`)
    +card('Movement by fiscal year',heat+'<p class="fine">Green moved forward, red moved back. The latest year is to date.</p>')
    +card('Pending I-485s by priority date year',`<p>${legend}</p>${bars}<p class="fine">Listed cases only; earlier years and counts USCIS withholds are not drawn.</p>`)}

function qmap(me){const g=INV?.groups[me.cty+'|'+me.cat];if(!g)return card('Queue Map','No inventory data for your category and country.');
  const keys=Object.keys(g.months).filter(k=>g.months[k][0]||g.months[k][1]).sort();if(!keys.length)return card('Queue Map','No listed cases.');
  const max=Math.max(1,...keys.map(k=>g.months[k][0])),years=[...new Set(keys.map(k=>k.slice(0,4)))],f=String(VB.fad[me.cat]?.[me.cty]).slice(0,7),d=String(VB.dff[me.cat]?.[me.cty]).slice(0,7),mine=(me.pd||'').slice(0,7);
  if(mine&&!years.includes(mine.slice(0,4)))years.push(mine.slice(0,4));
  const cells=years.sort().map(y=>`<b>${y}</b>`+[...MON].map((_,i)=>{const k=y+'-'+String(i+1).padStart(2,'0'),[n,w]=g.months[k]||[0,0];return`<span class="${k===mine?'mine':''}" style="background:color-mix(in srgb,var(--ac) ${n?12+Math.round(n/max*55):0}%,var(--sub))" title="${k}: ${nf(n)}">${n?nf(n):w?'·':''}${k===f?' ⚑':''}${k===d?' 📄':''}</span>`}).join('')).join('');
  return card(`Queue Map: ${me.cat.replace('EB','EB-')}, ${CSHORT[me.cty]}`,grid('48px repeat(12,minmax(46px,1fr))','<b></b>'+[...MON].map(x=>`<b>${x}</b>`).join('')+cells)+`<p class="fine">Pending I-485s by priority date month, as of ${esc(INV.asOf)}. Outlined: your month. ⚑ Final Action cutoff. 📄 Dates for Filing cutoff. · count withheld by USCIS.</p>`)}
function draw(){const me=vbGet(PDC);dash.hidden=!view;$('#main').style.display=$('#insp').style.display=view?'none':'';
  nav.querySelectorAll('button').forEach(b=>b.className=b.dataset.d===view?'on':'');if(!view)return;
  dash.innerHTML=`<p class="meta">${me.cat.replace('EB','EB-')}, ${CSHORT[me.cty]}, priority date ${fmtI(me.pd)}. Change these in the Priority date tracker.</p>`+{sig:signals,rad:m=>radar(m)+radarMore(m),off:office,spill:window.spillView||(()=>card('Spillover Tracker','spillover.js has not loaded. Check that it is next to index.html.')),ead:window.i765View||(()=>card('I-765 Tracker','i765.js has not loaded. Check that it is next to index.html.')),what:whatif}[view](me)}
window.redrawDash=draw;
dash.onclick=e=>{const z=e.target.closest('[data-wk],[data-ws],[data-wr]');if(z){const{wk,wv,ws,wr}=z.dataset;
  if(wk)alt[wk]=wv;else if(wr)alt=null;else if(alt.pd){const d=new Date(alt.pd+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+ +ws);alt.pd=d.toISOString().slice(0,10)}draw();return}
const w=e.target.dataset.v;if(w){S.oview=w;save();draw();return}
const y=e.target.dataset.y;if(y){const all=[...new Set(Object.keys(O.quarters).sort().map(k=>k.slice(0,6)))];let v=(S.oyears||[]).filter(k=>all.includes(k));if(!v.length)v=all.slice(-2);
  v=v.includes(y)?v.filter(k=>k!==y):[...v,y];S.oyears=v.length?v:[y];save();draw();return}const n=e.target.dataset.cat;if(n){S.ocat=+n;save();draw();return}const{c,r}=e.target.dataset;if(c)chart=c;if(r)rc=r;if(c||r)draw()};
dash.onchange=e=>{if(e.target.dataset.o){S.office=e.target.value;save();draw();return}const k=e.target.dataset.w;if(k){alt[k]=e.target.value;draw()}};
nav.parentElement.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d){view=d.dataset.d;draw()}else if(e.target.closest('button')){view=null;draw()}},true);
// Details edited on a case also drive the tracker analytics and dashboards.
const sync=e=>{if(!e.composedPath().some(n=>n.id==='insp'||n.id==='main'))return;
  setTimeout(()=>{const c=S.cases[S.sel];if(c&&!c.sample&&S.vb?.[S.sel]){S.vb.__pd=Object.assign({},S.vb[S.sel]);save()}qcDraw();draw()})};
document.addEventListener('change',sync,true);
const get=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
Promise.all([get('data/visa-history.json'),get('data/quarterly.json'),get('data/i485.json')]).then(([h,q,o])=>{H=h;Q=q;O=o;draw()});
})();
