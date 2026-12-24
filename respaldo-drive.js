/* GECHIEN · Copia de seguridad en Google Drive (window.RD).
   Una sola copia en la carpeta visible «GECHIEN» del Drive de la misma cuenta de la sesión. El permiso (drive.file)
   solo deja ver los archivos que creó la app. Google pide un toque para renovar el permiso: por eso la copia no corre
   sola; el día que toca se avisa y se hace con un botón. Frecuencia y última copia: perfil/respaldo (se sincroniza). */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {$,icon,openSheet,closeSheet,vib,store}=G;
const API='https://www.googleapis.com/drive/v3/files',SUBE='https://www.googleapis.com/upload/drive/v3/files';
const CARPETA='GECHIEN',ARCHIVO='GECHIEN copia de seguridad.json';
const ACTIVAR='https://console.cloud.google.com/apis/library/drive.googleapis.com?project=gche2-f0012';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FREC=[['dia','Diaria',1],['sem','Semanal',7],['mes','Mensual',30],['off','Desactivada',Infinity]];
const NUBE_IC='<path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.5 4.5 0 0 0 7 18z"/>';
const fecha=t=>new Date(t).toLocaleString('es-MX',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',hour12:!!store.get('gche2-h12',false)});
const peso=b=>b>1048576?(b/1048576).toFixed(1)+' megabytes':b<1536?'1 kilobyte':Math.round(b/1024)+' kilobytes';

/* ---------- ajustes de la copia ---------- */
const cfg=()=>{const o=window.CX&&CX.modo==='nube'?CX.col('perfil').find(x=>x&&x.id==='respaldo'):null;return Object.assign({frec:'sem',ultimo:0},o||{})};
const cfgSet=o=>CX.guarda('perfil',Object.assign({},cfg(),o,{id:'respaldo'}));
const ultimo=()=>cfg().ultimo||0;
/* ¿ya toca? Se cuenta por días del calendario, no por horas; también vale el archivo descargado */
const toca=()=>{const c=cfg(),d=(FREC.find(f=>f[0]===c.frec)||FREC[1])[2];if(d===Infinity)return false;
  const u=Math.max(c.ultimo||0,store.get('gche2-ultresp',0)||0);if(!u)return true;
  const a=new Date(u),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);return Math.round((b-a)/864e5)>=d};

/* ---------- lo que vive solo en el dispositivo ---------- */
const CLAVES=['gche2-qnotas','gche2-notas','gche2-porest','gche2-trazos','gche2-estcal','gche2-semestre','gche2-sem','gche2-actividad','gche2-quiz','gche2-practica','gche2-enarm','gche2-hfav','gche2-mfav','gche2-esq','gche2-pins','gche2-orden','gche2-botones'];
const esClave=k=>CLAVES.includes(k)||/^gechien:[^:]+:(meta|ink|note)/.test(k);
const local=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(esClave(k))o[k]=localStorage.getItem(k)}}catch(e){}return o};
const ts=x=>{const v=x&&(x.act||x.ts||x.fecha);return typeof v==='number'?v:Date.parse(v)||0};
const vacio=v=>v==null||v===''||(typeof v==='object'&&!Object.keys(v).length);
const mezcla=d=>{Object.entries(d||{}).forEach(([k,txt])=>{if(!esClave(k)||typeof txt!=='string')return;
  let act=null;try{act=localStorage.getItem(k)}catch(e){return}
  let nuevo=null,A=null,B=null;try{B=JSON.parse(txt)}catch(e){}try{A=act===null?null:JSON.parse(act)}catch(e){}
  if(k==='gche2-practica'){if(B)window.G.need('est').then(()=>window.PRA&&PRA.mete(B));return}
  if(act===null||vacio(A)&&k.startsWith('gche2-'))nuevo=txt;
  else if(k==='gche2-qnotas'||k==='gche2-estcal'){if(Array.isArray(A)&&Array.isArray(B)){const m=new Map(A.map(x=>[x.id,x]));B.forEach(x=>{if(x&&x.id&&(!m.has(x.id)||ts(x)>ts(m.get(x.id))))m.set(x.id,x)});nuevo=JSON.stringify([...m.values()].sort((x,y)=>ts(y)-ts(x)))}}
  else if(k==='gche2-actividad'){if(B&&A){Object.entries(B).forEach(([f,n])=>{A[f]=Math.max(A[f]||0,+n||0)});nuevo=JSON.stringify(A)}}
  else if(k==='gche2-quiz'||k==='gche2-notas'||k==='gche2-sem'||k==='gche2-trazos'){if(B&&A){Object.entries(B).forEach(([i,x])=>{if(!(i in A)||ts(x)>ts(A[i]))A[i]=x});nuevo=JSON.stringify(A)}}
  if(nuevo!==null&&nuevo!==act)try{localStorage.setItem(k,nuevo)}catch(e){}})};

/* ---------- Google Drive ---------- */
const falla=async r=>{let j=null;try{j=await r.json()}catch(e){}const e=(j&&j.error)||{},raz=JSON.stringify(e);
  if(r.status===401){NUBE.driveOlvida();return{code:'drive/caduco'}}
  if(/accessNotConfigured|SERVICE_DISABLED/.test(raz))return{code:'drive/apagado'};
  if(/insufficient|SCOPE/i.test(raz)){NUBE.driveOlvida();return{code:'drive/sin-permiso'}}
  if(/storageQuotaExceeded/.test(raz))return{code:'drive/lleno'};
  return{code:'drive/'+r.status}};
const pide=async(t,url,op={})=>{const r=await fetch(url,Object.assign({},op,{headers:Object.assign({Authorization:'Bearer '+t},op.headers||{})}));if(!r.ok)throw await falla(r);return r};
const lista=async(t,q)=>(await (await pide(t,`${API}?${new URLSearchParams({q,fields:'files(id,name,size,modifiedTime,appProperties)',orderBy:'modifiedTime desc',pageSize:'10'})}`)).json()).files||[];
const busca=async t=>(await lista(t,"appProperties has { key='gechien' and value='respaldo' } and trashed=false"))[0]||null;
const carpeta=async t=>{const f=(await lista(t,`name='${CARPETA}' and mimeType='application/vnd.google-apps.folder' and trashed=false`))[0];if(f)return f.id;
  return(await(await pide(t,API+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:CARPETA,mimeType:'application/vnd.google-apps.folder'})})).json()).id};
const sube=async(t,previo,blob,props)=>{const meta={name:ARCHIVO,mimeType:'application/json',appProperties:props};if(!previo)meta.parents=[await carpeta(t)];
  /* subida en dos pasos: sirve para cualquier tamaño y la copia anterior no se toca hasta que la nueva llega completa */
  const r=await pide(t,`${SUBE}${previo?'/'+previo.id:''}?uploadType=resumable&fields=id,size`,{method:previo?'PATCH':'POST',headers:{'Content-Type':'application/json','X-Upload-Content-Type':'application/json'},body:JSON.stringify(meta)});
  const dest=r.headers.get('Location');if(!dest)throw{code:'drive/subida'};
  const f=await(await pide(t,dest,{method:'PUT',headers:{'Content-Type':'application/json'},body:blob})).json();
  if(+f.size!==blob.size)throw{code:'drive/incompleta'};return f};
const txtErr=e=>{const c=(e&&e.code)||'';return({
  'auth/popup-closed-by-user':'Cerraste la ventana de Google antes de terminar.','auth/cancelled-popup-request':'Se canceló el permiso de Google.',
  'auth/popup-blocked':'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes para GECHIEN e inténtalo de nuevo.',
  'auth/user-mismatch':'Elegiste otra cuenta. Usa la misma con la que iniciaste sesión en GECHIEN.','auth/network-request-failed':'Sin conexión a internet.',
  'drive/sin-permiso':'Falta el permiso de Google Drive. Vuelve a intentarlo y deja marcada la casilla de Google Drive.',
  'drive/caduco':'El permiso de Google caducó. Toca otra vez para renovarlo.','drive/lleno':'Tu Google Drive está lleno. Libera espacio e inténtalo de nuevo.',
  'drive/incompleta':'La copia no llegó completa. Inténtalo de nuevo.','drive/apagado':'Falta activar Google Drive en el proyecto de Google de GECHIEN. Se hace una sola vez.'
})[c]||(!navigator.onLine||e instanceof TypeError?'Sin conexión con Google Drive. Revisa tu internet e inténtalo de nuevo.':'No se pudo completar'+(c?` (${c})`:'')+'.')};

/* ---------- pantalla ---------- */
let OCUP=false;
const abierta=()=>$('#rdRes');
const est=(h)=>{const e=abierta();if(e)e.innerHTML=h};
const paso=t=>est(`<div class="rd-paso" role="status"><i></i><b>${esc(t)}</b></div>`);
const mal=e=>{vib('err');est(`<div class="rd-msg mal" role="alert"><b>${esc(txtErr(e))}</b>${e&&e.code==='drive/apagado'?`<p>Abre la página, entra con la cuenta con la que creaste el proyecto y toca «Habilitar». Espera unos minutos y vuelve a respaldar.</p><div class="cx-row"><a class="cxb sm" href="${ACTIVAR}" target="_blank" rel="noopener">Abrir la página de Google</a></div>`:''}</div>`)};
const bien=(t,p)=>{vib('ok');est(`<div class="rd-msg ok" role="status"><b>${esc(t)}</b>${p?`<p>${p}</p>`:''}</div>`)};
const estado=()=>{const u=ultimo(),e=$('#rdUlt');if(e)e.textContent=u?`Última copia: ${fecha(u)}`:'Todavía no hay copia en Google Drive'};
const ocupa=v=>{OCUP=v;document.querySelectorAll('#sBody [data-rd]').forEach(b=>b.disabled=v)};
const puede=()=>{if(!CX.completo()){est(`<div class="rd-msg mal"><b>${navigator.onLine?'Tus datos todavía se están cargando. Espera unos segundos e inténtalo de nuevo.':'Sin conexión a internet.'}</b></div>`);return false}return true};

const respalda=async forzar=>{if(OCUP||!puede())return;ocupa(true);
  try{paso('Conectando con Google');const t=await NUBE.drive();
    CX.flush&&CX.flush();paso('Buscando tu copia anterior');const previo=await busca(t);
    const o=CX.paquete(),np=Object.keys(o.datos.pacientes).length,antes=previo?+(previo.appProperties||{}).pacientes||0:0;
    if(!forzar&&antes&&np<antes/2){vib('warn');est(`<div class="rd-msg mal"><b>La copia guardada tiene más pacientes (${antes}) que la app (${np}).</b><p>Si la reemplazas, se pierde esa diferencia. Lo más seguro es restaurar primero.</p><div class="cx-row"><button class="cxb sm" data-rd="busca">Restaurar primero</button><button class="cxb red sm" data-rd="forzar">Reemplazar la copia</button></div></div>`);return}
    paso('Guardando en tu Drive');const blob=new Blob([JSON.stringify(o)],{type:'application/json'});
    await sube(t,previo,blob,{gechien:'respaldo',fecha:o.fecha,pacientes:String(np),version:G.VER});
    const ya=Date.now();cfgSet({ultimo:ya});store.set('gche2-ultresp',ya);
    estado();bien('Copia guardada en tu Google Drive',`${esc(CX.conteo(o.datos))}. Pesa ${peso(blob.size)}.`);
    if(!abierta())G.toast('Copia guardada en tu Google Drive');
  }catch(e){console.error(e);abierta()?mal(e):G.toast(txtErr(e))}finally{ocupa(false)}};

let LISTA=null;
const trae=async()=>{if(OCUP||!puede())return;ocupa(true);LISTA=null;
  try{paso('Conectando con Google');const t=await NUBE.drive();paso('Buscando tu copia');const f=await busca(t);
    if(!f){est('<div class="rd-msg"><b>No hay ninguna copia de GECHIEN en este Google Drive.</b></div>');return}
    paso('Descargando');let o=null;try{o=await(await pide(t,`${API}/${f.id}?alt=media`)).json()}catch(e){if(e&&e.code)throw e}
    if(!o||o.app!=='GCHE2'||!o.datos){est('<div class="rd-msg mal"><b>El archivo de Drive está dañado o se modificó. No se cambió nada en la app.</b></div>');return}
    const r=CX.restaurar(o,true);LISTA=o;
    est(`<div class="rd-msg"><b>Copia del ${esc(fecha(Date.parse(o.fecha)))}</b><p>${esc(CX.conteo(o.datos))}.</p><p>${r.n||r.a?`Se agregarán registros que faltan: <b>${r.n}</b>. Se actualizarán con la versión más reciente de la copia: <b>${r.a}</b>.`:'Los registros de tu cuenta ya están al día. Se agregará lo que falte en este dispositivo: notas rápidas, dibujos y racha.'} No se borra nada; si eliminaste algo después de esta copia, puede volver a aparecer.</p><div class="cx-row"><button class="cxb" data-rd="combina">Combinar</button><button class="cxb gris" data-rd="limpia">Cancelar</button></div></div>`);
  }catch(e){console.error(e);mal(e)}finally{ocupa(false)}};
const combina=()=>{if(!LISTA||!puede())return;const r=CX.restaurar(LISTA);LISTA=null;vib('ok');
  est(`<div class="rd-msg ok"><b>Listo. Registros agregados: ${r.n}. Actualizados: ${r.a}.</b><p>Reinicia la app para ver todo.</p><div class="cx-row"><button class="cxb" data-rd="reinicia">Reiniciar la app</button></div></div>`)};

const hoja=ya=>{if(!window.CX)return;const m=CX.modo;
  if(m!=='nube'){openSheet('Copia de seguridad',`<div class="cx gxz rd"><p>${m==='login'?'Inicia sesión con Google para guardar tu copia en tu Drive.':m==='local'?'Este es el modo de prueba, sin cuenta. Puedes descargar un archivo.':'Conectando con tu cuenta. Inténtalo en unos segundos.'}</p><div class="cx-row">${m==='login'?'<button class="cxb" data-gx="irConsultas">Iniciar sesión</button>':m==='local'?'<button class="cxb" data-rd="archivo">Descargar un archivo</button>':''}</div></div>`);return}
  const c=cfg();
  openSheet('Copia de seguridad',`<div class="cx gxz rd"><div class="rd-cab"><span class="rd-ic">${icon(NUBE_IC,30)}</span><span><b>Google Drive</b><small id="rdUlt"></small><small>${esc((NUBE.user||{}).correo||'')}</small></span></div>
   <div class="cx-row"><button class="cxb" data-rd="ya">Respaldar ahora</button><button class="cxb gris" data-rd="busca">Restaurar</button></div>
   <div id="rdRes" aria-live="polite"></div>
   <p class="gx-grp">Avisarme para respaldar</p><div class="chips" style="margin:0">${FREC.map(([k,t])=>`<button class="chip${c.frec===k?' on':''}" aria-pressed="${c.frec===k}" data-rd="frec" data-f="${k}">${t}</button>`).join('')}</div>
   <p class="hint">Se guarda una sola copia, en la carpeta «GECHIEN» de tu Drive: pacientes, notas, citas, subrayados, dibujos y avance. Los PDF y diapositivas de tus materias se suben aparte, con «Subir ahora» en cada materia. Tiene datos de pacientes y no lleva contraseña: no compartas esa carpeta.</p>
   <p class="gx-grp">Otra opción</p><div class="gx-box"><button class="srow" data-rd="archivo">Descargar o abrir un archivo con contraseña<span class="gx-chev">${icon('<path d="M9 6l6 6-6 6"/>',17)}</span></button></div></div>`);
  estado();if(ya===true)respalda()};
$('#sBody').addEventListener('click',e=>{const b=e.target.closest('[data-rd]');if(!b)return;e.stopPropagation();vib();const a=b.dataset.rd;
  if(a==='ya')respalda();else if(a==='forzar')respalda(true);else if(a==='busca')trae();else if(a==='combina')combina();
  else if(a==='limpia'){LISTA=null;est('')}else if(a==='reinicia')location.reload();
  else if(a==='archivo'){closeSheet();setTimeout(()=>CX.respaldo(),300)}
  else if(a==='frec'){cfgSet({frec:b.dataset.f});document.querySelectorAll('#sBody [data-rd="frec"]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})}});

/* archivos de las materias (1.22.0): GECHIEN / Estudio / materia. Mismo permiso: solo lo que crea la app */
const RUT={};
const sub=async(t,padre,n)=>{const k=padre+'/'+n;if(RUT[k])return RUT[k];const q=n.replace(/\\/g,'\\\\').replace(/'/g,"\\'"),f=(await lista(t,`name='${q}' and '${padre}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`))[0];
  if(f)return RUT[k]=f.id;return RUT[k]=(await(await pide(t,API+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n,mimeType:'application/vnd.google-apps.folder',parents:[padre]})})).json()).id};
const subeArchivo=async(t,{nombre,tipo,blob,ruta})=>{let p=RUT['']||(RUT['']=await carpeta(t));for(const n of ruta)p=await sub(t,p,n);
  const r=await pide(t,`${SUBE}?uploadType=resumable&fields=id,size`,{method:'POST',headers:{'Content-Type':'application/json','X-Upload-Content-Type':tipo},body:JSON.stringify({name:nombre,parents:[p],appProperties:{gechien:'archivo'}})});
  const dest=r.headers.get('Location');if(!dest)throw{code:'drive/subida'};const f=await(await pide(t,dest,{method:'PUT',headers:{'Content-Type':tipo},body:blob})).json();if(f.size&&+f.size!==blob.size)throw{code:'drive/incompleta'};return f.id};
const bajaArchivo=async(t,id)=>(await pide(t,`${API}/${encodeURIComponent(id)}?alt=media`)).blob();
window.RD={subeArchivo,bajaArchivo,txtErr,hoja,toca,ultimo,local,mezcla,respalda};
})();
