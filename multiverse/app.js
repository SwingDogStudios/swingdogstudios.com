{
const $=i=>document.getElementById(i),V3=THREE.Vector3,R=Math.PI/180,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const TEST=self.__TEST||{},phone=Math.min(innerWidth,innerHeight)<600||TEST.low;
const sunAt=(az,el)=>[Math.cos(az*R)*Math.cos(el*R),Math.sin(el*R),Math.sin(az*R)*Math.cos(el*R)];
const POST=['#0d0f11','#23272a','#6b7276'];
// Each universe is one set of light, weather and season. Colours are linear light.
const U=[
{n:'Clear day',dot:'linear-gradient(#3d7fc8 45%,#cfe1ee 55%,#7c9a4a 56%)',sun:sunAt(62,42),sc:[3.5,3.2,2.75],zen:[.075,.19,.50],hor:[.50,.66,.84],glow:[1,.86,.62],amb:[.42,.55,.78],vis:15500,cov:.34,exp:.72,L:{sx:-1,post:POST,glass:'#fff1',warm:'#ffdca82a',shade:'#0000',lip:'#1c1a19',edge:'#6d6a66'}},
{n:'Golden hour',dot:'linear-gradient(#5b6fa3 30%,#ffb35c 56%,#5b4a2a 57%)',sun:sunAt(20,8.5),sc:[4.6,2.35,.95],zen:[.10,.17,.36],hor:[.92,.60,.38],glow:[2.6,1.25,.42],amb:[.30,.32,.44],vis:12500,cov:.44,exp:.74,gold:1,L:{sx:-1,post:['#0b0a0a','#241d18','#c98a4c'],glass:'#ffb45c22',warm:'#ff9c3c3c',shade:'#1a0a0030',lip:'#241a13',edge:'#d89a5a'}},
{n:'First snow',dot:'linear-gradient(#93a9bd 48%,#eef3f7 55%)',sun:sunAt(66,21),sc:[2.0,1.85,1.65],zen:[.24,.33,.46],hor:[.70,.76,.83],glow:[.7,.62,.5],amb:[.50,.57,.68],vis:7200,cov:.55,exp:.70,snow:1,flakes:1,L:{sx:-1,post:['#101316','#2a3034','#8b979e'],glass:'#fff2',warm:'#dfeaff18',shade:'#0a142018',lip:'#1c1c1e',edge:'#8d959a'}},
{n:'Storm front',dot:'linear-gradient(#2a3239 45%,#8b9794 56%,#37402c 57%)',sun:sunAt(80,34),sc:[.75,.78,.78],zen:[.085,.105,.13],hor:[.33,.38,.39],glow:[.12,.12,.1],amb:[.27,.32,.35],vis:5200,cov:.95,exp:.95,wet:1,rain:1,L:{sx:-1,post:['#0a0c0d','#181c1e','#4b555a'],glass:'#cfe0e412',warm:'#ffb46a14',shade:'#04080c55',lip:'#141414',edge:'#4b5154'}},
{n:'Night flight',dot:'radial-gradient(circle at 66% 32%,#fff6dc 0 14%,#0f1a33 16%)',sun:sunAt(34,31),sc:[.10,.125,.17],zen:[.0035,.0065,.016],hor:[.020,.026,.042],glow:[.02,.024,.03],amb:[.016,.022,.036],vis:17000,cov:.30,exp:1.5,night:1,L:{night:1,sx:-1,post:['#030405','#0a0c0f','#1f252c'],glass:'#ff9c4a08',warm:'#ff8a3a20',shade:'#04050890',lip:'#0a0909',edge:'#23262a'}}];
const PH=[[0,'747 crossing ahead'],[5.6,'90° left turn'],[12,'Established on extended centerline'],[14.8,'Wake-induced left roll, ailerons neutral'],[17.8,'Full left aileron, roll continues'],[19.8,'Wings level. Passengers: “What just happened?”'],[21.6,'Pull-up and recovery'],[23,'Back on final'],[30,'747 touchdown and rollout'],[33,'Right 360 for spacing, standard rate'],[62.8,'Re-established on final, slowing'],[69,'Final approach'],[120.6,'Flare'],[123.7,'C182 touchdown'],[125.7,'Landing rollout, 747 taxiing to the left']];
const VIEWS=['Cockpit','Chase','Tower','747','Side'];
// ---- timeline -------------------------------------------------------------
const END=(PATH.length-1)*.2,cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function fly(t,wake){const f=clamp(t,0,END-.001)/.2,i=f|0,k=f-i,P=j=>PATH[clamp(j,0,PATH.length-1)],q=PATH[0].map((_,j)=>cat(P(i-1)[j],P(i)[j],P(i+1)[j],P(i+2)[j],k));
 const s={x:q[0],z:q[1],h:Math.max(q[2],2.2),hd:q[3],pitch:q[4],roll:q[5]};
 SCENARIOS[wake].adjust?.(t,s);
 return s;}
// 747: [t, x, z, heading], from its bearing and range in the clip
const J=[[-1,-270,834,0],[0,-150,834,0],[3.4,258,834,0],[6,600,834,0],[9,1120,834,0],[12,1700,834,0],[15,2420,834,0],[18,2686,834,0],[21,2922,834,0],[24,3160,834,0],[27,3400,834,0],[30,3639,834,0],[33,3900,834,0],[36,4180,834,0],[38.5,4306,826,-28],[41,4330,790,-88],[44,4322,750,-128],[47,4296,736,-180],[56,4215,736,-180],[63,4137,736,-180],[75,4073,736,-180],[90,4035,736,-180],[105,3998,736,-180],[120,3981,736,-180],[126,3968,736,-180],[132,3942,736,-180],[140,3925,736,-180]];
function jet(t){let i=1;while(i<J.length-3&&J[i+1][0]<=t)i++;const a=J[i-1],b=J[i],c=J[i+1],d=J[i+2]||c,k=clamp((t-b[0])/(c[0]-b[0]),0,1),v=[1,2,3].map(j=>cat(a[j],b[j],c[j],d[j],k));const alt=Math.max(0,(3639-v[0])*.0538);
 return{x:v[0],z:v[1],y:alt+6.4,hd:v[2],pitch:t<28?2.6:mix(4.5,0,ss(30,32.5,t))*ss(26,29.5,t)+2.6*(1-ss(28,30,t))};}
// ---- renderer -------------------------------------------------------------
let gl;try{gl=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,stencil:true,powerPreference:'high-performance',preserveDrawingBuffer:!!TEST.low});}catch(e){$('lt').textContent='This app needs WebGL, which is turned off or unavailable in this browser.';throw e;}
gl.autoClear=false;const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.8,60000);scene.matrixWorldAutoUpdate=true;
const un={};for(const k of['uSun','uSunCol','uZen','uHor','uGlow','uAmb','uCam','uMoon'])un[k]={value:new V3()};for(const k of['uVis','uSnow','uWet','uNight','uCover','uFlash','uTime','uExp','uPx','uGolden'])un[k]={value:0};
un.uClouds={value:null};const cellTex=(()=>{const d=new Float32Array(27*20*4);CELLS.forEach((r,j)=>r.forEach((c,i)=>{const o=(j*27+i)*4;d[o]=c[0]/255;d[o+1]=c[1]/255;d[o+2]=c[2]/255;d[o+3]=c[3];}));const t=new THREE.DataTexture(d,27,20,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t;})();un.uCells={value:cellTex};
const mat=(v,f,o={})=>new THREE.ShaderMaterial({uniforms:un,vertexShader:v,fragmentShader:f,...o});
const add=(g,m,o={})=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;Object.assign(q,o);scene.add(q);return q;};
const dome=add(new THREE.SphereGeometry(40000,48,32),mat(DIRV,SKY_F,{side:THREE.BackSide,depthWrite:false,depthTest:false}),{renderOrder:-10});
const ground=add(new THREE.PlaneGeometry(110000,110000,24,24).rotateX(-Math.PI/2),mat(DIRV,GROUND_F),{renderOrder:-5});
// ---- trees, farms, airport ------------------------------------------------
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const T=[];const clear=(x,z)=>!(x>3180&&x<6700&&z>40&&z<915);
TREES.forEach(([x,z,r])=>{if(clear(x,z)){const k=clamp(r,5,13);T.push([x,z,k,k*1.25+3]);if(k>8)for(let i=0;i<3;i++)T.push([x+(rnd()-.5)*k*2,z+(rnd()-.5)*k*2,k*.6,k*.9+2]);}});
CELLS.forEach((r,j)=>r.forEach((c,i)=>{const x=-1400+i*250,z=-1416+j*250;const have=TREES.filter(t=>t[0]>x&&t[0]<x+250&&t[1]>z&&t[1]<z+250).length;if(c[3])for(let n=have;n<34;n++)T.push([x+15+rnd()*220,z+15+rnd()*220,4+rnd()*6,8+rnd()*9]);
 // hedgerow trees along field edges
 if(rnd()<(phone?.34:.55)){const v=rnd()<.5,n=6+rnd()*18|0,s=rnd()*120;for(let q=0;q<n;q++){const o=s+q*(7+rnd()*5);if(o<250){const p=[x+(v?0:o)+(rnd()-.5)*3,z+(v?o:0)+(rnd()-.5)*3];if(clear(...p))T.push([...p,2.6+rnd()*3.4,5+rnd()*8]);}}}}));
for(let n=0;n<(phone?1500:3600);n++){const a=rnd()*6.283,d=2600+rnd()*6500,cx=1900+Math.cos(a)*d,cz=1000+Math.sin(a)*d;for(let q=0;q<2;q++){const x=cx+(rnd()-.5)*40,z=cz+(rnd()-.5)*40;if(clear(x,z))T.push([x,z,6+rnd()*7,10+rnd()*9]);}}
for(let x=6700;x<9200;x+=16)T.push([x,1010+rnd()*30,6+rnd()*4,12+rnd()*6]);
for(let i=T.length;i--;)if(Math.abs(T[i][1]-834)<62&&T[i][0]>3000&&T[i][0]<6900)T.splice(i,1);
const farm=[];for(let n=0;n<74;n++){const i=(rnd()*27|0),j=(rnd()*20|0),x=-1400+i*250+28+rnd()*14,z=-1416+j*250+30+rnd()*14;if(!clear(x,z)||Math.abs(z-834)<90)continue;farm.push([x,z]);for(let q=0;q<9;q++)T.push([x-24+rnd()*5,z-26+q*9,3.4+rnd()*2.5,8+rnd()*6]);}
{const n=T.length,aT=new Float32Array(n*4),aS=new Float32Array(n*2);T.forEach((t,i)=>{aT.set([t[0],t[1],t[2],t[3]],i*4);aS.set([rnd(),0],i*2);});
 const inst=(b,m,o)=>{const g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('aT',new THREE.InstancedBufferAttribute(aT,4));g.setAttribute('aS',new THREE.InstancedBufferAttribute(aS,2));g.instanceCount=n;add(g,m,{renderOrder:o});};
 inst(new THREE.IcosahedronGeometry(1,phone?1:2),mat(TREE_V,TREE_F),1);inst(new THREE.PlaneGeometry(1,1),mat(BLOB_V,BLOB_F,{transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),0);}
const solidM=mat(SOLID_V,SOLID_F,{side:THREE.DoubleSide}),bldM=mat(SOLID_V,SOLID_F,{defines:{BUILDING:1}});
const shadeM=mat(SHADOW_V,SHADOW_F,{transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-10,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp});
{const B=[];const box=(x,z,w,h,d,c,win=0,y=0)=>B.push([x,y+h/2,z,w,h,d,c,win]);const C=[[.42,.43,.44],[.55,.53,.49],[.33,.36,.39],[.60,.60,.58],[.38,.31,.27]];
 // terminal piers, cargo sheds and hangars where the clip shows grey blocks
 box(4700,430,560,15,46,C[3],1);box(4560,372,34,11,120,C[1],1);box(4720,372,34,11,120,C[1],1);box(4880,372,34,11,120,C[1],1);box(4700,452,120,22,40,C[2],1);
 for(let i=0;i<46;i++){const x=4130+rnd()*2500,z=-20+rnd()*300,w=40+rnd()*110,d=30+rnd()*60;box(x,z,w,8+rnd()*16,d,C[rnd()*5|0],rnd()<.6?1:.25);}
 for(let i=0;i<6;i++)box(5240+i*105,470,88,21,64,[.62,.62,.6],0);
 for(let i=0;i<22;i++)box(6500+rnd()*2400,-900+rnd()*900,26+rnd()*30,24+rnd()*70,26+rnd()*30,C[rnd()*5|0],1);
 box(4250,498,11,44,11,[.62,.61,.58],0);box(4250,498,17,6,17,[.03,.045,.055],0,44);box(4250,498,13,2,13,[.6,.6,.6],0,50);
 for(const[x,z]of farm){box(x,z,11,6,8,[.62,.61,.57],1);box(x+26,z+12,14,8,24,[.28,.055,.04],0);box(x+4,z+32,9,5,16,[.45,.46,.47],0);}
 const g=new THREE.BoxGeometry(1,1,1),n=g.attributes.position.count,by={0:[],1:[]};B.forEach(b=>by[b[7]>.5?1:0].push(b));
 for(const k in by){const l=by[k],col={};for(const b of l){(col[b[6]]??=[]).push(b);}for(const c in col){const q=g.clone(),v=c.split(',').map(Number);q.setAttribute('color',new THREE.Float32BufferAttribute(Array(n).fill(v).flat(),3));q.setAttribute('aM',new THREE.Float32BufferAttribute(Array(n).fill([.12,+k]).flat(),2));
  for(const m of[bldM,shadeM]){const I=new THREE.InstancedMesh(q,m,col[c].length);const M=new THREE.Matrix4();col[c].forEach((b,i)=>I.setMatrixAt(i,M.makeScale(b[3],b[4],b[5]).setPosition(b[0],b[1],b[2])));I.frustumCulled=false;I.renderOrder=m==shadeM?0:1;scene.add(I);}}}
 // gable roofs for barns and houses
 const m=mesh();for(const[x,z]of farm)for(const[dx,dz,w,h,d,y,c]of[[0,0,12,3,9,6,[.10,.09,.085]],[26,12,15,5,25,8,[.30,.30,.31]]]){const X=x+dx,Z=z+dz,a=d>w;const p=a?[[-w/2,0],[0,h],[w/2,0]].map(([u,v])=>[[X+u,y+v,Z-d/2],[X+u,y+v,Z+d/2]]):[[-d/2,0],[0,h],[d/2,0]].map(([u,v])=>[[X-w/2,y+v,Z+u],[X+w/2,y+v,Z+u]]);m.loft(p,()=>c,.1,false);}
 add(m.build(),solidM,{renderOrder:1});}
const plane747=add(jumbo(),solidM,{renderOrder:2}),sh747=add(plane747.geometry,shadeM,{renderOrder:0});
const c182=add(cessna(),solidM,{renderOrder:2}),shC=add(c182.geometry,shadeM,{renderOrder:0});
const prop=add(new THREE.CircleGeometry(1,40).rotateY(Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 q;void main(){q=position.zy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);gl_FragColor=vec4(vec3(.32),(.10+.10*pow(abs(sin(a+.6)),8.))*smoothstep(1.,.96,r)*smoothstep(.1,.2,r)+.25*smoothstep(.9,.93,r)*smoothstep(1.,.97,r)*.4);}'}),{renderOrder:6});
// lights: edges, threshold, approach, PAPI, taxiway
{const P=[],C=[],S=[];const l=(x,y,z,c,s)=>{P.push(x,y,z);C.push(...c);S.push(s);};const W=[1,.86,.62],Gn=[.1,1,.35],Rd=[1,.08,.04],B=[.08,.2,1];
 for(let x=0;x<=3050;x+=60)for(const s of[-24.5,24.5])l(3350+x,.6,834+s,x>2440?[1,.6,.15]:W,1);for(let i=-9;i<=9;i++){l(3347,.5,834+i*2.6,Gn,1);l(6402,.5,834+i*2.6,Rd,1);}
 for(let x=30;x<=720;x+=30){for(const o of[-2,0,2])l(3350-x,1.2,834+o,[1,.95,.85],1.2);if(x==300)for(let i=-7;i<=7;i++)l(3350-x,1.2,834+i*2,[1,.95,.85],1.1);}
 for(let x=15;x<=3000;x+=15)l(3350+x,.3,834,W,.45);for(let i=0;i<4;i++)l(3660,1,802-i*8,i<2?Rd:[1,1,1],1.7);
 for(let x=3250;x<6420;x+=45)for(const s of[-13.5,13.5])l(x,.5,736+s,B,.7);
 for(let i=0;i<150;i++)l(4100+rnd()*2500,9+rnd()*9,-20+rnd()*500,[1,.7,.36],1.3);for(const[x,z]of farm)l(x+9,6,z+6,[1,.75,.42],1.1);
 for(let i=0;i<(phone?700:1500);i++){const a=rnd()*6.283,d=7000+rnd()*14000;l(3000+Math.cos(a)*d,8,Math.sin(a)*d,rnd()<.7?[1,.66,.32]:[.9,.95,1],2.2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aSize',new THREE.Float32BufferAttribute(S,1));
 self.lightM=mat(LIGHT_V,LIGHT_F,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const p=new THREE.Points(g,lightM);p.frustumCulled=false;p.renderOrder=5;scene.add(p);}
const nav=(pts)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flatMap(p=>p[0]),3));g.setAttribute('color',new THREE.Float32BufferAttribute(pts.flatMap(p=>p[1]),3));g.setAttribute('aSize',new THREE.Float32BufferAttribute(pts.map(p=>p[2]),1));const q=new THREE.Points(g,lightM);q.frustumCulled=false;q.renderOrder=5;return q;};
plane747.add(nav([[[-15,2,-30],[1,.05,.03],1.6],[[-15,2,30],[.05,1,.3],1.6],[[-34.6,2.4,0],[1,1,1],1.4],[[12,-1.6,-4.4],[1,.96,.85],2.6],[[12,-1.6,4.4],[1,.96,.85],2.6],[[2,5.4,0],[1,.05,.03],1.7]]));
// wake: two counter-rotating vortex cores left behind the 747
const wakes=[-1,1].map(s=>{const pts=[];for(let i=0;i<220;i++){const x=300+i*15,k=i/219;const a=x*.021*s,r=2.5+7*(1-k);pts.push(new V3(x,Math.max(4,(3639-x)*.0242+Math.sin(a)*r+Math.sin(x*.006)*4),834+s*22+Math.cos(a)*r));}
 const m=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),phone?700:1400,1.5,6),new THREE.ShaderMaterial({uniforms:{...un,uHead:{value:0},uOp:{value:0}},transparent:true,depthWrite:false,vertexShader:'varying vec3 w,n;varying float q;uniform vec3 uCam;void main(){w=position;q=uv.x;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(0.,0.,0.),1.);}',
  fragmentShader:COMMON+'varying vec3 w,n;varying float q;uniform float uHead,uOp;void main(){vec3 r=w-uCam;float d=length(r);float f=abs(dot(normalize(n.yz+1e-5),normalize(r.yz+1e-5)));float a=uOp*f*f*(.35+.65*n3(w*vec3(.08,.2,.2)))*(1.-smoothstep(uHead-120.,uHead,w.x))*exp(-(uHead-w.x)/2600.)*smoothstep(12.,60.,d)*exp(-d/2600.);if(a<.004)discard;gl_FragColor=vec4(finish(mix(uHor,uSunCol*.32+uAmb,.6)*1.15),a*.55);}'}),{renderOrder:4});return m;});
// teaching overlay: tinted vortex tubes that start at the wingtips, sink with age and spin the true way, plus the 747's path
const cores=[-1,1].map(s=>{const pts=[];for(let x=-200;x<=3639;x+=60)pts.push(new V3(x,0,834+s*23.5));pts.push(new V3(3639,0,834+s*23.5));
 const m=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),260,8,18),new THREE.ShaderMaterial({uniforms:{...un,uHead:{value:0},uOp:{value:0},uSide:{value:s}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:'varying vec3 w,n;uniform vec3 uCam;uniform float uHead;void main(){w=position;n=normal;float a=uHead-w.x,p=max(0.,3639.-w.x),g=mix(.35,1.,smoothstep(0.,260.,a));w.y=max(mix(p*.0538+3.,p*.0242,smoothstep(0.,1700.,a))+position.y*g,.6);w.z=position.z-23.5*smoothstep(150.,1700.,a);/* 5 kt right crosswind slides the pair left, onto final */gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:COMMON+'varying vec3 w,n;uniform float uHead,uOp,uSide;void main(){float a=uHead-w.x;if(a<0.)discard;float d=length(w-uCam),t=atan(n.y,n.z);float q=sin(3.*t+w.x*.045*uSide-uSide*uTime*7.);float s=smoothstep(-.1,.75,q);float o=uOp*(.14+.5*s)*smoothstep(0.,50.,a)*exp(-a/3800.)*smoothstep(6.,34.,d);gl_FragColor=vec4(mix(vec3(.93,.20,.10),vec3(1.,.62,.32),s),o);}'}),{renderOrder:4});return m;});
const flat=(c,o)=>new THREE.ShaderMaterial({uniforms:{},transparent:true,depthWrite:false,vertexShader:'varying float q;void main(){q=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying float q;void main(){if(fract(q*90.)>.62)discard;gl_FragColor=vec4(${c},${o});}`});
const track=add(new THREE.TubeGeometry(new THREE.LineCurve3(new V3(-200,jetPath(-200)+5,834),new V3(3639,1,834)),1,1.1,6),flat('1.,.87,.3','.95'),{renderOrder:5});
const spot=add(new THREE.PlaneGeometry(5,45).rotateX(-Math.PI/2).translate(3639,.25,834),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-14,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.,.82,.24,.9);}'}),{renderOrder:5});
// rain and snow in a box that travels with the eye
const fall=n=>{const P=[],E=[];for(let i=0;i<n;i++){const p=[rnd(),rnd(),rnd()];P.push(...p,...p);E.push(0,1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('e',new THREE.Float32BufferAttribute(E,1));return g;};
const wx=new THREE.LineSegments(fall(phone?1400:3000),new THREE.ShaderMaterial({uniforms:{...un,uVel:{value:new V3()},uSn:{value:0},uOff:{value:new V3()}},transparent:true,depthWrite:false,vertexShader:'attribute float e;uniform vec3 uCam,uVel,uOff;uniform float uSn;varying float a;void main(){vec3 b=vec3(46.,30.,46.);vec3 p=fract(position-uOff/b)*b-b*.5;p-=uVel*e*(uSn>.5?.006:.013);a=(1.-e*.7)*smoothstep(23.,8.,length(p))*smoothstep(1.,5.,length(p));gl_Position=projectionMatrix*viewMatrix*vec4(p+uCam,1.);}',fragmentShader:'precision highp float;uniform vec3 uHor,uAmb;uniform float uSn;varying float a;void main(){gl_FragColor=vec4(vec3(uSn>.5?.95:.72),a*(uSn>.5?.75:.30));}'}));wx.frustumCulled=false;wx.renderOrder=8;scene.add(wx);
// ---- sky maps, baked in strips so the page never stalls -------------------
const CW=TEST.cw||(phone?3072:4096),CH=CW/4,bs=new THREE.Scene(),bc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),bq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:un,depthTest:false,defines:{GROW:phone?'.03':'.022'},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:CLOUD_F}));bs.add(bq);
const wait=()=>new Promise(r=>TEST.low?setTimeout(r,0):requestAnimationFrame(r));
function light(u){const s=(k,v)=>un[k].value.fromArray(v);s('uSun',u.sun);s('uSunCol',u.sc);s('uZen',u.zen);s('uHor',u.hor);s('uGlow',u.glow);s('uAmb',u.amb);un.uVis.value=u.vis;un.uCover.value=u.cov;un.uExp.value=u.exp;un.uSnow.value=u.snow||0;un.uWet.value=u.wet||0;un.uNight.value=u.night||0;un.uGolden.value=u.gold||0;un.uClouds.value=u.map;}
const jobs=new Map();function bake(u,pr){if(jobs.has(u))return jobs.get(u);const j=(async()=>{const rt=new THREE.WebGLRenderTarget(CW,CH,{depthBuffer:false,wrapS:THREE.RepeatWrapping,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});const n=TEST.low?2:24;
 for(let i=0;i<n;i++){const m=un.uClouds.value;light(u);un.uClouds.value=null;un.uFlash.value=0;rt.scissorTest=true;rt.scissor.set(Math.floor(CW*i/n),0,Math.ceil(CW/n)+1,CH);rt.viewport.set(0,0,CW,CH);gl.setRenderTarget(rt);gl.render(bs,bc);gl.setRenderTarget(null);un.uClouds.value=m;pr?.((i+1)/n);await wait();}
 u.map=rt.texture;return u;})();jobs.set(u,j);return j;}
// ---- state and interface --------------------------------------------------
const S={t:0,play:true,u:0,b:1,split:false,at:.5,wake:0,view:0,vort:true,les:true,card:null,fly:null,oy:0,op:0};
let store;try{store=JSON.parse(localStorage.getItem('c182')||'{}');}catch(e){store={};}
let W,H,dock,ptop,dirty=true,q=1;
function size(){W=innerWidth;H=innerHeight;dock=$('dock').offsetHeight;const pr=Math.min(devicePixelRatio||1,phone?1.8:1.6)*q;gl.setPixelRatio(TEST.pr||pr);gl.setSize(W,H-dock,false);$('gl').style.height=H-dock+'px';un.uPx.value=gl.getPixelRatio();ptop=Cockpit.layout(W,H,dock,Math.min(devicePixelRatio||1,2));const pw=W<700?Math.min(150,W*.36):Math.min(290,W*.23);Object.assign($('pip').style,{width:pw+'px',height:pw*.56+'px'});$('rift').style.height=H-dock+'px';$('card').style.bottom=dock+12+'px';dirty=true;}
$('uni').innerHTML=U.map((u,i)=>`<button data-i="${i}"><i style="background:${u.dot}"></i>${u.n}</button>`).join('');$('views').innerHTML=VIEWS.map((v,i)=>`<button data-i="${i}">${v}</button>`).join('');$('marks').innerHTML=PH.map(p=>`<b style="left:calc(10px + (100% - 20px)*${p[0]/138.4})"></b>`).join('');
const ICON={p:'<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor"><path d="M5 3h4v16H5zM13 3h4v16h-4z"/></svg>',s:'<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor"><path d="M5 2.5v17l14-8.500z"/></svg>'};
function ui(){[...$('uni').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==S.u||(S.split&&i==S.b)));[...$('views').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==S.view));$('split').setAttribute('aria-pressed',S.split);$('wake').value=S.wake;$('vort').setAttribute('aria-pressed',S.vort);$('les').setAttribute('aria-pressed',S.les);const L=S.card;$('card').hidden=!L;if(L){$('ch').textContent=L.h;$('cp').textContent=L.p;}$('fly').setAttribute('aria-pressed',!!S.fly);$('fly').textContent=S.fly?'Rejoin the flight':'Take the controls';
 $('play').innerHTML=S.play?ICON.p:ICON.s;$('play').setAttribute('aria-label',S.play?'Pause':'Play');$('rift').hidden=!S.split;$('rift').style.left=S.at*100+'%';$('rift').setAttribute('aria-valuenow',Math.round(S.at*100));$('ra').textContent=U[S.u].n;$('rb').textContent=U[S.b].n;dirty=true;try{localStorage.setItem('c182',JSON.stringify({u:S.u}));}catch(e){}}
async function pick(i){if(S.split&&i!=S.u){await bake(U[i]);S.b=i;}else{await bake(U[i]);if(S.split&&i==S.u)return;S.u=i;}ui();}
$('uni').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i);};$('views').onclick=e=>{const b=e.target.closest('button');if(b){S.view=S.back=+b.dataset.i;S.oy=S.op=0;ui();}};
$('play').onclick=()=>{shut();S.play=!S.play;if(S.t>=138.3)S.t=0;ui();};$('scrub').oninput=e=>{if(S.card){shut();ui();}S.t=+e.target.value;if(S.fly){S.fly=null;ui();}};
$('split').onclick=async()=>{if(!S.split){if(S.b==S.u)S.b=(S.u+1)%U.length;await bake(U[S.b]);}S.split=!S.split;ui();};$('wake').innerHTML=SCENARIOS.map((c,i)=>`<option value="${i}">${c.n}</option>`).join('');$('wake').onchange=e=>{shut();S.wake=+e.target.value;S.fly=null;S.t=SCENARIOS[S.wake].from||0;S.play=true;ui();};
const shut=()=>{if(S.card){S.view=S.back;S.oy=S.op=0;S.card=null;}};$('go').onclick=()=>{shut();S.play=true;ui();};$('les').onclick=()=>{S.les=!S.les;if(!S.les)shut();ui();};$('vort').onclick=()=>{S.vort=!S.vort;ui();};
$('fly').onclick=()=>{shut();if(S.fly)S.fly=null;else{const s=fly(S.t,S.wake);S.fly={...s,h:Math.max(s.h,12),roll:-0,bank:-(((s.roll+180)%360+360)%360-180),v:Math.max(33,(KNOTS[S.t|0]||60)*.514),msg:4};S.play=true;}ui();};
{let d=null;const el=$('gl'),st=$('stick');el.onpointerdown=e=>{d={x:e.clientX,y:e.clientY,oy:S.oy,op:S.op};el.setPointerCapture(e.pointerId);if(S.fly){st.hidden=false;st.style.left=d.x-56+'px';st.style.top=d.y-56+'px';}};
 el.onpointermove=e=>{if(!d)return;const x=e.clientX-d.x,y=e.clientY-d.y;if(S.fly){S.sx=clamp(x/56,-1,1);S.sy=clamp(y/56,-1,1);st.firstElementChild.style.transform=`translate(${S.sx*38}px,${S.sy*38}px)`;}else if(S.view){S.oy=d.oy-x*.006;S.op=clamp(d.op+y*.005,-.35,1.2);}};
 el.onpointerup=el.onpointercancel=()=>{d=null;S.sx=S.sy=0;st.hidden=true;st.firstElementChild.style.transform='';};}
{const r=$('rift');r.onpointerdown=e=>r.setPointerCapture(e.pointerId);r.onpointermove=e=>{if(r.hasPointerCapture(e.pointerId)){S.at=clamp(e.clientX/W,.05,.95);ui();}};r.onkeydown=e=>{const k={ArrowLeft:-.05,ArrowRight:.05}[e.key];if(k){S.at=clamp(S.at+k,.05,.95);ui();e.preventDefault();e.stopPropagation();}};}
const keys={};addEventListener('keydown',e=>{keys[e.key]=1;if(/INPUT|BUTTON|SELECT/.test(document.activeElement?.tagName)&&!S.fly)return;if(e.key==' '){$('play').click();e.preventDefault();}if(S.fly&&e.key.startsWith('Arrow')){document.activeElement?.blur?.();e.preventDefault();}});addEventListener('keyup',e=>delete keys[e.key]);
// ---- frame ----------------------------------------------------------------
const F=new V3(),Ri=new V3(),Up=new V3(),M=new THREE.Matrix4(),Y=new V3(0,1,0),tmp=new V3();
function axes(hd,pitch,roll){F.set(Math.cos(hd*R)*Math.cos(pitch*R),Math.sin(pitch*R),Math.sin(hd*R)*Math.cos(pitch*R));Ri.crossVectors(F,Y).normalize();Up.crossVectors(Ri,F);const c=Math.cos(roll*R),s=Math.sin(roll*R),r=Ri.clone();Ri.multiplyScalar(c).addScaledVector(Up,s);Up.multiplyScalar(c).addScaledVector(r,-s);}
function pose(o,x,y,z,hd,pitch,roll){axes(hd,pitch,roll);o.matrixAutoUpdate=false;o.matrix.makeBasis(F,Up,Ri).setPosition(x,y,z);o.matrixWorldNeedsUpdate=true;}
function lens(c,vf,asp,cy){c.fov=vf;c.aspect=asp;c.updateProjectionMatrix();c.projectionMatrix.elements[9]=(cy-.5)*2;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();}
function look(c,from,to){c.position.copy(from);c.up.set(0,1,0);c.lookAt(to);}
let last=0,ms=16,cnt=0,prev=null,vel=new V3(),flash=0,liveAt=0,off=new V3();
function draw(u,x,w,y,h,sx,sw){light(u);un.uFlash.value=u.rain?flash:0;gl.setViewport(x,y,w,h);gl.setScissor(sx,y,sw,h);gl.setScissorTest(true);wx.visible=!!(u.rain||u.flakes);wx.material.uniforms.uSn.value=u.flakes?1:0;const v=wx.material.uniforms.uVel.value;v.copy(vel).multiplyScalar(-1);v.y-=u.rain?9:1.5;wx.material.uniforms.uVel.value.multiplyScalar(-1);un.uCam.value.copy(cam.position);dome.position.copy(cam.position);ground.position.set(cam.position.x,0,cam.position.z);gl.clear(true,true,true);gl.render(scene,cam);}
function frame(now){const dt=Math.min(.1,(now-last)/1000||.016);last=now;if(!TEST.low){ms=mix(ms,dt*1000,.04);if(++cnt>90){if(ms>27&&q>.55){q*=.85;size();}else if(ms<14&&q<1){q=Math.min(1,q*1.1);size();}cnt=0;}}
 if(S.play){const L=S.les&&!S.fly&&SCENARIOS[S.wake].lesson?.find(l=>l.t>S.t&&l.t<=S.t+dt);S.t+=dt;if(L){S.t=L.t+.001;S.play=false;S.back=S.view;S.view=L.v;S.oy=S.op=0;S.card=L;ui();}if(S.t>=138.4){S.t=138.4;if(!S.fly){S.play=false;ui();}}}
 un.uTime.value=now/1000;let s=fly(S.t,S.wake),bank,turn,fpm,kt=mix(KNOTS[Math.min(138,S.t|0)],KNOTS[Math.min(138,(S.t|0)+1)],S.t%1);
 if(S.fly){const f=S.fly,ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)||S.sx||0,ay=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0)||S.sy||0;if(S.play){f.bank=mix(f.bank,ax*52,1-Math.exp(-dt*2.2));f.pitch=mix(f.pitch,ay*13-(f.h>30?.4:0),1-Math.exp(-dt*1.8));f.v=clamp(f.v+(46-f.v)*dt*.1-Math.sin(f.pitch*R)*9.8*dt*.5,28,72);turn=9.81*Math.tan(f.bank*R)/f.v/R;f.hd+=turn*dt;const c=Math.cos(f.pitch*R)*f.v*dt;f.x+=Math.cos(f.hd*R)*c;f.z+=Math.sin(f.hd*R)*c;f.h+=Math.sin(f.pitch*R)*f.v*dt;if(f.h<2.3){f.h=2.3;f.pitch=Math.max(f.pitch,0);f.bank*=.8;}f.h=Math.min(f.h,2600);f.msg-=dt;}
  s={...f,roll:-f.bank};bank=f.bank;turn=9.81*Math.tan(f.bank*R)/f.v/R;fpm=Math.sin(f.pitch*R)*f.v*196.85;kt=f.v/.514;}
 else{const a=fly(S.t-.1,S.wake),b=fly(S.t+.1,S.wake);bank=-s.roll;const rate=S.t<33?1:S.t<62.8?4:S.t<74.4?3:1;turn=(b.hd-a.hd)/.2/rate;fpm=(b.h-a.h)/.2*196.85/rate;}
 const j=jet(S.t),range=Math.hypot(j.x-s.x,j.z-s.z,j.y-s.h)/1852;
 // planes
 pose(plane747,j.x,j.y,j.z,j.hd,j.pitch,0);sh747.matrixAutoUpdate=false;sh747.matrix.copy(plane747.matrix);
 const out=S.view>0;c182.visible=shC.visible=prop.visible=out;if(out){const k=S.view==4?(S.t>100?3:5):1;pose(c182,s.x,Math.max(s.h-.75,1.35)+(S.t>100?(k-1)*1.3:0),s.z,s.hd,s.pitch,s.roll);if(k>1)c182.matrix.multiply(M.makeScale(k,k,k));shC.matrixAutoUpdate=prop.matrixAutoUpdate=false;shC.matrix.copy(c182.matrix);prop.matrix.copy(c182.matrix).multiply(M.makeTranslation(4.25,0,0));}
 wakes.forEach((m,i)=>{m.material.uniforms.uHead.value=j.x-20;m.material.uniforms.uOp.value=ss(6,9,S.t)*(1-ss(21,25,S.t))*2.4;m.visible=!S.vort;m.position.z=-22*ss(9,14.5,S.t);m.visible=!S.vort&&S.t>6&&S.t<25;});
 const show=S.vort&&!S.fly;cores.forEach(m=>{m.visible=show&&S.t<62;m.material.uniforms.uHead.value=Math.min(j.x-12,3639);m.material.uniforms.uOp.value=1-ss(32,60,S.t);});track.visible=spot.visible=show&&S.view==4;
 // camera
 const vh=H-dock,asp=W/vh,port=Cockpit.port;
 if(S.view==0){axes(s.hd,s.pitch,s.roll);cam.position.set(s.x,s.h,s.z);M.makeBasis(Ri,Up,F.clone().negate());cam.quaternion.setFromRotationMatrix(M);const vf=port?66:2*Math.atan(1/asp)/R;lens(cam,clamp(vf,40,74),asp,port?clamp(ptop/vh*.60,.3,.5):.5-.5*(1-Math.min(1,ptop/vh/.72)));}
 else if(S.view==1){const a=(s.hd+180)*R+S.oy,e=.2+S.op,d=port?21:16;tmp.set(s.x+Math.cos(a)*Math.cos(e)*d,Math.max(s.h+Math.sin(e)*d,1.2),s.z+Math.sin(a)*Math.cos(e)*d);look(cam,tmp,F.set(s.x,s.h+.6,s.z));lens(cam,port?62:52,asp,port?.52:.58);}
 else if(S.view==2){tmp.set(4250,48.5,512+(-14));tmp.z=510;F.set(s.x,s.h,s.z);const d=tmp.distanceTo(F);look(cam,tmp,F);cam.rotateY(-S.oy);cam.rotateX(-S.op);lens(cam,clamp(2*Math.atan(48/d)/R*(port?1.5:1),4,50),asp,.5);}
 else if(S.view==4){const span=S.t>100?900:port?620:1100,hf=2*Math.atan(Math.tan(23*R)*asp),d=span/2/Math.tan(hf/2),cx=s.x+span*(S.t>100?.12:.30);const a=Math.PI/2+S.oy,cy=S.t>100?25:Math.max(s.h,jetPath(s.x))*.8,e=.045+S.op;tmp.set(cx+Math.cos(a)*Math.cos(e)*d,Math.max(cy+Math.sin(e)*d,3),834+Math.sin(a)*Math.cos(e)*d);look(cam,tmp,F.set(cx,cy,834));lens(cam,46,asp,port?.44:.5);}
 else{const a=(j.hd+205)*R+S.oy,e=.13+S.op,d=port?150:105;tmp.set(j.x+Math.cos(a)*Math.cos(e)*d,Math.max(j.y+Math.sin(e)*d,2),j.z+Math.sin(a)*Math.cos(e)*d);look(cam,tmp,F.set(j.x,j.y+4,j.z));lens(cam,50,asp,.5);}
 if(!prev)prev=cam.position.clone();vel.subVectors(cam.position,prev).divideScalar(Math.max(dt,.004));if(vel.length()>110)vel.setLength(110);prev.copy(cam.position);cam.updateMatrixWorld();
 off.addScaledVector(vel,dt);off.y+=dt*9;wx.material.uniforms.uOff.value.copy(off);
 flash=Math.max(0,flash-dt*5);if(Math.random()<dt*.09&&S.play)flash=1.2;if(flash>.3&&Math.random()<.25)flash*=1.5;
 const A=U[S.u],B=U[S.b],cx=Math.round(W*S.at);if(S.split){draw(A,0,W,0,vh,0,cx);draw(B,0,W,0,vh,cx,W-cx);}else draw(A,0,W,0,vh,0,W);
 // magnified 747, as in the clip
 const pip=S.view==0&&S.t<33&&!S.fly;$('pip').hidden=!pip;if(pip){const r=$('pip').getBoundingClientRect();const d=Math.hypot(j.x-s.x,j.y-s.h,j.z-s.z);tmp.set(s.x,s.h,s.z);look(cam,tmp,F.set(j.x,j.y+2,j.z));cores.forEach(m=>m.visible=false);lens(cam,2*Math.atan(30/d)/R,r.width/r.height,.5);cam.updateMatrixWorld();draw(S.split&&r.left+r.width/2>cx?B:A,r.left,r.width,vh-r.bottom,r.height,r.left,r.width);}
 // panel
 if(S.view==0){if(dirty){if(S.split){Cockpit.still(A.L,0,cx);Cockpit.still(B.L,cx,W);}else Cockpit.still(A.L,0,W);}if(now-liveAt>30||dirty){Cockpit.live({mph:kt*1.151,ft:842+(s.h-2.2)/.3048,fpm,turn,bank,pitch:s.pitch,hdg:s.hd-90},A.L);liveAt=now;}}if(dirty)$('panel').hidden=$('needles').hidden=S.view!=0;dirty=false;
 // labels pinned to things in the teaching views
 {const on=S.view==4&&!S.fly,put=(id,x,y,z,ok)=>{const e=$(id);tmp.set(x,y,z).project(cam);const v=on&&ok&&tmp.z<1&&Math.abs(tmp.x)<.98&&Math.abs(tmp.y)<1;e.hidden=!v;if(v){e.style.left=clamp((tmp.x*.5+.5)*W,70,W-80)+'px';e.style.top=(.5-tmp.y*.5)*vh+'px';}};
  const sp=S.t>100?900:port?620:1100,wx0=s.x+sp*.24,age=Math.min(j.x,3639)-wx0,wy=mix(jetPath(wx0)+3,Math.max(0,3639-wx0)*.0242,ss(0,1700,age));
  put('l1',s.x,s.h+(S.t>100?9:12),s.z,1);put('l2',s.x+sp*.52,jetPath(s.x+sp*.52)+8,834,S.vort&&S.t<62&&s.x+sp*.52<3600);put('l3',wx0,wy-9,834,S.vort&&S.t<34&&age>150);put('l4',3639,3,834,S.vort&&S.t>30);}
 // words
 let p=PH[0];for(const k of PH)if(k[0]<=S.t)p=k;const title=S.fly?(S.fly.msg>0?'Your aircraft. Drag anywhere to steer':'New branch: you have the controls'):SCENARIOS[S.wake].say?.[p[0]]||p[1];if($('phase').textContent!=title)$('phase').textContent=title;
 const crab=S.t>5.6&&S.t<33||S.t>62.8&&S.t<123.6?`, ${(Math.asin(5/kt)/R).toFixed(1)}° crab`:'';const txt=`747 range ${(S.fly?range:RANGE[Math.min(138,Math.round(S.t))]).toFixed(2)} NM. C182 ${Math.round(kt)} kt${S.fly?`, ${Math.round((s.h-2.2)/.3048)} ft above ground`:S.t<5.6?', 747 about 155 kt (estimated)':S.t>123.6?', rollout':', 5 kt right crosswind'+crab}${!S.fly&&S.t>33&&S.t<62.8?', 14.1° bank, shown at 4x':!S.fly&&S.t>=62.8&&S.t<74.4?', shown at 3x':''}`;if($('read').textContent!=txt)$('read').textContent=txt;
 const w=$('cap').style;w.maxWidth=pip?`calc(100% - ${$('pip').offsetWidth+40}px)`:'';if(document.activeElement!=$('scrub')||S.play)$('scrub').value=S.t;$('scrub').style.setProperty('--p',S.t/138.4*100+'%');const mm=x=>`${x/60|0}:${String(x%60|0).padStart(2,'0')}`;$('time').textContent=`${mm(S.t)} / 2:18`;}
async function start(d){Object.assign(S,d&&typeof d.t=='number'?{t:d.t,u:d.u|0,view:d.view|0}:{u:U[store.u]?store.u:0});if(TEST.s)Object.assign(S,TEST.s);if(S.b==S.u)S.b=(S.u+1)%U.length;size();ui();await bake(U[S.u],k=>$('lb').style.width=4+k*92+'%');if(S.split)await bake(U[S.b]);
 $('load').style.opacity=0;setTimeout(()=>$('load').remove(),550);self.__draw=o=>{Object.assign(S,o);ui();frame(last+16);};self.__bake=i=>bake(U[i]);self.__ready=1;if(TEST.low)return;
 const loop=n=>{frame(n);requestAnimationFrame(loop);};requestAnimationFrame(loop);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,80);});document.fonts?.ready.then(()=>dirty=true);}
self.claude?.hot?.snapshot?.(()=>({t:S.t,u:S.u,view:S.view}));if(self.claude?.hot?.ready)claude.hot.ready(start);else start(self.claude?.hot?.data);
}
