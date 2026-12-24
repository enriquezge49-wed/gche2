/* GECHIEN 1.22.0 · Estudio: reconoce el horario de clases en un PDF con texto (window.HOR).
   Todo se lee en el dispositivo; nada se sube a internet. Entiende tres formatos:
   A) cuadrícula: días en columnas y horas en renglones; B) tabla: una materia por renglón y su hora bajo cada día;
   C) lista: «Cardiología, lunes y miércoles de 7:00 a 9:00». El alumno siempre revisa el resultado antes de guardarlo. */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {icon,toast,vib}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const DR=[/^lun(es)?$/,/^mar(tes)?$/,/^mie(r|rc|rcoles)?$/,/^jue(ves)?$/,/^vie(r|rnes)?$/,/^sab(ado)?$/,/^dom(ingo)?$/];
const dia=t=>{const x=norm(t).replace(/[^a-z]/g,'');return DR.findIndex(r=>r.test(x))};
/* horas: 7:00, 07.00, 7:00 am, 1:00 p. m. Sin «am», de 1 a 6 se toma como tarde, salvo que venga con cero (06:00) */
const RH='(\\d{1,2})[:.](\\d{2})(?::\\d{2})?\\s*(a\\.?\\s?m\\b\\.?|p\\.?\\s?m\\b\\.?|hrs?\\b\\.?|h\\b)?';
const hora=(h,m,s)=>{const cero=/^0/.test(h);h=+h;m=+m;if(h>24||m>59)return NaN;const x=norm(s||'').replace(/[^a-z]/g,'');if(x==='pm'&&h<12)h+=12;else if(x==='am'&&h===12)h=0;else if(x!=='am'&&!cero&&h>0&&h<7)h+=12;return h+m/60};
const rango=(a,b)=>{if(b<=a&&b+12<=24&&b+12>a)b+=12;return b>a&&b-a<=14?[a,b]:null};
const RX=()=>new RegExp(RH+'\\s*(?:-|–|—|/|\\ba\\b|\\bal\\b|\\bhasta\\b)*\\s*(?:las\\s*)?'+RH,'gi'),R1=()=>new RegExp(RH,'gi');
const rangos=t=>{const o=[];for(const m of String(t).matchAll(RX())){let a=hora(m[1],m[2],m[3]),b=hora(m[4],m[5],m[6]);if(norm(m[6]||'').startsWith('p')&&!m[3]&&a<12&&+m[1]<+m[4]%12)a=+m[1]+12+ +m[2]/60;const r=isNaN(a)||isNaN(b)?null:rango(a,b);if(r)o.push(r)}return o};
const sinH=t=>String(t).replace(RX(),' ').replace(R1(),' ').replace(/\s+/g,' ').trim();

/* palabras con su posición y líneas horizontales de la página (las orillas de cada celda) */
const lee=async(lib,pg)=>{const vp=pg.getViewport({scale:1}),U=lib.Util,tc=await pg.getTextContent(),W=[];
  for(const it of tc.items){if(!it.str||!it.str.trim())continue;const m=U.transform(vp.transform,it.transform),h=Math.hypot(m[2],m[3])||10,cw=it.width/Math.max(1,it.str.length);let p=0;
    for(const w of it.str.split(/(\s+)/)){if(w.trim())W.push({t:w,x:m[4]+p*cw,x2:m[4]+(p+w.length)*cw,y:m[5]-h*.35,h});p+=w.length}}
  W.forEach(w=>w.cx=(w.x+w.x2)/2);
  const L=[],VL=[];try{const op=await pg.getOperatorList(),O=lib.OPS;let C=vp.transform.slice();const st=[],seg=(x0,y0,x1,y1)=>{const a=U.applyTransform([x0,y0],C),b=U.applyTransform([x1,y1],C);if(Math.abs(a[1]-b[1])<1.6&&Math.abs(a[0]-b[0])>12)L.push([Math.min(a[0],b[0]),Math.max(a[0],b[0]),(a[1]+b[1])/2]);else if(Math.abs(a[0]-b[0])<1.6&&Math.abs(a[1]-b[1])>6)VL.push((a[0]+b[0])/2)};
    op.fnArray.forEach((f,i)=>{const a=op.argsArray[i];if(f===O.save)st.push(C);else if(f===O.restore)C=st.pop()||C;else if(f===O.transform)C=U.transform(C,a);
      else if(f===O.constructPath&&Array.isArray(a[0])){let k=0,px=0,py=0,sx=0,sy=0;const v=a[1];a[0].forEach(o=>{if(o===O.rectangle){const [x,y,w,h]=[v[k],v[k+1],v[k+2],v[k+3]];k+=4;seg(x,y,x+w,y);seg(x,y+h,x+w,y+h)}else if(o===O.moveTo){px=sx=v[k];py=sy=v[k+1];k+=2}else if(o===O.lineTo){seg(px,py,v[k],v[k+1]);px=v[k];py=v[k+1];k+=2}else if(o===O.curveTo)k+=6;else if(o===O.curveTo2||o===O.curveTo3)k+=4;else if(o===O.closePath)seg(px,py,sx,sy)})}})}catch(e){}
  return{W,L,VL}};
const renglones=W=>{const o=[];[...W].sort((a,b)=>a.y-b.y||a.x-b.x).forEach(w=>{const l=o[o.length-1];if(l&&Math.abs(l.y-w.y)<Math.max(3,w.h*.55))l.w.push(w);else o.push({y:w.y,w:[w]})});o.forEach(l=>{l.w.sort((a,b)=>a.x-b.x);l.t=l.w.map(w=>w.t).join(' ')});return o};

const NADA=/^(receso|descanso|libre|comida|desayuno|hora libre|-+|\.+|x|n\/?a)$/;
const LUG=/\b(aula|salon|edificio|quirofano|audiovisual|auditorio|sala|anexo|campus|modulo|zoom|en linea|virtual)\b/,PROF=/^(dr|dra|mtro|mtra|mtr|lic|ing|prof|profra|profr|mc|me|med|enf|biol|psic|qfb)\b\.?/;
/* separa materia, profesor y salón de lo escrito en una celda */
const celda=ls=>{const n=[];let prof='',lug='';ls.forEach((t0,i)=>{const t=sinH(t0).replace(/^[\s,;:()·|-]+|[\s,;:(·|-]+$/g,'');if(!t)return;const x=norm(t);if(PROF.test(x)&&n.length){prof=prof?prof+' '+t:t;return}if(n.length&&(LUG.test(x)||/^lab(oratorio)?\b/.test(x))||/^(aula|salon)\b/.test(x)){lug=lug?lug+' '+t:t;return}if(prof&&!lug&&/^[a-z. ]+$/.test(x)&&i===ls.length-1&&n.length){prof+=' '+t;return}n.push(t)});
  let s=n.join(' ').replace(/\s+/g,' ').trim();const m=/^(.*?)[\s,(-]+((?:aula|sal[oó]n)\s*[\w-]+)\)?$/i.exec(s);if(m&&m[1].length>2){s=m[1];lug=lug||m[2]}return{n:s,prof,lug}};
const bonito=s=>{const le=s.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g,'');if(le.length<4||le.replace(/[^A-ZÁÉÍÓÚÑÜ]/g,'').length/le.length<.8)return s;
  const P=new Set(['de','del','la','las','los','y','e','en','a','el','al','para','con','por']);return s.toLocaleLowerCase('es-MX').split(' ').map((w,i)=>/^[ivx]+$/.test(w)?w.toUpperCase():i&&P.has(w)?w:w.charAt(0).toLocaleUpperCase('es-MX')+w.slice(1)).join(' ')};

const pagina=({W,L,VL})=>{const R=renglones(W),out=[];
  const pon=(n,d,i,f,lug,prof)=>{n=bonito(n.replace(/^\d{3,}\s*-?\s*/,'').trim());if(n.length<3||NADA.test(norm(n))||!/[a-záéíóúñ]{3}/i.test(n))return;out.push({n,d,i,f,lug:lug||'',prof:prof||''})};
  const cab=R.find(l=>new Set(l.w.map(w=>dia(w.t)).filter(x=>x>=0)).size>=3);
  if(cab){const cols=[],ya=new Set();cab.w.forEach(w=>{const d=dia(w.t);if(d>=0&&!ya.has(d)){ya.add(d);cols.push({d,cx:w.cx})}});cols.sort((a,b)=>a.cx-b.cx);
    const paso=(cols[cols.length-1].cx-cols[0].cx)/(cols.length-1);cols.forEach((c,i)=>{c.a=i?(cols[i-1].cx+c.cx)/2:c.cx-Math.min(paso,cols[1].cx-c.cx)/2;c.b=i<cols.length-1?(c.cx+cols[i+1].cx)/2:c.cx+paso/2});
    const B=W.filter(w=>w.y>cab.y+cab.w[0].h*.6),izq=B.filter(w=>w.cx<cols[0].a),de=c=>B.filter(w=>w.cx>=c.a&&w.cx<c.b);
    /* orillas de las celdas de una columna, según las líneas dibujadas */
    const orillas=cx=>{const y=[...new Set(L.filter(l=>l[0]<=cx&&l[1]>=cx&&l[2]>cab.y).map(l=>Math.round(l[2])))].sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>5);return y.length>2?y:null};
    const filas=[];{const rl=renglones(izq),sue=[];rl.forEach(l=>{const r=rangos(l.t);if(r.length)filas.push({y:l.y,i:r[0][0],f:r[0][1]});else for(const m of l.t.matchAll(R1()))sue.push({y:l.y,v:hora(m[1],m[2],m[3])})});
      if(!filas.length&&sue.length>=3){for(let k=1;k<sue.length;k++)if(sue[k].v<sue[k-1].v&&sue[k].v+12<=24)sue[k].v+=12;
        const par=sue.length%2===0&&sue.every((s,k)=>k%2===0||k===sue.length-1||Math.abs(sue[k+1].v-s.v)<.35)&&sue.some((s,k)=>k%2&&sue[k+1]&&sue[k+1].v-s.v<.02);
        if(par)for(let k=0;k<sue.length;k+=2)filas.push({y:(sue[k].y+sue[k+1].y)/2,i:sue[k].v,f:sue[k+1].v});
        else sue.forEach((s,k)=>{const f=sue[k+1]?sue[k+1].v:s.v+(sue[1].v-sue[0].v);if(f>s.v)filas.push({y:s.y,i:s.v,f})})}}
    filas.sort((a,b)=>a.y-b.y);
    if(filas.length>=2){ /* A: cuadrícula */
      filas.forEach((r,k)=>{r.a=k?(filas[k-1].y+r.y)/2:r.y-((filas[1].y-r.y)/2);r.b=k<filas.length-1?(r.y+filas[k+1].y)/2:r.y+((r.y-filas[k-1].y)/2)});
      cols.forEach(c=>{const ws=de(c),o=orillas(c.cx),cel=[];if(o)for(let k=0;k<o.length-1;k++){const fs=filas.filter(r=>r.y>o[k]&&r.y<o[k+1]);if(fs.length)cel.push([o[k],o[k+1],fs[0].i,fs[fs.length-1].f])}
        if(!cel.length||cel.length<2&&filas.length>3)filas.forEach(r=>cel.push([r.a,r.b,r.i,r.f]));
        cel.forEach(([a,b,i,f])=>{const ls=renglones(ws.filter(w=>w.y>a&&w.y<=b)).map(l=>l.t);if(!ls.length)return;const q=rangos(ls.join(' '))[0],z=celda(ls);pon(z.n,c.d,q?q[0]:i,q?q[1]:f,z.lug,z.prof)})})}
    else{ /* B: una materia por renglón */
      const T=[];cols.forEach(c=>renglones(de(c)).forEach((l,k,a)=>{let r=rangos(l.t);if(!r.length&&a[k+1]&&!rangos(a[k+1].t).length)r=rangos(l.t+' '+a[k+1].t);r.forEach(q=>T.push({c,y:l.y,r:q,lug:celda(['x',l.t]).lug}))}));
      const hm=cab.w.find(w=>/^(materia|asignatura|unidad|nombre|curso)s?$/.test(norm(w.t))),otras=cab.w.filter(w=>w.cx<cols[0].a&&dia(w.t)<0).sort((a,b)=>a.x-b.x),sig=hm&&otras.find(w=>w.x>hm.x2+18),mx=hm?hm.cx:null;
      /* orillas de la columna de la materia: la línea vertical entre los dos encabezados o, si no hay, el punto medio */
      const an=hm&&otras.filter(z=>z.x2<hm.x-10).pop(),corte=(p,q)=>{const v=VL.filter(x=>x>p.cx&&x<q.cx);return v.length?v[0]:(p.x2+q.x)/2},xi=an?corte(an,hm):-1e9,xf=sig?corte(hm,sig):1e9,nom=izq.filter(w=>w.cx>xi&&w.cx<xf),doc=sig&&/^(docente|profesor|maestro|catedratico|titular|nombre)/.test(norm(sig.t))?izq.filter(w=>w.cx>xf):[];
      const cen=[];T.map(t=>t.y).sort((a,b)=>a-b).forEach(y=>{if(!cen.length||y-cen[cen.length-1]>9)cen.push(y)});const o=mx?orillas(mx):null;
      T.forEach(t=>{let a,b;if(o){const k=o.findIndex((v,i)=>v<t.y&&o[i+1]>t.y);if(k>=0){a=o[k];b=o[k+1]}}if(a===undefined){const k=cen.reduce((m,y,i)=>Math.abs(y-t.y)<Math.abs(cen[m]-t.y)?i:m,0);a=k?(cen[k-1]+cen[k])/2:cen[k]-16;b=k<cen.length-1?(cen[k]+cen[k+1])/2:cen[k]+16}
        const z=celda(renglones(nom.filter(w=>w.y>a&&w.y<=b)).map(l=>l.t));pon(z.n,t.c.d,t.r[0],t.r[1],t.lug||z.lug,z.prof||renglones(doc.filter(w=>w.y>a&&w.y<=b)).map(l=>l.t).join(' '))})}}
  if(!out.length){ /* C: lista */
    let ant='';R.forEach(l=>{const ds=l.w.map((w,i)=>[dia(w.t.replace(/[,;:]/g,'')),i]).filter(x=>x[0]>=0),q=rangos(l.t);if(!ds.length||!q.length){if(!ds.length&&!q.length&&/[a-z]{4}/i.test(l.t))ant=l.t;return}
      const antes=l.w.slice(0,ds[0][1]).map(w=>w.t).join(' ').replace(/[\s,:;(-]+$/,''),z=celda([/[a-záéíóúñ]{4}/i.test(sinH(antes))?antes:ant]);
      let g=[],k=0;l.w.forEach((w,i)=>{const d=dia(w.t.replace(/[,;:]/g,''));if(d>=0)g.push(d)});
      if(q.length===g.length)g.forEach((d,i)=>pon(z.n,d,q[i][0],q[i][1],z.lug,z.prof));else g.forEach(d=>pon(z.n,d,q[0][0],q[0][1],z.lug,z.prof));void k})}
  return out};
const junta=L=>{const o=[];L.sort((a,b)=>norm(a.n).localeCompare(norm(b.n))||a.d-b.d||a.i-b.i).forEach(b=>{const u=o[o.length-1];if(u&&norm(u.n)===norm(b.n)&&u.d===b.d&&b.i-u.f<.2&&b.i>=u.i){u.f=Math.max(u.f,b.f);u.lug=u.lug||b.lug;u.prof=u.prof||b.prof}else o.push(b)});return o};
const analiza=async blob=>{const lib=await SX.pdfjs(),doc=await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise;let out=[],letras=0;try{for(let n=1;n<=Math.min(doc.numPages,6);n++){const P=await lee(lib,await doc.getPage(n));letras+=P.W.length;out=out.concat(pagina(P))}}finally{doc.destroy()}return{L:junta(out),letras}};

/* ---------- elegir el archivo y revisar lo que se reconoció ---------- */
const fi=Object.assign(document.createElement('input'),{type:'file',accept:'application/pdf,.pdf',hidden:true});document.body.appendChild(fi);
let R=null;
const elige=()=>{fi.value='';fi.click()};
const abre=async f=>{toast('Leyendo el horario…');try{const r=await analiza(f);if(!r.L.length){vib('warn');sinNada(r.letras<8);return}
    const g=new Map();r.L.forEach(b=>{const k=norm(b.n).replace(/[^a-z0-9]+/g,' ').trim();if(!g.has(k))g.set(k,{n:b.n,on:true,mid:SM.parecida(b.n),prof:b.prof,b:[]});const x=g.get(k);x.prof=x.prof||b.prof;x.b.push({d:b.d,i:b.i,f:b.f,lug:b.lug})});
    R={g:[...g.values()],quita:true};vib('ok');G.go('estudio-1-h')}catch(e){console.error(e);toast('No se pudo leer el PDF')}};
fi.onchange=()=>{if(fi.files[0])abre(fi.files[0])};
const sinNada=img=>G.openSheet('No reconocí el horario',`<div class="cx"><p>${img?'Este PDF es una foto o un escaneo: no trae texto que se pueda leer. Pide en tu escuela el PDF original o descárgalo de su página.':'El PDF sí trae texto, pero no encontré los días con sus horas.'}</p><p>También puedes agregar cada materia con sus días y horas; se hace una sola vez en el semestre.</p><div class="cx-row"><button class="cxb" data-sm="matNueva">Agregar una materia</button><button class="cxb gris" data-sm="pdf">Probar otro PDF</button></div></div>`);
const pinta=el=>{if(!R){G.go('estudio-1');return}const E=EX,on=R.g.filter(g=>g.on),nb=on.reduce((s,g)=>s+g.b.length,0),MS=SM.lista();
  el.innerHTML=`<div class="cx">${SM.crumbs([['Mis materias','estudio-1'],['Revisar mi horario']])}<div class="phead"><div><h1 class="rise">Revisar mi horario</h1><p class="lead rise">Reconocí ${R.g.length} ${R.g.length===1?'materia':'materias'}. Corrige lo que haga falta antes de guardar.</p></div></div>
  ${R.g.map((g,k)=>`<section class="hr-g glass${g.on?'':' no'}"><div class="hr-h"><input data-hn="${k}" value="${esc(g.n)}" aria-label="Nombre de la materia"><button class="chip${g.on?' on':''}" data-ho="${k}" aria-pressed="${g.on}">${g.on?'Se agrega':'No agregar'}</button></div>
   ${MS.length?`<label class="hr-m">Guardar en <select data-hm="${k}"><option value="">Materia nueva</option>${MS.map(m=>`<option value="${m.id}"${m.id===g.mid?' selected':''}>${esc(m.n)}</option>`).join('')}</select></label>`:''}
   ${g.b.map((b,j)=>`<div class="hr-b"><select data-hb="${k},${j},d" aria-label="Día">${E.DN.map((d,i)=>`<option value="${i}"${i===b.d?' selected':''}>${d}</option>`).join('')}</select><input type="time" data-hb="${k},${j},i" value="${E.hi(b.i)}" aria-label="Empieza"><input type="time" data-hb="${k},${j},f" value="${E.hi(b.f)}" aria-label="Termina"><input data-hb="${k},${j},lug" value="${esc(b.lug)}" placeholder="Salón" aria-label="Salón"><button data-hx="${k},${j}" aria-label="Quitar este horario">${icon('<path d="M6 6l12 12M18 6 6 18"/>',17)}</button></div>`).join('')}
   <button class="n-tx" data-ha="${k}">Agregar otro día</button></section>`).join('')}
  ${SM.clases().length?`<label class="cx-ck" style="margin:16px 4px"><input type="checkbox" id="hrQ"${R.quita?' checked':''}> Quitar las clases que ya tenía en el calendario</label>`:''}
  <div class="cx-row"><button class="cxb" id="hrG"${nb?'':' disabled'}>Guardar ${on.length} ${on.length===1?'materia':'materias'} y ${nb} ${nb===1?'clase':'clases'}</button><button class="cxb gris" data-sm="pdf">Elegir otro PDF</button></div></div>`;
  const c=el.querySelector('.cx');
  c.addEventListener('input',e=>{const t=e.target,D=t.dataset;if(D.hn)R.g[+D.hn].n=t.value;else if(D.hm)R.g[+D.hm].mid=t.value;else if(D.hb){const [k,j,q]=D.hb.split(','),b=R.g[+k].b[+j];if(q==='d')b.d=+t.value;else if(q==='lug')b.lug=t.value;else{const v=E.deH(t.value);if(!isNaN(v))b[q]=v}}else if(t.id==='hrQ')R.quita=t.checked});
  c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,y=scrollY,re=()=>{vib();pinta(el);scrollTo({top:y,behavior:'auto'})};
    if(D.ho){const g=R.g[+D.ho];g.on=!g.on;re()}else if(D.hx){const [k,j]=D.hx.split(',');R.g[+k].b.splice(+j,1);if(!R.g[+k].b.length)R.g.splice(+k,1);R.g.length?re():G.go('estudio-1')}else if(D.ha){const g=R.g[+D.ha],u=g.b[g.b.length-1]||{d:0,i:7,f:8,lug:''};g.b.push({d:Math.min(6,u.d+1),i:u.i,f:u.f,lug:u.lug});re()}
    else if(b.id==='hrG'){const mal=on.find(g=>!g.n.trim()||g.b.some(x=>x.f<=x.i));if(mal){toast('Revisa las horas de '+(mal.n||'la materia sin nombre'));return}SM.guardaHorario(R.g.filter(g=>g.on),R.quita);R=null;vib('ok');toast('Horario guardado');G.go('estudio-1')}})};
window.HOR={elige,abre,analiza,pagina:pinta,get listo(){return !!R}};
})();
