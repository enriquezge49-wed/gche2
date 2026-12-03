/* GCHE2 · Electrocardiograma: Practicar (window.KXP).
   Rutas #electrocardiograma-practicar[-nivel-N | -rapida | -examen | -contrarreloj | -guardia | -errores | -casos | -caso-K | -tarjetas].
   Juego con vidas, tiempo, pistas, rondas de opción múltiple, paso a paso y escribir; casos clínicos con monitor y 5 etapas;
   tarjetas de repaso (cajas de Leitner) y estadísticas por tema. */
(()=>{
'use strict';
const G=window.G,M=window.ECGM,J=window.ECGJ;if(!G||!M||!J)return;
const {$,icon,toast,vib}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const K=()=>window.KX,P=()=>K().P(),R='electrocardiograma',BY=J.byId,LIDS=M.DEFS.map(d=>d.id);
const PR=()=>{const p=P();p.juego=p.juego||{unl:1,stars:{},best:{}};p.stats=p.stats||{};p.errores=p.errores||[];p.casos=p.casos||{};p.tarjetas=p.tarjetas||{};return p};

/* ---------- sonido opcional (pitido de monitor y tonos) ---------- */
let AC=null;const tono=(f,d,tp,v,w)=>{if(!PR().sonido)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+(w||0),o=AC.createOscillator(),g=AC.createGain();o.type=tp||'sine';o.frequency.value=f;g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}};
const SFX={ok(){tono(660,.12,'sine',.15);tono(990,.18,'sine',.15,.1)},mal(){tono(180,.28,'sawtooth',.07)},bip(){tono(1046,.06,'sine',.05)},fin(){[523,659,784,1046].forEach((f,i)=>tono(f,.2,'sine',.12,i*.12))}};

/* ---------- registro ---------- */
const anota=(id,ok)=>{const p=PR(),s=p.stats[id]||(p.stats[id]={ok:0,n:0});s.n++;if(ok)s.ok++;
  if(!ok){p.errores=[id,...p.errores.filter(x=>x!==id)].slice(0,24);const t=p.tarjetas[id]||(p.tarjetas[id]={c:0,v:0});t.c=0;t.v=Date.now()}else if(p.errores.includes(id)&&s.ok>=2)p.errores=p.errores.filter(x=>x!==id)};
const guarda=()=>K().guardar();

/* ---------- partida ---------- */
const MODOS={
  rapida:{titulo:'Práctica rápida',n:10,pool:LIDS,tipos:['mc','paso','escribir'],t:{mc:50,paso:85,escribir:60},vidas:0,pistas:4},
  examen:{titulo:'Modo examen',n:20,pool:LIDS,tipos:['mc'],t:null,vidas:0,pistas:0,examen:1},
  contrarreloj:{titulo:'Contrarreloj',n:999,pool:LIDS,tipos:['mc'],t:null,vidas:0,pistas:0,total:180},
  guardia:{titulo:'Guardia nocturna',n:12,pool:LIDS,tipos:['mc','mc','paso','paso','escribir','escribir'],t:{mc:32,paso:65,escribir:45},vidas:3,pistas:3,jefe:1},
  errores:{titulo:'Repaso de tus errores',n:8,pool:null,tipos:['mc','paso','escribir'],t:{mc:60,paso:90,escribir:70},vidas:0,pistas:4}
};
let PA=null,RD=null,reloj=0;
const paraReloj=()=>{clearInterval(reloj);reloj=0};
addEventListener('hashchange',()=>{if(!location.hash.includes(R+'-practicar-'))paraReloj()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RD&&!RD.hecho&&PA&&!PA.pausa)pausa(true)});

const hud=()=>{if(!PA)return;const el=$('#ekHud');if(!el)return;
  const tiempo=PA.cfg.total?Math.max(0,PA.restante):RD&&RD.tmax?Math.max(0,RD.t):null,frac=PA.cfg.total?PA.restante/PA.cfg.total:RD&&RD.tmax?RD.t/RD.tmax:1;
  el.innerHTML=`<b>${PA.cfg.total?`${PA.ok} aciertos`:`Paciente ${Math.min(PA.i+1,PA.cfg.n)} de ${PA.cfg.n}`}</b>${PA.cfg.vidas?`<span class="ek-vidas">${[1,2,3].map(i=>`<i class="${i<=PA.vidas?'on':''}">♥</i>`).join('')}</span>`:''}
   <span>${PA.puntos} puntos</span>${PA.racha>=2?`<span class="ek-racha">racha ${PA.racha}</span>`:''}<span class="sp"></span>
   ${tiempo!=null?`<span class="ek-tbar"><i style="width:${Math.max(0,frac*100)}%;background:${frac<.25?'#ff3b30':frac<.5?'#ff9f0a':'#34c759'}"></i></span><span>${Math.ceil(tiempo)} s</span>`:''}
   ${PA.cfg.pistas?`<button class="ek-mini" data-pista ${PA.pistas&&RD&&!RD.hecho?'':'disabled'}>${icon('<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',14)} Pista (${PA.pistas})</button>`:''}
   <button class="ek-mini" data-pausa>${PA.pausa?'Seguir':'Pausa'}</button><button class="ek-mini" data-son>${PR().sonido?'Sonido sí':'Sonido no'}</button>`};
const pausa=on=>{if(!PA)return;PA.pausa=on;const w=$('#ekJuego');if(w)w.classList.toggle('pausado',on);hud()};

const ronda=()=>{
  PA.i++;if(PA.i>=PA.cfg.n||(PA.cfg.vidas&&PA.vidas<=0))return termina();
  const pool=PA.pool;if(!PA.bolsa.length)PA.bolsa=J.shuffle(pool);let id=PA.bolsa.pop();if(id===PA.ult&&PA.bolsa.length){PA.bolsa.unshift(id);id=PA.bolsa.pop()}PA.ult=id;
  const d=BY[id],tipo=PA.tipos[PA.i%PA.tipos.length],par=J.gameParams(d),semilla=Math.floor(Math.random()*1e9);
  PA.E.o.seed=semilla;PA.E.setDef(id,par);
  const pasos=tipo==='paso'?J.buildSteps(d,PA.E.gen,pool):tipo==='mc'?[J.dxStep(d,pool)]:null;
  RD={d,tipo,pasos,paso:0,ptsPaso:0,t:PA.cfg.t?PA.cfg.t[tipo]:0,tmax:PA.cfg.t?PA.cfg.t[tipo]:0,hecho:false,quitadas:new Set(),segundo:false,usadas:0};
  pregunta();hud();
};
const pregunta=()=>{const q=$('#ekQ');if(!q||!RD)return;const tn=J.TYPE_NAME[RD.tipo];
  if(RD.tipo==='escribir'){q.innerHTML=`<span class="ek-mut">${tn}</span><p class="ek-q">¿Cuál es el diagnóstico? Escríbelo.</p><div class="ek-esc2"><input id="ekW" type="text" autocomplete="off" autocapitalize="none" placeholder="Por ejemplo: fibrilación auricular"><button class="pill" data-env>Responder</button></div><p class="ek-mut" id="ekWm"></p><div class="ek-pis" id="ekPi"></div>`;setTimeout(()=>{const w=$('#ekW');if(w)w.focus()},60);return}
  const s=RD.pasos[RD.paso];
  q.innerHTML=`<span class="ek-mut">${tn}${RD.pasos.length>1?` · Paso ${RD.paso+1} de ${RD.pasos.length}`:''}</span><p class="ek-q">${esc(s.q)}</p><div class="ek-ops">${s.opts.map((o,k)=>RD.quitadas.has(o)?'':`<button class="ek-op" data-k="${k}">${k<9?`<small>${k+1}</small> `:''}${esc(o)}</button>`).join('')}</div><div class="ek-pis" id="ekPi"></div>`};
const responde=k=>{if(!RD||RD.hecho||PA.pausa||RD.bloq)return;const s=RD.pasos[RD.paso],o=s.opts[k],ok=o===s.ans;
  document.querySelectorAll('#ekQ .ek-op').forEach(b=>{b.disabled=true;const v=s.opts[+b.dataset.k];if(!PA.cfg.examen){if(v===s.ans)b.classList.add('bien');else if(+b.dataset.k===k)b.classList.add('mal')}else if(+b.dataset.k===k)b.classList.add('elegida')});
  if(s.k!=='dx'){if(ok){RD.ptsPaso+=30;SFX.ok()}else SFX.mal();RD.bloq=1;setTimeout(()=>{RD.bloq=0;RD.paso++;RD.quitadas=new Set();RD.usadas=0;pregunta();hud()},ok?650:1300);return}
  const elegido=s.ids?s.ids[k]:M.DEFS.find(x=>x.name===o).id;fin(ok,ok?null:elegido)};
const escrito=()=>{if(!RD||RD.hecho||PA.pausa)return;const v=$('#ekW').value,r=J.matchWritten(v),m=$('#ekWm');
  if(r.kind==='empty'){m.textContent='Escribe tu respuesta.';return}
  if(r.kind==='match')return fin(r.id===RD.d.id,r.id===RD.d.id?null:r.id,v);
  if(!RD.segundo){RD.segundo=true;m.textContent=r.kind==='family'&&r.ids.includes(RD.d.id)?'¡Casi! Vas por buen camino, pero sé más específico. Tienes un intento más.':r.kind==='family'?'Sé más específico. Tienes un intento más.':'No reconozco esa respuesta. Revisa la ortografía; tienes un intento más.';$('#ekW').select();return}
  fin(false,null,v)};
const pista=()=>{if(!RD||RD.hecho||!PA.pistas||RD.usadas>=2||RD.bloq)return;const d=RD.d;let h='';
  if(RD.tipo==='escribir'){h=RD.usadas?`Empieza con «${esc(d.name.slice(0,4))}…» y tiene ${d.name.split(' ').length} palabras.`:`<b>Hallazgo clave:</b> ${esc(J.CLAVE[d.id])}`}
  else{const s=RD.pasos[RD.paso];if(RD.usadas===0)h=s.k==='dx'?`<b>Hallazgo clave:</b> ${esc(J.CLAVE[d.id])}`:`<b>Pista:</b> ${esc(s.tip||'')}`;
    else{J.shuffle(s.opts.filter(o=>o!==s.ans&&!RD.quitadas.has(o))).slice(0,2).forEach(o=>RD.quitadas.add(o));pregunta();h='Eliminé dos opciones incorrectas.'}}
  RD.usadas++;PA.pistas--;PA.puntos=Math.max(0,PA.puntos-J.HINT_COST);const pi=$('#ekPi');if(pi)pi.insertAdjacentHTML('beforeend',`<p>${h} <small>(−${J.HINT_COST} puntos)</small></p>`);hud()};
const fin=(ok,elegido,escrito,porTiempo)=>{RD.hecho=true;const d=RD.d;let pts=0;anota(d.id,ok);
  if(ok){const base=RD.tipo==='escribir'?150:100,bono=PA.cfg.t?Math.round(Math.max(0,RD.t)*2):0;PA.racha++;PA.mejor=Math.max(PA.mejor,PA.racha);const sb=PA.racha>=3?Math.min(100,25*(PA.racha-2)):0;pts=base+bono+sb+RD.ptsPaso;PA.ok++;SFX.ok();vib(6)}
  else{PA.racha=0;if(PA.cfg.vidas)PA.vidas--;pts=RD.ptsPaso;SFX.mal();vib(25)}
  PA.puntos+=pts;PA.log.push({id:d.id,ok,elegido,escrito,porTiempo});
  if(PA.cfg.total){setTimeout(ronda,ok?350:900);const q=$('#ekQ');if(q)q.insertAdjacentHTML('afterbegin',`<p class="ek-flash ${ok?'si':'no'}">${ok?'Correcto':'Era '+esc(d.name)}</p>`);hud();return}
  if(PA.cfg.examen){setTimeout(ronda,250);hud();return}
  const i=d.info||{},nom=elegido&&BY[elegido]?BY[elegido].name:escrito;
  $('#ekQ').innerHTML=`<div class="ek-fbj ${ok?'si':'no'}"><b>${ok?J.pick(['¡Correcto!','¡Muy bien!','¡Exacto!','¡Diagnóstico certero!']):porTiempo?'Se acabó el tiempo':'No era eso'}</b><span>${ok?`+${pts} puntos`:nom?`Respondiste: ${esc(nom)}`:''}${!ok&&PA.cfg.vidas&&PA.vidas>0?` · Te ${PA.vidas===1?'queda 1 vida':`quedan ${PA.vidas} vidas`}`:''}</span></div>
   <h3 class="ek-fbn">${esc(d.name)}</h3><div class="ek-clave"><b>Hallazgo clave</b><p>${esc(J.CLAVE[d.id])}</p></div>
   ${i.perla?`<div class="ek-perla">${icon('star',16)}<div><b>Perla para el ENARM</b><p>${esc(i.perla)}</p></div></div>`:''}
   <details class="ek-det"><summary>Criterios y conducta</summary><ul>${(i.crit||[]).map(c=>`<li>${esc(c)}</li>`).join('')}</ul>${i.conducta?`<p><b>Conducta inicial:</b> ${esc(i.conducta)}</p>`:''}<p><a href="#${R}-atlas-${d.id}">Ver la ficha completa en el atlas ›</a></p></details>
   <div class="ek-row"><button class="pill" data-sig>${PA.cfg.vidas&&PA.vidas<=0?'Ver resultados':PA.i+1>=PA.cfg.n?'Terminar':'Siguiente paciente'} ›</button></div>`;hud()};
const tic=()=>{if(!PA||PA.pausa||document.hidden)return;
  if(PA.cfg.total){PA.restante-=.25;if(PA.restante<=0){PA.restante=0;return termina()}hud();return}
  if(!RD||RD.hecho||!RD.tmax)return;RD.t-=.25;if(RD.t<=0){RD.t=0;fin(false,null,null,true)}else if(Math.abs(RD.t-Math.round(RD.t))<.01)hud()};
const termina=()=>{paraReloj();const cfg=PA.cfg,n=PA.log.length,ac=n?PA.ok/n:0,p=PR();let est=0,rec=false;
  const vivo=!cfg.vidas||PA.vidas>0;if(cfg.nivel){if(vivo)est=PA.vidas===3&&ac>=.85?3:PA.vidas>=2?2:1;const k='n'+cfg.nivel;if(est>(p.juego.stars[k]||0))p.juego.stars[k]=est;if(vivo&&cfg.nivel>=p.juego.unl&&cfg.nivel<J.NIVELES.length)p.juego.unl=cfg.nivel+1}
  const kb=cfg.clave;if(kb&&PA.puntos>(p.juego.best[kb]||0)&&(vivo||cfg.total)){p.juego.best[kb]=PA.puntos;rec=true}
  if(cfg.examen){p.juego.examenes=[{f:Date.now(),ok:PA.ok,n},...(p.juego.examenes||[])].slice(0,10)}
  guarda();if(vivo)SFX.fin();
  const mal=PA.log.filter(x=>!x.ok);
  $('#ekJuego').innerHTML=`<div class="cx-card glass ek-resj"><h2>${cfg.total?'¡Tiempo!':vivo?(cfg.jefe?'¡Sobreviviste a la guardia!':'¡Terminaste!'):'Te quedaste sin vidas'}</h2>
   ${cfg.nivel?`<div class="ek-estr">${[1,2,3].map(i=>`<i class="${i<=est?'on':''}" style="animation-delay:${.2+i*.25}s">★</i>`).join('')}</div>`:''}
   <div class="ek-rst"><div><b>${PA.puntos}</b><span>puntos${rec?' · ¡récord!':''}</span></div><div><b>${Math.round(ac*100)} %</b><span>aciertos (${PA.ok} de ${n})</span></div><div><b>${PA.mejor}</b><span>mejor racha</span></div></div>
   ${cfg.examen?`<h3>Revisión del examen</h3><div class="ek-revx">${PA.log.map((x,i)=>{const d=BY[x.id];return `<div class="${x.ok?'si':'no'}"><b>${i+1}. ${esc(d.name)}</b>${x.ok?'':`<small>Respondiste: ${esc(x.elegido&&BY[x.elegido]?BY[x.elegido].name:'sin respuesta')}</small>`}<p>${esc(J.CLAVE[d.id])}</p>${d.info&&d.info.perla?`<p class="ek-mut">Perla: ${esc(d.info.perla)}</p>`:''}</div>`}).join('')}</div>`:
   mal.length?`<h3>Para repasar</h3><div class="ek-atl">${mal.map(x=>`<a class="ek-ai glass" href="#${R}-atlas-${x.id}"><span class="ek-dot" style="--c:#ff3b30"></span><span><b>${esc(BY[x.id].name)}</b><small>${x.porTiempo?'Se acabó el tiempo':x.elegido&&BY[x.elegido]?'Respondiste: '+esc(BY[x.elegido].name):x.escrito?'Escribiste: '+esc(x.escrito):'Respuesta incorrecta'}</small></span>${G.arrow}</a>`).join('')}</div>`:'<p class="ek-mut">Sin errores. ¡Impecable!</p>'}
   <div class="ek-row"><button class="pill" data-otra>Jugar otra vez</button><a class="ek-btn" href="#${R}-practicar">Volver a Practicar</a></div></div>`;
  PA.fin=true};

const iniciaPartida=(el,cfg)=>{paraReloj();
  K().head&&(el.innerHTML=`<div class="cx ek-lec">${K().head([['Practicar',R+'-practicar'],[cfg.titulo]],cfg.titulo,cfg.sub||'',null)}
   <div id="ekJuego"><div class="ek-hud glass" id="ekHud"></div><div class="ek-esc" id="ekEsc"></div><div class="cx-card glass ek-qj" id="ekQ"></div><div class="ek-velo"><b>En pausa</b><span>El trazo está oculto. Toca «Seguir».</span></div></div></div>`);
  const pool=cfg.pool&&cfg.pool.length?cfg.pool:LIDS;
  PA={cfg,pool,tipos:cfg.jefe?J.shuffle(cfg.tipos.concat(cfg.tipos)):cfg.tipos,i:-1,vidas:cfg.vidas||0,pistas:cfg.pistas,puntos:0,racha:0,mejor:0,ok:0,log:[],bolsa:[],ult:null,pausa:false,restante:cfg.total||0};
  PA.E=new (K().Escenario)($('#ekEsc'),{def:'normal',corazon:false,maxH:Math.max(230,Math.min(innerHeight*.42,420)),alLatido:()=>{if(!PA.pausa)SFX.bip()}});
  const w=el.querySelector('#ekJuego');
  w.onclick=e=>{const b=e.target.closest('.ek-op');if(b&&!b.disabled){responde(+b.dataset.k);return}
    if(e.target.closest('[data-env]')){escrito();return}if(e.target.closest('[data-pista]')){pista();return}
    if(e.target.closest('[data-pausa]')){pausa(!PA.pausa);return}if(e.target.closest('[data-son]')){const p=PR();p.sonido=!p.sonido;guarda();hud();return}
    if(e.target.closest('[data-sig]')){ronda();return}if(e.target.closest('[data-otra]')){iniciaPartida(el,cfg);return}};
  w.onkeydown=e=>{if(e.target.id==='ekW'&&e.key==='Enter')escrito()};
  reloj=setInterval(tic,250);ronda()};

/* ---------- casos clínicos ---------- */
const ETQ=['Lectura','Diagnóstico','Conducta','Fármaco y dosis','Complicación'];
const vCasos=el=>{const C=window.ECGC||[],p=PR();
  el.innerHTML=`<div class="cx">${K().head([['Practicar',R+'-practicar'],['Casos clínicos']],'Casos clínicos','Expediente, monitor de signos vitales y cinco preguntas encadenadas; los signos mejoran o empeoran según tus decisiones',null)}
  <div class="ek-units">${K().UNI.map((U,u)=>{const L=C.map((c,k)=>[c,k]).filter(([c])=>c.u===u);if(!L.length)return '';return `<div class="cx-card glass ek-unit"><div class="ek-uh"><span class="ek-un">${u+1}</span><div><h3>${esc(U.t)}</h3><small>${L.length} casos</small></div></div><ol>${L.map(([c,k])=>{const r=p.casos[k];return `<li><a href="#${R}-practicar-caso-${k}" class="${r&&r.ok===5?'ok':''}"><span class="chk">${r?r.ok:''}</span>${esc(c.t)}${r?` <small class="ek-mut">· ${r.ok} de 5</small>`:''}</a></li>`}).join('')}</ol></div>`}).join('')}</div>
  <p class="ek-mut">En esta versión hay 2 casos por unidad; los demás se agregan en la siguiente actualización.</p></div>`};
const vCaso=(el,k)=>{const c=(window.ECGC||[])[k];if(!c)return vCasos(el);let et=0,ok=0;const sv=Object.assign({},c.sv);
  el.innerHTML=`<div class="cx ek-lec">${K().head([['Practicar',R+'-practicar'],['Casos clínicos',R+'-practicar-casos'],[c.t]],c.t,`Caso de la unidad ${c.u+1}`,null)}
  <div class="ek-caso"><aside class="cx-card glass ek-exp"><span class="ek-mut">Expediente</span>${[['Paciente',c.edad],['Motivo de consulta',c.motivo],['Antecedentes',c.ant],['Exploración física',c.ef],['Laboratorios',c.lab]].map(([t,v])=>`<div><b>${t}</b><p>${esc(v)}</p></div>`).join('')}</aside>
   <section><div class="ek-mon" id="ekMon"></div><div class="ek-esc" id="ekEsc"></div></section></div>
  <div class="cx-card glass"><div class="ek-etapas" id="ekEt"></div><div id="ekCQ"></div></div></div>`;
  const E=new (K().Escenario)($('#ekEsc'),{def:c.def,params:c.par,corazon:false,seed:31+k,maxH:Math.max(230,Math.min(innerHeight*.45,440))});if(c.inv)E.setDef(c.def,c.par,{inv:1});if(c.ruido)E.gen.noise=c.ruido;
  const mon=()=>{const a=v=>v.fc<50||v.fc>120?'al':'',b=v=>v.pas<90?'al':'',s=v=>v.sat<92?'al':'';const sinPulso=sv.fc<=0;
    $('#ekMon').innerHTML=`<div class="ek-vit ${sinPulso?'al':a(sv)}"><span>Frecuencia cardiaca</span><b>${sinPulso?'—':Math.round(sv.fc)}</b><small>por minuto</small></div><div class="ek-vit ${sinPulso?'al':b(sv)}"><span>Presión arterial</span><b>${sinPulso?'—':Math.round(sv.pas)+'/'+Math.round(sv.pad)}</b><small>milímetros de mercurio</small></div><div class="ek-vit ${sinPulso?'al':s(sv)}"><span>Saturación de oxígeno</span><b>${sinPulso?'—':Math.round(sv.sat)}</b><small>%</small></div><div class="ek-vit"><span>Frecuencia respiratoria</span><b>${sinPulso?'—':Math.round(sv.fr)}</b><small>por minuto</small></div>`};
  const mueve=bien=>{if(bien){for(const x in c.meta)sv[x]=sv[x]+(c.meta[x]-sv[x])*(et===4?1:.45)}else{sv.fc=Math.max(0,sv.fc+(c.mal.fc||0));sv.pas=Math.max(0,sv.pas+(c.mal.pas||0));sv.pad=Math.max(0,sv.pad+(c.mal.pas||0)*.6);sv.sat=Math.max(0,Math.min(100,sv.sat+(c.mal.sat||0)))}mon()};
  const pinta=()=>{$('#ekEt').innerHTML=ETQ.map((t,i)=>`<span class="${i===et?'on':i<et?'ya':''}">${i+1}. ${t}</span>`).join('');
    if(et>=5){const p=PR(),ant=p.casos[k];if(!ant||ok>=ant.ok)p.casos[k]={ok,n:5,f:Date.now()};anota(c.def,ok>=4);guarda();
      $('#ekCQ').innerHTML=`<div class="ek-res"><b>${ok} de 5</b><span>${ok===5?'¡Manejo impecable!':ok>=3?'Buen manejo; revisa las etapas que fallaste':'Repasa la ficha y vuelve a intentarlo'}</span></div><div class="ek-row"><a class="pill" href="#${R}-atlas-${c.def}">Estudiar la ficha de ${esc(BY[c.def].name.toLowerCase())}</a><button class="ek-btn" data-rep>Repetir el caso</button>${(window.ECGC||[])[k+1]?`<a class="ek-btn" href="#${R}-practicar-caso-${k+1}">Siguiente caso ›</a>`:''}</div>`;return}
    const [q,r,ops]=c.et[et];$('#ekCQ').innerHTML=`<p class="ek-q">${esc(q)}</p><div class="ek-ops">${ops.map((o,i)=>`<button class="ek-op" data-o="${i}">${String.fromCharCode(65+i)}) ${esc(o.split('|')[0])}</button>`).join('')}</div><div class="ek-fb"></div>`};
  el.onclick=e=>{const b=e.target.closest('[data-o]');if(b&&!b.disabled){const [q,r,ops]=c.et[et],i=+b.dataset.o,bien=i===r;if(bien)ok++;vib(bien?6:25);bien?SFX.ok():SFX.mal();mueve(bien);
      el.querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;const j=+x.dataset.o;if(j===r)x.classList.add('bien');else if(j===i)x.classList.add('mal')});
      el.querySelector('#ekCQ .ek-fb').innerHTML=`<p class="${bien?'si':'no'}"><b>${bien?'Correcto.':'Incorrecto.'}</b> ${esc(ops[i].split('|')[1]||'')}</p><details class="ek-det" ${bien?'':'open'}><summary>Por qué cada opción</summary><ul>${ops.map((o,j)=>`<li class="${j===r?'si':''}"><b>${String.fromCharCode(65+j)})</b> ${esc(o.split('|')[0])}: ${esc(o.split('|')[1]||'')}</li>`).join('')}</ul></details><button class="pill" data-sig>${et<4?'Siguiente etapa ›':'Ver resultado'}</button>`;return}
    if(e.target.closest('[data-sig]')){et++;pinta();return}if(e.target.closest('[data-rep]'))vCaso(el,k)};
  mon();pinta();
  const vivo=setInterval(()=>{if(!el.isConnected||!$('#ekMon')){clearInterval(vivo);return}if(sv.fc>0){sv.fc+=Math.random()<.5?-1:1;sv.fc=Math.max(1,sv.fc);mon()}},1600)};

/* ---------- tarjetas de repaso (cajas de Leitner) ---------- */
const DIAS=[0,1,3,7,14,30];
const pendientes=()=>{const p=PR(),now=Date.now();return Object.entries(p.tarjetas).filter(([id,t])=>BY[id]&&now>=t.v).map(([id])=>id)};
const vTarjetas=el=>{const p=PR();
  if(!Object.keys(p.tarjetas).length)p.errores.concat(['fa','bav3','iam_inf','hiperk','wpw','tv']).forEach(id=>{if(BY[id]&&!p.tarjetas[id])p.tarjetas[id]={c:0,v:0}});
  let L=J.shuffle(pendientes()),i=0;
  const pinta=()=>{const id=L[i];
    el.innerHTML=`<div class="cx ek-lec">${K().head([['Practicar',R+'-practicar'],['Tarjetas de repaso']],'Tarjetas de repaso',`${L.length} para hoy · se programan solas según lo bien que las recuerdes`,null)}
    ${id?`<div class="cx-card glass ek-tarj"><span class="ek-mut">Tarjeta ${i+1} de ${L.length}</span><div class="ek-tod" id="ekTj"></div><p class="ek-q">¿Qué es?</p><div id="ekTa"><button class="pill" data-ver>Ver respuesta</button></div></div>`:`<div class="cx-card glass"><p>No tienes tarjetas pendientes por hoy. Las que falles en Practicar se agregan solas.</p><div class="ek-row"><a class="pill" href="#${R}-practicar-rapida">Práctica rápida</a></div></div>`}</div>`;
    if(id)new (K().Escenario)($('#ekTj'),{def:id,mini:true,barra:false,lead:J.KEYLEAD[id]??1,dur:6,seed:5+i})};
  el.onclick=e=>{if(e.target.closest('[data-ver]')){const id=L[i],d=BY[id];$('#ekTa').innerHTML=`<h3>${esc(d.name)}</h3><p>${esc(J.CLAVE[id])}</p><p><a href="#${R}-atlas-${id}">Ficha completa ›</a></p><div class="ek-row"><button class="ek-btn" data-c="0">Otra vez</button><button class="ek-btn" data-c="1">Bien</button><button class="pill" data-c="2">Fácil</button></div>`;return}
    const b=e.target.closest('[data-c]');if(b){const id=L[i],t=PR().tarjetas[id],q=+b.dataset.c;t.c=q===0?0:Math.min(DIAS.length-1,t.c+q);t.v=Date.now()+DIAS[t.c]*864e5-36e5;guarda();vib(5);i++;pinta()}};
  pinta()};

/* ---------- inicio de Practicar ---------- */
const MODS=[['casos','Casos clínicos','Expediente, monitor de signos vitales en vivo y cinco preguntas encadenadas.','steth'],['rapida','Práctica rápida','10 trazos al azar con opción múltiple, paso a paso o escribir.','bolt'],['examen','Modo examen','20 trazos estilo ENARM, sin pistas; la explicación al final.','doc'],['contrarreloj','Contrarreloj','Cuantos trazos aciertes en 3 minutos.','timer'],['guardia','Guardia nocturna','El jefe final: 12 pacientes, menos tiempo y 3 vidas.','moon'],['tarjetas','Tarjetas de repaso','Repetición espaciada de los trazos que más fallas.','cards']];
const vHome=el=>{const p=PR(),pend=pendientes().length;
  el.innerHTML=`<div class="cx">${K().head([['Practicar']],'Practicar','Niveles por tema con vidas, tiempo y pistas, más casos clínicos con contexto','practicar')}
  <div class="ek-modes">${MODS.map(([k,t,d,ic],i)=>`<a class="cx-card glass rise ek-mode" style="--i:${i+3}" href="#${R}-practicar-${k}"><span class="ek-mi">${icon(ic,22)}</span><h3>${t}${k==='tarjetas'&&pend?` <span class="ek-badge">${pend}</span>`:''}</h3><p>${d}</p>${p.juego.best[k]?`<small class="ek-mut">Récord: ${p.juego.best[k]} puntos</small>`:''}</a>`).join('')}</div>
  <div class="cx-card glass rise" style="--i:9;margin-top:14px"><h3>Niveles por tema</h3><div class="ek-lvls">${J.NIVELES.map(N=>{const ab=N.n<=p.juego.unl,st=p.juego.stars['n'+N.n]||0;return ab?`<a class="ek-lvl" href="#${R}-practicar-nivel-${N.n}"><b>Nivel ${N.n}</b>${esc(N.name)}<i>${'★'.repeat(st)}${'☆'.repeat(3-st)}</i>${p.juego.best['n'+N.n]?`<small>Récord ${p.juego.best['n'+N.n]}</small>`:''}</a>`:`<span class="ek-lvl cerr"><b>Nivel ${N.n}</b>${esc(N.name)}<i>${icon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',14)} Supera el nivel ${N.n-1}</i></span>`}).join('')}</div></div>
  ${p.errores.length?`<div class="cx-card glass rise" style="--i:10;margin-top:14px"><h3>Repaso de tus errores</h3><p class="ek-mut">${p.errores.length} trazos que has fallado recientemente.</p><div class="ek-row"><a class="pill" href="#${R}-practicar-errores">Practicar mis errores</a></div></div>`:''}</div>`};

const show=(el,p)=>{const k=p[0];
  if(!k)return vHome(el);
  if(k==='nivel'){const N=J.NIVELES[(+p[1]||1)-1];if(!N)return vHome(el);if(N.n>PR().juego.unl){toast('Completa el nivel anterior para desbloquear este');return vHome(el)}
    return iniciaPartida(el,{titulo:`Nivel ${N.n}: ${N.name}`,sub:'3 vidas, 4 pistas y tiempo por paciente',n:N.types.length,pool:N.pool,tipos:N.types,t:N.t,vidas:3,pistas:4,nivel:N.n,clave:'n'+N.n})}
  if(k==='casos')return vCasos(el);if(k==='caso')return vCaso(el,+p[1]);if(k==='tarjetas')return vTarjetas(el);
  const m=MODOS[k];if(!m)return vHome(el);
  const cfg=Object.assign({clave:k},m);if(k==='errores'){cfg.pool=PR().errores.slice();if(!cfg.pool.length){toast('Aún no tienes errores para repasar');return vHome(el)}cfg.n=Math.min(8,Math.max(3,cfg.pool.length))}
  cfg.sub=k==='examen'?'Sin pistas ni tiempo por pregunta; al final verás la explicación de cada trazo':k==='contrarreloj'?'3 minutos; cada acierto cuenta':k==='guardia'?'12 pacientes, 3 vidas, 3 pistas y menos tiempo':'';
  iniciaPartida(el,cfg)};
window.KXP={show,pendientes,stats:()=>PR().stats};
})();
