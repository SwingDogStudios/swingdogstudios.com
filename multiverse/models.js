// Procedural geometry. Aircraft point along +x, y up, z to the right wing.
function mesh(){const P=[],N=[],C=[],M=[],I=[];return{P,N,C,M,I,
 // surface from rings of points; col(u,v,p) gives rgb
 loft(rings,col,gloss=.35,closed=true){const b=P.length/3,n=rings[0].length;
  rings.forEach((r,i)=>r.forEach((p,j)=>{P.push(...p);C.push(...col(i/(rings.length-1),j/(closed?n:n-1),p));M.push(gloss,0);}));
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<(closed?n:n-1);j++){const a=b+i*n+j,c=b+i*n+(j+1)%n,d=a+n,e=c+n;I.push(a,c,d,c,e,d);}return this;},
 // wing panel: root and tip sections {x,y,z,chord,thick}; vertical fins swap y and z
 wing(a,b,col,gloss=.35,steps=6){const sec=(s)=>{const r=[];for(let k=0;k<16;k++){const t=k/16*2*Math.PI,x=(Math.cos(t)+1)/2,th=s.thick*s.chord*2.6*(.2969*Math.sqrt(1-x)*1-.126*(1-x)-.35*(1-x)**2+.28*(1-x)**3-.1*(1-x)**4)*Math.sign(Math.sin(t)||0);
   const px=s.x-s.chord*(1-x);r.push(s.fin?[px,s.y,s.z+th]:[px,s.y+th,s.z]);}return r;};
  const R=[];for(let i=0;i<=steps;i++){const t=i/steps,m={};for(const k in a)m[k]=typeof a[k]=='number'?a[k]+(b[k]-a[k])*t:a[k];R.push(sec(m));}
  this.loft(R,col,gloss);const e=R[steps],o=P.length/3;const c=e.reduce((q,p)=>q.map((v,i)=>v+p[i]/16),[0,0,0]);[c,...e].forEach(p=>{P.push(...p);C.push(...col(1,0,p));M.push(gloss,0);});for(let j=0;j<16;j++)I.push(o,o+1+j,o+1+(j+1)%16);return this;},
 tube(x0,x1,prof,cy,cz,col,gloss=.4,n=20){const R=prof.map(([t,r])=>{const q=[];for(let j=0;j<n;j++){const a=j/n*2*Math.PI;q.push([x0+(x1-x0)*t,cy+Math.sin(a)*r,cz+Math.cos(a)*r]);}return q;});return this.loft(R,col,gloss);},
 rod(a,b,r,c,gloss=.2){const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(),u=new THREE.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),w=d.clone().cross(u);
  return this.loft([a,b].map(p=>Array.from({length:8},(_,j)=>{const t=j/4*Math.PI;return[0,1,2].map(i=>p[i]+(u.getComponent(i)*Math.cos(t)+w.getComponent(i)*Math.sin(t))*r);})),()=>c,gloss);},
 wheel(x,y,z,r,w){const R=[[-w,r*.5],[-w,r*.92],[-w*.6,r],[w*.6,r],[w,r*.92],[w,r*.5]].map(([o,q])=>Array.from({length:14},(_,j)=>{const a=j/7*Math.PI;return[x+Math.cos(a)*q,y+Math.sin(a)*q,z+o];}));return this.loft(R,()=>[.02,.02,.022],.1);},
 build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(M,2));g.setIndex(I);g.computeVertexNormals();return g;}};}

const RED=[.42,.012,.022],WHITE=[.80,.80,.79],GREY=[.36,.37,.39],GLASS=[.012,.016,.022];
function jumbo(){const m=mesh(),R=[],L=69;
 const prof=[[0,.05,-.9],[.006,.62,-.82],[.018,1.25,-.66],[.04,2.05,-.4],[.07,2.75,-.16],[.11,3.15,0],[.16,3.25,0],[.62,3.25,0],[.70,3.12,.12],[.78,2.72,.48],[.86,2.05,1.05],[.93,1.25,1.7],[.98,.62,2.15],[1,.18,2.3]];
 const S=[];for(let i=0;i<prof.length-1;i++){const k=i<6?5:i==6?34:6;for(let q=0;q<k;q++){const t=q/k,s=t*t*(3-2*t)*.4+t*.6;S.push(prof[i].map((v,j)=>v+(prof[i+1][j]-v)*(j?s:t)));}}S.push(prof.at(-1));
 const hump=s=>{const a=Math.min(1,Math.max(0,(s-.028)/.055)),b=1-Math.min(1,Math.max(0,(s-.235)/.10));return a*a*(3-2*a)*b*b*(3-2*b)*1.95;};
 for(const[s,r,c]of S){const q=[],h=hump(s);for(let j=0;j<44;j++){const a=j/44*2*Math.PI,y=Math.sin(a),z=Math.cos(a);const up=y>0?h*Math.pow(y,1.4):0;q.push([L*(.5-s),c+y*r+up,z*r*(1-(y>0?.10*Math.min(h,1)*y:0))]);}R.push(q);}
 m.loft(R,(u,v,p)=>{const s=.5-p[0]/L,a=Math.abs(p[2]);
  if(s>.030&&s<.046&&p[1]>2.35&&p[1]<3.5&&a<2.3)return GLASS;
  const c=s>.7?(s-.7)*8:0,y=p[1]-c;if(y>.05&&y<1.15&&s>.02)return RED;if(y<-1.1)return GREY;return WHITE;},.45);
 // cabin windows as a fine dark row
 for(const sd of[-1,1]){for(let i=0;i<84;i++){const s=.085+i*.0083;if(s>.76)break;const x=L*(.5-s),z=sd*3.235*(s<.1?.98:1)*(s>.64?1-(s-.64)*1.0:1),y=.62+(s>.66?(s-.66)*3.5:0);m.loft([[[x-.12,y-.18,z*1.004],[x+.12,y-.18,z*1.004]],[[x-.12,y+.18,z*1.003],[x+.12,y+.18,z*1.003]]],()=>GLASS,.6,false);}
  for(let i=0;i<14;i++){const x=L*(.5-.075-i*.0105);m.loft([[[x-.13,3.25,sd*2.72],[x+.13,3.25,sd*2.72]],[[x-.13,3.6,sd*2.56],[x+.13,3.6,sd*2.56]]],()=>GLASS,.6,false);}}
 const wc=()=>[.50,.51,.53];
 for(const s of[-1,1]){m.wing({x:12.5,y:-1.9,z:s*2.4,chord:16.5,thick:.12},{x:-2.6,y:-.4,z:s*13,chord:9.6,thick:.10},wc,.5);m.wing({x:-2.6,y:-.4,z:s*13,chord:9.6,thick:.10},{x:-15.6,y:1.75,z:s*29.8,chord:4,thick:.085},wc,.5);
  // flaps down on approach
  m.wing({x:-3.6,y:-2.5,z:s*4,chord:3.4,thick:.09},{x:-11.4,y:-1.1,z:s*13,chord:2.6,thick:.09},()=>[.42,.43,.45],.3);m.wing({x:-12,y:-1,z:s*14.5,chord:2.4,thick:.09},{x:-16.3,y:-.1,z:s*21,chord:1.9,thick:.09},()=>[.42,.43,.45],.3);
  m.wing({x:-24,y:2.2,z:s*1,chord:8.6,thick:.10},{x:-32.6,y:3.6,z:s*11,chord:2.7,thick:.09},()=>WHITE,.4);
  for(const[x,y,z]of[[7.4,-3.1,11.7],[-3.2,-1.9,20.8]]){m.tube(x,x-5.4,[[0,1.06],[.02,1.24],[.12,1.36],[.4,1.36],[.7,1.12],[.72,.86],[.98,.62],[1,.5]],y,s*z,(u)=>u<.2?[.55,.56,.58]:u<.65?WHITE:[.16,.15,.14],.55);
   m.tube(x-.05,x-1.1,[[0,1.04],[.6,.94],[.62,.3],[.1,.02]],y,s*z,(u)=>u<.4?[.4,.4,.42]:[.012,.012,.014],.3);
   m.wing({x:x-1.4,y:y+1.15,z:s*z,chord:5.2,thick:.07,fin:1},{x:x-4.4,y:y+2.5,z:s*z,chord:5.4,thick:.06,fin:1},()=>WHITE,.3,1);}
  for(const[x,z]of[[-1.2,5.4],[-4.4,1.9]]){m.rod([x,-2.4,s*z],[x,-5.6,s*z],.2,[.5,.5,.52]);for(const a of[-.8,.8])for(const b of[-.55,.55])m.wheel(x+a,-5.75,s*z+b,.62,.24);}}
 m.wing({x:-21,y:2.6,z:0,chord:12.4,thick:.09,fin:1},{x:-31.8,y:14.2,z:0,chord:4.1,thick:.08,fin:1},()=>RED,.45,10);
 m.rod([24.6,-2.6,0],[24.6,-5.6,0],.17,[.5,.5,.52]);for(const b of[-.45,.45])m.wheel(24.6,-5.8,b,.58,.2);
 return m.build();}
function cessna(){const m=mesh(),R=[];const W=[.78,.78,.76];
 const pr=[[4.05,.22,.2,.0],[3.95,.42,.36,.0],[3.2,.52,.5,.02],[2.3,.56,.56,.05],[1.7,.58,.72,.18],[.9,.6,.86,.3],[-.4,.58,.84,.3],[-1.4,.46,.62,.22],[-2.6,.30,.40,.2],[-4,.17,.24,.24],[-5,.06,.12,.3]];
 for(const[x,w,h,c]of pr)R.push(Array.from({length:24},(_,j)=>{const a=j/12*Math.PI,k=t=>Math.sign(t)*Math.pow(Math.abs(t),.72);return[x,c+k(Math.sin(a))*h,k(Math.cos(a))*w];}));
 const R2=[];for(let i=0;i<R.length-1;i++)for(let q=0;q<5;q++)R2.push(R[i].map((p,j)=>p.map((v,k)=>v+(R[i+1][j][k]-v)*q/5)));R2.push(R.at(-1));
 m.loft(R2,(u,v,p)=>p[0]<2.0&&p[0]>-1.3&&p[1]>.42&&p[1]<1.03?GLASS:p[1]>-.06&&p[1]<.14?RED:W,.45);
 for(const s of[-1,1]){m.wing({x:1.25,y:1.12,z:0,chord:1.63,thick:.12},{x:1.25,y:1.2,z:s*2.6,chord:1.63,thick:.12},()=>W,.45,2);m.wing({x:1.25,y:1.2,z:s*2.6,chord:1.63,thick:.12},{x:1.05,y:1.32,z:s*5.5,chord:1.12,thick:.11},(u)=>u>.82?RED:W,.45);
  m.rod([.75,-.35,s*.55],[.55,1.12,s*2.6],.045,W,.4);m.wing({x:-3.9,y:.32,z:0,chord:1.25,thick:.08},{x:-4.25,y:.34,z:s*1.75,chord:.8,thick:.08},()=>W,.4,3);
  m.rod([.2,-.45,s*.5],[.05,-1.05,s*1.35],.05,W,.4);m.wheel(.05,-1.12,s*1.4,.21,.08);}
 m.wing({x:-3.4,y:.3,z:0,chord:1.6,thick:.08,fin:1},{x:-4.55,y:1.95,z:0,chord:.75,thick:.08,fin:1},(u)=>u>.55?RED:W,.45,6);
 m.rod([3.1,-.4,0],[3.15,-1.05,0],.04,[.5,.5,.5]);m.wheel(3.15,-1.13,0,.19,.07);m.tube(4.45,4.0,[[0,.02],[.4,.13],[1,.2]],0,0,()=>RED,.5,12);
 return m.build();}
