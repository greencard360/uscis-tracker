/* Spillover Tracker: family-to-employment visa spillover. Uses the helpers and styles of dashboards.js. */
(()=>{
let D=null;
const K=['EB1','EB2','EB3','EB4','EB5'],P=[.286,.286,.286,.071,.071],YC=['#4c6ef5','#e8590c','#2b9a66','#9c36b5','#868e96'];
const card=(t,b)=>`<div class="panel qc"><div class="ph"><h2>${t}</h2></div><div class="pb">${b}</div></div>`;
const f=n=>n==null?'n/a':nf(n),nm=k=>k.replace('EB','EB-');
const table=(head,rows)=>`<div style="overflow-x:auto"><table class="ot-t"><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([l,...v])=>`<tr><th>${l}</th>${v.map(n=>`<td>${typeof n==='string'?n:f(n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const COL=['#4c6ef5','#2b9a66','#e8590c','#9c36b5','#868e96'];
// horizontal bars: each row is [label, [segments], text]
const hbars=(rows,cols)=>{const max=Math.max(1,...rows.map(r=>r[1].reduce((a,b)=>a+b,0)));
  return rows.map(([l,v,t])=>`<div style="display:grid;grid-template-columns:58px 1fr 92px;gap:10px;align-items:center;margin:7px 0"><small>${l}</small><div style="display:flex;height:18px">${v.map((n,j)=>`<span title="${f(n)}" style="width:${n/max*100}%;background:${cols[j]}"></span>`).join('')}</div><small style="text-align:right"><b>${t}</b></small></div>`).join('')};
const btn=(on,attr,l)=>`<button class="btn sm ${on?'pri':''}" ${attr} aria-pressed="${on}">${l}</button>`;
const say=t=>`<div class="ot-a" style="margin-bottom:14px"><small>WHAT THIS MEANS</small><p>${t}</p></div>`;
window.spillView=me=>{
  if(!D)return card('Spillover Tracker','Spillover data has not loaded.');
  const L=D.limits,U=D.usage,years=Object.keys(L).sort(),used=Object.keys(U).sort(),y=years.at(-1),p=years.at(-2),u=used.at(-1);
  const i=Math.max(0,K.indexOf(K.includes(S.spCat)?S.spCat:me.cat)),cat=K[i],c=nm(cat),view=['snap','lim','gc','aos','years'].includes(S.spView)?S.spView:'snap';
  const extra=k=>L[k]-140000,share=k=>Math.round(extra(k)*P[i]),total=k=>D.totals[k]??(U[k]?U[k].reduce((a,b)=>a+b,0):null);
  const pct=(a,b)=>Math.round(a/b*100)+'%',peak=years.reduce((a,k)=>extra(k)>extra(a)?k:a);
  // DHS total for FY2024, so the inside-US share compares DHS with DHS
  const dhs=k=>k==='2024'?171120:total(k),ak=Object.keys(D.aos).sort(),al=ak.at(-1);
  const newest=years.slice().reverse(),diff=extra(y)-extra(p),mine=L[u]*P[i];
  const head=`<p>${[['snap','Overview'],['lim','Limits & spillover'],['gc','Green cards by category'],['aos','Adjusted inside US (I-485)'],['years','Compare years']].map(([k,l])=>btn(view===k,`data-vsp="${k}"`,l)).join(' ')}</p>
  <div class="panel qc"><div class="pb">Your category: ${K.map(k=>btn(k===cat,`data-csp="${k}"`,nm(k))).join(' ')}</div></div>`;
  const note=`<p class="fine">Spillover = employment limit minus 140,000. Category shares are calculated from statutory percentages (EB-1 to EB-3 28.6%, EB-4 and EB-5 7.1%), not counted. Green cards: DHS through FY2023 (FY2021–2023 rounded), State Department visa numbers from FY2024, so compare across that line with care. Updated ${esc(D.updated)}.</p>`;
  const tile=(l,v,s)=>`<div class="ot" style="border-top:3px solid var(--ac)"><small class="meta">${l}</small><div class="qn">${v}</div><small class="meta">${s}</small></div>`;
  const limits=card('Extra visas (spillover) by year',hbars(newest.map(k=>['FY'+k,[extra(k)],f(extra(k))]),['var(--ac)']))
    +card('Limits and spillover',table(['Fiscal year','EB limit','Spillover',c+' share of spillover'],newest.map(k=>['FY'+k,L[k],extra(k),share(k)])));
  const cards=card('Green cards by category',`<p>${K.map((k,j)=>`<span style="color:${COL[j]}">●</span> ${nm(k)}`).join(' ')}</p>`+hbars(used.slice().reverse().map(k=>['FY'+k,U[k],f(total(k))]),COL)+table(['Fiscal year',...K.map(nm),'Total','Share of limit'],used.slice().reverse().map(k=>['FY'+k,...U[k],total(k),pct(total(k),L[k])])));
  const inside=card('Adjusted inside the US (I-485)',hbars(ak.slice().reverse().map(k=>['FY'+k,[D.aos[k]],f(D.aos[k])]),['var(--ok)'])+table(['Fiscal year',...K.map(nm),'Total','Share inside US'],ak.slice().reverse().map(k=>['FY'+k,...K.map((_,j)=>D.aosByCategory[k]?.[j]??'–'),D.aos[k],pct(D.aos[k],dhs(k))]))+'<p class="fine">– means the category split is not in our data.</p>');
  if(view==='lim')return head+say(`FY${y} has <b>${f(extra(y))}</b> extra employment visas, ${diff>=0?'up':'down'} ${f(Math.abs(diff))} from FY${p}. The biggest year was FY${peak} with ${f(extra(peak))}.`)+limits+note;
  if(view==='gc')return head+say(`In FY${u}, <b>${f(U[u][i])}</b> ${c} green cards were counted, ${pct(U[u][i],mine)} of the category’s starting share (${f(Math.round(mine))}). Over 100% means it also received unused numbers from elsewhere.`)+cards+note;
  if(view==='aos')return head+say(`In FY${al}, <b>${pct(D.aos[al],dhs(al))}</b> of employment green cards went to people already in the US who filed Form I-485.`)+inside+note;
  if(view==='years'){
    let ys=(S.spYears||[]).filter(k=>years.includes(k)).sort();if(!ys.length)ys=used.slice(-3);
    const row=(l,g)=>[l,...ys.map(k=>g(k)??'–')];
    return head+card('Pick one or more years',years.map(k=>btn(ys.includes(k),`data-ysp="${k}"`,'FY'+k)).join(' '))
      +card('Side by side',table(['Measure',...ys.map(k=>'FY'+k)],[row('EB limit',k=>L[k]),row('Spillover',extra),row(c+' share of spillover',share),row(c+' green cards',k=>U[k]?.[i]),row('All EB green cards',total),row('Adjusted inside US',k=>D.aos[k])]))+note}
  return head+say(`FY${y} has <b>${f(extra(y))}</b> spillover visas, ${diff>=0?'up':'down'} from ${f(extra(p))} in FY${p}. About <b>${f(share(y))}</b> of them start in ${c}. This is ${pct(extra(y),extra(peak))} of the FY${peak} peak. It does not predict your priority date.`)
  +`<div class="ot-g">${tile('EB limit, FY'+y,f(L[y]),'140,000 base + spillover')}${tile(c+' starting share',f(Math.round(L[y]*P[i])),'of the FY'+y+' limit')}${tile(c+' green cards',f(U[u][i]),'latest count, FY'+u)}${tile('Inside the US',pct(D.aos[al],dhs(al)),'filed I-485, FY'+al)}</div>`+limits+cards+inside+note};
document.addEventListener('click',e=>{if(!document.getElementById('dash')?.contains(e.target))return;const{vsp,csp,ysp}=e.target.dataset;
  if(vsp)S.spView=vsp;else if(csp)S.spCat=csp;else if(ysp){const v=S.spYears?.length?S.spYears:Object.keys(D.usage).sort().slice(-3);S.spYears=v.includes(ysp)?v.filter(k=>k!==ysp):[...v,ysp]}else return;
  save();redrawDash()});
fetch('data/spillover.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{D=j;window.redrawDash?.()}).catch(()=>{});
})();
