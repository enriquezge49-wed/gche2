/* GCHE2 · Medicamentos: buscador con similares, ficha, ficha flotante, comparación, calculadora de dosis, receta y esquemas */
(()=>{
'use strict';
const G=window.G,D=window.MXD;if(!G||!D)return;
const {$,icon,toast,store,vib,openSheet,closeSheet}=G;
const COL='#03aa49';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const M=D.M,F=D.FICHAS,BY={};M.forEach(m=>BY[m.id]=m);
const GRUPOS=[...new Set(M.map(m=>m.g))];
const fichaDe=id=>F[id]||null;
let fav=store.get('gche2-mfav',[]),rec=store.get('gche2-mrec',[]),esq=store.get('gche2-esq',[]),RX=store.get('gche2-rxtmp',{pac:'',items:[]});
const saveRx=()=>store.set('gche2-rxtmp',RX);
const SX={};
document.getElementById('sBody').addEventListener('click',e=>{const b=e.target.closest('[data-mx]');if(b&&SX[b.dataset.mx]){e.stopPropagation();SX[b.dataset.mx](b)}});

const owns=h=>h==='medicamentos'||h.startsWith('medicamentos-');
const head=(trail,title,lead,acts)=>`<nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a>${trail.map(([t,h])=>`<span>›</span>${h?`<a href="#${h}">${esc(t)}</a>`:`<b>${esc(t)}</b>`}`).join('')}</nav><div class="phead" id="phead"><div><h1 class="rise" style="--i:1">${esc(title)}</h1>${lead?`<p class="lead rise" style="--i:2">${lead}</p>`:''}</div>${acts?`<div class="hact">${acts}</div>`:''}</div>`;
const pinBtn=h=>{const on=G.isPinned&&G.isPinned(h);return `<button class="pin glass${on?' on':''}" id="pinB" aria-label="${on?'Quitar de fijados':'Fijar en inicio'}">${icon('<path d="M12 17v4M8 3h8l-1 6 3 4H6l3-4z"/>',20)}</button>`};
const kid=(t,s,ic,h,k)=>`<a class="card kid glass rise" style="--i:${Math.min(k,14)+3}" href="#${h}"><span class="glow"></span><span class="sheen"></span><span class="ic">${icon(ic,22)}</span><div><b>${esc(t)}</b><p>${esc(s)}</p></div><span class="go">${G.arrow}</span></a>`;
const hF=id=>'medicamentos-f-'+id;
const tag=m=>fichaDe(m.id)?'<span class="cx-tag ok">Ficha</span>':'<span class="cx-tag warn">En preparación</span>';
const fila=(m,extra='')=>`<a class="cx-item" href="#${hF(m.id)}"><span class="av" style="background:linear-gradient(135deg,#03aa49,#30b0c7)">${icon('medicamentos',16)}</span><span><b>${esc(m.n)}</b><small>${esc(m.g)} · ${esc(m.u)}${extra}</small></span>${tag(m)}</a>`;
const buscarM=q=>{q=norm(q.trim());if(!q)return[];const w=q.split(/\s+/);return M.filter(m=>{const f=fichaDe(m.id);const s=norm(m.n+' '+m.g+' '+m.u+' '+(f&&f.clase||'')+' '+(f&&f.comercial||''));return w.every(p=>s.includes(p))})};
const similares=m=>M.filter(x=>x.g===m.g&&x.id!==m.id);

const show=(h,el)=>{el.style.cssText='--c:'+COL;const p=h.split('-');window.CX&&CX.pagina&&CX.pagina(false);
  try{
    if(p[1]==='f')return vFicha(el,BY[p[2]]);
    if(p[1]==='g')return vGrupo(el,+p[2]);
    if(p[1]==='calc')return vCalc(el,p[2]);
    if(p[1]==='cmp')return vCmp(el,p.slice(2));
    if(p[1]==='rx')return vRx(el);
    if(p[1]==='rxdoc')return vRx(el);
    if(p[1]===undefined||p[1]==='0'||p[1]==='6')return vHome(el,p[1]==='0');
    if(p[1]==='1')return vCmp(el,[]);
    if(p[1]==='2')return p[2]!==undefined?vGrupo(el,+p[2]):vGrupos(el);
    if(p[1]==='3')return p[2]==='0'?vCalc(el):p[2]==='1'?vCmp(el,['omeprazol']):vFicha(el,BY.omeprazol);
    if(p[1]==='4')return vRx(el);
    if(p[1]==='5')return vEsq(el);
    vHome(el);
  }catch(e){console.error(e);el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos']],'Algo salió mal',esc(e.message))}</div>`}};

/* inicio */
/* inicio en dos columnas: a la izquierda las herramientas y a la derecha los grupos terapéuticos
   (en pantallas angostas, un selector arriba cambia entre las dos) */
let LADO='herr';
const vHome=(el,foco)=>{const nf=Object.keys(F).length,favs=fav.map(i=>BY[i]).filter(Boolean),recs=rec.map(i=>BY[i]).filter(Boolean).slice(0,6);
  const tool=(t,s,ic,h,k)=>`<a class="mx-tool glass rise" style="--i:${k+4}" href="#${h}"><span class="ic">${icon(ic,22)}</span><b>${esc(t)}</b><small>${esc(s)}</small></a>`;
  el.innerHTML=`<div class="cx">${head([['Medicamentos']],'Medicamentos',`${M.length} medicamentos de primer nivel; ${nf} con ficha verificada en fuente oficial`,(G.ILL?G.ILL.medicamentos:'')+pinBtn('medicamentos'))}
  <div class="cxseg mx-seg rise" style="--i:3" role="tablist"><button data-lado="herr" class="${LADO==='herr'?'on':''}">Herramientas</button><button data-lado="grupos" class="${LADO==='grupos'?'on':''}">Grupos terapéuticos</button></div>
  <div class="mx-split" data-v="${LADO}">
   <section class="mx-col mx-herr" data-tut="mx-herr"><h3 class="mx-ch">Herramientas</h3>
    <label class="sinput cx-search glass" data-tut="mx-buscar">${icon('search',18)}<input id="mq" type="search" placeholder="Nombre, grupo o uso: amoxicilina, otitis…" autocomplete="off" aria-label="Buscar medicamento"></label><div id="mres" class="cx-list"></div>
    <div class="mx-tools">${tool('Calculadora de dosis','Abre directo, para cualquier medicamento','calc','medicamentos-calc',0)}${tool('Comparar','Dos o tres lado a lado','swap','medicamentos-cmp',1)}${tool('Receta','Llénala libre o trae a un paciente','doc','medicamentos-rx',2)}${tool('Mis esquemas','Combinaciones que usas seguido','star','medicamentos-5',3)}${tool('Practicar','Clase, mecanismo, antídoto y dosis','target','medicamentos-practica',4)}</div>
    ${favs.length?`<div class="cx-card glass rise" style="--i:8;margin-top:14px"><h3>Favoritos</h3><div class="cx-list">${favs.map(m=>fila(m)).join('')}</div></div>`:''}
    ${recs.length?`<div class="cx-card glass rise" style="--i:9;margin-top:14px"><h3>Recientes</h3><div class="cx-list">${recs.map(m=>fila(m)).join('')}</div></div>`:''}
   </section>
   <section class="mx-col mx-grp" data-tut="mx-grupos"><h3 class="mx-ch">Grupos terapéuticos <small>${GRUPOS.length}</small></h3>
    <div class="mx-gl glass rise" style="--i:5">${GRUPOS.map((g,i)=>{const n=M.filter(m=>m.g===g).length,v=M.filter(m=>m.g===g&&fichaDe(m.id)).length;return `<a class="mx-g" href="#medicamentos-g-${i}"><span class="av" style="background:linear-gradient(135deg,#03aa49,#30b0c7)">${icon('medicamentos',16)}</span><span><b>${esc(g)}</b><small>${n} medicamentos${v?` · ${v} con ficha`:''}</small></span>${icon('<path d="M9 6l6 6-6 6"/>',16)}</a>`}).join('')}</div>
   </section>
  </div></div>`;
  el.querySelector('.mx-seg').addEventListener('click',e=>{const b=e.target.closest('[data-lado]');if(!b)return;LADO=b.dataset.lado;vib();el.querySelectorAll('[data-lado]').forEach(x=>x.classList.toggle('on',x===b));el.querySelector('.mx-split').dataset.v=LADO});
  const q=$('#mq'),res=$('#mres');
  q.addEventListener('input',()=>{const r=buscarM(q.value);if(!q.value.trim()){res.innerHTML='';return}
    if(!r.length){res.innerHTML='<p class="cx-empty">Sin resultados en la lista de primer nivel.</p>';return}
    const top=r[0],sim=similares(top).slice(0,5);res.innerHTML=r.slice(0,10).map(m=>fila(m)).join('')+(sim.length?`<p class="hint" style="margin-top:10px;font-weight:600">Similares a ${esc(top.n)} (mismo grupo)</p>`+sim.map(m=>fila(m)).join(''):'')});
  if(foco||matchMedia('(hover: hover) and (pointer: fine)').matches)setTimeout(()=>q.focus({preventScroll:true}),300)};
const vGrupos=el=>{el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos'],['Grupos terapéuticos']],'Grupos terapéuticos','')}<div class="kids">${GRUPOS.map((g,i)=>kid(g,M.filter(m=>m.g===g).length+' medicamentos','medicamentos','medicamentos-g-'+i,i)).join('')}</div></div>`};
const vGrupo=(el,i)=>{const g=GRUPOS[i];if(!g)return vGrupos(el);const L=M.filter(m=>m.g===g);el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos'],['Grupos','medicamentos-2'],[g]],g,L.length+' medicamentos')}<div class="cx-list" style="margin-top:18px">${L.map(m=>fila(m)).join('')}</div></div>`};

/* ficha */
const SECS=[['indic','Indicaciones aprobadas'],['adulto','Dosis en adultos'],['ped','Dosis pediátrica'],['renal','Ajuste en función renal o hepática'],['emb','Embarazo'],['lac','Lactancia'],['ci','Contraindicaciones'],['prec','Precauciones y advertencias'],['ea','Efectos adversos frecuentes'],['int','Interacciones importantes'],['pres','Presentaciones de la etiqueta de referencia'],['notas','Notas para el consultorio']];
const lista=v=>Array.isArray(v)?`<ul class="mx-ul">${v.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p>${esc(v)}</p>`;
const fichaHTML=(m,f,compacta)=>!f?`<div class="cx-card glass" style="margin-top:16px"><h3>Ficha en preparación</h3><p class="cx-empty">Esta ficha todavía no se ha verificado contra una fuente oficial, así que no muestra dosis. Uso principal en consultorio: ${esc(m.u)}.</p></div>`
  :`${f.alerta?`<div class="cx-mode" style="margin-top:16px;background:color-mix(in srgb,#ff3b30 12%,var(--card));border-color:color-mix(in srgb,#ff3b30 40%,transparent)"><i style="background:#ff3b30"></i><span><b>Alerta:</b> ${esc(f.alerta)}</span></div>`:''}
  <div class="mx-sum glass"><div><span>Clase</span><b>${esc(f.clase||'')}</b></div>${f.comercial?`<div><span>Nombres comerciales de referencia</span><b>${esc(f.comercial)}</b></div>`:''}<div><span>Uso principal</span><b>${esc(m.u)}</b></div></div>
  ${SECS.filter(([k])=>f[k]&&(!compacta||['adulto','ped','renal','emb','ci','int'].includes(k))).map(([k,t])=>`<section class="mx-sec glass"><h3>${t}</h3>${lista(f[k])}</section>`).join('')}
  <div class="cx-card glass" style="margin-top:12px"><h3>Fuente</h3><ol class="hx-ref">${f.fuente.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="hint">Revisada el ${esc(f.rev)}. Verifica siempre la ficha del producto que vas a recetar: las presentaciones y concentraciones en México pueden variar.</p></div>`;
const vFicha=(el,m)=>{if(!m){el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos']],'Medicamento no encontrado','')}</div>`;return}
  rec=[m.id,...rec.filter(i=>i!==m.id)].slice(0,12);store.set('gche2-mrec',rec);const f=fichaDe(m.id),sim=similares(m);
  el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos'],[m.g,'medicamentos-g-'+GRUPOS.indexOf(m.g)],[m.n]],m.n,esc(m.g))}
  <div class="cx-row"><button class="cxb gris sm" id="mFav">${fav.includes(m.id)?'★ En favoritos':'☆ Agregar a favoritos'}</button><a class="cxb gris sm" href="#medicamentos-cmp-${m.id}">${icon('swap',16)}Comparar</a>${f?`<button class="cxb gris sm" id="mCalc">${icon('calc',16)}Calculadora</button>`:''}<button class="cxb gris sm" id="mRx">${icon('doc',16)}Agregar a receta</button>${f?`<button class="cxb gris sm" id="mRep">${icon('cards',16)}<span>Agregar a mi repaso</span></button>`:''}</div>
  ${f&&window.MX19?MX19.html(m,f):fichaHTML(m,f)}
  ${sim.length?`<div class="cx-card glass" style="margin-top:12px"><h3>Similares del mismo grupo</h3><div class="cx-list">${sim.map(x=>fila(x)).join('')}</div></div>`:''}</div>`;
  if(f&&window.MX19)MX19.bind(el,m,f);
  const mc=$('#mCalc');if(mc)mc.onclick=()=>{vib();window.MX19?MX19.irCalc():G.go('medicamentos-calc-'+m.id)};
  $('#mFav').onclick=()=>{fav=fav.includes(m.id)?fav.filter(i=>i!==m.id):[m.id,...fav];store.set('gche2-mfav',fav);$('#mFav').textContent=fav.includes(m.id)?'★ En favoritos':'☆ Agregar a favoritos';vib()};
  const mr=$('#mRep');if(mr){const tx=()=>{mr.lastElementChild.textContent=window.PRA&&PRA.enRepaso(m.id)?'En mi repaso ✓':'Agregar a mi repaso'};if(window.PRA)tx();else G.need('est').then(()=>mr.isConnected&&tx());mr.onclick=()=>G.need('est').then(()=>{const s=PRA.cambia(m.id);tx();vib();toast(s?`${m.n} saldrá en tu Repaso de hoy`:`${m.n} ya no sale en tu repaso`)})}
  $('#mRx').onclick=()=>{RX.items=RX.items.filter(i=>i.n);RX.items.push({n:m.n,id:m.id,pr:'',d:'',v:(f&&!/[,;/]| o | e | y /.test(f.via||'')&&f.via)||'',f:'',t:''});saveRx();toast(m.n+' agregado a la receta');G.go('medicamentos-rx')}};

/* ficha flotante desde la pastilla de la barra */
const sheet=()=>{openSheet('Medicamentos rápidos',`<div class="cx"><label class="sinput">${icon('search',18)}<input id="sq2" type="search" placeholder="Busca un medicamento" autocomplete="off" aria-label="Buscar medicamento"></label><div id="sres2" class="cx-list"></div><div class="cx-row"><button class="cxb gris sm" data-cxh="medicamentos-cmp">Comparar</button><button class="cxb gris sm" data-cxh="medicamentos-calc">Calculadora de dosis</button><button class="cxb gris sm" data-cxh="medicamentos-rx">Receta</button></div></div>`);
  const q=$('#sq2'),r=$('#sres2');q.addEventListener('input',()=>{const L=buscarM(q.value).slice(0,8);r.innerHTML=L.map(m=>`<button class="cx-item" data-mx="ver" data-id="${m.id}"><span><b>${esc(m.n)}</b><small>${esc(m.g)}</small></span>${tag(m)}</button>`).join('')});
  SX.ver=b=>{const m=BY[b.dataset.id],f=fichaDe(m.id);$('#sTitle').textContent=m.n;$('#sBody').innerHTML=`<div class="cx" style="max-height:70vh;overflow:auto">${fichaHTML(m,f,true)}<div class="cx-row"><button class="cxb" data-cxh="${hF(m.id)}">Abrir ficha completa</button><button class="cxb gris" data-mx="volver">Buscar otro</button></div></div>`};
  SX.volver=()=>sheet()};

/* comparación */
const FILAS=[['clase','Clase'],['adulto','Dosis en adultos'],['ped','Dosis pediátrica'],['renal','Ajuste renal o hepático'],['emb','Embarazo'],['lac','Lactancia'],['ea','Efectos adversos'],['int','Interacciones'],['ci','Contraindicaciones']];
const vCmp=(el,ids)=>{ids=ids.filter(i=>BY[i]).slice(0,3);
  const col=i=>{const m=BY[ids[i]];return m?`<div class="h"><b>${esc(m.n)}</b><button class="cx-mini" data-q="${i}">Cambiar</button></div>`:`<div class="h"><button class="pick" data-p="${i}">${icon('<path d="M12 5v14M5 12h14"/>',16)}Medicamento ${i+1}</button></div>`};
  const val=(m,k)=>{if(!m)return'';const f=fichaDe(m.id);if(k==='clase')return esc(f?f.clase:m.g);if(!f)return'<span class="hint">Ficha en preparación</span>';const v=f[k];return v?(Array.isArray(v)?v.map(esc).join('<br>'):esc(v)):'<span class="hint">Sin dato</span>'};
  const n=Math.max(2,Math.min(3,ids.length+1));
  el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos'],['Comparar']],'Comparar medicamentos','Elige dos o tres. Solo los que tienen ficha verificada muestran dosis.',pinBtn('medicamentos-1'))}
  <div class="cmpwrap glass" style="margin-top:18px"><div class="cmp" style="grid-template-columns:150px repeat(${n},minmax(200px,1fr))"><div class="h">Característica</div>${Array.from({length:n},(_,i)=>col(i)).join('')}
  ${FILAS.map(([k,t])=>`<div class="rl">${t}</div>${Array.from({length:n},(_,i)=>`<div class="mx-cell">${val(BY[ids[i]],k)}</div>`).join('')}`).join('')}</div></div></div>`;
  const elegir=i=>{openSheet('Elegir medicamento',`<div class="cx"><label class="sinput">${icon('search',18)}<input id="cq" type="search" placeholder="Busca un medicamento" autocomplete="off" aria-label="Buscar"></label><div id="cres" class="cx-list"></div></div>`);
    const base=BY[ids[0]];const pinta=q=>{const L=q?buscarM(q):(base?similares(base):M.filter(m=>fichaDe(m.id)));$('#cres').innerHTML=L.slice(0,12).map(m=>`<button class="cx-item" data-mx="cmp" data-id="${m.id}"><span><b>${esc(m.n)}</b><small>${esc(m.g)}</small></span>${tag(m)}</button>`).join('')};pinta('');$('#cq').addEventListener('input',e=>pinta(e.target.value));
    SX.cmp=b=>{const nx=ids.slice();nx[i]=b.dataset.id;closeSheet();G.go('medicamentos-cmp-'+nx.filter(Boolean).join('-'))}};
  el.querySelectorAll('[data-p],[data-q]').forEach(b=>b.onclick=()=>elegir(+(b.dataset.p??b.dataset.q)))};


/* calculadora directa (1.22.0): la misma de las fichas, en blanco y sin elegir medicamento */
const vCalc=(el,id)=>{const m=BY[id];if(m){G.go(hF(m.id));return}
  el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos'],['Calculadora']],'Calculadora de dosis','')}<div class="fxh" id="fxh" style="margin-top:18px"></div></div>`;MX19.solo($('#fxh'))};

/* receta (1.22.0): todo se escribe a mano; traer a un paciente registrado es opcional. La hoja se ve al lado mientras se llena */
const RX0={pid:'',pac:'',edad:'',sexo:'',alerg:'',sv:{},dx:'',ind:'',alarma:'',prox:'',items:[]};
const rxLimpia=()=>{RX=JSON.parse(JSON.stringify(RX0));saveRx()};
const hojaRx=()=>window.CX&&CX.recetaHTML?CX.recetaHTML({nombre:RX.pac,edad:RX.edad,sexo:RX.sexo,alerg:RX.alerg,sv:RX.sv||{},dx:RX.dx,rx:RX.items.filter(i=>i.n),ind:RX.ind,alarma:RX.alarma,prox:RX.prox,fecha:Date.now()}):'';
const faltaRx=()=>{const m=window.CX?CX.medicoDatos():{},o=[];if(!m.nombre)o.push('tu nombre');if(!m.cedula)o.push('cédula profesional');if(!m.titulo_inst)o.push('institución que expidió el título');if(!m.domicilio)o.push('domicilio del consultorio');if(!RX.pac)o.push('nombre del paciente');
  RX.items.filter(i=>i.n).forEach(i=>{const f=[['pr','presentación'],['d','dosis'],['v','vía'],['f','frecuencia'],['t','duración']].filter(([k])=>!i[k]).map(x=>x[1]);if(f.length)o.push(`${i.n}: ${f.join(', ')}`)});return o};
const vRx=el=>{RX=Object.assign({},JSON.parse(JSON.stringify(RX0)),RX);RX.sv=RX.sv||{};if(!RX.items.length)RX.items=[{n:'',pr:'',d:'',v:'',f:'',t:''}];window.CX&&CX.pagina&&CX.pagina(true);
  const c=(k,l,o={})=>`<div class="fw${o.full?' full':''}"><label for="r_${k}">${l}</label>${o.area?`<textarea id="r_${k}" data-r1="${k}" rows="${o.area}" placeholder="${o.ph||''}">${esc(RX[k])}</textarea>`:`<input id="r_${k}" data-r1="${k}" value="${esc(RX[k])}" autocomplete="off" placeholder="${o.ph||''}">`}</div>`;
  const s=(k,l)=>`<div class="fw"><label for="r_${k}">${l}</label><input id="r_${k}" data-rs="${k}" inputmode="decimal" value="${esc(RX.sv[k]||'')}" autocomplete="off"></div>`;
  el.innerHTML=`<div class="cx rxv">${head([['Medicamentos','medicamentos'],['Receta']],'Receta','')}
  <div class="cx-row rxv-a"><button class="cxb gris" id="rPac">${icon('person',17)}Traer un paciente registrado</button><button class="cxb gris" id="rLoad">Usar un esquema</button><button class="cxb gris" id="rClr">Vaciar</button></div>
  <div class="rxv-g"><div class="rxv-f">
   <section class="cx-sec glass"><h2>Paciente</h2><div class="fx">${c('pac','Nombre completo',{full:1})}${c('edad','Edad',{ph:'34 años'})}<div class="fw"><span class="lab">Sexo</span><div class="opts">${['Hombre','Mujer'].map(x=>`<button type="button" class="chip${RX.sexo===x?' on':''}" data-rx="${x}">${x}</button>`).join('')}</div></div>${c('alerg','Alergias',{full:1,ph:'Déjalo vacío si no tiene'})}${c('dx','Diagnóstico',{full:1})}</div>
    <details class="rxv-d"${Object.values(RX.sv).some(Boolean)?' open':''}><summary>Signos vitales y medidas</summary><div class="fx">${s('peso','Peso (kilogramos)')}${s('talla','Talla (centímetros)')}${s('ta_s','Presión sistólica')}${s('ta_d','Presión diastólica')}${s('temp','Temperatura')}${s('fc','Frecuencia cardiaca')}</div></details></section>
   <section class="cx-sec glass"><h2>Medicamentos</h2><div id="rItems">${RX.items.map((it,i)=>`<div class="rxm"><div class="rxm-h"><i>${i+1}</i><input data-ri="${i}" data-c="n" value="${esc(it.n)}" placeholder="Nombre genérico" list="rMedL" aria-label="Medicamento ${i+1}" autocomplete="off"><button data-rd="${i}" aria-label="Quitar medicamento ${i+1}">${icon('<path d="M6 6l12 12M18 6 6 18"/>',17)}</button></div>
     <div class="rxm-g">${[['pr','Presentación','Tabletas de 500 miligramos'],['d','Dosis','1 tableta'],['v','Vía','Oral'],['f','Frecuencia','Cada 8 horas'],['t','Duración','5 días']].map(([k,l,ph])=>`<label>${l}<input data-ri="${i}" data-c="${k}" value="${esc(it[k]||'')}" placeholder="${ph}" autocomplete="off"></label>`).join('')}</div><p class="al" data-ral="${i}"></p></div>`).join('')}</div><datalist id="rMedL">${M.map(m=>`<option value="${esc(m.n)}">`).join('')}</datalist>
    <div class="cx-row"><button class="cxb gris sm" id="rAdd">${icon('<path d="M12 5v14M5 12h14"/>',16)}Agregar medicamento</button><button class="cxb gris sm" id="rEsq">Guardar como esquema</button></div></section>
   <section class="cx-sec glass"><h2>Indicaciones</h2><div class="fx">${c('ind','Indicaciones generales',{full:1,area:3})}${c('alarma','Acuda a urgencias si',{full:1,area:2})}${c('prox','Próxima cita',{full:1,ph:'5 de enero, 10:00'})}</div></section></div>
  <aside class="rxv-p"><div class="doc rx" id="rDoc"></div><p class="hint" id="rFal"></p><div class="cx-row"><button class="cxb" id="dPrint">${icon('<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>',18)}Imprimir o guardar como PDF</button><button class="cxb gris" id="rMed">Mis datos de médico</button><button class="cxb gris" id="rLogo">Logo y firma</button></div></aside></div></div>`;
  const hoja=()=>{$('#rDoc').innerHTML=hojaRx();const f=faltaRx();$('#rFal').innerHTML=f.length?`<b>La receta todavía no lleva:</b> ${f.map(esc).join('; ')}.`:'Lleva todos los datos que pide el Reglamento de Insumos para la Salud. Fírmala a mano al entregarla.';
    el.querySelectorAll('[data-ral]').forEach(a=>{const it=RX.items[+a.dataset.ral]||{},w=window.CX&&CX.choqueTxt?CX.choqueTxt(RX.alerg,it.n):'';a.textContent=w?`Atención: coincide con una alergia (${w}).`:''})};
  el.querySelector('.cx').addEventListener('input',e=>{const t=e.target,D1=t.dataset;if(D1.r1!==undefined)RX[D1.r1]=t.value;else if(D1.rs)RX.sv[D1.rs]=t.value;else if(D1.ri!==undefined){const it=RX.items[+D1.ri];it[D1.c]=t.value;
      if(D1.c==='n'){const m=M.find(x=>norm(x.n)===norm(t.value.trim())),f=m&&fichaDe(m.id);if(f&&!it.v&&!/[,;/]| o | e | y /.test(f.via||'')){it.v=f.via;const v=el.querySelector(`[data-ri="${D1.ri}"][data-c="v"]`);if(v)v.value=it.v}}}else return;saveRx();hoja()});
  el.querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>{RX.sexo=RX.sexo===b.dataset.rx?'':b.dataset.rx;el.querySelectorAll('[data-rx]').forEach(x=>x.classList.toggle('on',x.dataset.rx===RX.sexo));vib();saveRx();hoja()});
  const re=()=>{const y=scrollY;saveRx();vRx(el);scrollTo({top:y,behavior:'auto'})};
  el.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{RX.items.splice(+b.dataset.rd,1);vib();re()});
  $('#rAdd').onclick=()=>{RX.items.push({n:'',pr:'',d:'',v:'',f:'',t:''});re();const L=el.querySelectorAll('[data-c="n"]');L[L.length-1].focus()};
  $('#rClr').onclick=()=>{const ant=JSON.parse(JSON.stringify(RX));rxLimpia();vRx(el);G.toastAct?G.toastAct('Receta vacía','Deshacer',()=>{RX=ant;saveRx();vRx(el)}):0};
  $('#dPrint').onclick=()=>window.print();$('#rMed').onclick=()=>window.CX&&CX.perfil();$('#rLogo').onclick=()=>window.CX&&CX.logoFirma();
  $('#rPac').onclick=()=>{if(!window.CX||!CX.buscaP||CX.modo==='login'){toast('Inicia sesión en Consultas para ver tus pacientes');return}
    SX.trae=b=>{const p=CX.paraReceta(b.dataset.id);if(!p)return;Object.assign(RX,p);saveRx();closeSheet();vib('ok');vRx(el)};
    openSheet('Pacientes registrados',`<div class="cx"><label class="sinput">${icon('search',18)}<input id="rpq" type="search" placeholder="Nombre, teléfono o diagnóstico" autocomplete="off" aria-label="Buscar paciente"></label><div id="rpl" class="cx-list" style="max-height:52vh;overflow:auto"></div></div>`);
    const pt=q=>{const L=CX.buscaP(q);$('#rpl').innerHTML=L.map(p=>`<button class="cx-item" data-mx="trae" data-id="${p.id}"><span><b>${esc(p.n)}</b><small>${esc(p.s)}</small></span></button>`).join('')||'<p class="cx-empty">Sin pacientes.</p>'};pt('');$('#rpq').oninput=e=>pt(e.target.value)};
  $('#rEsq').onclick=()=>{const L=RX.items.filter(i=>i.n);if(!L.length){toast('Agrega al menos un medicamento');return}SX.esq=()=>{const n=$('#esqN').value.trim();if(!n)return;esq=[{id:Date.now().toString(36),n,items:JSON.parse(JSON.stringify(L))},...esq];store.set('gche2-esq',esq);closeSheet();toast('Esquema guardado')};
    openSheet('Guardar esquema',`<div class="cx"><div class="fw"><label for="esqN">Nombre del esquema</label><input id="esqN" placeholder="Por ejemplo, faringoamigdalitis en adulto"></div><div class="cx-row"><button class="cxb" data-mx="esq">Guardar</button></div></div>`)};
  $('#rLoad').onclick=()=>{if(!esq.length){toast('Todavía no tienes esquemas');return}SX.usar=b=>{const e=esq.find(x=>x.id===b.dataset.id);RX.items=[...RX.items.filter(i=>i.n),...JSON.parse(JSON.stringify(e.items))];saveRx();closeSheet();vRx(el)};
    openSheet('Mis esquemas',`<div class="cx-list">${esq.map(e=>`<button class="cx-item" data-mx="usar" data-id="${e.id}"><span><b>${esc(e.n)}</b><small>${esc(e.items.map(i=>i.n).join(', '))}</small></span></button>`).join('')}</div>`)};
  hoja()};
addEventListener('cx-medico',()=>{const d=$('#rDoc'),V=$('#v-page');if(d&&/^medicamentos-(rx|4)/.test(location.hash.slice(1)))vRx(V)});
const vEsq=el=>{el.innerHTML=`<div class="cx">${head([['Medicamentos','medicamentos'],['Mis esquemas']],'Mis esquemas','Combinaciones que guardaste desde la receta. Se guardan en este dispositivo.',pinBtn('medicamentos-5'))}${esq.length?`<div class="cx-list" style="margin-top:18px">${esq.map(e=>`<div class="cx-item"><span><b>${esc(e.n)}</b><small>${esc(e.items.map(i=>[i.n,i.d,i.f].filter(Boolean).join(' ')).join('; '))}</small></span><button class="cxb gris sm" data-use="${e.id}">Usar</button><button class="cxb gris sm" data-del="${e.id}">Borrar</button></div>`).join('')}</div>`:'<p class="cx-empty" style="margin-top:18px">Todavía no tienes esquemas. Arma una receta y toca Guardar como esquema.</p>'}<div class="cx-row"><a class="cxb" href="#medicamentos-rx">Ir a la receta</a></div></div>`;
  el.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{const e=esq.find(x=>x.id===b.dataset.use);RX.items=[...RX.items,...JSON.parse(JSON.stringify(e.items))];saveRx();G.go('medicamentos-rx')});
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const fin=()=>{esq=esq.filter(x=>x.id!==b.dataset.del);store.set('gche2-esq',esq);vEsq(el)};G.eliminando?G.eliminando(b.closest('.cx-item,.cx-card,div'),fin):fin()})};

const buscar=q=>{const r=buscarM(q).slice(0,5);return r.length?`<p class="slabel" style="margin:14px 0 0">Medicamentos</p><div class="nlist">${r.map(m=>`<button data-cxh="${hF(m.id)}" style="--c:${COL}"><i></i><span><b style="font-size:15px">${esc(m.n)}</b><small>${esc(m.g)}${fichaDe(m.id)?'':' · ficha en preparación'}</small></span>${icon('medicamentos',18)}</button>`).join('')}</div>`:''};
window.MX={owns,show,sheet,buscar,ficha:fichaDe,lista:M};
const h0=location.hash.slice(1);if(owns(h0))G.route();
})();
