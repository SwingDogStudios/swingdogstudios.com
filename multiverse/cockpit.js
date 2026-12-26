// Instrument panel, drawn in 2D over the 3D view: a still layer (wood, glare shield, posts, dials) and a live layer (needles).
const Cockpit=(()=>{
let W,H,D,top,scale,G=[],radio,port;const st=document.getElementById('panel'),nd=document.getElementById('needles');
const TAU=Math.PI*2;
function layout(w,h,dock,dpr){W=w;H=h-dock;D=dpr;port=w<h*1.05;for(const c of[st,nd]){c.width=w*dpr;c.height=H*dpr;c.style.width=w+'px';c.style.height=H+'px';}
 // same arrangement as the clip: six-pack, radio stack, engine dials
 const u=port?w/375:Math.min(w/1280*1.06,H/700*1.12);scale=u;const r=port?39:43;const px=port?78:108,py=port?80:87;
 const hgt=(port?192:208)*u;top=H-hgt;const x0=port?48*u:w/2-197*u,y0=top+(port?60:64)*u;G=[];
 ['asi','ai','alt','tc','hi','vsi'].forEach((k,i)=>G.push({k,x:x0+(i%3)*px*u,y:y0+(i/3|0)*py*u,r:r*u}));
 radio=port?{x:x0+206*u,y:top+22*u,w:116*u,h:158*u}:{x:w/2+81*u,y:top+24*u,w:153*u,h:170*u};
 if(!port)[['RPM',277,61],['FUEL',359,72],['OIL',441,86],['VAC',277,146],['AMPS',359,156]].forEach(([k,x,y])=>G.push({k,x:w/2+x*u,y:top+y*u,r:30*u,s:1}));
 return top;}
const edge=x=>top+(port?8:14)*scale+Math.pow((x-W/2)/(W/2),2)*(port?12:44)*scale-(port?6:12)*scale;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
let grain;function wood(){if(grain)return grain;const c=document.createElement('canvas');c.width=1024;c.height=320;const x=c.getContext('2d');x.fillStyle='#5a3520';x.fillRect(0,0,1024,320);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<900;i++){const y=R()*320,a=R()*.16+.02,k=R();x.strokeStyle=k<.55?`rgba(28,12,5,${a})`:`rgba(170,105,60,${a*.8})`;x.lineWidth=R()*1.7+.3;x.beginPath();let p=-20,q=y;x.moveTo(p,q);const f=R()*6,am=R()*7+1;while(p<1044){p+=26;x.lineTo(p,y+Math.sin(p*.004+f)*am+Math.sin(p*.013+f*2)*am*.3);}x.stroke();}
 for(let i=0;i<1500;i++){x.fillStyle=`rgba(20,8,3,${R()*.3})`;x.fillRect(R()*1024,R()*320,R()*22+4,.8);}return grain=c;}
function ticks(c,g,a0,a1,n,l,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;c.moveTo(g.x+Math.sin(a)*g.r*.86,g.y-Math.cos(a)*g.r*.86);c.lineTo(g.x+Math.sin(a)*g.r*(.86-l),g.y-Math.cos(a)*g.r*(.86-l));}c.stroke();}
function num(c,g,a,t,q=.6,s=.17){c.font=`600 ${g.r*s}px Barlow,sans-serif`;c.fillText(t,g.x+Math.sin(a)*g.r*q,g.y-Math.cos(a)*g.r*q);}
const deg=d=>d*Math.PI/180,asi=m=>deg(-150+(m-40)*1.72+30),vs=v=>-Math.PI/2+Math.max(-2,Math.min(2,v/1000))*Math.PI*.42;
function dial(c,g,L){const{x,y,r}=g;
 c.save();c.shadowColor='#000b';c.shadowBlur=r*.22;c.shadowOffsetX=L.sx*r*.12;c.shadowOffsetY=r*.10;let q=c.createLinearGradient(x-r,y-r,x+r,y+r);q.addColorStop(0,'#5d5e60');q.addColorStop(.45,'#1c1d1f');q.addColorStop(1,'#3a3b3d');c.fillStyle=q;c.beginPath();c.arc(x,y,r*1.06,0,TAU);c.fill();c.restore();
 q=c.createRadialGradient(x,y-r*.2,r*.2,x,y,r);q.addColorStop(0,'#15171a');q.addColorStop(1,'#060708');c.fillStyle=q;c.beginPath();c.arc(x,y,r*.95,0,TAU);c.fill();
 const ink=L.night?'#ffc987':'#efeee8';c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
 const arc=(a,b,w,col,k=.88)=>{c.strokeStyle=col;c.lineWidth=r*w;c.beginPath();c.arc(x,y,r*k,a-Math.PI/2,b-Math.PI/2);c.stroke();};
 if(g.k=='asi'){arc(asi(60),asi(163),.05,'#3c9a4c');arc(asi(163),asi(202),.05,'#e0b431');arc(asi(48),asi(100),.03,'#eee',.8);ticks(c,g,asi(40),asi(200),16,.1,r*.025,ink);for(let v=40;v<=200;v+=20)num(c,g,asi(v),v,.6,.155);num(c,g,0,'MPH',.24,.14);}
 if(g.k=='alt'){ticks(c,g,0,TAU,50,.07,r*.014,ink);ticks(c,g,0,TAU,10,.13,r*.03,ink);for(let i=0;i<10;i++)num(c,g,i*TAU/10,i,.6,.22);num(c,g,0,'ALT',.32,.13);}
 if(g.k=='vsi'){for(let i=-4;i<=4;i++){const a=vs(i*500);c.strokeStyle=ink;c.lineWidth=r*.03;c.beginPath();c.moveTo(x+Math.sin(a)*r*.86,y-Math.cos(a)*r*.86);c.lineTo(x+Math.sin(a)*r*.72,y-Math.cos(a)*r*.72);c.stroke();num(c,g,a,Math.abs(i*5),.57,.17);}c.textAlign='left';c.font=`500 ${r*.12}px Barlow,sans-serif`;c.fillText('FT/MIN',x+r*.2,y-r*.14);c.fillText('x100',x+r*.2,y+r*.14);c.textAlign='center';}
 if(g.k=='tc'){num(c,g,0,'TURN',.55,.15);for(const s of[-1,1]){c.strokeStyle=ink;c.lineWidth=r*.05;c.beginPath();c.moveTo(x+s*r*.86,y);c.lineTo(x+s*r*.72,y);const a=deg(110);c.moveTo(x+s*Math.sin(a)*r*.86,y-Math.cos(a)*r*.86);c.lineTo(x+s*Math.sin(a)*r*.74,y-Math.cos(a)*r*.74);c.stroke();}
  rr(c,x-r*.4,y+r*.36,r*.8,r*.24,r*.12);c.fillStyle='#d9d3bd';c.fill();c.fillStyle='#111';c.beginPath();c.arc(x,y+r*.48,r*.1,0,TAU);c.fill();c.fillStyle=ink;num(c,g,Math.PI,'2 MIN',.76,.12);}
 if(g.s){ticks(c,g,deg(-130),deg(130),10,.14,r*.04,ink);c.font=`600 ${r*.27}px Barlow,sans-serif`;c.fillText(g.k,x,y+r*.45);needle(c,x,y,deg({RPM:40,FUEL:-42,OIL:52,VAC:28,AMPS:-8}[g.k]),r*.72,r*.06,ink);}
}
function needle(c,x,y,a,l,w,col){c.save();c.translate(x,y);c.rotate(a);c.shadowColor='#000a';c.shadowBlur=w;c.shadowOffsetY=w*.8;c.fillStyle=col;c.beginPath();c.moveTo(-w*.55,l*.2);c.lineTo(-w*.5,-l*.7);c.lineTo(0,-l);c.lineTo(w*.5,-l*.7);c.lineTo(w*.55,l*.2);c.fill();c.shadowColor='transparent';c.fillStyle='#2b2c2e';c.beginPath();c.arc(0,0,w*1.7,0,TAU);c.fill();c.restore();}
function still(L,x0,x1){const c=st.getContext('2d');c.setTransform(D,0,0,D,0,0);c.save();c.beginPath();c.rect(x0,0,x1-x0,H);c.clip();c.clearRect(x0,0,x1-x0,H);
 // windshield posts, leaning in as in the clip
 const pw=port?.6:1;for(const s of[0,1]){const m=v=>s?W-v:v,k=W/1280;const a=(port?-34:6)*(port?1:k),b=(port?-6:98)*(port?1:k),w=(port?22:30)*(port?1:k)*1;const g=c.createLinearGradient(m(a),0,m(a+w+10),0);const f=L.post;g.addColorStop(0,f[0]);g.addColorStop(.7,f[1]);g.addColorStop(.86,f[2]);g.addColorStop(1,f[1]);c.fillStyle=g;c.beginPath();c.moveTo(m(a),-2);c.lineTo(m(a+w),-2);c.lineTo(m(b+w),edge(m(b+w))+12);c.lineTo(m(b-6),edge(m(b))+12);c.fill();}
 // glass: faint reflection of the glare shield
 let g=c.createLinearGradient(0,top-150*scale,0,top);g.addColorStop(0,'#fff0');g.addColorStop(1,L.glass);c.fillStyle=g;c.fillRect(0,top-150*scale,W,150*scale+60);
 // panel body
 const body=()=>{c.beginPath();c.moveTo(0,edge(0));for(let x=0;x<=W+8;x+=8)c.lineTo(x,edge(x));c.lineTo(W,H);c.lineTo(0,H);c.closePath();};
 body();c.save();c.clip();c.drawImage(wood(),0,top-10*scale,W,H-top+12*scale);
 g=c.createLinearGradient(0,top,0,H);g.addColorStop(0,'#000d');g.addColorStop(.16,'#0006');g.addColorStop(.5,'#0001');g.addColorStop(1,'#0007');c.fillStyle=g;c.fillRect(0,0,W,H);
 g=c.createRadialGradient(W*(.5+L.sx*-.35),H,10,W*(.5+L.sx*-.35),H,W*.6);g.addColorStop(0,L.warm);g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,top,W,H-top);
 // switches, left of the dials
 if(!port)for(let i=0;i<8;i++){const x=W/2-430*scale+i*20*scale,y=H-26*scale;c.fillStyle='#111';c.beginPath();c.arc(x,y,6*scale,0,TAU);c.fill();c.strokeStyle='#8c8674';c.lineWidth=1;c.stroke();rr(c,x-2*scale,y-8*scale,4*scale,9*scale,2*scale);c.fillStyle='#cfcabd';c.fill();}
 c.fillStyle=L.shade;c.fillRect(0,0,W,H);
 // radio stack
 const R=radio;c.save();c.shadowColor='#000a';c.shadowBlur=10*scale;rr(c,R.x,R.y,R.w,R.h,4*scale);c.fillStyle='#101113';c.fill();c.restore();['120.70','110.30','121.90','ADF'].forEach((t,i)=>{const h=R.h/4,y=R.y+i*h,s=scale;g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#2b2d30');g.addColorStop(1,'#17181a');rr(c,R.x+4*s,y+3*s,R.w-8*s,h-6*s,2*s);c.fillStyle=g;c.fill();
  rr(c,R.x+10*s,y+8*s,R.w*.58,h*.42,2*s);c.fillStyle='#050604';c.fill();c.fillStyle='#ff9b3d';c.font=`600 ${h*.33}px "Barlow Semi Condensed",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff7a1a';c.shadowBlur=L.night?8:3;c.fillText(t,R.x+10*s+R.w*.29,y+8*s+h*.22);c.shadowBlur=0;
  for(let b=0;b<4;b++){rr(c,R.x+(12+b*15)*s,y+h*.68,10*s,h*.13,1);c.fillStyle='#4a4c4f';c.fill();}for(const[q,r]of[[.86,8],[.74,4]]){const kx=R.x+R.w*q,ky=y+h*(r>5?.42:.72);g=c.createRadialGradient(kx-r*s*.3,ky-r*s*.4,1,kx,ky,r*s);g.addColorStop(0,'#77797c');g.addColorStop(1,'#0d0e0f');c.fillStyle=g;c.beginPath();c.arc(kx,ky,r*s,0,TAU);c.fill();}});
 G.forEach(q=>dial(c,q,L));
 if(L.night){c.globalCompositeOperation='lighter';G.forEach(q=>{const r=c.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r*1.25);r.addColorStop(0,'#5a2f1050');r.addColorStop(1,'#0000');c.fillStyle=r;c.fillRect(q.x-q.r*1.3,q.y-q.r*1.3,q.r*2.6,q.r*2.6);});c.globalCompositeOperation='source-over';}
 c.restore();
 // padded glare shield lip
 for(const[o,w,col]of[[2,13,'#0c0b0b'],[0,8,L.lip],[-2.4,1.6,L.edge]]){c.strokeStyle=col;c.lineWidth=w*scale;c.beginPath();for(let x=-8;x<=W+8;x+=8)c.lineTo(x,edge(x)+o*scale);c.stroke();}
 c.restore();}
function live(s,L){const c=nd.getContext('2d');c.setTransform(D,0,0,D,0,0);c.clearRect(0,top,W,H-top+2);const ink=L.night?'#ffd9a6':'#fbfaf4';
 for(const g of G){const{x,y,r}=g;if(g.k=='asi')needle(c,x,y,asi(Math.max(s.mph,36)),r*.8,r*.07,ink);
  if(g.k=='alt'){needle(c,x,y,s.ft/10000*TAU,r*.46,r*.12,ink);needle(c,x,y,s.ft/1000*TAU,r*.8,r*.065,ink);}
  if(g.k=='vsi')needle(c,x,y,vs(s.fpm),r*.78,r*.065,ink);
  if(g.k=='tc'){c.save();c.translate(x,y);c.rotate(Math.max(-.7,Math.min(.7,s.turn/3*deg(20))));c.fillStyle=ink;c.fillRect(-r*.62,-r*.035,r*1.24,r*.07);c.beginPath();c.arc(0,0,r*.12,0,TAU);c.fill();c.fillRect(-r*.03,-r*.28,r*.06,r*.28);c.restore();}
  if(g.k=='ai'){const d=L.night?.55:1;c.save();c.beginPath();c.arc(x,y,r*.94,0,TAU);c.clip();c.translate(x,y);c.rotate(deg(-s.bank));const p=Math.max(-28,Math.min(28,s.pitch))*r/32;c.globalAlpha=1;c.fillStyle='#2f7fc4';c.fillRect(-2*r,-3*r+p,4*r,3*r);c.fillStyle='#7a4a24';c.fillRect(-2*r,p,4*r,3*r);c.fillStyle='#fff';c.fillRect(-2*r,p-r*.018,4*r,r*.036);
   for(const k of[-20,-10,10,20]){const yy=p-k*r/32;c.fillRect(-r*(k%20?.16:.26),yy-r*.012,r*(k%20?.32:.52),r*.024);}for(const a of[-60,-30,-20,-10,10,20,30,60]){c.save();c.rotate(deg(a));c.fillRect(-r*.015,-r*.92,r*.03,r*.12);c.restore();}c.fillStyle='#ffd23c';c.beginPath();c.moveTo(0,-r*.76);c.lineTo(-r*.07,-r*.62);c.lineTo(r*.07,-r*.62);c.fill();c.restore();
   c.save();c.beginPath();c.arc(x,y,r*.94,0,TAU);c.clip();c.fillStyle='#ffd23c';c.strokeStyle='#222';c.lineWidth=r*.02;for(const a of[[-.6,.36],[.24,.36]]){c.fillRect(x+a[0]*r,y-r*.03,a[1]*r,r*.06);}c.beginPath();c.arc(x,y,r*.05,0,TAU);c.fill();if(d<1){c.fillStyle='#1a0c0499';c.fillRect(x-r,y-r,2*r,2*r);}const q=c.createRadialGradient(x,y,r*.7,x,y,r*.95);q.addColorStop(0,'#0000');q.addColorStop(1,'#000a');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r);c.restore();}
  if(g.k=='hi'){c.save();c.translate(x,y);c.rotate(deg(-s.hdg));c.fillStyle=c.strokeStyle=ink;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<36;i++){c.save();c.rotate(i*TAU/36);c.fillRect(-r*.012,-r*.88,r*.024,i%3?r*.07:r*.13);if(i%3==0){c.font=`600 ${r*.19}px Barlow,sans-serif`;c.fillText({0:'N',9:'E',18:'S',27:'W'}[i]||i,0,-r*.62);}c.restore();}c.restore();c.fillStyle=ink;for(const[a,b,w,h]of[[-.035,-.42,.07,.78],[-.36,-.1,.72,.07],[-.15,.26,.3,.06]])c.fillRect(x+a*r,y+b*r,w*r,h*r);c.fillStyle='#ffd23c';c.fillRect(x-r*.02,y-r*.95,r*.04,r*.16);}
  if(!g.s){const q=c.createLinearGradient(x-r,y-r,x+r*.3,y+r);q.addColorStop(0,L.night?'#fff1':'#ffffff30');q.addColorStop(.42,'#ffffff08');q.addColorStop(.43,'#fff0');c.fillStyle=q;c.beginPath();c.arc(x,y,r*.94,0,TAU);c.fill();}}}
return{layout,still,live,clear(){st.getContext('2d').clearRect(0,0,st.width,st.height);nd.getContext('2d').clearRect(0,0,nd.width,nd.height);},get port(){return port}};
})();
