/* I-765 Tracker: work permit (EAD) analytics. Uses the helpers and styles of dashboards.js. */
(()=>{
let D=null;
const YC=['#4c6ef5','#e8590c','#2b9a66','#9c36b5','#868e96'],M=['Received','Approved','Denied','Pending'],COL=['var(--ac)','var(--ok)','var(--warn)','var(--mute)'];
const T={TOT:'All filing types',INI:'Initial',REN:'Renewal',REP:'Replacement'};
const card=(t,b)=>`<div class="panel qc"><div class="ph"><h2>${t}</h2></div><div class="pb">${b}</div></div>`;
const f=n=>n==null?'n/a':nf(n),sum=v=>v.includes(null)?null:v.reduce((a,b)=>a+b,0),pc=v=>v==null?'n/a':v.toFixed(1)+'%';
const table=(first,rows)=>`<div style="overflow-x:auto"><table class="ot-t"><thead><tr><th>${first}</th>${M.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([l,v])=>`<tr><th>${l}</th>${v.map(n=>`<td>${f(n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const bars=(keys,series,label,w=34)=>{const max=Math.max(1,...series.flatMap(s=>keys.map(k=>s.get(k)||0)));
  return`<div style="overflow-x:auto"><div style="display:flex;gap:6px;min-width:${keys.length*w}px">${keys.map(k=>`<div style="flex:1;text-align:center"><div style="display:flex;gap:2px;height:160px;align-items:flex-end;border-bottom:1px solid var(--line)">${series.map(s=>`<span title="${label(k)} ${s.name}: ${f(s.get(k))}" style="flex:1;height:${(s.get(k)||0)/max*100}%;background:${s.col};border-radius:3px 3px 0 0"></span>`).join('')}</div><small style="font-size:10px">${label(k)}</small></div>`).join('')}</div></div>`};
window.i765View=()=>{
  if(!D)return card('I-765 Tracker','I-765 data has not loaded.');
  const P=D.periods,all=Object.keys(P).sort(),qs=all.filter(k=>k.includes(' Q')),q=qs.at(-1),years=[...new Set(all.map(k=>k.slice(0,6)))];
  const code=P[q][S.ead]?S.ead:'C09',type=T[S.eadType]?S.eadType:'TOT',view=S.eadView||'snap',name=code+' · '+esc(D.names[code]||code);
  const at=(k,i,c=code,t=type)=>P[k]?.[c]?.[t]?.[i]??null;
  // a fiscal year adds its quarters; pending is the last quarter's count
  const fyv=(y,i)=>{const h=all.filter(k=>k.startsWith(y));return i===3?at(h.at(-1),3):sum(h.map(k=>at(k,i)))};
  const btn=(on,attr,l)=>`<button class="btn sm ${on?'pri':''}" ${attr} aria-pressed="${on}">${l}</button>`;
  const opts=Object.keys(P[q]).sort((a,b)=>a==='TOTAL'?-1:b==='TOTAL'?1:a.localeCompare(b)).map(c=>`<option value="${c}" ${c===code?'selected':''}>${c==='TOTAL'?'All categories':c+' · '+esc(D.names[c]||c)}</option>`).join('');
  const head=`<p>${btn(view==='snap','data-v765="snap"','Snapshot')} ${btn(view==='years','data-v765="years"','Compare years')}</p>
  <div class="panel qc"><div class="pb"><label>Eligibility category <select data-ead="ead" style="max-width:100%">${opts}</select></label><p>${Object.entries(T).map(([k,l])=>btn(k===type,`data-t765="${k}"`,l)).join(' ')}</p></div></div>`;
  const note='<p class="fine">C09 is the category for a pending I-485. Fiscal years run October to September. Reports through FY2024 are annual and have no pending count. Source: USCIS I-765 data.</p>';
  if(view==='years'){
    let ys=(S.eadYears||[]).filter(y=>years.includes(y)).sort();if(!ys.length)ys=years.slice(-2);
    const color=y=>YC[ys.indexOf(y)%YC.length];
    return head+card('Fiscal years (pick one or more)',years.map(y=>btn(ys.includes(y),`data-y765="${y}"`,y)).join(' '))
      +card(name,`<div style="overflow-x:auto">${table('Fiscal year',ys.map(y=>[`<span style="color:${color(y)}">●</span> ${y}`,[0,1,2,3].map(i=>fyv(y,i))]))}</div>`)
      +[0,1,2].map(i=>card(M[i],bars(ys,[{name:M[i],col:COL[i],get:y=>fyv(y,i)}],y=>y))).join('')+note}
  const prior='FY'+(+q.slice(2,6)-1)+q.slice(6),last=qs.slice(-4);
  const stats=c=>{const a=sum(last.map(k=>at(k,1,c))),d=sum(last.map(k=>at(k,2,c))),p=at(q,3,c),ok=a!=null&&d!=null&&a+d>0;
    return{share:ok?a/(a+d)*100:null,months:ok&&p!=null?p/((a+d)/12):null}};
  const me=stats(code),us=stats('TOTAL'),[r,a,d,p]=[0,1,2,3].map(i=>at(q,i)),p0=at(prior,3);
  const tags=[];
  if(p0&&p!=null){const c=(p-p0)/p0*100;tags.push(Math.abs(c)<5?['flat','■','Pending steady']:c<0?['ok','▼','Pending falling']:['up','▲','Pending rising'])}
  if(r!=null&&a!=null&&d!=null)tags.push(r>a+d?['up','⚠','More received than decided']:['ok','✓','Decisions keeping pace']);
  const delta=i=>{const n=at(q,i),o=at(prior,i);if(n==null||!o)return'<small class="meta">no year-earlier figure</small>';const x=(n-o)/o*100,good=i===1?x>0:i>1?x<0:null;
    return`<div>${qcBadge(good===null||Math.abs(x)<1?'flat':good?'ok':'up',x>0?'▲':x<0?'▼':'■',Math.abs(x).toFixed(0)+'% vs a year earlier')}</div>`};
  const tiles=M.map((l,i)=>`<div class="ot" style="border-top:3px solid ${COL[i]}"><small class="meta">${l}</small><div class="qn">${f(at(q,i))}</div>${delta(i)}${bars(qs,[{name:l,col:COL[i],get:k=>at(k,i)}],()=>'',0)}</div>`).join('');
  const versus=(title,x,y,fmt,max,n)=>`<div class="ot"><b>${title}</b>${[['This category',x,'me'],['All categories',y,'flat']].map(([l,v,c])=>`<div class="qr"><span>${l}</span><i><u class="${c}" style="width:${v==null?0:v/max*100}%"></u></i><b>${fmt(v)}</b></div>`).join('')}<small class="meta">${n}</small></div>`;
  const mo=v=>v==null?'n/a':v<1?'<1 mo':Math.round(v)+' mo';
  const top=Object.keys(P[q]).filter(c=>c!=='TOTAL').sort((x,y)=>(at(q,3,y)||0)-(at(q,3,x)||0)).slice(0,10);
  return head+`<div class="panel qc"><div class="pb"><h2 style="margin:0 0 6px;font-size:26px">${name}</h2><p class="meta">Form I-765 · ${q} · ${T[type]}</p><div class="ot-a"><small>SHORT ANSWER</small><p><b>${f(p)}</b> I-765s were pending at the end of ${q}. In that quarter, <b>${f(a)}</b> were approved and <b>${f(d)}</b> denied.</p></div><div class="qk">${tags.map(t=>qcBadge(...t)).join('')}</div></div></div>
  <div class="ot-g">${tiles}</div><div class="ot-g">${versus('Approved share of decisions, 12 months',me.share,us.share,pc,100,'Not your chance of approval.')}${versus('Months to clear at the past year’s pace',me.months,us.months,mo,Math.max(me.months||0,us.months||0,1),'Our estimate, not a USCIS processing time.')}</div>`
  +card('Approved and denied by quarter',`<div class="qk">${qcBadge('ok','●','Approved')}${qcBadge('up','●','Denied')}</div>`+bars(qs,[1,2].map(i=>({name:M[i],col:COL[i],get:k=>at(k,i)})),k=>k.slice(6)+' '+k.slice(0,6)))
  +card(`By filing type, ${q}`,table('Filing type',Object.entries(T).map(([t,l])=>[l,[0,1,2,3].map(i=>at(q,i,code,t))])))
  +card(`Ten categories with the most pending, ${q}`,table('Category',top.map(c=>[`<span title="${esc(D.names[c]||c)}">${c}</span>`,[0,1,2,3].map(i=>at(q,i,c))])))
  +card('Quarter by quarter',table('Quarter',qs.slice().reverse().map(k=>[k,[0,1,2,3].map(i=>at(k,i))])))
  +card('Long-term trend by fiscal year',bars(years,[{name:'Received',col:COL[0],get:y=>fyv(y,0)}],y=>y.slice(2)))+note};
const dash=()=>document.getElementById('dash');
document.addEventListener('click',e=>{if(!dash()?.contains(e.target))return;const{v765,t765,y765}=e.target.dataset;
  if(v765)S.eadView=v765;else if(t765)S.eadType=t765;else if(y765){const v=S.eadYears?.length?S.eadYears:[...new Set(Object.keys(D.periods).sort().map(k=>k.slice(0,6)))].slice(-2);S.eadYears=v.includes(y765)?v.filter(y=>y!==y765):[...v,y765]}else return;
  save();redrawDash()});
document.addEventListener('change',e=>{if(e.target.dataset.ead){S.ead=e.target.value;save();redrawDash()}});
fetch('data/i765.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{D=j;window.redrawDash?.()}).catch(()=>{});
})();
