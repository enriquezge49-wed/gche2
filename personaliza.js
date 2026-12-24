/* GECHIEN · Personalizar botones (1.24.0): cambiar de lugar y ocultar los botones de cada apartado.
   Se guarda en gche2-botones: { 'pantalla|grupo': { o:[orden], h:[ocultos] } }.
   No entran Guardar, Firmar, Cancelar ni Eliminar, para que nunca se pierda una acción indispensable. */
(()=>{
const G=window.G,{$,icon,store,vib,toast,openSheet,esc}=G,K='gche2-botones';
let C=store.get(K,{})||{};
/* selector del grupo, nombre visible y, si es la misma barra en todas las pantallas, clave fija */
const GR=[
  ['.cxn-lk','Accesos'],['.cx-acts','Botones del paciente'],['.kids','Apartados'],
  ['.mx-tools','Herramientas'],['.mx-gl','Grupos terapéuticos'],
  ['.gx-bigs','Botones principales'],['.gx-prox','Practicar'],['.sx-big','Botones de temas'],
  ['.sm-ms','Materias'],['.hx-chips','Accesos rápidos'],['.hx-cats','Categorías'],
  ['#v-page .hc-docw .hc-bb','Barra de la historia clínica','hc-barra']
];
const pant=()=>(location.hash.slice(1)||'inicio').replace(/^consultas-p-[^-]+/,'consultas-p').replace(/-(n|r)-[^-]+$/,'-$1');
const esBot=e=>e.matches('a,button')||(e.matches('.sm-mw')&&e.querySelector('a'));
const items=c=>[...c.children].filter(esBot);
const nombre=e=>{const b=e.querySelector('b');if(b&&b.textContent.trim())return b.textContent.trim();const c=e.cloneNode(true);c.querySelectorAll('small,i,svg').forEach(x=>x.remove());return c.textContent.trim()||e.getAttribute('aria-label')||'Botón'};
const clave=e=>{if(e.dataset.pzk)return e.dataset.pzk;const a=e.matches('.sm-mw')?e.querySelector('a').getAttribute('href'):e.dataset.hc||nombre(e).replace(/[\d·].*$/,'').trim()||nombre(e);return e.dataset.pzk=a};
const grupos=()=>{const v=$('#v-page');if(!v||!v.classList.contains('on'))return[];const o=[];
  GR.forEach(([q,n,fija])=>v.querySelectorAll(q).forEach((c,i)=>{if(c.hidden||items(c).length<2)return;o.push({c,n:n+(i?' '+(i+1):''),k:fija||`${pant()}|${q}${i||''}`})}));
  /* el menú de la izquierda: lo que contiene cada módulo */
  document.querySelectorAll('#pL .n-sub.ab').forEach(s=>{const c=s.firstElementChild;if(c&&items(c).length>1)o.push({c,n:'Menú: '+G.MODS[s.dataset.sub].t,k:'menu|'+s.dataset.sub})});return o};
const aplica=g=>{const p=C[g.k],L=items(g.c);if(!p)return;const pos=e=>{const i=p.o.indexOf(clave(e));return i<0?999:i};
  const S=[...L].sort((a,b)=>pos(a)-pos(b)||L.indexOf(a)-L.indexOf(b));if(S.some((e,i)=>e!==L[i]))S.forEach(e=>g.c.appendChild(e));
  S.forEach(e=>{const h=p.h.includes(clave(e));if(e.classList.contains('pz-no')!==h)e.classList.toggle('pz-no',h)})};
const ICO='<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>';
let ob=null;
const todo=()=>{const v=$('#v-page');if(!v)return;const L=grupos();
  /* se mide antes el orden original, para poder restablecer sin volver a abrir la pantalla */
  L.forEach(g=>{if(!g.c.dataset.pz0)g.c.dataset.pz0=JSON.stringify(items(g.c).map(clave));aplica(g)});
  const dentro=L.filter(g=>v.contains(g.c)),cr=v.querySelector('.crumbs'),b=v.querySelector('.pz-b');
  if(dentro.length&&cr&&!b){const x=document.createElement('button');x.type='button';x.className='pz-b';x.innerHTML=icon(ICO,18)+'Personalizar';x.onclick=()=>{vib();hoja()};cr.appendChild(x)}else if(b&&!dentro.length)b.remove();
  const f=!!v.querySelector('.hc-docw,.ed-b,.rxv'),w=$('#gbackw');if(w&&w.classList.contains('fija')!==f)w.classList.toggle('fija',f);
  if(ob)ob.takeRecords()};
/* corre antes de pintar, así los botones nunca se ven brincar */
ob=new MutationObserver(ms=>{if(ms.every(m=>m.target.closest&&m.target.closest('[contenteditable="true"],.hc-ix,.hc-op,.doc')))return;todo()});
const ini=()=>{const v=$('#v-page'),m=$('#pL');if(!v||!m){setTimeout(ini,200);return}ob.observe(v,{childList:true,subtree:true});ob.observe(m,{childList:true,subtree:true});
  addEventListener('hashchange',()=>setTimeout(todo,0));document.addEventListener('click',e=>{if(e.target.closest('#pL [data-mod]'))setTimeout(todo,0)});todo()};

const hoja=()=>{const L=grupos();if(!L.length)return;
  const fila=(e,i,n,g,h)=>`<div class="pz-i${h?' no':''}" data-k="${esc(clave(e))}"><button type="button" class="pz-h" aria-label="Arrastrar ${esc(nombre(e))}">${icon('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',20)}</button><b>${esc(nombre(e))}</b><button type="button" data-mv="-1" aria-label="Subir ${esc(nombre(e))}"${i?'':' disabled'}>${icon('<path d="M6 15l6-6 6 6"/>',19)}</button><button type="button" data-mv="1" aria-label="Bajar ${esc(nombre(e))}"${i<n-1?'':' disabled'}>${icon('<path d="M6 9l6 6 6-6"/>',19)}</button><button type="button" class="pz-o" aria-pressed="${!h}" aria-label="${h?'Mostrar':'Ocultar'} ${esc(nombre(e))}">${icon(h?'<path d="M4 4l16 16M9.500 5.600A10 10 0 0 1 12 5c5.500 0 9 7 9 7a16 16 0 0 1-2.600 3.400M6.200 7.200A15 15 0 0 0 3 12s3.500 7 9 7a9 9 0 0 0 4.300-1.100"/>':'<path d="M3 12s3.500-7 9-7 9 7 9 7-3.500 7-9 7-9-7-9-7z"/><circle cx="12" cy="12" r="2.800"/>',20)}</button></div>`;
  openSheet('Personalizar botones',`<div class="cx"><p>Arrastra o usa las flechas para cambiarlos de lugar. El ojo los muestra u oculta.</p><div id="pzB"></div><div class="cx-row" style="margin-top:18px"><button type="button" class="cxb" id="pzOk">Listo</button><button type="button" class="cxb gris" id="pzR">Restablecer</button></div></div>`);
  const B=$('#pzB'),pinta=()=>{B.innerHTML=L.map((g,j)=>{const I=items(g.c),h=(C[g.k]||{h:[]}).h;return `<p class="pz-g">${esc(g.n)}</p><div class="pz-l" data-g="${j}">${I.map((e,i)=>fila(e,i,I.length,g,h.includes(clave(e)))).join('')}</div>`}).join('')};pinta();
  const lee=l=>{const g=L[+l.dataset.g],f=[...l.children];C[g.k]={o:f.map(x=>x.dataset.k),h:f.filter(x=>x.classList.contains('no')).map(x=>x.dataset.k)};store.set(K,C);aplica(g);ob.takeRecords()};
  B.addEventListener('click',e=>{const f=e.target.closest('.pz-i');if(!f)return;const l=f.parentNode,m=e.target.closest('[data-mv]');
    if(m){const d=+m.dataset.mv,o=d<0?f.previousElementSibling:f.nextElementSibling,k=f.dataset.k;if(!o)return;d<0?o.before(f):o.after(f);vib();lee(l);pinta();const n=[...B.querySelectorAll('.pz-i')].find(x=>x.dataset.k===k&&x.parentNode.dataset.g===l.dataset.g);if(n){const b=n.querySelector(`[data-mv="${d}"]`);(b.disabled?n.querySelector('.pz-o'):b).focus({preventScroll:true})}return}
    if(e.target.closest('.pz-o')){if(!f.classList.contains('no')&&l.querySelectorAll('.pz-i:not(.no)').length===1){toast('Deja al menos un botón a la vista');return}f.classList.toggle('no');vib();lee(l);const y=f.dataset.k,g=l.dataset.g;pinta();const n=[...B.querySelectorAll('.pz-i')].find(x=>x.dataset.k===y&&x.parentNode.dataset.g===g);if(n)n.querySelector('.pz-o').focus({preventScroll:true})}});
  /* arrastrar con el dedo, la S Pen o el cursor */
  let D=null;const para=e=>{if(e.target.closest('.pz-h'))e.stopPropagation()};['touchstart','touchmove'].forEach(t=>B.addEventListener(t,para,{passive:true}));
  B.addEventListener('pointerdown',e=>{const h=e.target.closest('.pz-h');if(!h)return;e.preventDefault();e.stopPropagation();const f=h.closest('.pz-i');D={f,y:e.clientY};f.classList.add('mv');h.setPointerCapture(e.pointerId);vib()});
  B.addEventListener('pointermove',e=>{if(!D)return;const f=D.f;let dy=e.clientY-D.y;const p=f.previousElementSibling,n=f.nextElementSibling,alto=f.offsetHeight+6;
    if(n&&dy>alto/2){f.before(n);D.y+=alto;dy-=alto;vib()}else if(p&&dy<-alto/2){f.after(p);D.y-=alto;dy+=alto;vib()}f.style.transform=`translateY(${dy}px)`});
  const fin=()=>{if(!D)return;const f=D.f;D=null;f.classList.remove('mv');f.style.transform='';lee(f.parentNode);pinta()};['pointerup','pointercancel'].forEach(t=>B.addEventListener(t,fin));
  $('#pzOk').onclick=()=>{G.closeSheet();vib('ok')};
  $('#pzR').onclick=()=>{L.forEach(g=>{let o=[];try{o=JSON.parse(g.c.dataset.pz0||'[]')}catch(e){}C[g.k]={o,h:[]};aplica(g);delete C[g.k]});store.set(K,C);vib('ok');pinta();toast('Botones como venían')}};
window.PZ={hoja,todo};ini();
})();
