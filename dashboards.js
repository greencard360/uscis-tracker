/* Sidebar dashboards: Bulletin Signals, Backlog Radar, Queue Map. */
(()=>{
const C=['ROW','CN','IN','MX','PH'],K=['EB1','EB2','EB3'],MON='JFMAMJJASOND';
let H=null,Q=null,O=null,view=null,chart='f',rc=null,alt=null;
document.head.insertAdjacentHTML('beforeend',`<style>#dash{grid-column:2/-1;min-width:0;padding:28px 32px}@media(max-width:860px){#dash{grid-column:1/-1;padding:16px}}
#dash[hidden]{display:none}#dnav button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:8px 10px;border-radius:10px;cursor:pointer}#dnav button.on{background:var(--sub);font-weight:600}
.dg{display:grid;gap:4px;font-size:12px;overflow-x:auto}.dg>*{padding:7px 4px;text-align:center;border-radius:6px;background:var(--sub);white-space:nowrap}
.dg .adv{background:color-mix(in srgb,var(--ok) 25%,transparent)}.dg .back{background:color-mix(in srgb,var(--warn) 35%,transparent)}.dg .mine{outline:2px solid var(--ac);outline-offset:-2px}#dash svg{width:100%;height:auto;fill:currentColor;font-size:12px}</style>`);
const nav=document.createElement('div');nav.id='dnav';
nav.innerHTML='<p class="meta">Insights</p>'+[['sig','📶 Bulletin Signals'],['rad','🫧 Backlog Radar'],['off','🏢 Office Insights'],['map','🗺️ Queue Map'],['dist','📏 Distance to Cutoff'],['sea','🍂 Season Patterns'],['what','🔀 What If']].map(([k,l])=>`<button data-d="${k}">${l}</button>`).join('');
$('#list').after(nav);
const dash=document.createElement('div');dash.id='dash';dash.hidden=true;$('#main').after(dash);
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
// months still to go; 0 once passed; null when there is no usable cutoff
function gap(x,m){const v=cut(m,chart,x.cat,x.cty);if(v==='C'||(/^\d{4}-/.test(v)&&x.pd<v))return 0;return /^\d{4}-/.test(v)?Math.max(.1,(Date.parse(x.pd)-Date.parse(v))/864e5/30.4):null}
function distance(me){if(!H||!me.pd)return card('Distance to Cutoff','Needs bulletin history and your priority date.');
  const list=months().slice(-24).map(m=>[m,gap(me,m)]),now=list.at(-1)[1],then=list.at(-13)?.[1];
  const max=Math.max(1,...list.map(x=>x[1]||0)),m1=n=>n.toFixed(1);
  const head=now===null?'No cutoff listed this month':now===0?'✓ Your date has passed the cutoff':m1(now)+' months of priority dates to go';
  const trend=now===null||then==null?'':Math.abs(then-now)<.5?qcBadge('flat','■','About the same as a year ago'):now<then?qcBadge('ok','▼',m1(then-now)+' months closer than a year ago'):qcBadge('up','▲',m1(now-then)+' months farther than a year ago');
  return toggle()+card('Distance to Cutoff',`<div class="qn">${head}</div><p>${trend}</p>${list.map(([m,g])=>`<div class="qr"><span>${m}</span><i><u class="${g===0?'ok':'me'}" style="width:${g===0?100:(g||0)/max*100}%"></u></i><b>${g===null?'n/a':g===0?'✓':m1(g)}</b></div>`).join('')}<p class="fine">Green ✓ means your date was past that month’s cutoff. The gap is measured in priority dates, not in waiting time.</p>`)}
function season(me){if(!H)return card('Season Patterns','Visa Bulletin history has not loaded.');
  const ms=months(),r=Array.from({length:12},()=>({a:0,s:0,b:0}));
  for(let i=1;i<ms.length;i++){const d=move(cut(ms[i-1],chart,me.cat,me.cty),cut(ms[i],chart,me.cat,me.cty),ms[i-1],ms[i]),x=r[+ms[i].slice(5)-1];x[d>0?'a':d<0?'b':'s']++}
  const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return toggle()+card(`Season Patterns: ${who(me)}`,`<div class="qk">${qcBadge('ok','▲','Advanced')}${qcBadge('flat','■','No change')}${qcBadge('up','▼','Moved back')}</div>${[9,10,11,0,1,2,3,4,5,6,7,8].map(i=>{const x=r[i],n=x.a+x.s+x.b||1,seg=(v,c)=>`<u class="${c}" style="width:${v/n*100}%"></u>`;return`<div class="qr"><span>${names[i]}${i===9?' (new FY)':''}</span><i style="display:flex">${seg(x.a,'ok')}${seg(x.s,'flat')}${seg(x.b,'up')}</i><b>▲${x.a} ■${x.s} ▼${x.b}</b></div>`}).join('')}<p class="fine">Counts of bulletins from ${ms[1]} to ${ms.at(-1)}, listed in fiscal-year order. Each month has only a few years behind it, so treat this as history, not a forecast.</p>`)}
function whatif(me){if(!H)return card('What If','Visa Bulletin history has not loaded.');
  alt=alt||{cat:me.cat==='EB2'?'EB3':'EB2',cty:me.cty,pd:me.pd};
  const ms=months(),b=ms.at(-1),a=ms.at(-13);
  const col=(t,x)=>{const g=INV?.groups[x.cty+'|'+x.cat],my=(x.pd||'').slice(0,7),f=cut(b,'f',x.cat,x.cty),d=cut(b,'d',x.cat,x.cty),old=cut(a,'f',x.cat,x.cty);
    const passed=v=>v==='C'||(!!v&&/^\d{4}-/.test(v)&&x.pd<v)?'✓ Passed':'⏳ Not yet';
    const mv=old!==f&&[old,f].some(v=>!/^\d{4}-/.test(v))?'Cannot compare':(move(old,f,a,b)/30.4).toFixed(1)+' months';
    return`<div class="qt"><h3>${t}</h3><p class="meta">${who(x)}, ${x.pd?fmtI(x.pd):'no date'}</p>${kv('Final Action',show(f))}${kv('Your date',passed(f))}${kv('Dates for Filing',show(d))}${kv('Your date',passed(d))}${kv('Moved in 12 months',mv)}${kv('I-485s ahead',g&&my&&+my.slice(0,4)>=INV.firstYear?nf(ahead(g,my).n)+'+':'Not available')}</div>`};
  const sel=(k,list,label)=>`<select data-w="${k}" aria-label="${k}">${list.map(v=>`<option value="${v}" ${alt[k]===v?'selected':''}>${label(v)}</option>`).join('')}</select>`;
  return card('What If',`<p>Compare with: ${sel('cat',K,v=>v.replace('EB','EB-'))} ${sel('cty',C,v=>CSHORT[v])} <input type="date" data-w="pd" aria-label="priority date" value="${alt.pd||''}"></p><div class="qg" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${col('Current details',me)}${col('What if',alt)}</div><p class="fine">Nothing here changes your saved details. Cutoffs are for ${b}. Changing category or keeping a priority date has legal conditions, so check with an immigration attorney.</p>`)}
const kv=(k,v)=>`<div class="kvr"><span>${k}</span><b>${v}</b></div>`;
function office(){if(!O)return card('Office Insights','Office data has not loaded.');
  const qs=Object.keys(O.quarters).sort(),q=qs.at(-1),code=O.quarters[q][S.office]?S.office:'TOT',cat=S.ocat??1,c=cat*4;
  const cats=['Family','Employment','Humanitarian','Other','Total'];
  const get=(k,o=code)=>{const v=O.quarters[k][o];return v?v.slice(c,c+4):[null,null,null,null]};
  const f=n=>n==null?'n/a':nf(n),share=([,a,d])=>a==null||d==null||!(a+d)?'n/a':(d/(a+d)*100).toFixed(1)+'%';
  const [r,a,d,p]=get(q),done=a==null||d==null?null:a+d;
  const flow=r==null||done==null?'':r>done?qcBadge('up','▲',nf(r-done)+' more received than decided'):qcBadge('ok','▼',nf(done-r)+' more decided than received');
  const opts=Object.keys(O.quarters[q]).sort((x,y)=>x==='TOT'?-1:y==='TOT'?1:O.names[x].localeCompare(O.names[y])).map(k=>`<option value="${k}" ${k===code?'selected':''}>${esc(O.names[k])}${k==='TOT'?'':' ('+k+')'}</option>`).join('');
  const bars=(i,t)=>{const max=Math.max(1,...qs.map(k=>get(k)[i]||0));return qs.map(k=>{const n=get(k)[i];return`<div class="qr"><span>${k}</span><i><u class="${t}" style="width:${(n||0)/max*100}%"></u></i><b>${f(n)}</b></div>`}).join('')};
  const tiles=[['📥 Received',r],['✓ Approved',a],['✕ Denied',d],['⏳ Pending',p]].map(([l,n])=>`<div class="qt"><small>${l}</small><div class="qn">${f(n)}</div></div>`).join('');
  return `<p><label>Office <select data-o="office">${opts}</select></label> ${cats.map((x,i)=>`<button class="btn sm ${i===cat?'pri':''}" data-cat="${i}">${x}</button>`).join(' ')}</p>`
   +card(`${esc(O.names[code])}: ${cats[cat]}, ${q}`,`<p>${flow}</p><div class="qg">${tiles}</div><p class="meta">Denials as a share of decisions: <b>${share(get(q))}</b> (all offices ${share(get(q,'TOT'))})</p>`)
   +card('Pending at quarter end',bars(3,'me'))+card('Approved',bars(1,'ok'))+card('Denied',bars(2,'up')+`<p class="fine">Only loaded quarters are shown, so there may be gaps between them. n/a means withheld by USCIS or not reported. These are broad categories, not EB-1, EB-2 or EB-3. A denial share is not your chance of denial.</p>`)}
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
function qmap(me){const g=INV?.groups[me.cty+'|'+me.cat];if(!g)return card('Queue Map','No inventory data for your category and country.');
  const keys=Object.keys(g.months).filter(k=>g.months[k][0]||g.months[k][1]).sort();if(!keys.length)return card('Queue Map','No listed cases.');
  const max=Math.max(1,...keys.map(k=>g.months[k][0])),years=[...new Set(keys.map(k=>k.slice(0,4)))],f=String(VB.fad[me.cat]?.[me.cty]).slice(0,7),d=String(VB.dff[me.cat]?.[me.cty]).slice(0,7),mine=(me.pd||'').slice(0,7);
  if(mine&&!years.includes(mine.slice(0,4)))years.push(mine.slice(0,4));
  const cells=years.sort().map(y=>`<b>${y}</b>`+[...MON].map((_,i)=>{const k=y+'-'+String(i+1).padStart(2,'0'),[n,w]=g.months[k]||[0,0];return`<span class="${k===mine?'mine':''}" style="background:color-mix(in srgb,var(--ac) ${n?12+Math.round(n/max*55):0}%,var(--sub))" title="${k}: ${nf(n)}">${n?nf(n):w?'·':''}${k===f?' ⚑':''}${k===d?' 📄':''}</span>`}).join('')).join('');
  return card(`Queue Map: ${me.cat.replace('EB','EB-')}, ${CSHORT[me.cty]}`,grid('48px repeat(12,minmax(46px,1fr))','<b></b>'+[...MON].map(x=>`<b>${x}</b>`).join('')+cells)+`<p class="fine">Pending I-485s by priority date month, as of ${esc(INV.asOf)}. Outlined: your month. ⚑ Final Action cutoff. 📄 Dates for Filing cutoff. · count withheld by USCIS.</p>`)}
function draw(){const me=vbGet(PDC);dash.hidden=!view;$('#main').style.display=$('#insp').style.display=view?'none':'';
  nav.querySelectorAll('button').forEach(b=>b.className=b.dataset.d===view?'on':'');if(!view)return;
  dash.innerHTML=`<p class="meta">${me.cat.replace('EB','EB-')}, ${CSHORT[me.cty]}, priority date ${fmtI(me.pd)}. Change these in the Priority date tracker.</p>`+{sig:signals,rad:radar,map:qmap,off:office,dist:distance,sea:season,what:whatif}[view](me)}
dash.onclick=e=>{const n=e.target.dataset.cat;if(n){S.ocat=+n;save();draw();return}const{c,r}=e.target.dataset;if(c)chart=c;if(r)rc=r;if(c||r)draw()};
dash.onchange=e=>{if(e.target.dataset.o){S.office=e.target.value;save();draw();return}const k=e.target.dataset.w;if(k){alt[k]=e.target.value;draw()}};
nav.parentElement.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d){view=d.dataset.d;draw()}else if(e.target.closest('button')){view=null;draw()}},true);
// Details edited on a case also drive the tracker analytics and dashboards.
const sync=e=>{if(!e.composedPath().some(n=>n.id==='insp'||n.id==='main'))return;
  setTimeout(()=>{const c=S.cases[S.sel];if(c&&!c.sample&&S.vb?.[S.sel]){S.vb.__pd=Object.assign({},S.vb[S.sel]);save()}qcDraw();draw()})};
document.addEventListener('change',sync,true);
const get=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
Promise.all([get('data/visa-history.json'),get('data/quarterly.json'),get('data/i485.json')]).then(([h,q,o])=>{H=h;Q=q;O=o;draw()});
})();
