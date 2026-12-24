/* GECHIEN · inicio nuevo (1.21.0): menú a la izquierda, panel del día a la derecha, paisaje con el clima real,
   módulos con íconos en 3D, Continuar donde te quedaste, Personalizar y reflejo de vidrio.
   Solo lee lo que ya guardan Consultas, Medicamentos y Estudio; lo propio vive en gche2-inicio (este dispositivo). */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {$,$$,icon,store,vib,esc,toast,go}=G,R=document.documentElement;
const CLAVE='gche2-inicio';
const BASE={L:1,R:1,ocL:0,ocR:0,f:'todo',p:'mar',b:'vidrio',off:[],cont:1,mas:0};
const C=Object.assign({},BASE,store.get(CLAVE,{}));const gua=()=>store.set(CLAVE,C);
const IMG=k=>`img/inicio/${k}.webp`;
const I={chev:'<path d="M9 5l7 7-7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',back:'<path d="M15 5l-7 7 7 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',pin:'<path d="M12 16v5M8 3h8l-1 7 3 4v2H6v-2l3-4z"/>',flag:'<path d="M6 21V4M6 4.5h11l-2.5 4 2.5 4H6"/>',ecg:'<path d="M2.5 12.5h4l2.5-7 4.5 13 2.5-6h5.5"/>',ext:'<path d="M7 17 17 7M9 7h8v8"/>',nube:'<path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.5 4.5 0 0 0 7 18z"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',up:'<path d="M5 15l7-7 7 7"/>',fuego:'<path d="M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 4 4 0-3 0-5 0-7z"/>',reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
const ic=(k,s=21)=>icon(I[k]||k,s);
const may=s=>s?s[0].toUpperCase()+s.slice(1):s;
const iso=f=>`${f.getFullYear()}-${String(f.getMonth()+1).padStart(2,'0')}-${String(f.getDate()).padStart(2,'0')}`;
const mismo=(a,b)=>a.toDateString()===b.toDateString();
const min=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const hf=m=>{m=((Math.round(m)%1440)+1440)%1440;const h=m/60|0,n=String(m%60).padStart(2,'0');return G.h12()?`${h%12||12}:${n} ${h<12?'a. m.':'p. m.'}`:`${h}:${n}`};
const hc=m=>G.h12()?hf(m).replace(/ (.*)/,(_,x)=>`<br><span class="n-ap">${x.replace(' ','\u00a0')}</span>`):hf(m);
const FL=(d,o)=>may(d.toLocaleDateString('es-MX',o).replace(',',''));
const hace=ts=>{const m=Math.round((Date.now()-ts)/6e4);return m<1?'Hace un momento':m<60?`Hace ${m} min`:m<1440?`Hace ${Math.round(m/60)} h`:m<2880?'Ayer':`Hace ${Math.round(m/1440)} días`};
const disc=()=>store.get('gche2-disc',false);
const inic=n=>String(n||'').trim().split(/\s+/).filter(Boolean).slice(0,3).map(w=>w[0].toUpperCase()+'.').join(' ');
const nom=n=>disc()?inic(n):(n||'Sin nombre');
const cuenta=()=>window.CX&&(CX.modo==='nube'||CX.modo==='local');
const citas=k=>{try{return cuenta()?CX.col('citas').filter(c=>c.fecha===k&&c.estado!=='cancelada').sort((a,b)=>(a.hora||'').localeCompare(b.hora||'')):[]}catch(e){return[]}};
const bloques=d=>{try{return window.EX?EX.deDia(d):[]}catch(e){return[]}};
const pendientes=()=>{try{return cuenta()&&CX.pendientes?CX.pendientes():[]}catch(e){return[]}};
let casa=false; /* true cuando se ve el inicio */

/* ---------- menú izquierdo ---------- */
const P='Pronto';
const SUB={
 consultas:[['personplus','Nueva consulta','consultas-1'],['search','Pacientes','consultas'],['cal','Agenda','consultas-0','citas'],['pen','Por terminar','consultas-4','pend'],['target','Practicar una nota','consultas-practica']],
 medicamentos:[['search','Buscador','medicamentos-0'],['calc','Calculadora de dosis','medicamentos-calc'],['layers','Grupos terapéuticos','medicamentos-2'],['cmp','Comparar','medicamentos-1'],['rx','Receta','medicamentos-4'],['folder','Mis esquemas','medicamentos-5'],['target','Practicar','medicamentos-practica'],['star','Favoritos y recientes','medicamentos']],
 estudio:[['books','Mi semestre','estudio-1'],['cal','Calendario semanal','estudio-0'],['target','Temas del ENARM','estudio-1-l'],['star','Por estudiar','estudio-1-l-por'],['doc','Guías de Práctica Clínica','estudio-5'],['cards','Repaso de hoy','estudio-3'],['timer','Simulacros','estudio-4'],['chart','Progreso','estudio-6'],['book','Cuaderno','estudio-7'],['grid','Portada de Estudio','estudio']],
 herramientas:[['search','Buscador','herramientas-0'],['bolt','Urgencias','herramientas-1'],['heart','Cardiología','herramientas-2'],['lungs','Neumología','herramientas-3'],['drop','Nefrología y electrolitos','herramientas-5'],['baby','Pediatría','herramientas-12'],['preg','Ginecología y obstetricia','herramientas-13'],['shield','Vacunas','herramientas-vacunas'],['target','Practicar escalas','herramientas-practica'],['grid','Todas las categorías','herramientas']]};
let abierto=null;
const cab=(k,t)=>`<div class="n-ph"><span>${t}</span><button class="pib" data-pin="${k}"></button><button class="pib" data-cer="${k}" aria-label="Cerrar ${k==='L'?'el menú':'el panel'}">${ic('x')}</button></div>`;
const izq=()=>{
 $('#pL').innerHTML=cab('L','Menú')+`<a class="n-lk" href="#inicio" data-r="inicio">${ic('inicio')}<span class="n-t">Inicio</span></a><h3 class="n-lh">Módulos</h3>`+
 G.ORDER.map(id=>`<button class="n-lk" data-mod="${id}" aria-expanded="${abierto===id}">${ic(id)}<span class="n-t">${G.MODS[id].t}</span><span class="n-chv">${ic('chev',16)}</span></button><div class="n-sub${abierto===id?' ab':''}" data-sub="${id}"><div>${SUB[id].map(([i,t,h,x])=>`<a class="n-lk${x===P?' n-px':''}" href="#${h}" data-r="${h}">${ic(i,19)}<span class="n-t">${t}</span>${x===P?`<small>${P}</small>`:x?`<small data-vivo="${x}"></small>`:''}</a>`).join('')}</div></div>`).join('')+
 `<a class="n-lk" href="${G.EKGURL}" data-ekg><span class="n-rj">${ic('ecg')}</span><span class="n-t">EKG</span>${ic('ext',16)}</a><h3 class="n-lh">General</h3>`+
 [['notas','note','Mis notas'],['campana','bell','Alarmas y avisos'],['nube','nube','Sincronización'],['tuto','target','Tutorial de esta pantalla'],['ayuda','quest','Ayuda y atajos'],['ajustes','person','Perfil y ajustes']].map(([a,i,t])=>`<button class="n-lk" data-acc2="${a}">${ic(i)}<span class="n-t">${t}</span>${a==='nube'?'<small id="mSync"></small>':''}</button>`).join('')+
 `<p class="lpie"><span id="hver">GECHIEN versión ${G.VER}</span></p>`;
 marca();vivos();pinta()};
const abre=id=>{abierto=id;$$('#pL [data-mod]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.mod===id));$$('#pL .n-sub').forEach(s=>s.classList.toggle('ab',s.dataset.sub===id))};
const marca=()=>{const h=(location.hash.slice(1)||'inicio').replace(/^estudio-1-\d.*/,'estudio-1-l');let mejor=null;$$('#pL [data-r]').forEach(a=>{const r=a.dataset.r;a.classList.remove('on');a.removeAttribute('aria-current');if(r===h||(h.startsWith(r+'-')&&r.includes('-')))if(!mejor||r.length>mejor.dataset.r.length)mejor=a});
 const m=h.split('-')[0];$$('#pL [data-mod]').forEach(b=>b.classList.toggle('en',b.dataset.mod===m&&!mejor));if(mejor){mejor.classList.add('on');mejor.setAttribute('aria-current','page')}};
const SY={ok:'Al día',up:'Subiendo',off:'Sin internet',login:'Sin sesión',local:'Prueba'};
const vivos=()=>{const n=citas(iso(new Date())).length,p=pendientes().length;$$('#pL [data-vivo]').forEach(e=>{e.textContent=e.dataset.vivo==='citas'?(n?`${n} hoy`:''):p||''});const s=$('#mSync'),b=$('#bSync');if(s&&b){const t=SY[b.dataset.st]||'';if(s.textContent!==t)s.textContent=t}};

/* ---------- abrir, cerrar y fijar los paneles ---------- */
/* desde 1.22.0 se quedan fijos en todos los módulos, no solo en el inicio */
const V={L:0,R:0},cabe=k=>innerWidth>=(k==='R'?1180:820);
const fijo=k=>C[k]&&cabe(k),flota=k=>V[k]&&!fijo(k);
const pinta=()=>{for(const k of 'LR'){const e=$('#p'+k);e.classList.toggle('off',!V[k]);e.classList.toggle('flo',!!flota(k));R.classList.toggle(k==='L'?'nlf':'nrf',!!(V[k]&&fijo(k)));
  const b=$(k==='L'?'#bMenu':'#bPanel');b.classList.toggle('on',!!V[k]);b.setAttribute('aria-expanded',!!V[k]);$('#a'+k).classList.toggle('on',!V[k]&&(casa||cabe(k)));
  const p=e.querySelector('[data-pin]');if(p){p.innerHTML=ic('pin',20);p.classList.toggle('on',!!C[k]);p.hidden=!cabe(k);p.setAttribute('aria-label',C[k]?'Quitar la chinche: el panel flotará sobre la pantalla':'Fijar el panel');p.setAttribute('aria-pressed',!!C[k])}}
 $('#velo').classList.toggle('on',!!(flota('L')||flota('R')));window.CIELO&&CIELO.centra()};
const pon=(k,v,mano)=>{V[k]=v;const o=k==='L'?'R':'L';if(v&&flota(k)&&flota(o))V[o]=0;if(mano&&fijo(k)){C['oc'+k]=v?0:1;gua()}if(v)k==='R'?panel():vivos();pinta()};
const acomoda=()=>{for(const k of 'LR')V[k]=fijo(k)&&!C['oc'+k]?1:0;pinta()};
const cierraFlot=()=>{let c=false;for(const k of 'LR')if(flota(k)){V[k]=0;c=true}if(c)pinta();return c};
let aw=innerWidth;addEventListener('resize',()=>{if(innerWidth===aw)return;aw=innerWidth;acomoda()});
$('#bMenu').onclick=()=>{vib();pon('L',V.L?0:1,1)};$('#bPanel').onclick=()=>{vib();pon('R',V.R?0:1,1)};
$('#aL').onclick=()=>{vib();pon('L',1,1)};$('#aR').onclick=()=>{vib();pon('R',1,1)};$('#velo').onclick=cierraFlot;
addEventListener('keydown',e=>{if(e.key==='Escape')cierraFlot()});
{let t0=null;addEventListener('touchstart',e=>{const t=e.touches[0];t0=e.touches.length>1?null:{x:t.clientX,y:t.clientY,el:e.target}},{passive:true});
addEventListener('touchend',e=>{if(!t0)return;const t=e.changedTouches[0],x=t.clientX-t0.x,y=t.clientY-t0.y,z=t0;t0=null;if(Math.abs(x)<60||Math.abs(y)>Math.abs(x)*.7||z.el.closest('textarea,.n-hs,#pru,.scrim,#welcome,.pres-ov,#tu'))return;
 if(z.el.closest('#pL')){if(x<0)pon('L',0,1)}else if(z.el.closest('#pR')){if(x>0)pon('R',0,1)}else if(casa&&x>0&&z.x<60)pon('L',1,1);else if(casa&&x<0&&z.x>innerWidth-60)pon('R',1,1)},{passive:true})}

/* ---------- agenda del día: citas, clases, estudio y guardias reales ---------- */
const T={clase:['flag','var(--blue)'],cita:['consultas','var(--blue)'],consulta:['steth','var(--ok)'],estudio:['timer','var(--blue)'],guardia:['shield','var(--amb)'],examen:['pen','var(--red)']};
const eventos=d=>{const L=[],ay=new Date(d);ay.setDate(ay.getDate()-1);
 bloques(ay).forEach(b=>{const f=b.i+b.dur-24;if(f>0)L.push({m:0,f:f*60,k:b.k,t:b.titulo,s:`Sales a las ${hf(f*60)}`,b:'Ver el horario',h:'estudio-0'})});
 bloques(d).forEach(b=>{const f=b.i+b.dur,has=f>24?`Hasta las ${hf((f-24)*60)} del día siguiente`:`Hasta las ${hf(f*60)}`;L.push({m:b.i*60,f:f*60,k:b.k,t:b.titulo,s:b.tema||has,b:b.mid?'Abrir la materia':b.k==='estudio'?'Empezar a estudiar':b.k==='consulta'?'Abrir la agenda':'Ver el horario',h:b.mid?'estudio-1-m-'+b.mid:b.k==='estudio'?'estudio-1':b.k==='consulta'?'consultas-0':'estudio-0'})});
 citas(iso(d)).forEach(c=>{const x=/^(\d+):(\d+)/.exec(c.hora||''),m=x?+x[1]*60+ +x[2]:null;L.push({m,f:m===null?1440:m+30,k:'cita',t:esc(nom(c.nombre)),s:esc(c.motivo||'Consulta'),b:c.pid?'Abrir expediente':'Abrir la agenda',h:c.pid?'consultas-p-'+c.pid:'consultas-0'})});
 return L.sort((a,b)=>(a.m??-1)-(b.m??-1))};
const sigue=()=>eventos(new Date()).find(e=>e.m!==null&&e.m>min());
let dSel=new Date(),mes=new Date(),evA=null,calA=false;
const der=()=>{$('#pR').innerHTML=cab('R','Panel')+`<button class="n-rel" id="rel" aria-label="Hora. Toca para cambiar entre 12 y 24 horas"></button><p class="n-fec" id="fec"></p>
 <div class="n-box"><button class="n-dia" id="dia" aria-expanded="false" aria-controls="pcal"></button><div class="n-pcal" id="pcal" hidden></div></div>
 <div class="n-psh"><h2 id="mdT">Mi día</h2><small id="sig"></small></div><div class="n-box n-ag" id="ag"></div>
 <div class="n-psh"><h2>Avisos y pendientes</h2><small id="avn"></small></div><div class="n-box" id="avs"></div>
 <div class="n-psh"><h2>Notas rápidas</h2><button class="n-tx" data-acc2="notas">Ver todas</button></div>
 <div class="n-box pnn"><textarea id="qnT" aria-label="Escribir una nota rápida" placeholder="Escribe una nota…"></textarea><div><small>Sin datos de pacientes</small><button class="pbt" id="qnG" disabled>Guardar</button></div></div><div id="qnL"></div>
 <button class="n-mas" id="mas" aria-expanded="false" aria-controls="masB"><span>Más</span><small>Temporizador, examen, tu semana, perla y pregunta</small><span class="n-chv">${ic('down',18)}</span></button><div id="masB" hidden></div>`;
 const t=$('#qnT');t.oninput=()=>{$('#qnG').disabled=!t.value.trim();t.style.height='auto';t.style.height=Math.min(240,t.scrollHeight)+'px'};
 $('#qnG').onclick=()=>{const v=t.value.trim();if(!v)return;store.set('gche2-qnotas',[{id:Date.now().toString(36),t:v,ts:Date.now()},...store.get('gche2-qnotas',[])].slice(0,200));t.value='';t.style.height='';$('#qnG').disabled=true;vib('ok');notas();toast('Nota guardada')}};
const reloj=()=>{const t=hf(min()),e=$('#rel');if(!e)return;e.innerHTML=G.h12()?`${t.split(' ')[0]}<small>${t.slice(t.indexOf(' ')+1)}</small>`:t;$('#fec').textContent=FL(new Date(),{weekday:'long',day:'numeric',month:'long'})};
const dia=()=>{const d=dSel,n=citas(iso(d)).length,gu=bloques(d).find(b=>b.k==='guardia');let g=null;const x=new Date(d);for(let i=0;i<62&&!g;i++){x.setDate(x.getDate()+1);if(bloques(x).some(b=>b.k==='guardia'))g=new Date(x)}
 const nc=n?`${n} ${n===1?'cita':'citas'}`:'sin citas',w=mismo(d,new Date())?ahora():null;
 $('#dia').innerHTML=`<span class="n-dn"><i>${FL(d,{weekday:'long'})}</i><b>${d.getDate()}</b><span>${FL(d,{month:'long'})}</span></span><span class="n-di"><b>${gu?`Guardia desde las ${hf(gu.i*60)}`:'Sin guardia'} · ${nc}</b><span>${g?`Próxima guardia: ${FL(g,{weekday:'long',day:'numeric'}).toLowerCase()}`:'Sin próximas guardias'}</span>${w?`<span class="n-cl"><img src="${IMG(w.ico)}" alt="" width="28" height="28">${w.t}° ${w.n.toLowerCase()}</span>`:''}</span><span class="n-chv">${ic('down',18)}</span>`};
const cal=()=>{const c=$('#pcal');c.hidden=!calA;$('#dia').setAttribute('aria-expanded',calA);if(!calA)return;const y=mes.getFullYear(),m=mes.getMonth(),f=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
 let h=`<div class="n-cm"><span>${may(mes.toLocaleDateString('es-MX',{month:'long',year:'numeric'}))}</span><button class="pib" data-m="-1" aria-label="Mes anterior">${ic('back',18)}</button><button class="pib" data-m="1" aria-label="Mes siguiente">${ic('chev',18)}</button></div><div class="n-cg">`+[...'LMMJVSD'].map(x=>`<i>${x}</i>`).join('')+'<span></span>'.repeat(f);
 for(let i=1;i<=n;i++){const d=new Date(y,m,i),gu=bloques(d).some(b=>b.k==='guardia'),ci=citas(iso(d)).length;h+=`<button data-d="${i}" class="${mismo(d,new Date())?'n-hoy ':''}${mismo(d,dSel)?'n-sel':''}" aria-label="${i}${gu?', guardia':''}${ci?`, ${ci} citas`:''}">${i}<span>${gu?'<em class="n-gu"></em>':''}${ci?'<em></em>':''}</span></button>`}
 c.innerHTML=h+'</div><p class="n-ley"><em class="n-gu"></em>Guardia<em></em>Citas</p>'};
const agenda=()=>{const hoy=mismo(dSel,new Date()),n=min(),ev=eventos(dSel);let h='',p=0;const ln=`<div class="n-aho"><time>${hc(n)}</time><i role="img" aria-label="Ahora"></i></div>`;
 ev.forEach((e,i)=>{if(hoy&&!p&&e.m!==null&&e.m>n){h+=ln;p=1}const [k,c]=T[e.k]||T.clase;h+=`<button class="n-ev ${hoy&&e.f<=n?'n-pas':hoy&&e.m!==null&&e.m<=n?'n-cur':''}" data-e="${i}" aria-expanded="${evA===i}"><time>${e.m===null?'Sin hora':hc(e.m)}</time><span class="n-c" style="--c:${c}">${ic(k,18)}</span><span><b>${e.t}</b><small>${e.s}</small></span></button>`+(evA===i?`<div class="n-eda"><button class="pbt" data-h="${e.h}">${e.b}</button></div>`:'')});
 if(hoy&&!p&&ev.length)h+=ln;
 if(!ev.length)h=window.EX?`<div class="n-nada">${hoy?'No tienes nada agendado hoy.':'Nada agendado ese día.'}<span><button class="n-tx" data-h="consultas-0">Agendar cita</button><button class="n-tx" data-h="estudio-0">Abrir mi horario</button></span></div>`:'<p class="n-nada">Cargando tu día…</p>';
 $('#ag').innerHTML=h;$('#mdT').textContent=hoy?'Mi día':FL(dSel,{weekday:'long',day:'numeric'});
 const s=hoy?sigue():null;$('#sig').innerHTML=hoy?(s?`Sigue a las ${hf(s.m).replace(/ /g,'\u00a0')}`:ev.length?'Nada más por hoy':''):'<button class="n-tx" id="vh">Volver a hoy</button>'};

/* ---------- avisos y pendientes ---------- */
const QK='gche2-avisos-no';
let AV=[];
const avisos=()=>{const no=store.get(QK,{}),L=[],n=min();
 if(window.CX&&CX.modo==='login')L.push(['login','person','var(--blue)','Inicia sesión','Para ver tus pacientes y tus citas','consultas']);
 pendientes().forEach(x=>L.push([`p:${x.h}`,x.t==='Historia clínica'?'folder':'pen',x.t==='Historia clínica'?'var(--amb)':'var(--blue)',{'Historia clínica':'Historia clínica pendiente','Nota de consulta':'Nota sin firmar','Consulta rápida':'Consulta rápida sin firmar','Hoja de referencia':'Referencia sin firmar'}[x.t]||x.t,`${esc(window.CX.nombreP(x.P))} · ${hace(x.act).toLowerCase()}`,x.h]));
 const mn=new Date();mn.setDate(mn.getDate()+1);citas(iso(mn)).filter(c=>c.estado==='pendiente').forEach(c=>L.splice(Math.min(2,L.length),0,[`c:${c.id}`,'cal','var(--red)','Cita de mañana',`${esc(nom(c.nombre))}${c.hora?', a las '+esc(c.hora):''}`,'consultas-0']));
 try{const u=store.get('gche2-ultresp',0),np=cuenta()?CX.vivos().length:0;if(np&&(window.RD?RD.toca():!u||Date.now()-u>7*864e5)&&new Date(store.get('gche2-resp-oculto',0)).toDateString()!==new Date().toDateString())L.unshift(['resp','nube','var(--ok)','Copia de seguridad',(window.RD&&RD.ultimo())||u?'Hoy toca. Se hace con un toque':'Aún no tienes ninguna','!resp'])}catch(e){}
 AV=L.filter(a=>!(no[a[0]]>Date.now()));
 $('#avn').textContent=AV.length?`${AV.length} por atender`:'';
 $('#avs').innerHTML=AV.length?AV.slice(0,4).map((a,i)=>`<div class="pav" style="--c:${a[2]}">${ic(a[1],22)}<button data-av="${i}"><b>${a[3]}</b><small>${a[4]}</small></button><button class="n-x" data-q="${i}" aria-label="Quitar aviso: ${a[3]}">${ic('x',17)}</button></div>`).join('')+(AV.length>4?`<button class="n-tx n-todo" data-h="consultas-4">Ver los ${AV.length}</button>`:''):`<p class="n-nada">${window.CX?'No tienes pendientes.':'Cargando…'}</p>`;void n};
const quitaAv=i=>{const a=AV[i];if(!a)return;const ant=store.get(QK,{}),no={};Object.keys(ant).forEach(k=>{if(ant[k]>Date.now())no[k]=ant[k]});const ro=store.get('gche2-resp-oculto',0);
 if(a[0]==='resp')store.set('gche2-resp-oculto',Date.now());else{no[a[0]]=Date.now()+3*864e5;store.set(QK,no)}
 vib();avisos();G.toastAct('Aviso quitado por 3 días','Deshacer',()=>{store.set(QK,ant);store.set('gche2-resp-oculto',ro);avisos()})};
/* ---------- notas rápidas y Más ---------- */
const notas=()=>{const L=store.get('gche2-qnotas',[]);$('#qnL').innerHTML=L.slice(0,3).map(n=>`<div class="n-box pnt"><button data-nota="${esc(n.id)}"><p>${esc(String(n.t).slice(0,220))}</p><small>${hace(n.ts)}</small></button><button class="n-x" data-b="${esc(n.id)}" aria-label="Borrar nota">${ic('x',17)}</button></div>`).join('')};
const pins=()=>store.get('gche2-pins',[]).map(h=>{const r=G.resolve(h);return r?`<a class="pfij" href="#${h}" style="--c:${r.m.c}">${esc(r.node.t)}</a>`:''}).join('');
const MAS=[['Temporizador','timer','timerCard',()=>PX.timerSheet()],['Cuenta regresiva al ENARM','target','enarmCard',()=>PX.enarmSheet()],['Tu semana','chart','semanaCard',()=>go('estudio-0')],['Racha de estudio','fuego',()=>{const n=window.GX&&GX.racha?GX.racha():0;return `<p class="px-txt">${n?`${n} ${n===1?'día':'días seguidos'}`:'Estudia hoy para empezar tu racha.'}</p>`},()=>go('estudio')],['Perla del día','star','perlaCard',()=>go('estudio-1')],['Pregunta del día','quest','preguntaCard',()=>PX.preguntaSheet()],['Recientes','reloj','recientes',null]];
const mas=()=>{const b=$('#mas'),x=$('#masB');if(!b)return;b.setAttribute('aria-expanded',!!C.mas);x.hidden=!C.mas;if(!C.mas||!window.PX){if(C.mas)x.innerHTML='<p class="n-nada">Cargando…</p>';return}
 const f=pins();x.innerHTML=MAS.map(([t,i,fn],k)=>{let h='';try{h=typeof fn==='function'?fn():PX[fn]()}catch(e){h=''}return `<div class="n-box n-pm" ${MAS[k][3]?`data-mk="${k}" role="button" tabindex="0"`:''}><h4>${ic(i,17)}${t}</h4>${h}</div>`}).join('')+(f?`<div class="n-box n-pm"><h4>${ic('pin',17)}Pantallas fijadas</h4><div class="pfs">${f}</div></div>`:'')};
const panel=()=>{if(!$('#rel'))return;reloj();dia();cal();agenda();avisos();notas();mas();vivos();if(casa){frase();info();clima();sigCont()}};

/* ---------- clima real ---------- */
const TX={desp:'Despejado',parc:'Parcialmente nublado',nub:'Nublado',llu:'Lluvia',tor:'Tormenta'};
const wmo=c=>c===0?'desp':c<=2?'parc':c<=48?'nub':c<95?'llu':'tor';
const NW=c=>({45:'Niebla',48:'Niebla',51:'Llovizna',53:'Llovizna',55:'Llovizna',80:'Chubascos',81:'Chubascos',82:'Chubascos',71:'Nieve',73:'Nieve',75:'Nieve',77:'Nieve'})[c]||TX[wmo(c)];
const icoW=(c,n)=>({desp:n?'wmoon':'wsun',parc:n?'wparn':'wpar',nub:'wcloud',llu:'wrain',tor:'wtor'})[wmo(c)];
const hd=s=>{const m=/T(\d+):(\d+)/.exec(s||'');return m?+m[1]+ +m[2]/60:null};
/* si la última lectura ya es vieja se usa el pronóstico guardado de esta hora; si tampoco alcanza, no se inventa nada */
const ahora=()=>{if(!store.get('gche2-wxok',false))return null;const d=store.get('gche2-wx',null);if(!d||!d.j||!d.j.hourly)return null;const j=d.j,h=j.hourly,now=Date.now(),i=h.time.findIndex(x=>new Date(x).getTime()>now)-1;if(i<0)return null;
 const k=Math.max(0,(j.daily.time||[]).indexOf(iso(new Date()))),fr=now-d.t<75*6e4,c=j.current,co=fr?c.weather_code:h.weather_code[i],no=fr?!c.is_day:!h.is_day[i];
 return{t:Math.round(fr?c.temperature_2m:h.temperature_2m[i]),n:NW(co),k:wmo(co),ico:icoW(co,no),mx:Math.round(j.daily.temperature_2m_max[k]),mn:Math.round(j.daily.temperature_2m_min[k]),se:fr?Math.round(c.apparent_temperature):null,hu:fr?c.relative_humidity_2m:null,vi:fr?Math.round(c.wind_speed_10m):null,i,h,sal:hd(j.daily.sunrise&&j.daily.sunrise[k]),pue:hd(j.daily.sunset&&j.daily.sunset[k])}};
let wxA=false;
const clima=()=>{const e=$('#wx');if(!e)return;const w=ahora(),d=$('#wd');window.CIELO&&CIELO.clima(w?w.k:'parc',w&&w.sal,w&&w.pue);
 if(!w){wxA=false;d.classList.remove('ab');const ok=store.get('gche2-wxok',false);e.innerHTML=`<button class="n-wb" data-wxon><img src="${IMG('wpar')}" alt="" width="56" height="56"><span><strong>${ok?'Buscando el clima…':'Activar clima'}</strong><small>${ok?(navigator.onLine?'Toca para reintentar':'Sin internet'):'Usa la ubicación de este dispositivo'}</small></span></button>`;return}
 const foco=document.activeElement&&document.activeElement.id==='wb';
 e.innerHTML=`<button class="n-wb" id="wb" aria-expanded="${wxA}" aria-controls="wd"><b class="n-tp">${w.t}°</b><span><strong>${w.n}</strong><small>De ${w.mn}° a ${w.mx}°</small><em>${wxA?'Cerrar pronóstico':'Ver pronóstico'}${ic('down',15)}</em></span></button>`;if(foco)$('#wb').focus({preventScroll:true});
 d.classList.toggle('ab',wxA);if(!wxA)return;const x0=d.querySelector('.n-hs')?.scrollLeft||0;let s='';for(let q=0;q<14;q++){const i=w.i+q;if(!w.h.time[i])break;s+=`<div><span>${q?hf(hd(w.h.time[i])*60):'Ahora'}</span><img src="${IMG(q?icoW(w.h.weather_code[i],!w.h.is_day[i]):w.ico)}" alt="" width="36" height="36"><b>${q?Math.round(w.h.temperature_2m[i]):w.t}°</b></div>`}
 const h=min()/60,S=w.sal,U=w.pue,f=S?Math.max(0,Math.min(1,(h-S)/(U-S))):0,ds=S&&h>S&&h<U,a=Math.PI*(1-f),x=90+72*Math.cos(a),y=58-46*Math.sin(a);
 d.firstElementChild.innerHTML=`<div class="n-sb${S?'':' n-sin'}"><div class="n-hs" tabindex="0" aria-label="Pronóstico por horas">${s}</div><dl>${[['Sensación térmica',w.se,'°'],['Humedad',w.hu,' %'],['Viento',w.vi,' km/h'],['Probabilidad de lluvia',w.h.precipitation_probability?w.h.precipitation_probability[w.i]:null,' %']].filter(z=>z[1]!==null&&z[1]!==undefined).map(z=>`<div><dt>${z[0]}</dt><dd>${z[1]}${z[2]}</dd></div>`).join('')}</dl>${S?`<div class="n-ar"><svg viewBox="0 0 180 66" width="180" height="66" aria-hidden="true"><path d="M18 58A72 46 0 0 1 162 58" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round"/><path d="M18 58A72 46 0 0 1 162 58" fill="none" stroke="var(--sol)" stroke-width="2.5" pathLength="100" stroke-dasharray="${ds?f*100:0} 200"/><path d="M6 58h168" stroke="currentColor" stroke-opacity=".4"/>${ds?`<circle cx="${x}" cy="${y}" r="11" fill="var(--sol)" fill-opacity=".3"/><circle cx="${x}" cy="${y}" r="6" fill="var(--sol)"/>`:''}</svg><div><span>Salida<b>${hf(S*60)}</b></span><span>Puesta<b>${hf(U*60)}</b></span></div></div>`:''}</div><button class="n-tx n-pd" data-wxs>Ver los próximos días</button>`;
 d.querySelector('.n-hs').scrollLeft=x0};

/* ---------- centro ---------- */
const saludo=()=>{const e=$('#greet');if(!e)return;const h=new Date().getHours(),p=G.perfilU();e.textContent=`${h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches'}${p&&p.saludo?', '+p.saludo:''}.`};
const frase=()=>{const e=$('#fr');if(!e)return;if(!window.EX){e.textContent='\u00a0';return}const s=sigue(),t=document.createElement('i');if(s)t.innerHTML=s.t;e.textContent=s?`Lo que sigue hoy: ${t.textContent}, a las ${hf(s.m)}`.replace(/\.?$/,'.'):'Ya no tienes nada agendado hoy.'};
const info=()=>{const set=(id,t)=>{const e=document.querySelector(`[data-minfo="${id}"]`);if(e&&t!==undefined&&e.textContent!==t)e.textContent=t};
 if(window.CX)set('consultas',CX.modo==='login'?'Inicia sesión':cuenta()?(n=>n?`${n} ${n===1?'cita':'citas'} hoy`:'Sin citas hoy')(citas(iso(new Date())).length):'Conectando');
 try{if(window.MXD)set('medicamentos',`${Object.keys(MXD.FICHAS||{}).length} fichas`)}catch(e){}
 try{if(window.EX){const s=EX.siguiente(),t=document.createElement('i');if(s)t.innerHTML=s.titulo;const n=Object.keys(window.SXTEMAS||{}).length;set('estudio',s?`Sigue: ${t.textContent}`:n?`${n} temas listos`:'Temas y horario')}}catch(e){}
 try{if(window.HXD)set('herramientas',`${HXD.T.length} herramientas`)}catch(e){}};
const cuadros=()=>{const L=[...G.ORDER,'ekg'].filter(id=>!C.off.includes(id));$('#mods').innerHTML=L.map(id=>`<a class="n-mt" ${id==='ekg'?`href="${G.EKGURL}" data-ekg`:`href="#${id}"`} data-tut="mod-${id}"><img src="${IMG(id)}" alt="" width="152" height="152"><b>${id==='ekg'?'EKG':G.MODS[id].t}</b><small data-minfo="${id}">${id==='ekg'?'App aparte':'\u00a0'}</small></a>`).join('');$('#mods').style.setProperty('--n',Math.max(1,L.length));$('#mods').hidden=!L.length;info()};
const slug=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const claveTema=h=>{const m=/^estudio-1-(\d+)-(\d+)-(\d+)$/.exec(h||'');try{return m?`${slug(SXDATA[+m[1]][1][+m[2]][0])}-${+m[3]+1}`:null}catch(e){return null}};
let cSig='';
const sigCont=()=>{const box=$('#cont');if(!box)return;box.hidden=!C.cont;if(!C.cont)return;const L=[];
 const e=store.get('gche2-continuar',{}).est,k=e&&claveTema(e.h),pr=k&&window.SXPRES&&SXPRES[k],mt=pr&&window.PRES?PRES.meta(k):null;
 L.push(e?['estudio',e.h,e.t||'Tu último tema',pr?(mt&&mt.last?`Diapositiva ${mt.last+1} de ${pr.n}`:`Presentación de ${pr.n} diapositivas`):hace(e.ts),pr?Math.round(100*Math.min(pr.n,((mt&&mt.last)||0)+1)/pr.n):0,'data-cont="est"']:['estudio','estudio-1','Empieza un tema','Elige una de tus materias',0,'']);
 const p=pendientes()[0];L.push(p?['consultas',p.h,CX.nombreP(p.P),`${p.t} sin terminar, ${hace(p.act).toLowerCase()}`,0,'']:['consultas',window.CX&&CX.modo==='login'?'consultas':'consultas-1',window.CX&&CX.modo==='login'?'Consultas':'Nueva consulta',window.CX&&CX.modo==='login'?'Inicia sesión para ver tus pacientes':'No tienes notas sin firmar',0,'']);
 const v=store.get('gche2-vistos',[]).find(x=>/^medicamentos-f-/.test(x.h))||store.get('gche2-ultmed',null);L.push(v?['medicamentos',v.h,v.t,'Última ficha que abriste',0,'']:['medicamentos','medicamentos','Medicamentos','Busca una ficha',0,'']);
 const h=L.map(([i,r,t,s,pc,x])=>`<a class="n-cn" href="#${esc(r)}" ${x}${pc?` style="--v:${pc}%"`:''}><img src="${IMG(i)}" alt="" width="52" height="52"><span><b>${esc(t)}</b><small>${esc(s)}</small>${pc?'<i></i>':''}</span></a>`).join('');if(h!==cSig){cSig=h;box.querySelector('.n-cs').innerHTML=h}};
addEventListener('hashchange',()=>setTimeout(()=>{const v=store.get('gche2-vistos',[]).find(x=>/^medicamentos-f-/.test(x.h));if(v)store.set('gche2-ultmed',{h:v.h,t:v.t})},900));
const armaInicio=()=>{$('#v-home').innerHTML=`<div class="n-he"><div><h1 id="greet"></h1><p class="n-fr" id="fr">\u00a0</p></div><div id="wx" data-tut="widget"></div></div><div class="n-wd" id="wd"><div></div></div><div class="n-mh"><h2>Módulos</h2><button class="n-tx" id="ped">Personalizar</button></div><div class="n-m3" id="mods"></div><section class="n-ct" id="cont" data-tut="continuar"><div class="n-mh"><h2>Continuar donde te quedaste</h2></div><div class="n-cs"></div></section>`;cSig='';saludo();cuadros();frase();clima();sigCont()};

/* ---------- Personalizar ---------- */
const pru=$('#pru');let pA=false;
const opc=()=>{R.classList.toggle('cie',casa);R.classList.toggle('tod',casa&&C.f==='todo');R.dataset.b=C.b;window.CIELO&&CIELO.paisaje(C.p)};
const sg=(k,t,o)=>`<p>${t}</p><div class="pcs">${o.map(([v,n])=>`<button data-o="${k}:${v}" class="${C[k]===v?'on':''}" aria-pressed="${C[k]===v}">${n}</button>`).join('')}</div>`;
const nomM=id=>id==='ekg'?'EKG':G.MODS[id].t;
const pers=()=>{pru.hidden=!pA||!casa;if(pru.hidden)return;const sw=(k,on,t)=>`<button class="psw${on?' on':''}" data-ver="${k}" role="switch" aria-checked="${!!on}" aria-label="Mostrar ${t}"><i></i></button>`;
 pru.innerHTML=`<div class="n-hp"><h2>Personalizar</h2><button class="pbt" id="pb">Listo</button></div>`+sg('f','Fondo',[['todo','Todo el inicio'],['centro','Solo el centro']])+sg('p','Paisaje',[['mar','Mar'],['ambos','Mar y cerros'],['cerros','Cerros']])+sg('b','Botones',[['vidrio','Vidrio'],['solido','Sólidos'],['icono','Solo íconos']])+
 `<p>Módulos: orden y cuáles se ven</p><div class="n-pli">${[...G.ORDER,'ekg'].map((id,i)=>`<div><img src="${IMG(id)}" alt="" width="34" height="34"><b>${nomM(id)}</b>${id==='ekg'?'':`<button class="pib" data-mv="${id}:-1" aria-label="Subir ${nomM(id)}"${i?'':' disabled'}>${ic('up',18)}</button><button class="pib" data-mv="${id}:1" aria-label="Bajar ${nomM(id)}"${i<G.ORDER.length-1?'':' disabled'}>${ic('down',18)}</button>`}${sw(id,!C.off.includes(id),nomM(id))}</div>`).join('')}<div><b class="n-solo">Continuar donde te quedaste</b>${sw('cont',C.cont,'Continuar donde te quedaste')}</div></div><button class="n-tx" id="pres0">Restablecer todo</button>`};
pru.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();vib();if(b.id==='pb'){pA=false;return pers()}
 if(b.id==='pres0'){Object.assign(C,{f:'todo',p:'mar',b:'vidrio',off:[],cont:1});gua();G.ORDER.splice(0,G.ORDER.length,...G.ORDER0);store.set('gche2-orden',G.ORDER);G.renderNav();izq()}
 if(b.dataset.o){const [k,v]=b.dataset.o.split(':');C[k]=v;gua()}
 if(b.dataset.ver){const k=b.dataset.ver;if(k==='cont')C.cont=C.cont?0:1;else C.off=C.off.includes(k)?C.off.filter(x=>x!==k):[...C.off,k];gua()}
 if(b.dataset.mv){const [id,d]=b.dataset.mv.split(':'),i=G.ORDER.indexOf(id),j=i+ +d;if(j>=0&&j<G.ORDER.length){G.ORDER.splice(i,1);G.ORDER.splice(j,0,id);store.set('gche2-orden',G.ORDER);G.renderNav();izq()}}
 const y=pru.scrollTop;opc();cuadros();sigCont();pers();pru.scrollTop=y};

/* ---------- toques en los paneles y en el inicio ---------- */
const ACC2={notas:()=>go('notas'),campana:()=>G.SHEETS.bell(),nube:()=>window.GX&&GX.syncSheet(),tuto:()=>window.GX&&setTimeout(()=>GX.tutorial(),420),ayuda:()=>G.SHEETS.help(),ajustes:()=>G.SHEETS.me()};
document.addEventListener('click',e=>{if(pA&&!e.target.closest('#pru,#ped')){pA=false;pers()}
 const b=e.target.closest('.pan button,.pan a,.pan [role=button],#v-home button');if(!b)return;const d=b.dataset;
 if(b.id==='ped'){vib();pA=!pA;pers();return}
 if(b.id==='wb'){vib();wxA=!wxA;clima();return}
 if('wxon' in d){vib();G.need('base').then(()=>{if(!window.PX)return;store.get('gche2-wxok',false)?PX.wxPedir(true):PX.wxActivar();clima()});return}
 if('wxs' in d){vib();PX.wxSheet();return}
 if(!b.closest('.pan'))return;
 if(d.go){cierraFlot();go(d.go);return}
 if(b.tagName==='A'){vib();cierraFlot();return}
 if(d.mod){vib();abre(abierto===d.mod?null:d.mod);return}
 if(d.acc2){vib();cierraFlot();ACC2[d.acc2]();return}
 if(d.cer){vib();pon(d.cer,0,1);return}
 if(d.pin){vib();C[d.pin]=C[d.pin]?0:1;gua();pinta();toast(C[d.pin]?'Panel fijo':'Ahora flota y se cierra al tocar fuera');return}
 if(d.h){vib();cierraFlot();go(d.h);return}
 if(d.e!==undefined){vib();evA=evA===+d.e?null:+d.e;agenda();return}
 if(d.av!==undefined){vib();const a=AV[+d.av];if(!a)return;cierraFlot();if(a[5]==='!resp')GX.accion(window.RD&&RD.ultimo()?'respaldaYa':'respaldo');else go(a[5]);return}
 if(d.q!==undefined){quitaAv(+d.q);return}
 if(d.nota){vib();const n=store.get('gche2-qnotas',[]).find(x=>x.id===d.nota);if(n&&GX.notaRapida)GX.notaRapida(n,notas);return}
 if(d.b){const L=store.get('gche2-qnotas',[]);vib();store.set('gche2-qnotas',L.filter(n=>n.id!==d.b));notas();G.toastAct('Nota borrada','Deshacer',()=>{store.set('gche2-qnotas',L);notas()});return}
 if(d.m){mes=new Date(mes.getFullYear(),mes.getMonth()+ +d.m,1);cal();return}
 if(d.d){vib();dSel=new Date(mes.getFullYear(),mes.getMonth(),+d.d);evA=null;dia();cal();agenda();return}
 if(b.id==='vh'){dSel=new Date();mes=new Date();evA=null;dia();cal();agenda();return}
 if(b.id==='rel'){vib();store.set('gche2-h12',!G.h12());panel();return}
 if(b.id==='dia'){vib();calA=!calA;cal();return}
 if(b.id==='mas'){vib();C.mas=C.mas?0:1;gua();mas();if(C.mas)setTimeout(()=>b.scrollIntoView({block:'start',behavior:'smooth'}),40);return}
 if(d.mk!==undefined){vib();cierraFlot();MAS[+d.mk][3]()}});

/* ---------- reflejo de vidrio: barrido al entrar, brillo que sigue al cursor o a la S Pen y destello al tocar ---------- */
{const Q='.n-mt,.n-cn,.pan .n-box,.pan .n-lk,.pan .n-rel,.pan .n-mas,.bar .search,.bar .ib,.pan .pib';let cur=null,ev=null,raf=0;
const capa=e=>{let r=e.querySelector(':scope>.rfl');if(!r){r=document.createElement('span');r.className='rfl'+(e.matches('.n-mt,.n-cn')?'':' s');r.setAttribute('aria-hidden','true');r.innerHTML='<i class="g"></i><i class="o"></i><i class="b"></i>';e.append(r);r.lastChild.addEventListener('animationend',()=>r.classList.remove('ba'))}return r};
const pin=()=>{raf=0;if(!cur||!ev)return;if(!cur.isConnected){cur=null;return}const q=cur.getBoundingClientRect(),r=capa(cur);r.style.setProperty('--x',ev.clientX-q.left+'px');r.style.setProperty('--y',ev.clientY-q.top+'px');r.style.setProperty('--r',Math.max(70,Math.min(200,Math.max(q.width,q.height)*.8))+'px')};
const sale=()=>{if(cur&&cur.isConnected)capa(cur).classList.remove('on');cur=null};
const entra=(e,t)=>{if(cur===e&&(!e||e.isConnected))return;sale();cur=e;if(!e)return;const r=capa(e);pin();r.classList.add('on');if(!t){r.classList.remove('ba');void r.offsetWidth;r.classList.add('ba')}};
const mueve=v=>{const t=v.pointerType==='touch';if(t&&v.type!=='pointerdown'&&!cur)return;ev=v;entra(v.target.closest&&v.target.closest(Q),t);if(cur&&!raf)raf=requestAnimationFrame(pin)};
addEventListener('pointermove',mueve,{passive:true});addEventListener('pointerdown',mueve,{passive:true});
for(const n of ['pointerup','pointercancel'])addEventListener(n,v=>{if(v.pointerType==='touch')setTimeout(sale,140)});
document.documentElement.addEventListener('pointerleave',v=>{if(v.pointerType!=='touch')sale()})}

/* ---------- enlace con la app ---------- */
const ruta=h=>{const era=casa;casa=!h||h==='inicio'||!$('#v-page').classList.contains('on');pA=false;pers();opc();
 const m=(h||'').split('-')[0];if(SUB[m])abierto=m;$$('#pL [data-mod]').length&&abre(casa?null:abierto);marca();
 if(casa!==era||casa)acomoda();else cierraFlot();
 if(window.CIELO)CIELO.pon(casa);if(casa){dSel=mismo(dSel,new Date())?new Date():dSel;saludo();clima();panel()}else if(V.R)pide()};
if(window.CIELO)CIELO.margen(()=>['L','R'].map(k=>casa&&V[k]&&fijo(k)?$('#p'+k).offsetWidth+12:0));
new MutationObserver(()=>window.CIELO&&CIELO.tapa($('#scrim').classList.contains('on')||!$('#welcome').hidden&&!$('#welcome').classList.contains('leave'))).observe($('#scrim'),{attributes:true,attributeFilter:['class']});
let pT=0;const pide=()=>{clearTimeout(pT);pT=setTimeout(panel,60)};
addEventListener('gx-cargado',pide);addEventListener('cx-completo',pide);addEventListener('cx-estudio',pide);
let um=min(),ud=new Date().toDateString();setInterval(()=>{if(document.hidden)return;const n=min();vivos();if(n===um)return;um=n;const h=new Date().toDateString();if(h!==ud){if(dSel.toDateString()===ud){dSel=new Date();mes=new Date()}ud=h}saludo();if(casa||V.R)panel()},2000);
window.IN={ruta,panel:pide,cuadros:()=>{if($('#mods'))cuadros()},izq,info,abrir:k=>pon(k,1,1),cerrar:cierraFlot,saludo,clima};
izq();der();armaInicio();acomoda();panel();
})();
