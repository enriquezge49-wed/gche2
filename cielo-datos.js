/* GECHIEN · paisaje del inicio: nubes y cerros se calculan aquí, en segundo plano, para que la app no se trabe al abrir */
const lp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
function ruido(){const n=48,D=new Uint8Array(n*n*n*2);let s=7;const rnd=()=>(s=Math.imul(s,1664525)+1013904223|0,(s>>>0)/4294967296);
 const wor=f=>{const P=new Float32Array(f*f*f*3).map(rnd),c=n/f;return(x,y,z)=>{const X=x/c,Y=y/c,Z=z/c,i=X|0,j=Y|0,k=Z|0;let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let g=-1;g<2;g++){const u=i+a,v=j+b,w=k+g,q=(((u+f)%f)*f+(v+f)%f)*f*3+((w+f)%f)*3,dx=u+P[q]-X,dy=v+P[q+1]-Y,dz=w+P[q+2]-Z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))}};
 const val=f=>{const P=new Float32Array(f*f*f).map(rnd),c=n/f,g=(i,j,k)=>P[((i%f)*f+j%f)*f+k%f],e=t=>t*t*(3-2*t);return(x,y,z)=>{const X=x/c,Y=y/c,Z=z/c,i=X|0,j=Y|0,k=Z|0,u=e(X-i),v=e(Y-j),w=e(Z-k);return lp(lp(lp(g(i,j,k),g(i+1,j,k),u),lp(g(i,j+1,k),g(i+1,j+1,k),u),v),lp(lp(g(i,j,k+1),g(i+1,j,k+1),u),lp(g(i,j+1,k+1),g(i+1,j+1,k+1),u),v),w)}};
 const a=val(3),b=val(6),w1=wor(4),w2=wor(8),w3=wor(16);let q=0;
 for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=a(x,y,z)*.65+b(x,y,z)*.35,A=w1(x,y,z),B=w2(x,y,z),C=w3(x,y,z);D[q++]=255*cl(p*.55+(A*.6+B*.4)*.5);D[q++]=255*cl(B*.6+C*.4)}
 return[n,D]}
function malla(){const hs=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},vn=(x,y)=>{const i=Math.floor(x),k=Math.floor(y),u=x-i,v=y-k,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10);return lp(lp(hs(i,k),hs(i+1,k),a),lp(hs(i,k+1),hs(i+1,k+1),a),b)};
 const alt=(x,z)=>{const d=Math.hypot(x,z);let f=.17,a=1,s=0,w=0;for(let i=0;i<6;i++){const n=vn(x*f+i*17.300+4,z*f+i*9.100+11),q=n*2-1,r=1-Math.sqrt(q*q+.006);s+=a*lp(n,r,i?.3:.45);w+=a;a*=.43;f*=2.130}s=ss(.2,.9,s/w);let o=0;o=vn(x*.3+40,z*.3)*.75+vn(x*.75,z*.75+7)*.16;const m=ss(4,17,d);return lp(o*.62,s*(2+ss(14,32,d)*3.700)+.05,m)-1.050};
 const A=300,D=190,P=new Float32Array((A+1)*(D+1)*6),Q=new Uint32Array(A*D*6);let q=0;
 for(let j=0;j<=D;j++){const d=1.500*Math.pow(28,j/D),e=.012*d+.01;for(let i=0;i<=A;i++){const t=(i/A-.5)*3,x=Math.sin(t)*d,z=Math.cos(t)*d,y=alt(x,z),nx=(y-alt(x+e,z))/e,nz=(y-alt(x,z+e))/e,l=Math.hypot(nx,1,nz);P.set([x,y,z,nx/l,1/l,nz/l],q);q+=6}}
 q=0;for(let j=0;j<D;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;Q.set([a,b,a+1,a+1,b,b+1],q);q+=6}
 return{P,Q}}
onmessage=()=>{const [n,D]=ruido(),{P,Q}=malla();postMessage({n,D,P,Q},[D.buffer,P.buffer,Q.buffer])};
