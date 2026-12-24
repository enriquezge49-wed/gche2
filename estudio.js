/* GCHE2 · Estudio: calendario semanal de lunes a domingo, de 7:00 a 22:00 (se amplía si hay bloques fuera de ese horario).
   Desde la 1.22.0 los bloques pueden llevar minutos (8.5 = 8:30) y pertenecer a una materia del semestre (mid); los exámenes de cada parcial salen aquí.
   Tipos: clase, estudio personal, guardia o turno y consulta privada. Bloques fijos que se repiten cada semana y bloques de una sola semana. */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {$,$$,icon,toast,store,vib,openSheet,closeSheet}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL='#8668ff';
const TIP={clase:['Clase','#0071e3'],estudio:['Estudio personal','#8668ff'],guardia:['Guardia o turno','#ff3b30'],consulta:['Consulta privada','#03aa49'],examen:['Examen','#d97f00']};
const DN=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'],DC=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
let H0=7,H1=22;const fh=h=>{const m=Math.round(h*60);return `${m/60|0}:${String(m%60).padStart(2,'0')}`},hi=h=>fh(h).padStart(5,'0'),deH=t=>{const m=/^(\d+):(\d+)/.exec(t||'');return m?+m[1]+ +m[2]/60:NaN};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const lunes=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const fISO=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const wkey=o=>{const x=lunes(new Date());x.setDate(x.getDate()+o*7);return fISO(x)};
let EMB=false,wk=0,dSel=(new Date().getDay()+6)%7,EL=null;

/* datos: en la cuenta (igual que los pacientes) o en el dispositivo mientras no hay sesión */
const enCuenta=()=>window.CX&&(CX.modo==='nube'||CX.modo==='local');
const lista=()=>{const l=enCuenta()?CX.col('estudio'):store.get('gche2-estcal',[]);return l.filter(b=>b&&b.tipo)};
const guarda=o=>{if(enCuenta())CX.guarda('estudio',o);else store.set('gche2-estcal',store.get('gche2-estcal',[]).filter(x=>x.id!==o.id).concat(o))};
const borra=id=>{if(enCuenta())CX.borra('estudio',id);else store.set('gche2-estcal',store.get('gche2-estcal',[]).filter(x=>x.id!==id))};
const migra=()=>{const loc=store.get('gche2-estcal',[]);if(enCuenta()&&loc.length){loc.forEach(o=>CX.guarda('estudio',o));store.set('gche2-estcal',[]);toast('Tu calendario de estudio quedó guardado en tu cuenta')}};
/* ¿este bloque cae en esa fecha? Las clases solo valen entre el inicio y el fin de su semestre */
const fDia=(k,d)=>{const x=new Date(k+'T00:00');x.setDate(x.getDate()+d);return fISO(x)};
const vale=(b,k)=>{if(!b.rep)return b.wk===k;if(!b.mid||!window.SM)return true;const r=SM.rango(b.mid);if(!r)return false;const f=fDia(k,b.d);return(!r[0]||f>=r[0])&&(!r[1]||f<=r[1])};
const color=b=>b.tipo!=='examen'&&b.mid&&window.SM&&SM.color(b.mid)||(TIP[b.tipo]||TIP.clase)[1];
const visibles=()=>lista().filter(b=>vale(b,wkey(wk)));

/* vista */
const owns=h=>h==='estudio-0'||h.startsWith('estudio-0-');
const show=(h,el)=>{RO.disconnect();RO.observe(el);EMB=false;EL=el;el.style.cssText='--c:'+COL;migra();pinta();if(h==='estudio-0-0')setTimeout(()=>editor(null,dSel,Math.max(H0,Math.min(H1-1,new Date().getHours()+1))),250)};
const head=()=>`<nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a><span>›</span><a href="#estudio">Estudio</a><span>›</span><b>Calendario semanal</b></nav><div class="phead"><div><h1 class="rise" style="--i:1">Calendario semanal</h1><p class="lead rise" style="--i:2">Toca una clase para abrir sus apuntes, o un espacio vacío para agregar.</p></div></div>`;
/* al abrir o cerrar los paneles cambia el espacio: semana completa o un día a la vez */
let anc=null;const RO=new ResizeObserver(()=>{if(EL&&EL.isConnected&&EL.clientWidth&&(EL.clientWidth<660)!==anc)pinta()});
const pinta=()=>{if(!EL)return;const ancho=(EL.clientWidth||innerWidth)<660,H=ancho?64:52,L0=lunes(new Date());L0.setDate(L0.getDate()+wk*7);
  const D=Array.from({length:7},(_,i)=>{const x=new Date(L0);x.setDate(x.getDate()+i);return x}),hoyI=(new Date().getDay()+6)%7,esHoy=i=>wk===0&&i===hoyI;
  const fin=D[6],rango=L0.getMonth()===fin.getMonth()?`${L0.getDate()} al ${fin.getDate()} de ${MES[fin.getMonth()]}`:`${L0.getDate()} de ${MES[L0.getMonth()]} al ${fin.getDate()} de ${MES[fin.getMonth()]}`;
  anc=ancho;const V=visibles();H0=Math.min(7,...V.map(b=>Math.floor(b.i)));H1=Math.max(22,...V.map(b=>Math.ceil(b.f)));
  const cols=D.map((x,i)=>{
    const bl=V.filter(b=>b.d===i).map(b=>{const f=b.nx?22:b.f,ov=!!b.nx;return `<button class="ec-b${ov?' over':''}" style="--k:${color(b)};top:${(b.i-H0)*H+1}px;height:${(f-b.i)*H-3}px" data-id="${b.id}"><b>${esc(b.mat||TIP[b.tipo][0])}</b><small>${ov?`${fh(b.i)} · hasta ${fh(b.nx)} del ${DN[(i+1)%7].toLowerCase()}`:`${fh(b.i)} a ${fh(b.f)}`}${b.tema?' · '+esc(b.tema):''}</small>${b.lug&&(f-b.i)>1?`<small>${esc(b.lug)}</small>`:''}${b.rep?`<span class="ec-rep">${icon('<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',12)}</span>`:''}</button>`}).join('');
    const prev=V.filter(b=>b.nx&&b.d+1===i).map(b=>`<button class="ec-b tail" style="--k:${color(b)};top:0;height:${Math.max(26,(b.nx-H0)*H-3)}px" data-id="${b.id}"><b>Sale de guardia · ${fh(b.nx)}</b></button>`).join('');
    let now='';if(esHoy(i)){const d=new Date(),h=d.getHours()+d.getMinutes()/60;if(h>=H0&&h<=H1)now=`<div class="ec-now" style="top:${(h-H0)*H}px"></div>`}
    return `<div class="ec-col${esHoy(i)?' hoy':''}${i===dSel?' sel':''}" data-d="${i}" style="grid-column:${i+2};height:${(H1-H0)*H}px">${prev}${bl}${now}</div>`}).join('');
  EL.innerHTML=`<div class="cx">${EMB?'':head()+(window.SM?SM.hero():'')}<div class="ec glass${ancho?' uno':''}">
  <div class="ec-h"><div><h2>Semana del ${rango}</h2><span>${wk===0?'Esta semana':wk>0?`Dentro de ${wk} semana${wk>1?'s':''}`:`Hace ${-wk} semana${wk<-1?'s':''}`}</span></div>
   <div class="ec-nav"><button class="ec-ib" data-w="-1" aria-label="Semana anterior">${icon('<path d="M15 6l-6 6 6 6"/>',18)}</button><button class="cxb gris sm" data-w="0">Hoy</button><button class="ec-ib" data-w="1" aria-label="Semana siguiente">${icon('<path d="M9 6l6 6-6 6"/>',18)}</button><button class="cxb sm" id="ecAdd">${icon('<path d="M12 5v14M5 12h14"/>',16)}Agregar</button></div></div>
  ${window.HOR?`<button class="ec-pdf" id="ecPdf">${icon('<path d="M6 3h8l4 4v14H6z"/><path d="M12 17v-6M9 13.5l3-3 3 3"/>',18)}<span>Subir el PDF de mi horario<small>Reconoce tus materias, días y horas</small></span></button>`:''}
  <div class="ec-leg">${Object.entries(TIP).map(([k,[t,c]])=>k==='clase'&&V.some(b=>b.mid)?'<span>Clase: el color de su materia</span>':`<span><i style="background:${c}"></i>${t}</span>`).join('')}<span>${icon('<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15"/>',13)} Se repite cada semana</span></div>
  <div class="ec-days">${D.map((x,i)=>`<button class="${i===dSel?'on':''}${esHoy(i)?' hoy':''}" data-ds="${i}">${DC[i]}<b>${x.getDate()}</b></button>`).join('')}</div>
  <div class="ec-g" style="--H:${H}px"><div class="ec-gh" style="grid-column:1;border-left:0"></div>${D.map((x,i)=>`<div class="ec-gh${esHoy(i)?' hoy':''}" style="grid-column:${i+2}">${DC[i]}<b>${x.getDate()}</b></div>`).join('')}
  <div class="ec-hrs">${Array.from({length:H1-H0},(_,k)=>`<div>${k?fh(H0+k):''}</div>`).join('')}</div>${cols}</div></div>
  ${V.length?'':`<p class="hint" style="margin-top:14px">Todavía no tienes bloques. Empieza con tus guardias y tus clases fijas, y marca "Cada semana" para que se repitan.</p>`}
  ${enCuenta()?'':'<p class="hint" style="margin-top:10px">Se guarda en este dispositivo. Al iniciar sesión se pasa a tu cuenta.</p>'}</div>`;
  const c=EL.querySelector('.ec');
  c.addEventListener('click',e=>{const w=e.target.closest('[data-w]');if(w){if(w.dataset.w==='0'){wk=0;dSel=hoyI}else wk+=+w.dataset.w;vib();pinta();return}
    const ds=e.target.closest('[data-ds]');if(ds){dSel=+ds.dataset.ds;pinta();return}
    if(e.target.closest('#ecAdd')){editor(null,dSel,9);return}if(e.target.closest('#ecPdf')){HOR.elige();return}
    const b=e.target.closest('.ec-b');if(b){const x=lista().find(x=>x.id===b.dataset.id);if(x)x.mid&&window.SM&&SM.mat(x.mid)?abreB(x,fDia(wkey(wk),x.d)):editor(x);return}
    const col=e.target.closest('.ec-col');if(col){const r=col.getBoundingClientRect(),h=Math.min(H1-1,H0+Math.floor((e.clientY-r.top)/H));editor(null,+col.dataset.d,h)}});
  let sx=null;c.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  c.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)<60||innerWidth>=760)return;dSel+=dx<0?1:-1;if(dSel>6){dSel=0;wk++}if(dSel<0){dSel=6;wk--}pinta()})};

/* editor de bloque */
const opts=(a,b,s)=>Array.from({length:b-a+1},(_,k)=>a+k).map(h=>`<option value="${h}"${h===s?' selected':''}>${fh(h)}</option>`).join('');
/* al tocar una clase o un examen con materia: qué es, cuándo, y directo a sus apuntes */
const FE=f=>{const x=new Date(f+'T00:00');return `${DN[(x.getDay()+6)%7]} ${x.getDate()} de ${MES[x.getMonth()]}`};
const abreB=(b,f)=>{const ex=b.tipo==='examen';openSheet(b.mat,`<div class="cx"><p class="sm-cu">${esc(FE(f))} · ${fh(b.i)} a ${fh(b.f)}${b.lug?' · '+esc(b.lug):''}</p>${b.tema?`<p>${esc(b.tema)}</p>`:''}${b.not?`<p class="hint">${esc(b.not)}</p>`:''}<div class="cx-row">${ex?'':'<button class="cxb" id="abA">Abrir los apuntes de esta clase</button>'}<button class="cxb${ex?'':' gris'}" id="abM">Ver la materia</button><button class="cxb gris" id="abE">Editar</button></div></div>`);
  const q=i=>document.getElementById(i);if(q('abA'))q('abA').onclick=()=>{closeSheet();SM.apunte(b.mid,f,fh(b.i))};q('abM').onclick=()=>{closeSheet();G.go('estudio-1-m-'+b.mid)};q('abE').onclick=()=>{closeSheet();setTimeout(()=>ex?SM.editaParcial(b.mid,b.pid):editor(b),260)}};
const editor=(b,d,h)=>{const n=!b,MS=window.SM?SM.lista():[];b=b||{id:nid(),d,i:h,f:Math.min(h+1,H1),tipo:MS.length?'clase':'estudio',mat:'',tema:'',lug:'',not:'',rec:10,rep:true};let tipo=b.tipo;
  openSheet(n?'Nuevo bloque':'Editar bloque',`<div class="cx ec-ed">
  <div class="ec-t" id="ecT">${Object.entries(TIP).filter(([k])=>k!=='examen').map(([k,[t,c]])=>`<button type="button" class="${k===tipo?'on':''}" data-t="${k}" style="--k:${c}"><i></i>${t}</button>`).join('')}</div>
  <div class="fx" style="margin-top:12px">${MS.length?`<div class="fw full" id="ecMidW"><label for="ecMid">Materia de mi semestre</label><select id="ecMid"><option value="">Otra (escríbela abajo)</option>${MS.map(m=>`<option value="${m.id}"${m.id===b.mid?' selected':''}>${esc(m.n)}</option>`).join('')}</select></div>`:''}<div class="fw"><label for="ecMat">Materia o actividad</label><input id="ecMat" value="${esc(b.mat)}" placeholder="Cardiología" autocomplete="off"></div><div class="fw"><label for="ecTema">Tema</label><input id="ecTema" value="${esc(b.tema)}" placeholder="Insuficiencia cardiaca" autocomplete="off"></div>
  <div class="fw"><label for="ecDia">Día</label><select id="ecDia">${DN.map((x,i)=>`<option value="${i}"${i===b.d?' selected':''}>${x}</option>`).join('')}</select></div><div class="fw"><label for="ecLug">Lugar o salón</label><input id="ecLug" value="${esc(b.lug)}" placeholder="Biblioteca" autocomplete="off"></div>
  <div class="fw"><label for="ecIni">Empieza</label><input type="time" id="ecIni" value="${hi(b.i)}"></div><div class="fw"><label for="ecFin">Termina</label><input type="time" id="ecFin" value="${hi(b.nx?22:Math.min(b.f,23.983))}"></div>
  <div class="fw full"><label class="cx-ck"><input type="checkbox" id="ecNx"${b.nx?' checked':''}> Termina al día siguiente (guardia nocturna)</label></div>
  <div class="fw full" id="ecNxB"${b.nx?'':' hidden'}><label for="ecNxH">Sale al día siguiente a las</label><select id="ecNxH">${opts(5,14,b.nx||8)}</select></div>
  <div class="fw full"><label for="ecNot">Anotaciones</label><textarea id="ecNot" rows="3" placeholder="Páginas a leer, tareas, pendientes">${esc(b.not)}</textarea></div>
  <div class="fw"><label for="ecRec">Recordatorio</label><select id="ecRec">${[[0,'Sin recordatorio'],[10,'10 minutos antes'],[30,'30 minutos antes'],[60,'1 hora antes']].map(([v,t])=>`<option value="${v}"${v===b.rec?' selected':''}>${t}</option>`).join('')}</select></div>
  <div class="fw"><span class="lab">Repetición</span><div class="opts" id="ecRep"><button type="button" class="chip${b.rep?' on':''}" data-r="1">Cada semana</button><button type="button" class="chip${b.rep?'':' on'}" data-r="0">Solo esta semana</button></div></div></div>
  <div class="cx-row"><button type="button" class="cxb" id="ecOk">Guardar</button>${n?'':'<button type="button" class="cxb gris" id="ecDel">Eliminar</button>'}</div></div>`);
  const q=id=>document.getElementById(id);
  q('ecT').onclick=e=>{const x=e.target.closest('button');if(!x)return;tipo=x.dataset.t;q('ecT').querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x));if(tipo==='guardia'&&!q('ecMat').value)q('ecMat').value='Guardia';if(tipo==='consulta'&&!q('ecMat').value)q('ecMat').value='Consulta privada'};
  if(q('ecMid')){const mm=()=>{const m=MS.find(x=>x.id===q('ecMid').value);q('ecMat').closest('.fw').hidden=!!m;if(m)q('ecMat').value=m.n};q('ecMid').onchange=mm;mm()}
  q('ecNx').onchange=()=>{q('ecNxB').hidden=!q('ecNx').checked};
  q('ecRep').onclick=e=>{const x=e.target.closest('button');if(x)q('ecRep').querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x))};
  if(q('ecDel'))q('ecDel').onclick=()=>{closeSheet();const fin=()=>{borra(b.id);toast('Bloque eliminado');pinta()};G.eliminando?G.eliminando(null,fin):fin()};
  q('ecOk').onclick=()=>{const i=deH(q('ecIni').value),f=deH(q('ecFin').value),nx=q('ecNx').checked;if(isNaN(i)||!nx&&isNaN(f)){toast('Escribe la hora de inicio y de término');return}if(!nx&&f<=i){toast('La hora de término debe ser después del inicio');return}
    const rep=q('ecRep').querySelector('.on').dataset.r==='1';const o={id:b.id,d:+q('ecDia').value,i,f:nx?22:f,tipo,mat:q('ecMat').value.trim()||TIP[tipo][0],tema:q('ecTema').value.trim(),lug:q('ecLug').value.trim(),not:q('ecNot').value.trim(),rec:+q('ecRec').value,rep};
    if(!rep)o.wk=wkey(wk);if((tipo==='clase'||tipo==='estudio')&&q('ecMid')&&q('ecMid').value)o.mid=q('ecMid').value;if(nx)o.nx=+q('ecNxH').value;guarda(o);closeSheet();dSel=o.d;vib();pinta();toast(o.rec?'Guardado, con recordatorio':'Guardado')}};

/* siguiente bloque y recordatorios */
const inicioDe=(b,base)=>{const x=new Date(base);x.setDate(x.getDate()+b.d);x.setHours(0,Math.round(b.i*60),0,0);return x.getTime()};
const proximos=(n=3)=>{const out=[],now=Date.now();[0,1].forEach(o=>{const L=lunes(new Date());L.setDate(L.getDate()+o*7);const k=fISO(L);lista().filter(b=>vale(b,k)).forEach(b=>{const t=inicioDe(b,L),f=t+((b.nx?24+b.nx:b.f)-b.i)*36e5;if(f>now)out.push({b,t,f})})});return out.sort((a,b)=>a.t-b.t).slice(0,n)};
const revisa=()=>{const a=Object.assign({avisar:false},store.get('gche2-alarma',{}));if(!a.avisar||!('Notification' in window)||Notification.permission!=='granted')return;
  const ya=store.get('gche2-avisadas',{}),now=Date.now();let cambio=false;
  proximos(6).forEach(({b,t})=>{if(!b.rec)return;const k='e'+b.id+'@'+t,d=t-now;if(ya[k]||d>b.rec*60000||d<-5*60000)return;ya[k]=now;cambio=true;
    const txt=`${fh(b.i)} · ${b.mat}${b.tema?' · '+b.tema:''}${b.lug?' · '+b.lug:''}`;
    navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(r=>r&&r.showNotification(TIP[b.tipo][0]+' en '+Math.max(1,Math.round(d/60000))+' minutos',{body:txt,tag:'est-'+b.id,icon:'icons/icon-192.png',data:{url:'#estudio-0'}})).catch(()=>{});
    if(!document.hidden)toast(TIP[b.tipo][0]+': '+txt)});
  if(cambio)store.set('gche2-avisadas',ya)};
setInterval(revisa,30000);setTimeout(revisa,5000);
const siguiente=()=>{const p=proximos(1)[0];if(!p)return null;const d=new Date(p.t),hoy=new Date();const dia=d.toDateString()===hoy.toDateString()?'Hoy':DN[(d.getDay()+6)%7];return{titulo:esc(p.b.mat),tipo:TIP[p.b.tipo][0],color:color(p.b),mid:p.b.mid||'',cuando:`${dia}, ${fh(p.b.i)}`,tema:esc(p.b.tema),lug:esc(p.b.lug)}};

/* dentro de Mis materias */
const monta=el=>{RO.disconnect();RO.observe(el);EMB=true;EL=el;el.style.setProperty('--c',COL);migra();pinta()};
const activo=()=>EL&&EL.isConnected&&(EMB||owns(location.hash.slice(1)));
addEventListener('cx-estudio',()=>{if(activo())pinta();G.renderPanel&&G.renderPanel()});
addEventListener('nube',()=>setTimeout(()=>{if(activo()){migra();pinta()}},800));
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(activo())pinta()},150)});
/* bloques de un día (para el calendario del panel) */
const deDia=f=>{const L=lunes(f),k=fISO(L),d=(f.getDay()+6)%7;return lista().filter(b=>b.d===d&&vale(b,k)).sort((a,b)=>a.i-b.i).map(b=>({titulo:esc(b.mat),tipo:TIP[b.tipo][0],k:b.tipo,color:color(b),mid:b.mid||'',hora:fh(b.i),i:b.i,dur:(b.nx?24+b.nx:b.f)-b.i,tema:esc(b.tema||'')}))};
window.EX={owns,show,siguiente,deDia,monta,pinta:()=>activo()&&pinta(),bloques:lista,guarda,borra,fh,deH,hi,FE,DN,fISO,lunes};
})();
