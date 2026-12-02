/* GCHE2 · Electrocardiograma: corazón animado en corte de cuatro cámaras, sincronizado con el trazo.
   Lee los latidos que genera el motor (aurículas en gen.A, ventrículos en gen.Vn) y, para cada instante,
   pinta el frente de activación: aurículas en amarillo (onda P), pausa en el nodo auriculoventricular (segmento PR),
   ventrículos en verde (QRS) y recuperación en morado (onda T). Cambia según la patología. */
(()=>{
'use strict';
const M=window.ECGM;if(!M)return;
const NS='http://www.w3.org/2000/svg';
const COL={atr:'#ffc94d',ven:'#5fd068',rec:'#b48ce0',nodo:'#ff9f0a',bloq:'#ff3b30',lesion:'#ff3b30',isq:'#ff9f0a'};

/* geometría del corte (viendo de frente: la derecha del paciente queda a la izquierda) */
const G={
  epi:'M120 258C84 244 38 206 29 156C23 122 28 88 44 64C58 43 82 34 104 40C112 42 117 45 120 50C125 43 137 37 151 36C177 34 200 50 210 76C220 104 216 140 208 170C196 212 160 244 120 258Z',
  ra:'M44 116C40 92 47 70 63 60C79 52 98 56 106 70C110 80 110 100 110 116Z',
  la:'M131 116C131 96 131 78 137 66C147 50 172 48 188 60C200 72 204 94 200 116Z',
  rv:'M40 131L110 131L110 213C96 216 74 205 59 186C47 170 40 152 40 131Z',
  lv:'M134 131L195 131C197 161 189 196 167 220C157 230 145 236 134 237Z',
  vcs:'M48 10C49 26 52 44 56 58L72 56C68 42 66 26 66 10Z',
  ao:'M120 50C118 34 122 20 136 14C150 8 166 12 174 22',
  sa:[58,63],av:[116,121],
  inter:['M58 63C80 56 100 70 112 118','M58 63C76 84 96 98 112 118','M58 63C58 92 84 112 112 118'],
  bach:'M66 58C96 44 136 44 174 58',
  his:'M116 124L120 150',
  rr:'M120 150C114 170 110 190 97 209',
  rl:'M120 150C126 172 132 198 148 223',
  pkd:['M97 209C80 205 60 190 49 160','M97 209C88 186 80 160 62 140'],
  pki:['M148 223C172 214 194 184 199 150','M140 196C160 188 180 168 190 140'],
  vacc:'M195 108L201 140',
  cable:'M57 6C57 40 66 92 82 124C94 150 100 188 100 212',
  cable2:'M61 6C62 30 68 48 80 54'
};
const ZONAS={
  inferior:'M30 210L210 210L210 262L30 262Z',
  anterior:'M96 205L160 205L160 262L96 262Z M108 150L136 150L136 210L108 210Z',
  septal:'M108 128L136 128L136 214L108 214Z',
  lateral:'M184 122L222 122L222 220L184 220Z',
  posterior:'M164 118L222 118L222 166L164 166Z',
  derecho:'M24 128L106 128L106 230L24 230Z'
};
/* modo del corazón según la patología del catálogo */
const MODO={
  fa:{atr:'fa'},flutter:{atr:'flutter'},tam:{atr:'multi'},union:{atr:'retro'},
  brd:{rama:'der'},bri:{rama:'izq'},hai:{rama:'hai'},hpi:{rama:'hpi'},
  wpw:{acc:1},fv:{ven:'caos'},torsade:{ven:'caos'},asistolia:{ven:'nada'},
  mp_vvi:{cable:1,disoc:1},tv:{disoc:1},riva:{disoc:1},bav3:{disoc:1,bav3:1},mp_ddd:{cable:2},
  iam_inf:{zona:'inferior',tipo:'lesion',arteria:'coronaria derecha (o circunfleja)'},
  iam_ant:{zona:'anterior',tipo:'lesion',arteria:'descendente anterior'},
  iam_lat:{zona:'lateral',tipo:'lesion',arteria:'circunfleja o rama diagonal'},
  iam_post:{zona:'posterior',tipo:'lesion',arteria:'circunfleja o coronaria derecha'},
  wellens:{zona:'anterior',tipo:'isq',arteria:'descendente anterior proximal (estenosis crítica)'},
  subendo:{zona:'subendo',tipo:'isq',arteria:'varias arterias o tronco de la coronaria izquierda'},
  hvi:{grueso:'izq'},hvd:{grueso:'der'},cai:{auricula:'izq'},cad:{auricula:'der'},
  derrame:{peri:'derrame'},pericarditis:{peri:'inflamado'},tep:{grueso:'dilatado'},brugada:{zona:'derecho',tipo:'isq',arteria:''}
};
const el=(tag,at,par)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e};
let uid=0;

class Corazon{
  constructor(host){
    this.id='ekh'+(++uid);this.host=host;this.def=null;this.modo={};this.fijo=null;
    const s=el('svg',{viewBox:'0 0 240 268',class:'ek-heart','aria-label':'Corazón en corte de cuatro cámaras con el sistema de conducción'});
    this.svg=s;const d=el('defs',{},s),id=this.id;
    const clip=(n,f)=>{const c=el('clipPath',{id:id+n},d);f(c);return `url(#${id+n})`};
    this.cA=clip('a',c=>el('rect',{x:0,y:0,width:240,height:125},c));
    this.cV=clip('v',c=>el('rect',{x:0,y:125,width:240,height:150},c));
    this.cVD=clip('vd',c=>el('rect',{x:0,y:125,width:121,height:150},c));
    this.cVI=clip('vi',c=>el('rect',{x:121,y:125,width:130,height:150},c));
    this.cEpi=clip('e',c=>el('path',{d:G.epi},c));
    this.wA=el('circle',{cx:58,cy:63,r:0},el('clipPath',{id:id+'wa'},d));
    this.wD=el('circle',{cx:110,cy:190,r:0},el('clipPath',{id:id+'wd'},d));
    this.wI=el('circle',{cx:128,cy:176,r:0},el('clipPath',{id:id+'wi'},d));
    const pat=el('pattern',{id:id+'p',width:6,height:6,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},d);
    el('rect',{width:3,height:6,fill:COL.lesion,opacity:.55},pat);
    const grad=el('radialGradient',{id:id+'g',cx:'50%',cy:'45%',r:'60%'},d);el('stop',{offset:'0','stop-color':'#fff','stop-opacity':.22},grad);el('stop',{offset:'1','stop-color':'#fff','stop-opacity':0},grad);
    el('path',{d:G.vcs,class:'ekh-vaso'},s);el('path',{d:G.ao,class:'ekh-ao'},s);
    this.peri=el('path',{d:G.epi,class:'ekh-peri'},s);
    el('path',{d:G.epi,class:'ekh-musculo'},s);
    /* capas de activación (se ven solo en el músculo, porque las cavidades van encima) */
    const capa=(clipZona,clipOla,color)=>{const g1=el('g',{'clip-path':clipZona},s);const g2=el('g',{'clip-path':clipOla},g1);return el('path',{d:G.epi,fill:color,opacity:0},g2)};
    this.fA=capa(this.cA,`url(#${id}wa)`,COL.atr);
    this.fD=capa(this.cVD,`url(#${id}wd)`,COL.ven);
    this.fI=capa(this.cVI,`url(#${id}wi)`,COL.ven);
    const gr=el('g',{'clip-path':this.cV},s);this.fR=el('path',{d:G.epi,fill:COL.rec,opacity:0},gr);
    /* actividad caótica: fibrilación auricular y ventricular */
    this.caoA=el('g',{'clip-path':this.cA},s);this.caoV=el('g',{'clip-path':this.cV},s);
    const gCa=el('g',{'clip-path':this.cEpi},this.caoA),gCv=el('g',{'clip-path':this.cEpi},this.caoV);
    this.mA=[[52,82],[70,64],[92,74],[84,100],[146,68],[176,64],[190,96],[152,102],[60,104]].map(([x,y])=>({c:el('circle',{cx:x,cy:y,r:0,fill:COL.atr},gCa),f:6+Math.random()*5,ph:Math.random()*6.3}));
    this.mV=[[52,160],[80,200],[118,170],[150,214],[190,170],[176,140],[70,140],[130,240],[200,130]].map(([x,y])=>({c:el('circle',{cx:x,cy:y,r:0,fill:COL.ven},gCv),f:3+Math.random()*4,ph:Math.random()*6.3}));
    this.flu=el('circle',{cx:78,cy:90,r:0,fill:COL.atr},gCa);
    /* zona lesionada o isquémica */
    this.zona=el('path',{d:'',class:'ekh-zona',fill:`url(#${id}p)`,'clip-path':this.cEpi},s);
    el('path',{d:G.epi,fill:`url(#${id}g)`,'pointer-events':'none'},s);
    /* cavidades */
    this.cav={};['ra','la','rv','lv'].forEach(k=>{this.cav[k]=el('path',{d:G[k],class:'ekh-cav'},s)});
    el('path',{d:'M44 124L110 124M134 124L200 124',class:'ekh-valv'},s);
    this.sub=el('path',{d:G.lv,class:'ekh-sub'},s);
    /* sistema de conducción */
    const cond=el('g',{class:'ekh-cond'},s);
    const ruta=(dd,cl)=>{const b=el('path',{d:dd,class:'ekh-via '+(cl||'')},cond);const l=el('path',{d:dd,class:'ekh-luz '+(cl||'')},cond);const L=b.getTotalLength?b.getTotalLength()||1:120;l.style.strokeDasharray=L;l.style.strokeDashoffset=L;return {b,l,L}};
    this.vInter=G.inter.map(x=>ruta(x));this.vBach=ruta(G.bach);this.vHis=ruta(G.his,'his');
    this.vRD=ruta(G.rr,'rama');this.vRI=ruta(G.rl,'rama');
    this.vPD=G.pkd.map(x=>ruta(x,'pk'));this.vPI=G.pki.map(x=>ruta(x,'pk'));
    this.vAcc=ruta(G.vacc,'acc');
    this.cab=el('path',{d:G.cable,class:'ekh-cable'},s);this.cab2=el('path',{d:G.cable2,class:'ekh-cable'},s);
    this.punta=el('circle',{cx:100,cy:212,r:3.6,class:'ekh-punta'},s);this.punta2=el('circle',{cx:80,cy:54,r:3.2,class:'ekh-punta'},s);
    this.chispa=el('circle',{cx:100,cy:212,r:0,fill:'#fff'},s);
    this.nSA=el('ellipse',{cx:58,cy:63,rx:6.5,ry:4.6,class:'ekh-nodo'},s);
    this.nAV=el('ellipse',{cx:116,cy:121,rx:6,ry:4.2,class:'ekh-nodo'},s);
    this.xRD=el('path',{d:'M108 166l8 8m0-8l-8 8',class:'ekh-x'},s);this.xRI=el('path',{d:'M124 168l8 8m0-8l-8 8',class:'ekh-x'},s);
    this.xAV=el('path',{d:'M111 128l10 10m0-10l-10 10',class:'ekh-x'},s);
    const t=(x,y,txt)=>{const e=el('text',{x,y,class:'ekh-tx'},s);e.textContent=txt;return e};
    t(70,94,'AD');t(160,92,'AI');t(70,178,'VD');t(160,182,'VI');
    host.appendChild(s);
    this.setDef(null);
  }
  setDef(def){
    this.def=def;const m=this.modo=(def&&MODO[def.id])||{};
    const ver=(e,on)=>{e.style.display=on?'':'none'};
    ver(this.vAcc.b,!!m.acc);ver(this.vAcc.l,!!m.acc);
    ver(this.cab,!!m.cable);ver(this.punta,!!m.cable);ver(this.cab2,m.cable===2);ver(this.punta2,m.cable===2);
    ver(this.xRD,m.rama==='der');ver(this.xRI,m.rama==='izq');
    ver(this.caoA,m.atr==='fa'||m.atr==='flutter');ver(this.caoV,m.ven==='caos');
    this.mA.forEach(o=>ver(o.c,m.atr==='fa'));ver(this.flu,m.atr==='flutter');
    const z=m.zona&&m.zona!=='subendo'?ZONAS[m.zona]:'';this.zona.setAttribute('d',z);
    this.zona.setAttribute('fill',m.tipo==='isq'?COL.isq:`url(#${this.id}p)`);this.zona.style.opacity=m.tipo==='isq'?.45:1;
    ver(this.sub,m.zona==='subendo');
    this.cav.lv.classList.toggle('grueso',m.grueso==='izq');this.cav.rv.classList.toggle('grueso',m.grueso==='der');
    this.cav.rv.classList.toggle('dilatado',m.grueso==='dilatado');
    this.cav.la.classList.toggle('grande',m.auricula==='izq');this.cav.ra.classList.toggle('grande',m.auricula==='der');
    this.peri.setAttribute('class','ekh-peri'+(m.peri?' '+m.peri:''));
    this.svg.classList.toggle('sin-actividad',m.ven==='nada');
  }
  /* qué pasa en el corazón en el instante t (segundos del motor) */
  fase(gen,t){
    const A=gen.A,V=gen.Vn,mo=this.modo;
    let a=null;for(let i=M.Gen.lb(A,t+0.0001)-1;i>=0&&i>=A.length-400;i--){if(A[i].t<=t){a=A[i];break}}
    let v=null;for(let i=M.Gen.lb(V,t+0.0001)-1;i>=0;i--){if(V[i].t<=t){v=V[i];break}}
    const r={t,a,v,atr:0,ven:0,rec:0,pr:0,nombre:'Diástole',desc:'Reposo eléctrico: el corazón se llena de sangre y espera el siguiente impulso.',col:'#8e8e93',fase:'dia'};
    if(a){const m0=a.m[0],m1=a.m[a.m.length-1];const p0=a.t+Math.max(0,m0.t-2.2*m0.s)/1000,p1=a.t+(m1.t+2.4*m1.s)/1000;
      r.pIni=p0;r.pFin=p1;r.atr=t<p0?0:Math.min(1,(t-p0)/(p1-p0));r.tA=t-p0;
      const sig=V[M.Gen.lb(V,a.t)];r.conduce=!mo.disoc&&sig&&sig.t-a.t<0.5&&sig.t>a.t;
      if(t>=p0&&t<p1){r.fase='p';r.nombre='Onda P';r.desc=mo.atr==='retro'?'Las aurículas se activan de abajo hacia arriba: el impulso nace en la unión auriculoventricular y sube.':'Despolarización de las aurículas: el impulso sale del nodo sinusal y recorre ambas aurículas.';r.col=COL.atr}
      else if(t>=p1&&r.conduce&&t<sig.t){r.fase='pr';r.pr=(t-p1)/Math.max(0.01,sig.t-p1);r.nombre='Segmento PR';r.desc='Pausa en el nodo auriculoventricular: el impulso se retrasa para que las aurículas terminen de vaciarse en los ventrículos.';r.col='#5ac8c8'}
      else if(t>=p1&&!r.conduce&&t-p1<0.32&&(!v||v.t<a.t)){r.fase='bloq';if(mo.disoc&&!mo.bav3){r.nombre='Onda P disociada';r.desc='Las aurículas laten a su propio ritmo, sin relación con los ventrículos (disociación auriculoventricular).';r.col='#ff9f0a'}else{r.nombre='Onda P bloqueada';r.desc=mo.bav3?'Bloqueo completo: ninguna onda P pasa a los ventrículos; un marcapasos de escape los activa por su cuenta.':'El impulso llega al nodo auriculoventricular y no pasa a los ventrículos: no hay QRS después de esta onda P.';r.col=COL.bloq}}
    }
    if(v){const o=M.tPeakOf(gen,v),m=o.m,dt=(t-v.t)*1000,q=m.qrsDur,t0=o.tp-2.2*m.tw.s1,t1=o.tp+2.4*m.tw.s2;
      r.k=v.k;r.qrs=q;r.vdt=dt;r.vm=m;
      if(dt<q){r.fase='qrs';r.ven=dt/q;r.nombre='Complejo QRS';r.desc=v.k==='pvc'||v.k==='pvc2'?'Despolarización de los ventrículos desde un foco ventricular: el impulso no usa el sistema de His y Purkinje, por eso el QRS es ancho.':v.k==='paced'?'El marcapasos estimula la punta del ventrículo derecho (espícula) y desde ahí se activan los ventrículos.':'Despolarización de los ventrículos: el impulso baja por el haz de His, sus ramas y las fibras de Purkinje.';r.col=COL.ven}
      else if(dt<t0){r.fase='st';r.ven=1;r.nombre='Segmento ST';r.desc='Los ventrículos están completamente despolarizados (meseta del potencial de acción, fase 2). Normalmente está a nivel de la línea de base.';r.col='#ff7aa2'}
      else if(dt<t1){r.fase='t';r.ven=1;r.rec=(dt-t0)/(t1-t0);r.nombre='Onda T';r.desc='Repolarización de los ventrículos: el músculo se recupera para el siguiente latido (fase 3 del potencial de acción).';r.col=COL.rec}
      else if(dt<o.qt+170&&m.u&&m.u.a>0.03){r.fase='u';r.ven=0;r.nombre='Onda U';r.desc='Pequeña onda después de la T; se atribuye a la repolarización tardía de las fibras de Purkinje y de los músculos papilares.';r.col='#64c8e6'}
    }
    if(this.def){const id=this.def.id;
      if(mo.ven==='caos'){r.fase='caos';r.nombre=id==='torsade'?'Torsade de pointes':'Fibrilación ventricular';r.desc='Actividad eléctrica caótica de los ventrículos: no hay contracción eficaz ni pulso.';r.col=COL.bloq}
      if(mo.ven==='nada'){r.fase='nada';r.nombre='Asistolia';r.desc='Sin actividad eléctrica: ni aurículas ni ventrículos se activan.';r.col='#8e8e93'}
      if(mo.atr==='fa'&&(r.fase==='dia'||r.fase==='p')){r.fase='fa';r.nombre='Ondas f';r.desc='Las aurículas fibrilan: cientos de microrreentradas desorganizadas, sin onda P; el nodo deja pasar impulsos de forma irregular.';r.col=COL.atr}
      if(mo.atr==='flutter'&&(r.fase==='dia'||r.fase==='p')){r.fase='fl';r.nombre='Ondas F de flutter';r.desc='Un circuito de macrorreentrada gira en la aurícula derecha alrededor de la válvula tricúspide, unas 300 veces por minuto (dientes de sierra).';r.col=COL.atr}
    }
    return r;
  }
  update(gen,t,now){
    const f=this.fase(gen,t),mo=this.modo,op=(e,v)=>{e.setAttribute('opacity',v.toFixed(3))};
    const luz=(v,p)=>{v.l.style.strokeDashoffset=(v.L*(1-Math.max(0,Math.min(1,p)))).toFixed(1)};
    /* aurículas */
    let ra=0,oa=0;if(f.a&&mo.atr!=='fa'&&mo.atr!=='flutter'){const tA=t-f.pIni;const dur=f.pFin-f.pIni;
      if(tA>=0){ra=Math.min(1,tA/dur)*200;oa=tA<dur?1:Math.max(0,1-(tA-dur)/0.22)}
      const o=this.origenA(f.a);this.wA.setAttribute('cx',o[0]);this.wA.setAttribute('cy',o[1]);}
    this.wA.setAttribute('r',ra.toFixed(1));op(this.fA,oa*.95);
    const pP=f.a&&t>=f.pIni?(t-f.pIni)/(f.pFin-f.pIni):0;const vivo=f.a&&t-f.pIni<0.5;
    this.vInter.forEach(v=>luz(v,vivo&&mo.atr!=='retro'?pP*1.4:0));luz(this.vBach,vivo&&mo.atr!=='retro'?pP*1.2:0);
    this.nSA.classList.toggle('on',f.fase==='p'&&pP<0.35&&mo.atr!=='retro'&&mo.atr!=='multi');
    /* nodo auriculoventricular y bloqueos */
    this.nAV.classList.toggle('on',f.fase==='pr'||(f.fase==='p'&&mo.atr==='retro'));
    this.nAV.classList.toggle('bloq',f.fase==='bloq');this.xAV.style.display=f.fase==='bloq'?'':'none';
    /* ventrículos */
    let rD=0,rI=0,ov=0,orc=0,his=0,bD=0,bI=0,pD=0,pI=0;const k=f.k,q=f.qrs||100;
    const ecto=k==='pvc'||k==='pvc2'||k==='paced';
    if(f.v&&mo.ven!=='caos'&&mo.ven!=='nada'){const dt=f.vdt;
      if(f.fase==='qrs'||f.fase==='st'||f.fase==='t'){
        const x=Math.min(1,dt/q);let oD=[110,192],oI=[128,176],sD=0,sI=0.0,vD=1,vI=1;
        if(ecto){const o=k==='paced'?[100,212]:k==='pvc2'?[50,162]:[198,162];oD=oI=o;sD=sI=0}
        else if(mo.rama==='der'){sD=0.42;vD=1.7;oD=[116,176]}
        else if(mo.rama==='izq'){sI=0.38;vI=1.6;oI=[124,178];oD=[108,196]}
        else if(mo.acc){oI=[198,130];}
        const rad=(s,vel)=>x<s?0:Math.min(1,(x-s)/(1-s))*175*Math.min(1.25,vel);
        rD=rad(sD,vD);rI=rad(sI,vI);if(mo.acc){rD=Math.max(0,(x-0.25)/0.75)*175}
        this.wD.setAttribute('cx',oD[0]);this.wD.setAttribute('cy',oD[1]);this.wI.setAttribute('cx',oI[0]);this.wI.setAttribute('cy',oI[1]);
        ov=f.fase==='t'?Math.max(0,1-f.rec):1;orc=f.fase==='t'?Math.sin(Math.PI*Math.min(1,f.rec))*.85:0;
        if(!ecto){his=f.fase==='qrs'?1:0;bD=mo.rama==='der'?Math.min(.3,x*2):x*3;bI=mo.rama==='izq'?Math.min(.3,x*2):x*3;pD=(x-.25)*2.4;pI=(x-.22)*2.4;if(f.fase!=='qrs'){bD=bI=pD=pI=0}}
      }
    }
    if(f.fase==='pr'){his=Math.max(0,(f.pr-.6)/.4)}
    this.wD.setAttribute('r',rD.toFixed(1));this.wI.setAttribute('r',rI.toFixed(1));op(this.fD,ov*.95);op(this.fI,ov*.95);op(this.fR,orc);
    luz(this.vHis,his);luz(this.vRD,bD);luz(this.vRI,bI);this.vPD.forEach(v=>luz(v,pD));this.vPI.forEach(v=>luz(v,pI));
    if(mo.acc)luz(this.vAcc,f.fase==='pr'||f.fase==='qrs'&&f.ven<.4?1:0);
    /* marcapasos: chispa en la punta del cable */
    const esp=k==='paced'&&f.fase==='qrs'&&f.vdt<26;this.chispa.setAttribute('r',esp?(9*(1-f.vdt/26)).toFixed(1):0);
    if(mo.cable===2){const ea=f.fase==='p'&&pP<.2;this.punta2.classList.toggle('on',ea)}
    /* actividad caótica */
    const s=now/1000;
    if(mo.atr==='fa')this.mA.forEach(o=>{const v=Math.max(0,Math.sin(o.f*s*6.283+o.ph));o.c.setAttribute('r',(v*16).toFixed(1));o.c.setAttribute('opacity',(.35+v*.5).toFixed(2))});
    if(mo.atr==='flutter'){const a=(t*5%1)*6.283;this.flu.setAttribute('cx',(78+30*Math.cos(a)).toFixed(1));this.flu.setAttribute('cy',(92+26*Math.sin(a)).toFixed(1));this.flu.setAttribute('r',20);this.flu.setAttribute('opacity',.85)}
    if(mo.ven==='caos')this.mV.forEach(o=>{const v=Math.max(0,Math.sin(o.f*s*6.283+o.ph));o.c.setAttribute('r',(v*22).toFixed(1));o.c.setAttribute('opacity',(.3+v*.55).toFixed(2))});
    return f;
  }
  origenA(a){const m=a.m;if(m===M.P_RETRO)return [116,121];if(m===M.P_ECTOPIC)return [170,70];if(m===M.P_PEAK)return [80,96];if(m===M.P_LOWINV)return [92,110];if(m===M.P_BIF)return [150,60];return G.sa}
}
Corazon.MODO=MODO;Corazon.COL=COL;
window.ECGH={Corazon};
})();
