/* GECHIEN 1.19.0 · Ficha nueva de medicamentos (diseño de la muestra aprobada):
   grupos lado a lado, presentaciones dibujadas, intoxicación y antídoto, pestañas deslizantes,
   términos clave con «Buscar en Google» y calculadora en blanco con la referencia al lado. */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {$,icon,vib,toast}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const arr=x=>Array.isArray(x)?x:x?[x]:[];
const fmt=(n,d=1)=>Number(n).toLocaleString('es-MX',{maximumFractionDigits:d});
const HEP=/hep[aá]t|h[ií]gado|cirros|child-pugh|ictericia/i;

/* ---------- términos clave: se resaltan y al tocarlos ofrecen «Buscar en Google» ---------- */
const TERMS=['nomograma de Rumack-Matthew','Rumack-Matthew','nomograma','Child-Pugh','Clostridioides difficile','síndrome de Stevens-Johnson','Stevens-Johnson','necrólisis epidérmica tóxica','síndrome serotoninérgico','torsade de pointes','intervalo QT','QT largo','Jarisch-Herxheimer','Helicobacter pylori','CYP3A4','CYP2C9','CYP2D6','CYP2C8','glucosa-6-fosfato deshidrogenasa','anemia megaloblástica','nefritis intersticial','cristaluria','miastenia gravis','agranulocitosis','enterocolitis inducido por fármacos','razón internacional normalizada','depuración de creatinina','ictericia colestásica','metahemoglobinemia','fenilcetonuria','leucovorina','N-acetilcisteína','naloxona','síndrome de Reye','mononucleosis','hipoglucemia','tendinitis'];
const TRX=new RegExp('('+TERMS.slice().sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^${}()|[\]\\-]/g,'\\$&')).join('|')+')','gi');
const hl=s=>esc(s).replace(TRX,m=>`<mark class="m19k" tabindex="0" role="button" data-q="${esc(m)}">${m}</mark>`);
const ul=(a,cls='')=>`<ul class="m19ul ${cls}">${arr(a).map(x=>`<li>${hl(x)}</li>`).join('')}</ul>`;
let pop=null;
const cierraPop=()=>{if(pop){pop.remove();pop=null}};
document.addEventListener('click',e=>{const k=e.target.closest('.m19k');if(!k){if(!e.target.closest('.m19pop'))cierraPop();return}
  e.preventDefault();cierraPop();vib();const q=k.dataset.q,r=k.getBoundingClientRect();
  pop=document.createElement('div');pop.className='m19pop';pop.setAttribute('role','dialog');
  pop.innerHTML=`<b>${esc(q)}</b><a href="https://www.google.com/search?q=${encodeURIComponent(q+' medicina')}" target="_blank" rel="noopener">${icon('globe',16)}Buscar en Google</a><button aria-label="Cerrar">${icon('<path d="M6 6l12 12M18 6 6 18"/>',16)}</button>`;
  document.body.appendChild(pop);popT=Date.now();const w=pop.offsetWidth;pop.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';
  pop.style.top=(r.bottom+8+pop.offsetHeight>innerHeight?r.top-pop.offsetHeight-8:r.bottom+8)+'px';
  pop.querySelector('button').onclick=cierraPop},true);
let popT=0;addEventListener('hashchange',cierraPop);addEventListener('scroll',e=>{if(!pop||Date.now()-popT<350)return;const t=e.target;if(t&&t.closest&&t.closest('.m19pres,.m19grp,.m19tabs'))return;cierraPop()},{passive:true,capture:true});

/* ---------- dibujos de presentaciones: forma real, tonos neutros, sin marca ---------- */
const T=(x,y,t,s=9,w=800,c='#5b6470')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="${w}" fill="${c}" font-family="Inter,system-ui,sans-serif">${esc(t)}</text>`;
const blister=(inner,lab)=>`<svg viewBox="0 0 150 112"><defs><linearGradient id="m19g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect x="8" y="10" width="134" height="80" rx="12" fill="#cfd4db"/><rect x="8" y="10" width="134" height="80" rx="12" fill="url(#m19g)"/>${inner}${T(75,106,lab)}</svg>`;
const ART={
 tab:l=>blister([0,1].map(r=>[0,1,2,3,4].map(c=>`<g transform="translate(${30+c*23} ${32+r*36})"><circle r="10.5" fill="#e4e8ed"/><circle r="8.6" fill="#fbfbfc" stroke="#d9dde3"/><path d="M-6 0h12" stroke="#d2d7de" stroke-width="1.3"/></g>`).join('')).join(''),l),
 com:l=>blister([0,1].map(r=>[0,1,2,3].map(c=>`<g transform="translate(${33+c*28} ${32+r*36})"><rect x="-11" y="-7" width="22" height="14" rx="7" fill="#e4e8ed"/><rect x="-9.5" y="-5.6" width="19" height="11.2" rx="5.6" fill="#fbfbfc" stroke="#d9dde3"/></g>`).join('')).join(''),l),
 tlp:l=>blister([0,1].map(r=>[0,1,2].map(c=>`<g transform="translate(${40+c*35} ${32+r*36})"><rect x="-14" y="-8" width="28" height="16" rx="8" fill="#e4e8ed"/><rect x="-12.5" y="-6.6" width="25" height="13.2" rx="6.6" fill="#f3efe6" stroke="#ddd6c6"/><text x="0" y="3" text-anchor="middle" font-size="6.5" font-weight="800" fill="#a39a86">LP</text></g>`).join('')).join(''),l),
 cap:l=>blister([0,1].map(r=>[0,1,2,3].map(c=>`<g transform="translate(${33+c*28} ${32+r*36})"><rect x="-12" y="-6.5" width="24" height="13" rx="6.5" fill="#e4e8ed"/><path d="M-10.5 -5.2h10.5v10.4h-10.5a5.2 5.2 0 0 1 0-10.4z" fill="#8e98a5"/><path d="M0 -5.2h10.5a5.2 5.2 0 0 1 0 10.4H0z" fill="#f4f5f7" stroke="#d9dde3"/></g>`).join('')).join(''),l),
 sus:l=>`<svg viewBox="0 0 120 120"><rect x="34" y="6" width="30" height="14" rx="3" fill="#7d8794"/><path d="M30 26q0-6 6-6h26q6 0 6 6v4q10 4 10 14v60q0 8-8 8H28q-8 0-8-8V44q0-10 10-14z" fill="#f1ece4" stroke="#d6cdbd"/><rect x="20" y="56" width="58" height="34" fill="#fff"/>${T(49,70,'Suspensión',7.5,800,'#4a5462')}${T(49,83,l,7.5,700,'#4a5462')}<path d="M86 74h22l-3 32q-1 6-8 6t-8-6z" fill="#fff" stroke="#b9c0c9" opacity=".95"/><g stroke="#b9c0c9"><path d="M89 84h6M90 94h5"/></g></svg>`,
 pol:l=>`<svg viewBox="0 0 120 120"><rect x="34" y="6" width="30" height="14" rx="3" fill="#7d8794"/><path d="M30 26q0-6 6-6h26q6 0 6 6v4q10 4 10 14v60q0 8-8 8H28q-8 0-8-8V44q0-10 10-14z" fill="#fbfbfc" stroke="#cfd5dc"/><path d="M20 92h58v12q0 8-8 8H28q-8 0-8-8z" fill="#efe9dc"/><path d="M20 66h58" stroke="#9aa3ad" stroke-dasharray="3 3"/><rect x="20" y="44" width="58" height="20" fill="#fff"/>${T(49,53,'Polvo',7,800,'#4a5462')}${T(49,61,l,7,700,'#4a5462')}${T(49,76,'Aforar aquí',6,600,'#8a939e')}</svg>`,
 got:l=>`<svg viewBox="0 0 90 120"><rect x="36" y="4" width="18" height="24" rx="8" fill="#fff" stroke="#c7ccd3"/><rect x="31" y="26" width="28" height="12" rx="3" fill="#7d8794"/><path d="M24 44q0-6 6-6h30q6 0 6 6v62q0 8-8 8H32q-8 0-8-8z" fill="#a8743f"/><path d="M28 46h6v62h-4q-2 0-2-2z" fill="#fff" opacity=".25"/><rect x="24" y="62" width="42" height="32" fill="#fff"/>${T(45,76,'Gotas',8,800,'#4a5462')}${T(45,88,l,7,700,'#4a5462')}</svg>`,
 sup:l=>`<svg viewBox="0 0 150 110"><rect x="10" y="30" width="130" height="54" rx="8" fill="#e9edf2" stroke="#cfd5dc"/>${[0,1,2].map(i=>`<path transform="translate(${32+i*43} 57)" d="M-16 -9h18q14 0 18 9-4 9-18 9h-18z" fill="#fffbea" stroke="#e1d8b2"/>`).join('')}${T(75,102,l)}</svg>`,
 amp:l=>`<svg viewBox="0 0 90 120"><path d="M38 6h14v18q0 4 3 7l2 2v4l-3 4v5q8 4 8 12v52q0 6-6 6H34q-6 0-6-6V58q0-8 8-12v-5l-3-4v-4l2-2q3-3 3-7z" fill="#e7f1f8" fill-opacity=".85" stroke="#a9bccb"/><path d="M33 37h24" stroke="#8a97a6" stroke-width="2"/><path d="M30 70h30v38q0 5-5 5H35q-5 0-5-5z" fill="#d6e7f3"/><rect x="28" y="74" width="34" height="22" fill="#fff"/>${T(45,84,'Ampolleta',6.5,800,'#4a5462')}${T(45,92,l,6.5,700,'#4a5462')}</svg>`,
 fa:l=>`<svg viewBox="0 0 90 120"><rect x="31" y="6" width="28" height="11" rx="3" fill="#8e98a5"/><rect x="34" y="16" width="22" height="10" fill="#b8c0ca"/><path d="M28 32q0-6 6-6h22q6 0 6 6v4q6 3 6 10v58q0 8-8 8H30q-8 0-8-8V46q0-7 6-10z" fill="#eef3f7" fill-opacity=".9" stroke="#b3c1cd"/><path d="M22 92h46v12q0 8-8 8H30q-8 0-8-8z" fill="#f7f3ea"/><rect x="22" y="52" width="46" height="26" fill="#fff"/>${T(45,63,'Frasco ámpula',6.2,800,'#4a5462')}${T(45,73,l,7,700,'#4a5462')}</svg>`,
 iny:l=>`<svg viewBox="0 0 90 120"><rect x="33" y="4" width="24" height="10" rx="3" fill="#8e98a5"/><rect x="36" y="13" width="18" height="10" fill="#b8c0ca"/><path d="M28 30q0-7 7-7h20q7 0 7 7v4q8 3 8 12v58q0 8-8 8H28q-8 0-8-8V46q0-9 8-12z" fill="#e9f2f9" fill-opacity=".8" stroke="#a9bccb"/><path d="M22 60h46v44q0 6-6 6H28q-6 0-6-6z" fill="#d8e8f4" opacity=".85"/><rect x="22" y="46" width="46" height="26" fill="#fff"/>${T(45,58,l,7,800,'#4a5462')}${T(45,67,'Intravenoso',6,600,'#6b7480')}</svg>`,
 sob:l=>`<svg viewBox="0 0 120 120"><path d="M26 14h68l-3 6 3 6-3 6 3 6-3 6 3 6-3 6 3 6-3 6 3 6-3 6 3 6-3 6 3 6v6H26v-6l3-6-3-6 3-6-3-6 3-6-3-6 3-6-3-6 3-6-3-6 3-6-3-6 3-6-3-6z" fill="#eef0f3" stroke="#c9cfd6"/><rect x="34" y="44" width="52" height="30" rx="4" fill="#fff"/>${T(60,57,'Granulado',7.5,800,'#4a5462')}${T(60,68,l,8,700,'#4a5462')}</svg>`};
const adivina=p=>/supositorio/i.test(p)?'sup':/gotas|gotero/i.test(p)?'got':/suspensi/i.test(p)?'sus':/polvo/i.test(p)?'pol':/ampolleta/i.test(p)?'amp':/frasco ámpula|vial/i.test(p)?'fa':/inyectable|intravenos/i.test(p)?'iny':/sobre|granulado/i.test(p)?'sob':/cápsula/i.test(p)?'cap':'tab';

/* ---------- grupos ---------- */
const GR=[['a','Adulto'],['p','Pediátrico'],['e','Embarazada'],['l','Lactancia'],['m','Adulto mayor'],['r','Insuficiencia renal'],['h','Insuficiencia hepática'],['d','Diabético']];
const SIN='La fuente no indica un ajuste específico para este grupo.';
const grupo=(f,g)=>{const x=f.x||{},ren=arr(f.renal);
  if(g==='a')return arr(f.adulto);
  if(g==='p')return arr(f.ped);
  if(g==='e')return [...arr(f.emb),...(x.cat?['Riesgo en el embarazo según el cuadro básico: categoría '+x.cat]:[])];
  if(g==='l')return arr(f.lac);
  if(g==='m')return arr(x.mayor);
  if(g==='r')return x.ren?arr(x.ren):ren.filter(s=>!HEP.test(s));
  if(g==='h'){const h=arr(x.hep);return h.length?h:ren.filter(s=>HEP.test(s))}
  if(g==='d')return x.dm?arr(x.dm):x.mec?['La fuente no indica un ajuste específico para pacientes con diabetes; se usa la dosis del adulto.']:[];
  return []};
const ICOG={a:'person',p:'baby',e:'preg',l:'baby',m:'elder',r:'drop',h:'flask',d:'drop'};

/* ---------- estado por ficha ---------- */
const S={g:'a',t:0};
const presHTML=(f,g)=>{const x=f.x,gg='ap'.includes(g)?g:'a';
  if(x&&x.pres)return x.pres.map(([a,t,s,cb,gs,lab])=>`<div class="m19pc ${gs.includes(gg)?'':'off'}"><div class="m19art">${(ART[a]||ART.tab)(lab)}</div><b>${esc(t)}</b><span>${esc(s)}</span><em class="${/^0\d0\./.test(cb)?'cb':''}">${/^0\d0\./.test(cb)?'Cuadro básico '+esc(cb):esc(cb)}</em></div>`).join('');
  return arr(f.pres).map(p=>`<div class="m19pc"><div class="m19art">${ART[adivina(p)]('')}</div><b>${esc(p)}</b><em>Etiqueta de referencia</em></div>`).join('')||'<p class="hint">Sin presentaciones registradas en la ficha.</p>'};
const dosisHTML=(f,g)=>{const L=grupo(f,g),big=f.x&&f.x.big&&f.x.big[g];
  return `${big?`<div class="m19big">${hl(big)}</div>`:''}${L.length?ul(L,'m19dose'):`<p class="m19na">${SIN}</p>`}`};
const toxHTML=f=>{const t=f.x&&f.x.tox;
  if(!t)return `<p class="m19na">La dosis tóxica y el antídoto de este medicamento se agregan en la siguiente tanda de fichas.</p>`;
  return `<div class="m19k2">Dosis tóxica</div><div class="m19big">${t.d?hl(t.d):'No establecida'}</div><p class="m19sub">${hl(t.dn)}</p>
  ${t.s&&t.s.length?`<div class="m19k2">Qué se ve</div>${ul(t.s)}`:''}
  <div class="m19ant"><b>${t.ant?'Antídoto: '+hl(t.ant):esc(SOPTXT)}</b>${t.bags?`<div class="m19bags"><div style="flex:1;min-width:70px;background:#ff3b30">150 mg<small>en 1 hora</small></div><div style="flex:4;background:#ff6b5e">50 mg<small>en 4 horas</small></div><div style="flex:16;background:#ff9a8f">100 mg<small>en 16 horas</small></div></div>`:''}${t.antd?ul(t.antd):''}</div>
  ${t.m&&t.m.length?`<div class="m19k2">Manejo</div>${ul(t.m)}`:''}`};
const SOPTXT='Sin antídoto específico: tratamiento de soporte';
const TABS=f=>{const x=f.x||{};return [
  ['Mecanismo',x.mec?ul(x.mec):'<p class="m19na">El mecanismo de este medicamento se agrega en la siguiente tanda de fichas.</p>'],
  ['Indicaciones',ul(f.indic)],
  ['Contraindicaciones',`${ul(f.ci)}${arr(f.prec).length?`<div class="m19k2">Precauciones</div>${ul(f.prec)}`:''}`],
  ['Efectos adversos',ul(f.ea)],
  ['Interacciones',arr(f.int).length?ul(f.int):`<p class="m19na">La fuente no menciona interacciones importantes.</p>`],
  ['Nombres comerciales',`${ul(arr(f.comercial).join(', ').split(/,\s*|;\s*/).filter(Boolean).map(s=>s.trim()))}<p class="hint">Vía: ${esc(f.via||'')}. Revisa siempre la etiqueta del producto que vas a recetar: concentraciones y presentaciones cambian entre laboratorios.</p>`]]};

/* ---------- calculadora en blanco ---------- */
const limites=f=>{const L=Object.assign({},f.x&&f.x.lim),E=f.calc?f.calc.esquemas:[];
  if(!L.mgToma){const m=Math.max(0,...E.map(e=>e.max||0));if(m)L.mgToma=m}
  if(!L.mgDia){const m=Math.max(0,...E.map(e=>e.maxd||0));if(m)L.mgDia=m}
  return L};
const refHTML=f=>{const E=f.calc?f.calc.esquemas:[],c=(f.x&&f.x.conc)||(f.calc&&f.calc.conc||[]).map(([l,v])=>[l,v,5]),L=limites(f);
  return `${E.length?`<div class="m19k2">Esquemas por kilo de la ficha</div><ul class="m19ul">${E.map(e=>`<li>${esc(e.t)}: <b>${fmt(e.mgkg)} mg por kilo ${e.u1?'en dosis única':e.por==='dia'?'al día':'por toma'}</b>${e.u1?'':`, cada ${e.h} horas`}${e.max?` · tope ${fmt(e.max)} mg por toma`:''}</li>`).join('')}</ul>${f.calc.nota?`<p class="hint">${esc(f.calc.nota)}</p>`:''}`:`<div class="m19aviso">${icon('<path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.5"/>',18)}La fuente no da dosis por kilo para este medicamento.</div>`}
  <div class="m19k2">Pediátrico en la ficha</div>${arr(f.ped).length?ul(f.ped):`<p class="m19na">${SIN}</p>`}
  ${L.mgToma||L.mgDia||L.mgkgDia||L.mgkgToma?`<div class="m19k2">Topes que revisa la calculadora</div><ul class="m19ul">${L.mgkgToma?`<li>${fmt(L.mgkgToma)} mg por kilo por toma</li>`:''}${L.mgToma?`<li>${fmt(L.mgToma)} mg por toma</li>`:''}${L.mgkgDia?`<li>${fmt(L.mgkgDia)} mg por kilo al día</li>`:''}${L.mgDia?`<li>${fmt(L.mgDia)} mg al día</li>`:''}${L.hMin?`<li>Al menos ${L.hMin} horas entre tomas</li>`:''}</ul>`:''}
  ${c.length?`<div class="m19k2">Concentraciones (toca para usarla)</div><div class="m19chips">${c.map(([l,mg,ml])=>`<button data-cm="${mg}" data-cv="${ml}">${esc(l)}</button>`).join('')}</div>`:''}`};
const calcHTML=f=>`<div class="m19calc">
  <div class="m19card"><div class="m19fields">
   <div class="m19f"><label for="c19w">Peso del paciente</label><div class="u"><input id="c19w" inputmode="decimal" placeholder="0" autocomplete="off"><span>kilos</span></div></div>
   <div class="m19f"><label for="c19d">Dosis</label><div class="u"><input id="c19d" inputmode="decimal" placeholder="0" autocomplete="off"><span>mg por kilo</span></div>
     <div class="m19mode" role="tablist" aria-label="La dosis es"><button class="on" data-md="t" role="tab" aria-selected="true">por toma</button><button data-md="d" role="tab" aria-selected="false">al día</button></div></div>
   <div class="m19f"><label for="c19m">Concentración: miligramos</label><div class="u"><input id="c19m" inputmode="decimal" placeholder="0" autocomplete="off"><span>mg en</span></div></div>
   <div class="m19f"><label for="c19v">Concentración: mililitros</label><div class="u"><input id="c19v" inputmode="decimal" placeholder="0" autocomplete="off"><span>mililitros</span></div></div>
   <div class="m19f"><label for="c19h">Cada cuántas horas</label><div class="u"><input id="c19h" inputmode="decimal" placeholder="0" autocomplete="off"><span>horas</span></div></div>
   <div class="m19f m19reset"><button class="cxb gris" id="c19r">${icon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',18)}Reiniciar</button></div>
  </div>
  <div class="m19res"><svg width="70" height="170" viewBox="0 0 70 170" aria-hidden="true"><rect x="27" y="2" width="16" height="10" rx="3" fill="currentColor" opacity=".35"/><rect x="33" y="12" width="4" height="22" fill="currentColor" opacity=".35"/><rect x="15" y="34" width="40" height="110" rx="8" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".55"/><rect id="c19liq" x="17.5" y="142" width="35" height="0" rx="5" fill="#4aa3ff"/><path d="M31 144h8v14h-8z" fill="currentColor" opacity=".35"/><path d="M34 158h2v10h-2z" fill="currentColor" opacity=".55"/><g stroke="currentColor" stroke-width="1.2" opacity=".45"><path d="M15 56h9M15 78h9M15 100h9M15 122h9"/></g><text id="c19jt" x="62" y="40" font-size="9" fill="currentColor" opacity=".6"></text></svg>
   <div><div class="m19k2">Por toma</div><div class="m19v" id="c19r1">—</div><div class="m19k2" style="margin-top:8px">En un día</div><div class="m19d" id="c19r2">—</div><div class="m19meter"><i id="c19mt"></i></div><div class="m19k2" id="c19r3">Comparado con el máximo de la ficha</div></div></div>
  <div class="m19warn" id="c19warn" role="status"></div>
  <p class="hint">Todo lo llenas tú. La calculadora solo hace la cuenta y compara con los topes de la ficha; la decisión es clínica.</p></div>
  <div class="m19card m19ref"><h3>Referencia de la ficha</h3>${refHTML(f)}</div></div>`;
const bindCalc=(el,f)=>{const L=limites(f);let md='t';const n=id=>parseFloat(($('#'+id).value||'').replace(',','.'));
  const calc=()=>{const w=n('c19w'),d=n('c19d'),cm=n('c19m'),cv=n('c19v'),h=n('c19h'),W=[];
    const r1=$('#c19r1'),r2=$('#c19r2'),r3=$('#c19r3'),mt=$('#c19mt'),liq=$('#c19liq'),jt=$('#c19jt'),wb=$('#c19warn');
    if(!(w>0&&d>0)){r1.textContent='—';r2.textContent='—';mt.style.width='0';liq.setAttribute('height',0);liq.setAttribute('y',142);jt.textContent='';wb.textContent='';r3.textContent='Comparado con el máximo de la ficha';return}
    const tomas=h>0?24/h:null;let toma,dia;
    if(md==='t'){toma=w*d;dia=tomas?toma*tomas:null}else{dia=w*d;toma=tomas?dia/tomas:null}
    const ml=toma!=null&&cm>0&&cv>0?toma*cv/cm:null;
    r1.textContent=toma==null?'Escribe cada cuántas horas':fmt(toma)+' mg'+(ml!=null?' = '+fmt(ml,2)+' mililitros':'');
    const cap=ml==null?0:ml<=5?5:ml<=10?10:20;jt.textContent=cap?cap+' mL':'';const Lh=cap?Math.min(ml/cap,1)*106:0;liq.setAttribute('height',Lh);liq.setAttribute('y',142-Lh);
    r2.textContent=dia==null?'Escribe cada cuántas horas':`${fmt(tomas,1)} tomas · ${fmt(dia,0)} mg (${fmt(dia/w,1)} mg por kilo al día)`;
    const lims=[L.mgDia,L.mgkgDia?L.mgkgDia*w:0].filter(Boolean),max=lims.length?Math.min(...lims):0;
    if(dia!=null&&max){const pct=dia/max*100;mt.style.width=Math.min(pct,100)+'%';mt.style.background=pct>100?'#ff3b30':pct>85?'#ff9f0a':'#34c759';r3.textContent=`${fmt(pct,0)} % del máximo diario de la ficha (${fmt(max,0)} mg)`;if(pct>100)W.push('Pasa el máximo diario de la ficha.')}
    else{mt.style.width='0';r3.textContent=max?'Escribe cada cuántas horas':'La ficha no da un máximo diario para comparar'}
    if(toma!=null&&L.mgkgToma&&toma/w>L.mgkgToma*1.001)W.push(`Más de ${fmt(L.mgkgToma)} mg por kilo por toma.`);
    if(toma!=null&&L.mgToma&&toma>L.mgToma*1.001)W.push(`Más de ${fmt(L.mgToma)} mg en una sola toma.`);
    if(h>0&&L.hMin&&h<L.hMin)W.push(`La ficha indica al menos ${L.hMin} horas entre tomas.`);
    if(h>24)W.push('Revisa el intervalo: más de 24 horas.');
    wb.textContent=W.join(' ')};
  ['c19w','c19d','c19m','c19v','c19h'].forEach(i=>$('#'+i).addEventListener('input',calc));
  el.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{md=b.dataset.md;el.querySelectorAll('[data-md]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});$('#c19d').nextElementSibling.textContent=md==='t'?'mg por kilo':'mg por kilo';vib();calc()});
  el.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{$('#c19m').value=b.dataset.cm;$('#c19v').value=b.dataset.cv;el.querySelectorAll('[data-cm]').forEach(x=>x.classList.toggle('on',x===b));vib();calc()});
  $('#c19r').onclick=()=>{['c19w','c19d','c19m','c19v','c19h'].forEach(i=>$('#'+i).value='');el.querySelectorAll('[data-cm]').forEach(x=>x.classList.remove('on'));vib('ok');calc();toast&&toast('Calculadora en blanco')};
  calc()};

/* ---------- ficha completa ---------- */
const html=(m,f)=>{const x=f.x,cb=x&&x.pres&&(x.pres.find(p=>/^0\d0\./.test(p[3]))||[])[3];
  return `<div class="m19" id="m19">
  <div class="m19head"><div class="m19pill">${icon('medicamentos',40)}</div><div><p class="m19cl">${esc(f.clase||m.g)}</p>
   <div class="m19tags">${arr(f.comercial).join(', ').split(/[,;]\s*/).filter(Boolean).slice(0,4).map(s=>`<span>${esc(s.replace(/^[a-záéíóú ]+:\s*/i,''))}</span>`).join('')}${cb?`<span class="cb">Cuadro básico ${esc(cb)}</span>`:''}<span>${esc(m.u)}</span></div></div></div>
  ${f.alerta?`<div class="m19alert">${icon('<path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.5"/>',22)}<span>${hl(f.alerta)}</span></div>`:''}
  <h2 class="m19h">Dosis por grupo</h2><p class="m19sub">Elige el grupo: cambian la dosis y las presentaciones que se resaltan.</p>
  <div class="m19grp" role="tablist" aria-label="Grupo de paciente" id="m19grp">${GR.map(([g,t])=>`<button role="tab" data-g="${g}" class="${g===S.g?'on':''}" aria-selected="${g===S.g}">${icon(ICOG[g],17)}${t}</button>`).join('')}</div>
  <div class="m19two"><div class="m19card"><h3 id="m19dh"></h3><div id="m19dos"></div></div>
   <div class="m19card m19tox"><h3>${icon('<path d="M12 2 3 6v6c0 5 3.8 9.4 9 10 5.2-.6 9-5 9-10V6l-9-4z"/><path d="M9 12h6M12 9v6"/>',20)}Intoxicación</h3>${toxHTML(f)}</div></div>
  <h2 class="m19h">Presentaciones en México</h2><p class="m19sub">${x&&x.pres?'Del cuadro básico del Instituto Mexicano del Seguro Social; las que dicen «etiqueta de referencia» se venden fuera del cuadro. Desliza para ver todas.':'De la etiqueta de referencia. Los dibujos y las claves del cuadro básico llegan en la siguiente tanda.'}</p>
  <div class="m19pres" id="m19pres"></div>
  <h2 class="m19h">Ficha completa</h2>
  <div class="m19card"><div class="m19tabs" role="tablist" aria-label="Secciones de la ficha" id="m19tabs">${TABS(f).map(([t],i)=>`<button role="tab" data-t="${i}" class="${i===S.t?'on':''}" aria-selected="${i===S.t}">${t}</button>`).join('')}</div><div class="m19tb" id="m19tb"></div></div>
  <h2 class="m19h" id="m19calcH">Calculadora de dosis</h2><p class="m19sub">En blanco: escribe peso, dosis, concentración e intervalo. A la derecha tienes la referencia de la ficha.</p>
  ${calcHTML(f)}
  <h2 class="m19h">Fuentes</h2><ol class="m19src">${[...arr(x&&x.fx),...arr(f.fuente)].filter((s,i,a)=>a.indexOf(s)===i).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <p class="hint">Dosis revisadas el ${esc(f.rev||'')}${x?'; presentaciones, mecanismo, intoxicación y grupos especiales revisados el 16 de diciembre de 2026':''}. Verifica siempre la etiqueta del producto que vas a recetar.</p></div>`};
const setG=(el,f,g)=>{S.g=g;el.querySelectorAll('#m19grp [data-g]').forEach(b=>{const on=b.dataset.g===g;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  const t=(GR.find(r=>r[0]===g)||GR[0])[1];$('#m19dh').innerHTML=`${icon(ICOG[g],20)}Dosis: ${esc(t)}`;$('#m19dos').innerHTML=dosisHTML(f,g);
  const p=$('#m19pres');p.innerHTML=presHTML(f,g);const on=p.querySelector('.m19pc:not(.off)');if(on&&on!==p.firstElementChild)p.scrollTo({left:on.offsetLeft-p.offsetLeft,behavior:'smooth'})};
const setT=(el,f,i)=>{S.t=i;const L=TABS(f);el.querySelectorAll('#m19tabs [data-t]').forEach(b=>{const on=+b.dataset.t===i;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});const tb=$('#m19tb');tb.innerHTML=(L[i]||L[0])[1];tb.style.animation='none';tb.offsetHeight;tb.style.animation=''};
const bind=(el,m,f)=>{S.g='a';S.t=0;
  el.querySelector('#m19grp').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){vib();setG(el,f,b.dataset.g)}});
  el.querySelector('#m19tabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){vib();setT(el,f,+b.dataset.t)}});
  setG(el,f,'a');setT(el,f,0);bindCalc(el,f)};
const irCalc=()=>{const h=$('#m19calcH');if(h)h.scrollIntoView({behavior:'smooth',block:'start'})};
window.MX19={html,bind,irCalc,grupo,ART};
})();
