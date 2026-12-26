// Shared GLSL: noise, sky, haze, tone mapping. Every material uses these so the world reads as one light.
const COMMON=`
precision highp float;precision highp int;
uniform vec3 uSun,uSunCol,uZen,uHor,uGlow,uAmb,uCam;uniform float uVis,uSnow,uWet,uNight,uCover,uFlash,uTime,uExp;
uint uh(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;return v.x^(v.x>>15u);}
float h3(ivec3 p){return float(uh(uvec3(p+100000)))/4294967295.;}
float h2(vec2 p){return h3(ivec3(ivec2(floor(p)),7));}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec3 k=ivec3(ivec2(i),3);
 return mix(mix(h3(k),h3(k+ivec3(1,0,0)),f.x),mix(h3(k+ivec3(0,1,0)),h3(k+ivec3(1,1,0)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec3 k=ivec3(i);
 return mix(mix(mix(h3(k),h3(k+ivec3(1,0,0)),f.x),mix(h3(k+ivec3(0,1,0)),h3(k+ivec3(1,1,0)),f.x),f.y),
 mix(mix(h3(k+ivec3(0,0,1)),h3(k+ivec3(1,0,1)),f.x),mix(h3(k+ivec3(0,1,1)),h3(k+ivec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 sky(vec3 d){float y=max(d.y,0.),m=max(dot(d,uSun),0.);
 vec3 c=mix(uHor,uZen,1.-exp(-y*4.2));
 c+=uGlow*(.28*pow(m,5.)*exp(-y*2.)+.35*pow(m,48.)+.8*pow(m,700.));
 return c+uFlash*vec3(.5,.55,.7);}
vec3 haze(vec3 c,vec3 rel){float d=length(rel);vec3 r=rel/d;float h=exp(-max(uCam.y+rel.y*.5,0.)/1800.);
 float f=1.-exp(-pow(d/uVis,1.15)*h);return mix(c,sky(normalize(vec3(r.x,max(r.y,.0)+.012,r.z))),f);}
float cloudShade(vec2 p){float n=fbm2(p*.00075+uSun.xz*2.);return 1.-.55*smoothstep(.62-uCover*.3,.74-uCover*.22,n)*(1.-uNight);}
vec3 finish(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 return c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;}
`;
const DIRV=`varying vec3 vRel;uniform vec3 uCam;void main(){vec4 w=modelMatrix*vec4(position,1.);vRel=w.xyz-uCam;gl_Position=projectionMatrix*viewMatrix*w;}`;

// Volumetric cumulus, ray-marched once per universe into a sky map, then sampled every frame.
const CLOUD_F=COMMON+`
varying vec2 vUv;
float dens(vec3 p,bool fine){float h=(p.y-1.15)/(1.1+uCover*1.1);if(h<0.||h>1.)return 0.;vec3 o=p;p.xz+=(vec2(n3(p*1.7+5.),n3(p*1.7+31.))-.5)*(.15+h*.75);
 vec2 q=mat2(.8,.6,-.6,.8)*p.xz;q+=(vec2(n2(q*.9+3.),n2(q*.9+17.))-.5)*.9;float c=n2(q*.52+11.)*.5+n2(mat2(.6,.8,-.8,.6)*q*1.13+4.)*.32+n2(q*2.7+8.)*.18-h*h*.17;
 float base=smoothstep(.70-uCover*.42,.90-uCover*.36,c);
 float d=base*smoothstep(0.,.07,h)*(1.-smoothstep(.10+.45*base,.42+.58*base,h));if(d<=0.)return 0.;
 float e=n3(mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6)*o*3.1)*.44+n3(o*6.7+3.)*.27;if(fine)e+=n3(o*15.1)*.17+n3(o*34.)*.12;else e+=.145;
 return clamp((d-(1.-d*.35)*e*.82)*3.2,0.,1.);}
void main(){float az=vUv.x*6.2831853,s=vUv.y*vUv.y,ch=sqrt(1.-s*s);vec3 d=vec3(cos(az)*ch,max(s,.0008),sin(az)*ch);
 float top=2.25+uCover*1.1,t0=1.05/d.y,t1=min(top/d.y,46.);
 vec3 L=vec3(0.);float T=1.;
 if(t0<44.){float jt=h3(ivec3(gl_FragCoord.xy,5)),dt=.03+t0*GROW,t=t0+dt*jt;
  float m=dot(d,uSun),ph=mix(.95*(1.-.49)/pow(1.49-1.4*m,1.5)*.5,.75,.55);
  vec3 lit=uSunCol*1.05*(1.-.72*uNight),amb=mix(uZen,uHor,.45)*1.5+uAmb*.5+uFlash*2.;
  for(int i=0;i<230;i++){if(t>t1)break;dt=.03+t*GROW;vec3 p=d*t;float q=dens(p,true);
   if(q>.004){float o=0.;vec3 l=normalize(vec3(uSun.x,max(uSun.y,.12),uSun.z));for(int j=1;j<5;j++)o+=dens(p+l*.085*float(j*j)*.55,false)*float(j);
    float h=clamp((p.y-1.15)/(top-1.15),0.,1.);
    float be=exp(-o*1.05)*.8+exp(-o*.25)*.2;
    vec3 c=lit*be*ph*(1.-.45*exp(-q*5.))*1.5+amb*(.34+.66*h);
    float a=1.-exp(-q*dt*(15.+uCover*8.));
    float f=1.-exp(-pow(t*1000./(uVis*1.7),1.2));c=mix(c,sky(d),f);
    L+=T*a*c;T*=1.-a;if(T<.015)break;}
   t+=dt;}T=smoothstep(.012,1.,T);}
 float e=smoothstep(.0,.0022,s);T=mix(1.,T,e);L*=e;
 gl_FragColor=vec4(sqrt(clamp(L/4.,0.,1.)),T);}`;

const SKY_F=COMMON+`varying vec3 vRel;uniform sampler2D uClouds;uniform vec3 uMoon;
void main(){vec3 d=normalize(vRel);vec3 c=sky(d);
 float m=dot(d,uSun);c+=uSunCol*24.*smoothstep(.99993,.99997,m)*(1.-uNight);
 if(uNight>.5&&d.y>0.){vec3 g=d*190.;vec3 i=floor(g);float h=h3(ivec3(i));vec3 o=fract(g)-.5;
  c+=step(.9965,h)*smoothstep(.32,.0,length(o))*vec3(.8,.9,1.)*(.25+fract(h*911.)*.9)*smoothstep(0.,.2,d.y);
  c+=vec3(1.,.96,.86)*2.*smoothstep(.99988,.99992,m)*(.75+.25*n3(d*260.));}
 if(d.y>.0){float az=atan(d.z,d.x)/6.2831853;vec2 uv=vec2(fract(az),sqrt(d.y));vec4 k=textureLod(uClouds,uv,0.);c=c*k.a+k.rgb*k.rgb*4.;}
 gl_FragColor=vec4(finish(c),1.);}`;

const GROUND_F=COMMON+`varying vec3 vRel;uniform sampler2D uCells;
float span(float x,float a,float b,float w){return clamp((min(x+w*.5,b)-max(x-w*.5,a))/w,0.,1.);}
float dash(float x,float P,float on,float w){float k=floor(x/P);float s=0.;if(w>P)return on/P;for(int i=-1;i<2;i++){float o=(k+float(i))*P;s+=span(x,o,o+on,w);}return clamp(s,0.,1.);}
void main(){vec2 p=uCam.xz+vRel.xz;float dist=length(vRel);
 vec2 wx=max(vec2(length(vec2(dFdx(vRel.x),dFdy(vRel.x))),length(vec2(dFdx(vRel.z),dFdy(vRel.z)))),.01);
 float w=max(wx.x,wx.y);
 // fields
 vec2 warp=(vec2(n2(p*.03),n2(p*.03+40.))-.5)*5.;
 vec2 g=(p+warp+vec2(1400.,1416.))/250.,id=floor(g),f=(g-id)*250.;
 vec4 cell;bool known=id.x>=0.&&id.x<27.&&id.y>=0.&&id.y<20.;
 if(known)cell=texelFetch(uCells,ivec2(id),0);else{float r=h2(id+500.);vec3 a=vec3(.56,.63,.43),b=vec3(.75,.74,.57),c=vec3(.44,.58,.40),e=vec3(.59,.58,.44);
  cell=vec4(r<.3?a:r<.5?b:r<.75?c:e,step(.8,h2(id+77.)));}
 vec3 col=pow(cell.rgb,vec3(2.2));float gy=dot(col,vec3(.3,.6,.1));col=max(mix(vec3(gy),col,1.28),.008)*vec3(.40,.385,.37);
 float seed=h2(id+13.);
 float big=fbm2(p*.012+seed*40.),mid=fbm2(p*.07+9.),fine=n2(p*.9),fz=1.-smoothstep(.4,2.2,w);
 col*=.72+.56*big;col*=1.+(mid-.47)*.55*(1.-smoothstep(3.,16.,w));
 // crop rows and tractor lines
 float ax=seed>.5?f.x:f.y,wr=seed>.5?wx.x:wx.y;
 float row=dash(ax,2.6,1.3,wr);col*=1.+(row-.5)*.42*(1.-cell.a);
 float tram=dash(ax+3.,24.,.7,wr)+dash(ax+.6,24.,.7,wr);col=mix(col,col*.62+vec3(.02,.014,.005),clamp(tram,0.,1.)*.6);
 col*=1.+(fine-.5)*.5*fz;
 // hedges, verges and farm tracks between fields
 vec2 ed=min(f,250.-f);float e=min(ed.x,ed.y);
 float verge=1.-smoothstep(2.2,5.2+w,e+n2(p*.3)*1.6);col=mix(col,vec3(.055,.082,.03)*(.7+mid*.8),verge*.85);
 float trk=1.-smoothstep(.9,1.5+w*.6,abs(e-.0));if(h2(id+31.)>.45)col=mix(col,vec3(.20,.165,.11),trk*.7);
 // county roads, gently angled across the grid as in the clip
 float u=abs(fract((p.x-274.)/6152.)*2.-1.),rz=mod(p.y-736.+70.*(1.-u)-35.+245.,490.)-245.;
 float ap=smoothstep(3190.,3260.,p.x)*smoothstep(500.,560.,p.y)*(1.-smoothstep(960.,1000.,p.y));
 float rd=span(rz,-4.2,4.2,wx.y)*(1.-ap),sh=span(rz,-7.5,7.5,wx.y)*(1.-ap);
 col=mix(col,vec3(.21,.19,.145)*(.8+.4*mid),sh);col=mix(col,vec3(.125,.125,.122)*(.85+.3*mid),rd);
 col=mix(col,vec3(.55,.4,.08),span(rz,-.12,.12,wx.y)*dash(p.x,12.,3.,wx.x)*(1.-ap));
 // airfield grass, mown in bands
 float gr=span(p.x,3230.,6560.,60.)*span(p.y,600.+n2(p*.02)*24.,905.+n2(p*.02+7.)*24.,14.);
 vec3 lawn=mix(vec3(.075,.108,.034),vec3(.115,.13,.05),big)*(.85+.3*mid)*(.93+.14*dash(p.y,18.,9.,wx.y))*(1.+(fine-.5)*.5*fz);
 col=mix(col,lawn,gr);
 // apron
 float apron=span(p.x,4080.,6600.,wx.x)*span(p.y,60.,600.,wx.y);
 vec3 conc=vec3(.27,.265,.25)*(.82+.3*mid)*(1.-.22*(1.-dash(p.x,7.6,7.4,wx.x)*dash(p.y,7.6,7.4,wx.y)));col=mix(col,conc,apron);
 // taxiways
 float tz=p.y-736.;float tw=span(p.x,3244.,6420.,wx.x)*span(tz,-12.,12.,wx.y);
 float cn=0.;for(int i=0;i<4;i++){float cx=i==0?3262.:i==1?3933.:i==2?4330.:5300.;cn=max(cn,span(p.x,cx-13.,cx+13.,wx.x)*span(p.y,600.,834.,wx.y));}
 float pave=max(tw,cn*(1.-span(p.y,811.,857.,wx.y)));
 vec3 asph=vec3(.092,.093,.096)*(.8+.42*mid)*(1.+(n2(p*3.)-.5)*.35*fz);col=mix(col,asph*1.12,pave);
 col=mix(col,vec3(.62,.42,.04),span(tz,-.16,.16,wx.y)*tw*.9);
 col=mix(col,vec3(.62,.42,.04),(span(tz,-11.2,-10.9,wx.y)+span(tz,10.9,11.2,wx.y))*tw*.7);
 // runway: 45 m wide on z=834, threshold at x=3350
 float rx=p.x-3350.,r=p.y-834.,rw=span(rx,0.,3050.,wx.x)*span(r,-22.9,22.9,wx.y);
 float shd=span(rx,-60.,3110.,wx.x)*span(r,-30.,30.,wx.y);col=mix(col,asph*1.25,shd*.9);
 vec3 run=vec3(.078,.079,.082)*(.78+.45*fbm2(p*vec2(.02,.14)))*(1.+(n2(p*4.)-.5)*.4*fz);
 run*=1.-.2*(1.-dash(rx,30.,29.7,wx.x));run*=1.-.12*(1.-dash(r+22.5,7.5,7.38,wx.y));
 float rub=span(rx,240.,980.,200.)*(exp(-pow((abs(r)-4.4)/2.6,2.))*.75+.2)*(.55+.45*fbm2(p*vec2(.012,1.3)));run*=1.-.72*rub;
 float mk=span(r,-.45,.45,wx.y)*dash(rx-70.,61.,36.6,wx.x)*step(60.,rx)*step(rx,2990.);
 mk+=(span(r,-22.3,-21.4,wx.y)+span(r,21.4,22.3,wx.y));
 float ar=abs(r);mk+=span(rx,6.,51.,wx.x)*dash(ar-1.6,3.5,1.8,wx.y)*step(1.6,ar+wx.y)*step(ar,20.6+wx.y);
 mk+=span(rx,303.,350.,wx.x)*span(ar,8.,16.,wx.y);
 mk+=(span(rx,152.,175.,wx.x)+span(rx,451.,474.,wx.x))*(span(ar,8.,9.8,wx.y)+span(ar,11.3,13.1,wx.y));
 mk+=span(rx,605.,628.,wx.x)*(span(ar,8.,9.8,wx.y)+span(ar,11.3,13.1,wx.y));
 mk=clamp(mk,0.,1.)*(.72+.28*smoothstep(.25,.6,fbm2(p*vec2(.3,1.1))))*(1.-.45*rub);
 run=mix(run,vec3(.66,.66,.63),mk);col=mix(col,run,rw);
 float hard=max(max(rw,pave),max(rd,apron));
 // wooded cells read darker in the distance, where single trees fade out
 col*=1.-.35*cell.a*smoothstep(2500.,6000.,dist)*(1.-gr);
 // seasons and rain
 float sn=uSnow*(1.-hard*.86)*smoothstep(.1,.5,.35+big*.7+mid*.35-(1.-row)*.16*fz);
 col=mix(col,vec3(.72,.76,.84)*(.86+.2*mid),sn*.93);col*=1.-uWet*mix(.28,.5,hard);
 // light
 float cs=cloudShade(p),nl=max(uSun.y,.0);vec2 gn=(vec2(n2(p*.45+.3),n2(p*.45+9.))-.5)*.5*(1.-smoothstep(1.,5.,w))*min(1.,uSun.y*1.5+.02);
 nl=max(dot(normalize(vec3(gn.x,1.,gn.y)),uSun),0.);
 vec3 lit=col*(uSunCol*nl*cs+uAmb+uFlash*.8);
 vec3 v=normalize(vRel),rf=reflect(v,vec3(0.,1.,0.));float fr=pow(1.-max(-v.y,0.),5.);
 float gl=uWet*(.25+.75*hard)*smoothstep(.35,.62,mid+hard*.18);lit=mix(lit,sky(rf),fr*mix(.10,.8,gl)*mix(.35,1.,hard));
 lit+=uSunCol*pow(max(dot(rf,uSun),0.),mix(18.,120.,gl))*fr*mix(.05,.7,gl)*cs;
 // landing lights and lit apron at night
 lit+=uNight*col*vec3(1.,.72,.4)*apron*(.25+.75*n2(p*.02))*.16;
 float gap=length(p-uCam.xz);lit+=uNight*mix(vec3(dot(col,vec3(.33))),col,.45)*vec3(1.,.93,.8)*.55*exp(-pow((gap-55.)/70.,2.))*smoothstep(60.,8.,uCam.y);
 gl_FragColor=vec4(finish(haze(lit,vRel)),1.);}`;

const TREE_V=`attribute vec4 aT;attribute vec2 aS;varying vec3 vRel,vN,vP;varying float vSeed;uniform vec3 uCam;
void main(){vec3 q=position;float s=aS.x;float c=cos(s*40.),k=sin(s*40.);q.xz=mat2(c,-k,k,c)*q.xz;
 q*=1.+.16*sin(q.x*5.+s*30.)*sin(q.y*6.+s*17.)*sin(q.z*5.+s*9.);
 vP=q*3.+s*50.;vN=normalize(q+vec3(0.,.15,0.));vec3 w=vec3(aT.x,0.,aT.y)+vec3(q.x*aT.z,(q.y*.62+.56)*aT.w,q.z*aT.z);
 vSeed=s;vRel=w-uCam;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const TREE_F=COMMON+`varying vec3 vRel,vN,vP;varying float vSeed;
void main(){float d=length(vRel);vec3 v=vRel/d,n=normalize(vN);float near=1.-smoothstep(500.,1500.,d);
 float a=n3(vP*2.1),b=n3(vP*5.3);float rim=abs(dot(n,v));if(rim<(a*.55+b*.35)*.62*near)discard;
 n=normalize(n+(vec3(a,b,n3(vP*2.1+7.))-.5)*1.25);
 vec3 c=mix(vec3(.048,.078,.022),vec3(.105,.135,.040),fract(vSeed*7.3))*(.6+.85*b);
 c=mix(c,mix(vec3(.075,.06,.048),vec3(.62,.66,.74),smoothstep(.1,.75,n.y+b*.4)),uSnow);
 float ao=mix(.45,1.,smoothstep(-.8,.5,vN.y))*mix(.55,1.,a);
 float nl=max(dot(n,uSun)*.72+.28,0.),bk=pow(max(dot(v,uSun),0.),3.)*(1.-rim)*.8*(1.-uSnow);
 vec3 l=c*(uSunCol*(nl*ao*cloudShade(uCam.xz+vRel.xz)+bk)+uAmb*ao+uFlash*.8);
 gl_FragColor=vec4(finish(haze(l,vRel)),1.);}`;
// soft ground shadows under trees, stretched away from the sun
const BLOB_V=`attribute vec4 aT;attribute vec2 aS;varying vec2 vQ;varying vec3 vRel;uniform vec3 uCam,uSun;
void main(){vec2 s=-normalize(uSun.xz+1e-4);float L=min(aT.w*.55*length(uSun.xz)/max(uSun.y,.12),aT.w*3.);vec2 r=vec2(-s.y,s.x);
 vQ=position.xy*2.;vec2 o=s*(L*.75+vQ.x*(aT.z+L*.6))+r*vQ.y*aT.z*1.05;vec3 w=vec3(aT.x+o.x,.12,aT.y+o.y);vRel=w-uCam;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const BLOB_F=COMMON+`varying vec2 vQ;varying vec3 vRel;void main(){float r=length(vQ)+(n2((uCam.xz+vRel.xz)*.7)-.5)*.3;float a=(1.-smoothstep(.6,1.,r))*.62*exp(-length(vRel)/uVis)*(1.-uNight*.7)*(1.-uCover*.7);if(a<.01)discard;gl_FragColor=vec4(0.012,.016,.02,a);}`;

// aircraft and buildings: vertex colour, sun, sky reflection
const SOLID_V=`attribute vec3 color;attribute vec2 aM;varying vec3 vC,vN,vRel,vL;varying vec2 vM;uniform vec3 uCam;
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.);vRel=w.xyz-uCam;vC=color;vM=aM;vN=mat3(m)*(normal/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz)));
#ifdef USE_INSTANCING
 vL=vec3(length(m[0].xyz)*position.x,w.y,length(m[2].xyz)*position.z);
#else
 vL=position;
#endif
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const SOLID_F=COMMON+`varying vec3 vC,vN,vRel,vL;varying vec2 vM;
void main(){vec3 n=normalize(vN),v=normalize(vRel),c=vC;float gloss=vM.x,em=0.;if(dot(n,v)>0.)n=-n;
#ifdef BUILDING
 float wall=1.-step(.5,abs(n.y));float u=abs(n.x)>abs(n.z)?vL.z:vL.x;vec2 q=vec2(u/3.4,vL.y/3.9);vec2 k=fract(q);vec2 fw=fwidth(q);
 float win=smoothstep(.1,.1+fw.x+.02,k.x)*smoothstep(.94,.94-fw.x-.02,k.x)*smoothstep(.28,.28+fw.y+.02,k.y)*smoothstep(.85,.85-fw.y-.02,k.y);
 win=mix(win,.45,smoothstep(.4,1.2,max(fw.x,fw.y)))*wall*step(3.9,vL.y)*vM.y;c=mix(c,vec3(.035,.05,.065),win);gloss=mix(gloss,.8,win);
 em=win*step(.45,h2(floor(q)+floor(vC.xy*900.)))*uNight;if(uSnow>.5&&n.y>.5)c=vec3(.7,.74,.82);
 c*=.8+.35*fbm2(vL.xz*.2+vL.y*.3);
#endif
 float nl=max(dot(n,uSun),0.);vec3 amb=uAmb*(.65+.35*n.y)+uHor*.10;
 vec3 l=c*(uSunCol*nl+amb+uFlash);vec3 r=reflect(v,n);float fr=.04+.96*pow(1.-max(dot(-v,n),0.),5.);
 vec3 env=r.y>0.?sky(r):mix(uHor,vec3(.06,.07,.035)*(uSunCol*.4+uAmb),smoothstep(0.,-.15,r.y));
 l=mix(l,env,fr*gloss)+uSunCol*pow(max(dot(r,uSun),0.),mix(8.,260.,gloss))*gloss*1.6;
 l+=em*vec3(1.5,1.05,.55)*1.2;
 gl_FragColor=vec4(finish(haze(l,vRel)),1.);}`;
// flat projected shadow of any solid
const SHADOW_V=`varying vec3 vRel;varying float vH;uniform vec3 uCam,uSun;void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.);vH=max(w.y,0.);w.xz-=uSun.xz/max(uSun.y,.1)*vH;w.y=.2;vRel=w.xyz-uCam;gl_Position=projectionMatrix*viewMatrix*w;}`;
const SHADOW_F=COMMON+`varying vec3 vRel;varying float vH;void main(){gl_FragColor=vec4(.01,.014,.02,.6*exp(-length(vRel)/uVis)*exp(-vH/160.)*(1.-uNight*.8)*(1.-uCover*.75));}`;
const LIGHT_V=`attribute vec3 color;attribute float aSize;varying vec3 vC;varying float vF;uniform vec3 uCam;uniform float uPx,uVis,uNight,uWet,uGolden;
void main(){vec4 w=modelMatrix*vec4(position,1.);float d=length(w.xyz-uCam);vC=color;vF=exp(-d/(uVis*1.6))*clamp(uNight+uWet*.8+uGolden*.5,.12,1.);
 gl_Position=projectionMatrix*viewMatrix*w;gl_PointSize=clamp(aSize*uPx*(1500./max(d,60.)+2.2*uNight+1.),2.4*uPx,24.*uPx);}`;
const LIGHT_F=`precision highp float;varying vec3 vC;varying float vF;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*6.)*.7+1.6*exp(-r*r*30.);if(r>1.)discard;gl_FragColor=vec4(vC*a*vF,1.);}`;
