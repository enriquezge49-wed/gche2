/* GECHIEN · Estudio: temas en formato de presentación interactiva (diapositivas con ilustraciones, herramientas de estudio,
   casos clínicos, examen y videoclase). Cada presentación es una página propia en pres/ que se abre a pantalla completa.
   Sus subrayados, dibujos, notas y progreso se guardan en la colección estudio de la cuenta:
   pres-{clave} (progreso), pres-{clave}-ink-{diapositiva} (dibujos) y nota-pres-{clave}-{diapositiva}-n{código} (notas, varias por diapositiva, con dia, html, texto y fecha; las de antes de la 1.25.0 no llevan -n).
   dias: [id, título] de cada diapositiva, para decir en Mis notas de cuál es cada nota. */
(()=>{
'use strict';
const REG=window.SXPRES={
 'endocrinologia-5':{url:'pres/diabetes-tipo-2.html',titulo:'Diabetes mellitus tipo 2',n:45,casos:2,preguntas:20,area:'Medicina Interna',
  dias:[["s-portada","Portada"],["s-p1","Parte 1 · Bases"],["s-def","Definición"],["s-epi","Epidemiología"],["s-rf","Etiología y factores de riesgo"],["s-fnorm","Cómo funciona la insulina"],["s-resist","Resistencia a la insulina"],["s-beta","Falla de la célula beta"],["s-fisio","El octeto"],["s-hn","Historia natural"],["s-clas","Clasificación"],["s-perlas1","Perlas ENARM · Parte 1"],["s-p2","Parte 2 · Clínica y diagnóstico"],["s-clin","Manifestaciones clínicas"],["s-expl","Exploración física dirigida"],["s-tam","Tamizaje"],["s-dx","Criterios diagnósticos"],["s-a1c","Hemoglobina glucosilada"],["s-sm","Síndrome metabólico"],["s-ddx","Diagnósticos diferenciales"],["s-caso1","Caso clínico 1"],["s-perlas2","Perlas ENARM · Parte 2"],["s-p3","Parte 3 · Manejo"],["s-metas","Metas de control"],["s-nofarm","Tratamiento no farmacológico"],["s-mec","Cómo actúa cada fármaco"],["s-alg","Algoritmo de tratamiento"],["s-farm","Fármacos: dosis y precauciones"],["s-tins","Tipos de insulina"],["s-ins","Insulina basal: inicio y ajuste"],["s-seg","Seguimiento"],["s-retino","Retinopatía diabética"],["s-nefro","Enfermedad renal diabética"],["s-pie","Neuropatía y pie diabético"],["s-cv","Riesgo cardiovascular"],["s-pobl","Poblaciones especiales"],["s-ref","Criterios de referencia"],["s-pron","Pronóstico y prevención"],["s-caso2","Caso clínico 2"],["s-perlas3","Perlas ENARM · Parte 3"],["s-fuentes","Qué dice cada fuente"],["s-clave","Puntos clave"],["s-exam","Examen del tema"],["s-road","Camino al simulacro"],["s-bib","Referencias"]]}
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enC=()=>window.CX&&(CX.modo==='nube'||CX.modo==='local');
const meta=k=>{try{let d=null;if(enC()){const o=CX.col('estudio').find(x=>x&&x.id==='pres-'+k);if(o&&o.d)d=JSON.parse(o.d)}if(!d){const v=localStorage.getItem('gechien:'+k+':meta');d=v?JSON.parse(v):null}return d||{}}catch(e){return{}}};
const vistos=()=>{try{const L=enC()?CX.col('estudio').filter(o=>o&&o.pres&&!o.ink&&o.d):[];return L.filter(o=>{try{const m=JSON.parse(o.d);return m.seenEnd&&m.passed}catch(e){return false}}).length}catch(e){return 0}};

document.head.insertAdjacentHTML('beforeend',`<style>
.pres-ov{position:fixed;inset:0;z-index:9000;background:#000;animation:presIn .35s cubic-bezier(.2,.7,.1,1) both}
.pres-ov iframe{width:100%;height:100%;border:0;display:block;background:#f5f5f7}
@keyframes presIn{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:none}}
.pres-on #net,.pres-on .aurora,.pres-on .spot{visibility:hidden!important}
.pres-on .aurora i{animation-play-state:paused!important}
.px-card{position:relative;overflow:hidden;border-radius:28px;padding:26px 26px 22px;margin-bottom:14px;background:linear-gradient(135deg,#0894ff1f,#c959dd1f 45%,#ff2e5414 70%,#ff90031f)}
.px-card h3{font-size:clamp(24px,3vw,32px);font-weight:700;letter-spacing:-.02em;margin:0 0 6px;line-height:1.1}
.px-card p{margin:0 0 12px;color:var(--ink2);font-size:16px;max-width:60ch}
.px-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}
.px-chips span{padding:6px 12px;border-radius:99px;background:var(--solid);font-size:13px;font-weight:600}
.px-go{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:12px 26px;border-radius:99px;border:0;background:#0071e3;color:#fff;font-weight:600;font-size:17px;cursor:pointer;box-shadow:0 10px 30px rgba(0,113,227,.3)}
.px-bar{height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin:14px 0 6px;max-width:420px}
.px-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(60deg,#0894ff,#c959dd 40%,#ff2e54 67%,#ff9003)}
.px-ok{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;background:color-mix(in srgb,var(--ok,#03aa49) 18%,transparent);font-weight:600;font-size:13px}
</style>`);

/* tarjeta que sustituye al resumen dentro del tema */
const card=k=>{const P=REG[k],m=meta(k),pct=Math.round(100*Math.min(P.n,(m.last||0)+1)/P.n),visto=m.seenEnd&&m.passed;
 return `<div class="px-card glass"><h3>${esc(P.titulo)}</h3><p>Presentación interactiva: ilustraciones animadas, calculadoras, casos clínicos, perlas para el examen y videoclase. Con resaltador, lápiz y notas que se guardan en tu cuenta.</p>
 <div class="px-chips"><span>${P.n} diapositivas</span><span>${P.casos} casos clínicos</span><span>Examen de ${P.preguntas} preguntas</span>${m.video?'<span>Con videoclase</span>':''}</div>
 <button class="px-go" data-pres="${esc(k)}">${m.last?'Continuar presentación':'Abrir presentación'}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
 ${m.last?`<div class="px-bar"><i style="width:${pct}%"></i></div><small style="color:var(--ink2)">Vas en la diapositiva ${(m.last||0)+1} de ${P.n}${m.best?` · mejor examen: ${m.best} %`:''}</small>`:''}
 ${visto?'<p style="margin-top:12px"><span class="px-ok">Tema visto</span></p>':''}
 <p style="margin-top:12px;font-size:14px">Temas vistos en total: <b>${vistos()}</b> de 40 para tu simulacro tipo ENARM.</p></div>`};

let ov=null,pushed=false,destino='';
const abre=(k,dia)=>{const P=REG[k];if(!P||ov)return;destino=dia||'';window.SM&&SM.guarda&&SM.guarda();
 document.documentElement.classList.add('pres-on');
 ov=document.createElement('div');ov.className='pres-ov';
 ov.innerHTML=`<iframe src="${esc(P.url)}" title="${esc(P.titulo)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
 document.body.appendChild(ov);
 try{history.pushState({pres:k},'');pushed=true}catch(e){pushed=false}
 try{window.G&&G.vib&&G.vib()}catch(e){}};
const cierra=desdeHist=>{if(!ov)return;try{const w=ov.querySelector('iframe').contentWindow;w.GPRES&&w.GPRES.guarda()}catch(e){}ov.remove();ov=null;document.documentElement.classList.remove('pres-on');
 if(!desdeHist&&pushed){pushed=false;try{history.back()}catch(e){}}pushed=false;
 setTimeout(()=>{try{window.G&&G.route&&G.route()}catch(e){}},60)};
addEventListener('popstate',()=>{if(ov)cierra(true)});
addEventListener('hashchange',()=>{if(ov)cierra(true)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pres]');if(b){e.preventDefault();abre(b.dataset.pres,b.dataset.dia)}});

window.PRES={get destino(){return destino},terminado:k=>{window.SX&&SX.terminado&&SX.terminado(k)},abre,cierra,card,meta,abierto:()=>!!ov};
})();
