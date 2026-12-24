/* GECHIEN 1.19.0 · Ficha de medicamentos en orden de consulta: dosis por grupo, presentaciones y calculadora,
   y después cada tema en un renglón desplegable (farmacología, seguridad, intoxicación y fuentes).
   Vive en un shadow root para que sus estilos no choquen con los de la app. Paracetamol lleva contenido ampliado (para=true). */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const vib=G.vib;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const arr=v=>Array.isArray(v)?v:v?[v]:[];
const fmt=(n,d=1)=>Number(n).toLocaleString('es-MX',{maximumFractionDigits:d});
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


const HEP=/hep[aá]t|h[ií]gado|cirros|child-pugh|ictericia|alcoholismo|desnutrici|hipovolemia/i;
const NOE='La fuente no lo especifica';
/* tarjetas de dosis para las fichas generales: texto tal cual viene en la ficha */
const grupo=(f,g)=>{const x=f.x||{},ren=arr(f.renal);
  if(g==='a')return arr(f.adulto);if(g==='p')return arr(f.ped);
  if(g==='e')return [...arr(f.emb),...(x.cat?['Riesgo en el embarazo según el cuadro básico: categoría '+x.cat]:[])];
  if(g==='l')return arr(f.lac);if(g==='m')return arr(x.mayor);
  if(g==='r')return x.ren?arr(x.ren):ren.filter(s=>!HEP.test(s)||/renal|filtraci|depuraci|di[aá]lisis/i.test(s));
  if(g==='h'){const h=arr(x.hep).length?arr(x.hep):ren.filter(s=>HEP.test(s));return h.length?h:arr(x.hep2)}
  if(g==='d')return arr(x.dm);return []};
const grupos=(m,f)=>{const x=f.x||{},FU=[...arr(f.fuente),...arr(x.fx)];
  return [['a','Adultos','adulto','#0071e3'],['p','Pediátrico','nino','#5e5ce6'],['e','Embarazada','emb','#ff2d55'],['r','Enfermedad renal crónica','rinon','#1b8ea6'],['l','Lactancia','lac','#d97f00'],['m','Adulto mayor','mayor','#7a7a80'],['h','Insuficiencia hepática','higado','#a2845e'],['d','Diabetes','dm','#1fa34a']].map(([g,t,i,c])=>{const L=grupo(f,g),b=x.big&&x.big[g];return [g,t,i,c,L.length?(b||L[0]):NOE,L,FU,!b]})};
/* recorrido por el cuerpo con los datos de la ficha */
const SAL={r:['rinon','M122 158Q150 200 152 236 140 280 122 302'],h:['higado','M122 158Q110 180 92 202'],i:['intestino','M92 202Q112 236 120 268'],p:['pulmon','M120 92V118L98 150']};
const recorrido=f=>{const x=f.x||{};if(!x.pk||x.el==='n')return [];const v=f.via||'',R=[];
  if(/inhal|nasal/i.test(v))R.push([/nasal/i.test(v)?'Se aplica en la nariz':'Entra por la vía aérea',/nasal/i.test(v)?'Vía nasal.':'Se inhala y llega a los bronquios.',['pulmon'],'M120 66V116L98 150']);
  else if(/oral/i.test(v))R.push(['Entra por vía oral','Pasa por el estómago y llega al intestino.',['estomago','intestino'],'M120 66V176Q134 214 146 214 132 232 100 246H140']);
  else R.push(['Se aplica','Vía '+v+'.',['corazon'],'M204 232Q196 170 164 128L124 156']);
  const o=[...(x.el||'')].filter(k=>SAL[k]&&!(k==='p'&&(x.el||'').length>1)),u=o.map(k=>SAL[k][0]);
  R.push([o.includes('r')&&o.length===1?'Sale por el riñón':'Cómo se procesa y se elimina',x.pk+'.',u,o.map(k=>SAL[k][1]).join('')]);return R};
/* órganos: agrupa lo que ya dice la ficha en efectos adversos y precauciones */
const ORX=[['higado','Hígado',/hep[aá]t|h[ií]gado|ictericia|transamin|colest[aá]s/i],['piel','Piel',/exantema|cut[aá]ne|\bpiel|urticaria|prurito|comez[oó]n|stevens|fotosens|acn[eé]|dermat|irritaci[oó]n local|ardor/i],['pulmon','Vías respiratorias y alergia',/respirat|bronco|asma|\btos\b|anafil|disnea|angioedema|hipersens|faring|rinitis|neumon/i],['rinon','Riñón',/renal|nefr|ri[nñ][oó]n|urinari|cristal|\borina/i],['corazon','Corazón, vasos y sangre',/card[ií]|taquic|bradic|palpit|arritm|\bQT|hipotens|hipertens|sangrado|hemorrag|anemia|plaquet|neutrop|agranul|leucop|tromb|edema|hemol/i],['estomago','Estómago e intestino',/n[aá]usea|v[oó]mito|diarrea|abdominal|dispep|gastr|estre[nñ]|flatul|clostridioides|[uú]lcera|colitis|pancrea/i],['cerebro','Sistema nervioso',/cefalea|mareo|somnol|convuls|insomn|sedaci|temblor|depresi|suicid|confus|v[eé]rtigo|neurop|ansiedad|extrapiram|serotonin|vis[ií]/i]];
const organos=f=>{const o={};for(const [k,t,re] of ORX){const l=[['Efectos adversos',arr(f.ea).filter(s=>re.test(s))],['Precauciones',arr(f.prec).filter(s=>re.test(s))]].filter(q=>q[1].length);if(l.length)o[k]=Object.assign([t],{l})}return o};
const limites=f=>{const L=Object.assign({},f.x&&f.x.lim),E=f.calc?f.calc.esquemas:[];if(!L.mgToma){const n=Math.max(0,...E.map(e=>e.max||0));if(n)L.mgToma=n}if(!L.mgDia){const n=Math.max(0,...E.map(e=>e.maxd||0));if(n)L.mgDia=n}return L};
const refGen=f=>{const E=f.calc?f.calc.esquemas:[],L=limites(f),T=[L.mgkgToma&&`${fmt(L.mgkgToma)} mg por kilo por toma`,L.mgToma&&`${fmt(L.mgToma)} mg por toma`,L.mgkgDia&&`${fmt(L.mgkgDia)} mg por kilo al día`,L.mgDia&&`${fmt(L.mgDia)} mg al día`,L.hMin&&`Al menos ${L.hMin} horas entre tomas`].filter(Boolean);
  return `${E.length?'':'<p class="hint"><b>La ficha no da dosis por kilo para este medicamento.</b></p>'}<details class="refs"><summary>Dosis por kilo y topes de la ficha</summary>${E.length?`<ul class="l">${E.map(e=>`<li>${esc(e.t)}: <b>${fmt(e.mgkg)} mg por kilo ${e.u1?'en dosis única':e.por==='dia'?'al día':'por toma'}</b>${e.u1?'':`, cada ${e.h} horas`}${e.max?` · tope ${fmt(e.max)} mg por toma`:''}</li>`).join('')}</ul>${f.calc.nota?`<p class="hint">${esc(f.calc.nota)}</p>`:''}`:''}<p class="hint"><b>Pediátrico en la ficha</b></p><ul class="l">${arr(f.ped).map(s=>`<li>${esc(s)}</li>`).join('')||`<li>${NOE}</li>`}</ul>${T.length?`<p class="hint"><b>Topes que revisa la calculadora</b></p><ul class="l">${T.map(s=>`<li>${s}</li>`).join('')}</ul>`:'<p class="hint">La ficha no da topes para comparar.</p>'}</details>`};
const UNI=['mg','microgramos','unidades','mililitros'];
const UDEF=m=>/^insulina|penicilina|^nistatina/.test(m.id)?'unidades':/levotiroxina|inhalada|fluticasona|vitaminab12|ipratropio/.test(m.id)?'microgramos':/^solucion|^salesde/.test(m.id)?'mililitros':'mg';
const CSS=`:host{--bg:#f5f5f7;--card:#fff;--ink:#1d1d1f;--ink2:#636368;--line:rgba(0,0,0,.08);--ctrl:rgba(118,118,128,.12);--blue:#0071e3;--green:#34c759;--red:#ff3b30;--orange:#ff9f0a;--rt:#c9251c;--piel:#dfe6ef;--piel2:#c8d3e0;--shadow:0 1px 2px rgba(0,0,0,.04),0 8px 28px -12px rgba(0,0,0,.12);--ease:cubic-bezier(.25,.1,.25,1);--spring:cubic-bezier(.34,1.56,.64,1);color-scheme:light}
:host(.dark){--bg:#000;--card:#1c1c1e;--ink:#f5f5f7;--ink2:#a1a1a6;--line:rgba(255,255,255,.1);--ctrl:rgba(118,118,128,.24);--blue:#2b95ff;--rt:#ff6b61;--piel:#2c343f;--piel2:#3d4856;--shadow:none;color-scheme:dark}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
:host{display:block;color:var(--ink);font:16px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
:focus-visible{outline:3px solid color-mix(in srgb,var(--blue) 55%,transparent);outline-offset:2px}
.wrap{max-width:1180px;margin:0 auto;padding:0 22px}
.nav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0;padding:4px;border-radius:12px;background:var(--ctrl);position:relative}
.nav::-webkit-scrollbar{display:none}
.nav a{flex:none;position:relative;z-index:1;padding:7px 13px;border-radius:9px;font-size:14px;font-weight:600;color:var(--ink2);text-decoration:none;transition:color .3s}
.nav a.on{color:var(--ink)}
.nav .ind{position:absolute;top:4px;left:0;height:calc(100% - 8px);border-radius:9px;background:var(--card);box-shadow:0 2px 8px rgba(0,0,0,.12);transition:transform .45s var(--spring),width .45s var(--spring)}
.tg{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:var(--ctrl);flex:none}
@media(max-width:640px){.nm span{display:none}.wrap{padding:0 16px}.top .wrap{gap:8px}}
.head{padding:6px 0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:center}
.pill{width:84px;height:84px;border-radius:26px;display:grid;place-items:center;color:#fff;background:linear-gradient(145deg,#4cd964,#1fa34a);box-shadow:0 16px 34px -14px #1fa34a,inset 0 1px 0 rgba(255,255,255,.5);animation:pop .7s var(--spring) both}
@keyframes pop{from{transform:scale(.6) rotate(-14deg);opacity:0}}
@media(max-width:640px){.head{gap:14px}.pill{width:56px;height:56px;border-radius:18px}.pill svg{width:28px}}
h1{font-size:clamp(34px,5vw,52px);line-height:1.04;letter-spacing:-.03em;margin:0}
.cl{color:var(--ink2);font-size:18px;font-weight:500;margin:6px 0 0}
.tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.tags span{font-size:13px;font-weight:600;padding:5px 11px;border-radius:980px;background:var(--card);border:1px solid var(--line)}
.tags .cb{color:var(--blue);background:color-mix(in srgb,var(--blue) 8%,var(--card))}
.uso{margin-top:16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.uso b{font-size:13px;color:var(--ink2)}
.uso span{padding:6px 12px;border-radius:12px;background:color-mix(in srgb,var(--green) 12%,var(--card));font-size:14px;font-weight:600}
.alert{display:flex;gap:12px;align-items:flex-start;margin-top:22px;padding:14px 18px;border-radius:18px;background:#fff4e5;color:#8a4b00;font-weight:500}
:host(.dark) .alert{background:#2a1c05;color:#ffcf86}
.alert svg{flex:none;margin-top:2px}
section{padding-top:42px}
.sh{display:flex;align-items:baseline;gap:12px;margin-bottom:14px}
.sh .n{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font-size:14px;font-weight:800;color:#fff;background:#0071e3;flex:none;transform:translateY(4px)}
.sh h2{font-size:26px;letter-spacing:-.02em;margin:0;line-height:1.2}
.sh p{margin:2px 0 0;color:var(--ink2);font-size:15px}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;box-shadow:var(--shadow)}
.rev{opacity:0;transform:translateY(14px);transition:opacity .6s var(--ease),transform .6s var(--ease)}
.rev.in{opacity:1;transform:none}
.grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.g{text-align:left;padding:16px;border-radius:20px;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);display:flex;flex-direction:column;gap:6px;min-height:138px;transition:transform .3s var(--spring),box-shadow .3s}
.g:active{transform:scale(.97)}
@media(hover:hover){.g:hover{transform:translateY(-3px);box-shadow:0 14px 30px -16px rgba(0,0,0,.25)}}
.gi{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;color:#fff;flex:none}
.g .gt{font-size:15px;font-weight:700}
.g .gd{font-size:19px;font-weight:800;letter-spacing:-.01em;line-height:1.2}
.g.nd .gd{font-size:15px;color:var(--ink2)}
.g .gm{margin-top:auto;font-size:13px;color:var(--blue);font-weight:600;display:flex;align-items:center;gap:4px}
.g.main{background:linear-gradient(150deg,color-mix(in srgb,var(--blue) 10%,var(--card)),var(--card))}
.pc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:16px;align-items:start}
@media(max-width:900px){.pc{grid-template-columns:minmax(0,1fr)}}
.pres{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
@media(max-width:400px){.pres{grid-template-columns:repeat(2,minmax(0,1fr))}}
.p{padding:12px;border-radius:18px;background:var(--card);border:1px solid var(--line);display:flex;flex-direction:column;gap:3px;transition:border-color .25s,box-shadow .25s}
.p .art{height:96px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(160deg,#f2f6fb,#e6ecf4);margin-bottom:6px}
:host(.dark) .p .art{background:linear-gradient(160deg,#c9d0da,#aeb7c4)}
.p .art svg{height:86px;width:auto;max-width:100%;transition:transform .5s var(--spring)}
.p b{font-size:14px;line-height:1.3}.p small{font-size:12.5px;color:var(--ink2);line-height:1.35}
.p em{font-style:normal;font-size:12px;font-weight:600;color:var(--ink2);margin-top:4px}.p em.cb{color:var(--blue)}
.p .use{margin-top:auto;align-self:flex-start;font-size:13px;font-weight:700;color:var(--blue);min-height:40px;padding:5px 12px;border-radius:14px;background:color-mix(in srgb,var(--blue) 10%,transparent)}
.p.on{border-color:var(--blue);box-shadow:0 0 0 3px color-mix(in srgb,var(--blue) 22%,transparent)}
.p.on .art svg{transform:scale(1.06) rotate(-2deg)}
.calc{padding:20px}
.calc.solo{position:static;max-width:760px;margin:0;padding:24px}.calc.solo .hint:last-child{margin-bottom:0}
.calc h3{margin:0 0 12px;font-size:19px;display:flex;align-items:center;gap:8px}
.fs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 12px}
.f.all{grid-column:1/-1}
.f label,.f .lb{display:block;font-size:13.5px;font-weight:600;color:var(--ink2);margin-bottom:5px}
.f .u{display:flex;align-items:center;gap:6px}
.f input{width:100%;min-width:0;min-height:50px;padding:0 14px;border-radius:14px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:600 18px/1 inherit;font-family:inherit;transition:box-shadow .2s,border-color .2s}
.f input:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 4px color-mix(in srgb,var(--blue) 18%,transparent)}
.f.falta input,.f.falta .chips{border-color:var(--red);box-shadow:0 0 0 3px color-mix(in srgb,var(--red) 20%,transparent)}
.f .u span{font-size:14px;color:var(--ink2);flex:none}
.chips{display:flex;flex-wrap:wrap;gap:6px;border-radius:14px}
.chips button{min-height:42px;padding:0 14px;border-radius:13px;background:var(--ctrl);font-size:14px;font-weight:600;transition:background .25s,color .25s}
.chips button.on{background:#0071e3;color:#fff}
.seg{display:flex;gap:3px;margin-top:7px;padding:3px;border-radius:12px;background:var(--ctrl);width:max-content;max-width:100%}
.seg button{min-height:38px;padding:0 13px;border-radius:9px;font-size:13.5px;font-weight:600;color:var(--ink2);transition:all .3s var(--ease)}
.seg button.on{background:var(--card);color:var(--ink);box-shadow:0 2px 8px -3px rgba(0,0,0,.25)}
.gts{padding:14px;border-radius:18px;background:color-mix(in srgb,var(--blue) 6%,var(--card));border:1px solid color-mix(in srgb,var(--blue) 18%,transparent)}
.gts .u{margin-top:10px}.gts .u input{max-width:130px}
.cbtn{display:flex;gap:10px;margin-top:16px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:54px;padding:0 18px;border-radius:16px;font-weight:700;background:var(--ctrl)}
.btn.blue{flex:1;background:#0071e3;color:#fff;font-size:18px;box-shadow:0 12px 24px -12px #0071e3;transition:transform .2s,background .3s}
.btn.blue:active{transform:scale(.97)}.btn.blue.ok{background:#1b8a3c;box-shadow:none}
.spin{width:19px;height:19px;border-radius:50%;border:3px solid rgba(255,255,255,.35);border-top-color:#fff;animation:sp .7s linear infinite}
@keyframes sp{to{transform:rotate(1turn)}}
.res{margin-top:16px;padding:16px;border-radius:18px;background:var(--bg);display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center}
.res.new{animation:nw .6s var(--ease)}
@keyframes nw{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--green) 60%,transparent)}100%{box-shadow:0 0 0 14px transparent}}
.res .k{font-size:13px;font-weight:700;color:var(--ink2)}
.res .v{font-size:26px;font-weight:800;letter-spacing:-.02em;line-height:1.2}
.res .v2{font-size:21px;font-weight:800;color:var(--blue);line-height:1.3}
.res .d{font-weight:700}
.meter{height:9px;border-radius:6px;background:var(--ctrl);overflow:hidden;margin:8px 0 3px}
.meter i{display:block;height:100%;width:0;border-radius:6px;background:var(--green);transition:width .7s var(--ease),background .3s}
#liq{transition:height .7s var(--ease),y .7s var(--ease)}
.warn{margin-top:10px;font-size:15px;font-weight:700;color:var(--rt)}
.pasos{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:6px}
.pasos li{padding:9px 13px;border-radius:12px;background:var(--bg);font-size:14.5px;animation:inb .4s var(--ease) both}
.pasos b{color:var(--ink2);font-size:13px;margin-right:6px}
.gotas{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}
.gotas svg{animation:cae .35s var(--spring) both}
@keyframes cae{from{opacity:0;transform:translateY(-12px)}}
details.refs{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}
details.refs summary{cursor:pointer;font-weight:600;color:var(--blue);list-style:none;display:flex;align-items:center;gap:6px;min-height:40px}
summary::-webkit-details-marker{display:none}
.hint{font-size:13.5px;color:var(--ink2);margin:8px 0 0;line-height:1.45}
ul.l{margin:6px 0 0;padding-left:19px}ul.l li{margin-bottom:6px;line-height:1.45}
h3.parte{margin:34px 0 12px;font-size:22px;letter-spacing:-.015em;display:flex;align-items:center;gap:10px}
h3.parte:first-of-type{margin-top:8px}
.pan{padding:20px;margin-bottom:14px}
.pan>h4{margin:0;font-size:19px;letter-spacing:-.01em}
.pan>h4+p{margin:3px 0 14px;color:var(--ink2);font-size:15px}
.duo{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:22px;align-items:center}
.duo.cu{grid-template-columns:minmax(0,300px) minmax(0,1fr)}
@media(max-width:900px){.duo,.duo.cu{grid-template-columns:minmax(0,1fr)}}
.lam{border-radius:18px;background:linear-gradient(160deg,#f3f7fc,#e4ebf4);overflow:hidden}
:host(.dark) .lam{background:linear-gradient(160deg,#171b21,#0e1115)}
.lam svg{display:block;width:100%;height:auto}
.duo.cu .lam svg{max-height:430px}
.lam text{font-family:inherit;fill:var(--ink)}
.stp{display:grid;gap:8px}
.stp button{display:grid;grid-template-columns:30px minmax(0,1fr);gap:12px;text-align:left;padding:12px 14px;border-radius:16px;background:var(--bg);border:1.5px solid transparent;transition:border-color .3s,background .3s}
.stp button i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--ctrl);font-style:normal;font-weight:800;font-size:14px}
.stp button b{display:block;line-height:1.35;padding-top:3px}
.stp button span span{display:none;font-size:14.5px;color:var(--ink2);line-height:1.45;margin-top:3px}
.stp button.on{border-color:var(--blue);background:color-mix(in srgb,var(--blue) 7%,var(--card))}
.stp button.on i{background:#0071e3;color:#fff}
.stp button.on span span{display:block}
.play{margin-top:12px;min-height:46px;font-size:15px}
.dts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:16px}
@media(max-width:900px){.dts{grid-template-columns:repeat(2,minmax(0,1fr))}}
.dts div{padding:13px 14px;border-radius:16px;background:var(--bg)}
.dts b{display:block;font-size:20px;font-weight:800;letter-spacing:-.01em;line-height:1.25}
.dts span{font-size:13.5px;color:var(--ink2);line-height:1.35;display:block}
input[type=range]{width:100%;height:40px;accent-color:#0071e3;margin:4px 0 0}
.lee{padding:13px 16px;border-radius:16px;background:var(--bg);font-weight:600}
.lee b{color:var(--blue);margin-right:6px}
.src{font-size:13px;color:var(--ink2);margin:12px 0 0}.src a,.sx a{color:var(--blue);font-weight:700;text-decoration:none;padding:0 2px}
.org{cursor:pointer;transition:opacity .3s,filter .3s}
#cuerpoS .org{opacity:.6}#cuerpoS .org.on{opacity:1;filter:drop-shadow(0 0 7px #ff3b30)}
#cuerpoR .org{opacity:.4}#cuerpoR .org.on{opacity:1;filter:drop-shadow(0 0 7px #0a84ff)}
.od{margin-top:14px;padding:16px;border-radius:18px;background:var(--bg);animation:inb .35s var(--ease)}
.od h5{margin:0 0 2px;font-size:19px}.od dl{margin:8px 0 0}.od dt{font-size:13px;font-weight:700;color:var(--ink2)}.od dd{margin:0 0 9px}
.fq{display:inline-block;padding:3px 10px;border-radius:980px;font-size:13px;font-weight:700;background:color-mix(in srgb,var(--red) 13%,var(--card));color:var(--rt)}
.br{display:grid;grid-template-columns:110px minmax(0,1fr);gap:4px 12px;align-items:center;margin-top:12px}
.br>b{font-size:14.5px}.br .bs{display:grid;gap:4px}
.br .bs div{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700}
.br .bs i{height:12px;border-radius:4px;background:#0071e3;flex:none;transition:width .8s var(--ease)}.br .bs div+div i{background:#98a2b3}
.ley{display:flex;gap:16px;font-size:13.5px;color:var(--ink2);margin-top:10px}.ley i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:6px;background:#0071e3;vertical-align:-1px}.ley span+span i{background:#98a2b3}
.acc{overflow:hidden}
.acc details{border-top:1px solid var(--line)}.acc details:first-child{border-top:0}
.acc summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px;padding:16px 20px;font-weight:700;font-size:16.5px}
.acc summary .ic{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:#fff;flex:none}
.acc summary .ch{margin-left:auto;transition:transform .35s var(--spring);color:var(--ink2)}
.acc details[open] summary .ch{transform:rotate(90deg)}
.acc .bd{padding:0 20px 18px 64px;animation:inb .35s var(--ease)}
@media(max-width:640px){.acc .bd{padding:0 16px 16px}}
.bd h5{margin:14px 0 2px;font-size:15px}.bd h5:first-child{margin-top:0}
@keyframes inb{from{opacity:0;transform:translateY(-6px)}}
.ix{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(max-width:900px){.ix{grid-template-columns:minmax(0,1fr)}}
.ix>div{padding:14px;border-radius:16px;background:var(--bg)}
.ix b{font-size:16px;display:block}.ix p{margin:4px 0 0;font-size:14.5px;line-height:1.45}.ix p strong{color:var(--ink2);font-size:13px}
.tox{padding:22px;background:linear-gradient(150deg,color-mix(in srgb,var(--red) 8%,var(--card)),var(--card));border-color:color-mix(in srgb,var(--red) 25%,transparent)}
.tx3{display:grid;grid-template-columns:1fr 1.2fr 1.2fr;gap:20px}
@media(max-width:900px){.tx3{grid-template-columns:1fr}}
.tx3 h4,.ant h4{margin:0 0 6px;font-size:13.5px;color:var(--ink2)}
.big{font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.1;color:var(--rt)}
.ant{margin-top:20px;padding:18px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
.ant .an{font-size:22px;font-weight:800}
.bags{display:flex;gap:4px;height:64px;margin:14px 0 6px}
.bags div{border-radius:12px;padding:8px 10px;color:#fff;font-weight:800;font-size:14px;line-height:1.2;display:flex;flex-direction:column;justify-content:center;transform-origin:left;min-width:86px}
.bags small{font-weight:600;font-size:12.5px}
.time{display:flex;gap:4px;font-size:12.5px;color:var(--ink2)}
mark.k{background:color-mix(in srgb,var(--blue) 14%,transparent);color:inherit;border-radius:6px;padding:0 3px;cursor:pointer;box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--blue) 45%,transparent)}
.pop{position:fixed;z-index:60;display:flex;align-items:center;gap:10px;padding:9px 9px 9px 14px;border-radius:16px;background:var(--card);border:1px solid var(--line);box-shadow:0 18px 40px -14px rgba(0,0,0,.4);animation:inb .25s var(--ease)}
.pop b{font-size:14px;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pop a{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border-radius:12px;background:#0071e3;color:#fff;font-weight:700;font-size:14px;text-decoration:none;white-space:nowrap}
.pop button,.sheet .x{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--ctrl);color:var(--ink2);flex:none}
/* ilustraciones */
#mec *{transition:opacity .8s var(--ease),fill .8s,stroke-width .9s var(--ease),transform .9s var(--ease),stroke .8s}
#mec .pg,#mec .fa,#mec .sw,#mec .he{opacity:0}
#mec .pg circle{animation:tit 1.6s ease-in-out infinite alternate}
@keyframes tit{to{transform:translateY(-4px)}}
#mec[data-s="1"] .pg,#mec[data-s="2"] .pg{opacity:1}
#mec[data-s="3"] .pg{opacity:.25}
#mec[data-s="2"] .fa,#mec[data-s="3"] .fa{opacity:1}
#mec[data-s="4"] .sw,#mec[data-s="4"] .he{opacity:1}
#mec .hip{fill:#ff3b30}#mec[data-s="3"] .hip,#mec[data-s="4"] .hip{fill:#34c759}
#mec .mer{transform-origin:310px 214px;transform:scaleY(1)}#mec[data-s="3"] .mer{transform:scaleY(.8)}#mec[data-s="4"] .mer{transform:scaleY(.42)}
#mec .vas{stroke-width:9}#mec[data-s="4"] .vas{stroke-width:24}
#mec .sw path{animation:sud 1.8s ease-in infinite}@keyframes sud{0%{transform:translateY(-4px)}100%{transform:translateY(10px)}}
#mec .dol{opacity:1}#mec[data-s="3"] .dol{opacity:.4}#mec[data-s="4"] .dol{opacity:.12}
#hig *{transition:opacity .7s,fill .7s,stroke-width .7s,transform .7s}
#hig .dan{opacity:0}#hig.sob .dan{opacity:1}#hig.sob .nor{opacity:.12}#hig.sob .hc{fill:#ff6b5e}#hig.sob .oxi{stroke-width:22}#hig.sob .con{stroke-width:14}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}.rev{opacity:1;transform:none}}
@media print{.top,.calc,.use,.gm,.play{display:none!important}.rev{opacity:1;transform:none}}
@media(max-width:640px){#mec text{font-size:18px}svg[viewBox="0 0 640 230"] text{font-size:24px}.des{overflow-x:auto}.des svg{width:560px;max-width:none}}

h2,h3,h4,h5,p{font-family:inherit}
.head .pill{width:64px;height:64px;border-radius:20px}.head .cl{margin:0}
.nav{margin-top:18px}.nav a{cursor:pointer;min-height:40px;display:flex;align-items:center}.nav a:hover{color:var(--ink)}
.g .gd.lg{font-size:15px;font-weight:700;line-height:1.35;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.grid.o8{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:900px){.grid.o8{grid-template-columns:repeat(2,minmax(0,1fr))}}
.aviso{display:flex;align-items:center;gap:14px;margin-top:34px;padding:15px 18px;border-radius:20px;background:color-mix(in srgb,var(--blue) 9%,var(--card));border:1px solid color-mix(in srgb,var(--blue) 25%,transparent);font-weight:700;font-size:16.5px;line-height:1.35}
.aviso i{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:#0071e3;color:#fff;flex:none}.aviso i svg{animation:baja 1.5s ease-in-out infinite}
@keyframes baja{0%,100%{transform:translateY(-3px)}50%{transform:translateY(4px)}}
.aviso small{display:block;font-weight:500;color:var(--ink2);font-size:14px}
.fl{background:var(--card);border:1px solid var(--line);border-radius:20px;margin-bottom:9px;box-shadow:var(--shadow);overflow:hidden}
.fl>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:13px;min-height:64px;padding:10px 16px;font-weight:700;font-size:17px;line-height:1.25}
.fl>summary .ic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:#fff;flex:none}
.fl>summary .de{margin-left:auto;display:flex;align-items:center;gap:5px;flex:none;padding:7px 11px 7px 13px;border-radius:12px;background:color-mix(in srgb,var(--blue) 10%,transparent);color:var(--blue);font-size:14px}
.fl>summary .de svg{transform:rotate(90deg);transition:transform .35s var(--spring)}.fl[open]>summary .de svg{transform:rotate(-90deg)}
.fl .de b:last-of-type{display:none}.fl[open] .de b:first-of-type{display:none}.fl[open] .de b:last-of-type{display:inline}
.fl>.ct{padding:4px 18px 20px;animation:inb .35s var(--ease)}.fl .ct>p:first-child{margin:0 0 14px;color:var(--ink2)}
.fl .ct ul.l:first-child{margin-top:4px}
.rt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:9px}@media(max-width:640px){.rt{grid-template-columns:1fr}}
.rt>div{padding:15px 17px;border-radius:20px;background:color-mix(in srgb,var(--red) 7%,var(--card));border:1px solid color-mix(in srgb,var(--red) 24%,transparent)}
.rt span{font-size:13.5px;font-weight:600;color:var(--ink2);display:block}.rt b{font-size:20px;line-height:1.25;color:var(--rt)}.rt small{display:block;font-size:13.5px;color:var(--ink2);margin-top:3px;line-height:1.4}
.fi{padding:0;font:inherit;color:var(--blue);font-weight:700;min-width:26px;min-height:24px}
.ref{padding-left:22px;margin:0;color:var(--ink2);font-size:14px}.ref li{margin-bottom:8px;overflow-wrap:anywhere}.ref li.on{color:var(--ink);font-weight:600}
[hidden]{display:none!important}
`;
let mo=null;
const monta=(host,m,f)=>{
const root=host.attachShadow({mode:'open'}),x=f.x||{},tx=x.tox||{},para=m.id==='paracetamol';
const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
const oscuro=()=>{const R=document.documentElement,v=R.dataset.niv?getComputedStyle(R):null;host.classList.toggle('dark',R.classList.contains('dark'));[['bg','bg'],['card','solid'],['ink','ink'],['ink2','ink2'],['line','line'],['ctrl','ctrl']].forEach(([a,b])=>v?host.style.setProperty('--'+a,v.getPropertyValue('--'+b)):host.style.removeProperty('--'+a))};oscuro();mo&&mo.disconnect();mo=new MutationObserver(oscuro);mo.observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});
const alto=()=>{const e=document.elementFromPoint(innerWidth/2,4);let b=0;for(let q=e;q;q=q.parentElement){const p=getComputedStyle(q).position;if(p==='fixed'||p==='sticky')b=Math.max(b,q.getBoundingClientRect().bottom)}return (b<innerHeight/3?b:0)+64};

const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IC={pill:'<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-40 12 12)"/><path d="m9.2 8.6 6.2 6.8"/>',warn:'<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>',adulto:'<circle cx="12" cy="6" r="3"/><path d="M6 21v-6a6 6 0 0 1 12 0v6"/>',nino:'<circle cx="12" cy="7" r="3.5"/><path d="M7 21v-4a5 5 0 0 1 10 0v4"/><path d="M10 7h.01M14 7h.01"/>',emb:'<circle cx="11" cy="4.5" r="2.5"/><path d="M9 21v-6l-1-5a3 3 0 0 1 6 0 4 4 0 0 1 1 7v4"/>',lac:'<path d="M9 3h6M10 3v3l-2 3v11a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V9l-2-3V3"/><path d="M8 13h8"/>',mayor:'<circle cx="11" cy="5" r="2.5"/><path d="M9 21l1-7-2-3 3-3 2 4h3M16 12v9"/>',rinon:'<path d="M8 3c-3 0-5 3-5 7s2 7 5 7c2 0 3-2 3-4V7c0-2-1-4-3-4zM16 3c3 0 5 3 5 7s-2 7-5 7c-2 0-3-2-3-4V7c0-2 1-4 3-4z"/>',higado:'<path d="M3 9c0-3 3-5 7-5h7c3 0 4 2 4 4 0 5-6 11-11 11-3 0-4-2-4-4 0-2-3-2-3-6z"/>',dm:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M12 11v6M9 14h6"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',ch:'<path d="m9 6 6 6-6 6"/>',ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',play:'<path d="M8 5v14l11-7z"/>',ci:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',ea:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',int:'<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/>',mec:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',com:'<path d="M4 7h16v12H4z"/><path d="M9 7V5h6v2"/>',shield:'<path d="M12 2 3 6v6c0 5 3.8 9.4 9 10 5.2-.6 9-5 9-10V6l-9-4z"/>',abajo:'<path d="M12 4v15M6 13l6 6 6-6"/>',ojo:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',msj:'<path d="M4 5h16v11H9l-5 4V5z"/>',lab:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',sol:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',luna:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',google:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'};
const ic=(n,s=20,w=1.9)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const TERMS=['nomograma de Rumack-Matthew','Rumack-Matthew','razón internacional normalizada','síndrome de Stevens-Johnson','Stevens-Johnson','necrólisis epidérmica tóxica','N-acetilcisteína','transaminasas','acidosis piroglutámica','glutatión'];
const TRX=new RegExp('('+TERMS.map(t=>t.replace(/-/g,'\\-')).join('|')+')','gi');
const hl=s=>esc(s).replace(TRX,t=>`<mark class="k" tabindex="0" role="button" data-q="${esc(t)}">${t}</mark>`);
const ul=a=>`<ul class="l">${arr(a).map(s=>`<li>${hl(s)}</li>`).join('')}</ul>`;

/* fuentes */
const FDAIV='Administración de Alimentos y Medicamentos de Estados Unidos. Acetaminophen injection (Baxter): información para prescribir, revisión de mayo de 2024 (secciones 2, 4 a 8 y 12).';
const API='Agencia Española de Medicamentos y Productos Sanitarios. Apiretal 100 mg/ml solución oral: ficha técnica, registro 49302 (secciones 4.2 a 4.9, 5.1 y 5.2). cima.aemps.es';
const TEMP='Tempire solución (paracetamol 100 mg por mililitro), registro sanitario 75066 SSA VI: información para prescribir publicada en PLM México (marcada ahí como información no actualizada). medicamentosplm.com';
const FUENTES=[...(para?[FDAIV,API,TEMP]:[]),...arr(x.fx),...arr(f.fuente)].filter((s,i,a)=>a.indexOf(s)===i);
const AAP=arr(f.fuente).find(s=>/Pediatrics/.test(s)),FICHA=arr(f.fuente);
const F=(...a)=>a.map(s=>`<button class="fi" data-fu="${FUENTES.indexOf(s)}" aria-label="Ver fuente ${FUENTES.indexOf(s)+1}">[${FUENTES.indexOf(s)+1}]</button>`).join("");
const src=(...a)=>`<p class="src">Fuente: ${F(...a)}</p>`;

/* dosis por grupo */
const ADU='650–1,000 mg/dosis';
const GR=para?[
['a','Adultos','adulto','#0071e3',ADU,['Adultos y adolescentes de 50 kg o más: 1,000 mg cada 6 horas o 650 mg cada 4 horas','Máximo 1,000 mg por toma y 4,000 mg al día, contando todas las vías y todos los productos con paracetamol','Al menos 4 horas entre tomas','Menos de 50 kg: 15 mg/kg cada 6 horas o 12.5 mg/kg cada 4 horas; máximo 75 mg/kg al día (hasta 3,750 mg)','La ficha técnica española usa un tope más bajo en adultos: 3,000 mg al día'],[FDAIV,API]],
['p','Niños','nino','#5e5ce6','10–15 mg/kg/dosis',['De 2 a 12 años','Vía oral: 10–15 mg/kg cada 4 a 6 horas','Vía intravenosa: 15 mg/kg cada 6 horas o 12.5 mg/kg cada 4 horas','Máximo 75 mg/kg al día; al menos 4 horas entre tomas'],[AAP,FDAIV]],
['lt','Lactantes','nino','#af52de','15 mg/kg/dosis',['De 29 días a 2 años, vía intravenosa: 15 mg/kg cada 6 horas','Máximo 60 mg/kg al día; al menos 6 horas entre tomas'],[FDAIV]],
['rn','Recién nacidos','nino','#d97f00','12.5 mg/kg/dosis',['Hasta 28 días de vida, incluidos los prematuros nacidos con 32 semanas de gestación o más; vía intravenosa: 12.5 mg/kg cada 6 horas','Máximo 50 mg/kg al día; al menos 6 horas entre tomas'],[FDAIV]],
['e','Embarazada','emb','#ff2d55',ADU,['La etiqueta no da una dosis distinta en el embarazo: se usa la de adulto',...arr(f.emb),'Los estudios sobre el neurodesarrollo de niños expuestos en el útero no son concluyentes','Riesgo en el embarazo según el cuadro básico: categoría '+x.cat],[FDAIV,API,...FICHA]],
['r','Enfermedad renal crónica','rinon','#1b8ea6','La fuente no lo especifica',['La etiqueta inyectable no da cifra: con depuración de creatinina de 30 o menos indica intervalo más largo y menor dosis total al día','Tempire (vía oral) sí da intervalos: cada 4 horas si la insuficiencia renal es leve, cada 6 si es moderada y cada 8 si es grave'],[FDAIV,TEMP]],
['l','Lactancia','lac','#d97f00',ADU,[...arr(f.lac),'La fuente no da una dosis distinta: se usa la de adulto'],[...FICHA]],
['m','Adulto mayor','mayor','#7a7a80',ADU,[...arr(x.mayor),'Se usa la dosis de adulto'],[FDAIV]],
['h','Insuficiencia hepática','higado','#a2845e','Contraindicado si es grave',arr(x.hep),[FDAIV]],
['d','Diabetes','dm','#1fa34a',ADU,['La fuente no indica un ajuste específico para pacientes con diabetes; se usa la dosis del adulto'],[FDAIV]]]:grupos(m,f);
/* cuerpo humano compartido */
const cuerpo=(id,extra='')=>`<svg id="${id}" viewBox="0 0 240 350" role="img" aria-label="Cuerpo humano con sus órganos"><defs>
<linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--piel)"/><stop offset="1" stop-color="var(--piel2)"/></linearGradient>
<radialGradient id="${id}h" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#d9795f"/><stop offset="1" stop-color="#8c3324"/></radialGradient>
<radialGradient id="${id}e" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#ffc2a8"/><stop offset="1" stop-color="#d97a5c"/></radialGradient>
<radialGradient id="${id}r" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e2838f"/><stop offset="1" stop-color="#98334a"/></radialGradient>
<radialGradient id="${id}c" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffd3d8"/><stop offset="1" stop-color="#e08d9c"/></radialGradient>
<clipPath id="${id}k"><rect width="240" height="350"/></clipPath></defs><g clip-path="url(#${id}k)">
<g class="org" data-o="piel"><path d="M104 78C104 96 96 101 74 107 48 114 40 132 38 160L26 262C25 276 40 278 43 264L58 172C62 220 64 250 60 290 58 320 60 340 62 360H178C180 340 182 320 180 290 176 250 178 220 182 172L197 264C200 278 215 276 214 262L202 160C200 132 192 114 166 107 144 101 136 96 136 78Z" fill="url(#${id}p)"/><path d="M120 8C98 8 88 26 89 48 90 70 104 88 120 88S150 70 151 48C152 26 142 8 120 8Z" fill="url(#${id}p)"/></g>
<g class="org" data-o="cerebro"><path d="M96 44C93 28 104 16 120 16S147 28 144 44C142 54 132 54 120 54S98 54 96 44Z" fill="url(#${id}c)"/><path d="M120 17V54M103 31q7-6 9 2M103 44q8-4 11 1M137 31q-7-6-9 2M137 44q-8-4-11 1" fill="none" stroke="#b9586c" stroke-width="1.5" stroke-linecap="round"/></g>
<g class="org" data-o="pulmon"><path d="M111 118C94 112 78 134 76 164 75 172 82 173 90 169 100 164 111 166 111 158Z" fill="#f0a3ae"/><path d="M129 118C146 112 162 134 164 164 165 172 158 173 150 169 145 166 141 165 137 164 133 163 129 162 129 158Z" fill="#f0a3ae"/><path d="M120 92V116L110 126M120 116L130 126" fill="none" stroke="#b8c4d2" stroke-width="5" stroke-linecap="round"/></g>
<g class="org" data-o="corazon"><path d="M121 142C128 134 142 138 141 150 140 162 130 170 124 174 116 166 111 158 113 149 114 142 118 140 121 142Z" fill="#cf3340"/><path d="M122 142v-9M127 140l4-8" stroke="#cf3340" stroke-width="4" stroke-linecap="round"/><path d="M118 148q3-5 7-2" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/></g>
<g class="org" data-o="rinon"><path d="M84 226c-10 0-14 10-13 19s8 16 15 14c6-2 3-9 2-14s6-19-4-19zM156 226c10 0 14 10 13 19s-8 16-15 14c-6-2-3-9-2-14s-6-19 4-19z" fill="url(#${id}r)"/><path d="M89 246Q104 280 116 300M151 246Q136 280 124 300" fill="none" stroke="#d8b25a" stroke-width="2.5"/><ellipse cx="120" cy="306" rx="15" ry="10" fill="#e9c46a"/></g>
<g class="org" data-o="intestino"><path d="M96 246h44q8 0 8 7t-8 7H102q-8 0-8 7t8 7h36q8 0 8 7t-8 7H112" fill="none" stroke="#eba58c" stroke-width="10" stroke-linecap="round"/></g>
<g class="org" data-o="estomago"><path d="M120 92V176" stroke="#e0967e" stroke-width="4" fill="none"/><path d="M120 176C126 188 132 186 146 182 164 180 170 194 164 210 158 226 138 230 124 226 116 224 118 214 126 213 136 212 134 196 120 182Z" fill="url(#${id}e)"/></g>
<g class="org" data-o="higado"><path d="M70 196C70 178 94 172 122 178 138 181 146 186 141 193 128 206 108 224 86 224 72 224 70 211 70 196Z" fill="url(#${id}h)"/><path d="M112 179q-2 14 2 28" stroke="#6e2418" stroke-width="1.6" fill="none"/><path d="M80 190q10-8 24-7" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round" fill="none"/></g>
${extra}</g></svg>`;

/* contenido con fuente */
const MEC=[['Aparecen la fiebre y el dolor','Las prostaglandinas (puntos rojos) suben el «termostato» del hipotálamo y vuelven más sensibles las vías del dolor.'],
['El paracetamol llega al cerebro','Viaja por la sangre (puntos verdes) y cruza hacia el sistema nervioso central, donde está su acción principal.'],
['Baja la producción de prostaglandinas','Inhibe su síntesis sobre todo en el cerebro. La señal de dolor se debilita y el termostato del hipotálamo baja.'],
['El cuerpo suelta el calor','Los vasos de la piel se dilatan, aumenta el sudor y baja la temperatura.']];
const REC=para?[['Se absorbe','Vía oral: se aprovecha de 75 a 85 % de la dosis. La mayor concentración en sangre llega entre 30 minutos y 2 horas. Vía intravenosa: al terminar la infusión de 15 minutos.',['estomago','intestino'],'M120 66V176Q134 214 146 214 132 232 100 246H144Q148 260 100 267H140'],
['Primer paso por el hígado','Antes de circular por todo el cuerpo pasa por el hígado, que retiene una parte de la dosis oral.',['higado'],'M140 267Q104 262 104 230 100 210 92 202'],
['Se reparte','Llega a casi todos los tejidos, menos a la grasa. Solo de 10 a 25 % viaja unido a proteínas. Cruza la placenta y llega al cerebro.',['corazon','cerebro'],'M92 202Q118 188 122 158 120 110 120 40'],
['Se metaboliza y se elimina','El hígado metaboliza 90 a 95 %. Más de 90 % sale por la orina en 24 horas; menos de 5 % sale sin cambios.',['higado','rinon'],'M120 40Q124 130 100 200 76 214 86 244 104 280 120 304']]:recorrido(f);
const ORG=para?{
higado:['Hígado','Transaminasas altas: raras. Daño hepático con ictericia: muy raro a dosis habituales; con sobredosis puede llegar a insuficiencia hepática y muerte.','Náusea, vómito, falta de apetito, dolor abdominal, ictericia. Puede tardar de 48 a 72 horas en notarse.','No pasar el máximo diario, sumando todos los productos. Ante sobredosis, atención hospitalaria aunque no haya síntomas; ver Intoxicación.','Raro o muy raro',[API,FDAIV]],
piel:['Piel','Reacciones cutáneas graves: síndrome de Stevens-Johnson, necrólisis epidérmica tóxica y pustulosis exantemática generalizada aguda. Pueden ser mortales.','Exantema, ampollas, comezón o ronchas.','Suspender a la primera aparición de exantema o de cualquier dato de hipersensibilidad.','Muy raro',[FDAIV,API]],
pulmon:['Vías respiratorias y alergia','Hipersensibilidad, desde urticaria hasta anafilaxia. En asmáticos sensibles al ácido acetilsalicílico puede haber broncoespasmo leve (5 % de los ensayados).','Hinchazón de cara, boca o garganta, dificultad para respirar, ronchas.','Suspender de inmediato; la anafilaxia es una urgencia. No volver a usarlo si hay alergia al paracetamol.','Muy raro',[FDAIV,API]],
rinon:['Riñón','Efectos adversos renales y orina turbia sin infección. En sobredosis: necrosis tubular e insuficiencia renal aguda.','Orina turbia u orinar menos.','En insuficiencia renal grave, intervalo más largo y menor dosis total al día.','Muy raro',[API,FDAIV]],
corazon:['Sangre y circulación','Hipotensión: rara. Baja de plaquetas, leucocitos o neutrófilos y anemia hemolítica: muy raras.','Mareo por presión baja; sangrado, infecciones o palidez si se afectan las células de la sangre.','La fuente no detalla una conducta. Pide reevaluar el tratamiento si aparecen otros síntomas.','Raro o muy raro',[API]],
estomago:['Estómago','Náusea y vómito: los más reportados por vía intravenosa, poco más que con placebo. En niños también estreñimiento.','Náusea o vómito poco después de la dosis.','Si también hay dolor abdominal o ictericia, pensar en daño hepático y preguntar por todas las dosis tomadas.','Frecuente por vía intravenosa',[FDAIV,API]]}:organos(f);
const PLAC=[['Náusea',34,31],['Vómito',15,11],['Cefalea',10,9],['Insomnio',7,5]];
const INT=[
['Warfarina y acenocumarol','Con uso diario prolongado de 4,000 mg al día puede subir la razón internacional normalizada.','Dosis y duración lo más bajas posible, y medir la razón internacional normalizada con más frecuencia.',[FDAIV,API]],
['Alcohol','El consumo excesivo aumenta el riesgo de daño hepático.','Usar con precaución en alcoholismo y no pasar el máximo diario.',[API,FDAIV]],
['Fenitoína, fenobarbital, primidona','Bajan el efecto del paracetamol y aumentan el daño hepático en sobredosis.','Evitar dosis elevadas de paracetamol.',[API]],
['Rifampicina','Acelera el metabolismo y forma más productos tóxicos para el hígado.','Evitar dosis elevadas de paracetamol.',[API]],
['Isoniazida','Frena la eliminación del paracetamol: puede aumentar su efecto y su toxicidad.','La fuente no da un ajuste. Respetar el máximo diario.',[API]],
['Flucloxacilina','Se asocia a acidosis piroglutámica, sobre todo en desnutrición, sepsis o insuficiencia renal grave.','Usar juntas con precaución. Si se sospecha acidosis, suspender el paracetamol y vigilar de cerca.',[API]],
['Metoclopramida y domperidona','Aumentan la absorción del paracetamol.','La fuente no indica ajuste.',[API]],
['Colestiramina y anticolinérgicos','Disminuyen la absorción: puede hacer menos efecto.','La fuente no indica ajuste.',[API]],
['Lamotrigina','El paracetamol puede bajar su concentración y su efecto.','La fuente no indica ajuste.',[API]],
['Cloranfenicol y zidovudina','Puede aumentar la toxicidad de cloranfenicol. Con zidovudina hay casos aislados de neutropenia y daño hepático.','La fuente no indica ajuste.',[API]]];

const concDe=l=>{const r=/(\d+(?:\.\d+)?)\s*(mg|g)\s*\/\s*(\d+(?:\.\d+)?)?\s*mL/i.exec(l||'');return r?[parseFloat(r[1])*(r[2].toLowerCase()==='g'?1000:1),r[3]?parseFloat(r[3]):1]:null};
const cb=(arr(x.pres).find(p=>/^0\d0\./.test(p[3]))||[])[3];
const pasos=(L,id)=>`<div class="stp" id="${id}">${L.map((s,i)=>`<button data-i="${i}" class="${i?'':'on'}" aria-pressed="${!i}"><i>${i+1}</i><span><b>${s[0]}</b><span>${hl(s[1])}</span></span></button>`).join('')}</div><button class="btn play" data-play="${id}">${ic('play',17)}Ver animación completa</button>`;
const puntos=(L,c)=>L.map(([a,b],i)=>`<circle cx="${a}" cy="${b}" r="4.5" fill="${c}" style="animation-delay:-${i*.27}s"/>`).join('');


const varias=t=>/\d (?:o|y) \d+(?:\.\d+)? mg en|%.*%/.test(t),elem=p=>/([\d.]+) mg de hierro elemental por mililitro/.exec(p);
const PR=x.pres?x.pres.map(p=>varias(p[1])?[...p.slice(0,5),'']:p):arr(f.pres).map(p=>{const e=elem(p),c=varias(p)?null:e?[+e[1],1]:concDe(p.replace(/ en (\d+(?:\.\d+)?) mililitros/i,'/$1 mL').replace(/ (en|por) (1 )?mililitro/i,'/1 mL').replace(/ miligramos/g,' mg'));return [adivina(p),p,e?'La calculadora usa el hierro elemental: '+e[1]+' mg por mililitro':'','Etiqueta de referencia','ap',c?`${c[0]} mg/${c[1]} mL`:'']});
const hayC=PR.some(p=>concDe(p[5])),hayG=!!f.solo||PR.some(p=>p[0]==='got'&&/oral/i.test(f.via)),FX=[...new Set([...arr(x.fx)])].length?arr(x.fx):arr(f.fuente);
const uniDef=UDEF(m);let uni=uniDef;
const fila=(t,i,c,h,id)=>`<details class="fl" ${id?`id="${id}"`:''}><summary><span class="ic" style="background:${c}">${ic(i,20,2)}</span><span>${t}</span><span class="de"><b>Desplegar</b><b>Cerrar</b>${ic('ch',16,2.4)}</span></summary><div class="ct">${h}</div></details>`;
const html=`
<div class="head"><div class="pill">${ic('pill',32,2)}</div><div><p class="cl">${esc(f.clase)}</p>
<div class="tags">${arr(f.comercial).join(', ').split(/[,;]\s*/).filter(Boolean).slice(0,5).map(s=>`<span>${esc(s.replace(/^[a-záéíóú ]+:\s*/i,''))}</span>`).join('')}${cb?`<span class="cb">Cuadro básico ${esc(cb)}</span>`:''}<span>Vía ${esc(para?'oral, rectal e intravenosa':f.via)}</span></div></div></div>
<div class="uso"><b>Para qué se usa</b>${arr(f.indic).map(s=>`<span>${esc(s)}</span>`).join('')}</div>
${f.alerta?`<div class="alert">${ic('warn',22)}<span>${hl(f.alerta)}</span></div>`:''}
<nav class="nav" id="nav" aria-label="Partes de la ficha"><a data-ir="dosis" role="button" tabindex="0">Dosis</a><a data-ir="presentaciones" role="button" tabindex="0">Presentaciones y calculadora</a><a data-ir="farmacologia" role="button" tabindex="0">Farmacología</a><a data-ir="seguridad" role="button" tabindex="0">Seguridad</a><a data-ir="intoxicacion" role="button" tabindex="0">Intoxicación</a></nav>
<section id="dosis"><div class="sh"><span class="n">1</span><div><h2>Dosis por grupo</h2><p>Toca una tarjeta para ver el detalle completo y la fuente.</p></div></div>
<div class="grid ${para?'':'o8'}">${GR.map(([g,t,i,c,d,,,lg],k)=>`<button class="g ${k?'':'main'} ${/fuente no/.test(d)?'nd':''}" data-g="${g}"><span class="gi" style="background:${c}">${ic(i,19)}</span><span class="gt">${t}</span><span class="gd ${lg?'lg':''}">${esc(d)}</span><span class="gm">Ver detalle ${ic('ch',14,2.4)}</span></button>`).join('')}</div></section>
<section id="presentaciones"><div class="sh"><span class="n">2</span><div><h2>Presentaciones y calculadora</h2><p>${hayC?'Toca una presentación líquida para pasar su concentración a la calculadora.':'Escribe tú la concentración que diga la etiqueta.'}</p></div></div>
<div class="pc"><div class="pres">${PR.map(([a,t,s,cl,gs,lab],k)=>{const c=concDe(lab);return `<div class="p" data-k="${k}"><div class="art">${(ART[a]||ART.tab)(lab)}</div><b>${esc(para&&a==='got'?t.replace('Solución oral, ','Gotas, '):t)}</b>${s?`<small>${esc(s)}</small>`:''}<em class="${/^0\d0\./.test(cl)?'cb':''}">${/^0\d0\./.test(cl)?'Cuadro básico ':''}${esc(cl)}</em>${c?`<button class="use" data-a="${a}" data-cm="${c[0]}" data-cv="${c[1]}">Usar en la calculadora</button>`:''}</div>`}).join('')}</div>
<div class="card calc" id="calc"><h3>${ic('calc',22)}Calculadora de dosis</h3>
<div class="fs">
${para?`<div class="f all" data-f="ed"><span class="lb" id="lbE">Edad (para comparar con el máximo que le toca)</span><div class="chips" id="ed" role="group" aria-labelledby="lbE">${[['rn','Hasta 28 días'],['lt','29 días a 2 años'],['p','2 a 12 años'],['a','13 años o más']].map(e=>`<button data-e="${e[0]}" aria-pressed="false">${e[1]}</button>`).join('')}</div></div>`:''}
<div class="f all"><span class="lb" id="lbU">La dosis está en</span><div class="chips" id="un" role="group" aria-labelledby="lbU">${UNI.map(u=>`<button data-un="${u}" class="${u===uni?'on':''}" aria-pressed="${u===uni}">${u==='mg'?'miligramos':u}</button>`).join('')}</div></div>
<div class="f" data-f="w"><label for="w">Peso</label><div class="u"><input id="w" inputmode="decimal" autocomplete="off" placeholder="0"><span>kilos</span></div></div>
<div class="f" data-f="h"><label for="h">Cada cuántas horas</label><div class="u"><input id="h" inputmode="decimal" autocomplete="off" placeholder="0"><span>horas</span></div></div>
<div class="f all" data-f="d"><label for="d">Dosis</label><div class="u"><input id="d" inputmode="decimal" autocomplete="off" placeholder="0"><span class="uk">${uni} por kilo</span></div><div class="seg"><button class="on" data-md="t" aria-pressed="true">por toma</button><button data-md="d" aria-pressed="false">al día</button></div></div>
<div class="f" data-f="cm"><label for="cm">Concentración</label><div class="u"><input id="cm" inputmode="decimal" autocomplete="off" placeholder="0"><span class="ue">${uni} en</span></div></div>
<div class="f" data-f="cv"><label for="cv">Volumen</label><div class="u"><input id="cv" inputmode="decimal" autocomplete="off" placeholder="0"><span>mililitros</span></div></div>
<div class="f all gts" id="gts" data-f="gm" ${hayG?"":"hidden"}><span class="lb" id="lbG">Si es en gotas: ¿de qué producto?</span><div class="chips" id="gp" role="group" aria-labelledby="lbG">${para?'<button data-gm="20" aria-pressed="false">Tempire</button><button data-gm="25" aria-pressed="false">Apiretal (España)</button>':''}<button data-gm="0" aria-pressed="false">${para?'Otro':'Escribir el dato de la etiqueta'}</button></div>
<div class="u"><input id="gm" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Gotas por mililitro"><span>gotas por mililitro</span></div>
<p class="hint" id="gn">El número de gotas cambia con cada gotero. ${para?"Si es otro producto, escribe":"Escribe"} el que diga su etiqueta; si no lo dice, déjalo vacío y mide en mililitros. ${para?F(TEMP,API):''}</p></div></div>
<div class="cbtn"><button class="btn blue" id="go">${ic('calc',20)}<span>Calcular</span></button><button class="btn" id="rs">${ic('reset',18)}Reiniciar</button></div>
<div class="res" id="res"><svg width="56" height="150" viewBox="0 0 78 170" aria-hidden="true" style="color:var(--ink2)"><rect x="27" y="2" width="16" height="10" rx="3" fill="currentColor" opacity=".35"/><rect x="33" y="12" width="4" height="22" fill="currentColor" opacity=".35"/><rect x="15" y="34" width="40" height="110" rx="8" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".6"/><rect id="liq" x="17.5" y="142" width="35" height="0" rx="5" fill="#4aa3ff"/><path d="M31 144h8v14h-8z" fill="currentColor" opacity=".35"/><path d="M34 158h2v10h-2z" fill="currentColor" opacity=".55"/><path d="M15 56h9M15 78h9M15 100h9M15 122h9" stroke="currentColor" stroke-width="1.2" opacity=".45"/></svg>
<div aria-live="polite"><div class="k">Por toma</div><div class="v" id="r1">—</div><div class="v2" id="rg"></div><div class="gotas" id="gg" aria-hidden="true"></div><div class="k" style="margin-top:8px">En un día</div><div class="d" id="r2">—</div><div class="meter"><i id="mt"></i></div><div class="k" id="r3">Llena los datos y toca Calcular</div></div></div>
<div class="warn" id="wn" role="alert"></div><ol class="pasos" id="ps"></ol>
${para?`<details class="refs"><summary>${ic('ch',14,2.4)}Topes que usa la calculadora</summary><ul class="l"><li>Hasta 28 días: 12.5 mg/kg por toma, 50 mg/kg al día, cada 6 horas o más</li><li>29 días a 2 años: 15 mg/kg por toma, 60 mg/kg al día, cada 6 horas o más</li><li>2 a 12 años, o 13 años o más con menos de 50 kg: 15 mg/kg por toma (hasta 750 mg), 75 mg/kg al día (hasta 3,750 mg), cada 4 horas o más</li><li>13 años o más con 50 kg o más: 1,000 mg por toma, 4,000 mg al día, cada 4 horas o más</li></ul>${src(FDAIV)}<p class="hint">Son los topes de la etiqueta intravenosa; el máximo diario cuenta todas las vías. Las gotas se redondean hacia abajo para no pasar la dosis.</p></details>`:refGen(f)}
<p class="hint">Tú llenas todo. La calculadora solo hace la cuenta y la compara con los topes; la decisión es clínica.</p></div></div></section>
<div class="aviso"><i>${ic('abajo',22,2.4)}</i><span>Desliza y toca un tema para desplegar más información<small>Al abrir un tema, el anterior se cierra solo.</small></span></div>
<section id="farmacologia"><div class="sh"><span class="n">3</span><div><h2>Farmacología</h2></div></div>
${para?`${fila('Mecanismo de acción','mec','#1fa34a',`<p>Cómo quita la fiebre y el dolor.</p><div class="duo"><div class="lam"><svg id="mec" data-s="1" viewBox="0 0 520 300" role="img" aria-label="Cabeza con el hipotálamo, termómetro y vasos de la piel">
<defs><linearGradient id="mp" x1="0" y1="0" x2="1" y2="1"><stop stop-color="var(--piel)"/><stop offset="1" stop-color="var(--piel2)"/></linearGradient><radialGradient id="mb" cx=".35" cy=".25" r=".9"><stop stop-color="#ffd9dd"/><stop offset="1" stop-color="#e494a2"/></radialGradient></defs>
<path d="M70 300C72 250 62 235 46 210 22 172 22 110 56 72 88 36 150 28 190 58 214 76 220 102 220 122 220 132 238 150 240 160 241 167 228 168 226 172 224 178 230 182 228 188 227 193 222 194 223 199 226 214 216 224 198 224 182 224 172 228 170 244 169 258 172 272 176 300Z" fill="url(#mp)"/>
<path d="M122 150C126 190 118 240 118 300" stroke="#eab2ba" stroke-width="16" fill="none"/><ellipse cx="92" cy="160" rx="27" ry="17" fill="#d98795"/>
<path d="M62 126C56 94 88 64 124 60 164 56 200 80 202 112 203 134 188 146 166 146 150 146 140 154 120 156 90 160 66 152 62 126Z" fill="url(#mb)"/>
<path d="M78 112q14-14 28 0t28-2M90 86q16-12 28 2t30-6M130 122q16-12 30 0t28-6M152 90q14-10 28 6M76 134q18-10 34 2" fill="none" stroke="#c56a7c" stroke-width="2.6" stroke-linecap="round"/>
<path d="M150 300C152 250 142 200 148 154" stroke="#e5484d" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>
<path class="dol" d="M118 292l-7-14h12l-8-14h12l-8-14" fill="none" stroke="#ff9f0a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
<circle class="hip" cx="146" cy="141" r="11" stroke="#fff" stroke-width="2.5"/>
<g class="pg">${puntos([[124,132],[136,118],[158,120],[172,132],[166,152],[128,150],[112,120],[150,106]],'#ff3b30')}</g>
<g class="fa">${[0,1,2,3,4,5].map(i=>`<circle r="5" fill="#1fa34a" stroke="#fff" stroke-width="1.5">${quieto?`<animate attributeName="r" values="5"/>`:''}<animateMotion dur="2.4s" begin="-${i*.4}s" repeatCount="indefinite" path="M150 300C152 250 142 200 148 154"/></circle>`).join('')}</g>
<path d="M157 137L236 96" stroke="var(--ink2)" stroke-width="1.5"/><text x="238" y="92" font-size="14" font-weight="700">Hipotálamo</text>
<rect x="298" y="118" width="24" height="120" rx="12" fill="var(--card)" stroke="var(--ink2)" stroke-width="2"/><circle cx="310" cy="244" r="19" fill="#ff3b30" stroke="var(--ink2)" stroke-width="2"/><rect class="mer" x="304" y="130" width="12" height="104" rx="5" fill="#ff3b30"/><text x="310" y="284" text-anchor="middle" font-size="14" font-weight="700">Temperatura</text>
<g transform="translate(362 0)"><rect y="150" width="142" height="16" rx="6" fill="#f2c3a4"/><rect y="164" width="142" height="80" rx="8" fill="#f7d9c6"/><path class="vas" d="M4 210Q36 186 70 210T138 208" fill="none" stroke="#e5484d" stroke-linecap="round"/><g class="sw" fill="#4aa3ff">${[22,58,94,126].map((a,i)=>`<path style="animation-delay:-${i*.45}s" d="M${a} 126c5 7 6 9 6 12a6 6 0 0 1-12 0c0-3 1-5 6-12z"/>`).join('')}</g><g class="he" fill="none" stroke="#ff9f0a" stroke-width="4" stroke-linecap="round">${[36,72,108].map(a=>`<path d="M${a} 112q-9-10 0-20t0-20"/>`).join('')}</g><text x="71" y="284" text-anchor="middle" font-size="14" font-weight="700">Piel y vasos</text></g></svg></div>
<div>${pasos(MEC,'sM')}</div></div><p class="hint">El mecanismo exacto no está totalmente establecido. Casi no desinflama en los tejidos, por eso no sustituye a un antiinflamatorio.</p>${src(API,FDAIV,x.fx[0])}`)}${fila('Recorrido por el cuerpo','pill','#0071e3',`<p>Desde que lo toma hasta que lo elimina.</p><div class="duo cu"><div class="lam">${cuerpo('cuerpoR','<path id="ruta" fill="none" stroke="#0a84ff" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round"/><circle id="bola" r="7" fill="#0a84ff" stroke="#fff" stroke-width="2.5"/>')}</div><div>${pasos(REC,'sR')}</div></div>
<div class="dts"><div><b>75–85 %</b><span>se aprovecha por vía oral</span></div><div><b>1.5 a 3 horas</b><span>vida media en adultos</span></div><div><b>4 a 5 horas</b><span>vida media en recién nacidos de más de 32 semanas</span></div><div><b>10–25 %</b><span>unido a proteínas</span></div></div>${src(API,FDAIV,TEMP)}`)}${fila('Curva de efecto por vía oral','ea','#5e5ce6',`<p>Desliza para ver qué pasa a cada hora.</p><div class="lam"><svg viewBox="0 0 640 230" role="img" aria-label="Efecto: empieza cerca de los 30 minutos, máximo de 1 a 3 horas, dura de 3 a 4 horas"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0a84ff" stop-opacity=".45"/><stop offset="1" stop-color="#0a84ff" stop-opacity="0"/></linearGradient></defs>
<rect x="140" y="22" width="200" height="164" rx="10" fill="#34c759" opacity=".14"/><text x="240" y="42" text-anchor="middle" font-size="15" font-weight="700">Efecto máximo</text><path id="cvA" fill="url(#cg)"/><path id="cvL" fill="none" stroke="#0a84ff" stroke-width="4.5" stroke-linecap="round"/><path d="M40 186H610" stroke="var(--ink2)" stroke-width="1.5"/>${[0,1,2,3,4,5].map(h=>`<text x="${40+h*100}" y="210" text-anchor="middle" font-size="15" style="fill:var(--ink2)">${h} h</text>`).join('')}<path id="cl" d="M0 52V186" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/><circle id="cp" r="9" fill="#0a84ff" stroke="#fff" stroke-width="3"/></svg></div>
<input type="range" id="hr" min="0" max="5" step="0.1" value="0" aria-label="Horas después de la toma"><div class="lee" id="hl" aria-live="polite"></div><p class="hint">Es un esquema de los tiempos que da la fuente, no una medición. El efecto cambia con la presentación y con cada paciente.</p>${src(API,TEMP)}`)}${fila('Por qué puede dañar el hígado','higado','#a2543f',`<p>Compara lo que pasa con cada dosis.</p><div class="seg" style="margin:0 0 12px"><button class="on" data-hg="0" aria-pressed="true">Dosis habitual</button><button data-hg="1" aria-pressed="false">Sobredosis</button></div>
<div class="lam des"><svg id="hig" viewBox="0 0 640 270" role="img" aria-label="Metabolismo del paracetamol en el hígado"><rect x="16" y="104" width="126" height="52" rx="16" fill="#1fa34a"/><text x="79" y="136" text-anchor="middle" font-size="16" font-weight="800" style="fill:#fff">Paracetamol</text>
<path class="con" d="M146 118C200 118 196 60 256 60" fill="none" stroke="#34c759" stroke-width="16" stroke-linecap="round" opacity=".7"/><path class="oxi" d="M146 146C200 146 196 200 256 200" fill="none" stroke="#ff9f0a" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<rect x="262" y="34" width="180" height="52" rx="16" fill="var(--card)" stroke="#34c759" stroke-width="2.5"/><text x="352" y="56" text-anchor="middle" font-size="14" font-weight="700">Glucurónido y sulfato</text><text x="352" y="75" text-anchor="middle" font-size="13" style="fill:var(--ink2)">vía principal</text><path d="M446 60H490" stroke="#34c759" stroke-width="5" stroke-linecap="round"/><text x="498" y="65" font-size="15" font-weight="700">Sale por la orina</text>
<rect x="262" y="174" width="130" height="52" rx="16" fill="var(--card)" stroke="#ff9f0a" stroke-width="2.5"/><text x="327" y="196" text-anchor="middle" font-size="14" font-weight="700">Producto tóxico</text><text x="327" y="215" text-anchor="middle" font-size="12.5" style="fill:var(--ink2)">por CYP2E1</text>
<g class="nor">${[0,1,2,3,4,5].map(i=>`<circle cx="${420+i%3*22}" cy="${189+(i>2?22:0)}" r="8.5" fill="#0a84ff"/>`).join('')}</g><text x="442" y="248" text-anchor="middle" font-size="14" font-weight="700">Glutatión</text><text class="dan" x="442" y="205" text-anchor="middle" font-size="14" font-weight="800" style="fill:var(--rt)">agotado</text>
<g>${[[530,172],[566,172],[602,172],[548,200],[584,200],[530,228],[566,228],[602,228]].map(([a,b])=>`<path class="hc" d="M${a} ${b-16}l15 8v16l-15 8-15-8v-16z" fill="#c9826f" stroke="var(--card)" stroke-width="2"/><circle cx="${a}" cy="${b}" r="4" fill="#5e2418"/>`).join('')}</g><text x="566" y="262" text-anchor="middle" font-size="14" font-weight="700">Células del hígado</text></svg></div><div class="lee" id="ht" style="margin-top:12px"></div>${src(FDAIV,API)}`)}`:`${x.mec?fila('Mecanismo de acción','mec','#1fa34a',ul(x.mec)+src(...FX)):''}${REC.length?fila('Recorrido por el cuerpo','pill','#0071e3',`<div class="duo cu"><div class="lam">${cuerpo('cuerpoR','<path id="ruta" fill="none" stroke="#0a84ff" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round"/><circle id="bola" r="7" fill="#0a84ff" stroke="#fff" stroke-width="2.5"/>')}</div><div>${pasos(REC,'sR')}${src(...FX)}</div></div>`):''}${!x.mec&&!REC.length?'<p class="hint">La fuente consultada no da el mecanismo ni la farmacocinética de este medicamento.</p>':''}`}</section>
<section id="seguridad"><div class="sh"><span class="n">4</span><div><h2>Seguridad</h2></div></div>
${para?`${fila('Órganos que puede afectar','adulto','#e0362c',`<p>Toca un órgano en el dibujo o en los botones.</p><div class="duo cu"><div class="lam">${cuerpo('cuerpoS')}</div><div><div class="chips" id="oc">${Object.entries(ORG).map(([k,o])=>`<button data-o="${k}" aria-pressed="false">${o[0]}</button>`).join('')}</div><div id="od" aria-live="polite"></div></div></div>`)}${fila('Qué tan frecuentes son los efectos','ea','#7d4fd0',`<p>Por vía intravenosa en adultos, comparado con placebo.</p>${PLAC.map(p=>`<div class="br"><b>${p[0]}</b><div class="bs"><div><i style="width:${p[1]*2}%"></i>${p[1]} %</div><div><i style="width:${p[2]*2}%"></i>${p[2]} %</div></div></div>`).join('')}<div class="ley"><span><i></i>Paracetamol (402 pacientes)</span><span><i></i>Placebo (379)</span></div><p class="hint">Por vía oral, la ficha técnica clasifica los efectos adversos como raros (menos de 1 en 1,000) o muy raros (menos de 1 en 10,000).</p>${src(FDAIV,API)}`)}${fila('Contraindicaciones','ci','#e0362c',ul(['Alergia al paracetamol o a los componentes del producto','Insuficiencia hepática grave o enfermedad hepática activa grave','Hepatitis vírica (según la ficha técnica española)'])+src(FDAIV,API))}${fila('Precauciones','warn','#d97f00',ul(['Insuficiencia hepática, alcoholismo, desnutrición crónica o hipovolemia grave','Insuficiencia renal grave: depuración de creatinina de 30 o menos','Insuficiencia cardiaca grave, afecciones pulmonares o anemia','Asma con sensibilidad al ácido acetilsalicílico','Puede ocultar la fiebre: que baje la temperatura no descarta una infección','Uso prolongado en sepsis, desnutrición o insuficiencia renal grave: riesgo de acidosis piroglutámica'])+src(FDAIV,API))}${fila('Interacciones y qué hacer','int','#0071e3',`<div class="ix">${INT.map(i=>`<div><b>${i[0]}</b><p><strong>Qué pasa.</strong> ${hl(i[1])}</p><p><strong>Qué hacer.</strong> ${hl(i[2])} ${F(...i[3])}</p></div>`).join('')}</div>`)}${fila('Qué vigilar y datos de alarma','ojo','#7d4fd0','<h5>Vigilar</h5>'+ul(['Paracetamol total del día: preguntar por antigripales y otros productos combinados','Razón internacional normalizada si toma warfarina o acenocumarol','Datos de daño hepático en pacientes con riesgo'])+'<h5>Suspender y reevaluar</h5>'+ul(['Fiebre por más de 3 días','Dolor por más de 3 días en niños o 5 días en adultos (2 días si es de garganta)','Si empeora o aparecen otros síntomas'])+'<h5>Atención de inmediato</h5>'+ul(['Hinchazón de cara, boca o garganta, o dificultad para respirar','Exantema, ampollas o piel que se desprende','Ictericia, vómito persistente o dolor abdominal','Sobredosis, aunque se sienta bien: los datos graves pueden aparecer hasta el tercer día'])+src(FDAIV,API))}${fila('Qué explicarle al paciente','msj','#1b8ea6',ul(['Respetar la dosis, las horas entre tomas y el máximo del día','No juntar dos productos que tengan paracetamol','En gotas: usar solo el gotero o la pipeta de ese frasco. El gotero de otra marca da otra cantidad','La jeringa oral mide mililitros, no sirve para contar gotas','Las gotas son más concentradas que la suspensión: 1 mililitro de gotas tiene 100 mg y 1 mililitro de suspensión de 160 mg en 5 mililitros tiene 32 mg','Evitar el alcohol durante el tratamiento'])+src(API,TEMP,FDAIV))}${fila('Cambios en estudios de laboratorio','lab','#7a7a80',ul(['Puede elevar transaminasas, fosfatasa alcalina, bilirrubina, creatinina y urea','Puede alterar la medición de glucosa, ácido úrico y teofilina','Puede dar falsos positivos del ácido 5-hidroxiindolacético en orina'])+src(API))}${fila('Nombres comerciales','com','#a2845e',ul(['Tylenol, Tempra, Tempire; intravenoso: Ofirmev','Revisa siempre la etiqueta: la concentración cambia entre productos'])+src(TEMP,FICHA[0]))}`:`${Object.keys(ORG).length?fila('Órganos que puede afectar','adulto','#e0362c',`<p>Toca un órgano en el dibujo o en los botones.</p><div class="duo cu"><div class="lam">${cuerpo('cuerpoS')}</div><div><div class="chips" id="oc">${Object.entries(ORG).map(([k,o])=>`<button data-o="${k}" aria-pressed="false">${o[0]}</button>`).join('')}</div><div id="od" aria-live="polite"></div></div></div>${src(...arr(f.fuente))}`):''}
${fila('Contraindicaciones','ci','#e0362c',ul(f.ci)+src(...arr(f.fuente)))}${fila('Precauciones','warn','#d97f00',ul(f.prec)+src(...arr(f.fuente)))}${fila('Efectos adversos','ea','#7d4fd0',ul(f.ea)+src(...arr(f.fuente)))}
${fila('Interacciones','int','#0071e3',arr(f.int).length?`<div class="ix">${arr(f.int).map(s=>{const k=s.indexOf(': ');return `<div>${k>0&&k<90?`<b>${esc(s.slice(0,k))}</b><p>${hl(s.slice(k+2,k+3).toUpperCase()+s.slice(k+3))}</p>`:`<p>${hl(s)}</p>`}</div>`}).join('')}</div>${src(...arr(f.fuente))}`:'<p>La fuente no menciona interacciones importantes.</p>')}
${fila('Nombres comerciales y vía','com','#a2845e',ul([arr(f.comercial).join(', '),'Vía: '+f.via,'Revisa siempre la etiqueta: la concentración cambia entre productos']))}`}</section>
<section id="intoxicacion"><div class="sh"><span class="n">5</span><div><h2>Intoxicación</h2></div></div>
<div class="rt"><div><span>Dosis tóxica</span><b>${esc(tx.d||'La fuente no da cifra')}</b>${tx.dn?`<small>${hl(tx.dn)}</small>`:''}</div><div><span>Antídoto</span><b>${esc(tx.ant||(tx.no?'No hay antídoto específico':'La fuente no menciona un antídoto'))}</b>${tx.ant?'':`<small>${tx.no?'Tratamiento de soporte':'Consulta a un centro de toxicología'}</small>`}</div></div>
${tx.s||tx.m||tx.antd?fila('Qué se ve y qué hacer','shield','#c9251c',`${arr(tx.s).length?`<div class="bd"><h5>Qué se ve</h5>${ul(tx.s)}</div>`:''}${arr(tx.m).length?`<div class="bd"><h5>Manejo</h5>${ul(tx.m)}</div>`:''}${tx.bags||arr(tx.antd).length?`<div class="ant"><h4>Antídoto</h4><div class="an">${hl(tx.ant)}</div>${tx.bags?`<div class="bags"><div style="flex:1;background:#c9251c">150 mg/kg<small>1 hora</small></div><div style="flex:4;background:#d23b31">50 mg/kg<small>4 horas</small></div><div style="flex:16;background:#b4473f">100 mg/kg<small>16 horas</small></div></div>`:''}${ul(tx.antd)}</div>`:''}${src(...FX)}`):''}
${fila('Fuentes','com','#7a7a80',`<ol class="ref">${FUENTES.map((s,i)=>`<li data-li="${i}">${esc(s)}</li>`).join('')}</ol><p class="hint">Dosis revisadas el ${esc(f.rev)}; farmacología e intoxicación, el 23 de diciembre de 2026. Verifica siempre la etiqueta del producto que vas a recetar.</p>`,'fuFuentes')}</section>`;
root.innerHTML='<style>'+CSS+'</style>'+html;
/* calculadora sola, sin medicamento: de la ficha solo se queda el cuadro de la cuenta */
if(f.solo){const c=$('#calc');[...root.children].forEach(n=>{if(n.tagName!=='STYLE')n.remove()});const q=c.querySelector('.refs');q&&q.remove();c.querySelectorAll('p.hint').forEach(p=>{if(/no da dosis por kilo/.test(p.textContent))p.remove()});c.querySelector('h3').remove();c.classList.add('solo');root.append(c);
 c.querySelector('#lbG').textContent='Si es en gotas (opcional)';const ph=[...c.querySelectorAll('p.hint')].pop();ph.textContent='Aquí la cuenta no se compara con ningún máximo porque no hay un medicamento elegido. Para verlo comparado, usa la calculadora de su ficha.'}
/* detalle de dosis: hoja de la app (respeta el gesto de regresar) */
$$('.g').forEach(b=>b.onclick=()=>{const [k,t,i,c,d,L,S]=GR.find(r=>r[0]===b.dataset.g);vib&&vib();G.openSheet('Dosis: '+t,`<div style="max-height:70vh;overflow:auto"><p style="font-size:22px;font-weight:800;line-height:1.25;margin:4px 0 12px">${esc(d)}</p>${L.length?`<ul style="margin:0;padding-left:20px;line-height:1.5">${L.map(s=>`<li style="margin-bottom:8px">${esc(s)}</li>`).join('')}</ul>`:''}<p class="hint" style="margin-top:14px"><b>Fuente:</b> ${S.filter(Boolean).map(esc).join(' · ')}</p></div>`)});
/* términos clave */
let pop=null;const cierraPop=()=>{pop&&pop.remove();pop=null;document.removeEventListener('pointerdown',fuera,true);removeEventListener('scroll',cierraPop)};const fuera=e=>{if(pop&&!pop.contains(e.target))cierraPop()};
const abrePop=k=>{cierraPop();const q=k.dataset.q,r=k.getBoundingClientRect();pop=document.createElement('div');pop.style.cssText='position:fixed;z-index:9999;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:16px;background:#1d1d1f;color:#fff;box-shadow:0 14px 34px -10px rgba(0,0,0,.5);font:600 14px Inter,system-ui,sans-serif;max-width:94vw';pop.innerHTML=`<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px">${esc(q)}</span><a href="https://www.google.com/search?q=${encodeURIComponent(q+' medicina')}" target="_blank" rel="noopener" style="background:#0071e3;color:#fff;text-decoration:none;padding:11px 13px;border-radius:12px;white-space:nowrap">Buscar en Google</a>`;document.body.appendChild(pop);pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,r.left+r.width/2-pop.offsetWidth/2))+'px';pop.style.top=(r.bottom+8+pop.offsetHeight>innerHeight?r.top-pop.offsetHeight-8:r.bottom+8)+'px';document.addEventListener('pointerdown',fuera,true);addEventListener('scroll',cierraPop,{passive:true})};
root.addEventListener('click',e=>{const k=e.target.closest('mark.k');if(k){e.preventDefault();abrePop(k)}const fi=e.target.closest('[data-fu]');if(fi){const d=$('#fuFuentes');$$('.ref li').forEach(l=>l.classList.toggle('on',l.dataset.li===fi.dataset.fu));if(d.open)return;d.querySelector('summary').click();setTimeout(()=>irA(d),80)}});
root.addEventListener('keydown',e=>{if(e.key==='Enter'){const k=e.target.closest('mark.k');if(k)abrePop(k);const a=e.target.closest('[data-ir]');if(a)a.click()}});
const irA=e=>scrollBy({top:e.getBoundingClientRect().top-alto(),behavior:quieto?'auto':'smooth'});
$$('[data-ir]').forEach(a=>a.onclick=()=>{vib&&vib();irA($('#'+a.dataset.ir))});host.irCalc=()=>irA($('#calc'));
/* calculadora: solo responde al botón Calcular */
let md='t',edad='',tim=0;const lim=para?null:limites(f);
const lee=v=>{v=String(v).trim().replace(/\s/g,'');if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v))v=v.replace(/,/g,'');v=v.replace(',','.');return /^\d*\.?\d+$|^\d+\.$/.test(v)?parseFloat(v):NaN};
const n=id=>lee($('#'+id).value),CAM=['w','d','cm','cv','h','gm'];
const btn=(h,c)=>{$('#go').innerHTML=h;$('#go').classList.toggle('ok',!!c)};
const INI=ic('calc',20)+'<span>Calcular</span>';
const limpia=t=>{clearTimeout(tim);btn(INI);$('#go').disabled=false;$('#r1').textContent=$('#r2').textContent='—';$('#rg').textContent='';$('#gg').innerHTML='';$('#mt').style.width='0';$('#liq').setAttribute('height',0);$('#liq').setAttribute('y',142);$('#wn').textContent='';$('#ps').innerHTML='';$('#r3').textContent=t||'Llena los datos y toca Calcular';$$('.falta').forEach(z=>z.classList.remove('falta'))};
let hecho=false;const cambia=()=>{limpia(hecho?'Cambiaste un dato: toca Calcular otra vez':'');hecho=false};
const marca=(sel,b)=>$$(sel).forEach(z=>{z.classList.toggle('on',z===b);z.setAttribute('aria-pressed',z===b)});
const tope=w=>!para?{t:Math.min(lim.mgToma||1/0,(lim.mgkgToma||1/0)*w),d:Math.min(lim.mgDia||1/0,(lim.mgkgDia||1/0)*w),h:lim.hMin||0,q:'la ficha por toma'}:edad==='rn'?{t:12.5*w,d:50*w,h:6,q:'12.5 mg/kg por toma'}:edad==='lt'?{t:15*w,d:60*w,h:6,q:'15 mg/kg por toma'}:edad==='a'&&w>=50?{t:1000,d:4000,h:4,q:'1,000 mg por toma'}:{t:Math.min(15*w,750),d:Math.min(75*w,3750),h:4,q:15*w>750?'750 mg por toma':'15 mg/kg por toma'};
const calcula=()=>{const w=n('w'),d=n('d'),cm=n('cm'),cv=n('cv'),h=n('h'),usaG=!$('#gts').hidden,gt=usaG?$('#gm').value.trim():'',gm=n('gm');
 const F0=[];if(para&&!edad)F0.push(['ed','la edad']);if(!(w>0))F0.push(['w','el peso']);if(!(h>0))F0.push(['h','cada cuántas horas']);if(!(d>0))F0.push(['d','la dosis']);
 const c1=$('#cm').value.trim(),c2=$('#cv').value.trim();
 if(c1||c2||gt){if(!(cm>0))F0.push(['cm','la concentración en mg']);if(!(cv>0))F0.push(['cv','el volumen en mililitros'])}
 if(gt&&!(gm>0))F0.push(['gm','las gotas por mililitro']);
 if(F0.length){limpia();F0.forEach(q=>$(`[data-f="${q[0]}"]`).classList.add('falta'));$('#wn').textContent='Falta o hay que corregir: '+F0.map(q=>q[1]).join(', ')+'.';return}
 if(h>24){limpia();$('[data-f="h"]').classList.add('falta');$('#wn').textContent='El intervalo debe ser de 24 horas o menos.';return}
 limpia('Calculando…');btn('<i class="spin"></i><span>Calculando…</span>');$('#go').disabled=true;
 tim=setTimeout(()=>{const U=uni,cmp=para?U==='mg':U==='mg'&&uniDef==='mg';const tomas=Math.ceil(24/h-1e-9),toma=md==='t'?w*d:w*d/tomas,dia=toma*tomas,T=tope(w),W=[],P=[],ml=cm>0&&cv>0?toma*cv/cm:null;
  P.push(['Dosis',md==='t'?`${fmt(w,2)} kg × ${fmt(d,2)} ${U}/kg = ${fmt(toma)} ${U} por toma`:`${fmt(w,2)} kg × ${fmt(d,2)} ${U}/kg ÷ ${tomas} tomas = ${fmt(toma)} ${U} por toma`]);
  $('#r1').textContent=fmt(toma)+' '+U+(ml!=null?' = '+fmt(ml,2)+' mililitros':'');
  if(ml!=null){P.push(['Volumen',`${fmt(toma)} ${U} × ${fmt(cv,2)} mL ÷ ${fmt(cm,2)} ${U} = ${fmt(ml,2)} mL`]);
   if(gm>0&&gt){const g=Math.floor(ml*gm+1e-6);$('#rg').textContent=g<1?'Menos de 1 gota':`${fmt(g,0)} ${g===1?'gota':'gotas'}`;P.push(['Gotas',`${fmt(ml,3)} mL × ${fmt(gm,2)} gotas/mL = ${fmt(ml*gm)}${Math.abs(ml*gm-g)>.05?`, se redondea a ${g}`:' gotas'}`]);
    if(g>0&&g<=60)$('#gg').innerHTML=Array.from({length:g},(_,i)=>`<svg width="11" height="15" viewBox="0 0 12 16" style="animation-delay:${i*18}ms"><path d="M6 0c4 6 6 8 6 10.5a6 5.5 0 0 1-12 0C0 8 2 6 6 0z" fill="#4aa3ff"/></svg>`).join('')}
   const cap=ml<=5?5:ml<=10?10:ml<=20?20:ml,lh=Math.min(ml/cap,1)*106;$('#liq').setAttribute('height',lh);$('#liq').setAttribute('y',142-lh)}
  P.push(['Día',`${fmt(toma)} ${U} × ${tomas} ${tomas===1?'toma':'tomas'} = ${fmt(dia)} ${U}`]);
  $('#r2').textContent=`${tomas} ${tomas===1?'toma':'tomas'} · ${fmt(dia,dia<20?1:0)} ${U} (${fmt(dia/w,2)} ${U}/kg al día)`;
  const pc=cmp&&isFinite(T.d)?dia/T.d*100:0;$('#mt').style.width=Math.min(pc,100)+'%';$('#mt').style.background=pc>100.05?'var(--red)':pc>85?'var(--orange)':'var(--green)';$('#r3').textContent=pc?`${fmt(pc,0)} % del máximo diario ${para?'para su edad y peso':'de la ficha'} (${fmt(T.d,0)} mg)`:'La ficha no da un máximo diario para comparar en esta unidad';
  if(pc>100.05)W.push('Pasa el máximo diario.');if(cmp&&toma>T.t*1.0005)W.push(`Pasa el máximo de ${T.q}.`);if(h<T.h)W.push(`Deben pasar al menos ${T.h} horas entre tomas.`);
  if(w>250||(edad==='rn'&&w>7)||(edad==='lt'&&w>25)||(edad==='p'&&w<6)||(edad==='a'&&w<20))W.push('Revisa el peso: no parece corresponder a la edad.');
  $('#wn').textContent=W.join(' ');$('#ps').innerHTML=P.map((p,i)=>`<li style="animation-delay:${i*90}ms"><b>${p[0]}</b>${p[1]}</li>`).join('');
  $('#go').disabled=false;btn(ic('ok',22,2.6)+'<span>Listo</span>',1);$('#res').classList.remove('new');void $('#res').offsetWidth;$('#res').classList.add('new');hecho=true;tim=setTimeout(()=>btn(INI),1600)},quieto?0:650)};
$('#go').onclick=()=>{root.activeElement&&root.activeElement.blur();vib&&vib();calcula()};
const ponU=u=>{uni=u;marca('[data-un]',$(`[data-un="${u}"]`));$('.uk').textContent=u+' por kilo';$('.ue').textContent=u+' en'};$$('[data-un]').forEach(b=>b.onclick=()=>{ponU(b.dataset.un);cambia()});
const quitaP=()=>$$('.p').forEach(p=>p.classList.remove('on'));
CAM.forEach(i=>{$('#'+i).addEventListener('input',()=>{if(i==='cm'||i==='cv'){quitaP();if($('#gp .on')){marca('#gp button',null);$('#gm').value=''}}if(i==='gm')marca('#gp button',$('#gp [data-gm="0"]'));cambia()});$('#'+i).addEventListener('keydown',e=>{if(e.key==='Enter')$('#go').click()})});
$$('[data-md]').forEach(b=>b.onclick=()=>{md=b.dataset.md;marca('[data-md]',b);cambia()});
$$('[data-e]').forEach(b=>b.onclick=()=>{edad=b.dataset.e;marca('[data-e]',b);cambia()});
const elige=a=>$$('.p').forEach(p=>{const u=p.querySelector('.use');p.classList.toggle('on',!!u&&u.dataset.a===a)});
$$('[data-gm]').forEach(b=>b.onclick=()=>{marca('#gp button',b);const g=+b.dataset.gm;$('#gm').value=g||'';if(g){ponU('mg');$('#cm').value=100;$('#cv').value=1;elige('got')}else $('#gm').focus();cambia()});
$$('.use').forEach(b=>b.onclick=()=>{ponU('mg');$('#cm').value=b.dataset.cm;$('#cv').value=b.dataset.cv;$$('.p').forEach(p=>p.classList.toggle('on',p.contains(b)));const g=b.dataset.a==='got';$('#gts').hidden=!g;marca('#gp button',null);$('#gm').value='';cambia();if(innerWidth<900)scrollBy({top:$('#calc').getBoundingClientRect().top-alto(),behavior:quieto?'auto':'smooth'})});
$('#rs').onclick=()=>{CAM.forEach(i=>$('#'+i).value='');edad='';md='t';marca('[data-e]',null);marca('#gp button',null);marca('[data-md]',$('[data-md="t"]'));$('#gts').hidden=!hayG;ponU(uniDef);quitaP();hecho=false;limpia()};

/* pasos animados */
let raf=0;const mueveRuta=i=>{const p=$('#ruta'),b=$('#bola');p.setAttribute('d',REC[i][3]);const L=p.getTotalLength();cancelAnimationFrame(raf);const pon=t=>{const q=p.getPointAtLength(L*t);b.setAttribute('cx',q.x);b.setAttribute('cy',q.y)};if(quieto)return pon(1);const t0=performance.now();const k=t=>{const u=Math.min((t-t0)/2200,1);pon(u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2);if(u<1)raf=requestAnimationFrame(k)};raf=requestAnimationFrame(k)};
const PON={sM:i=>$('#mec').dataset.s=i+1,sR:i=>{$$('#cuerpoR .org').forEach(o=>o.classList.toggle('on',REC[i][2].includes(o.dataset.o)));mueveRuta(i)}};
const auto={},inicia={};
['sM','sR'].filter(id=>$('#'+id)).forEach(id=>{const B=$$(`#${id} button`),pon=i=>{marca(`#${id} button`,B[i]);PON[id](i)};B.forEach((b,i)=>b.onclick=()=>{clearTimeout(auto[id]);pon(i)});
 $(`[data-play="${id}"]`).onclick=()=>{clearTimeout(auto[id]);let i=0;const s=()=>{pon(i++);if(i<B.length)auto[id]=setTimeout(s,3400)};s()};pon(0);inicia[id]=()=>pon(0)});

if(para){
/* curva */
const ef=t=>t<=.4?0:t<1.2?Math.sin((t-.4)/.8*Math.PI/2)**2:t<2.8?1:t<4.3?Math.cos((t-2.8)/1.5*Math.PI/2)**2:0,X=t=>40+t*100,Y=t=>186-ef(t)*124;
let dd='';for(let t=0;t<=5.001;t+=.05)dd+=(dd?'L':'M')+X(t).toFixed(1)+' '+Y(t).toFixed(1);$("#cvL").setAttribute("d",dd);$('#cvA').setAttribute('d',dd+'L540 186L40 186Z');
const hora=()=>{const t=+$('#hr').value;$('#cp').setAttribute('cx',X(t));$('#cp').setAttribute('cy',Y(t));$('#cl').setAttribute('transform',`translate(${X(t)} 0)`);const mn=Math.round(t*60),e=mn<60?mn+' minutos':Math.floor(mn/60)+(mn<120?' hora':' horas')+(mn%60?' '+mn%60+' minutos':'');
$('#hl').innerHTML=`<b>${e}</b>${t<.5?'Todavía no se nota el efecto.':t<1?'Empieza el efecto, cerca de los 30 minutos.':t<=3?'Efecto máximo, entre 1 y 3 horas.':t<=4?'El efecto va bajando: dura de 3 a 4 horas.':'El efecto ya pasó. La siguiente toma va según el intervalo indicado: nunca antes de 4 horas, o de 6 en menores de 2 años.'}`};
$('#hr').oninput=hora;hora();

/* hígado */
const HT=['Casi todo se une a glucurónido o sulfato y sale por la orina. El poco producto tóxico que se forma lo neutraliza el glutatión.','La vía principal se satura, se forma mucho más producto tóxico y el glutatión se agota. El producto tóxico daña las células del hígado. Por eso el antídoto es la N-acetilcisteína.'];
const higP=i=>{$('#hig').classList.toggle('sob',!!i);$('#ht').innerHTML=hl(HT[i])};$$('[data-hg]').forEach(b=>b.onclick=()=>{marca('[data-hg]',b);higP(+b.dataset.hg)});higP(0);

}
/* órganos */
const org=k=>{const o=ORG[k];if(!o)return;$$('#cuerpoS .org').forEach(z=>z.classList.toggle('on',z.dataset.o===k));marca('#oc button',$(`#oc [data-o="${k}"]`));$('#od').innerHTML=o.l?`<div class="od"><h5>${o[0]}</h5>${o.l.map(([t,L])=>`<h5 style="font-size:14px;margin-top:10px;color:var(--ink2)">${t}</h5>${ul(L)}`).join('')}</div>`:`<div class="od"><h5>${o[0]}</h5><span class="fq">${o[4]}</span><dl><dt>Qué puede pasar</dt><dd>${hl(o[1])}</dd><dt>Cómo se nota</dt><dd>${o[2]}</dd><dt>Qué hacer</dt><dd>${o[3]} ${F(...o[5])}</dd></dl></div>`};
$$('#oc button,#cuerpoS .org').forEach(b=>b.addEventListener('click',()=>org(b.dataset.o)));{const k=Object.keys(ORG)[0];k&&org(k)}


/* desplegables: uno abierto a la vez, sin que la pantalla brinque */
$$('.fl>summary').forEach(s=>s.onclick=e=>{e.preventDefault();const d=s.parentElement,y=s.getBoundingClientRect().top,abre=!d.open;vib&&vib();$$('.fl[open]').forEach(o=>{if(o!==d)o.open=false});d.open=abre;clearTimeout(auto.sM);clearTimeout(auto.sR);
 scrollBy(0,s.getBoundingClientRect().top-y);if(abre){['sM','sR'].forEach(id=>d.querySelector('#'+id)&&inicia[id]&&inicia[id]());if(s.getBoundingClientRect().top<alto())scrollBy(0,s.getBoundingClientRect().top-alto())}});
};
const html=()=>'<div class="fxh" id="fxh"></div>';
const bind=(el,m,f)=>monta(el.querySelector('#fxh'),m,f);
const irCalc=()=>{const h=document.getElementById('fxh');h&&h.irCalc&&h.irCalc()};
const solo=el=>monta(el,{id:'_solo',n:'',g:''},{solo:1,clase:'',via:'oral',indic:[],adulto:[],ped:[],ci:[],prec:[],ea:[],int:[],fuente:[],rev:'',pres:[]});
window.MX19={solo,html,bind,irCalc,grupo,ART};
})();
