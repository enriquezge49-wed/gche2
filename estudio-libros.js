/* GCHE2 · Estudio: Temas del ENARM (áreas, materias y temas), Guías de Práctica Clínica y visor de PDF.
   Hashes: estudio-1-l áreas · estudio-1-a-m materia · estudio-1-a-m-t tema · estudio-5 guías (ver abajo). Lo del semestre (estudio-1) está en estudio-semestre.js.
   El material de los cursos nunca va al código público: los documentos y su índice se guardan en IndexedDB del dispositivo. */
(()=>{
'use strict';
const G=window.G,A=window.SXDATA;if(!G||!A)return;
const {$,icon,toast,store,vib}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const COL='#8668ff',LIB='Manual CTO de Medicina y Cirugía, 14.ª edición';
const nT=A.reduce((s,a)=>s+a[1].reduce((x,m)=>x+m[2].length,0),0),nM=A.reduce((s,a)=>s+a[1].length,0);

/* estilos del módulo */
document.head.insertAdjacentHTML('beforeend',`<style>
.sx-area{border-radius:22px;padding:6px 18px 16px;margin-bottom:14px}
.sx-area h3{display:flex;justify-content:space-between;gap:10px;font-weight:600;font-size:18px;letter-spacing:-.015em;margin:12px 0 10px}.sx-area h3 small{color:var(--ink2);font-weight:400;font-size:14px}
.sx-chips{display:flex;flex-wrap:wrap;gap:8px}
.sx-chip{min-height:44px;padding:9px 15px;border-radius:14px;background:var(--ctrl);font-size:15px;display:inline-flex;align-items:center;gap:8px;transition:background .2s}.sx-chip i{font-style:normal;color:var(--ink2);font-size:13px}.sx-chip:hover{background:color-mix(in srgb,var(--c) 16%,var(--ctrl))}
.sx-list{border-radius:22px;overflow:hidden}
.sx-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:14px 18px;min-height:56px;border-top:1px solid color-mix(in srgb,var(--line) 70%,transparent)}.sx-row:first-child{border-top:0}.sx-row:hover{background:color-mix(in srgb,var(--c) 6%,transparent)}
.sx-row .n{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--ctrl);font-size:13px;font-weight:600;color:var(--ink2)}
.sx-row .tx{flex:1}.sx-row .tx b{font-weight:600}.sx-row .tx small{display:block;color:var(--ink2);font-size:13px}.sx-row .mx{flex:none;font-size:12px;font-weight:600;color:#c76b00}
.sx-tabs{display:flex;gap:6px;overflow-x:auto;padding:4px;border-radius:14px;background:var(--ctrl);margin:18px 0 16px;scrollbar-width:none}
.sx-tabs button{flex:none;min-height:40px;padding:8px 14px;border-radius:11px;font-size:15px;color:var(--ink2)}.sx-tabs button.on{background:var(--solid);color:var(--ink);font-weight:600;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.sx-ph{border:1.5px dashed var(--line);border-radius:16px;padding:16px;color:var(--ink2);margin-bottom:10px;font-size:15px}
.sx-src{font-size:14px;color:var(--ink2);margin:10px 0 0}
.cx textarea.sx-note,.sx-note{width:100%;min-height:220px;border-radius:16px;border:1px solid var(--line);background:var(--solid);color:var(--ink);padding:14px;font:inherit;font-size:16px;line-height:1.5;resize:vertical}
.sx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:14px}
.sx-tile{display:flex;flex-direction:column;gap:6px;text-align:left;padding:18px;border-radius:22px;min-height:140px}.sx-tile b{font-weight:600;font-size:17px}.sx-tile small{color:var(--ink2);font-size:14px}
.sx-tile .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--k) 14%,transparent);color:var(--k);margin-bottom:4px}
.sx-tag{align-self:flex-start;margin-top:auto;font-size:12px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--ctrl);color:var(--ink2)}.sx-tag.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
.sx-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:18px 0}
.sx-search{flex:1 1 280px;display:flex;align-items:center;gap:10px;padding:0 14px;min-height:48px;border-radius:14px;background:var(--solid);border:1px solid var(--line)}.sx-search input{flex:1;border:0;outline:0;background:none;font-size:16px;min-height:46px}
.sx-doc{display:flex;gap:14px;align-items:center;text-align:left;padding:14px;width:100%;border-radius:20px}
.sx-cover{flex:none;width:58px;height:76px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:700;font-size:12px;text-align:center;line-height:1.1;padding:4px;overflow-wrap:anywhere;background:linear-gradient(150deg,var(--k),color-mix(in srgb,var(--k) 60%,#000));box-shadow:0 6px 16px color-mix(in srgb,var(--k) 35%,transparent)}
.sx-doc .tx{flex:1}.sx-doc b{font-weight:600}.sx-doc small{display:block;color:var(--ink2);font-size:13px}
.sx-prog{height:4px;border-radius:4px;background:var(--ctrl);margin-top:8px;overflow:hidden}.sx-prog i{display:block;height:100%;background:var(--c);border-radius:4px}
.sx-res{margin-bottom:18px}.sx-empty{padding:24px;text-align:center;color:var(--ink2);border-radius:20px}
.sx-hint{font-size:14px;color:var(--ink2);margin:12px 0}
.sx-vw{position:fixed;inset:0;z-index:95;background:var(--bg);display:none;flex-direction:column}.sx-vw.on{display:flex}
.sx-vh{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:var(--card);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);border-bottom:1px solid var(--line)}
.sx-vh .t{flex:1;font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-ib{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;flex:none}.sx-ib:hover{background:var(--ctrl)}
.sx-vs{flex:1;overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:14px;touch-action:pan-x pan-y pinch-zoom}
.sx-vs canvas{background:#fff;border-radius:6px;box-shadow:0 8px 30px rgba(0,0,0,.18);max-width:none}
.sx-vf{display:flex;align-items:center;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line)}
.sx-vf input{flex:1;accent-color:var(--c);height:44px}.sx-pg{flex:none;font-size:14px;color:var(--ink2);min-width:92px;text-align:center}
.sx-secs{position:absolute;right:10px;top:calc(62px + env(safe-area-inset-top));width:min(320px,calc(100vw - 20px));max-height:65vh;overflow:auto;padding:6px 0;border-radius:18px;display:none;z-index:2}.sx-secs.on{display:block}
.sx-secs button{display:flex;justify-content:space-between;gap:10px;width:100%;padding:12px 16px;min-height:44px;text-align:left;font-size:15px}.sx-secs button:hover{background:var(--ctrl)}.sx-secs small{color:var(--ink2)}
.cx .sx-search input{background:none!important;border:0!important;box-shadow:none!important;padding-left:0!important}.gp-r{padding:16px 0;border-top:1px solid color-mix(in srgb,var(--line) 70%,transparent)}.sx-area h3+.gp-r,.gp-r:first-child{border-top:0}.gp-r h4{font-weight:600;font-size:16px;line-height:1.35;margin:0;overflow-wrap:anywhere}
.gp-m{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:7px 0 10px;font-size:13px;color:var(--ink2)}.gp-y{font-weight:600;padding:3px 9px;border-radius:99px;background:var(--ctrl)}.gp-y.ok{background:color-mix(in srgb,var(--blue) 13%,transparent);color:var(--blue)}
.gp-as{display:flex;flex-wrap:wrap;gap:8px}.gp-a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:6px 14px;border-radius:13px;background:var(--ctrl);color:var(--blue);font-size:15px;font-weight:500}.gp-a small{display:block;font-size:12px;font-weight:400;color:var(--ink2)}
.gp-r details{margin-top:10px;padding-left:14px;border-left:2px solid var(--line)}.gp-r summary{min-height:44px;display:flex;align-items:center;gap:8px;cursor:pointer;color:var(--ink2);font-size:14px;list-style:none}.gp-r summary::-webkit-details-marker{display:none}.gp-r summary::after{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 1.8px 1.8px 0;transform:rotate(45deg) translateY(-2px);transition:transform .2s}.gp-r details[open] summary::after{transform:rotate(225deg)}.gp-r details h4{font-size:15px}
.gp-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:12px}.gp-e{display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:16px;border-radius:18px;min-height:88px;color:var(--ink)}.gp-e b{font-weight:600;font-size:16px;line-height:1.25}.gp-e small{color:var(--ink2);font-size:14px}
.gp-n.on{background:var(--blue);color:#fff}.gp-c{font-size:14px;color:var(--ink2);margin:0 0 10px}.gp-ir{display:block;margin:12px auto}.gp-nv{display:inline-flex;align-items:center;min-height:44px;margin-left:26px;font-size:14px;font-weight:600;color:var(--blue)}
@media(max-width:600px){.gp-gr{grid-template-columns:1fr 1fr;gap:10px}.gp-e{padding:14px}}
@media(max-width:600px){.sx-row{padding:13px 14px}.sx-vs{padding:6px}}
</style>`);

/* vista común */
let EL=null,H='';
const crumbs=a=>`<nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a><span>›</span><a href="#estudio">Estudio</a>${a.map(([t,h],i)=>`<span>›</span>${i===a.length-1?`<b>${esc(t)}</b>`:`<a href="#${h}">${esc(t)}</a>`}`).join('')}</nav>`;
const head=(t,s)=>`<div class="phead"><div><h1 class="rise" style="--i:1">${esc(t)}</h1><p class="lead rise" style="--i:2">${s}</p></div></div>`;
const owns=h=>/^estudio-[125](-|$)/.test(h);
const show=(h,el)=>{window.SM&&SM.guarda&&SM.guarda();EL=el;H=h;if(window.SX)SX.cur=null;el.style.cssText='--c:'+COL;const p=h.split('-').slice(1).map(Number);
  if(window.SM&&SM.owns(h))return SM.show(h,el);if(/^estudio-1-l(-|$)/.test(h))return temario();
  if(p[0]===1){if(p.length<3)temario();else if(p.length===3)materia(p[1],p[2]);else tema(p[1],p[2],p[3])}
  else guias()};

/* ---------- Temas del ENARM por servicio (1.25.0) ----------
   Solo agrupa al mostrar: las rutas y lo guardado dependen de la posición en SXDATA, que no se reordena. */
const iA=n=>A.findIndex(a=>a[0].startsWith(n)),todasDe=(i,f=()=>true)=>i<0?[]:A[i][1].map((m,j)=>[i,j,m]).filter(x=>f(x[2][0])),iC=iA('Cirugía');
const IS={mi:'<path d="M6 4v5a4 4 0 0 0 8 0V4M10 13v2a5 5 0 0 0 10 0v-1"/><circle cx="20" cy="12" r="2"/>',ci:'<path d="M4 20 14 10M14 10l5-5c1.500 2 1 5-1 7l-3 1z"/>',ur:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',pe:'<circle cx="12" cy="7" r="3.500"/><path d="M6 20c0-4 2.500-6.500 6-6.500s6 2.500 6 6.500"/>',go:'<circle cx="12" cy="8.500" r="5"/><path d="M12 13.500V21M9 18h6"/>',ps:'<path d="M9 21v-4H6v-4l-2-1 2-3a6.500 6.500 0 1 1 11 5v7"/>',sp:'<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',cb:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/>'};
const SERV=[['Medicina Interna','mi',todasDe(iA('Medicina'))],['Cirugía','ci',todasDe(iC,n=>n!=='Urgencias')],['Urgencias','ur',todasDe(iC,n=>n==='Urgencias')],['Pediatría','pe',todasDe(iA('Pediatría'))],['Ginecología y Obstetricia','go',todasDe(iA('Ginecología'))],['Psiquiatría','ps',todasDe(iA('Psiquiatría'))],['Salud Pública','sp',todasDe(iA('Salud'))],['Ciencias básicas y apoyo diagnóstico','cb',todasDe(iA('Ciencias'))]];
const servDe=(a,j)=>SERV.findIndex(s=>s[2].some(x=>x[0]===a&&x[1]===j));
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
/* Por estudiar: un documento por tema, por-{clave} {k:'por', e:'a' agregado | 'v' visto | 'n' quitado}; sin sesión, gche2-porest */
const porDoc=k=>enCuenta()?CX.col('estudio').find(x=>x&&x.id==='por-'+k):store.get('gche2-porest',{})[k];
const autoVisto=k=>{if(!(window.SXPRES&&SXPRES[k]&&window.PRES))return false;const m=PRES.meta(k);return !!(m.seenEnd&&m.passed)};
const porEst=k=>{const o=porDoc(k);return o&&o.e?(o.e==='n'?'':o.e):autoVisto(k)?'v':''};
const porPon=(k,e)=>{if(!e&&!autoVisto(k)){if(enCuenta())CX.borra('estudio','por-'+k);else{const s=store.get('gche2-porest',{});delete s[k];store.set('gche2-porest',s)}return}
  const o={id:'por-'+k,k:'por',e:e||'n',fecha:new Date().toISOString()};if(enCuenta())CX.guarda('estudio',o);else{const s=store.get('gche2-porest',{});s[k]=o;store.set('gche2-porest',s)}};
const botPor=k=>{const e=porEst(k);return `<button class="sv-p ${e}" data-por="${k}">${e==='v'?'Tema visto':e==='a'?'Agregado a estudiar':'Agregar'}</button>`};
const filaT=(a,j,i,x)=>{const m=A[a][1][j],k=clave(m,i),T=TM()[k];return `<div class="sx-row sv-r"><a href="#estudio-1-${a}-${j}-${i}"><b>${esc(T?T.titulo:m[2][i][0])}</b><small>${esc(m[0])} · ${T?`Listo para estudiar, ${T.preguntas.length} preguntas`:'Resumen pendiente'}</small></a>${x||botPor(k)}</div>`};
const listosDe=S=>S.flatMap(([a,j,m])=>m[2].map((_,i)=>i).filter(i=>TM()[clave(m,i)]).map(i=>[a,j,i]));
const todosT=()=>SERV.flatMap(s=>s[2].flatMap(([a,j,m])=>m[2].map((_,i)=>[a,j,i,clave(m,i)])));
const temario=()=>{const q=H.split('-')[3];if(q==='por')return vPor();const s=SERV[+q];if(q!==undefined&&s)return vServ(+q);
  const n=todosT().filter(t=>porEst(t[3])==='a').length;
  EL.innerHTML=`<div class="cx">${crumbs([['Temas del ENARM']])}<div class="phead"><div><h1 class="rise" style="--i:1">Temas del ENARM</h1><p class="lead rise" style="--i:2">Elige un servicio para ver sus materias y temas. ENARM es el Examen Nacional de Aspirantes a Residencias Médicas.</p></div><div class="hact"><a class="cxb" href="#estudio-1-l-por" data-tut="sx-por">Por estudiar${n?' · '+n:''}</a></div></div>
  <div class="sv-g" data-tut="sx-serv">${SERV.map(([t,ic,S],i)=>{const c=S.reduce((x,y)=>x+y[2][2].length,0),r=listosDe(S).length;return `<a class="glass rise" style="--i:${i+3}" href="#estudio-1-l-${i}">${icon(IS[ic],26)}<b>${esc(t)}</b><small>${pl(S.length,'materia','materias')} · ${pl(c,'tema','temas')}</small><small>${r?pl(r,'listo','listos'):'Aún sin temas listos'}</small></a>`}).join('')}</div><p class="sx-src">${nM} materias y ${nT} temas del ${LIB}.</p></div>`};
const abiertas=new Set();
const vServ=n=>{const [t,,S]=SERV[n],L=listosDe(S);
  EL.innerHTML=`<div class="cx">${crumbs([['Temas del ENARM','estudio-1-l'],[t]])}${head(t,'Toca «Agregar» para mandar un tema a Por estudiar.')}
  ${L.length?`<h2 class="sv-h">Listos para estudiar</h2><div class="sx-list glass">${L.map(x=>filaT(...x)).join('')}</div>`:''}<h2 class="sv-h">Materias</h2>
  ${S.map(([a,j,m])=>{const k=a+'-'+j,ab=S.length===1||abiertas.has(k);return `<details class="sv-d glass" data-mt="${k}"${ab?' open':''}><summary>${esc(m[0])}<small>${pl(m[2].length,'tema','temas')}</small></summary><div>${ab?filasM(a,j):''}</div></details>`}).join('')}</div>`;
  /* los temas de cada materia se dibujan al abrirla */
  EL.querySelectorAll('[data-mt]').forEach(d=>d.ontoggle=()=>{const k=d.dataset.mt;d.open?abiertas.add(k):abiertas.delete(k);const c=d.lastElementChild;if(d.open&&!c.firstChild)c.innerHTML=filasM(...k.split('-').map(Number))})};
const filasM=(a,j)=>{const m=A[a][1][j],l=i=>TM()[clave(m,i)]?0:1;return m[2].map((_,i)=>i).sort((x,y)=>l(x)-l(y)||x-y).map(i=>filaT(a,j,i)).join('')};
const vPor=()=>{const T=todosT(),a=T.filter(t=>porEst(t[3])==='a'),v=T.filter(t=>porEst(t[3])==='v'),caja=(L,x,n)=>L.length?`<div class="sx-list glass">${L.map(t=>filaT(t[0],t[1],t[2],x(t[3]))).join('')}</div>`:`<p class="sx-hint">${n}</p>`;
  EL.innerHTML=`<div class="cx">${crumbs([['Temas del ENARM','estudio-1-l'],['Por estudiar']])}${head('Por estudiar','Un tema pasa a «Tema visto» al terminar sus diapositivas con 70 o más en el examen, o cuando tú lo marques.')}
  <h2 class="sv-h">Agregados · ${a.length}</h2>${caja(a,k=>`<button class="sv-p a" data-porv="${k}">Marcar como visto</button><button class="sv-p" data-por="${k}">Quitar</button>`,'Agrega temas desde cualquier servicio.')}
  <h2 class="sv-h">Vistos · ${v.length}</h2>${caja(v,k=>`<button class="sv-p v" data-por="${k}">Tema visto</button><button class="sv-p" data-pora="${k}">Volver a estudiar</button>`,'Aquí quedan los temas que termines.')}</div>`};
const rePor=k=>{if(/^estudio-1-l-por/.test(H)&&activo()){const y=scrollY;vPor();scrollTo({top:y,behavior:'auto'})}else document.querySelectorAll('#v-page [data-por]').forEach(b=>{if(!k||b.dataset.por===k){const t=document.createElement('div');t.innerHTML=botPor(b.dataset.por);if(t.innerHTML!==b.outerHTML)b.replaceWith(t.firstChild)}})};
const activo=()=>EL&&EL.isConnected&&location.hash.slice(1)===H;
document.addEventListener('click',e=>{const b=e.target.closest('[data-por],[data-porv],[data-pora]');if(!b)return;e.preventDefault();const d=b.dataset,k=d.por||d.porv||d.pora,an=porEst(k),nv=d.porv?'v':d.pora?'a':an?'':'a';porPon(k,nv);vib(nv==='v'?'ok':undefined);rePor(k);
  if(nv)toast(nv==='v'?'Tema visto':'Agregado a Por estudiar');else G.toastAct(an==='v'?'Se quitó de tus temas vistos':'Se quitó de Por estudiar','Deshacer',()=>{porPon(k,an);rePor(k)})});
/* la presentación avisa al terminar sus diapositivas con el examen aprobado */
const terminado=k=>{if(porEst(k)!=='v'||(porDoc(k)||{}).e!=='v')porPon(k,'v')};
const nota=(m,t)=>`nota-${slug(m[0])}-${t+1}`;
const enCuenta=()=>window.CX&&(CX.modo==='nube'||CX.modo==='local');
const leeNota=id=>{if(enCuenta()){const o=CX.col('estudio').find(x=>x.id===id);return o?o.texto:''}return (store.get('gche2-notas',{})[id]||{}).texto||''};
const guardaNota=(id,meta,texto,html)=>{const o={id,nota:1,...meta,texto,...(html?{html}:{}),fecha:new Date().toISOString()};if(enCuenta())CX.guarda('estudio',o);else{const n=store.get('gche2-notas',{});n[id]=o;store.set('gche2-notas',n)}};
const conNota=m=>{const ids=m[2].map((_,t)=>nota(m,t));return new Set(ids.filter(id=>leeNota(id).trim()))};
const materia=(a,j)=>{const m=A[a]&&A[a][1][j];if(!m){G.go('estudio-1-l');return}const cn=conNota(m);
  EL.innerHTML=`<div class="cx">${crumbs([['Temas del ENARM','estudio-1-l'],[SERV[servDe(a,j)][0],'estudio-1-l-'+servDe(a,j)],[m[0]]])}${head(m[0],`${m[2].length} temas. Cada uno se va armando conforme lo estudias.`)}
  <div class="sx-list glass rise" style="--i:3">${m[2].map((t,i)=>`<a class="sx-row" href="#estudio-1-${a}-${j}-${i}"><span class="n">${i+1}</span><span class="tx"><b>${esc(t[0])}</b><small>Páginas ${t[1]} a ${t[2]} del archivo · ${TM()[clave(m,i)]?(ESTADO(clave(m,i))?`Listo · último resultado ${ESTADO(clave(m,i)).ok} de ${ESTADO(clave(m,i)).tot}`:'Listo para estudiar'):'Resumen pendiente'}${cn.has(nota(m,i))?' · con notas':''}</small></span>${t[3]?'<span class="mx">Adaptar a México</span>':''}</a>`).join('')}</div></div>`};
/* notas de la presentación de un tema: varias por diapositiva, cada una con su fecha y hora */
const aHTML=t=>String(t||'').split('\n').map(x=>`<p>${esc(x)||'<br>'}</p>`).join('');
const notaHTML=id=>{const o=enCuenta()?CX.col('estudio').find(x=>x.id===id):store.get('gche2-notas',{})[id];return o?(o.html||(o.texto?aHTML(o.texto):'')):''};
const notasPres=ck=>{const P=(window.SXPRES||{})[ck],pre='nota-pres-'+ck+'-',D=P&&P.dias||[];let L=[];
  if(enCuenta())L=CX.col('estudio').filter(o=>o&&String(o.id).startsWith(pre)&&String(o.texto||'').trim()).map(o=>({id:o.id,s:o.dia||o.id.slice(pre.length),h:o.html||aHTML(o.texto),f:o.fecha}));
  else try{L=(JSON.parse(localStorage.getItem('gechien:'+ck+':notes')||'[]')).map(o=>({id:o.id,s:o.dia,h:o.html,f:o.fecha}));D.forEach(([s])=>{const v=JSON.parse(localStorage.getItem('gechien:'+ck+':note:'+s)||'""');if(v)L.push({id:'l:'+s,s,h:aHTML(v),f:''})})}catch(e){}
  return L.map(o=>{const i=D.findIndex(d=>d[0]===o.s);return{...o,n:i+1,t:i<0?'':D[i][1]}}).sort((a,b)=>String(b.f||'').localeCompare(String(a.f||'')))};
const notaFila=(o,ck)=>{const d=o.f?new Date(o.f):null;return `<article class="nt-i"><time>${d?`<b>${G.hm(d)}</b>${d.toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})}`:'Sin fecha'}</time><div><span class="dn">${o.n?`Diapositiva ${o.n} · ${esc(o.t)}`:'Presentación'}</span><div class="tx">${window.SM?SM._limpia(o.h):''}</div><div class="bt"><button data-pres="${ck}" data-dia="${esc(o.s)}">Ir a la diapositiva</button><button data-npx="${esc(o.id)}">Eliminar</button></div></div></article>`};
const listaNP=ck=>{const L=notasPres(ck);return `<h2 class="sv-h">Notas de la presentación${L.length?' · '+L.length:''}</h2>${L.length?`<div class="nt-l glass">${L.map(o=>notaFila(o,ck)).join('')}</div>`:'<p class="sx-hint">Las notas que hagas en las diapositivas salen aquí, con su fecha y hora.</p>'}`};
const pintaNP=()=>{const b=document.getElementById('sxNP');if(b)b.innerHTML=listaNP(b.dataset.ck)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-npx]');if(!b)return;const id=b.dataset.npx,ck=b.closest('#sxNP').dataset.ck,K='gechien:'+ck+':';vib();let vuelve;
  if(enCuenta()){const o=CX.col('estudio').find(x=>x.id===id);if(!o)return;const c={...o};CX.borra('estudio',id);vuelve=()=>CX.guarda('estudio',c)}
  else{const q=id.startsWith('l:')?K+'note:'+id.slice(2):K+'notes',v=localStorage.getItem(q);if(id.startsWith('l:'))localStorage.removeItem(q);else localStorage.setItem(q,JSON.stringify(JSON.parse(v||'[]').filter(x=>x.id!==id)));vuelve=()=>localStorage.setItem(q,v)}
  pintaNP();G.toastAct('Nota eliminada','Deshacer',()=>{vuelve();pintaNP()})});
const alDia=()=>{if(!activo())return;if(/^estudio-1-l/.test(H)){if(/-por$/.test(H))rePor();else if(H==='estudio-1-l')temario();else rePor();return}pintaNP();const ne=document.getElementById('sxNE');if(ne&&!ne.querySelector('#edH')&&!(window.CX&&CX.modo==='cargando')){G.route();return}const c=window.SX&&SX.cur;if(c&&window.SM&&SM.alDiaNota)SM.alDiaNota(c.id,notaHTML(c.id))};
let aT;['cx-estudio','cx-completo','nube'].forEach(v=>addEventListener(v,()=>{clearTimeout(aT);aT=setTimeout(alDia,350)}));
addEventListener('sx-nota',e=>{if(e.detail.de==='fl'&&window.SM&&SM.alDiaNota)SM.alDiaNota(e.detail.id,notaHTML(e.detail.id))});
let tab={};
const TABS=['Resumen','Preguntas','Mis notas','Audio','Profundizar'];
const TM=()=>window.SXTEMAS||{};
const ILU=k=>(window.SXILU||{})[k];
const clave=(m,i)=>`${slug(m[0])}-${i+1}`;
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
document.head.insertAdjacentHTML('beforeend',`<style>
.sx-sec{border-radius:20px;padding:6px 18px 14px;margin-bottom:12px}.sx-sec h3{font-weight:600;font-size:17px;letter-spacing:-.015em;margin:12px 0 8px}
.sx-sec ul{margin:0;padding-left:20px}.sx-sec li{margin:6px 0;line-height:1.5}.sx-sec b{font-weight:600}
.sx-box{border-radius:18px;padding:14px 18px;margin:14px 0;border:1px solid color-mix(in srgb,var(--k) 35%,transparent);background:color-mix(in srgb,var(--k) 8%,transparent)}.sx-box h3{margin:0 0 6px;font-size:16px;font-weight:600;color:var(--k)}.sx-box ul{margin:0;padding-left:20px}.sx-box li{margin:5px 0}
.sx-enf{color:var(--ink2);font-size:15px;margin:0 0 14px}
.sx-txt{margin-top:14px}.sx-txt>summary{cursor:pointer;font-weight:600;font-size:17px;min-height:44px;display:flex;align-items:center}.sx-txt[open]>summary{margin-bottom:8px}
.sx-q{border-radius:22px;padding:18px}.sx-q .cs{font-size:16px;line-height:1.55;margin:0 0 10px}.sx-q .pq{font-weight:600;margin:0 0 12px}
.sx-op{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;padding:13px 14px;margin:8px 0;border-radius:14px;background:var(--ctrl);font-size:15.5px;line-height:1.45;min-height:48px;transition:background .2s}
.sx-op .l{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--solid);font-weight:600;font-size:13px}
.sx-op.ok{background:color-mix(in srgb,var(--ok) 18%,var(--ctrl))}.sx-op.ok .l{background:var(--ok);color:#fff}.sx-op.no{background:color-mix(in srgb,#e5484d 16%,var(--ctrl))}.sx-op.no .l{background:#e5484d;color:#fff}
.sx-ex{margin-top:12px;padding:14px;border-radius:14px;background:var(--solid);border:1px solid var(--line);font-size:15px;line-height:1.5}.sx-ex small{display:block;color:var(--ink2);margin-top:8px;font-size:13px}
.sx-qbar{display:flex;align-items:center;gap:10px;margin:0 0 12px;color:var(--ink2);font-size:14px}.sx-qbar .sx-prog{flex:1;margin:0}
.sx-btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.sx-au{border-radius:18px;padding:14px 16px;margin:8px 0;transition:box-shadow .2s}.sx-au.on{box-shadow:0 0 0 2px var(--c)}.sx-au b{display:block;font-weight:600;margin-bottom:4px}.sx-au span{color:var(--ink2)}
.sx-ref a{display:flex;gap:10px;align-items:center;color:var(--blue);min-height:44px;font-size:15px}
</style>`);
const ESTADO=k=>store.get('gche2-quiz',{})[k];
const resumenHTML=T=>`<p class="sx-enf">${md(T.enfoque||'')}</p>${(T.resumen||[]).map(s=>`<section class="sx-sec glass"><h3>${md(s.h)}</h3>${s.li?`<ul>${s.li.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:''}${s.p?`<p>${md(s.p)}</p>`:''}</section>`).join('')}
 ${T.perlas?`<div class="sx-box" style="--k:#8668ff"><h3>Lo más preguntado</h3><ul>${T.perlas.map(x=>`<li>${md(x)}</li>`).join('')}</ul></div>`:''}
 ${T.mexico?`<div class="sx-box" style="--k:#03aa49"><h3>En México y diferencias con el CTO</h3><ul>${T.mexico.map(x=>`<li>${md(x)}</li>`).join('')}</ul></div>`:''}`;
/* preguntas: opciones revueltas, retroalimentación inmediata, resultado guardado en el dispositivo */
let QZ=null;
const nuevoQuiz=(k,T,solo)=>{const idx=(solo&&solo.length?solo:T.preguntas.map((_,n)=>n));const ord=idx.map(n=>{const o=T.preguntas[n].o.map((t,j)=>[t,j]);for(let x=o.length-1;x>0;x--){const y=Math.floor(Math.random()*(x+1));[o[x],o[y]]=[o[y],o[x]]}return{n,o}});QZ={k,i:0,ord,res:{},fin:false};};
const quizHTML=(k,T)=>{if(!QZ||QZ.k!==k)nuevoQuiz(k,T);const Z=QZ,tot=Z.ord.length;
  if(Z.fin){const ok=Object.values(Z.res).filter(Boolean).length,mal=Object.keys(Z.res).filter(n=>!Z.res[n]).map(Number);
    return `<div class="sx-q glass"><p class="pq" style="font-size:20px">${ok} de ${tot} correctas (${Math.round(100*ok/tot)}%)</p><p class="sx-enf">${ok/tot>=.8?'Muy bien: este tema está dominado.':ok/tot>=.6?'Vas bien; repasa las que fallaste.':'Conviene volver a leer el resumen y repetir.'}</p>
    <div class="sx-btns"><button class="cxb" data-qz="otra">Repetir todas</button>${mal.length?`<button class="cxb" data-qz="mal" style="background:var(--ctrl);color:var(--ink)">Solo las ${mal.length} que fallé</button>`:''}</div></div>`}
  const it=Z.ord[Z.i],q=T.preguntas[it.n],resp=Z.res[it.n],r=q.r,L='ABCD';
  return `<div class="sx-qbar"><span>Pregunta ${Z.i+1} de ${tot}</span><span class="sx-prog"><i style="width:${Math.round(100*Z.i/tot)}%"></i></span><span>${(c=>`${c} correcta${c===1?'':'s'}`)(Object.values(Z.res).filter(Boolean).length)}</span></div>
  <div class="sx-q glass"><p class="cs">${md(q.c)}</p><p class="pq">${md(q.p)}</p>${it.o.map(([t,j],x)=>`<button class="sx-op${resp===undefined?'':j===r?' ok':(Z.sel===j?' no':'')}" data-op="${j}" ${resp!==undefined?'disabled':''}><span class="l">${L[x]}</span><span>${md(t)}</span></button>`).join('')}
  ${resp!==undefined?`<div class="sx-ex"><b>${resp?'Correcto.':'Incorrecto.'}</b> ${md(q.e)}<small>Fuente: ${md(q.f)}</small></div><div class="sx-btns"><button class="cxb" data-qz="sig">${Z.i+1<tot?'Siguiente':'Ver resultado'}</button></div>`:''}</div>`};
/* audio con la voz del dispositivo */
let AU={k:null,i:0,on:false};
const voz=()=>{const vs=speechSynthesis.getVoices();return vs.find(v=>/es[-_]MX/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang))};
const habla=(t,fin)=>{const u=new SpeechSynthesisUtterance(t);u.lang='es-MX';const v=voz();if(v)u.voice=v;u.rate=1;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u)};
const audioPaso=(T,el)=>{if(!AU.on)return;const p=T.audio[AU.i];if(!p){AU.on=false;AU.i=0;pintaAudio(T,el);return}pintaAudio(T,el);
  habla(p[0],()=>{if(!AU.on)return;setTimeout(()=>{if(!AU.on)return;habla(p[1],()=>{if(!AU.on)return;setTimeout(()=>{AU.i++;audioPaso(T,el)},900)})},2500)})};
const pintaAudio=(T,el)=>{const box=el.querySelector('#sxAu');if(!box)return;box.innerHTML=`<div class="sx-btns" style="margin:0 0 10px">${'speechSynthesis' in window?`<button class="cxb" data-au="${AU.on?'pausa':'play'}">${AU.on?'Pausar':AU.i?'Continuar':'Escuchar el repaso'}</button><button class="cxb" data-au="reinicia" style="background:var(--ctrl);color:var(--ink)">Desde el inicio</button>`:'<p class="sx-hint">Este dispositivo no tiene voz disponible; puedes leer el repaso.</p>'}</div>
  <p class="sx-hint">Escucha la pregunta, responde en voz alta en la pausa y luego oye la respuesta. Funciona sin internet si tu dispositivo tiene voz en español.</p>
  ${T.audio.map((p,n)=>`<div class="sx-au glass${AU.on&&AU.i===n?' on':''}"><b>${md(p[0])}</b><span>${md(p[1])}</span></div>`).join('')}`};
const tema=(a,j,i)=>{const m=A[a]&&A[a][1][j],t=m&&m[2][i];if(!t){G.go('estudio-1-l');return}const k=H,tb=tab[k]||0,id=nota(m,i),ck=clave(m,i),T=TM()[ck];
  if(AU.k!==ck){speechSynthesis&&speechSynthesis.cancel&&speechSynthesis.cancel();AU={k:ck,i:0,on:false}}
  const PH=[['El resumen con lo más preguntado se arma cuando estudies este tema: definición, epidemiología, fisiopatología, cuadro clínico, diagnóstico, tratamiento y perlas para el examen.','Aquí irá la diferencia con la Guía de Práctica Clínica mexicana vigente, si la hay.'+(t[3]?' Este tema está hecho para España: se rehace con la normativa mexicana.':'')],['Aquí irán las 30 preguntas tipo ENARM del tema, con caso clínico, explicación de cada opción y su fuente.'],null,['Aquí irá el repaso en audio, en bloques cortos de pregunta y respuesta.'],['Aquí irán los capítulos del Harrison, Principios de Medicina Interna, 21.ª edición, que corresponden a este tema.','Aquí irá el enlace a la Guía de Práctica Clínica vigente.']];
  let body='';
  if(tb===2)body=`<div id="sxNE"></div>${window.SXPRES&&SXPRES[ck]?`<section id="sxNP" data-ck="${ck}">${listaNP(ck)}</section>`:''}`;
  else if(tb===0&&window.SXPRES&&SXPRES[ck]&&window.PRES)body=PRES.card(ck);
  else if(T&&tb===0)body=ILU(ck)?`${ILU(ck).html()}<details class="sx-sec glass sx-txt"><summary>Resumen en texto completo</summary>${resumenHTML(T)}</details>`:resumenHTML(T);
  else if(T&&tb===1)body=`<div id="sxQz">${quizHTML(ck,T)}</div>`;
  else if(T&&tb===3)body=`<div id="sxAu"></div>`;
  else if(T&&tb===4)body=`<section class="sx-sec glass sx-ref"><h3>Harrison, Principios de Medicina Interna, 21.ª edición</h3>${T.profundizar.harrison.map(([n,x])=>`<p style="margin:6px 0">Capítulo ${n}: ${esc(x)}</p>`).join('')}<p class="sx-hint">Lo tienes en el chat de estudio; pídeme profundizar en cualquier punto.</p></section>
    <section class="sx-sec glass sx-ref"><h3>Guías de Práctica Clínica y protocolos mexicanos</h3>${T.profundizar.guias.map(([x,u])=>/^https:\/\/([a-z0-9-]+\.)*gob\.mx\//.test(u||'')?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${icon('<path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',16)}<span>${esc(x)}</span></a>`:`<p style="margin:8px 0;color:var(--ink2);font-size:15px">${esc(x)}</p>`).join('')}</section>
    <section class="sx-sec glass"><h3>Fuentes de este tema</h3><ul>${T.fuentes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`;
  else body=PH[tb].map(x=>`<div class="sx-ph">${x}</div>`).join('');
  EL.innerHTML=`<div class="cx">${crumbs([['Temas del ENARM','estudio-1-l'],[SERV[servDe(a,j)][0],'estudio-1-l-'+servDe(a,j)],[m[0],`estudio-1-${a}-${j}`],['Tema '+(i+1)]])}<div class="phead"><div><h1 class="rise" style="--i:1">${esc(T&&T.titulo||t[0])}</h1><p class="sx-src rise" style="--i:2">${T?`Capítulo ${i+1} de ${esc(m[0])}: ${esc(t[0])}. `:''}Fuente base: ${LIB}, ${esc(m[0])}, capítulo ${i+1}, páginas ${t[1]} a ${t[2]} del archivo.</p></div><div class="hact">${botPor(ck)}</div></div>
  <div class="sx-tabs rise" style="--i:3" role="tablist">${TABS.map((x,n)=>`<button role="tab" aria-selected="${n===tb}" class="${n===tb?'on':''}" data-tb="${n}">${n===0&&window.SXPRES&&SXPRES[ck]?'Presentación':x}${T&&n===1?` · ${T.preguntas.length}`:''}</button>`).join('')}</div>
  <div class="rise" style="--i:4">${body}</div></div>`;
  window.SX&&(SX.cur={id,meta:{materia:m[0],tema:t[0]},titulo:T&&T.titulo||t[0]});/* para la barra de lectura y las notas flotantes (estudio-lectura.js) */
  if(T&&tb===0&&ILU(ck)&&!(window.SXPRES&&SXPRES[ck]))try{ILU(ck).init(EL.querySelector('.sxi'))}catch(e){console.error(e)}
  EL.querySelector('.sx-tabs').onclick=e=>{const b=e.target.closest('[data-tb]');if(!b)return;window.SM&&SM.guarda();tab[k]=+b.dataset.tb;vib();tema(a,j,i)};
  const ne=$('#sxNE');if(ne){if(window.CX&&CX.modo==='cargando')ne.innerHTML='<p class="sx-hint">Conectando con tu cuenta…</p>';else SM.montaNota(ne,{id,titulo:T&&T.titulo||t[0],html:notaHTML(id),guarda:(html,txt)=>{guardaNota(id,{materia:m[0],tema:t[0]},txt,html);dispatchEvent(new CustomEvent('sx-nota',{detail:{id,de:'ed'}}))}})}
  const qz=$('#sxQz');if(qz)qz.onclick=e=>{const o=e.target.closest('[data-op]'),b=e.target.closest('[data-qz]');const Z=QZ;
    if(o&&!o.disabled){const it=Z.ord[Z.i],q=T.preguntas[it.n],j2=+o.dataset.op;Z.sel=j2;Z.res[it.n]=j2===q.r;window.PRA&&PRA.anota(ck,it.n,j2===q.r);vib();qz.innerHTML=quizHTML(ck,T);return}
    if(!b)return;const v=b.dataset.qz;
    if(v==='sig'){Z.sel=null;if(Z.i+1<Z.ord.length)Z.i++;else{Z.fin=true;const ok=Object.values(Z.res).filter(Boolean).length,s2=store.get('gche2-quiz',{});s2[ck]={ok,tot:Z.ord.length,fecha:new Date().toISOString()};store.set('gche2-quiz',s2)}}
    else if(v==='otra')nuevoQuiz(ck,T);
    else if(v==='mal')nuevoQuiz(ck,T,Object.keys(Z.res).filter(n=>!Z.res[n]).map(Number));
    qz.innerHTML=quizHTML(ck,T);qz.scrollIntoView({block:'nearest'})};
  const au=$('#sxAu');if(au){pintaAudio(T,EL);au.onclick=e=>{const b=e.target.closest('[data-au]');if(!b)return;const v=b.dataset.au;
    if(v==='play'){AU.on=true;speechSynthesis.cancel();audioPaso(T,EL)}else if(v==='pausa'){AU.on=false;speechSynthesis.cancel();pintaAudio(T,EL)}else{AU.on=false;speechSynthesis.cancel();AU.i=0;pintaAudio(T,EL)}}}};
/* al iniciar sesión, las notas del dispositivo pasan a la cuenta */
const migra=()=>{const n=store.get('gche2-notas',{});const v=Object.values(n);if(enCuenta()&&v.length){v.forEach(o=>CX.guarda('estudio',o));store.set('gche2-notas',{})}};

/* Mis cursos: cada curso con sus documentos; los documentos y su índice viven solo en el dispositivo */
const CURSOS=[
 {id:'farmacologia',t:'Farmacología',k:'#8668ff',idx:'indice',sub:'5 documentos · 544 páginas',ic:'<path d="M10.5 3.5a4.95 4.95 0 0 1 7 7l-7 7a4.95 4.95 0 0 1-7-7z"/><path d="M7 7l7 7"/>',
  docs:[['350_mapas_de_farmacologia','350 mapas de farmacología',374,'#8668ff','350 mapas',['350']],['Flashcards_farmacologia_cardiovascular','Flashcards de farmacología cardiovascular',60,'#e5484d','Flash cards',['flashcard']],['60_mapas_dosificacion_dilucion_administracion','60 mapas de dosificación, dilución y administración',63,'#0071e3','60 mapas',['60_mapas','dosificacion']],['Casos_clinicos_farmacos','Casos clínicos de fármacos',26,'#03aa49','Casos',['casos']],['Plantillas_de_verificacion_clinica','Plantillas de verificación clínica',21,'#c76b00','Plantillas clínicas',['plantilla']]]},
 {id:'madera',t:'Flashcards Madera',k:'#e5484d',idx:'indice-madera',sub:'4 partes · 1095 páginas · basadas en Guías de Práctica Clínica mexicanas',ic:'<rect x="4" y="6" width="14" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v11"/>',
  docs:[['madera_1','Parte 1, páginas 1 a 276',276,'#e5484d','Parte 1',['madera_parte_1']],['madera_2','Parte 2, páginas 277 a 548',272,'#c2410c','Parte 2',['madera_parte_2']],['madera_3','Parte 3, páginas 549 a 821',273,'#b45309','Parte 3',['madera_parte_3']],['madera_4','Parte 4, páginas 822 a 1095',274,'#9f1239','Parte 4',['madera_parte_4']]]}];
let dbp=null;const db=()=>dbp||(dbp=new Promise((ok,no)=>{try{const r=indexedDB.open('gche2-cursos',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('meta')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}));
const tx=(st,md,f)=>db().then(d=>new Promise((ok,no)=>{const t=d.transaction(st,md),q=f(t.objectStore(st));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)}));
const put=(st,k,v)=>tx(st,'readwrite',s=>s.put(v,k)),get=(st,k)=>tx(st,'readonly',s=>s.get(k)),keys=st=>tx(st,'readonly',s=>s.getAllKeys());
/* la pantalla Mis cursos se quitó en la 1.22.0; los documentos que ya estaban en el dispositivo se conservan y se pueden pasar a una materia */
const cursoLista=async()=>{const k=await keys('docs');return CURSOS.flatMap(c=>c.docs.filter(d=>k.includes(d[0])).map(d=>[d[0],(c.id==='madera'?'Flashcards Madera, '+d[1].toLowerCase():d[1])]))};
const cursoDoc=id=>get('docs',id);
let ult=store.get('gche2-curso-ult',{});

/* Guías de Práctica Clínica (1.26.0): estudio-5 las de las rotaciones · estudio-5-c catálogo por especialidad · estudio-5-c-N especialidad N · estudio-5-g-N una sola guía (desde la búsqueda universal).
   Los datos del catálogo están en estudio-catalogo.js */
let QG='',GR=false,GN=60;
const I_EXT='<path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',I_DOC='<path d="M4 4h12l4 4v12H4z"/><path d="M8 12h8M8 16h5"/>';
const gobmx=u=>/^https:\/\/([a-z0-9-]+\.)*gob\.mx\//.test(u||'');
/* de la dirección de un documento a su guía del catálogo, para dar el año y avisar si hay una más nueva */
let IXG=null;const ixg=()=>{if(IXG)return IXG;IXG=new Map();const C=window.SXGPCC;if(C)C.g.forEach((g,n)=>{g[4].forEach(a=>IXG.set(gURL(a),[g,n,0]));(g[5]||[]).forEach(v=>v[4].forEach(a=>IXG.set(gURL(a),[v,n,1])))});return IXG};
const gURL=a=>(a[0]==='n'?window.SXGPCC.n:window.SXGPCC.i)+a[1];
const GT={n:'Abrir guía',c:'Guía completa',r:'Guía rápida',d:'Dieta'};
const gDocs=g=>g[4].map(a=>`<a class="gp-a${a[2]?'':' no'}" href="${esc(gURL(a))}" target="_blank" rel="noopener noreferrer" aria-label="${GT[a[0]]}: ${esc(g[0])}${a[2]?'':', enlace sin comprobar'}">${icon(I_EXT,15)}<span>${GT[a[0]]}${a[2]?'':'<small>enlace sin comprobar</small>'}</span></a>`).join('');
const gMeta=g=>`<div class="gp-m"><span class="gp-y${g[2]>=2020?' ok':''}">${g[2]||'Año no indicado'}</span>${g[1]?`<span>${esc(g[1])}</span>`:''}</div>`;
const gFila=g=>`<article class="gp-r"><h4>${esc(g[0])}</h4>${gMeta(g)}<div class="gp-as">${gDocs(g)}</div>${(g[5]||[]).map(v=>`<details><summary>Versión anterior${v[2]?` (${v[2]})`:''}</summary><h4>${esc(v[0])}</h4>${gMeta(v)}<div class="gp-as">${gDocs(v)}</div></details>`).join('')}</article>`;
const gBusca=(g,ws)=>{if(!ws.length)return true;if(!g.q)g.q=norm([g[0],g[1],...g[3].map(x=>window.SXGPCC.s[x]),...(g[5]||[]).map(v=>v[0]+' '+v[1])].join(' '));return ws.every(w=>g.q.includes(w))};
const guias=()=>{const R=window.SXGPC||[],C=window.SXGPCC||{s:[],g:[]},p=H.split('-'),una=p[2]==='g'?C.g[+p[3]]:null,cat=p[2]==='c'||!!una,esp=p[2]==='c'&&p[3]!=null&&C.s[+p[3]]?+p[3]:null;
  const nG=new Set(R.flatMap(r=>r[1].flatMap(t=>t[1].map(g=>g[2]||g[0])))).size,nTm=R.reduce((s,r)=>s+r[1].length,0),nC=C.g.reduce((s,g)=>s+1+(g[5]||[]).length,0);GN=60;
  const tit=una?'Guía de Práctica Clínica':esp!=null?C.s[esp]:cat?'Catálogo de guías':'Guías de Práctica Clínica';
  EL.innerHTML=`<div class="cx">${crumbs(cat?[['Guías de Práctica Clínica','estudio-5'],...(esp!=null||una?[['Catálogo de guías','estudio-5-c']]:[]),[tit]]:[[tit]])}${head(tit,una?'Del catálogo oficial.':esp!=null?'Primero las de 2020 en adelante.':cat?`${nC} guías de los listados oficiales de la Secretaría de Salud y del Instituto Mexicano del Seguro Social, por especialidad.`:`${nG} guías de ${nTm} temas, por rotación, del Programa de Internado Rotatorio de Pregrado del IESIT (diciembre de 2023).`)}
  ${una?'':`<div class="sx-tabs rise" style="--i:3" role="tablist" id="gpT" aria-label="Qué guías ver"><button role="tab" data-gp="estudio-5" class="${cat?'':'on'}" aria-selected="${!cat}">Mis rotaciones</button><button role="tab" data-gp="estudio-5-c" class="${cat?'on':''}" aria-selected="${cat}">Catálogo completo</button></div>
  <div class="sx-bar rise" style="--i:3;margin-top:0"><label class="sx-search">${icon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',20)}<input id="sxQG" type="search" placeholder="${esp!=null?`Buscar en ${esc(C.s[esp])}`:'Buscar, por ejemplo apendicitis'}" value="${esc(QG)}" autocomplete="off" aria-label="Buscar guía"></label>${cat?`<button class="sx-chip gp-n${GR?' on':''}" id="gpN" aria-pressed="${GR}">Solo de 2020 en adelante</button>`:''}</div>`}
  <div id="sxG"></div><p class="sx-hint">${cat?'Necesitas internet para abrir los documentos. «Enlace sin comprobar» quiere decir que viene del listado oficial, pero no se pudo revisar que abra. El año es el de la clave de la guía. Muchas tienen más de diez años: antes de usar una en el consultorio, confirma que siga vigente.':'Revisa el año de cada guía y, antes de usar una en el consultorio, confirma que siga vigente. Las que no tienen enlace no aparecieron en ningún sitio oficial. La dirección antigua del catálogo (cenetec-difusion.com) ya no es del gobierno, así que no la abras.'}</p></div>`;
  const ws=()=>norm(QG).split(/\s+/).filter(Boolean),caja=$('#sxG');
  const pintaR=()=>{const w=ws(),M=ixg();
    const html=R.map(([rot,ts])=>{const f=ts.filter(([t,gs])=>w.every(x=>norm(t+' '+gs.map(g=>g[0]).join(' ')).includes(x)));if(!f.length)return '';
      return `<section class="sx-area glass"><h3>${esc(rot)}<small>${f.length} tema${f.length>1?'s':''}</small></h3><div class="sx-list">${f.map(([t,gs])=>`<div class="sx-row" style="align-items:flex-start;flex-direction:column;gap:6px"><b style="font-weight:600">${esc(t)}</b>${gs.map(([g,a,u,k,nt])=>{const m=M.get(u),y=a?'actualización '+a:(m&&m[0][2])||(/-(\d\d)$/.test(k||'')?2000+ +k.slice(-2):''),nv=m&&m[2]?C.g[m[1]]:null;
        const otra=nv&&!gs.some(x=>x[2]===gURL(nv[4][0]))?`<a class="gp-nv" href="#estudio-5-g-${m[1]}">Hay una versión de ${nv[2]}</a>`:'';
        return (gobmx(u)?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="display:flex;gap:10px;align-items:center;color:var(--blue);font-size:15px;min-height:44px">${icon(I_EXT,16)}<span>${esc(g)}${y?` · ${y}`:''}</span></a>`:`<div style="display:flex;gap:10px;align-items:flex-start;font-size:15px;min-height:40px;color:var(--ink2)">${icon(I_DOC,16)}<span>${esc(g)}${y?` · ${y}`:''}<br><small>${k?`Clave ${esc(k)} · `:''}${nt?esc(nt):'sin enlace oficial por ahora'}</small></span></div>`)+otra}).join('')}</div>`).join('')}</div></section>`}).join('');
    const n=w.length?C.g.filter(g=>gBusca(g,w)).length:0;
    caja.innerHTML=(html||`<div class="sx-empty glass">No encontré «${esc(QG)}» en tus rotaciones.</div>`)+(n?`<button class="cxb gp-ir" data-gp="estudio-5-c">Ver ${n} resultado${n>1?'s':''} en el catálogo completo</button>`:'')};
  const pintaC=()=>{if(una){caja.innerHTML=`<section class="sx-area glass">${gFila(una)}</section>`;return}
    const w=ws();
    if(esp==null&&!w.length){const n=C.s.map(()=>0);C.g.forEach(g=>{if(!GR||g[2]>=2020)g[3].forEach(x=>n[x]++)});
      caja.innerHTML=`<div class="gp-gr">${C.s.map((s,i)=>n[i]?`<a class="gp-e glass" href="#estudio-5-c-${i}"><b>${esc(s)}</b><small>${n[i]} guía${n[i]>1?'s':''}</small></a>`:'').join('')}</div>`;return}
    const f=C.g.filter(g=>(esp==null||g[3].includes(esp))&&(!GR||g[2]>=2020)&&gBusca(g,w)),a=f.slice(0,GN),bl=(t,x)=>x.length?`<section class="sx-area glass"><h3>${t}</h3>${x.map(gFila).join('')}</section>`:'';
    caja.innerHTML=f.length?`<p class="gp-c" role="status">${f.length} guía${f.length>1?'s':''}</p>${bl('De 2020 en adelante',a.filter(g=>g[2]>=2020))}${bl('Anteriores a 2020',a.filter(g=>g[2]<2020))}${f.length>GN?`<button class="cxb gp-ir" id="gpM">Ver ${Math.min(60,f.length-GN)} más</button>`:''}`
      :`<div class="sx-empty glass">No encontré ${QG?`«${esc(QG)}»`:'guías'}${esp!=null?` en ${esc(C.s[esp])}`:''}${GR?' de 2020 en adelante':''}.${esp!=null&&QG?'<br><button class="cxb gp-ir" data-gp="estudio-5-c">Buscar en todas las especialidades</button>':''}</div>`};
  const pinta=cat?pintaC:pintaR;pinta();
  caja.onclick=e=>{const b=e.target.closest('[data-gp]');if(b)return G.go(b.dataset.gp);if(e.target.closest('#gpM')){GN+=60;pinta()}};
  if(una)return;let tq;const qi=$('#sxQG');qi.oninput=()=>{QG=qi.value.trim();GN=60;clearTimeout(tq);tq=setTimeout(pinta,120)};
  $('#gpT').onclick=e=>{const b=e.target.closest('[data-gp]');if(b)G.go(b.dataset.gp)};
  const bn=$('#gpN');if(bn)bn.onclick=()=>{GR=!GR;GN=60;bn.classList.toggle('on',GR);bn.setAttribute('aria-pressed',GR);vib();pinta()}};

/* visor con pdf.js (librería guardada en la propia app) */
document.body.insertAdjacentHTML('beforeend',`<section class="sx-vw" id="sxVw" aria-label="Visor de documentos" style="--c:${COL}"><div class="sx-vh"><button class="sx-ib" id="sxB" aria-label="Cerrar visor">${icon('<path d="M6 6l12 12M18 6 6 18"/>',22)}</button><div class="t" id="sxT"></div><button class="sx-ib" id="sxZo" aria-label="Alejar">${icon('<path d="M5 12h14"/>',20)}</button><button class="sx-ib" id="sxZi" aria-label="Acercar">${icon('<path d="M12 5v14M5 12h14"/>',20)}</button><button class="sx-ib" id="sxS" aria-label="Secciones">${icon('<path d="M4 6h16M4 12h16M4 18h10"/>',20)}</button></div><div class="sx-secs glass" id="sxSecs"></div><div class="sx-vs" id="sxVs"><canvas id="sxCv"></canvas></div><div class="sx-vf"><button class="sx-ib" id="sxP" aria-label="Página anterior">${icon('<path d="M15 6l-6 6 6 6"/>',20)}</button><input type="range" id="sxR" min="1" value="1" aria-label="Ir a página"><div class="sx-pg" id="sxPg"></div><button class="sx-ib" id="sxN" aria-label="Página siguiente">${icon('<path d="M9 6l6 6-6 6"/>',20)}</button></div></section>`);
let libp=null;const pdfjs=()=>libp||(libp=new Promise((ok,no)=>{if(window.pdfjsLib)return ok(pdfjsLib);const s=document.createElement('script');s.src='lib/pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';ok(pdfjsLib)};s.onerror=()=>{libp=null;no()};document.head.appendChild(s)}));
let P=null,pg=1,zoom=1,cur=null,rend=null;const vw=$('#sxVw');
/* abre cualquier PDF y recuerda la última página de cada uno */
const verPDF=async(f,titulo,clave)=>{try{const lib=await pdfjs();cur=clave;$('#sxT').textContent=titulo;vw.classList.add('on');document.documentElement.style.overflow='hidden';
    P=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;pg=ult[clave]||1;zoom=1;$('#sxR').max=P.numPages;$('#sxS').style.display='none';$('#sxSecs').innerHTML='';render()}
  catch(e){cierra();toast('No se pudo abrir el documento')}};
const render=async()=>{if(!P)return;pg=Math.max(1,Math.min(P.numPages,pg));$('#sxR').value=pg;$('#sxPg').textContent=`${pg} de ${P.numPages}`;ult[cur]=pg;store.set('gche2-curso-ult',ult);
  const page=await P.getPage(pg),vs=$('#sxVs'),b=page.getViewport({scale:1}),fit=Math.min((vs.clientWidth-16)/b.width,(vs.clientHeight-16)/b.height),dpr=Math.min(devicePixelRatio||1,2.5),vp=page.getViewport({scale:fit*zoom*dpr}),cv=$('#sxCv');
  if(rend)try{rend.cancel()}catch(e){}cv.width=vp.width;cv.height=vp.height;cv.style.width=vp.width/dpr+'px';cv.style.height=vp.height/dpr+'px';rend=page.render({canvasContext:cv.getContext('2d'),viewport:vp});try{await rend.promise}catch(e){}};
const cierra=()=>{vw.classList.remove('on');$('#sxSecs').classList.remove('on');document.documentElement.style.overflow='';if(P)P.destroy();P=null};
$('#sxB').onclick=cierra;$('#sxP').onclick=()=>{pg--;render()};$('#sxN').onclick=()=>{pg++;render()};$('#sxR').oninput=e=>{pg=+e.target.value;render()};
$('#sxZi').onclick=()=>{zoom=Math.min(4,zoom*1.4);render()};$('#sxZo').onclick=()=>{zoom=Math.max(1,zoom/1.4);render()};
$('#sxS').onclick=()=>$('#sxSecs').classList.toggle('on');$('#sxSecs').onclick=e=>{const b=e.target.closest('[data-sp]');if(b){pg=+b.dataset.sp;$('#sxSecs').classList.remove('on');render()}};
$('#sxVs').ondblclick=()=>{zoom=zoom>1?1:2;render()};
let sx=null;$('#sxVs').addEventListener('touchstart',e=>{sx=e.touches.length===1&&zoom===1?e.touches[0].clientX:null},{passive:true});
$('#sxVs').addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60){pg+=dx<0?1:-1;render()}});
addEventListener('keydown',e=>{if(!vw.classList.contains('on'))return;if(e.key==='ArrowRight'){pg++;render()}else if(e.key==='ArrowLeft'){pg--;render()}else if(e.key==='Escape')cierra()});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(P)render()},150)});
addEventListener('hashchange',()=>{if(vw.classList.contains('on'))cierra();try{AU.on=false;speechSynthesis.cancel()}catch(e){}});
addEventListener('nube',()=>setTimeout(migra,900));
/* para Mis notas: de la clave de una nota a la pantalla del tema */
const rutaNota=id=>{if(/^apu-/.test(id||''))return window.SM?SM.rutaNota(id):null;const pm=/^nota-pres-(.+?-\d+)-s-/.exec(id||'');if(pm){for(let i=0;i<A.length;i++)for(let j=0;j<A[i][1].length;j++)for(let k=0;k<A[i][1][j][2].length;k++)if(`${slug(A[i][1][j][0])}-${k+1}`===pm[1])return `estudio-1-${i}-${j}-${k}`;return null}const m=/^nota-(.+)-(\d+)$/.exec(id||'');if(!m)return null;for(let i=0;i<A.length;i++)for(let j=0;j<A[i][1].length;j++)if(slug(A[i][1][j][0])===m[1])return `estudio-1-${i}-${j}-${(+m[2])-1}`;return null};
window.SX={pdfjs,verPDF,cursoLista,cursoDoc,owns,show,leeNota,notaHTML,guardaNota,rutaNota,terminado,porEst};
})();
