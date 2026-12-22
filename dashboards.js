/* Sidebar dashboards: Bulletin Signals, Backlog Radar, Queue Map. */
(()=>{
const C=['ROW','CN','IN','MX','PH'],K=['EB1','EB2','EB3'],MON='JFMAMJJASOND';
let H=null,Q=null,view=null,chart='f';
document.head.insertAdjacentHTML('beforeend',`<style>#dash{grid-column:2/-1;min-width:0;padding:28px 32px}@media(max-width:860px){#dash{grid-column:1/-1;padding:16px}}
#dash[hidden]{display:none}#dnav button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:8px 10px;border-radius:10px;cursor:pointer}#dnav button.on{background:var(--sub);font-weight:600}
.dg{display:grid;gap:4px;font-size:12px;overflow-x:auto}.dg>*{padding:7px 4px;text-align:center;border-radius:6px;background:var(--sub);white-space:nowrap}
.dg .adv{background:color-mix(in srgb,var(--ok) 25%,transparent)}.dg .back{background:color-mix(in srgb,var(--warn) 35%,transparent)}.dg .mine{outline:2px solid var(--ac);outline-offset:-2px}#dash svg{width:100%;height:auto;fill:currentColor;font-size:12px}</style>`);
const nav=document.createElement('div');nav.id='dnav';
nav.innerHTML='<p class="meta">Insights</p>'+[['sig','📶 Bulletin Signals'],['rad','🫧 Backlog Radar'],['map','🗺️ Queue Map']].map(([k,l])=>`<button data-d="${k}">${l}</button>`).join('');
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
function radar(me){const q=Object.keys(Q?.waiting||{}).sort().pop();
  if(!H||!INV||!q)return card('Backlog Radar','Needs bulletin history, inventory data and quarterly data. One of them has not loaded.');
  const ms=months(),b=ms.at(-1),a=ms.at(-13),pts=[],skip=[];
  C.forEach(c=>K.forEach(k=>{const g=INV.groups[c+'|'+k],x=cut(a,'f',k,c),y=cut(b,'f',k,c),name=`${CSHORT[c]} ${k.replace('EB','EB-')}`;
    if(!g||(x!==y&&(rank(x,a)===null||rank(y,b)===null||x==='C'||y==='C'))){skip.push(name);return}
    pts.push({c,k,name,x:move(x,y,a,b)/30.4,y:g.prior[0]+Object.values(g.months).reduce((t,v)=>t+v[0],0),w:Q.waiting[q][c]?.[k]||0})}));
  const lo=Math.min(0,...pts.map(p=>p.x)),hi=Math.max(1,...pts.map(p=>p.x)),my=Math.max(1,...pts.map(p=>p.y)),mw=Math.max(1,...pts.map(p=>p.w));
  const X=v=>90+(v-lo)/(hi-lo)*580,Y=v=>370-v/my*320,col={ROW:'#2a9d8f',CN:'#e76f51',IN:'#4c6ef5',MX:'#8ab17d',PH:'#b56576'};
  const svg=`<svg viewBox="0 0 740 430" role="img" aria-label="Bubble chart of backlog and cutoff movement"><path d="M60 20V390H720" fill="none" stroke="currentColor" opacity=".3"/><text x="8" y="14">Pending I-485s (top ${nf(my)})</text><text x="400" y="422" text-anchor="middle">Cutoff movement in 12 months (${Math.round(lo)} to ${Math.round(hi)} months)</text>${pts.sort((p,r)=>r.w-p.w).map(p=>`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${5+Math.sqrt(p.w/mw)*38}" fill="${col[p.c]}" fill-opacity=".45" stroke="${p.c===me.cty&&p.k===me.cat?'currentColor':col[p.c]}" stroke-width="${p.c===me.cty&&p.k===me.cat?3:1}"><title>${p.name}: ${nf(p.y)} pending, ${nf(p.w)} approved waiting, ${p.x.toFixed(1)} months</title></circle><text x="${X(p.x)}" y="${Y(p.y)+4}" text-anchor="middle">${p.c} ${p.k.slice(2)}</text>`).join('')}</svg>`;
  const rows=grid('repeat(4,minmax(80px,1fr))','<b>Group</b><b>Pending I-485</b><b>Approved waiting</b><b>Moved (months)</b>'+[...pts].sort((p,r)=>r.w-p.w).map(p=>`<span>${p.name}</span><span>${nf(p.y)}</span><span>${nf(p.w)}</span><span>${p.x.toFixed(1)}</span>`).join(''));
  return card('Backlog Radar',svg+`<p class="fine">Bubble size: approved petitions awaiting a visa (${q}, primary applicants). Height: pending I-485s as of ${esc(INV.asOf)}. Final Action movement ${a} to ${b}. The two counts may overlap, so do not add them.${skip.length?' Not plotted: '+skip.join(', ')+'.':''}</p>`+rows)}
function qmap(me){const g=INV?.groups[me.cty+'|'+me.cat];if(!g)return card('Queue Map','No inventory data for your category and country.');
  const keys=Object.keys(g.months).filter(k=>g.months[k][0]||g.months[k][1]).sort();if(!keys.length)return card('Queue Map','No listed cases.');
  const max=Math.max(1,...keys.map(k=>g.months[k][0])),years=[...new Set(keys.map(k=>k.slice(0,4)))],f=String(VB.fad[me.cat]?.[me.cty]).slice(0,7),d=String(VB.dff[me.cat]?.[me.cty]).slice(0,7),mine=(me.pd||'').slice(0,7);
  if(mine&&!years.includes(mine.slice(0,4)))years.push(mine.slice(0,4));
  const cells=years.sort().map(y=>`<b>${y}</b>`+[...MON].map((_,i)=>{const k=y+'-'+String(i+1).padStart(2,'0'),[n,w]=g.months[k]||[0,0];return`<span class="${k===mine?'mine':''}" style="background:color-mix(in srgb,var(--ac) ${n?12+Math.round(n/max*55):0}%,var(--sub))" title="${k}: ${nf(n)}">${n?nf(n):w?'·':''}${k===f?' ⚑':''}${k===d?' 📄':''}</span>`}).join('')).join('');
  return card(`Queue Map: ${me.cat.replace('EB','EB-')}, ${CSHORT[me.cty]}`,grid('48px repeat(12,minmax(46px,1fr))','<b></b>'+[...MON].map(x=>`<b>${x}</b>`).join('')+cells)+`<p class="fine">Pending I-485s by priority date month, as of ${esc(INV.asOf)}. Outlined: your month. ⚑ Final Action cutoff. 📄 Dates for Filing cutoff. · count withheld by USCIS.</p>`)}
function draw(){const me=vbGet(PDC);dash.hidden=!view;$('#main').style.display=$('#insp').style.display=view?'none':'';
  nav.querySelectorAll('button').forEach(b=>b.className=b.dataset.d===view?'on':'');if(!view)return;
  dash.innerHTML=`<p class="meta">${me.cat.replace('EB','EB-')}, ${CSHORT[me.cty]}, priority date ${fmtI(me.pd)}. Change these in the Priority date tracker.</p>`+{sig:signals,rad:radar,map:qmap}[view](me)}
dash.onclick=e=>{const c=e.target.dataset.c;if(c){chart=c;draw()}};
nav.parentElement.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d){view=d.dataset.d;draw()}else if(e.target.closest('button')){view=null;draw()}},true);
// Details edited on a case also drive the tracker analytics and dashboards.
const sync=e=>{if(!e.composedPath().some(n=>n.id==='insp'||n.id==='main'))return;
  setTimeout(()=>{const c=S.cases[S.sel];if(c&&!c.sample&&S.vb?.[S.sel]){S.vb.__pd=Object.assign({},S.vb[S.sel]);save()}qcDraw();draw()})};
document.addEventListener('change',sync,true);
const get=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
Promise.all([get('data/visa-history.json'),get('data/quarterly.json')]).then(([h,q])=>{H=h;Q=q;draw()});
})();
