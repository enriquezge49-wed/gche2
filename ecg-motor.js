/* GCHE2 · Electrocardiograma: motor de señal de 12 derivaciones (modelo vectorial), catálogo de 50 patologías y vista de papel o monitor.
   Viene del simulador original del módulo; todo queda dentro de window.ECGM para no chocar con el resto de la app. */
(()=>{
'use strict';
// Motor de señal electrocardiográfica de 12 derivaciones (modelo vectorial 3D)
// Ejes: x = izquierda, y = inferior, z = anterior. Unidades: milivoltios, tiempo en milisegundos dentro de cada complejo.
const LEADS = ['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
function V(x,y,z){const n=Math.hypot(x,y,z)||1;return [x/n,y/n,z/n];}
const LEAD_DIR = (()=>{
  const d={}; const fr={I:0,II:60,III:120,aVR:-150,aVL:-30,aVF:90};
  for(const k in fr){const a=fr[k]*Math.PI/180;d[k]=[Math.cos(a),Math.sin(a),0];}
  const hz={V1:120,V2:95,V3:75,V4:55,V5:30,V6:0};
  const hy={V1:0,V2:0,V3:0.05,V4:0.12,V5:0.15,V6:0.15};
  for(const k in hz){const a=hz[k]*Math.PI/180;d[k]=V(Math.cos(a),hy[k],Math.sin(a));}
  return LEADS.map(k=>d[k]);
})();
const LEAD_GAIN=[1,1,1,0.95,0.95,0.95,1.0,1.45,1.5,1.4,1.2,1.0];
const LI=Object.fromEntries(LEADS.map((k,i)=>[k,i]));

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const C=(t,s,a,v)=>({t,s,a,v});
const clone=o=>JSON.parse(JSON.stringify(o));

// ---------- Morfologías base ----------
const P_SINUS=[C(50,21,0.15,V(0.5,0.85,0.2))];
const P_RETRO=[C(40,18,0.17,V(-0.25,-0.95,0.05))];
const P_ECTOPIC=[C(45,18,0.12,V(0.1,0.2,0.9)), C(70,12,-0.05,V(0.5,0.85,0))];
function normalMorph(){
  return {
    qrs:[C(14,6,0.26,V(-0.5,0.15,0.85)),C(32,9,0.8,V(0.6,0.4,0.6)),C(50,10,1.65,V(0.6,0.68,-0.48)),C(70,8,0.42,V(-0.35,-0.5,-0.5))],
    qrsDur:95, st:null,
    tw:{a:0.36,v:V(0.62,0.66,0.38),s1:55,s2:35}, u:{a:0.035},
    qtc:0.405, extras:[], spike:false, jw:null
  };
}
function pvcMorph(kind){ // extrasístole o taquicardia ventricular
  if(kind==='rv') return {qrs:[C(45,22,1.5,V(0.55,0.55,-0.62)),C(100,18,0.5,V(0.3,0.6,-0.4))],qrsDur:150,st:{a:0.12,v:V(-0.55,-0.45,0.6)},tw:{a:0.45,v:V(-0.55,-0.45,0.65),s1:60,s2:40},u:null,qtc:0.44,extras:[],spike:false};
  return {qrs:[C(40,20,1.6,V(-0.25,-0.55,0.75)),C(100,18,0.6,V(-0.5,0.5,0.2))],qrsDur:150,
    st:{a:0.12,v:V(0.3,0.6,-0.7)},tw:{a:0.5,v:V(0.25,0.6,-0.75),s1:60,s2:40},u:null,qtc:0.44,extras:[],spike:false};
}
function pacedMorph(){
  return {qrs:[C(35,20,1.1,V(0.4,-0.8,-0.45)),C(95,22,1.3,V(0.35,-0.75,-0.55))],qrsDur:160,
    st:{a:0.15,v:V(-0.3,0.8,0.5)},tw:{a:0.4,v:V(-0.3,0.8,0.5),s1:60,s2:40},u:null,qtc:0.45,extras:[],spike:true};
}
// Bloqueos de rama sobre morfología dada
function applyRBBB(m){
  m.qrs.push(C(112,15,0.95,V(-0.65,0.05,0.76)));
  m.qrsDur=140; m.tw={a:0.33,v:V(0.75,0.6,-0.25),s1:55,s2:35};
  m.st={a:0.06,v:V(0.6,0.3,-0.6)}; return m;
}
function applyLBBB(m){
  m.qrs=[C(30,14,0.75,V(0.75,0.25,-0.3)),C(62,10,0.25,V(0.2,0.1,-0.2)),C(95,20,1.75,V(0.72,0.28,-0.62))];
  m.qrsDur=155; m.st={a:0.16,v:V(-0.6,-0.15,0.75)}; m.tw={a:0.42,v:V(-0.62,-0.2,0.72),s1:60,s2:38}; m.qtc=0.44; return m;
}

// ---------- Generador ----------
class Gen{
  constructor(def,params,seed){
    this.def=def; this.p=Object.assign({},...(def.params||[]).map(q=>({[q.key]:q.def})),params||{});
    this.rng=mulberry32(seed||1234);
    this.A=[]; this.Vn=[]; this.tmax=0; this.rh=def.rhythm(this);
    this.noise=0; this.phase=Array.from({length:40},()=>this.rng()*6.283);
    this.fib=Array.from({length:7},()=>({f:5+this.rng()*3.5,ph:this.rng()*6.283,a:0.5+this.rng(),v:V(this.rng()-.5,this.rng()-.2,this.rng()+.3)}));
    this.vfc=Array.from({length:8},()=>({f:3.5+this.rng()*3.5,ph:this.rng()*6.283,a:0.5+this.rng(),v:V(this.rng()-.5,this.rng()-.5,this.rng()-.5),mf:0.1+this.rng()*0.4}));
    this.morphCache={};
  }
  morph(kind){
    if(!this.morphCache[kind]){ let m=this.def.morph?this.def.morph(this.p,kind):null; this.morphCache[kind]=m||defaultMorph(kind,this.p); }
    return this.morphCache[kind];
  }
  ensure(t){ while(this.tmax<t+2.5){const r=this.rh.next(); if(r.done){this.tmax=1e9;break;} } }
  atr(t,m,extra){this.A.push(Object.assign({t,m},extra||{})); if(t>this.tmax)this.tmax=t;}
  ven(t,kind,rr,extra){this.Vn.push(Object.assign({t,k:kind,rr},extra||{})); if(t>this.tmax)this.tmax=t;}
  static lb(arr,t){let lo=0,hi=arr.length;while(lo<hi){const m=(lo+hi)>>1;if(arr[m].t<t)lo=m+1;else hi=m;}return lo;}
  // devuelve valores de las 12 derivaciones en milivoltios
  value(t,out){
    this.ensure(t);
    let x=0,y=0,z=0;
    const A=this.A; for(let i=Gen.lb(A,t-0.4);i<A.length&&A[i].t<=t+0.01;i++){
      const e=A[i], dt=(t-e.t)*1000;
      for(const c of e.m){const d=dt-c.t; if(Math.abs(d)>5*c.s)continue; const g=c.a*Math.exp(-d*d/(2*c.s*c.s)); x+=g*c.v[0];y+=g*c.v[1];z+=g*c.v[2];}
      if(e.pr){ // segmento PR (pericarditis): plateau tras la onda P
        const s=sig((dt-95)/6)*sig((e.pr-10-dt)/6); x+=s*e.pr2[0];y+=s*e.pr2[1];z+=s*e.pr2[2];}
      if(e.spike){const d=dt+2; if(Math.abs(d)<8){const g=2.0*Math.exp(-d*d/4.5); x+=g*0.3;y+=g*0.9;z+=g*0.3;}}
    }
    let ex=null, exT=0;
    const Vn=this.Vn; for(let i=Gen.lb(Vn,t-1.1);i<Vn.length&&Vn[i].t<=t+0.01;i++){
      const e=Vn[i], dt=(t-e.t)*1000, m=e.m||this.morph(e.k), sc=e.sc||1;
      for(const c of m.qrs){const d=dt-c.t; if(Math.abs(d)>5*c.s)continue; const g=sc*c.a*Math.exp(-d*d/(2*c.s*c.s)); x+=g*c.v[0];y+=g*c.v[1];z+=g*c.v[2];}
      const rr=Math.min(2,Math.max(0.28,e.rr||0.8));
      const qt=Math.max(m.qrsDur+120, m.qtc*Math.sqrt(rr)*1000);
      const tw=m.tw, tp=qt-2.3*tw.s2;
      if(tw.a){const d=dt-tp, s=d<0?tw.s1:tw.s2; if(Math.abs(d)<5*s){const g=sc*tw.a*Math.exp(-d*d/(2*s*s)); x+=g*tw.v[0];y+=g*tw.v[1];z+=g*tw.v[2];}}
      if(m.st&&dt>m.qrsDur-30&&dt<qt+40){let g; if(m.st.shape==='scoop'){const c=(m.qrsDur+tp)/2,s2=(tp-m.qrsDur)/2.4,d=dt-c; g=sc*m.st.a*Math.exp(-d*d/(2*s2*s2))*sig((dt-m.qrsDur+3)/3);} else g=sc*m.st.a*sig((dt-m.qrsDur+6)/5)*sig((tp+0.6*tw.s2-dt)/(0.45*tw.s2)); x+=g*m.st.v[0];y+=g*m.st.v[1];z+=g*m.st.v[2];}
      if(m.u&&m.u.a){const d=dt-(qt+70+(m.u.d||0)), s=m.u.s||45; if(Math.abs(d)<5*s){const g=sc*m.u.a*Math.exp(-d*d/(2*s*s)); const v=m.u.v||tw.v; x+=g*v[0];y+=g*v[1];z+=g*v[2];}}
      if(m.jw){const d=dt-m.jw.t; if(Math.abs(d)<60){const g=m.jw.a*Math.exp(-d*d/(2*m.jw.s*m.jw.s)); x+=g*m.jw.v[0];y+=g*m.jw.v[1];z+=g*m.jw.v[2];}}
      if(m.spike){const d=dt+8; if(Math.abs(d)<8){const g=1.9*Math.exp(-d*d/4.5); x+=g*0.25;y+=g*0.9;z+=g*0.35;}}
      if(m.extras&&m.extras.length){ex=ex||[];ex.push([m,dt,qt,tp,sc]);}
    }
    if(this.def.cont){const h=this.def.cont(this,t); x+=h[0];y+=h[1];z+=h[2];}
    for(let i=0;i<12;i++){const d=LEAD_DIR[i]; out[i]=LEAD_GAIN[i]*(x*d[0]+y*d[1]+z*d[2]);}
    if(ex){for(const [m,dt,qt,tp,sc] of ex) for(const e of m.extras){
      let g=0;
      if(e.kind==='g'){const d=dt-(e.rel==='T'?tp+e.t:e.t); g=e.a*Math.exp(-d*d/(2*e.s*e.s));}
      else if(e.kind==='st'){g=e.a*sig((dt-m.qrsDur+8)/5)*sig((tp+(e.t||0)-dt)/(e.s||25));}
      if(g) for(const k in e.leads) out[LI[k]]+=sc*g*e.leads[k];
    }}
    if(this.noise){const n=this.noise,ph=this.phase; for(let i=0;i<12;i++){
      out[i]+=n*(0.12*Math.sin(2*Math.PI*0.28*t+ph[i])+0.05*Math.sin(2*Math.PI*0.11*t+ph[i+12])
        +0.018*Math.sin(2*Math.PI*47*t+ph[i+24])+0.014*Math.sin(2*Math.PI*61*t+ph[i])+0.012*Math.sin(2*Math.PI*33*t+ph[i+5]));}}
    return out;
  }
}
function sig(x){return 1/(1+Math.exp(-x));}
function defaultMorph(kind,p){
  if(kind==='pvc')return pvcMorph();
  if(kind==='pvc2')return pvcMorph('rv');
  if(kind==='paced')return pacedMorph();
  if(kind==='rbbb')return applyRBBB(normalMorph());
  return normalMorph();
}

// ---------- Ritmos ----------
function* sinus(g,o){
  let t=0.3,i=0,last=60/(o.rate(0)||75);
  while(true){
    const base=60/(o.rate(t)||75);
    const rr=base*(1+(o.resp?o.resp*Math.sin(2*Math.PI*t/4.5):0));
    const kind=o.pattern?o.pattern(i):'n';
    const pr=o.pr?o.pr(i):0.16;
    const pm=typeof o.pm==='function'?o.pm(i):(o.pm||P_SINUS);
    if(kind==='pvc'||kind==='pvc2'){
      const tq=t+pr-rr*0.42; g.ven(tq,kind,rr);
      if(o.p!==false) g.atr(t,pm,o.aextra);
      last=rr*1.42; t+=rr; i++; yield; continue;
    }
    if(kind==='pac'){
      const tp=t-rr*0.33; g.atr(tp,P_ECTOPIC); g.ven(tp+0.15,o.vk||'n',rr*0.67,{pr:150}); last=rr*1.05; t=tp+rr*1.05; i++; yield; continue;
    }
    if(kind==='pause'){ last+=rr*1.75; t+=rr*1.75; i++; yield; continue; }
    if(o.p!==false) g.atr(t,pm,o.aextra);
    if(kind==='drop'){ last+=rr; }
    else { g.ven(t+pr,o.vk||'n',last,{pr:Math.round(pr*1000),sc:o.vsc?o.vsc(i):1}); last=rr; }
    t+=rr; i++; yield;
  }
}
function* irregularAF(g,o){
  let t=0.2,last=0.7;
  while(true){const mean=60/o.rate(); const rr=Math.max(0.33,mean*(0.55+g.rng()*0.95)); g.ven(t,o.vk||'n',last); last=rr; t+=rr; yield;}
}
function* dissoc(g,o){ // ventrículos regulares; aurículas independientes opcionales
  let tv=0.35, ta=0.12, last=60/o.vrate();
  while(true){
    const rr=60/o.vrate(); g.ven(tv,o.vk||'n',last,o.vextra); last=rr;
    if(o.arate){ while(ta<tv+rr){ g.atr(ta,o.pm||P_SINUS,o.aextra); ta+=60/o.arate(); } }
    tv+=rr; yield;
  }
}
function* flutterGen(g,o){
  const P=60/o.arate; let k=1, last=0.6;
  while(true){
    let r=o.ratio(); if(r===0){const opts=[2,4,3,4,2]; r=opts[Math.floor(g.rng()*opts.length)];}
    const t=k*P+0.2; g.ven(t,'n',last); last=r*P; k+=r; yield;
  }
}
function* matGen(g,o){
  let t=0.3,last=0.6; const Ps=[P_SINUS,P_ECTOPIC,P_PEAK,P_LOWINV,P_BIF];
  while(true){const rr=60/o.rate()*(0.72+g.rng()*0.56); const pr=0.11+g.rng()*0.1;
    g.atr(t,Ps[Math.floor(g.rng()*Ps.length)]); g.ven(t+pr,'n',last,{pr:Math.round(pr*1000)}); last=rr; t+=rr; yield;}
}
function* noBeats(g){ while(true){ g.tmax+=1; yield; } }
const P_PEAK=[C(42,14,0.22,V(0.3,0.9,0.3))];
const P_LOWINV=[C(40,17,0.11,V(0.2,-0.9,0.3))];
const P_BIF=[C(35,13,0.09,V(0.5,0.8,0.2)),C(80,13,0.09,V(0.45,0.7,-0.3))];

// ---------- Catálogo de trazos (motor + contenido clínico) ----------
const CATS=[
  {id:'normal',name:'Normal'},
  {id:'arr',name:'Arritmias'},
  {id:'blq',name:'Bloqueos'},
  {id:'isq',name:'Isquemia e infarto'},
  {id:'elec',name:'Electrolitos y fármacos'},
  {id:'otros',name:'Estructurales, síndromes y marcapasos'}
];
const REFS={
  G:'Goldberger AL, Goldberger ZD, Shvilkin A. Goldberger’s Clinical Electrocardiography: A Simplified Approach. 10.ª edición. Elsevier; 2023.',
  AHA3:'Surawicz B, et al. Recomendaciones AHA/ACCF/HRS para la estandarización e interpretación del electrocardiograma. Parte III: trastornos de la conducción intraventricular. Circulation. 2009.',
  AHA4:'Rautaharju PM, et al. Recomendaciones AHA/ACCF/HRS. Parte IV: segmento ST, ondas T y U, e intervalo QT. Circulation. 2009.',
  AHA5:'Hancock EW, et al. Recomendaciones AHA/ACCF/HRS. Parte V: cambios electrocardiográficos asociados a hipertrofia de cavidades. Circulation. 2009.',
  AHA6:'Wagner GS, et al. Recomendaciones AHA/ACCF/HRS. Parte VI: isquemia e infarto agudos. Circulation. 2009.',
  UDMI:'Thygesen K, et al. Cuarta definición universal del infarto de miocardio (2018). European Heart Journal. 2019.',
  SCA:'Byrne RA, et al. Guía 2023 de la Sociedad Europea de Cardiología para el manejo de los síndromes coronarios agudos. European Heart Journal. 2023.',
  TSV:'Brugada J, et al. Guía 2019 de la Sociedad Europea de Cardiología para el manejo de la taquicardia supraventricular. European Heart Journal. 2020.',
  FA:'Van Gelder IC, et al. Guía 2024 de la Sociedad Europea de Cardiología para el manejo de la fibrilación auricular. European Heart Journal. 2024.',
  TV:'Zeppenfeld K, et al. Guía 2022 de la Sociedad Europea de Cardiología para arritmias ventriculares y prevención de muerte súbita. European Heart Journal. 2022.',
  BRADI:'Kusumoto FM, et al. Guía 2018 ACC/AHA/HRS sobre bradicardia y retrasos de la conducción cardiaca. Circulation. 2019.',
  MP:'Glikson M, et al. Guía 2021 de la Sociedad Europea de Cardiología sobre estimulación cardiaca y terapia de resincronización. European Heart Journal. 2021.',
  ALS:'Asociación Americana del Corazón. Parte 9: Soporte vital avanzado en adultos. Guías 2025 de reanimación cardiopulmonar y atención cardiovascular de emergencia. Circulation. 2025.',
  ESP:'Asociación Americana del Corazón. Parte 10: Circunstancias especiales de reanimación (hiperpotasemia, hipotermia, intoxicaciones). Guías 2025. Circulation. 2025.',
  PERI:'Schulz-Menger J, et al. Guía 2025 de la Sociedad Europea de Cardiología para el manejo de miocarditis y pericarditis. European Heart Journal. 2025;46:3952-4041.',
  TEP:'Konstantinides SV, et al. Guía 2019 de la Sociedad Europea de Cardiología para el diagnóstico y manejo de la embolia pulmonar aguda. European Heart Journal. 2020.',
  BRU:'Antzelevitch C, et al. Conferencia de consenso de expertos sobre síndromes de onda J. Heart Rhythm. 2016.'
};
const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const tVec=m=>m.tw.v.map(x=>x*m.tw.a);
function setT(m,vec){const a=Math.hypot(vec[0],vec[1],vec[2]); m.tw.a=a; m.tw.v=a?vec.map(x=>x/a):[1,0,0];}
const RATE=(d,min,max,label)=>({key:'rate',label:label||'Frecuencia cardiaca',unit:'por minuto',min,max,step:1,def:d});
const FASE={key:'fase',label:'Fase evolutiva',type:'select',def:1,options:[{v:0,l:'Hiperaguda (minutos)'},{v:1,l:'Aguda (horas)'},{v:2,l:'En evolución (horas a días)'},{v:3,l:'Crónica (semanas)'}]};
function stemi(p,inj,q,opt){
  opt=opt||{}; const m=normalMorph(); const f=+p.fase; const T=tVec(m);
  if(f===0){setT(m,add(T,inj,0.6)); m.tw.s1=66; m.tw.s2=42; m.st={a:0.07,v:inj};}
  if(f===1){setT(m,add(T,inj,0.3)); m.st={a:0.4,v:inj};}
  if(f>=2){
    if(opt.septal) m.qrs[0].a=0;
    if(opt.loseR) m.qrs[opt.loseR[0]].a*=opt.loseR[1];
    m.qrs.push(C(q.t||20,q.s||9,q.a,q.v));
    if(f===2){m.st={a:0.15,v:inj}; setT(m,add(T,inj,-0.62)); m.tw.s1=46; m.tw.s2=40;}
    if(f===3){m.st=null; setT(m,add(T,inj,-0.42)); m.tw.s1=48; m.tw.s2=40;}
  }
  return m;
}
const sinusR=(o)=>g=>sinus(g,Object.assign({rate:()=>g.p.rate},o||{}));

const DEFS=[
// ===================== NORMAL =====================
{id:'normal',cat:'normal',name:'Ritmo sinusal normal',params:[RATE(75,60,100)],rhythm:sinusR(),
 info:{def:'Ritmo originado en el nodo sinusal con conducción auriculoventricular e intraventricular normales. Es la plantilla contra la que se compara todo lo demás.',
 crit:['Onda P positiva en DI, DII y aVF y negativa en aVR, antes de cada QRS','Frecuencia de 60 a 100 por minuto','Intervalo PR de 120 a 200 milisegundos y constante','QRS menor de 120 milisegundos (habitualmente menor de 100)','Eje del QRS entre −30° y +90°','QT corregido menor de 450 milisegundos en hombres y menor de 460 en mujeres','Transición de la onda R (R igual a S) entre V3 y V4'],
 causas:'Patrón de referencia.',
 conducta:'Ninguna. Practica la lectura sistemática: ritmo, frecuencia, eje, intervalos (PR, QRS, QT), morfología de ondas y segmento ST.',
 perla:'P positiva en DII y negativa en aVR es la forma más rápida de confirmar origen sinusal.',refs:['G','AHA4']}},

// ===================== ARRITMIAS =====================
{id:'taqui_sinusal',cat:'arr',name:'Taquicardia sinusal',params:[RATE(125,101,170)],rhythm:sinusR({pr:()=>0.13}),
 info:{def:'Ritmo sinusal con frecuencia mayor de 100 por minuto. Casi siempre es una respuesta fisiológica a otra cosa.',
 crit:['Onda P sinusal (positiva en DII) antes de cada QRS','Frecuencia mayor de 100 por minuto, regular','QRS estrecho','Inicio y terminación graduales','A frecuencias altas la onda P puede quedar casi fundida con la onda T previa']},
 },
{id:'bradi_sinusal',cat:'arr',name:'Bradicardia sinusal',params:[RATE(45,30,59)],rhythm:sinusR({pr:()=>0.18}),
 info:{def:'Ritmo sinusal con frecuencia menor de 60 por minuto (la guía estadounidense de bradicardia de 2018 considera significativa una frecuencia menor de 50).',
 crit:['Onda P sinusal antes de cada QRS','Frecuencia menor de 60 por minuto, regular','PR normal y constante','QRS estrecho']}},
{id:'arritmia_sinusal',cat:'arr',name:'Arritmia sinusal respiratoria',params:[RATE(72,55,95,'Frecuencia media')],rhythm:sinusR({resp:0.2}),
 info:{def:'Variación fisiológica de la frecuencia sinusal con la respiración: aumenta en la inspiración y disminuye en la espiración.',
 crit:['Todas las ondas P son iguales y sinusales','Intervalos PP (y RR) que varían más de 120 milisegundos de forma cíclica','La variación sigue el ciclo respiratorio','PR y QRS normales']}},
{id:'esv',cat:'arr',name:'Extrasístole auricular',params:[RATE(75,60,100),{key:'n',label:'Una extrasístole cada',unit:'latidos',min:2,max:6,step:1,def:4}],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pattern:i=>(i%g.p.n===g.p.n-1?'pac':'n')}),
 info:{def:'Latido prematuro originado en un foco auricular distinto al nodo sinusal.',
 crit:['Onda P prematura con morfología diferente a la sinusal','QRS habitualmente estrecho e igual al basal (puede conducirse con aberrancia o bloquearse)','Pausa no compensadora: el foco reinicia el nodo sinusal','La P prematura puede deformar la onda T previa']}},
{id:'ev',cat:'arr',name:'Extrasístole ventricular',params:[RATE(75,60,100),{key:'n',label:'Patrón',type:'select',def:4,options:[{v:2,l:'Bigeminismo (1 de cada 2)'},{v:3,l:'Trigeminismo (1 de cada 3)'},{v:4,l:'Aislada (1 de cada 4)'},{v:6,l:'Aislada (1 de cada 6)'}]}],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pattern:i=>(i%g.p.n===g.p.n-1?'pvc':'n')}),
 info:{def:'Latido prematuro originado en el miocardio ventricular, por debajo del haz de His.',
 crit:['QRS prematuro, ancho (120 milisegundos o más) y de morfología extraña','Sin onda P precedente','Onda T de polaridad opuesta al QRS (discordante)','Pausa compensadora completa: la distancia entre los latidos normales que la rodean es el doble del ciclo de base','Bigeminismo: alterna latido normal y extrasístole; trigeminismo: una cada tres latidos']}},
{id:'fa',cat:'arr',name:'Fibrilación auricular',params:[RATE(110,50,170,'Respuesta ventricular media')],
 rhythm:g=>irregularAF(g,{rate:()=>g.p.rate}),
 cont:(g,t)=>{let x=0,y=0,z=0;for(const c of g.fib){const a=0.034*c.a*(0.7+0.3*Math.sin(0.9*t+c.ph))*Math.sin(2*Math.PI*c.f*t+c.ph);x+=a*c.v[0];y+=a*c.v[1];z+=a*c.v[2];}return [x,y,z];},
 info:{def:'Activación auricular desorganizada (350 a 600 por minuto) sin contracción auricular eficaz, con conducción ventricular irregular.',
 crit:['Ausencia de ondas P','Ondas f fibrilatorias irregulares, mejor vistas en V1 (pueden ser finas y casi invisibles)','Intervalos RR irregularmente irregulares','QRS estrecho salvo aberrancia o bloqueo de rama','Respuesta ventricular rápida: más de 100 por minuto']}},
{id:'flutter',cat:'arr',name:'Flutter auricular',params:[{key:'ratio',label:'Conducción auriculoventricular',type:'select',def:4,options:[{v:2,l:'2:1 (ventrículos a 150)'},{v:3,l:'3:1 (ventrículos a 100)'},{v:4,l:'4:1 (ventrículos a 75)'},{v:0,l:'Variable'}]}],
 rhythm:g=>flutterGen(g,{arate:300,ratio:()=>+g.p.ratio}),
 cont:(g,t)=>{const ph=((t*5)%1+1)%1; const s=ph<0.72?-ph/0.72:-(1-(ph-0.72)/0.28); const a=0.28*(s+0.5); const v=[0.05,0.94,-0.33]; return [a*v[0],a*v[1],a*v[2]];},
 info:{def:'Macrorreentrada auricular organizada. En el típico, el circuito gira en sentido antihorario alrededor del anillo tricuspídeo pasando por el istmo cavotricuspídeo.',
 crit:['Ondas F en “dientes de sierra” a 250–350 por minuto (habitualmente 300), sin línea isoeléctrica entre ellas','Típico antihorario: ondas F negativas en DII, DIII y aVF y positivas en V1','Conducción fija 2:1, 3:1, 4:1 o variable','QRS estrecho','Frecuencia ventricular de 150 sugiere flutter 2:1']}},
{id:'tsv',cat:'arr',name:'Taquicardia supraventricular por reentrada intranodal',params:[RATE(185,150,240)],
 rhythm:g=>dissoc(g,{vrate:()=>g.p.rate}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.extras=[{kind:'g',t:98,s:7,a:0.16,leads:{V1:1}},{kind:'g',t:98,s:7,a:-0.13,leads:{II:1,III:1.1,aVF:1}}];m.st={a:0.06,v:V(-0.6,-0.6,0.3)};return m;},
 info:{def:'Taquicardia regular de QRS estrecho por un circuito de reentrada dentro del nodo auriculoventricular (vía lenta y vía rápida). Es la taquicardia paroxística supraventricular más frecuente.',
 crit:['Frecuencia de 150 a 250 por minuto, perfectamente regular','QRS estrecho (salvo aberrancia)','Onda P retrógrada oculta dentro del QRS o visible al final de él','Pseudo r’ en V1 y pseudo S en DII, DIII y aVF (la P retrógrada)','Inicio y terminación súbitos']}},
{id:'tam',cat:'arr',name:'Taquicardia auricular multifocal',params:[RATE(118,101,150,'Frecuencia media')],rhythm:g=>matGen(g,{rate:()=>g.p.rate}),
 info:{def:'Taquicardia irregular con múltiples focos auriculares activos simultáneamente.',
 crit:['Frecuencia mayor de 100 por minuto','Tres o más morfologías distintas de onda P en la misma derivación','Intervalos PP, PR y RR variables','Línea isoeléctrica entre las ondas P (a diferencia de la fibrilación auricular)']}},
{id:'union',cat:'arr',name:'Ritmo de la unión (escape)',params:[RATE(48,35,60)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pm:P_RETRO,pr:()=>0.085}),
 info:{def:'Ritmo originado en la unión auriculoventricular cuando el nodo sinusal falla o es más lento. La aurícula se activa de forma retrógrada.',
 crit:['QRS estrecho y regular','Frecuencia de 40 a 60 por minuto (acelerado: 60 a 100; taquicardia: más de 100)','Onda P ausente, o retrógrada: negativa en DII, DIII y aVF','Si la P precede al QRS, el PR es menor de 120 milisegundos; también puede aparecer después del QRS']}},
{id:'riva',cat:'arr',name:'Ritmo idioventricular acelerado',params:[RATE(78,50,110)],
 rhythm:g=>dissoc(g,{vrate:()=>g.p.rate,vk:'pvc',arate:()=>g.p.rate*0.8}),
 info:{def:'Ritmo ventricular ectópico con frecuencia algo mayor que la del nodo sinusal. Es típico tras la reperfusión de un infarto.',
 crit:['QRS ancho (120 milisegundos o más), regular','Frecuencia de 50 a 110 por minuto','Inicio y terminación graduales','Puede haber disociación auriculoventricular, latidos de fusión y de captura']}},
{id:'tv',cat:'arr',name:'Taquicardia ventricular monomorfa',params:[RATE(175,120,240)],
 rhythm:g=>dissoc(g,{vrate:()=>g.p.rate,vk:'pvc',arate:()=>75}),
 info:{def:'Tres o más latidos ventriculares consecutivos a más de 100 por minuto con la misma morfología. Sostenida si dura más de 30 segundos o requiere terminación por inestabilidad.',
 crit:['QRS ancho (habitualmente más de 140 milisegundos) y regular','Todos los complejos con la misma morfología','Disociación auriculoventricular: ondas P independientes que “marchan” a través de los QRS','Latidos de captura y de fusión (patognomónicos)','Concordancia precordial y desviación extrema del eje apoyan el origen ventricular']}},
{id:'torsade',cat:'arr',name:'Torsade de pointes (taquicardia ventricular polimorfa)',params:[],rhythm:noBeats,
 cont:(g,t)=>{const f=3.9,th=Math.PI*t/2.9;const env=0.3+1.0*Math.abs(Math.sin(th));const v=V(0.25+0.8*Math.cos(th),Math.sin(th),0.55*Math.cos(th));const w=Math.sin(2*Math.PI*f*t);const sh=Math.sign(w)*Math.pow(Math.abs(w),0.65);const a=1.15*env*sh;return [a*v[0],a*v[1],a*v[2]];},
 info:{def:'Taquicardia ventricular polimorfa en la que los QRS cambian progresivamente de amplitud y polaridad, como si giraran alrededor de la línea de base. Se asocia a QT largo.',
 crit:['QRS anchos que cambian de amplitud y eje de forma cíclica (“torsión de las puntas”)','Frecuencia de 200 a 250 por minuto','Suele iniciar tras una secuencia ciclo corto–largo–corto','En los latidos sinusales previos hay QT prolongado']}},
{id:'fv',cat:'arr',name:'Fibrilación ventricular',params:[{key:'amp',label:'Tipo',type:'select',def:0.3,options:[{v:0.3,l:'Gruesa'},{v:0.09,l:'Fina'}]}],rhythm:noBeats,
 cont:(g,t)=>{let x=0,y=0,z=0;const A=+g.p.amp;for(const c of g.vfc){const ph=c.ph+2.2*Math.sin(2*Math.PI*0.45*c.mf*t+2*c.ph);const a=A*c.a*(0.3+0.7*Math.abs(Math.sin(2*Math.PI*c.mf*t+c.ph)))*Math.sin(2*Math.PI*c.f*t+ph);x+=a*c.v[0];y+=a*c.v[1];z+=a*c.v[2];}return [x,y,z];},
 info:{def:'Actividad eléctrica ventricular caótica sin contracción efectiva: es paro cardiaco.',
 crit:['Ondulaciones irregulares de amplitud y frecuencia variables','No se identifican ondas P, QRS ni T','Gruesa (amplitud mayor) o fina (puede confundirse con asistolia)']}},
{id:'asistolia',cat:'arr',name:'Asistolia',params:[],rhythm:noBeats,noise:0.35,cont:()=>[0,0,0],
 info:{def:'Ausencia de actividad eléctrica ventricular.',
 crit:['Línea prácticamente plana','Sin QRS (pueden verse ondas P aisladas: asistolia con ondas P)','Confirmar en dos derivaciones, revisar cables y aumentar la ganancia para descartar fibrilación ventricular fina']}},
{id:'pausa',cat:'arr',name:'Pausa o paro sinusal',params:[RATE(70,55,90)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pattern:i=>(i%6===4?'pause':'n')}),
 info:{def:'Falta transitoria de descarga del nodo sinusal.',
 crit:['Ausencia súbita de onda P y de QRS','La pausa NO es múltiplo exacto del ciclo PP basal (si lo fuera, sería bloqueo sinoauricular)','Tras la pausa reaparece la P sinusal o un latido de escape','Pausas mayores de 3 segundos son clínicamente significativas']}},

// ===================== BLOQUEOS =====================
{id:'bav1',cat:'blq',name:'Bloqueo auriculoventricular de primer grado',params:[RATE(70,50,95),{key:'pr',label:'Intervalo PR',unit:'milisegundos',min:210,max:400,step:10,def:300}],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pr:()=>g.p.pr/1000}),
 info:{def:'Retraso de la conducción auriculoventricular sin pérdida de latidos.',
 crit:['PR mayor de 200 milisegundos (más de 5 cuadros pequeños)','PR constante','Toda onda P va seguida de QRS','QRS habitualmente estrecho']}},
{id:'wenck',cat:'blq',name:'Bloqueo auriculoventricular de segundo grado Mobitz I (Wenckebach)',params:[RATE(78,60,100,'Frecuencia auricular'),{key:'ciclo',label:'Relación de conducción',type:'select',def:4,options:[{v:3,l:'3:2'},{v:4,l:'4:3'},{v:5,l:'5:4'}]}],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pr:i=>{const k=i%g.p.ciclo;return 0.18+0.16*(1-Math.pow(0.45,k));},pattern:i=>(i%g.p.ciclo===g.p.ciclo-1?'drop':'n')}),
 info:{def:'Fallo intermitente de la conducción auriculoventricular precedido de alargamiento progresivo del PR. Casi siempre el bloqueo está en el nodo auriculoventricular.',
 crit:['PR que se alarga progresivamente latido a latido','Hasta que una onda P no conduce (P sin QRS)','El incremento del PR es cada vez menor, por lo que el RR se acorta antes de la pausa','La pausa mide menos que dos ciclos PP','El primer PR tras la pausa es el más corto; latidos “agrupados”','QRS habitualmente estrecho']}},
{id:'mobitz2',cat:'blq',name:'Bloqueo auriculoventricular de segundo grado Mobitz II',params:[RATE(80,60,100,'Frecuencia auricular'),{key:'ciclo',label:'Relación de conducción',type:'select',def:3,options:[{v:3,l:'3:2'},{v:4,l:'4:3'},{v:5,l:'5:4'}]}],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pr:()=>0.18,vk:'rbbb',pattern:i=>(i%g.p.ciclo===g.p.ciclo-1?'drop':'n')}),
 info:{def:'Fallo súbito de la conducción de una onda P sin alargamiento previo del PR. El bloqueo suele estar por debajo del haz de His.',
 crit:['PR constante en los latidos conducidos (normal o largo)','Ondas P que súbitamente no conducen','El PR después de la pausa es igual al previo','QRS frecuentemente ancho (enfermedad del sistema de His-Purkinje)','La pausa equivale a dos ciclos PP']}},
{id:'bav21',cat:'blq',name:'Bloqueo auriculoventricular 2:1',params:[RATE(90,70,110,'Frecuencia auricular')],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pr:()=>0.2,pattern:i=>(i%2===1?'drop':'n')}),
 info:{def:'Una de cada dos ondas P no conduce. No puede clasificarse como Mobitz I o II con un solo trazo porque nunca hay dos PR consecutivos para comparar.',
 crit:['Relación fija de dos ondas P por cada QRS','PR constante en los latidos conducidos','Frecuencia ventricular igual a la mitad de la auricular','QRS ancho o PR normal sugieren bloqueo infranodal; QRS estrecho con PR largo sugiere nodal']}},
{id:'bav3',cat:'blq',name:'Bloqueo auriculoventricular de tercer grado (completo)',params:[RATE(82,60,110,'Frecuencia auricular'),{key:'vr',label:'Frecuencia del escape',unit:'por minuto',min:25,max:55,step:1,def:36},{key:'esc',label:'Escape',type:'select',def:'pvc2',options:[{v:'pvc2',l:'Ventricular (QRS ancho)'},{v:'n',l:'De la unión (QRS estrecho)'}]}],
 rhythm:g=>dissoc(g,{vrate:()=>g.p.vr,vk:g.p.esc,arate:()=>g.p.rate}),
 info:{def:'Ningún impulso auricular llega a los ventrículos; aurículas y ventrículos laten de forma independiente.',
 crit:['Disociación auriculoventricular completa: PR completamente variable','Intervalos PP regulares e intervalos RR regulares, sin relación entre sí','Frecuencia auricular mayor que la ventricular','Escape de la unión: QRS estrecho a 40–60 por minuto; escape ventricular: QRS ancho a 20–40 por minuto']}},
{id:'brd',cat:'blq',name:'Bloqueo de rama derecha del haz de His',params:[RATE(72,55,100)],rhythm:sinusR(),
 morph:(p,k)=>k==='n'?applyRBBB(normalMorph()):null,
 info:{def:'Retraso o bloqueo de la conducción por la rama derecha: el ventrículo derecho se activa tarde, a través del izquierdo.',
 crit:['QRS de 120 milisegundos o más (incompleto: 110 a 119)','rsR’ o rSR’ en V1 y V2 (patrón en “M” u “orejas de conejo”)','Onda S ancha y empastada en DI, aVL, V5 y V6 (más de 40 milisegundos)','Ondas T invertidas secundarias en V1 a V3','Eje del QRS normal (si está desviado, buscar hemibloqueo asociado: bloqueo bifascicular)']}},
{id:'bri',cat:'blq',name:'Bloqueo de rama izquierda del haz de His',params:[RATE(72,55,100)],rhythm:sinusR(),
 morph:(p,k)=>k==='n'?applyLBBB(normalMorph()):null,
 info:{def:'Bloqueo de la conducción por la rama izquierda: el septum se activa de derecha a izquierda y el ventrículo izquierdo se despolariza tarde.',
 crit:['QRS de 120 milisegundos o más','R ancha, mellada o empastada en DI, aVL, V5 y V6, sin onda q septal','QS o rS profunda en V1 a V3','Segmento ST y onda T discordantes (opuestos a la deflexión principal del QRS)','Tiempo de activación ventricular en V5 y V6 mayor de 60 milisegundos']}},
{id:'hai',cat:'blq',name:'Hemibloqueo (bloqueo fascicular) anterior izquierdo',params:[RATE(72,55,100)],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qrs=[C(14,6,0.28,V(-0.25,0.9,0.35)),C(32,9,0.55,V(0.6,0,0.6)),C(52,11,1.6,V(0.52,-0.75,-0.4)),C(74,8,0.3,V(-0.3,-0.3,-0.5))];m.qrsDur=105;m.tw.v=V(0.7,0.25,0.4);return m;},
 info:{def:'Bloqueo del fascículo anterosuperior de la rama izquierda. Es el hemibloqueo más frecuente porque el fascículo es delgado y tiene irrigación única.',
 crit:['Eje del QRS entre −45° y −90° (desviación izquierda)','qR en DI y aVL','rS en DII, DIII y aVF (S de DIII mayor que S de DII)','QRS menor de 120 milisegundos','Tiempo de activación en aVL de 45 milisegundos o más']}},
{id:'hpi',cat:'blq',name:'Hemibloqueo (bloqueo fascicular) posterior izquierdo',params:[RATE(72,55,100)],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qrs=[C(14,6,0.25,V(0.55,-0.75,0.35)),C(32,9,0.5,V(0.2,0.5,0.6)),C(52,11,1.55,V(-0.45,0.85,-0.3)),C(74,8,0.25,V(0.3,-0.3,-0.4))];m.qrsDur=105;m.tw.v=V(0.4,0.85,0.35);return m;},
 info:{def:'Bloqueo del fascículo posteroinferior de la rama izquierda. Es raro porque el fascículo es grueso y con doble irrigación; es un diagnóstico de exclusión.',
 crit:['Eje del QRS entre +90° y +180° (desviación derecha)','rS en DI y aVL','qR en DIII y aVF','QRS menor de 120 milisegundos','Excluir hipertrofia ventricular derecha, biotipo delgado e infarto lateral']}},

// ===================== ISQUEMIA =====================
{id:'iam_inf',cat:'isq',name:'Infarto con elevación del ST inferior',params:[RATE(68,45,100),FASE],rhythm:sinusR(),
 morph:(p,k)=>k==='n'?stemi(p,V(-0.18,1,0.05),{a:0.55,v:V(0,-1,0.1)}):null,
 info:{def:'Oclusión aguda, habitualmente de la coronaria derecha (80 %) o de la circunfleja, que lesiona la cara inferior.',
 crit:['Elevación del ST en DII, DIII y aVF (al menos 1 milímetro en 2 derivaciones contiguas)','Depresión recíproca del ST en aVL (y DI)','ST de DIII mayor que el de DII y depresión en DI sugieren coronaria derecha','Elevación del ST en V4 derecha (V4R) indica infarto del ventrículo derecho','Fase hiperaguda: ondas T altas y anchas; evolución: ondas Q patológicas e inversión de T']}},
{id:'iam_ant',cat:'isq',name:'Infarto con elevación del ST anterior',params:[RATE(88,55,115),FASE],rhythm:sinusR(),
 morph:(p,k)=>k==='n'?stemi(p,V(0.22,0.08,1),{a:0.7,v:V(-0.15,-0.05,-1),t:22,s:11},{septal:true,loseR:[1,0.35]}):null,
 info:{def:'Oclusión de la arteria descendente anterior. Afecta la mayor masa de miocardio, con más riesgo de insuficiencia cardiaca y choque.',
 crit:['Elevación del ST en V1 a V4 (anteroseptal V1–V3; anterior V3–V4; anterior extenso V1–V6 con DI y aVL)','En V2–V3 el umbral es mayor: 2 milímetros en hombres de 40 años o más, 2.5 en menores de 40 y 1.5 en mujeres','Pérdida de la progresión de la onda R y ondas QS en V1–V3 en evolución','Depresión recíproca en derivaciones inferiores en oclusiones proximales']}},
{id:'iam_lat',cat:'isq',name:'Infarto con elevación del ST lateral',params:[RATE(76,50,105),FASE],rhythm:sinusR(),
 morph:(p,k)=>k==='n'?stemi(p,V(1,-0.38,0.12),{a:0.45,v:V(-1,0.25,0)}):null,
 info:{def:'Lesión de la pared lateral por oclusión de la circunfleja o de una rama diagonal de la descendente anterior.',
 crit:['Elevación del ST en DI, aVL, V5 y V6','Depresión recíproca en DIII y aVF','Lateral alto (solo DI y aVL): primera diagonal','Ondas Q en DI y aVL en la evolución','La circunfleja puede ser eléctricamente “silenciosa” en el electrocardiograma estándar']}},
{id:'iam_post',cat:'isq',name:'Infarto posterior',params:[RATE(76,50,105),FASE],rhythm:sinusR(),
 morph:(p,k)=>k==='n'?stemi(p,V(0,0.1,-1),{a:0.65,v:V(-0.1,0,1),t:38,s:11}):null,
 info:{def:'Lesión de la pared posterior (inferobasal), habitualmente por la circunfleja o la coronaria derecha. Las derivaciones estándar la ven “en espejo”.',
 crit:['Depresión horizontal del ST en V1 a V3 (máxima en V2–V3)','En evolución: onda R alta y ancha en V1–V2 (R/S mayor de 1) con T positiva alta (imagen en espejo de Q e inversión de T)','Elevación del ST de 0.5 milímetros o más en V7–V9 lo confirma','Frecuentemente asociado a infarto inferior o lateral']}},
{id:'subendo',cat:'isq',name:'Isquemia subendocárdica difusa (elevación en aVR)',params:[RATE(98,60,120)],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.st={a:0.29,v:V(-0.86,-0.5,0.05)};m.tw.a=0.2;return m;},
 info:{def:'Isquemia extensa del subendocardio por enfermedad del tronco de la coronaria izquierda, de tres vasos o por desequilibrio grave entre aporte y demanda.',
 crit:['Depresión del ST de 1 milímetro o más en 8 o más derivaciones','Elevación del ST en aVR (y a veces en V1)','Si el ST de aVR está más elevado que el de V1, apoya lesión del tronco','No hay ondas Q nuevas']}},
{id:'wellens',cat:'isq',name:'Síndrome de Wellens',params:[RATE(70,55,95),{key:'tipo',label:'Tipo',type:'select',def:'B',options:[{v:'A',l:'Tipo A (T bifásica)'},{v:'B',l:'Tipo B (T profunda simétrica)'}]}],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();const L={V1:0.35,V2:1,V3:1,V4:0.6,V5:0.15};
   if(p.tipo==='B') m.extras=[{kind:'g',rel:'T',t:0,s:42,a:-0.85,leads:L}];
   else m.extras=[{kind:'g',rel:'T',t:55,s:30,a:-0.55,leads:L}];
   return m;},
 info:{def:'Patrón de ondas T en V2–V3 que indica estenosis crítica proximal de la descendente anterior. Aparece en el periodo SIN dolor.',
 crit:['Tipo B (75 %): ondas T profundas y simétricas en V2–V3 (pueden extenderse V1–V6)','Tipo A (25 %): ondas T bifásicas, primero positivas y luego negativas','Segmento ST isoeléctrico o mínimamente elevado (menos de 1 milímetro)','Sin ondas Q patológicas y con progresión normal de la R','Antecedente reciente de dolor torácico con enzimas normales o poco elevadas']}},

// ===================== ELECTROLITOS Y FÁRMACOS =====================
{id:'hiperk',cat:'elec',name:'Hiperpotasemia',params:[{key:'k',label:'Potasio sérico',unit:'miliequivalentes por litro',min:5.5,max:9.5,step:0.1,def:7.0}],
 rhythm:g=>{const k=g.p.k;const pa=Math.max(0,1-Math.max(0,k-6.3)/1.6);const pm=[C(55,22+Math.max(0,k-6.3)*4,0.13*pa,V(0.5,0.85,0.2))];
   const rate=k>=8?52:72;return sinus(g,{rate:()=>rate,pm,p:pa>0.02,pr:()=>0.16+Math.max(0,k-6.5)*0.04});},
 morph:(p,k)=>{if(k!=='n')return null;const K=p.k,m=normalMorph();
   m.tw.a=Math.min(1.25,0.36+(K-5)*0.26);m.tw.s1=Math.max(24,55-(K-5)*12);m.tw.s2=Math.max(22,35-(K-5)*5);m.tw.v=V(0.5,0.55,0.66);m.qtc=0.38;m.u=null;
   if(K>6.8){const f=1+(K-6.8)*(K>8.3?0.75:0.45);m.qrs.forEach(c=>{c.t*=f;c.s*=f;});m.qrsDur=95*f;}
   if(K>8.3){m.tw.s1=75;m.tw.s2=70;m.tw.a=0.75;m.qtc=0.5;m.qrs.forEach(c=>c.a*=0.8);}
   return m;},
 info:{def:'Potasio sérico mayor de 5.5. Disminuye el potencial de reposo y acelera la repolarización; en niveles altos lentifica la conducción.',
 crit:['5.5–6.5: ondas T altas, picudas, estrechas y simétricas (“en tienda de campaña”), QT corto','6.5–8: onda P aplanada, ancha o ausente y PR prolongado','Más de 8: QRS ancho, bradicardia, ritmo sinoventricular','Fase terminal: patrón en onda sinusoidal, fibrilación ventricular o asistolia','La correlación con la cifra es imperfecta: un electrocardiograma normal no la descarta']}},
{id:'hipok',cat:'elec',name:'Hipopotasemia',params:[RATE(72,55,100),{key:'k',label:'Potasio sérico',unit:'miliequivalentes por litro',min:1.5,max:3.4,step:0.1,def:2.4}],
 rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const K=p.k,m=normalMorph();const d=(3.5-K)/2;
   m.tw.a=0.36*Math.max(0.12,1-d*0.95);m.st={a:0.09*d,v:V(-0.6,-0.66,-0.38)};m.u={a:0.06+d*0.34,s:50,d:-15,v:V(0.4,0.45,0.8)};return m;},

 info:{def:'Potasio sérico menor de 3.5. Prolonga la repolarización y favorece arritmias, sobre todo con digoxina.',
 crit:['Aplanamiento o inversión de la onda T','Depresión del segmento ST','Onda U prominente (más de 1 milímetro o mayor que la T en la misma derivación), mejor vista en V2–V3','Fusión T–U con QT aparentemente largo (en realidad es un intervalo QU)','Extrasístoles, taquicardias y riesgo de torsade de pointes']}},
{id:'hiperca',cat:'elec',name:'Hipercalcemia',params:[RATE(72,55,100)],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qtc=0.31;m.tw.s1=42;return m;},
 info:{def:'Calcio sérico elevado. Acorta la fase 2 del potencial de acción.',
 crit:['QT corto a expensas del segmento ST: la onda T parece iniciar justo al terminar el QRS','Onda T de morfología normal','En casos graves: onda J (de Osborn), bloqueos y bradiarritmias']}},
{id:'hipoca',cat:'elec',name:'Hipocalcemia',params:[RATE(72,55,100)],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qtc=0.53;return m;},
 info:{def:'Calcio sérico bajo. Prolonga la fase 2 del potencial de acción.',
 crit:['QT prolongado a expensas del segmento ST (ST largo y recto)','La onda T conserva su duración y morfología','Puede asociarse a arritmias ventriculares']}},
{id:'qtlargo',cat:'elec',name:'QT largo (congénito o por fármacos)',params:[RATE(65,45,95),{key:'qtc',label:'QT corregido',unit:'milisegundos',min:460,max:640,step:10,def:540}],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qtc=p.qtc/1000;m.tw.s1=72;m.tw.s2=46;m.tw.a=0.3;return m;},
 info:{def:'Prolongación de la repolarización ventricular. Predispone a torsade de pointes y muerte súbita.',
 crit:['QT corregido (fórmula de Bazett: QT dividido entre la raíz cuadrada del RR en segundos) mayor de 450 milisegundos en hombres y de 460 en mujeres','Diagnóstico de síndrome de QT largo congénito: QT corregido de 480 o más (o 460 con síncope inexplicado)','Mayor de 500 milisegundos: alto riesgo de torsade de pointes','Regla rápida: si el QT mide más de la mitad del RR (con frecuencia normal), probablemente está prolongado','Ondas T anchas, melladas o de bajo voltaje']}},
{id:'digital',cat:'elec',name:'Efecto digitálico (digoxina)',params:[RATE(64,45,90)],rhythm:sinusR({pr:()=>0.22}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.st={a:0.3,v:V(-0.62,-0.62,-0.45),shape:'scoop'};m.tw.a=0.14;m.qtc=0.35;m.u=null;return m;},
 info:{def:'Cambios por digoxina en dosis terapéuticas. No equivalen a intoxicación.',
 crit:['Depresión del ST “en cubeta” o en “bigote de Salvador Dalí”, cóncava hacia arriba','Onda T aplanada, invertida o bifásica','QT acortado','PR ligeramente prolongado','Toxicidad: extrasístoles ventriculares (bigeminismo), taquicardia auricular con bloqueo, taquicardia ventricular bidireccional, bloqueos auriculoventriculares']}},
{id:'hipotermia',cat:'elec',name:'Hipotermia (onda J de Osborn)',params:[RATE(42,30,55)],noise:0.7,rhythm:sinusR({pr:()=>0.22}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.jw={t:102,s:13,a:0.62,v:V(0.55,0.75,0.4)};m.qrsDur=115;m.qtc=0.49;return m;},
 info:{def:'Temperatura central menor de 35 °C. Enlentece todas las fases de la conducción y la repolarización.',
 crit:['Onda J de Osborn: “joroba” positiva al final del QRS, en derivaciones inferiores y laterales; su tamaño aumenta con la hipotermia','Bradicardia sinusal','Prolongación de PR, QRS y QT','Artefacto por temblor muscular','Fibrilación auricular y, por debajo de 28 °C, fibrilación ventricular']}},

// ===================== ESTRUCTURALES Y SÍNDROMES =====================
{id:'pericarditis',cat:'otros',name:'Pericarditis aguda',params:[RATE(100,70,125)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,aextra:{pr:160,pr2:[-0.05,-0.085,-0.02]}}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.st={a:0.2,v:V(0.55,0.75,0.38)};return m;},
 info:{def:'Inflamación del pericardio. La lesión epicárdica es difusa, por eso los cambios no respetan territorios coronarios.',
 crit:['Elevación del ST difusa, cóncava (“en silla de montar”), en casi todas las derivaciones excepto aVR y a veces V1','Depresión del segmento PR (mejor vista en DII)','En aVR: depresión del ST y elevación del PR','Sin ondas Q ni depresión recíproca del ST (excepto en aVR y V1)','Evoluciona en 4 estadios: elevación del ST, normalización, inversión de T, normalización']}},
{id:'derrame',cat:'otros',name:'Derrame pericárdico con alternancia eléctrica',params:[RATE(112,90,135)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,vsc:i=>(i%2?0.62:1)}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qrs.forEach(c=>c.a*=0.38);m.tw.a*=0.5;return m;},
 info:{def:'Acumulación de líquido en el pericardio. Si compromete el llenado ventricular produce taponamiento.',
 crit:['Bajo voltaje: QRS menor de 5 milímetros en todas las derivaciones de extremidades o menor de 10 milímetros en precordiales','Alternancia eléctrica: la amplitud del QRS cambia latido a latido por el “bamboleo” del corazón','Taquicardia sinusal','Puede coexistir con cambios de pericarditis']}},
{id:'tep',cat:'otros',name:'Tromboembolia pulmonar (patrón S1Q3T3)',params:[RATE(115,95,140)],rhythm:sinusR({pr:()=>0.14}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qrs[0]=C(15,7,0.32,V(0.87,-0.5,0.2));m.qrs.push(C(84,11,0.65,V(-0.9,0.1,0.42)));m.qrsDur=110;m.tw.v=V(0.78,0.22,-0.58);m.tw.a=0.3;return m;},
 info:{def:'Obstrucción de la circulación pulmonar con sobrecarga aguda del ventrículo derecho.',
 crit:['Taquicardia sinusal: el hallazgo más frecuente','S1Q3T3: onda S en DI, onda Q y T invertida en DIII (clásico, pero poco sensible)','Inversión de T en V1–V4 (sobrecarga del ventrículo derecho)','Bloqueo de rama derecha nuevo, completo o incompleto','Desviación del eje a la derecha; fibrilación auricular','El electrocardiograma puede ser normal']}},
{id:'hvi',cat:'otros',name:'Hipertrofia ventricular izquierda con sobrecarga',params:[RATE(70,55,95)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pm:[C(40,18,0.1,V(0.4,0.85,0.35)),C(90,19,0.1,V(0.6,0.5,-0.6))],pr:()=>0.17}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qrs[2]=C(52,11,2.45,V(0.72,0.4,-0.57));m.qrsDur=105;m.st={a:0.1,v:V(-0.62,-0.2,0.58)};m.tw={a:0.3,v:V(-0.62,-0.15,0.7),s1:58,s2:36};return m;},
 info:{def:'Aumento de la masa del ventrículo izquierdo por sobrecarga de presión o de volumen.',
 crit:['Sokolow-Lyon: S en V1 + R en V5 o V6 de 35 milímetros o más','Cornell: R en aVL + S en V3 mayor de 28 milímetros en hombres o de 20 en mujeres','R en aVL de 11 milímetros o más','Patrón de “sobrecarga”: depresión del ST e inversión asimétrica de T en DI, aVL, V5 y V6','Crecimiento auricular izquierdo y eje desviado a la izquierda frecuentes']}},
{id:'hvd',cat:'otros',name:'Hipertrofia ventricular derecha',params:[RATE(80,60,105)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pm:[C(44,16,0.27,V(0.3,0.9,0.35))]}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qrs=[C(16,7,0.2,V(-0.5,0.2,0.8)),C(40,11,1.35,V(-0.5,0.62,0.62)),C(66,9,0.55,V(-0.6,-0.1,-0.5))];m.qrsDur=100;m.tw={a:0.3,v:V(0.45,0.72,-0.53),s1:55,s2:36};m.st={a:0.06,v:V(0.3,0.3,-0.6)};return m;},
 info:{def:'Aumento de masa del ventrículo derecho, casi siempre por hipertensión pulmonar o cardiopatía congénita.',
 crit:['R dominante en V1: R/S mayor de 1 o R de 7 milímetros o más','Desviación del eje a la derecha (más de +90° a +110°)','S profunda en V5 y V6','Sobrecarga: depresión del ST e inversión de T en V1–V3','Crecimiento auricular derecho (P pulmonar) frecuente']}},
{id:'cai',cat:'otros',name:'Crecimiento auricular izquierdo (P mitral)',params:[RATE(72,55,95)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pr:()=>0.21,pm:[C(36,17,0.14,V(0.4,0.85,0.35)),C(100,18,0.15,V(0.55,0.5,-0.65))]}),
 info:{def:'Dilatación o hipertrofia de la aurícula izquierda; prolonga la duración de la onda P.',
 crit:['Onda P de 120 milisegundos o más','P mellada (bimodal) en DII con separación entre picos de 40 milisegundos o más (“P mitral”)','Componente terminal negativo de la P en V1 de al menos 1 milímetro de profundidad y 40 milisegundos de duración (índice de Morris)']}},
{id:'cad',cat:'otros',name:'Crecimiento auricular derecho (P pulmonar)',params:[RATE(85,60,110)],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,pm:[C(46,16,0.3,V(0.28,0.9,0.38))]}),
 info:{def:'Dilatación o hipertrofia de la aurícula derecha; aumenta la amplitud de la onda P.',
 crit:['Onda P de 2.5 milímetros o más en DII, DIII y aVF (“P pulmonar”), picuda','Duración de la P normal (menor de 120 milisegundos)','Componente inicial positivo de la P en V1 mayor de 1.5 milímetros']}},
{id:'brugada',cat:'otros',name:'Patrón de Brugada tipo 1',params:[RATE(72,55,100)],rhythm:sinusR(),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();const L={V1:1,V2:0.85,V3:0.15};
   m.extras=[{kind:'g',t:96,s:12,a:0.5,leads:L},{kind:'st',a:0.3,t:-45,s:30,leads:L},{kind:'g',rel:'T',t:10,s:42,a:-0.55,leads:L}];return m;},
 info:{def:'Canalopatía (con frecuencia del canal de sodio) que predispone a fibrilación ventricular y muerte súbita, típicamente durante el sueño o con fiebre.',
 crit:['Tipo 1 (el único diagnóstico): elevación del ST de 2 milímetros o más en V1–V2 con morfología “en domo” (descendente, convexa) seguida de onda T negativa','Puede ser espontáneo o inducido por fiebre o por bloqueadores de canales de sodio (prueba farmacológica)','Tipo 2 (“en silla de montar”) no es diagnóstico por sí solo','Mejor visto colocando V1–V2 uno o dos espacios intercostales más arriba']}},
{id:'wpw',cat:'otros',name:'Preexcitación (Wolff-Parkinson-White)',params:[RATE(72,55,100)],rhythm:sinusR({pr:()=>0.095}),
 morph:(p,k)=>{if(k!=='n')return null;const m=normalMorph();m.qrs.forEach(c=>c.t+=35);m.qrs.unshift(C(28,19,0.75,V(0.5,0.55,0.65)));m.qrs[1].a=0;m.qrsDur=125;m.tw.a=0.2;m.tw.v=V(0.4,0.4,-0.2);return m;},
 info:{def:'Existencia de una vía accesoria auriculoventricular que activa parte del ventrículo antes que el sistema normal. Síndrome: preexcitación más taquiarritmias.',
 crit:['PR corto: menor de 120 milisegundos','Onda delta: empastamiento inicial del QRS','QRS ensanchado (110–120 milisegundos o más)','Alteraciones secundarias del ST y de la onda T','La polaridad de la onda delta ayuda a localizar la vía']}},
{id:'mp_vvi',cat:'otros',name:'Marcapasos ventricular (modo VVI)',params:[RATE(70,50,90,'Frecuencia programada')],
 rhythm:g=>dissoc(g,{vrate:()=>g.p.rate,vk:'paced',arate:()=>88}),
 info:{def:'Estimulación desde el ventrículo derecho. Código VVI: estimula el Ventrículo, detecta el Ventrículo y se Inhibe si detecta latidos propios.',
 crit:['Espícula vertical estrecha inmediatamente antes de cada QRS','QRS ancho con morfología de bloqueo de rama izquierda (estimulación del ventrículo derecho) y eje superior','ST y T discordantes','Ondas P disociadas si hay ritmo auricular propio','Fallas: de captura (espícula sin QRS), de detección (espículas inapropiadas) y de estimulación (pausas sin espícula)']}},
{id:'mp_ddd',cat:'otros',name:'Marcapasos bicameral (modo DDD)',params:[RATE(70,55,90,'Frecuencia programada')],
 rhythm:g=>sinus(g,{rate:()=>g.p.rate,vk:'paced',pr:()=>0.17,aextra:{spike:true}}),
 info:{def:'Estimulación secuencial de aurícula y ventrículo. Código DDD: estimula y Detecta en ambas cámaras (Dual) con respuesta Dual (inhibe o dispara).',
 crit:['Espícula auricular seguida de onda P','Intervalo auriculoventricular programado (habitualmente 120–200 milisegundos)','Espícula ventricular seguida de QRS ancho tipo bloqueo de rama izquierda','Mantiene la sincronía auriculoventricular']}}
];

// ---------- Información clínica complementaria (causas, conducta, perla) ----------
const EXTRA={
 taqui_sinusal:{causas:'Fiebre, dolor, ansiedad, ejercicio, hipovolemia o hemorragia, anemia, hipoxemia, sepsis, hipertiroidismo, tromboembolia pulmonar, insuficiencia cardiaca, fármacos (salbutamol, atropina), cafeína, abstinencia alcohólica.',conducta:'Tratar la causa. No se “trata el número”: frenar una taquicardia compensadora (por ejemplo, en hipovolemia) puede ser dañino.',perla:'Taquicardia sinusal sin explicación en un paciente hospitalizado: piensa en tromboembolia pulmonar, sangrado o sepsis.',refs:['G','TSV']},
 bradi_sinusal:{causas:'Deportistas, sueño, aumento del tono vagal, betabloqueadores, calcioantagonistas no dihidropiridínicos, digoxina, amiodarona, hipotiroidismo, hipotermia, hipertensión intracraneal, infarto inferior, enfermedad del nodo sinusal.',conducta:'Asintomático: observar. Con datos de inestabilidad (hipotensión, alteración del estado de alerta, choque, dolor isquémico, insuficiencia cardiaca aguda): atropina 1 miligramo intravenoso, repetir cada 3 a 5 minutos, máximo 3 miligramos; si no responde, marcapasos transcutáneo o infusión de dopamina o adrenalina.',perla:'Bradicardia + hipertensión arterial + respiración irregular = reflejo de Cushing (hipertensión intracraneal).',refs:['ALS','BRADI']},
 arritmia_sinusal:{causas:'Fisiológica, sobre todo en niños y jóvenes (refleja buen tono vagal).',conducta:'Ninguna.',perla:'Si la irregularidad sigue a la respiración y todas las P son idénticas, es fisiológica.',refs:['G']},
 esv:{causas:'Personas sanas, cafeína, alcohol, tabaco, estrés, enfermedad pulmonar, crecimiento auricular, hipertiroidismo.',conducta:'Suelen ser benignas: retirar desencadenantes. Betabloqueador si producen síntomas. Muchas extrasístoles auriculares pueden preceder a fibrilación auricular.',perla:'Pausa no compensadora = auricular; pausa compensadora completa = ventricular.',refs:['G']},
 ev:{causas:'Personas sanas, hipopotasemia, hipomagnesemia, isquemia, miocardiopatías, insuficiencia cardiaca, digoxina, hipoxemia, estimulantes.',conducta:'Corregir potasio y magnesio y buscar cardiopatía estructural (ecocardiograma). Betabloqueador si hay síntomas. Una carga elevada (por ejemplo, más del 10 % de los latidos en el monitoreo Holter de 24 horas) puede producir miocardiopatía y se considera ablación.',perla:'Bigeminismo: una extrasístole tras cada latido normal; trigeminismo: una de cada tres.',refs:['G','TV']},
 fa:{causas:'Hipertensión, valvulopatía mitral, insuficiencia cardiaca, cardiopatía isquémica, edad, hipertiroidismo, alcohol, apnea del sueño, obesidad, posoperatorio de cirugía cardiaca, tromboembolia pulmonar.',conducta:'Inestable: cardioversión eléctrica sincronizada. Estable: control de frecuencia (betabloqueador; diltiazem o verapamilo si la fracción de eyección es conservada; digoxina) y valorar control de ritmo. Anticoagulación según la escala CHA2DS2-VA (insuficiencia cardiaca, hipertensión, edad, diabetes, ictus previo, enfermedad vascular). Si dura más de 24 horas o se desconoce su inicio: anticoagular al menos 3 semanas o descartar trombo con ecocardiograma transesofágico antes de cardiovertir.',perla:'Irregularmente irregular y sin ondas P: fibrilación auricular hasta demostrar lo contrario.',refs:['FA','ALS']},
 flutter:{causas:'Las mismas que la fibrilación auricular; también tras cirugía cardiaca o cardiopatía congénita.',conducta:'Similar a la fibrilación auricular (incluida la anticoagulación). La cardioversión eléctrica sincronizada suele funcionar con baja energía. Ablación del istmo cavotricuspídeo en el flutter típico recurrente (alta tasa de éxito).',perla:'Taquicardia regular de QRS estrecho a 150 por minuto: busca ondas F escondidas (flutter 2:1). La adenosina o las maniobras vagales las desenmascaran.',refs:['TSV','G']},
 tsv:{causas:'Sustrato congénito (doble vía nodal). Más frecuente en mujeres jóvenes; desencadenada por extrasístoles, cafeína, estrés.',conducta:'Inestable: cardioversión eléctrica sincronizada. Estable: maniobras vagales (Valsalva modificada), luego adenosina 6 miligramos intravenosa en bolo rápido con bolo de solución salina; si no cede, 12 miligramos. Alternativas: verapamilo, diltiazem o betabloqueador. Tratamiento definitivo: ablación de la vía lenta.',perla:'Pseudo r’ en V1 y pseudo S en cara inferior durante la taquicardia = reentrada intranodal típica.',refs:['TSV','ALS']},
 tam:{causas:'Enfermedad pulmonar obstructiva crónica descompensada, hipoxemia, hipomagnesemia, hipopotasemia, intoxicación por teofilina, insuficiencia cardiaca.',conducta:'Tratar la enfermedad pulmonar, oxigenar y corregir magnesio y potasio. No responde a cardioversión. Verapamilo o betabloqueador cardioselectivo si persiste con repercusión.',perla:'Se confunde con fibrilación auricular, pero aquí sí hay ondas P: de tres o más formas distintas.',refs:['TSV','G']},
 union:{causas:'Disfunción o bradicardia sinusal, aumento del tono vagal, infarto inferior, intoxicación digitálica (ritmo de la unión acelerado), fármacos, posoperatorio cardiaco.',conducta:'Tratar la causa y suspender fármacos cronotrópicos negativos. Si hay inestabilidad: atropina y marcapasos como en otras bradicardias.',perla:'P negativa en cara inferior con PR corto = origen en la unión o auricular bajo.',refs:['G','BRADI']},
 riva:{causas:'Reperfusión tras fibrinólisis o angioplastia, intoxicación digitálica, miocardiopatías, cocaína.',conducta:'Suele ser benigno y autolimitado; no se suprime con antiarrítmicos (puede ser el ritmo de rescate). Vigilancia.',perla:'Ritmo ancho y lento tras reperfundir un infarto = signo de reperfusión, no se trata.',refs:['G','TV']},
 tv:{causas:'Cicatriz de infarto previo (la más frecuente), isquemia aguda, miocardiopatías dilatada o hipertrófica, displasia arritmogénica, alteraciones electrolíticas, fármacos.',conducta:'Sin pulso: algoritmo de paro (desfibrilación). Con pulso e inestable: cardioversión eléctrica sincronizada. Estable: amiodarona 150 miligramos intravenosa en 10 minutos (o procainamida) y cardioversión electiva. Toda taquicardia de QRS ancho se trata como ventricular hasta demostrar lo contrario.',perla:'Disociación auriculoventricular, latidos de captura y latidos de fusión confirman taquicardia ventricular.',refs:['TV','ALS']},
 torsade:{causas:'QT largo congénito o adquirido: fármacos (macrólidos, quinolonas, haloperidol, ondansetrón, metadona, antiarrítmicos clase IA y III), hipopotasemia, hipomagnesemia, bradicardia, hipotermia.',conducta:'La taquicardia ventricular polimorfa se considera siempre inestable: desfibrilación inmediata (no sincronizada). Sulfato de magnesio 2 gramos intravenoso. Suspender fármacos que prolongan el QT y corregir potasio. Si recurre por bradicardia: aumentar la frecuencia (marcapasos transitorio o isoproterenol).',perla:'El fármaco clave es el sulfato de magnesio, aun con magnesio sérico normal.',refs:['ALS','TV']},
 fv:{causas:'Isquemia aguda (causa principal de muerte súbita), cicatriz de infarto, miocardiopatías, canalopatías (Brugada, QT largo), electrolitos, electrocución, hipotermia grave.',conducta:'Paro cardiaco: reanimación cardiopulmonar de alta calidad y desfibrilación inmediata (bifásica según el fabricante, habitualmente 120–200 julios; monofásica 360 julios). Adrenalina 1 miligramo cada 3 a 5 minutos después del segundo choque; amiodarona 300 miligramos y luego 150 (o lidocaína). Buscar causas reversibles.',perla:'La fibrilación ventricular fina puede parecer asistolia: revisa en dos derivaciones y sube la ganancia.',refs:['ALS']},
 asistolia:{causas:'Evolución de un paro prolongado, hipoxia, acidosis, hiperpotasemia, hipotermia, sobredosis, bloqueo completo sin escape.',conducta:'Ritmo NO desfibrilable: compresiones de alta calidad, adrenalina 1 miligramo lo antes posible y cada 3 a 5 minutos, manejo de la vía aérea y búsqueda de causas reversibles (hipovolemia, hipoxia, acidosis, alteraciones del potasio, hipotermia, neumotórax a tensión, taponamiento, tóxicos, trombosis coronaria o pulmonar).',perla:'Antes de declarar asistolia: cables conectados, ganancia aumentada y dos derivaciones.',refs:['ALS']},
 pausa:{causas:'Enfermedad del nodo sinusal, aumento del tono vagal, fármacos (betabloqueadores, calcioantagonistas, digoxina), apnea del sueño, hiperpotasemia.',conducta:'Suspender fármacos cronotrópicos negativos y buscar causas reversibles. Marcapasos definitivo si las pausas se correlacionan con síntomas (síncope, mareo).',perla:'Pausa múltiplo exacto del ciclo = bloqueo sinoauricular; si no es múltiplo = paro sinusal.',refs:['BRADI','MP']},
 bav1:{causas:'Aumento del tono vagal, deportistas, fármacos (betabloqueadores, calcioantagonistas, digoxina, amiodarona), fiebre reumática, enfermedad de Lyme, fibrosis degenerativa, infarto inferior.',conducta:'No requiere tratamiento; revisar fármacos. Vigilar si coexiste con bloqueo de rama.',perla:'Toda P conduce; solo se alarga el PR (más de un cuadro grande).',refs:['BRADI','G']},
 wenck:{causas:'Tono vagal aumentado (deportistas, sueño), fármacos que frenan el nodo, infarto inferior, miocarditis.',conducta:'Generalmente benigno. Si hay síntomas o inestabilidad: atropina (útil porque el bloqueo es nodal) y retirar fármacos.',perla:'Latidos agrupados con PR creciente = Wenckebach; el PR que sigue a la pausa es el más corto.',refs:['BRADI','G']},
 mobitz2:{causas:'Enfermedad degenerativa del sistema de conducción, infarto anterior, miocardiopatías, posoperatorio valvular.',conducta:'Riesgo alto de progresar a bloqueo completo: indicación de marcapasos definitivo aun sin síntomas (si no hay causa reversible). Si hay inestabilidad: marcapasos transcutáneo; la atropina suele ser ineficaz y puede empeorar el grado de bloqueo.',perla:'PR fijo con ondas P bloqueadas de forma súbita = marcapasos.',refs:['MP','BRADI','ALS']},
 bav21:{causas:'Puede ser nodal (como Wenckebach) o infranodal (como Mobitz II).',conducta:'Valorar el nivel del bloqueo: QRS ancho o falta de respuesta a atropina sugieren infranodal y se maneja como bloqueo avanzado (marcapasos).',perla:'En el 2:1 no hay dos PR consecutivos para comparar: no puedes llamarlo Mobitz I ni II solo con el trazo.',refs:['BRADI','MP']},
 bav3:{causas:'Fibrosis degenerativa del sistema de conducción, infarto inferior (nodal, suele ser transitorio) o anterior (infranodal, peor pronóstico), fármacos, hiperpotasemia, enfermedad de Lyme, cirugía valvular, congénito (lupus materno).',conducta:'Inestable: atropina (eficaz solo si el escape es estrecho), marcapasos transcutáneo, infusión de dopamina o adrenalina, luego marcapasos transvenoso. Marcapasos definitivo si no hay causa reversible.',perla:'P y QRS cada uno a su propio ritmo: PP regular, RR regular, sin relación entre ellos.',refs:['BRADI','MP','ALS']},
 brd:{causas:'Variante normal, comunicación interauricular, tromboembolia pulmonar, cor pulmonale, cardiopatía isquémica, enfermedad degenerativa, enfermedad de Chagas (con hemibloqueo anterior).',conducta:'Aislado y asintomático no requiere tratamiento. Si es nuevo, buscar causa (por ejemplo, tromboembolia pulmonar). Bloqueo de rama derecha con hemibloqueo anterior = bloqueo bifascicular.',perla:'Mnemotecnia “MaRRoW”: M en V1 y W en V6 en la rama derecha.',refs:['AHA3','G']},
 bri:{causas:'Hipertensión, cardiopatía isquémica, miocardiopatía dilatada, estenosis aórtica, fibrosis degenerativa; raro en corazones sanos.',conducta:'Con síntomas de isquemia, un bloqueo de rama izquierda se maneja con estrategia de reperfusión urgente como un infarto con elevación del ST. Criterios de Sgarbossa: elevación concordante del ST de 1 milímetro o más (5 puntos), depresión concordante del ST de 1 milímetro o más en V1–V3 (3 puntos), elevación discordante del ST de 5 milímetros o más (2 puntos); 3 puntos o más sugieren infarto. Con insuficiencia cardiaca y fracción de eyección de 35 % o menos considerar resincronización.',perla:'Mnemotecnia “WiLLiaM”: W en V1 y M en V6 en la rama izquierda. Usa Sgarbossa para buscar infarto.',refs:['AHA3','SCA','MP']},
 hai:{causas:'Hipertensión, cardiopatía isquémica, fibrosis degenerativa, enfermedad de Chagas, tras reemplazo valvular aórtico.',conducta:'No requiere tratamiento propio. Valorar si forma parte de un bloqueo bifascicular (con rama derecha) o trifascicular.',perla:'El fascículo anterior es el más vulnerable: es el hemibloqueo más común.',refs:['AHA3','G']},
 hpi:{causas:'Cardiopatía isquémica extensa, fibrosis; casi siempre junto con bloqueo de rama derecha.',conducta:'No requiere tratamiento propio; buscar enfermedad del sistema de conducción.',perla:'Antes de diagnosticarlo descarta hipertrofia derecha, biotipo delgado e infarto lateral.',refs:['AHA3']},
 iam_inf:{causas:'Rotura de placa aterosclerótica con trombosis en la coronaria derecha o la circunfleja.',conducta:'Reperfusión urgente: angioplastia primaria (objetivo menor de 120 minutos desde el diagnóstico); si no es posible a tiempo, fibrinólisis en los primeros 10 minutos tras el diagnóstico (dentro de las 12 horas de evolución). Doble antiagregación y anticoagulación. Si hay infarto del ventrículo derecho (elevación del ST en V4R) evitar nitratos y diuréticos y dar volumen. Vigilar bradicardias y bloqueos auriculoventriculares.',perla:'En todo infarto inferior toma derivaciones derechas (V4R) antes de dar nitratos.',refs:['SCA','UDMI','AHA6']},
 iam_ant:{causas:'Oclusión trombótica de la descendente anterior (proximal si incluye V1 y depresión inferior).',conducta:'Reperfusión urgente (angioplastia primaria; fibrinólisis si no es posible a tiempo), doble antiagregación, anticoagulación. Vigilar insuficiencia cardiaca, choque cardiogénico y complicaciones mecánicas.',perla:'La descendente anterior irriga la mayor parte del ventrículo izquierdo: es el infarto de peor pronóstico.',refs:['SCA','UDMI','AHA6']},
 iam_lat:{causas:'Oclusión de la circunfleja o de una diagonal.',conducta:'Igual que todo infarto con elevación del ST: reperfusión urgente.',perla:'Elevación sutil en DI y aVL con depresión en DIII: no la subestimes.',refs:['SCA','UDMI']},
 iam_post:{causas:'Oclusión de la circunfleja o de una coronaria derecha dominante.',conducta:'Es equivalente de infarto con elevación del ST: reperfusión urgente. Tomar V7–V9 ante depresión aislada del ST en V1–V3 con dolor.',perla:'Depresión del ST en V1–V3: voltea mentalmente el trazo (imagen en espejo) y toma V7–V9.',refs:['SCA','UDMI']},
 subendo:{causas:'Lesión del tronco de la coronaria izquierda, enfermedad de tres vasos, o isquemia por desequilibrio (anemia grave, taquiarritmia, choque).',conducta:'Síndrome coronario agudo de muy alto riesgo: si hay inestabilidad hemodinámica, dolor refractario o arritmias, coronariografía inmediata (menos de 2 horas). Tratar también la causa del desequilibrio.',perla:'Elevación en aVR más depresión difusa del ST: piensa en el tronco de la coronaria izquierda.',refs:['SCA','AHA6']},
 wellens:{causas:'Estenosis crítica proximal de la arteria descendente anterior.',conducta:'Tratar como síndrome coronario agudo de alto riesgo: coronariografía temprana. Está contraindicada la prueba de esfuerzo por riesgo de infarto anterior extenso.',perla:'Paciente sin dolor con T negativas profundas en V2–V3: Wellens hasta demostrar lo contrario; nada de prueba de esfuerzo.',refs:['SCA','G']},
 hiperk:{causas:'Insuficiencia renal, fármacos (inhibidores de la enzima convertidora de angiotensina, antagonistas del receptor de angiotensina, espironolactona, trimetoprima), acidosis, rabdomiólisis, hemólisis, síndrome de lisis tumoral, insuficiencia suprarrenal.',conducta:'Con cambios electrocardiográficos: 1) estabilizar la membrana con gluconato de calcio al 10 % intravenoso lento (10 a 30 mililitros en 2 a 5 minutos, repetible); 2) redistribuir: insulina rápida 10 unidades con glucosa 25 gramos, salbutamol nebulizado, bicarbonato si hay acidosis; 3) eliminar: diuréticos de asa, quelantes intestinales, hemodiálisis.',perla:'El calcio no baja el potasio: protege al miocardio. Es lo primero cuando el electrocardiograma ya cambió.',refs:['ESP','G']},
 hipok:{causas:'Diuréticos, vómito, diarrea, hiperaldosteronismo, insulina, salbutamol, hipomagnesemia, alcalosis.',conducta:'Reponer potasio (oral si es leve; intravenoso si es grave o con arritmias, con velocidad limitada y monitorización). Corregir el magnesio.',perla:'Si el potasio no sube, revisa el magnesio.',refs:['G','AHA4']},
 hiperca:{causas:'Hiperparatiroidismo primario y cáncer (90 %), intoxicación por vitamina D, sarcoidosis, inmovilización.',conducta:'Hidratación con solución salina, bisfosfonato intravenoso, calcitonina en casos graves; tratar la causa.',perla:'Calcio alto, QT corto; calcio bajo, QT largo (siempre por el segmento ST).',refs:['G']},
 hipoca:{causas:'Hipoparatiroidismo (posterior a tiroidectomía), deficiencia de vitamina D, insuficiencia renal, pancreatitis, hipomagnesemia, transfusión masiva.',conducta:'Gluconato de calcio intravenoso si hay síntomas (tetania, convulsiones, arritmias); corregir el magnesio y la causa.',perla:'Signos de Chvostek y Trousseau más QT largo = hipocalcemia.',refs:['G']},
 qtlargo:{causas:'Congénito (tipo 1: ejercicio y natación; tipo 2: estímulos auditivos, posparto; tipo 3: sueño o reposo). Adquirido: fármacos (macrólidos, quinolonas, antipsicóticos, ondansetrón, metadona, antiarrítmicos), hipopotasemia, hipomagnesemia, hipocalcemia, bradicardia, hipotermia, hemorragia subaracnoidea.',conducta:'Suspender fármacos que prolongan el QT y corregir electrolitos. En el congénito: betabloqueador (nadolol o propranolol) y desfibrilador implantable en alto riesgo.',perla:'QT corregido mayor de 500 milisegundos = alto riesgo de torsade de pointes.',refs:['TV','AHA4']},
 digital:{causas:'Uso de digoxina (insuficiencia cardiaca, control de frecuencia en fibrilación auricular). La toxicidad aumenta con hipopotasemia, insuficiencia renal, edad avanzada, amiodarona o verapamilo.',conducta:'El efecto no requiere tratamiento. En intoxicación: suspender digoxina, corregir potasio y magnesio, y fragmentos de anticuerpos antidigoxina si hay arritmias graves o hiperpotasemia importante.',perla:'La “cubeta” indica efecto digitálico, no necesariamente intoxicación.',refs:['G','ESP']},
 hipotermia:{causas:'Exposición al frío, inmersión, intoxicaciones, hipotiroidismo, sepsis, edad avanzada.',conducta:'Recalentamiento (pasivo, activo externo o interno según la gravedad). Movilizar con cuidado (puede precipitar fibrilación ventricular). En paro: reanimación prolongada durante el recalentamiento.',perla:'“Nadie está muerto hasta que esté caliente y muerto.”',refs:['ESP','G']},
 pericarditis:{causas:'Viral o idiopática (la más frecuente), tuberculosis (importante en México), posinfarto o tras cirugía cardiaca, urémica, autoinmune, neoplásica.',conducta:'Diagnóstico con 2 o más de: dolor torácico pericárdico, frote pericárdico, cambios electrocardiográficos típicos, derrame pericárdico. Tratamiento: ácido acetilsalicílico o antiinflamatorio no esteroideo más colchicina, y restricción del ejercicio.',perla:'Elevación difusa del ST + depresión del PR + elevación del PR en aVR = pericarditis, no infarto.',refs:['PERI','G']},
 derrame:{causas:'Pericarditis, tuberculosis, neoplasias, uremia, hipotiroidismo, traumatismo, disección aórtica.',conducta:'Ecocardiograma urgente. Si hay taponamiento (hipotensión, ingurgitación yugular, ruidos cardiacos apagados = tríada de Beck; pulso paradójico): pericardiocentesis.',perla:'Bajo voltaje + alternancia eléctrica + taquicardia = derrame importante, piensa en taponamiento.',refs:['PERI','G']},
 tep:{causas:'Trombosis venosa profunda (inmovilización, cirugía, cáncer, embarazo, anticonceptivos, trombofilias).',conducta:'Probabilidad clínica (escala de Wells o de Ginebra), dímero D si la probabilidad no es alta, angiotomografía pulmonar. Anticoagulación; trombólisis si hay choque (alto riesgo).',perla:'El hallazgo más frecuente es la taquicardia sinusal; el S1Q3T3 es clásico pero poco frecuente.',refs:['TEP','G']},
 hvi:{causas:'Hipertensión arterial (la más frecuente), estenosis aórtica, miocardiopatía hipertrófica, coartación aórtica, insuficiencia aórtica o mitral.',conducta:'Confirmar con ecocardiograma y controlar la causa (sobre todo la presión arterial).',perla:'El electrocardiograma es específico pero poco sensible para hipertrofia: un trazo normal no la descarta.',refs:['AHA5','G']},
 hvd:{causas:'Hipertensión pulmonar, enfermedad pulmonar obstructiva crónica (cor pulmonale), estenosis pulmonar, estenosis mitral, cardiopatías congénitas (tetralogía de Fallot), tromboembolia pulmonar crónica.',conducta:'Ecocardiograma y estudio de la causa.',perla:'R alta en V1: diferencial entre hipertrofia derecha, infarto posterior, bloqueo de rama derecha, preexcitación y dextrocardia.',refs:['AHA5','G']},
 cai:{causas:'Estenosis o insuficiencia mitral, hipertensión, hipertrofia ventricular izquierda, insuficiencia cardiaca.',conducta:'Ecocardiograma; tratar la causa. Predispone a fibrilación auricular.',perla:'“P mitral” = P ancha y bimodal; recuerda la estenosis mitral.',refs:['AHA5','G']},
 cad:{causas:'Enfermedad pulmonar obstructiva crónica, hipertensión pulmonar, cardiopatías congénitas, estenosis tricuspídea.',conducta:'Estudiar la causa (pulmonar o cardiaca).',perla:'“P pulmonar” = P alta y picuda; piensa en enfermedad pulmonar.',refs:['AHA5','G']},
 brugada:{causas:'Genética (más frecuente en hombres jóvenes, sobre todo del sudeste asiático); desenmascarado por fiebre, fármacos bloqueadores de sodio, alcohol o cocaína.',conducta:'Evitar fármacos desencadenantes, tratar la fiebre de inmediato. Desfibrilador automático implantable si hubo paro cardiaco recuperado o síncope arrítmico. Estudiar a familiares.',perla:'La fiebre desenmascara el Brugada: antipirético de inmediato.',refs:['BRU','TV']},
 wpw:{causas:'Vía accesoria congénita (haz de Kent). Asociada a anomalía de Ebstein.',conducta:'Taquicardia ortodrómica (QRS estrecho): manejo como taquicardia supraventricular. Fibrilación auricular preexcitada (QRS anchos, irregulares y muy rápidos): NO usar bloqueadores del nodo (adenosina, verapamilo, diltiazem, betabloqueadores, digoxina); cardioversión eléctrica si hay inestabilidad, o procainamida o ibutilida. Tratamiento definitivo: ablación de la vía accesoria.',perla:'Fibrilación auricular rápida con QRS anchos y variables en un joven: piensa en preexcitación y evita frenar el nodo.',refs:['TSV','G']},
 mp_vvi:{causas:'Bloqueo auriculoventricular avanzado, fibrilación auricular con respuesta lenta, enfermedad del nodo sinusal.',conducta:'Verificar captura (cada espícula seguida de QRS) y detección. Ante falla: revisar umbral, cable y batería.',perla:'Un QRS ancho tipo rama izquierda precedido de espícula indica captura ventricular correcta.',refs:['MP','G']},
 mp_ddd:{causas:'Bloqueo auriculoventricular con nodo sinusal funcional, enfermedad del sistema de conducción.',conducta:'Comprobar captura auricular y ventricular y el intervalo programado.',perla:'Dos espículas por latido: una antes de la P y otra antes del QRS.',refs:['MP']}
};
const BASEINFO={
 normal:{},
};
for(const d of DEFS){ const e=EXTRA[d.id]; if(e){ Object.assign(d.info,{causas:e.causas,conducta:e.conducta,perla:e.perla}); d.info.refs=e.refs; } }

// ---------- Vista de papel / monitor ----------
const LEAD_LABEL=['DI','DII','DIII','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
const LAYOUT4=[[0,3,6,9],[1,4,7,10],[2,5,8,11]];
const LAYOUT2=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
const ECG_THEMES={
  paper:{bg:'#fffaf8',minor:'#f7d9d4',major:'#eaa79f',trace:'#141414',label:'#6b1f1a',ann:'#0a5fd1',sep:'#c0675e'},
  monitor:{bg:'#03100b',minor:'#0a2318',major:'#123c29',trace:'#4cf7a0',label:'#9be3bd',ann:'#ffd166',sep:'#2f7a56'}
};
const FS=500; // muestras por segundo
function tPeakOf(gen,e){const m=e.m||gen.morph(e.k);const rr=Math.min(2,Math.max(0.28,e.rr||0.8));const qt=Math.max(m.qrsDur+120,m.qtc*Math.sqrt(rr)*1000);return {tp:qt-2.3*m.tw.s2,qt,m};}

class ECGView{
  constructor(canvas,opt){
    this.c=canvas; this.ctx=canvas.getContext('2d'); this.opt=Object.assign({strip:true,stripLead:1,single:null,dur:6},opt||{});
    this.speed=25; this.gain=10; this.style='paper'; this.waves=false; this.tau=0; this.origin=null;
    this.grid=document.createElement('canvas'); this.gctx=this.grid.getContext('2d');
    this.buf=new Array(12).fill(0); this.prev={}; this.lastN=0; this.gen=null;
  }
  setGen(g){this.gen=g;}
  layout(){
    const o=this.opt, z=o.zoom||1, cssW=Math.max(260,(this.c.parentElement&&this.c.parentElement.clientWidth)||600)*z;
    const dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,4/z));
    const single=o.single!=null;
    this.cols=single?1:(cssW>=640?4:2);
    this.rows=single?[[o.single]]:(this.cols===4?LAYOUT4:LAYOUT2);
    this.cellMM=single?o.dur*25:62.5;
    this.calMM=7; this.rowMM=single?(o.rowMM||32):25; this.stripMM=(o.strip&&!single)?27:0; this.topMM=1;
    if(!single&&o.maxH){ let best=null; for(const cols of [4,2]){const tot=this.calMM+cols*62.5, h=this.topMM+(12/cols)*25+this.stripMM+1; const px=Math.min(cssW/tot,o.maxH/h); const sc=cols===4?px/0.72:px; if(!best||sc>best.sc)best={cols,px,sc};}
      this.cols=best.cols; this.rows=this.cols===4?LAYOUT4:LAYOUT2; }
    this.totalMM=this.calMM+this.cols*this.cellMM; this.pxmm=cssW/this.totalMM;
    const hMM=this.topMM+this.rows.length*this.rowMM+this.stripMM+1;
    if(!single&&o.maxH&&hMM*this.pxmm>o.maxH){this.pxmm=Math.max(1.3,o.maxH/hMM);}
    this.W=Math.round(this.totalMM*this.pxmm); this.H=Math.round(hMM*this.pxmm); this.dpr=dpr;
    for(const cv of [this.c,this.grid]){cv.width=Math.round(this.W*dpr);cv.height=Math.round(this.H*dpr);}
    this.c.style.width=this.W+'px'; this.c.style.height=this.H+'px';
    this.ctx.setTransform(dpr,0,0,dpr,0,0); this.gctx.setTransform(dpr,0,0,dpr,0,0);
    this.cellT=this.cellMM/this.speed; this.L=this.cols*this.cellT;
    this.drawGrid();
  }
  baseY(r){return (this.topMM+r*this.rowMM+this.rowMM*0.6)*this.pxmm;}
  stripY(){return (this.topMM+this.rows.length*this.rowMM+this.stripMM*0.62)*this.pxmm;}
  uOf(t){return this.origin!=null?(t-this.origin):(((t%this.L)+this.L)%this.L);}
  drawGrid(){
    const g=this.gctx, th=ECG_THEMES[this.style], p=this.pxmm, W=this.W, H=this.H;
    g.fillStyle=th.bg; g.fillRect(0,0,W,H);
    const nX=Math.ceil(W/p), nY=Math.ceil(H/p);
    if(p>=2){g.strokeStyle=th.minor; g.lineWidth=0.6; g.beginPath();
      for(let i=0;i<=nX;i++){if(i%5){const x=Math.round(i*p)+0.5;g.moveTo(x,0);g.lineTo(x,H);}}
      for(let j=0;j<=nY;j++){if(j%5){const y=Math.round(j*p)+0.5;g.moveTo(0,y);g.lineTo(W,y);}} g.stroke();}
    g.strokeStyle=th.major; g.lineWidth=1; g.beginPath();
    for(let i=0;i<=nX;i+=5){const x=Math.round(i*p)+0.5;g.moveTo(x,0);g.lineTo(x,H);}
    for(let j=0;j<=nY;j+=5){const y=Math.round(j*p)+0.5;g.moveTo(0,y);g.lineTo(W,y);} g.stroke();
    // pulsos de calibración y etiquetas
    g.strokeStyle=th.trace; g.lineWidth=1.3; g.fillStyle=th.label;
    g.font=`600 ${Math.max(10,Math.min(14,p*3.4))}px -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif`;
    const cal=(y)=>{const h=this.gain*p;g.beginPath();g.moveTo(1*p,y);g.lineTo(2*p,y);g.lineTo(2*p,y-h);g.lineTo(5*p,y-h);g.lineTo(5*p,y);g.lineTo(6.5*p,y);g.stroke();};
    this.rows.forEach((row,r)=>{const y=this.baseY(r);cal(y);
      row.forEach((lead,c)=>{const x0=(this.calMM+c*this.cellMM)*p;g.fillText(LEAD_LABEL[lead],x0+1.2*p,(this.topMM+r*this.rowMM)*p+4.2*p);
        if(c>0){g.save();g.strokeStyle=th.sep;g.lineWidth=1.4;g.beginPath();g.moveTo(x0,y-3*p);g.lineTo(x0,y+3*p);g.stroke();g.restore();}});});
    if(this.stripMM){const y=this.stripY();cal(y);g.fillText(LEAD_LABEL[this.opt.stripLead]+' · tira de ritmo',(this.calMM+1.2)*p,(this.topMM+this.rows.length*this.rowMM)*p+4.2*p);}
  }
  clear(){this.ctx.drawImage(this.grid,0,0,this.grid.width,this.grid.height,0,0,this.W,this.H);this.prev={};}
  restore(x0,x1,y0,y1){x0=Math.max(0,Math.floor(x0));x1=Math.min(this.W,Math.ceil(x1));if(x1<=x0)return;const d=this.dpr;
    this.ctx.drawImage(this.grid,x0*d,y0*d,(x1-x0)*d,(y1-y0)*d,x0,y0,x1-x0,y1-y0);}
  colX(u){const col=Math.min(this.cols-1,Math.floor(u/this.cellT));return [col,(this.calMM+col*this.cellMM+(u-col*this.cellT)*this.speed)*this.pxmm];}
  eraseAhead(t){
    const gap=0.11, w=Math.max(4,0.02*this.speed*this.pxmm+3);
    const u=this.uOf(t+gap); if(this.origin!=null)return;
    const [col,x]=this.colX(u); const p=this.pxmm;
    const y0=this.topMM*p, y1=(this.topMM+this.rows.length*this.rowMM)*p;
    const xe=(this.calMM+(col+1)*this.cellMM)*p;
    this.restore(x-1,Math.min(x+w,xe),y0,y1);
    if(this.stripMM){const xs=(this.calMM+u*this.speed)*p;this.restore(xs-1,xs+w,y1,this.H);}
  }
  reset(t){this.tau=t||0;this.lastN=Math.floor(this.tau*FS);this.clear();}
  drawTo(t,erase){
    if(!this.gen)return; const N=Math.floor(t*FS); if(N<=this.lastN)return;
    if(N-this.lastN>FS*this.L*1.2){this.lastN=N-Math.floor(FS*this.L);this.clear();}
    const ctx=this.ctx, th=ECG_THEMES[this.style], p=this.pxmm, k=this.gain*p, buf=this.buf;
    ctx.strokeStyle=th.trace; ctx.lineWidth=this.style==='monitor'?1.6:1.3; ctx.lineJoin='round'; ctx.lineCap='round';
    if(erase){for(let n=this.lastN+1;n<=N;n+=3)this.eraseAhead(n/FS);this.eraseAhead(N/FS);}
    ctx.beginPath();
    const rows=this.rows, nr=rows.length, sy=this.stripMM?this.stripY():0, sl=this.opt.stripLead;
    for(let n=this.lastN+1;n<=N;n++){
      const t=n/FS, u=this.uOf(t); if(u<0||u>this.L)continue;
      const [col,x]=this.colX(u); this.gen.value(t,buf);
      for(let r=0;r<nr;r++){const lead=rows[r][col];const y=this.baseY(r)-buf[lead]*k;const pv=this.prev[r];
        if(pv&&pv.c===col&&pv.u<u&&u-pv.u<0.05){ctx.moveTo(pv.x,pv.y);ctx.lineTo(x,y);} this.prev[r]={c:col,u,x,y};}
      if(this.stripMM){const xs=(this.calMM+u*this.speed)*p, ys=sy-buf[sl]*k, pv=this.prev.s;
        if(pv&&pv.u<u&&u-pv.u<0.05){ctx.moveTo(pv.x,pv.y);ctx.lineTo(xs,ys);} this.prev.s={u,x:xs,y:ys};}
    }
    ctx.stroke();
    if(this.waves&&this.stripMM)this.annotate(this.lastN/FS-0.25,N/FS-0.25);
    this.lastN=N;
  }
  annotate(t0,t1){
    const g=this.gen, ctx=this.ctx, th=ECG_THEMES[this.style], p=this.pxmm;
    const yTop=(this.topMM+this.rows.length*this.rowMM)*p+8.2*p, yBot=this.H-1.4*p;
    ctx.save(); ctx.fillStyle=th.ann; ctx.font=`700 ${Math.max(10,Math.min(13,p*3.2))}px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif`; ctx.textAlign='center';
    const put=(tt,txt,low)=>{if(tt>t0&&tt<=t1){const u=this.uOf(tt);const x=(this.calMM+u*this.speed)*p;if(x<(this.calMM+1)*p)return;ctx.fillText(txt,x,low?yBot:yTop);}};
    for(let i=Gen.lb(g.A,t0-0.2);i<g.A.length&&g.A[i].t<t1;i++){const e=g.A[i];put(e.t+(e.m[0]?e.m[0].t:50)/1000,'P');}
    for(let i=Gen.lb(g.Vn,t0-1);i<g.Vn.length&&g.Vn[i].t<t1;i++){const e=g.Vn[i];const o=tPeakOf(g,e);put(e.t+0.045,'QRS',true);if(o.m.tw.a>0.03)put(e.t+o.tp/1000,'T');
      if(o.m.u&&o.m.u.a>0.1)put(e.t+(o.qt+70+(o.m.u.d||0))/1000,'U');}
    ctx.restore();
  }
  renderStatic(t0,chrono){
    this.origin=chrono?t0:null; this.clear(); this.lastN=Math.floor(t0*FS); this.drawTo(t0+this.L-1/FS,false); this.tau=t0+this.L;
    if(this.waves&&this.stripMM)this.annotate(t0+this.L-0.25,t0+this.L);
  }
  hit(x,y){
    const p=this.pxmm, ry=(y/p-this.topMM)/this.rowMM;
    if(ry>=this.rows.length) return this.stripMM?this.opt.stripLead:null;
    const r=Math.max(0,Math.floor(ry)); const c=Math.min(this.cols-1,Math.max(0,Math.floor((x/p-this.calMM)/this.cellMM)));
    return this.rows[r][c];
  }
  timeAtX(x){return (this.origin||0)+(x/this.pxmm-this.calMM)/this.speed;}
  xAtTime(t){return (this.calMM+(t-(this.origin||0))*this.speed)*this.pxmm;}
}

window.ECGM={LEADS,LI,LEAD_DIR,LEAD_LABEL,LAYOUT4,LAYOUT2,ECG_THEMES,FS,Gen,ECGView,DEFS,CATS,REFS,tPeakOf,
  normalMorph,pvcMorph,pacedMorph,applyRBBB,applyLBBB,sinus,irregularAF,dissoc,flutterGen,matGen,noBeats,
  P_SINUS,P_RETRO,P_ECTOPIC,P_PEAK,P_LOWINV,P_BIF,C,V,sig,mulberry32};
})();
