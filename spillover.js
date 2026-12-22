/* Spillover Tracker: family-to-employment visa spillover. Uses the helpers and styles of dashboards.js. */
(()=>{
let D=null;
const K=['EB1','EB2','EB3','EB4','EB5'],P=[.286,.286,.286,.071,.071],YC=['#4c6ef5','#e8590c','#2b9a66','#9c36b5','#868e96'];
const card=(t,b)=>`<div class="panel qc"><div class="ph"><h2>${t}</h2></div><div class="pb">${b}</div></div>`;
const f=n=>n==null?'n/a':nf(n),nm=k=>k.replace('EB','EB-');
const table=(head,rows)=>`<div style="overflow-x:auto"><table class="ot-t"><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([l,...v])=>`<tr><th>${l}</th>${v.map(n=>`<td>${f(n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const bars=(keys,get,col)=>{const max=Math.max(1,...keys.map(k=>get(k)||0));
  return`<div style="overflow-x:auto"><div style="display:flex;gap:6px;min-width:${keys.length*44}px">${keys.map(k=>`<div style="flex:1;text-align:center"><div style="display:flex;height:160px;align-items:flex-end;border-bottom:1px solid var(--line)"><span title="FY${k}: ${f(get(k))}" style="flex:1;height:${(get(k)||0)/max*100}%;background:${col};border-radius:3px 3px 0 0"></span></div><small style="font-size:10px">FY${k}</small></div>`).join('')}</div></div>`};
const btn=(on,attr,l)=>`<button class="btn sm ${on?'pri':''}" ${attr} aria-pressed="${on}">${l}</button>`;
window.spillView=me=>{
  if(!D)return card('Spillover Tracker','Spillover data has not loaded.');
  const L=D.limits,U=D.usage,years=Object.keys(L).sort(),used=Object.keys(U).sort(),y=years.at(-1);
  const i=Math.max(0,K.indexOf(K.includes(S.spCat)?S.spCat:me.cat)),cat=K[i],view=S.spView||'snap';
  const extra=k=>L[k]-140000,share=k=>Math.round(extra(k)*P[i]),total=k=>D.totals[k]??(U[k]?U[k].reduce((a,b)=>a+b,0):null);
  const head=`<p>${btn(view==='snap','data-vsp="snap"','Snapshot')} ${btn(view==='years','data-vsp="years"','Compare years')}</p>
  <div class="panel qc"><div class="pb">${K.map(k=>btn(k===cat,`data-csp="${k}"`,nm(k))).join(' ')}</div></div>`;
  const note=`<p class="fine">Spillover is the employment limit minus 140,000. Category shares of it are calculated from statutory percentages, not counted. Usage: DHS through FY2023 (FY2021–2023 rounded), State Department visa numbers from FY2024, so compare across that line with care. Updated ${esc(D.updated)}.</p>`;
  if(view==='years'){
    let ys=(S.spYears||[]).filter(k=>years.includes(k)).sort();if(!ys.length)ys=years.slice(-3);
    return head+card('Fiscal years (pick one or more)',years.map(k=>btn(ys.includes(k),`data-ysp="${k}"`,'FY'+k)).join(' '))
      +card(`${nm(cat)} compared`,table(['Fiscal year','EB limit','Spillover',nm(cat)+' share',nm(cat)+' used'],ys.map(k=>[`<span style="color:${YC[years.indexOf(k)%5]}">●</span> FY${k}`,L[k],extra(k),share(k),U[k]?.[i]])))
      +card('Spillover',bars(ys,extra,'var(--ac)'))+note}
  const u=used.at(-1),tile=(l,v,s)=>`<div class="ot" style="border-top:3px solid var(--ac)"><small class="meta">${l}</small><div class="qn">${f(v)}</div><small class="meta">${s}</small></div>`;
  return head+`<div class="panel qc"><div class="pb"><h2 style="margin:0 0 6px;font-size:26px">${nm(cat)} spillover</h2><div class="ot-a"><small>SHORT ANSWER</small><p>FY${y} has <b>${f(extra(y))}</b> spillover visas. The statutory ${nm(cat)} share is about <b>${f(share(y))}</b>.</p></div></div></div>
  <div class="ot-g">${tile('EB limit',L[y],'FY'+y)}${tile('Spillover',extra(y),'FY'+y)}${tile(nm(cat)+' share',share(y),'calculated')}${tile(nm(cat)+' used',U[u]?.[i],'FY'+u)}</div>`
  +card('Spillover by fiscal year',bars(years,extra,'var(--ac)'))
  +card(`${nm(cat)} green cards by fiscal year`,bars(used,k=>U[k][i],'var(--ok)'))
  +card('Green cards by category',table(['Fiscal year',...K.map(nm),'Total'],used.slice().reverse().map(k=>['FY'+k,...U[k],total(k)])))
  +card('Adjusted inside the US (I-485)',table(['Fiscal year',...K.map(nm),'Total'],Object.keys(D.aos).sort().reverse().map(k=>['FY'+k,...K.map((_,j)=>D.aosByCategory[k]?.[j]),D.aos[k]])))+note};
document.addEventListener('click',e=>{if(!document.getElementById('dash')?.contains(e.target))return;const{vsp,csp,ysp}=e.target.dataset;
  if(vsp)S.spView=vsp;else if(csp)S.spCat=csp;else if(ysp){const v=S.spYears?.length?S.spYears:Object.keys(D.limits).sort().slice(-3);S.spYears=v.includes(ysp)?v.filter(k=>k!==ysp):[...v,ysp]}else return;
  save();redrawDash()});
fetch('data/spillover.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{D=j;window.redrawDash?.()}).catch(()=>{});
})();
