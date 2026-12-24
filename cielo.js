/* GECHIEN · paisaje del inicio (1.21.0): cielo, nubes con volumen, mar y cerros en WebGL2 propio, sin librerías.
   Sigue la hora real, la salida y la puesta del sol y el clima de tu ubicación. Se pausa fuera del inicio
   y baja su calidad sola si la tableta va lenta. Lo maneja inicio.js por medio de window.CIELO. */
(()=>{
'use strict';
const G=window.G,raiz=document.documentElement,sky=document.getElementById('fon');if(!G||!sky)return;
let SAL=6.83,PUE=17.95,act=0,tapado=0,DAT=null,margen=()=>[0,0];
const CL={desp:{cov:.42,gr:0,ll:0,to:0},parc:{cov:.52,gr:.08,ll:0,to:0},nub:{cov:.61,gr:.55,ll:0,to:0},llu:{cov:.65,gr:.85,ll:1,to:0},tor:{cov:.69,gr:1,ll:1.5,to:1}};
const W={c:'parc'},O={p:'ambos'};
const hAct=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600};
const deN=h=>{h=(h+24)%24;return h<SAL||h>PUE};
/* ---- escena ---- */
const [cA,cB,cH,cC]=sky.querySelectorAll('canvas'),xA=cA.getContext('2d'),xC=cC.getContext('2d'),gl=cB.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});
const quieto={matches:matchMedia('(prefers-reduced-motion: reduce)').matches||G.store.get('gche2-anim',true)===false};
let escH=Math.min(devicePixelRatio||1,1.250),cx=0,cxm=0,vw=1,hil=0,cua=0,sw=0,sh=0,yaw=0,pit=0,ty=0,tp=0,ti=0,esc3=Math.min(.8,Math.max(.3,Math.sqrt(3e5/(innerWidth*innerHeight)))),listo=0,ver=0;
const N0={h:null,cov:.3,gr:0,ll:0,to:0},F=2.500,PIT=.125;
const lp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},m3=(a,b,t)=>a.map((v,i)=>lp(v,b[i],t)),rgb=(c,a=1)=>`rgba(${c.map(v=>Math.round(cl(v)*255))},${a})`;
const dir=(az,el)=>[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)];
const proy=d=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),p=PIT+pit,cp=Math.cos(p),sp=Math.sin(p);const x=d[0]*cy-d[2]*sy,z0=d[0]*sy+d[2]*cy,y=d[1]*cp-z0*sp,z=d[1]*sp+z0*cp;return z<=.01?null:[cx+x/z*F*sh/2,sh/2-y/z*F*sh/2]};
let U={},pr;
function prog(){if(!gl)return;const V=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,FS=`#version 300 es
precision highp float;precision highp sampler3D;uniform sampler3D N;uniform vec2 R;uniform vec3 S,LC,AM,AB,HZ;uniform float OX,T,CV,YA,PI2,DK,FL,FX;out vec4 o;
const float B=.3,H=1.450;
float den(vec3 p,bool f){float h=(p.y-B)/H;if(h<0.||h>1.)return 0.;vec3 q=p+vec3(T*.035,0.,T*.012);
 float b=texture(N,q*vec3(.105,.15,.105)).r;b=b*.8+texture(N,q*vec3(.031,.05,.031)+.37).r*.38;
 float pf=smoothstep(0.,.13,h)*(1.-smoothstep(mix(.35,.75,CV),1.,h));
 float d=smoothstep(0.,.34,b*pf-(.94-CV*.66));if(f&&d>0.){float e=texture(N,q*.43+vec3(0.,-T*.012,0.)).g*.65+texture(N,q*1.050).g*.35;d=max(0.,d-(1.-e)*mix(.62,.3,d));}return d;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;u.x-=OX;vec3 d=normalize(vec3(u,${F}));float cp=cos(PI2),sp=sin(PI2);d=vec3(d.x,d.y*cp+d.z*sp,d.z*cp-d.y*sp);float c=cos(YA),s=sin(YA);d=vec3(d.x*c+d.z*s,d.y,d.z*c-d.x*s);
 if(d.y<.012){o=vec4(0.);return;}
 float t0=max(B/d.y,mix(2.3,.8,smoothstep(.54,.68,CV))),t1=min((B+H)/d.y,16.);if(t0>t1){o=vec4(0.);return;}
 float t0s=mix(2.3,.8,smoothstep(.54,.68,CV));float st;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float t=t0*(1.+.046*j),tr=1.;vec3 A=vec3(0.);float mu=max(dot(d,S),0.);float ph=.72+.55*pow(mu,5.)+1.500*pow(mu,40.);
 for(int i=0;i<64;i++){st=.046*t;if(t>t1||tr<.02)break;vec3 p=d*t;float q=den(p,true);
  q*=smoothstep(t0s,t0s*1.550,t);if(q>.005){float l=0.;l+=den(p+S*.09,true)*.09;l+=den(p+S*.24,false)*.17;l+=den(p+S*.5,false)*.28;l+=den(p+S*.95,false)*.4;
   float h=(p.y-B)/H;float be=max(exp(-l*7.),.32*exp(-l*1.700));float pw=1.-.45*exp(-q*5.);
   vec3 k=mix(AB,AM,smoothstep(0.,.75,h))+LC*be*ph*pw;k*=mix(1.,.5+.5*h,DK);k+=vec3(.75,.82,1.)*FL*exp(-abs(d.x-FX)*4.);
   k=mix(k,HZ,smoothstep(4.,16.,t)*.85);float a=1.-exp(-q*st*9.);A+=tr*a*k;tr*=1.-a;}
  t+=st;}
 float fa=smoothstep(.012,.07,d.y)*(1.-smoothstep(13.,16.,t0));float al=(1.-tr)*fa;A*=fa;A=A/(1.+max(max(A.r,A.g),A.b)*.12);o=vec4(min(A,vec3(al)*1.),al);}`;
 pr=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 const {n,D}=DAT;gl.bindTexture(gl.TEXTURE_3D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage3D(gl.TEXTURE_3D,0,gl.RG8,n,n,n,0,gl.RG,gl.UNSIGNED_BYTE,D);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,k,gl.LINEAR);
 for(const k of ['OX','R','S','LC','AM','AB','HZ','T','CV','YA','PI2','DK','FL','FX'])U[k]=gl.getUniformLocation(pr,k);cerros();mar();listo=1;hil=0;cB.style.opacity=1;cH.style.opacity=1;if(quieto.matches&&act)pintaS()}
/* cerros: malla de terreno en 3D con bruma, luz del sol y sombras de nube */
const g2=cH.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});let p2=null,V2={},nI=0;
function cerros(){if(!g2)return;const {P,Q}=DAT;nI=Q.length;
 p2=g2.createProgram();const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform vec2 AY;uniform vec4 CS;uniform float K;out vec3 w;out vec3 N;void main(){vec3 p=p;p.y-=K*(1.-smoothstep(8.,13.5,length(p.xz)))*1.6;w=p;N=n;float x=p.x*CS.x-p.z*CS.y,z0=p.x*CS.y+p.z*CS.x,y=p.y*CS.z-z0*CS.w,z=p.y*CS.w+z0*CS.z;gl_Position=vec4((x*${F.toFixed(2)}+AY.y*z)/AY.x,y*${F.toFixed(2)},z*1.02-.8,z);}`,FS=`#version 300 es
precision highp float;in vec3 w;in vec3 N;uniform vec3 S,LC,AM,HZ;uniform float T,G,NO,FL,K;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float dt(vec2 p){vec2 a=fwidth(p);return vn(p)*(1.-smoothstep(.35,.9,max(a.x,a.y)))+.5*smoothstep(.35,.9,max(a.x,a.y));}
vec4 copa(vec2 p){vec2 i=floor(p),f=fract(p);float b=0.;vec2 q=vec2(0.);float id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=i+g;float a=h2(c),e=h2(c+37.7);vec2 v=f-g-vec2(.2+.6*a,.2+.6*e);float rr=.5+.28*fract(a*7.3),h=1.-dot(v,v)/(rr*rr);h=h>0.?sqrt(h)*rr*(.8+.5*e):0.;if(h>b){b=h;q=v/rr;id=fract(a*13.1+e*5.7);}}return vec4(q,b,id);}
void main(){if(K>.5&&w.y<-.95)discard;float d=length(w);vec2 p=w.xz;float a=vn(p*1.300),b=dt(p*5.),c=dt(p*17.),e=dt(p*46.);
 vec2 g=vec2(dt(p*17.+vec2(.35,0.))-c,dt(p*17.+vec2(0.,.35))-c)*.85+vec2(dt(p*46.+vec2(.4,0.))-e,dt(p*46.+vec2(0.,.4))-e)*.7;vec3 n=normalize(N-vec3(g.x,0.,g.y));
 float sl=1.-normalize(N).y;vec3 bo=mix(vec3(.022,.058,.016),vec3(.055,.105,.026),c),pa=mix(vec3(.085,.135,.03),vec3(.16,.19,.05),e*.6+b*.4);
 float m=smoothstep(.4,.56,a*.5+b*.34+sl*.9+smoothstep(6.,16.,d)*.12);vec3 k=mix(pa,bo,m);k=mix(k,mix(vec3(.15,.125,.095),vec3(.24,.21,.17),c),smoothstep(.42,.62,sl+c*.1)*.45);k*=mix(.8+.35*(c*.5+e*.5),.5+.85*(c*.55+e*.45),m);
 vec2 pw=fwidth(p*12.);float fa=m*(1.-smoothstep(.45,1.3,max(pw.x,pw.y)));if(fa>.01){vec4 cp=copa(p*12.);float hj=dt(p*85.);vec3 kn=mix(vec3(.016,.05,.012),vec3(.075,.125,.028),cp.w)*(.55+.9*hj)*(.35+1.15*cp.z);k=mix(k,kn,fa);n=normalize(mix(n,vec3(cp.x*.95,max(.25,1.-dot(cp.xy,cp.xy)*.6),cp.y*.95)+(N-vec3(0.,1.,0.))*.9+(hj-.5)*.35,fa));}
 if(K>.5){float ar=1.-smoothstep(-.95,-.86+.03*b,w.y);k=mix(k,mix(vec3(.3,.25,.17),vec3(.12,.1,.07),1.-smoothstep(-.95,-.925,w.y)),ar);}
 float so=mix(1.,smoothstep(.3,.62,vn(p*.17+vec2(T*.02,T*.007))),.55*(1.-G));float nl=max(dot(n,S),0.);nl=nl*.8+.2*max(dot(normalize(N),S),0.);
 vec3 l=k*(LC*nl*so*3.300+AM*(.55+.45*n.y)*1.050+vec3(.7,.8,1.)*FL*.8);vec3 q=pow(l,vec3(.4545));
 float f=1.-exp(-d*.034-max(0.,.35-w.y)*.012*d);f=clamp(f*(1.+G*.35),0.,.93);vec3 hz=HZ*mix(.93,.8,G);hz+=LC*pow(max(dot(normalize(w),S),0.),7.)*.16;o=vec4(mix(q,hz,f),1.);}`;
 for(const [t,s] of [[g2.VERTEX_SHADER,VS],[g2.FRAGMENT_SHADER,FS]]){const h=g2.createShader(t);g2.shaderSource(h,s);g2.compileShader(h);if(!g2.getShaderParameter(h,g2.COMPILE_STATUS))console.error(g2.getShaderInfoLog(h));g2.attachShader(p2,h)}g2.linkProgram(p2);if(!g2.getProgramParameter(p2,g2.LINK_STATUS)){p2=null;return}g2.useProgram(p2);
 g2.bindBuffer(g2.ARRAY_BUFFER,g2.createBuffer());g2.bufferData(g2.ARRAY_BUFFER,P,g2.STATIC_DRAW);g2.bindBuffer(g2.ELEMENT_ARRAY_BUFFER,g2.createBuffer());g2.bufferData(g2.ELEMENT_ARRAY_BUFFER,Q,g2.STATIC_DRAW);for(const i of [0,1]){g2.enableVertexAttribArray(i);g2.vertexAttribPointer(i,3,g2.FLOAT,false,24,i*12)}g2.enable(g2.DEPTH_TEST);
 for(const k of ['AY','CS','S','LC','AM','HZ','T','G','NO','FL','K'])V2[k]=g2.getUniformLocation(p2,k)}
let p3=null,V3={};
function mar(){if(!g2)return;const VS=`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,0.,1.);}`,FS=`#version 300 es
precision highp float;in vec2 q;uniform vec2 AY;uniform vec4 CS;uniform vec3 S,LC,HZ,MI,ZE;uniform float T,G,NO,VI,FL;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 nd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+1.);return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
void main(){vec3 d=normalize(vec3(q.x*AY.x-AY.y,q.y,${F.toFixed(2)}));d=vec3(d.x,d.y*CS.z+d.z*CS.w,d.z*CS.z-d.y*CS.w);d=vec3(d.x*CS.x+d.z*CS.y,d.y,d.z*CS.x-d.x*CS.y);if(d.y>-.0012)discard;
 float t=.95/-d.y;vec2 p=d.xz*t,px=vec2(t/900.,t*t/900.);vec2 g=vec2(0.);float a=1.,f=1.1,h=0.;mat2 m=mat2(.8,.6,-.6,.8);vec2 w=p;float s=1.;
 for(int i=0;i<6;i++){float fd=1.-smoothstep(.12,.55,f*px.y);vec3 v=nd(w*f*vec2(.62,1.)+vec2(T*.32*s,T*(.45+.12*float(i))));v+=.6*nd(w*f*vec2(.7,1.1)*1.3-vec2(T*.26,-T*.3*s));vec2 k=v.yz*a*fd;for(int j=0;j<i;j++)k=k*m;g+=k;h+=(v.x-.8)*a;w=m*w;a*=.56;f*=1.93;s=-s;}
 g*=.052*VI;vec3 n=normalize(vec3(-g.x,1.,-g.y));float c=max(dot(n,-d),0.),fr=.02+.98*pow(1.-c,5.);fr=mix(fr,.62,smoothstep(18.,120.,t)*.6);vec3 r=reflect(d,n);r.y=abs(r.y);
 vec3 sk=mix(HZ,MI,smoothstep(0.,.32,r.y));sk=mix(sk,ZE,smoothstep(.25,.9,r.y));
 vec3 pr=mix(mix(vec3(.02,.2,.34),vec3(.05,.42,.5),clamp(.35+h*.32,0.,1.)),vec3(.16,.23,.28),G*.8)*mix(1.,.16,NO)*mix(vec3(1.),vec3(.8,.62,.72),smoothstep(.15,.6,HZ.r-HZ.b));
 vec3 k=mix(pr,sk,fr);float e=max(dot(r,S),0.);k+=LC*(pow(e,520.)*1.25+pow(e,70.)*.1)*(1.-G*.93)*mix(1.,.8,NO);k+=vec3(.7,.8,1.)*FL*.12;
 float es=smoothstep(.78,1.25,h*VI)*smoothstep(40.,4.,t)*.35;k=mix(k,vec3(.9)*mix(1.,.25,NO),es);
 k=mix(k,HZ*.97,smoothstep(25.,420.,t)*.75);o=vec4(k,1.);}`;
 p3=g2.createProgram();for(const [t,s] of [[g2.VERTEX_SHADER,VS],[g2.FRAGMENT_SHADER,FS]]){const h=g2.createShader(t);g2.shaderSource(h,s);g2.compileShader(h);if(!g2.getShaderParameter(h,g2.COMPILE_STATUS))console.error(g2.getShaderInfoLog(h));g2.attachShader(p3,h)}g2.linkProgram(p3);if(!g2.getProgramParameter(p3,g2.LINK_STATUS)){p3=null;return}
 for(const k of ['AY','CS','S','LC','HZ','MI','ZE','T','G','NO','VI','FL'])V3[k]=g2.getUniformLocation(p3,k)}
cH.addEventListener('webglcontextlost',e=>{e.preventDefault();p2=p3=null});cH.addEventListener('webglcontextrestored',()=>{if(DAT){cerros();mar()}});
cB.addEventListener('webglcontextlost',e=>{e.preventDefault();listo=0});cB.addEventListener('webglcontextrestored',()=>{if(DAT)prog();mide()});
/* luna iluminada como esfera, con la fase de la fecha */
const luna=(()=>{const n=180,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),f=((Date.now()/864e5-10962.760)/29.530589%1+1)%1,a=f*2*Math.PI,L=[Math.sin(a),0,-Math.cos(a)];
 const cr=[];let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<46;i++)cr.push([r()*2-1,r()*2-1,.04+r()*r()*.2]);const ma=[[-.3,.35,.36],[.25,.35,.26],[.4,0,.24],[-.5,-.05,.34],[-.2,-.45,.22],[.62,.3,.13]];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=(i+.5)/n*2-1,Y=1-(j+.5)/n*2,q=X*X+Y*Y,k=(j*n+i)*4;if(q>1)continue;const Z=Math.sqrt(1-q);let g=.96;for(const m of ma)g-=.23*(1-ss(m[2]*.45,m[2]*1.150,Math.hypot(X-m[0],Y-m[1])));for(const m of cr){const d=Math.hypot(X-m[0],Y-m[1])/m[2];if(d<1.300)g+=.05*ss(.6,1,d)*(1-ss(1,1.300,d))-.045*(1-ss(.6,.95,d))}
  const l=ss(-.05,.35,X*L[0]+Z*L[2])*(.8+.2*Z);im.data[k]=255*g;im.data[k+1]=251*g;im.data[k+2]=238*g;im.data[k+3]=255*cl(l)*cl((1-Math.sqrt(q))*n/2.500)}x.putImageData(im,0,0);return c})();
const EST=[];for(let i=0;i<260;i++)EST.push([dir((Math.random()-.5)*2.200,.03+Math.random()*.85),.35+Math.random()**3*1.300,Math.random()*6.300]);
const GO=[];for(let i=0;i<330;i++)GO.push([Math.random(),Math.random(),i%3]);
const centrar=ya=>{const [l,r]=margen();cxm=(l+sw-r)/2;vw=sw-l-r;if(ya||!cx)cx=cxm};
function mide(){if(!sky.clientWidth&&!raiz.classList.contains('cie'))return;sw=innerWidth;sh=innerHeight;const d=Math.min(devicePixelRatio||1,1.500);centrar(!ver);hil=0;for(const [c,x] of [[cA,xA],[cC,xC]]){c.width=sw*d;c.height=sh*d;x.setTransform(d,0,0,d,0,0)}cB.width=sw*esc3;cB.height=sh*esc3;cH.width=sw*escH;cH.height=sh*escH;if(quieto.matches)pintaS()}
let tiempo=40,ray=0,rx=0,prox=5;
function pintaS(){if(!sw)return;const h=N0.h,fr=(h-SAL)/(PUE-SAL),el=Math.sin(Math.PI*fr)*(fr>0&&fr<1?1:.6)*.29,an=cl(vw/sh/1.750,.2,1),az=lp(-.12,.56,cl(fr,-.1,1.100))*an,noc=1-ss(-.17,.03,el),cre=ss(-.2,.02,el)*(1-ss(.05,.3,el)),g=N0.gr;
 const S=dir(az,Math.max(el,-.12)),fn=(((h-PUE)+24)%24)/(24-PUE+SAL),LD=dir(lp(-.02,.55,cl(fn))*an,.13+.13*Math.sin(Math.PI*cl(fn))),so=noc>.5?LD:S;
 let z=m3([.07,.27,.62],[.012,.026,.085],noc),mi=m3([.24,.52,.86],[.03,.065,.17],noc),ho=m3([.66,.83,.96],[.07,.13,.27],noc);
 z=m3(z,[.13,.17,.4],cre*.75);mi=m3(mi,[.66,.39,.5],cre*.72);ho=m3(ho,[1,.6,.31],cre*.9);
 const lz=1-noc*.86,gz=[.29*lz,.34*lz,.41*lz],gh=[.6*lz,.66*lz,.72*lz];z=m3(z,gz,g*.9);mi=m3(mi,m3(gz,gh,.45),g*.9);ho=m3(ho,gh,g*.85);
 const hy=(proy(dir(yaw,0))||[0,sh])[1],pinta2=!hil||cua%3===0||arr||Math.abs(ty-yaw)>.05||Math.abs(cxm-cx)>.5;hil=1;if(pinta2){const k=xA.createLinearGradient(0,-pit*sh,0,hy);k.addColorStop(0,rgb(z));k.addColorStop(.55,rgb(mi));k.addColorStop(1,rgb(ho));xA.fillStyle=k;xA.fillRect(0,0,sw,sh);
 const br=(x,y,r,c,a)=>{if(a<=0)return;const q=xA.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=8;i++)q.addColorStop(i/8,rgb(c,a*Math.pow(1-i/8,2.400)));xA.fillStyle=q;xA.fillRect(0,0,sw,sh)};
 if(noc>.05){const mp=proy(LD);for(const e of EST){const p=proy(e[0]);if(!p||(mp&&Math.hypot(p[0]-mp[0],p[1]-mp[1])<sh*.05)||p[1]>hy||p[0]<0||p[0]>sw||p[1]<0)continue;xA.globalAlpha=noc*(1-g)*cl(e[1])*(.72+.28*Math.sin(tiempo*1.300+e[2]));xA.fillStyle='#fff';xA.beginPath();xA.arc(p[0],p[1],.55+e[1]*.6,0,7);xA.fill()}xA.globalAlpha=1;
  const p=proy(LD);if(p){const r=sh*.046,a=noc*(1-g*.75)*(deN(h)?ss(0,.05,fn)*(1-ss(.95,1,fn)):0);br(p[0],p[1],r*6,[.6,.72,1],a*.34);xA.globalAlpha=a;xA.drawImage(luna,p[0]-r,p[1]-r,r*2,r*2);xA.globalAlpha=1}}
 if(el>-.12){const p=proy(S),a=(1-noc)*(1-g*.88),c=m3([1,.95,.8],[1,.62,.28],cre);if(p){br(p[0],p[1],sh*.9,c,a*(.42+cre*.3));br(p[0],p[1],sh*.24,m3(c,[1,1,1],.4),a*.75);const r=sh*.036;const q=xA.createRadialGradient(p[0],p[1],0,p[0],p[1],r*1.350);q.addColorStop(0,rgb([1,1,.98],a));q.addColorStop(.68,rgb([1,.99,.9],a));q.addColorStop(1,rgb(c,0));xA.fillStyle=q;xA.beginPath();xA.arc(p[0],p[1],r*1.350,0,7);xA.fill()}}
 }
 if(listo){gl.viewport(0,0,cB.width,cB.height);const sun=m3(m3([1,.96,.88],[1.050,.58,.32],cre),[.2,.26,.42],noc).map(v=>v*lp(1.12,.8,g)),am=m3(m3([.76,.84,.95],[.46,.36,.5],cre),[.045,.065,.13],noc).map(v=>v*lp(1,.75,g)),ab=am.map((v,i)=>v*lp(.74,.52,g)*[.95,.98,1.030][i]);
  gl.uniform2f(U.R,cB.width,cB.height);gl.uniform3fv(U.S,dir(noc>.5?Math.atan2(so[0],so[2]):az,Math.max(noc>.5?Math.asin(so[1]):el,.1)));gl.uniform3fv(U.LC,sun);gl.uniform3fv(U.AM,am);gl.uniform3fv(U.AB,ab);gl.uniform3fv(U.HZ,ho);gl.uniform1f(U.OX,(cx-sw/2)*2/sh);gl.uniform1f(U.T,tiempo);gl.uniform1f(U.CV,N0.cov);gl.uniform1f(U.YA,yaw);gl.uniform1f(U.PI2,PIT+pit);gl.uniform1f(U.DK,g*.6);gl.uniform1f(U.FL,ray);gl.uniform1f(U.FX,rx);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
  if(p2&&(pinta2||O.p!=='cerros')){const p=PIT+pit,asp=sw/sh,ox=(cx-sw/2)*2/sh;g2.viewport(0,0,cH.width,cH.height);g2.clearColor(0,0,0,0);g2.clear(g2.COLOR_BUFFER_BIT|g2.DEPTH_BUFFER_BIT);
   if(O.p!=='cerros'&&p3){g2.useProgram(p3);g2.disable(g2.DEPTH_TEST);g2.uniform2f(V3.AY,asp,ox);g2.uniform4f(V3.CS,Math.cos(yaw),Math.sin(yaw),Math.cos(p),Math.sin(p));g2.uniform3fv(V3.S,noc>.5?LD:S);g2.uniform3fv(V3.LC,noc>.5?[.55*ss(0,.05,fn)*(1-ss(.95,1,fn)),.62*ss(0,.05,fn)*(1-ss(.95,1,fn)),.75*ss(0,.05,fn)*(1-ss(.95,1,fn))]:sun.map(v=>v*ss(-.1,.02,el)));g2.uniform3fv(V3.HZ,ho);g2.uniform3fv(V3.MI,mi);g2.uniform3fv(V3.ZE,z);g2.uniform1f(V3.T,tiempo);g2.uniform1f(V3.G,g);g2.uniform1f(V3.NO,noc);g2.uniform1f(V3.VI,.8+N0.ll*.45);g2.uniform1f(V3.FL,ray);g2.drawArrays(g2.TRIANGLES,0,3);g2.enable(g2.DEPTH_TEST)}
   if(O.p!=='mar'){g2.useProgram(p2);g2.uniform1f(V2.K,O.p==='ambos'?1:0);g2.uniform2f(V2.AY,asp,ox);g2.uniform4f(V2.CS,Math.cos(yaw),Math.sin(yaw),Math.cos(p),Math.sin(p));const L=noc>.5?LD:dir(az*1.700+.55,Math.max(el,.06));g2.uniform3fv(V2.S,L);g2.uniform3fv(V2.LC,sun.map(v=>v*lp(1,.3,g)*lp(1,.4,noc)*(noc>.5?1:lp(.35,1,ss(-.04,.12,el)))));g2.uniform3fv(V2.AM,am.map(v=>v*lp(1,.6,noc)));g2.uniform3fv(V2.HZ,ho.map((v,i)=>lp(v,mi[i],.25)));g2.uniform1f(V2.T,tiempo);g2.uniform1f(V2.G,g);g2.uniform1f(V2.NO,noc);g2.uniform1f(V2.FL,ray);g2.drawElements(g2.TRIANGLES,nI,g2.UNSIGNED_INT,0)}}}
 xC.clearRect(0,0,sw,sh);if(N0.ll>.02){const v=lp(.1,.26,N0.to);const ne=xC.createLinearGradient(0,sh*.35,0,sh);ne.addColorStop(0,rgb(gh,0));ne.addColorStop(1,rgb(gh,.3*cl(N0.ll)));xC.fillStyle=ne;xC.fillRect(0,0,sw,sh);
  for(let c=0;c<3;c++){const pz=[.45,.7,1.150][c],lg=[13,22,40][c];xC.strokeStyle=rgb([.86,.92,1],[.2,.27,.3][c]*(1-noc*.35));xC.lineWidth=[.7,1,1.500][c];xC.beginPath();const nn=GO.length*cl(N0.ll/1.500);for(let i=c;i<nn;i+=3){const q=GO[i],y=((q[1]+tiempo*pz*1.550)%1)*(sh+60)-50,x=(((q[0]-yaw*pz-y/sh*v*.35)%1+1)%1)*(sw+60)-20;xC.moveTo(x,y);xC.lineTo(x-lg*v,y+lg)}xC.stroke()}}}
let corre=0,ua=0,lento=0,cu=0;
function paso(t){if(ver)requestAnimationFrame(paso);else{ua=0;corre=0;return}if(!sw)return;if(ua&&t-ua<30)return;const dt=ua?Math.min(.1,(t-ua)/1000):.033;if(ua){lento+=t-ua;if(++cu===45){const m=lento/45;if(m>46){if(esc3>.3||escH>.75){esc3=Math.max(.28,esc3*.85);escH=Math.max(.7,escH*.85);mide()}else raiz.classList.add('nob')}cu=lento=0}}ua=t;
 tiempo+=dt;cua++;cx=lp(cx,cxm,1-Math.exp(-dt*7));const c=CL[W.c],e=1-Math.exp(-dt*1.800);for(const k of ['cov','gr','ll','to'])N0[k]=lp(N0[k],c[k],e);let dh=hAct()-N0.h;if(dh>12)dh-=24;if(dh<-12)dh+=24;N0.h=(N0.h+dh*(1-Math.exp(-dt*4))+24)%24;
 if(!arr){ty*=Math.exp(-dt*.5);tp*=Math.exp(-dt*.8)}const s=1-Math.exp(-dt*5);yaw=lp(yaw,ty+ti+Math.sin(tiempo*.07)*.03,s);pit=lp(pit,tp,s);
 prox-=dt;if(prox<0){prox=5+Math.random()*6;if(W.c==='tor'){ray=.5;rx=(Math.random()-.5)*1.100}}ray*=Math.exp(-dt*3.200);pintaS()}
/* dedo e inclinación */
let arr=null;const zona=document.querySelector('main');zona.addEventListener('pointerdown',e=>{if(!act||e.target.closest('button,a,.sb'))return;arr={x:e.clientX,y:e.clientY,a:ty,b:tp};try{zona.setPointerCapture(e.pointerId)}catch(_){}} );
zona.addEventListener('pointermove',e=>{if(!arr)return;ty=cl(arr.a-(e.clientX-arr.x)/vw*.9,-.6,.6);tp=cl(arr.b+(e.clientY-arr.y)/sh*.16,-.05,.09)});
for(const k of ['pointerup','pointercancel'])zona.addEventListener(k,()=>arr=null);
let g0=null;addEventListener('deviceorientation',e=>{if(e.gamma===null)return;const v=innerWidth>innerHeight?e.beta:e.gamma;if(g0===null)g0=v;g0=lp(g0,v,.01);ti=cl((v-g0)/60,-.22,.22)});
const fija=()=>{const c=CL[W.c];Object.assign(N0,{h:hAct(),cov:c.cov,gr:c.gr,ll:c.ll,to:c.to})};
/* solo se anima en el inicio, con la app a la vista y sin una hoja abierta encima */
const viva=()=>{const v=act&&!tapado&&!document.hidden&&!quieto.matches?1:0;if(v&&!ver){ver=1;if(!sw||sw!==innerWidth||sh!==innerHeight)mide();else centrar(1);if(!corre){corre=1;requestAnimationFrame(paso)}}else ver=v;if(quieto.matches&&act){mide();fija();pintaS()}};
document.addEventListener('visibilitychange',viva);let rT;addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(mide,120)});
/* las nubes y los cerros se piden ya que la app abrió; mientras, se ve el cielo con su sol o su luna */
let pedido=0;const pide=()=>{if(pedido||!gl)return;pedido=1;try{const w=new Worker('cielo-datos.js');w.onmessage=e=>{DAT=e.data;w.terminate();const f=()=>{prog();if(sw)mide()};window.requestIdleCallback?requestIdleCallback(f,{timeout:600}):setTimeout(f,60)};w.onerror=()=>w.terminate();w.postMessage(0)}catch(e){}};
window.CIELO={
  pon:v=>{act=v?1:0;if(act){if(N0.h===null)fija();mide();setTimeout(pide,document.getElementById('welcome').hidden?50:800)}viva()},
  tapa:v=>{tapado=v?1:0;viva()},
  clima:(c,sal,pue)=>{W.c=CL[c]?c:'parc';if(sal)SAL=sal;if(pue)PUE=pue;hil=0;if(quieto.matches&&act){fija();pintaS()}},
  paisaje:p=>{O.p=p;hil=0;if(quieto.matches&&act)pintaS()},
  margen:f=>{margen=f},centra:()=>{if(sw){centrar(!ver);if(quieto.matches&&act)pintaS()}},
  noche:deN,get listo(){return listo},get lento(){return[esc3,escH]}
};
})();
