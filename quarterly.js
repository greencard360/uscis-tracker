/* Quarterly USCIS views: approved petitions awaiting a visa, and I-485 workload. */
(()=>{
let D=null;
const card=(i,t,b)=>`<div class="panel qc"><div class="ph"><h2>${i} ${t}</h2></div><div class="pb">${b}</div></div>`;
const tile=(l,n)=>`<div class="qt"><small>${l}</small><div class="qn">${nf(n)}</div></div>`;
const bar=(l,n,max,c,note='')=>`<div class="qr"><span>${l}</span><i><u class="${c}" style="width:${n/max*100}%"></u></i><b>${nf(n)}${note}</b></div>`;
const none='<p class="meta">Not loaded yet. Add the USCIS quarterly spreadsheet to data/quarterly.</p>';
function hidden(v){const q=Object.keys(D?.waiting||{}).sort().pop(),c=q&&D.waiting[q][v.cty];
  if(!c)return card('🧊','The hidden line',q?'<p class="meta">No figures for your country.</p>':none);
  const max=Math.max(1,...Object.values(c));
  return card('🧊','The hidden line',`<p class="meta">Approved petitions awaiting a visa, ${esc(CSHORT[v.cty])}, ${q}</p><div class="qg">${tile('★ Your category, '+v.cat.replace('EB','EB-'),c[v.cat])}</div>${Object.entries(c).map(([k,n])=>bar(k.replace('EB','EB-')+(k===v.cat?' ★':''),n,max,k===v.cat?'me':'flat')).join('')}<p class="fine">Primary applicants only, so family members are not counted. This may overlap with pending I-485s. Do not add the two.</p>`)}
function load(){const qs=Object.keys(D?.work||{}).sort().slice(-8);
  if(!qs.length)return card('⚖️','USCIS workload: employment I-485s',none);
  const q=qs.at(-1),w=D.work[q],done=w.approved+w.denied,gap=w.received-done,max=Math.max(1,...qs.flatMap(k=>[D.work[k].received,D.work[k].approved+D.work[k].denied]));
  return card('⚖️','USCIS workload: employment I-485s',`<p><span class="qb ${gap>0?'up':'down'}">${gap>0?'▲ '+nf(gap)+' more received than decided':'▼ '+nf(-gap)+' more decided than received'}</span></p><div class="qg">${tile('📥 Received',w.received)}${tile('✓ Approved',w.approved)}${tile('✕ Denied',w.denied)}${tile('⏳ Pending',w.pending)}</div><div class="qk"><span class="qb up">● Received</span><span class="qb down">● Decided</span></div>${qs.map(k=>`<b class="meta">${k}</b>${bar('Received',D.work[k].received,max,'up')}${bar('Decided',D.work[k].approved+D.work[k].denied,max,'down')}`).join('')}<p class="fine">National totals for ${q} and earlier quarters, across all employment categories. Decided means approved plus denied.</p>`)}
function draw(){const q=$('#qc');if(!q)return;let el=$('#qtr');
  if(!el){el=document.createElement('div');el.id='qtr';q.parentNode.querySelector('.tabs').before(el)}
  el.innerHTML=hidden(vbGet(PDC))+load()}
const base=qcDraw;qcDraw=function(){base();draw()};
draw();
fetch('data/quarterly.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{D=j;draw()}).catch(()=>{});
})();
