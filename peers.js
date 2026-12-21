/* Peer comparison from USCIS inventory data only. Collects nothing. */
(()=>{
const kv=(k,v)=>`<div class="kvr"><span>${k}</span><b>${v}</b></div>`;
function official(v){const g=INV?.groups[v.cty+'|'+v.cat],m=(v.pd||'').slice(0,7);
  if(!g||+m.slice(0,4)<INV.firstYear)return'<p class="meta">No USCIS inventory figures for your selection.</p>';
  const last=Object.keys(g.months).filter(k=>g.months[k][0]>0||g.months[k][1]).sort().pop();
  if(last&&m>last){const mon=k=>new Date(k+'-15').toLocaleDateString('en-US',{month:'long',year:'numeric'});
    return`<p>${qcBadge('up','⏳','No I-485s listed for your month')}</p><p>The newest priority month USCIS lists for your category and country is <b>${mon(last)}</b>. Yours is <b>${mon(m)}</b>.</p><p class="meta">This usually happens when a priority date is not yet eligible for I-485 filing, so those applicants do not appear in this count. It does not mean nobody is waiting. See <b>The hidden line</b> for approved petitions awaiting a visa.</p>`}
  const cell=g.months[m]||[0,0],a=ahead(g,m).n,all=g.prior[0]+Object.values(g.months).reduce((t,c)=>t+c[0],0);
  const pts=(INV.hist||[]).map(h=>({d:h.asOf,c:h.groups[v.cty+'|'+v.cat]?.months[m]})).filter(x=>x.c),max=Math.max(1,...pts.map(x=>x.c[0]));
  return kv('Still pending with your priority month',cell[1]&&!cell[0]?'Withheld by USCIS':nf(cell[0])+(cell[1]?'+':''))
    +(all?kv('Where you stand',`about ${Math.round(a/all*100)}% of listed pending cases have earlier months`):'')
    +(pts.some(x=>x.c[0]||x.c[1])?'<h3>Your month across reports</h3>'+pts.map(x=>`<div class="qr"><span>${esc(x.d)}</span><i><u class="me" style="width:${x.c[0]/max*100}%"></u></i><b>${nf(x.c[0])}${x.c[1]?'+':''}</b></div>`).join(''):'')}
function draw(){const q=$('#qc');if(!q)return;let el=$('#peer');if(!el){el=document.createElement('div');el.id='peer';q.after(el)}
  el.innerHTML=`<div class="panel qc"><div class="ph"><h2>📊 Cases like yours</h2></div><div class="pb">${official(vbGet(PDC))}<p class="fine">Grouped by priority date month, not filing month. EB-2 NIW is not separated from other EB-2. A smaller count does not mean those cases were approved. USCIS inventory does not show RFEs, interview waivers or processing time for this group.</p></div></div>`}
const base=qcDraw;qcDraw=function(){base();draw()};
draw();
})();
