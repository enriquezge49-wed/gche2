/* GCHE2 · Electrocardiograma: datos del juego (hallazgo clave, sinónimos, confusiones y familias de diagnósticos).
   Vienen del juego original del módulo (reto-electrocardiograma). Todo dentro de window.ECGJ. */
(()=>{
'use strict';
const M=window.ECGM;if(!M)return;
const DEFS=M.DEFS,LEAD_LABEL=M.LEAD_LABEL,byId=Object.fromEntries(DEFS.map(d=>[d.id,d]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’'"´`.,;()¿?¡!-]/g,' ').replace(/\s+/g,' ').trim();

// ---------- Datos del juego ----------
const CLAVE={normal:'Onda P antes de cada QRS, frecuencia de 60 a 100 e intervalos normales',taqui_sinusal:'Ondas P sinusales normales con frecuencia mayor de 100',bradi_sinusal:'Ondas P sinusales normales con frecuencia menor de 60',arritmia_sinusal:'Ondas P idénticas con intervalos RR que varían de forma cíclica',
esv:'Onda P prematura de forma distinta, seguida de QRS estrecho',ev:'QRS prematuro y ancho sin onda P, con pausa compensadora',fa:'Sin ondas P y con intervalos RR irregularmente irregulares',flutter:'Ondas en dientes de sierra, negativas en DII, DIII y aVF',
tsv:'Taquicardia regular de QRS estrecho sin ondas P visibles, con pseudo r’ en V1',tam:'Tres o más morfologías distintas de onda P con ritmo irregular',union:'Onda P negativa en cara inferior con PR corto y QRS estrecho',riva:'QRS ancho, regular, entre 50 y 110 por minuto',
tv:'Taquicardia regular de QRS ancho con ondas P disociadas',torsade:'QRS anchos que cambian de amplitud y polaridad girando alrededor de la línea de base',fv:'Ondulaciones caóticas sin ondas P, QRS ni T identificables',asistolia:'Línea prácticamente plana, sin QRS',
pausa:'Ausencia súbita de P y QRS con una pausa que no es múltiplo del ciclo',bav1:'PR constante mayor de 200 milisegundos y toda P conduce',wenck:'PR que se alarga progresivamente hasta que una P no conduce',mobitz2:'PR constante con ondas P bloqueadas de forma súbita',
bav21:'Dos ondas P por cada QRS con PR constante',bav3:'Ondas P y QRS regulares pero sin ninguna relación entre sí',brd:'rSR’ en V1 con S ancha en DI y V6',bri:'R ancha y mellada en DI y V6, QS en V1, ST y T discordantes',
hai:'Eje a la izquierda: qR en DI y aVL, rS en DII, DIII y aVF',hpi:'Eje a la derecha: rS en DI y aVL, qR en DIII y aVF',iam_inf:'Elevación del ST en DII, DIII y aVF con depresión en aVL',iam_ant:'Elevación del ST en V1 a V4',
iam_lat:'Elevación del ST en DI, aVL, V5 y V6 con depresión en DIII',iam_post:'Depresión horizontal del ST en V1 a V3',subendo:'Depresión difusa del ST con elevación en aVR',wellens:'Ondas T profundas o bifásicas en V2 y V3 sin elevación del ST',
hiperk:'Ondas T altas, picudas y estrechas',hipok:'Onda T aplanada con onda U prominente',hiperca:'QT corto: la T empieza casi al terminar el QRS',hipoca:'QT largo por un segmento ST prolongado, con T normal',qtlargo:'QT muy prolongado con ondas T anchas',
digital:'Depresión del ST “en cubeta” con QT corto',hipotermia:'Joroba al final del QRS (onda J) con bradicardia y temblor',pericarditis:'Elevación difusa y cóncava del ST con depresión del PR',derrame:'Bajo voltaje con QRS que alternan de amplitud latido a latido',
tep:'Taquicardia con S en DI, Q y T negativa en DIII',hvi:'Voltajes muy altos en precordiales con sobrecarga lateral',hvd:'R dominante en V1 con eje a la derecha',cai:'Onda P ancha y bimodal con componente final negativo en V1',cad:'Onda P alta y picuda en DII',
brugada:'Elevación del ST “en domo” en V1 y V2 seguida de T negativa',wpw:'PR corto con onda delta al inicio del QRS',mp_vvi:'Espícula antes de cada QRS ancho, con ondas P disociadas',mp_ddd:'Una espícula antes de la P y otra antes del QRS'};
const GENERIC_CLAVE=new Set(['normal','taqui_sinusal','bradi_sinusal','arritmia_sinusal']);
const NO_CLAVE_PAIR=[['hipoca','qtlargo'],['hipok','qtlargo'],['bri','mp_vvi'],['bri','hvi'],['iam_post','subendo'],['digital','subendo'],['hipok','digital'],['derrame','pericarditis'],['tep','taqui_sinusal'],['hipotermia','bradi_sinusal'],['riva','tv'],['torsade','fv'],['bav3','riva'],['mp_ddd','mp_vvi'],['hvd','iam_post'],['brd','tep'],['hiperca','digital']];
const blocked=(a,b)=>NO_CLAVE_PAIR.some(p=>(p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a));
const CONF={normal:'taqui_sinusal bradi_sinusal arritmia_sinusal bav1',taqui_sinusal:'normal tsv flutter tep',bradi_sinusal:'normal union bav1 hipotermia',arritmia_sinusal:'fa esv normal tam',esv:'ev arritmia_sinusal pausa tam',ev:'esv riva arritmia_sinusal',
pausa:'mobitz2 esv bradi_sinusal',union:'bradi_sinusal riva bav1',fa:'flutter tam arritmia_sinusal',flutter:'fa tsv taqui_sinusal',tsv:'taqui_sinusal flutter tv',tam:'fa esv taqui_sinusal',riva:'tv union bav3',tv:'tsv riva torsade',torsade:'fv tv',fv:'torsade asistolia tv',asistolia:'fv bav3 bradi_sinusal',
bav1:'normal wenck cai',wenck:'mobitz2 bav21 bav1',mobitz2:'wenck bav21 bav3',bav21:'mobitz2 wenck bradi_sinusal',bav3:'bav21 mobitz2 riva',brd:'bri hai tep',bri:'brd mp_vvi hvi',hai:'hpi bri iam_inf',hpi:'hai hvd brd',
iam_inf:'pericarditis iam_lat iam_post',iam_ant:'pericarditis wellens brugada',iam_lat:'iam_inf pericarditis subendo',iam_post:'hvd subendo brd',subendo:'iam_post digital hipok',wellens:'iam_ant hipok subendo',pericarditis:'iam_inf iam_ant derrame',
hiperk:'iam_ant hipoca hiperca',hipok:'qtlargo digital hipoca',hiperca:'hipoca digital qtlargo',hipoca:'qtlargo hiperca hipok',qtlargo:'hipoca hipok torsade',digital:'subendo hipok hiperca',hipotermia:'bradi_sinusal brugada hiperca',
hvi:'bri digital hvd',hvd:'iam_post brd hpi',cai:'cad bav1 normal',cad:'cai hvd normal',brugada:'brd iam_ant pericarditis',wpw:'bri bav1 brd',tep:'taqui_sinusal brd hvd',derrame:'pericarditis taqui_sinusal normal',mp_vvi:'mp_ddd bri riva',mp_ddd:'mp_vvi bri bav1'};
const ALIAS={normal:['ritmo sinusal normal','sinusal normal','normal','ritmo sinusal','ritmo normal'],taqui_sinusal:['taquicardia sinusal'],bradi_sinusal:['bradicardia sinusal'],arritmia_sinusal:['arritmia sinusal','arritmia respiratoria','arritmia sinusal respiratoria'],
esv:['extrasistole auricular','extrasistoles auriculares','contraccion auricular prematura','latido auricular prematuro','extrasistole supraventricular','esv'],ev:['extrasistole ventricular','extrasistoles ventriculares','contraccion ventricular prematura','latido ventricular prematuro','bigeminismo','bigeminismo ventricular','trigeminismo','trigeminismo ventricular','ev'],
pausa:['pausa sinusal','paro sinusal','arresto sinusal'],union:['ritmo de la union','ritmo nodal','escape de la union','ritmo de escape de la union','ritmo juncional','ritmo de union','escape nodal'],
fa:['fibrilacion auricular','fa'],flutter:['flutter auricular','flutter','aleteo auricular','aleteo'],tsv:['taquicardia supraventricular','reentrada intranodal','reentrada nodal','taquicardia paroxistica supraventricular','taquicardia por reentrada intranodal','tsv','tpsv','trnav'],
tam:['taquicardia auricular multifocal','tam'],riva:['ritmo idioventricular acelerado','ritmo idioventricular','riva'],tv:['taquicardia ventricular','taquicardia ventricular monomorfa','tv'],
torsade:['torsade de pointes','torsades de pointes','torsade','torsades','taquicardia ventricular polimorfa','torsion de puntas','torsion de las puntas'],fv:['fibrilacion ventricular','fv'],asistolia:['asistolia'],
bav1:['bloqueo av de primer grado','bloqueo auriculoventricular de primer grado','bav de primer grado','bloqueo de primer grado','primer grado','bav 1','bav1','bav primer grado'],
wenck:['wenckebach','wenkebach','mobitz 1','mobitz i','mobitz tipo 1','mobitz tipo i','mobitz uno','segundo grado tipo 1','segundo grado tipo i','segundo grado mobitz 1','segundo grado mobitz i'],
mobitz2:['mobitz 2','mobitz ii','mobitz tipo 2','mobitz tipo ii','mobitz dos','segundo grado tipo 2','segundo grado tipo ii','segundo grado mobitz 2','segundo grado mobitz ii'],
bav21:['2:1','2 1','2 a 1','dos a uno','bloqueo 2 1','bloqueo av 2 1','bloqueo auriculoventricular 2 1','bav 2 1'],
bav3:['bloqueo av completo','bloqueo completo','tercer grado','bloqueo de tercer grado','bloqueo auriculoventricular completo','bav completo','bav 3','bav3','bloqueo av de tercer grado'],
brd:['rama derecha','brdhh','brd','bloqueo de rama derecha'],bri:['rama izquierda','brihh','bri','bloqueo de rama izquierda'],
hai:['hemibloqueo anterior','fascicular anterior','hemibloqueo anterior izquierdo','hai'],hpi:['hemibloqueo posterior','fascicular posterior','hemibloqueo posterior izquierdo','hpi'],
iam_inf:['infarto inferior','infarto con elevacion del st inferior','elevacion del st inferior','iamcest de cara inferior','iam inferior','iamcest inferior','elevacion del st inferior','stemi inferior','infarto de cara inferior','infarto agudo de miocardio inferior','infarto inferior agudo'],
iam_ant:['infarto anterior','infarto con elevacion del st anterior','elevacion del st anterior','iamcest de cara anterior','iam anterior','iamcest anterior','stemi anterior','infarto anteroseptal','infarto de cara anterior','infarto anterior extenso','infarto agudo de miocardio anterior','iam anteroseptal'],
iam_lat:['infarto lateral','infarto con elevacion del st lateral','elevacion del st lateral','iamcest de cara lateral','iam lateral','iamcest lateral','stemi lateral','infarto de cara lateral','infarto agudo de miocardio lateral'],
iam_post:['infarto posterior','infarto con elevacion del st posterior','elevacion del st posterior','iamcest de cara posterior','iam posterior','infarto de cara posterior','stemi posterior','iamcest posterior','infarto agudo de miocardio posterior'],
subendo:['isquemia subendocardica','lesion subendocardica','tronco de la coronaria izquierda','lesion del tronco','elevacion en avr','depresion difusa del st','enfermedad de tres vasos','isquemia subendocardica difusa'],
wellens:['wellens','sindrome de wellens','patron de wellens'],hiperk:['hiperpotasemia','hiperkalemia','potasio alto'],hipok:['hipopotasemia','hipokalemia','potasio bajo'],
hiperca:['hipercalcemia','calcio alto'],hipoca:['hipocalcemia','calcio bajo'],qtlargo:['qt largo','qt prolongado','sindrome de qt largo','intervalo qt largo'],
digital:['digoxina','efecto digitalico','digital','cubeta digitalica','intoxicacion digitalica','impregnacion digitalica'],hipotermia:['hipotermia','onda de osborn','onda j de osborn','osborn'],
pericarditis:['pericarditis','pericarditis aguda'],derrame:['derrame pericardico','taponamiento','taponamiento cardiaco','alternancia electrica'],
tep:['tromboembolia pulmonar','tromboembolia','tromboembolismo pulmonar','embolia pulmonar','tep','s1q3t3','s1 q3 t3'],hvi:['hipertrofia ventricular izquierda','crecimiento ventricular izquierdo','hvi'],hvd:['hipertrofia ventricular derecha','crecimiento ventricular derecho','hvd'],
cai:['crecimiento auricular izquierdo','p mitral','dilatacion auricular izquierda','agrandamiento auricular izquierdo','cai'],cad:['crecimiento auricular derecho','p pulmonar','dilatacion auricular derecha','agrandamiento auricular derecho','cad'],
brugada:['brugada','sindrome de brugada','patron de brugada'],wpw:['wolff parkinson white','wolf parkinson white','wolff parkinson','sindrome de wolff parkinson white','preexcitacion','onda delta','wpw'],
mp_vvi:['marcapasos ventricular','marcapasos vvi','vvi','marcapasos unicameral','marcapasos monocameral'],mp_ddd:['marcapasos bicameral','marcapasos ddd','ddd','marcapasos secuencial','marcapasos dual','marcapasos de doble camara']};
const FAMILY=[['marcapasos',['mp_vvi','mp_ddd']],['infarto',['iam_inf','iam_ant','iam_lat','iam_post']],['iam',['iam_inf','iam_ant','iam_lat','iam_post']],['elevacion del st',['iam_inf','iam_ant','iam_lat','pericarditis']],['segundo grado',['wenck','mobitz2','bav21']],['mobitz',['wenck','mobitz2']],
 ['bloqueo de rama',['brd','bri']],['hemibloqueo',['hai','hpi']],['bloqueo fascicular',['hai','hpi']],['bloqueo av',['bav1','wenck','mobitz2','bav21','bav3']],['bloqueo auriculoventricular',['bav1','wenck','mobitz2','bav21','bav3']],['bloqueo',['bav1','wenck','mobitz2','bav21','bav3','brd','bri','hai','hpi']],
 ['extrasistole',['esv','ev']],['hipertrofia',['hvi','hvd']],['crecimiento auricular',['cai','cad']],['crecimiento ventricular',['hvi','hvd']],['taquicardia',['taqui_sinusal','tsv','tam','tv','torsade']],['fibrilacion',['fa','fv']],
 ['potasio',['hiperk','hipok']],['calcio',['hiperca','hipoca']],['isquemia',['subendo','wellens']],['bradicardia',['bradi_sinusal','union']],['sinusal',['normal','taqui_sinusal','bradi_sinusal','arritmia_sinusal','pausa']]];
const KEYLEAD={brd:6,bri:6,hai:2,hpi:0,iam_inf:2,iam_ant:7,iam_lat:4,iam_post:7,subendo:3,wellens:7,hiperk:8,hipok:7,tep:2,hvi:10,hvd:6,brugada:6,fa:6,tsv:6,cai:6,mp_vvi:1,mp_ddd:1,hiperca:1,hipoca:1,digital:10};
function lev(a,b){if(Math.abs(a.length-b.length)>3)return 9;const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
function gameParams(d){const p={};for(const x of d.params||[]){
  if(x.key==='fase'){p.fase=Math.random()<0.7?1:2;continue;}
  if(x.type==='select'){p[x.key]=pick(x.options).v;continue;}
  let lo=x.min,hi=x.max; if(d.id==='hiperk')lo=6.0; if(d.id==='hipok')hi=2.9; if(d.id==='qtlargo')lo=490; if(d.id==='bav1')lo=240;
  const span=(x.max-x.min)*0.4;let v=x.def+(Math.random()*2-1)*span;v=Math.min(hi,Math.max(lo,v));p[x.key]=Math.round(v/x.step)*x.step;}
  return p;}
function analyse(g){g.ensure(16); const V=g.Vn.filter(e=>e.t>1&&e.t<14); const out={};
  if(V.length>=4){const rr=[];for(let i=1;i<V.length;i++)rr.push(V[i].t-V[i-1].t);const m=rr.reduce((a,b)=>a+b,0)/rr.length;
    const cv=Math.sqrt(rr.reduce((a,b)=>a+(b-m)**2,0)/rr.length)/m; out.rate=60/m; out.cv=cv;
    const cnt={};V.forEach(e=>cnt[e.k]=(cnt[e.k]||0)+1);const dom=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];out.qrs=g.morph(dom).qrsDur;}
  return out;}
function dxOptions(d,pool){const p=[...(CONF[d.id]||'').split(' '),...shuffle(pool),...shuffle(DEFS.map(x=>x.id))].filter(x=>x&&x!==d.id&&byId[x]);return shuffle([d.id,...[...new Set(p)].slice(0,3)]);}
function dxStep(d,pool){const ids=dxOptions(d,pool);return {k:'dx',q:'¿Cuál es el diagnóstico?',opts:ids.map(i=>byId[i].name),ids,ans:d.name};}
function buildSteps(d,g,pool){
  const a=analyse(g), steps=[], cand=[];
  if(a.cv!=null&&(a.cv<0.06||a.cv>0.11)) cand.push({k:'ritmo',q:'¿El ritmo ventricular es regular o irregular?',opts:['Regular','Irregular'],ans:a.cv<0.06?'Regular':'Irregular',tip:'Compara varios intervalos entre QRS en la tira de ritmo. Si cambian más de 2 o 3 cuadros pequeños, es irregular.'});
  if(a.rate!=null){const r=a.rate,b=[60,100,150];if(!b.some(x=>Math.abs(r-x)<5)){const o=['Menos de 60 por minuto','60 a 100 por minuto','101 a 150 por minuto','Más de 150 por minuto'];
    cand.push({k:'frec',q:'¿Cuál es la frecuencia ventricular aproximada?',opts:o,ans:r<60?o[0]:r<=100?o[1]:r<=150?o[2]:o[3],tip:'Divide 300 entre los cuadros grandes que hay entre dos QRS. Si es irregular, cuenta los QRS en 6 segundos y multiplica por 10.'});}}
  if(a.qrs!=null) cand.push({k:'qrs',q:'¿Cómo es el QRS de la mayoría de los latidos?',opts:['Estrecho (menor de 120 milisegundos)','Ancho (120 milisegundos o más)'],ans:a.qrs>=118?'Ancho (120 milisegundos o más)':'Estrecho (menor de 120 milisegundos)',tip:'Cuenta los cuadros pequeños que ocupa el QRS: 3 o más (120 milisegundos) es ancho. Usa el zoom o el calibrador.'});
  steps.push(...shuffle(cand).slice(0,2).sort((x,y)=>['ritmo','frec','qrs'].indexOf(x.k)-['ritmo','frec','qrs'].indexOf(y.k)));
  const pl=[...(CONF[d.id]||'').split(' '),...shuffle(pool),...shuffle(DEFS.map(x=>x.id))].filter(x=>x&&x!==d.id&&!GENERIC_CLAVE.has(x)&&!blocked(x,d.id)&&CLAVE[x]!==CLAVE[d.id]);
  const dis=[...new Set(pl)].slice(0,3);
  steps.push({k:'clave',q:'¿Qué hallazgo clave ves en este trazo?',opts:shuffle([CLAVE[d.id],...dis.map(x=>CLAVE[x])]),ans:CLAVE[d.id],tip:`Observa con atención la derivación ${LEAD_LABEL[KEYLEAD[d.id]??1]}.`});
  steps.push(dxStep(d,pool));return steps;}
function matchWritten(txt){
  const n=norm(txt).replace(/:/g,' ').replace(/\s+/g,' '); if(!n)return {kind:'empty'};
  let best=null;
  for(const id in ALIAS)for(const al0 of ALIAS[id]){const al=norm(al0.replace(':',' '));
    if(n===al||(al.length>=5&&(` ${n} `).includes(` ${al} `))){if(!best||al.length>best.len)best={id,len:al.length};}}
  if(best)return {kind:'match',id:best.id};
  let fz=[];for(const id in ALIAS)for(const al0 of ALIAS[id]){const al=norm(al0);if(al.length<6)continue;const tol=al.length>=12?2:1;const dd=lev(n,al);if(dd<=tol)fz.push({id,dd});}
  if(fz.length){fz.sort((a,b)=>a.dd-b.dd);const top=fz.filter(x=>x.dd===fz[0].dd);if(new Set(top.map(x=>x.id)).size===1)return {kind:'match',id:top[0].id};}
  for(const [k,ids] of FAMILY){if(n===k||(` ${n} `).includes(` ${k} `)||lev(n,k)<=1)return {kind:'family',ids};}
  return {kind:'none'};}
const NIVELES=[
 {n:1,name:'Ritmos sinusales y extrasístoles',pool:['normal','taqui_sinusal','bradi_sinusal','arritmia_sinusal','esv','ev','pausa','union'],types:['mc','mc','mc','paso','mc','paso','escribir','mc'],t:{mc:50,paso:85,escribir:60}},
 {n:2,name:'Taquiarritmias y paro',pool:['fa','flutter','tsv','tam','tv','torsade','fv','asistolia','riva'],types:['mc','mc','paso','mc','escribir','paso','mc','escribir'],t:{mc:45,paso:80,escribir:55}},
 {n:3,name:'Bloqueos',pool:['bav1','wenck','mobitz2','bav21','bav3','brd','bri','hai','hpi'],types:['mc','paso','mc','escribir','paso','mc','escribir','paso'],t:{mc:45,paso:80,escribir:55}},
 {n:4,name:'Isquemia e infarto',pool:['iam_inf','iam_ant','iam_lat','iam_post','subendo','wellens','pericarditis'],types:['mc','paso','mc','escribir','paso','mc','escribir','paso'],t:{mc:45,paso:80,escribir:55}},
 {n:5,name:'Electrolitos, fármacos y temperatura',pool:['hiperk','hipok','hiperca','hipoca','qtlargo','digital','hipotermia'],types:['mc','paso','mc','escribir','paso','mc','escribir','paso'],t:{mc:45,paso:80,escribir:55}},
 {n:6,name:'Cavidades y síndromes',pool:['hvi','hvd','cai','cad','brugada','wpw','tep','derrame','pericarditis'],types:['mc','paso','mc','escribir','paso','mc','escribir','paso'],t:{mc:45,paso:80,escribir:55}},
 {n:7,name:'Marcapasos',pool:['mp_vvi','mp_ddd','bav3','bri','pausa','bradi_sinusal'],types:['mc','mc','paso','mc','escribir','paso','mc','mc'],t:{mc:45,paso:80,escribir:55}}];
window.ECGJ={norm,CLAVE,ALIAS,CONF,KEYLEAD,NIVELES,TYPE_NAME:{mc:'Opción múltiple',paso:'Paso a paso',escribir:'Escribe el diagnóstico'},HINT_COST:25,shuffle,pick,gameParams,buildSteps,dxStep,matchWritten,byId};
})();
