/* GCHE2 · Herramientas: buscador, categorías, ficha de cada herramienta, favoritas y calculadora de la barra */
(()=>{
'use strict';
const G=window.G,D=window.HXD;if(!G||!D)return;
const {$,icon,toast,store,vib}=G;
const COL='#ed6300';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const T=D.T,CATS=D.CATS,BY={};T.forEach(x=>BY[x.id]=x);
['news2','findrisc','phq9','gad7','auditc','capurro','yesavage'].forEach(k=>BY[k]&&(BY[k].pts=true));
const deCat=c=>T.filter(x=>x.c===c);
const VALS={};
let fav=store.get('gche2-hfav',[]),rec=store.get('gche2-hrec',[]);
const ICAT=['bolt','heart','lungs','<path d="M7 4c3 0 4 3 4 6s2 6 6 6M5 20c4 0 6-2 6-5"/>','drop','<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>','brain','<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>','<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>','bone','<path d="M12 3c4 0 7 3 7 7 0 6-7 11-7 11S5 16 5 10c0-4 3-7 7-7z"/>','baby','preg','elder','<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>','<path d="M4 20c2-6 6-9 12-9M8 6a4 4 0 1 0 8 0"/>','flask','swap','<path d="M4 6h16M4 12h10M4 18h6"/>','<path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/>'];

/* rutas */
const owns=h=>h==='herramientas'||h.startsWith('herramientas-');
const head=(trail,title,lead,acts)=>`<nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a>${trail.map(([t,h])=>`<span>›</span>${h?`<a href="#${h}">${esc(t)}</a>`:`<b>${esc(t)}</b>`}`).join('')}</nav><div class="phead" id="phead"><div><h1 class="rise" style="--i:1">${esc(title)}</h1>${lead?`<p class="lead rise" style="--i:2">${lead}</p>`:''}</div>${acts?`<div class="hact">${acts}</div>`:''}</div>`;
const pinBtn=h=>{const on=G.isPinned&&G.isPinned(h);return `<button class="pin glass${on?' on':''}" id="pinB" aria-label="${on?'Quitar de fijados':'Fijar en inicio'}">${icon('<path d="M12 17v4M8 3h8l-1 6 3 4H6l3-4z"/>',20)}</button>`};
const kid=(t,s,ic,h,k)=>`<a class="card kid glass rise" style="--i:${Math.min(k,14)+3}" href="#${h}"><span class="glow"></span><span class="sheen"></span><span class="ic">${icon(ic,22)}</span><div><b>${esc(t)}</b><p>${esc(s)}</p></div><span class="go">${G.arrow}</span></a>`;
const show=(h,el)=>{el.style.cssText='--c:'+COL;const p=h.split('-');
  try{
    if(p[1]==='vacunas'&&window.VX)return VX.calc(el,p.slice(2));
    if(p[1]==='t')return vTool(el,BY[p.slice(2).join('-')]);
    if(p[1]===undefined)return vHome(el);
    const k=+p[1];if(k===0)return vHome(el,true);
    const cat=CATS[k-1];if(!cat)return vHome(el);
    if(p[2]!==undefined){const x=deCat(cat)[+p[2]];return x?vTool(el,x):vCat(el,cat,k)}
    return vCat(el,cat,k);
  }catch(e){console.error(e);el.innerHTML=`<div class="cx">${head([['Herramientas','herramientas']],'Algo salió mal',esc(e.message))}</div>`}};
const hTool=x=>'herramientas-t-'+x.id;
const fila=x=>`<a class="cx-item" href="#${hTool(x)}"><span class="av" style="background:linear-gradient(135deg,#ed6300,#ffb829)">${icon(ICAT[CATS.indexOf(x.c)]||'gauge',16)}</span><span><b>${esc(x.t)}</b><small>${esc(x.c)}${x.s?' · '+esc(x.s):''}</small></span>${fav.includes(x.id)?'<span class="cx-tag" style="--c:#ed6300">★</span>':''}</a>`;

/* sinónimos: buscar por lo que necesitas, no solo por el nombre de la escala */
const SYN={coma:'glasgow',conciencia:'glasgow fagerstrom minicog cam',craneo:'glasgow canct',traumatismo:'glasgow canct nexus canccerv ottawatob',neumonia:'curb65 pafi',pulmon:'curb65 wellstep perc pafi gaa',rinon:'ckdepi cockcroft schwartz albuminuria fena',renal:'ckdepi cockcroft schwartz albuminuria fena',creatinina:'ckdepi cockcroft schwartz',higado:'childpugh meld3 meldna gasa',cirrosis:'childpugh meld3 meldna gasa',sangrado:'blatchford hasbled psp',infarto:'heart timi killip qtc',corazon:'heart timi killip cha2ds2va hasbled qtc lee',arritmia:'cha2ds2va hasbled qtc',fibrilacion:'cha2ds2va hasbled',trombosis:'wellstvp wellstep perc',embolia:'wellstep perc',sepsis:'qsofa sofa sirs news2',infeccion:'qsofa sofa sirs centor',garganta:'centor',faringitis:'centor',apendicitis:'alvarado',abdomen:'alvarado bisap',pancreatitis:'bisap',diabetes:'findrisc dmcrit homa eag',glucosa:'dmcrit homa eag nacorr',sodio:'nacorr adrogue aguaLibre fena osm',potasio:'ag',acido:'ag gaso',gasometria:'gaso pafi gaa ag',evc:'nihss abcd2 rankin',cerebral:'nihss abcd2 rankin hunthess',depresion:'phq9 yesavage',ansiedad:'gad7',alcohol:'auditc',tabaco:'paqano fagerstrom',fumador:'paqano fagerstrom',embarazo:'sdg fppus bishop ganancia preecl',gestacion:'sdg fppus capurro',parto:'bishop sdg',recien:'apgar silverman capurro',nacido:'apgar silverman capurro',nino:'schwartz westley flacc holliday hidratacion apgar',pediatria:'schwartz westley flacc holliday hidratacion',diarrea:'hidratacion holliday',deshidratacion:'hidratacion holliday',liquidos:'holliday goteo parkland',quemadura:'parkland nueves',anciano:'barthel lawton yesavage frail sarcf braden morse cam',adulto:'barthel lawton frail',caidas:'morse frail',ulcera:'braden',delirium:'cam',cirugia:'asa lee apfel psp',anestesia:'asa apfel lee',obesidad:'imc cintura mifflin pideal',peso:'imc pideal convcorp',nutricion:'mnasf mifflin imc',colesterol:'ldl',anemia:'mentzer reti sattf',neutrofilos:'can',derrame:'light',unidades:'convlab convcorp',infusion:'goteo',estadistica:'2x2 bayes nnt',presion:'pa_nom choque',hipertension:'pa_nom',choque:'choque news2 qsofa',dolor:'flacc',melanoma:'abcde',piel:'abcde braden nueves',tobillo:'ottawatob',rodilla:'ottawarod',cuello:'nexus canccerv',ronquido:'stopbang',apnea:'stopbang',vomito:'apfel',nausea:'apfel'};
const MAS=['glasgow','curb65','ckdepi','imc','wellstvp','qsofa','centor','sdg','apgar','heart','childpugh','gaso'];
const vHome=(el,foco)=>{
  const favs=fav.map(i=>BY[i]).filter(Boolean),recs=rec.map(i=>BY[i]).filter(Boolean).slice(0,8),mas=MAS.map(i=>BY[i]).filter(Boolean);
  const chip=x=>{const t=x.t.replace(/^Escala (de )?|^Puntuación (de )?|^Clasificación (de )?|^Método (de )?/,'');return `<a class="hx-chip" href="#${hTool(x)}">${esc(t.charAt(0).toUpperCase()+t.slice(1))}</a>`};
  el.innerHTML=`<div class="cx">${head([['Herramientas']],'Herramientas',`${T.length} escalas, calculadoras e interpretadores, cada una con su referencia bibliográfica`,(G.ILL?G.ILL.herramientas:'')+pinBtn('herramientas'))}
  <label class="sinput cx-search glass" data-tut="hx-buscar">${icon('search',18)}<input id="hq" type="search" placeholder="Escribe lo que necesitas: coma, neumonía, riñón, Apgar…" autocomplete="off" aria-label="Buscar herramienta"></label><div id="hres" class="cx-list"></div>
  <div id="hxHome">
  ${favs.length?`<div class="hx-sec rise" style="--i:3" data-tut="hx-favs"><p class="lbl">Favoritas</p><div class="hx-chips">${favs.map(chip).join('')}</div></div>`:''}
  ${recs.length?`<div class="hx-sec rise" style="--i:4"><p class="lbl">Recientes</p><div class="hx-chips">${recs.map(chip).join('')}</div></div>`:''}
  <div class="hx-sec rise" style="--i:5" data-tut="hx-mas"><p class="lbl">Las más usadas</p><div class="hx-chips">${mas.map(chip).join('')}</div></div>
  <a class="hx-vac glass rise" style="--i:6;margin-bottom:12px" href="#herramientas-practica"><span class="ic">${icon('target',22)}</span><span><b>Practicar escalas</b><small>Te da los datos; tú sumas e interpretas</small></span>${G.arrow}</a>
  <a class="hx-vac glass rise" style="--i:6" href="#herramientas-vacunas"><span class="ic">${icon('<path d="M18 2l4 4M15 5l4 4M10 9l5 5M4 15l5 5M7 12l5 5-3 3-5-5zM14 7l3 3-6 6"/>',22)}</span><span><b>Vacunas</b><small>Cartilla 2026 por grupo: niños, adolescentes, adultos, adultos mayores y embarazadas</small></span>${G.arrow}</a>
  <p class="lbl rise" style="--i:7">Por especialidad</p><div class="hx-cats" data-tut="hx-cats">${CATS.map((c,i)=>{const n=deCat(c).length;return `<a class="hx-cat glass rise" style="--i:${Math.min(i,12)+7}" href="#herramientas-${i+1}"><span class="ic">${icon(ICAT[i]||'gauge',20)}</span><b>${esc(c)}</b><small>${n?`${n} ${n===1?'herramienta':'herramientas'}`:'Próximamente'}</small></a>`}).join('')}</div>
  <details class="hx-az glass"><summary>Todas de la A a la Z <small>${T.length}</small></summary><div class="cx-list">${T.slice().sort((a,b)=>a.t.localeCompare(b.t,'es')).map(fila).join('')}</div></details>
  </div></div>`;
  const q=$('#hq'),res=$('#hres'),home=$('#hxHome');q.addEventListener('input',()=>{const r=buscarT(q.value),v=q.value.trim()&&esVac(q.value)?`<a class="cx-item" href="#herramientas-vacunas"><span class="av" style="background:linear-gradient(135deg,#ed6300,#ffb829)">${icon('gauge',16)}</span><span><b>Vacunas: cartilla por grupo</b><small>Programa de Vacunación Universal 2026</small></span></a>`:'';const on=!!q.value.trim();home.hidden=on;res.innerHTML=on?(v+(r.length?r.slice(0,20).map(fila).join(''):(v?'':'<p class="cx-empty">Sin resultados. Prueba con otra palabra, por ejemplo «riñón» o «embarazo».</p>'))):''});
  if(foco||matchMedia('(hover: hover) and (pointer: fine)').matches)setTimeout(()=>q.focus({preventScroll:true}),300)};
const buscarT=q=>{q=norm(q.trim());if(!q)return[];const w=q.split(/\s+/);
  const base=T.filter(x=>{const s=norm(x.t+' '+x.s+' '+x.c+' '+x.id);return w.every(p=>s.includes(p))});
  const ids=new Set();w.forEach(p=>Object.keys(SYN).forEach(k=>{if(k.startsWith(p)&&p.length>=3)SYN[k].split(' ').forEach(i=>ids.add(i))}));
  const extra=[...ids].map(i=>BY[i]).filter(x=>x&&!base.includes(x));return base.concat(extra)};
const vCat=(el,cat,k)=>{const L=deCat(cat);
  el.innerHTML=`<div class="cx">${head([['Herramientas','herramientas'],[cat]],cat,L.length?`${L.length} ${L.length===1?'herramienta':'herramientas'}`:'Información pendiente',pinBtn('herramientas-'+k))}<div class="kids">${L.map((x,i)=>kid(x.t,x.s||'',ICAT[k-1]||'gauge',hTool(x),i)).join('')}</div></div>`};

/* ficha de herramienta */
let CUR=null;
const vTool=(el,x)=>{if(!x){el.innerHTML=`<div class="cx">${head([['Herramientas','herramientas']],'Herramienta no encontrada','')}</div>`;return}
  CUR=x;rec=[x.id,...rec.filter(i=>i!==x.id)].slice(0,10);store.set('gche2-hrec',rec);
  const k=CATS.indexOf(x.c)+1,pac=window.CX&&CX.pacienteActual&&CX.pacienteActual();const usaPac=pac&&x.f.some(f=>f.pk&&pac[f.pk]!=null);
  const I=window.HXINFO,items=x.f.filter(f=>f.t==='s'||f.t==='c'||f.t==='n').map(f=>f.l),para=(I&&I.txt(x.id))||x.s||'';
  el.innerHTML=`<div class="cx">${head([['Herramientas','herramientas'],[x.c,'herramientas-'+k],[x.t]],x.t,esc(x.s||''))}
  <div class="hxw"><aside class="hx-info glass rise" style="--i:3">
    ${I?`<div class="hx-art${I.propia(x.id)?' propia':''}">${I.ilus(x.id,x.c)}</div>`:''}<span class="hx-tag">${esc(x.c)}</span>
    ${para?`<h3>Para qué sirve</h3><p>${esc(para)}</p>`:''}
    ${items.length?`<h3>Qué evalúa</h3><ul class="hx-items">${items.slice(0,10).map(t=>`<li>${esc(t)}</li>`).join('')}${items.length>10?`<li class="mas">y ${items.length-10} más</li>`:''}</ul>`:''}
    ${x.tr&&x.tr.length?`<h3>Cómo se interpreta</h3><ul class="hx-tr">${x.tr.map(t=>`<li class="${t[2]||''}"><i></i>${esc(t[1])}</li>`).join('')}</ul>`:''}
    <details class="hx-bib"><summary>Bibliografía (${x.ref.length})</summary><ol class="hx-ref">${x.ref.map(r=>`<li>${esc(r)}</li>`).join('')}</ol></details></aside>
   <div class="hx-use"><div class="cx-row hx-acts">${`<button class="cxb gris sm" id="hFav">${fav.includes(x.id)?'★ En favoritas':'☆ Agregar a favoritas'}</button>`}${usaPac?`<button class="cxb gris sm" id="hPac">${icon('person',16)}Usar datos de ${esc(pac.nombre.split(' ')[0])}</button>`:''}<button class="cxb gris sm" id="hClr">Limpiar</button></div>
    <div class="cx-sec glass" id="hForm"></div><div class="hx-res glass" id="hRes"></div></div></div>
  <button class="hx-mini glass" id="hMini" hidden></button></div>`;
  VALS[x.id]=VALS[x.id]||{};pintaForm();calc();
  $('#hFav').onclick=()=>{fav=fav.includes(x.id)?fav.filter(i=>i!==x.id):[x.id,...fav];store.set('gche2-hfav',fav);$('#hFav').textContent=fav.includes(x.id)?'★ En favoritas':'☆ Agregar a favoritas';vib();toast(fav.includes(x.id)?'Agregada a favoritas':'Quitada de favoritas')};
  $('#hClr').onclick=()=>{VALS[x.id]={};pintaForm();calc()};
  if(usaPac)$('#hPac').onclick=()=>{const v=VALS[x.id];x.f.forEach(f=>{if(f.pk&&pac[f.pk]!=null)v[f.k]=f.t==='s'?(f.op.find(o=>o[1]===pac[f.pk])||[])[1]:pac[f.pk]});pintaForm();calc();toast('Datos tomados del expediente')};
  const F=$('#hForm');
  F.addEventListener('input',e=>{const i=e.target.closest('[data-hk]');if(!i)return;VALS[x.id][i.dataset.hk]=i.value;calc()});
  F.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=VALS[x.id];
    if(b.dataset.hs){const f=x.f.find(q=>q.k===b.dataset.hs),val=f.op[+b.dataset.i][1];v[f.k]=v[f.k]===val?undefined:val;vib();pintaForm();calc()}
    else if(b.dataset.hc){v[b.dataset.hc]=!v[b.dataset.hc];vib();pintaForm();calc()}})};
const visF=(f,v)=>!f.if||f.if(v);
const valores=x=>{const raw=VALS[x.id]||{},v={};x.f.forEach(f=>{if(!f.k)return;const r=raw[f.k];if(f.t==='n'){if(f.tipo==='date')v[f.k]=r||null;else{const n=parseFloat(String(r??'').replace(',','.'));v[f.k]=isFinite(n)?n:null}}else if(f.t==='s')v[f.k]=r===undefined?null:r;else if(f.t==='c')v[f.k]=!!r});return v};
const pintaForm=()=>{const x=CUR,raw=VALS[x.id],v=valores(x),y=scrollY,IL=window.HXI&&HXI[x.id];
  $('#hForm').innerHTML=`<div class="fx">${x.f.map(f=>{if(!visF(f,v))return'';
    if(f.t==='h')return `<div class="fw hd">${esc(f.l)}</div>`;if(f.t==='t')return `<div class="fw nt">${esc(f.l)}</div>`;
    if(f.t==='n')return `<div class="fw"><label for="hk_${f.k}">${esc(f.l)}${f.u?` <span style="font-weight:500">(${esc(f.u)})</span>`:''}</label><input id="hk_${f.k}" data-hk="${f.k}" ${f.tipo==='date'?'type="date"':'type="text" inputmode="decimal"'} value="${esc(raw[f.k]??'')}" placeholder="${esc(f.ph||'')}" autocomplete="off"></div>`;
    if(f.t==='s'&&IL&&IL[f.k])return `<div class="fw full hx-ilr"><div class="hx-ill">${IL[f.k](raw[f.k])}</div><div><span class="lab">${esc(f.l)}</span><div class="opts">${f.op.map((o,i)=>`<button type="button" class="chip${raw[f.k]===o[1]?' on':''}" data-hs="${f.k}" data-i="${i}">${esc(o[0])}${typeof o[1]==='number'?` <span style="opacity:.7;font-weight:500">+${o[1]}</span>`:''}</button>`).join('')}</div></div></div>`;
    if(f.t==='s'){const full=f.op.length>3||f.op.some(o=>o[0].length>22);return `<div class="fw${full?' full':''}"><span class="lab">${esc(f.l)}</span><div class="opts">${f.op.map((o,i)=>`<button type="button" class="chip${raw[f.k]===o[1]?' on':''}" data-hs="${f.k}" data-i="${i}">${esc(o[0])}${x.pts&&typeof o[1]==='number'?` <span style="opacity:.7;font-weight:500">${o[1]>0?'+':''}${o[1]}</span>`:''}</button>`).join('')}</div></div>`}
    if(f.t==='c')return `<div class="fw full"><div class="opts"><button type="button" class="chip${raw[f.k]?' on':''}" data-hc="${f.k}">${raw[f.k]?'✓ ':''}${esc(f.l)}${x.pts&&f.p?` <span style="opacity:.7;font-weight:500">${f.p>0?'+':''}${f.p}</span>`:''}</button></div></div>`;return''}).join('')}</div>`;
  scrollTo({top:y,behavior:'auto'})};
const mini=(txt,c)=>{const m=$('#hMini');if(!m)return;m.hidden=!txt;m.className='hx-mini glass '+(c||'');m.innerHTML=txt||'';m.onclick=()=>$('#hRes').scrollIntoView({behavior:'smooth',block:'center'})};
/* datos que no pueden ser: un cero o una talla en metros daban un resultado falso */
const raro=(x,v)=>{for(const f of x.f){const n=f.t==='n'&&visF(f,v)?v[f.k]:null;if(typeof n!=='number')continue;const k=f.pk||f.k;
  if(k==='talla'&&n<25)return n>0&&n<2.6?`La talla va en centímetros: ${Math.round(n*100)}, no ${n}`:'La talla va en centímetros';if(k==='talla'&&n>250)return'Talla mayor de 250 centímetros';
  if(k==='peso'&&(n<=0||n>400))return'Peso fuera de rango, en kilogramos';if(k==='edad'&&(n<0||n>120))return'Edad fuera de rango, en años'}return''};
const calc=()=>{const x=CUR,v=valores(x),falta=x.f.filter(f=>f.k&&(f.t==='n'||f.t==='s')&&!f.opt&&visF(f,v)&&v[f.k]==null);const box=$('#hRes');
  if(falta.length){box.className='hx-res glass';box.innerHTML=`<p class="hint" style="margin:0">Resultado</p><b class="hx-n" style="color:var(--ink2);font-size:22px">Faltan ${falta.length} ${falta.length===1?'dato':'datos'}</b><p class="hint">${esc(falta.slice(0,4).map(f=>f.l).join(', '))}${falta.length>4?'…':''}</p>`;mini(`Faltan ${falta.length} ${falta.length===1?'dato':'datos'}`,'');return}
  const av=raro(x,v);if(av){box.className='hx-res glass warn';box.innerHTML=`<p class="hint" style="margin:0">Revisa los datos</p><b class="hx-n" style="font-size:20px">${esc(av)}</b>`;mini('Revisa los datos','warn');return}
  let r;try{r=x.r(v)}catch(e){r=null}
  if(r&&/NaN|Infinity/.test([r.n,r.u,r.i,r.d].join(' '))){box.className='hx-res glass warn';box.innerHTML='<p class="hint" style="margin:0">Revisa los datos</p><b class="hx-n" style="font-size:20px">Hay un valor en cero que no permite calcular</b>';mini('Revisa los datos','warn');return}
  if(!r){box.className='hx-res glass';box.innerHTML='<p class="hint" style="margin:0">Completa los datos</p>';return}
  box.className='hx-res glass '+(r.c||'');mini(`<b>${esc(r.n)}</b> <span>${esc((r.i||'').split(':')[0].slice(0,48))}</span>`,r.c);
  box.innerHTML=`<p class="hint" style="margin:0">Resultado</p><b class="hx-n">${esc(r.n)}</b>${r.u?`<p class="hx-u">${esc(r.u)}</p>`:''}${r.i?`<p class="hx-i">${esc(r.i)}</p>`:''}${r.d?`<p class="hint">${esc(r.d)}</p>`:''}<div class="cx-row" style="margin-top:12px"><button class="cxb sm" id="hCopy">${icon('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',16)}Copiar para la nota</button></div>`;
  const sig=JSON.stringify(v),ed=ED[x.id]&&ED[x.id].sig===sig?ED[x.id].t:null,base=textoNota(x,v,r);
  box.insertAdjacentHTML('beforeend',`<div class="hx-nota"><label class="lab" for="hTx">Texto para la nota</label><p class="hint" style="margin:2px 0 8px">Puedes editarlo antes de copiar.</p><textarea id="hTx" rows="7">${esc(ed||base)}</textarea><div class="cx-row" style="margin-top:10px"><button class="cxb sm" id="hCopy2">Copiar para la nota</button><button class="cxb gris sm" id="hRst"${ed?'':' style="display:none"'}>Restablecer</button></div></div>`);
  const hc=$('#hCopy');if(hc)hc.remove();
  $('#hTx').oninput=e=>{ED[x.id]={sig,t:e.target.value};$('#hRst').style.display=''};
  $('#hRst').onclick=()=>{delete ED[x.id];$('#hTx').value=base;$('#hRst').style.display='none'};
  $('#hCopy2').onclick=async()=>{const txt=$('#hTx').value.trim();try{await navigator.clipboard.writeText(txt);toast('Copiado: pégalo en la nota')}catch(e){toast('No se pudo copiar; selecciona el texto y cópialo')}}};

/* texto para la nota */
const ED={};
const ART=t=>{const w=t.split(/\s+/)[0];if(/[A-Z0-9]/.test(w.slice(1)))return t;const l=w.toLowerCase();const a=/s$/.test(l)?(/as$/.test(l)?'las':'los'):/(a|ión|dad|tud|ez|ie)$/.test(l)?'la':'el';return a+' '+t.charAt(0).toLowerCase()+t.slice(1)};
const min1=t=>String(t).charAt(0).toLowerCase()+String(t).slice(1);
const textoNota=(x,v,r)=>{if(x.nota)return x.nota(v,r);
  const m=String(r.n).match(/^(\d+(?:\.\d+)?)\/(\d+)$/);
  let t=`De acuerdo con ${ART(x.t)}, `+(m?`el paciente obtiene ${m[1]} de ${m[2]} puntos${r.u?` (${min1(r.u)})`:''}`:x.pts?`el paciente obtiene ${r.n} ${r.u||'puntos'}`:`el resultado es ${r.n}${r.u?' '+r.u:''}`)+'.';
  if(r.i)t+=` Interpretación: ${String(r.i).replace(/\.$/,'')}.`;
  const cd=x.cd&&x.cd(v,r);if(cd)t+=' '+cd;
  t+=` Fuente: ${x.ref.join(' ')}`;return t.replace(/\s+/g,' ').trim()};

/* búsqueda global */
const buscarOrig=r=>`<div class="nlist">${r.map(x=>`<button data-cxh="${hTool(x)}" style="--c:${COL}"><i></i><span><b style="font-size:15px">${esc(x.t)}</b><small>${esc(x.c)}</small></span>${icon('gauge',18)}</button>`).join('')}</div>`;
const esVac=q=>/vacun|esquema|inmuniz|cartilla|tdpa|hexavalente|rotavirus|papiloma/.test(norm(q));
const buscar=q=>{const r=buscarT(q).slice(0,5);if(esVac(q))return `<p class="slabel" style="margin:14px 0 0">Herramientas</p><div class="nlist"><button data-cxh="herramientas-vacunas" style="--c:${COL}"><i></i><span><b style="font-size:15px">Vacunas: cartilla por grupo</b><small>Programa de Vacunación Universal 2026</small></span>${icon('gauge',18)}</button></div>`+(r.length?buscarOrig(r):'');return r.length?`<p class="slabel" style="margin:14px 0 0">Herramientas</p><div class="nlist">${r.map(x=>`<button data-cxh="${hTool(x)}" style="--c:${COL}"><i></i><span><b style="font-size:15px">${esc(x.t)}</b><small>${esc(x.c)}</small></span>${icon('gauge',18)}</button>`).join('')}</div>`:''};

/* calculadora de la barra superior */
let EXP='';
const tecla=b=>{if(!b)return;const k=b.textContent.trim(),d=document.querySelector('.calcd');vib();
  const ult=()=>{const m=EXP.match(/(-?\d*\.?\d+)$/);return m?m[1]:''};
  if(k==='C')EXP='';else if(k==='⌫')EXP=EXP.slice(0,-1);
  else if(k==='±'){const u=ult();if(u)EXP=EXP.slice(0,-u.length)+(u.startsWith('-')?u.slice(1):'-'+u)}
  else if(k==='%'){const u=ult();if(u)EXP=EXP.slice(0,-u.length)+String(parseFloat(u)/100)}
  else if('÷×−+'.includes(k)){if(!EXP)return;EXP=EXP.replace(/[÷×−+]$/,'')+k}
  else if(k==='='){try{const e=EXP.replace(/÷/g,'/').replace(/×/g,'*').replace(/−/g,'-');if(!/^[\d+\-*/. ]+$/.test(e))throw 0;const r=Function('"use strict";return ('+e+')')();EXP=isFinite(r)?String(Math.round(r*1e10)/1e10):''}catch(e){EXP=''}}
  else if(k==='.'){const u=ult();if(!u.includes('.'))EXP+=(u?'':'0')+'.'}
  else EXP+=k;
  if(d)d.textContent=EXP||'0'};
const chipsCalc=()=>`<div class="chips">${['imc','ckdepi','cockcroft','scmost','pideal','sdg','holliday','glasgow','qtc','gaso'].map(i=>BY[i]?`<button class="chip" data-h="${hTool(BY[i])}">${esc(BY[i].t.replace(/ \(.*\)/,''))}</button>`:'').join('')}<button class="chip" data-h="herramientas">Ver todas</button></div>`;

window.HX={owns,show,buscar,tecla,chipsCalc,total:T.length};
const h0=location.hash.slice(1);if(owns(h0))G.route();
})();
