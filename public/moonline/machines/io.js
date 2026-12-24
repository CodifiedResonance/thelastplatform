/* MOONLINE: Io, for Crescent.
   It keeps one face to Jupiter for ever, so Jupiter hangs still in its sky and it is the Sun that moves. That is the crossing: the Sun low ahead and everything
   lit from behind; then nearer and nearer to Jupiter, until it goes in; then the dark, when the thin air freezes and falls and the vents glow by themselves;
   and out again on the far side, over Pele. No craters anywhere: it repaves itself too fast to keep one. The plains and the lava lake were built and lit in
   Blender; Jupiter was stirred by its own measured winds. Drawing only: nothing here is known to the crossing, and nothing here draws from its numbers.
   If anything fails, the plain ground stays. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const V='1',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const CALM=(function(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const V3=THREE.Vector3,V4=THREE.Vector4,NB=LO?3:7,NP=4,D2R=Math.PI/180;
const v=function(){return {value:new V3()};},f1=function(x){return {value:x||0};},arr=function(n){const a=[];for(let i=0;i<n;i++)a.push(new V4(0,-999,0,0));return {value:a};};
const JR=15.4*D2R;                                  // Jupiter's half width here. from Io it is truly 9.8 degrees: drawn half as wide again, as it always was in this crossing
const J=new V3(-3600,2300,-8800).normalize();
const U={uS:f1(),uT:f1(),uCam:v(),uSun:v(),uJ:{value:J},uSl:f1(1),uKl:f1(.1),uEcl:f1(),uLava:f1(),uFlux:f1(),uSep:f1(1),uCold:f1(),uRad:f1(),uFp:v(),uFc:v(),uPel:{value:new V3()},uB:arr(NB),uP:arr(NP),uPk:arr(NP),
  tA:{value:null},tB:{value:null},tL1:{value:null},tL2:{value:null},tJ:{value:null}};
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
`;
const LIT=`
uniform vec3 uCam,uSun,uFp,uFc,uJ;uniform float uSl,uKl,uEcl,uLava,uT;uniform vec4 uB[NB],uP[NP],uPk[NP];
float shade(vec3 P){float k=1.0;                                              // no air: a shadow here is simply black
  for(int i=0;i<NB;i++){vec3 q=uB[i].xyz-P;float t=dot(q,uSun);if(t>0.0&&uB[i].w>0.0){float r=uB[i].w;k*=1.0-(1.0-smoothstep(r*0.80,r*1.06+t*0.002,length(q-uSun*t)));}}
  for(int i=0;i<NP;i++){if(uP[i].z<=0.0)continue;vec2 q=uP[i].xy-P.xz,L=uSun.xz;float ll=max(1e-4,dot(L,L)),t=dot(q,L)/ll,y=P.y-FLOOR+uSun.y*t;float d=length(q-L*t);if(t>0.0&&y<uP[i].w)k*=1.0-0.42*uPk[i].x*exp(-d*d/(uP[i].z*uP[i].z*(0.4+2.6*y/uP[i].w)));}   // and gas thick enough throws a faint one
  return k;}
vec3 hot(float t){return vec3(1.0,0.250,0.045)*smoothstep(0.02,0.45,t)*0.85+vec3(0.55,0.42,0.10)*smoothstep(0.42,0.85,t)+vec3(0.40,0.42,0.28)*smoothstep(0.80,1.15,t);}
vec3 io(vec3 P,vec3 N,vec3 alb,float ao,float lit){
  float up=N.y*0.5+0.5;vec3 c=alb*ao*uKl*mix(vec3(0.80,0.70,0.52),vec3(0.86,0.90,1.0),up)*(0.55+0.55*up);       // starlight, and what the ground gives back
  c+=alb*uSl*max(0.0,dot(N,uSun))*lit*vec3(1.0,0.965,0.90);
  c+=alb*uSl*0.055*max(0.0,-N.y*0.6+0.5)*vec3(1.0,0.86,0.55)*ao;
  c+=alb*uEcl*ao*(vec3(1.0,0.44,0.20)*0.40*(0.22+max(0.0,dot(N,uJ)))+vec3(0.22,0.27,0.42)*0.30*(0.5+0.5*up));      // in the eclipse: every sunset on Jupiter, all round its edge, and the air's own glow
  c+=alb*uLava*vec3(1.0,0.27,0.06)*(0.16+0.84*max(0.0,-N.y*0.7+0.3))*ao*0.42;                                    // lit from below, at Loki
  vec3 f=uFp-P;float fd=dot(f,f);c+=alb*(0.35+0.65*ao)*uFc*(max(0.0,dot(N,f)/sqrt(fd+0.01))*0.85+0.15)*2.4/(1.0+fd*0.013);
  for(int i=0;i<NP;i++){if(uP[i].z<=0.0)continue;vec3 g=vec3(uP[i].x,FLOOR+5.0,uP[i].y)-P;float q=dot(g,g);c+=alb*vec3(1.0,0.30,0.08)*uPk[i].x*(0.35+0.65*max(0.0,dot(N,normalize(g))))*26.0/(60.0+q);}   // each vent, a little
  return c;}
`;
const TM=`
vec3 aces(vec3 c){c*=0.98/0.6;const mat3 a=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);const mat3 b=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
  c=a*c;c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081);c=clamp(b*c,0.0,1.0);return mix(vec3(dot(c,vec3(0.30,0.59,0.11))),c,0.90);}
`;
// the lie of the land. nothing on the course stands above the plain the machine is flown over
const LAND=`
uniform vec3 uPel;
vec4 patera(vec2 p){float best=9.0,dep=0.0,ht=0.0;vec2 c0=floor(p/520.0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 c=c0+vec2(float(i),float(j));float r=h2(c+3.1);if(r>0.60)continue;vec2 o=(c+0.5+(vec2(h2(c+7.7),h2(c+1.9))-0.5)*0.7)*520.0;
    float R=32.0+90.0*h2(c+5.3)*h2(c+9.4);vec2 q=p-o;float a=h2(c+2.2)*3.14;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q.x*=0.72;float d=length(q)/R-1.0+(n2(p*0.045+r*40.0)-0.5)*0.55;if(d<best){best=d;ht=step(0.55,h2(c+8.8));}}
  return vec4(best,ht,0.0,0.0);}
float mount(vec2 p){float h=0.0;vec2 c0=floor(p/vec2(700.0,900.0));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 c=c0+vec2(float(i),float(j));float r=h2(c+13.7);if(r>0.62)continue;vec2 o=(c+0.5+(vec2(h2(c+17.7),h2(c+11.9))-0.5)*0.8)*vec2(700.0,900.0);if(abs(o.x)<260.0)o.x=sign(o.x+0.01)*(260.0+abs(o.x)*0.5);if(o.x<0.0&&o.y>-700.0&&o.y<1000.0)continue;              // nothing between the platform and Jupiter
    
    vec2 q=p-o;float a=(h2(c+12.2)-0.5)*2.4;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;float L=120.0+190.0*h2(c+15.1),H=45.0+120.0*h2(c+19.3);float e=1.0-abs(q.y)/L-0.35*(n2(q*0.02+r*9.0)-0.5),s=q.x<0.0?1.0+q.x/38.0:1.0-q.x/(90.0+120.0*h2(c+14.4));
    float m=min(e*2.2,s);if(m>0.0){float n=n2(q*vec2(0.030,0.045)+r*31.0)*0.6+n2(q*0.10+r*7.0)*0.4;h=max(h,H*min(1.0,m*1.35)*(0.52+0.62*n)*smoothstep(0.0,0.10,m));}}
  return h;}
float lake(vec2 p){float n=(n2(p*0.013)-0.5)*150.0+(n2(p*0.05)-0.5)*30.0;return max(abs(p.x)-250.0+n,abs(p.y-9080.0)-1490.0+n*0.7);}
float land(vec2 p,out vec4 m){vec4 a=patera(p);float lk=lake(p);m=vec4(a.x,a.y,0.0,lk);float away=smoothstep(-20.0,60.0,lk);
  float y=(n2(p/74.0)-1.0)*1.5+(n2(p/21.0)-0.7)*0.35;y-=6.5*(1.0-smoothstep(-0.12,0.05,a.x))*away;y=mix(-2.2,y,smoothstep(-5.0,3.0,lk));
  float w=smoothstep(165.0,300.0,abs(p.x))*smoothstep(0.0,90.0,lk);if(w>0.0)y+=mount(p)*w+w*n2(p/160.0)*9.0;
  return y;}
`;
const LV=LO?[[1.4,44],[2.8,38],[5.6,34],[11.2,32],[22.4,30],[44.8,26],[89.6,14]]:[[0.8,76],[1.6,58],[3.2,48],[6.4,42],[12.8,36],[25.6,32],[51.2,26]];
function sheet(){const np=LO?54:104,C=[];for(let i=-np;i<=np;i++){const t=i/np;C.push(Math.sign(t)*(Math.abs(t)*70+Math.pow(Math.abs(t),4.2)*1700));}
  const nc=C.length;let nr=0;LV.forEach(function(l){nr+=l[1]+1;});const p=new Float32Array(nr*nc*3),ix=[];let k=0,b=0;
  LV.forEach(function(l,li){for(let j=0;j<=l[1];j++)for(let i=0;i<nc;i++){p[k*3]=C[i];p[k*3+1]=li;p[k*3+2]=j;k++;}
    for(let j=0;j<l[1];j++)for(let i=0;i<nc-1;i++){const a=b+j*nc+i;ix.push(a,a+1,a+nc,a+1,a+nc+1,a+nc);}b+=(l[1]+1)*nc;});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix),1));return g;}
const VS=NOISE+LAND+`
uniform vec3 uLv[7];uniform float uS;uniform vec3 uCam;uniform sampler2D tA,tL1;varying vec3 vP,vN;varying vec4 vM;varying vec2 vQ;
void main(){vec3 lv=uLv[int(position.y+0.5)];float s=min(lv.x+position.z*lv.y,lv.z);if(position.y<0.5&&position.z<0.5)s-=700.0;vec2 p=vec2(position.x,s);vec4 m,k;float y=land(p,m);float e=max(1.0,lv.y*0.6);float yx=land(p+vec2(e,0.0),k),ys=land(p+vec2(0.0,e),k);
  vN=normalize(vec3(-(yx-y)/e,1.0,(ys-y)/e));float lod=log2(max(1.0,lv.y*13.0)),nr=1.0-smoothstep(120.0,300.0,abs(p.x));
  float h=mix((textureLod(tL1,p/96.0,lod).r-0.5)*0.55,textureLod(tA,p/96.0,lod).r*3.4-1.75,smoothstep(-3.0,3.0,m.w));vec3 q=vec3(p.x,FLOOR-0.35+y+h*0.55*nr,uS-s);
  float r=length(q.xz-uCam.xz);q.y-=r*r/CURVE;vP=q;vM=m;vQ=p;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.0);}`;
const FS=NOISE+LIT+TM+`
uniform sampler2D tA,tB,tL1,tL2;uniform vec3 uPel;uniform float uS,uCold;varying vec3 vP,vN;varying vec4 vM;varying vec2 vQ;
void main(){vec2 p=vQ,q=p/96.0,gx=dFdx(q),gy=dFdy(q);float d=length(vP-uCam),near=1.0-smoothstep(26.0,110.0,d);vec3 V=(uCam-vP)/d;
  float big=n2(p*0.0085),mid=n2(p*vec2(0.031,0.024)+5.0),sml=n2(p*0.11);float lk=vM.w+(sml-0.5)*5.0;float isL=1.0-smoothstep(-0.8,0.8,lk);
  vec3 N=normalize(vN),c;vec3 em=vec3(0.0);float sh=smoothstep(-0.004,0.03,uSun.y);
  if(isL<0.99){vec3 a=textureGrad(tA,q,gx,gy).rgb,b=textureGrad(tB,q,gx,gy).rgb;vec2 g=(b.rg-0.5)*4.0;vec2 b2=textureGrad(tB,mat2(0.21,-0.10,0.10,0.21)*q+0.37,mat2(0.21,-0.10,0.10,0.21)*gx,mat2(0.21,-0.10,0.10,0.21)*gy).rg-0.5;g+=b2*2.4*smoothstep(30.0,220.0,d);
    if(near>0.0)g+=(textureGrad(tB,q*6.1,gx*6.1,gy*6.1).rg-0.5)*1.5*near;float fr=b.b,ao=a.g;
    // what it is made of: sulphur that has cooled at different heats, frost, ash, and the odd black flow
    float t=big*0.62+mid*0.38+(a.b-0.45)*0.35;vec3 cream=vec3(0.520,0.468,0.345),yel=vec3(0.470,0.382,0.222),oli=vec3(0.292,0.250,0.172),bro=vec3(0.235,0.160,0.098);
    vec3 alb=mix(cream,yel,smoothstep(0.30,0.52,t));alb=mix(alb,oli,smoothstep(0.50,0.66,t)*0.8);alb=mix(alb,bro,smoothstep(0.62,0.80,t)*0.85);alb*=0.62+0.62*a.b;
    float fl=smoothstep(0.615,0.640,n2(p*vec2(0.0125,0.0070)+vec2(n2(p*0.035)*1.1,31.0))+(sml-0.5)*0.05);alb=mix(alb,vec3(0.050,0.042,0.036),fl*0.88);                // lava flows, cold now
    float frost=fr*(0.35+0.65*smoothstep(0.62,0.30,t))*(1.0-fl*0.8);frost=max(frost,uCold*(0.30+0.55*fr)*(1.0-smoothstep(0.0,1.0,1.0-N.y)*0.6));alb=mix(alb,vec3(0.68,0.68,0.64),clamp(frost,0.0,1.0)*0.80);
    float steep=smoothstep(0.05,0.30,1.0-N.y);alb=mix(alb,mix(vec3(0.190,0.155,0.112),vec3(0.340,0.290,0.195),mid),steep);
    float flat1=smoothstep(0.90,0.97,normalize(vN).y);float pt=mix(1.0,vM.x,flat1);alb=mix(alb,vec3(0.034,0.030,0.028),(1.0-smoothstep(-0.10,-0.04,pt))*0.95);alb=mix(alb,vec3(0.30,0.115,0.055),smoothstep(0.42,0.02,pt)*smoothstep(-0.05,0.02,pt)*0.42);
    if(pt<-0.02){float cr=textureGrad(tL2,q*1.7,gx*1.7,gy*1.7).b;em+=hot((cr*0.75+0.35*smoothstep(-0.13,-0.05,pt)*n2(p*0.3))*vM.y*(0.55+0.45*n2(p*0.06+uT*0.05)))*1.1*(1.0-smoothstep(-0.05,-0.02,pt));}
    // round every vent, what it has thrown out
    for(int i=0;i<NP;i++){if(uP[i].z<=0.0)continue;float r0=length(vP.xz-uP[i].xy)+(mid-0.5)*22.0+(sml-0.5)*7.0,r=r0/uP[i].z,m=r0/max(1.0,uPk[i].z);if(m>1.6&&r>2.0)continue;float w=uPk[i].y>0.5?0.0:1.0;alb=mix(alb,vec3(0.70,0.70,0.67),w*0.72*exp(-pow(abs(m-0.95)/0.26,2.0))*uPk[i].x);alb=mix(alb,vec3(0.030,0.027,0.025),(1.0-smoothstep(0.25,0.70,r))*0.94*uPk[i].x);em+=hot(1.0*(1.0-smoothstep(0.04,0.20,r)))*1.2*uPk[i].x;}
    {float r=length(p-uPel.xy)+(sml-0.5)*16.0+(mid-0.5)*34.0;alb=mix(alb,vec3(0.250,0.108,0.070),0.72*exp(-pow((r-182.0)/40.0,2.0)));alb=mix(alb,alb*vec3(0.55,0.42,0.36),exp(-pow(r/95.0,2.0)));}                    // Pele's red ring
    N=normalize(N+vec3(-g.x*0.95,0.0,g.y*0.95));
    // the sun is low and there is no air to soften it: every ledge throws its own shadow
    if(sh>0.0&&d<170.0&&uSl>0.02){vec2 l=vec2(uSun.x,-uSun.z);float tn=uSun.y/max(0.05,length(l));l=normalize(l);float h0=a.r*3.4;float o=max(textureGrad(tA,(p+l*0.9)/96.0,gx,gy).r*3.4-h0-tn*0.9,textureGrad(tA,(p+l*2.6)/96.0,gx,gy).r*3.4-h0-tn*2.6);sh*=1.0-smoothstep(0.03,0.22,o)*(1.0-smoothstep(110.0,170.0,d));}
    if(sh>0.01&&uSl>0.02)sh*=shade(vP+vec3(0.0,0.15,0.0));
    c=io(vP,N,alb,mix(ao,1.0,0.15),sh);vec3 H=normalize(uSun+V);c+=uSl*sh*(0.045+0.40*frost)*pow(max(0.0,dot(N,H)),26.0)*vec3(1.0,0.96,0.88)*(1.0-fl*0.5)*ao;}      // frost takes the light
  else c=vec3(0.0);
  if(isL>0.01){vec2 w=p+vec2(0.0,uT*0.22);vec3 a=textureGrad(tL1,w/96.0,gx,gy).rgb,b=textureGrad(tL2,w/96.0,gx,gy).rgb;vec2 g=(b.rg-0.5)*1.15;if(near>0.0)g+=(textureGrad(tL2,w*5.3/96.0,gx*5.3,gy*5.3).rg-0.5)*0.22*near;
    // it turns itself over: a front goes across it, and behind the front the skin is new
    float fr=p.x*0.35+p.y-8700.0+(n2(p*0.02)-0.5)*90.0;float yng=smoothstep(-6.0,2.0,fr)*exp(-max(0.0,fr)/520.0);float edge=exp(-fr*fr/9.0);
    vec3 M=normalize(vec3(-g.x,1.0,g.y));float k=isL*shade(vP+vec3(0.0,0.15,0.0));
    vec3 l=io(vP,M,mix(vec3(0.026,0.023,0.021),vec3(0.046,0.040,0.036),a.b),a.g,k);vec3 H=normalize(uSun+V);l+=uSl*k*pow(max(0.0,dot(M,H)),46.0)*0.42*vec3(1.0,0.95,0.86);                                  // black glass
    float cr=b.b;float T=cr*(0.40+0.42*yng+0.30*(1.0-a.b))+edge*0.62*(0.25+0.9*sml)*smoothstep(0.30,0.60,n2(p*0.045+9.0))+0.10*yng*sml;T*=0.45+0.75*smoothstep(0.25,0.75,n2(p*0.017+3.0));T+=0.42*exp(-lk*lk/1.4)*smoothstep(0.35,0.80,n2(p*0.16+uT*0.06));T*=0.86+0.14*sin(uT*0.7+p.x*0.05+p.y*0.03);
    vec3 le=hot(T)*(0.9+0.9*yng)+vec3(0.075,0.011,0.002)*(0.25+0.75*yng);c=mix(c,l,isL);em=mix(em,le,isL);}
  gl_FragColor=vec4(aces(c+em),1.0);}`;
const SKY_FS=NOISE+`uniform vec3 uSun,uJ;uniform float uSep,uEcl,uFlux,uT,uSl,uRad;uniform sampler2D tJ;varying vec3 vD;
float PX=0.001;      // how wide a pixel is, as an angle. asked once, at the top: asked inside a branch, some phones answer nonsense
float stars(vec3 d,float n,float th){vec3 a=abs(d);vec2 q;float f;if(a.x>a.y&&a.x>a.z){q=d.yz/a.x;f=d.x>0.0?0.0:1.0;}else if(a.y>a.z){q=d.xz/a.y;f=d.y>0.0?2.0:3.0;}else{q=d.xy/a.z;f=d.z>0.0?4.0:5.0;}
  q=(q*0.5+0.5)*n;vec2 i=floor(q)+f*71.0;float r=h2(i);if(r<th)return 0.0;vec2 o=vec2(h2(i+3.7),h2(i+9.1))*0.6+0.2;float w=max(0.05,PX*n*0.60);float e=length(fract(q)-o);return exp(-e*e/(w*w)*1.4)*pow((r-th)/(1.0-th),3.0);}
float ang(vec3 a,vec3 b){return acos(clamp(dot(a,b),-1.0,1.0));}
// a moon, small, with the same light on it
vec4 moonlet(vec3 d,vec3 m,float R,vec3 col){vec3 X=normalize(cross(vec3(0.0,1.0,0.0),m)),Y=cross(m,X);vec2 q=vec2(dot(d,X),dot(d,Y))/R;float r=dot(q,q);if(dot(d,m)<0.9||r>1.3)return vec4(0.0);vec3 N=X*q.x+Y*q.y-m*sqrt(max(0.0,1.0-r));float aa=PX*1.5/R;return vec4(col*smoothstep(-0.02,0.25,dot(N,uSun)),1.0-smoothstep(1.0-aa,1.0+aa,sqrt(r)));}
void main(){vec3 d=normalize(vD),c=vec3(0.0026,0.0028,0.0042);PX=clamp(max(length(dFdx(d)),length(dFdy(d))),0.0002,0.02);float k=0.62+0.55*uEcl;
  float bd=dot(d,normalize(vec3(0.62,0.55,0.38))),band=exp(-15.0*bd*bd);c+=k*(vec3(0.94,0.96,1.0)*(stars(d,70.0,0.91)*1.35+stars(d,175.0,0.90)*0.62*(1.0+band))+band*vec3(0.026,0.025,0.028)*(0.25+n2(d.xy*7.0+d.z*5.0)*n2(d.zy*16.0+3.0)*2.0));
  float ms=ang(d,uSun);
  // Jupiter
  vec3 X=normalize(cross(vec3(0.0,1.0,0.0),-uJ)),Y=cross(-uJ,X);{float cs=cos(0.05),sn=sin(0.05);vec3 X0=X;X=X0*cs+Y*sn;Y=Y*cs-X0*sn;}X=-X;
  vec2 q=vec2(dot(d,X),dot(d,Y)/0.935)/JSIN;float r2=dot(q,q),r=sqrt(r2);vec3 au=vec3(0.0);
  if(dot(d,uJ)>0.8&&r<1.35){float aa=PX*1.27/JSIN+0.0006;float in1=1.0-smoothstep(1.0-aa,1.0+aa,r);float z=sqrt(max(0.0,1.0-min(1.0,r2)));vec3 N=normalize(X*q.x+Y*q.y-uJ*z);
    float la=asin(clamp(dot(N,Y),-1.0,1.0)),lo=atan(q.x,z);vec2 uv=vec2(0.575+lo/6.2831853+uT*0.00004,0.5+la/3.14159265);vec3 t=textureGrad(tJ,uv,vec2(PX*0.16/JSIN/max(z,0.18),0.0),vec2(0.0,PX*0.32/JSIN/max(z,0.18))).rgb;t*=t;
    float l=dot(N,uSun);float li=smoothstep(-0.035,0.10,l)*pow(max(0.0,l)+0.015,0.62);vec3 jc=t*li*vec3(1.75,1.68,1.60);jc+=t*vec3(1.0,0.42,0.18)*0.22*exp(-pow((l-0.015)/0.045,2.0));         // the edge of day, through a great deal of air
    float ngt=1.0-smoothstep(-0.10,0.02,l);jc+=t*0.0045*ngt;
    // the lights over its pole, and the one spot in them that is this moon's
    float ov=la-1.13-0.10*cos(lo-0.5);au+=vec3(0.30,0.28,0.72)*0.8*exp(-ov*ov/0.0016)*(0.35+0.9*n2(vec2(lo*9.0+uT*0.05,la*30.0)))*(0.25+0.75*max(uEcl,uFlux))*(0.25+0.75*ngt);
    vec2 fp=q-vec2(0.13,0.845);au+=vec3(0.62,0.66,1.0)*(exp(-dot(fp,fp)*2600.0)*1.3+0.35*exp(-fp.y*fp.y*3000.0)*exp(-max(0.0,-fp.x)*9.0)*step(fp.x,0.0))*max(uEcl*0.7,uFlux);
    // storms on the night side, lit from inside by their own lightning
    if(ngt>0.0){vec2 g=vec2(lo*7.0,la*9.0),i=floor(g);float p=h2(i+0.5);if(p>0.80){vec2 o=fract(g)-0.25-0.5*vec2(h2(i+4.0),h2(i+6.0));float f=max(0.0,sin(uT*(0.22+p*0.3)+p*90.0));au+=vec3(0.62,0.72,1.0)*ngt*exp(-dot(o,o)*420.0)*pow(f,26.0)*0.34;}}
    c=mix(c,jc,in1);c+=au*in1;
    // sunlight bent round the edge of it: all of its sunsets at once
    float near=exp(-ms*7.0),rim=exp(-pow((r-1.0)/(0.0055+aa),2.0)),a=smoothstep(0.95,0.20,uSep);c+=rim*a*(vec3(1.0,0.36,0.12)*(0.075+2.3*near)+vec3(1.0,0.80,0.55)*2.6*exp(-ms*24.0));
    c+=exp(-abs(r-1.0)*26.0)*a*near*vec3(0.30,0.10,0.030)*0.55*(1.0-in1*0.6);}
  {vec3 e=normalize(uJ+X*0.52+Y*0.035);vec4 m=moonlet(d,e,0.0090,vec3(0.78,0.74,0.66));c=mix(c,m.rgb,m.a);m=moonlet(d,normalize(uJ+X*0.80+Y*0.055),0.0058,vec3(0.42,0.39,0.35));c=mix(c,m.rgb,m.a);}
  // the current between the two of them: five million amperes. no eye could see it. this is what it would be to see it
  if(uFlux>0.005&&d.z<-0.1){vec2 w=d.xy/-d.z;vec3 fj=normalize(uJ+(X*0.13+Y*0.845*0.935)*JSIN);vec2 B=fj.xy/-fj.z,A=vec2(0.16,-0.03),C=vec2(-0.02,0.86);float best=9.0,bt=0.0,sg=1.0;vec2 a0=A;for(int i=1;i<=14;i++){float t=float(i)/14.0;vec2 b0=mix(mix(A,C,t),mix(C,B,t),t);vec2 ab=b0-a0,ap=w-a0;float h=clamp(dot(ap,ab)/dot(ab,ab),0.0,1.0);float D=length(ap-ab*h);if(D<best){best=D;bt=(float(i)-1.0+h)/14.0;sg=sign(ab.x*ap.y-ab.y*ap.x);}a0=b0;}
    float wd=mix(0.075,0.010,pow(bt,0.8)),x=sg*best/wd;float g=0.0;for(int i=0;i<6;i++){float f=float(i);float o=0.95*sin(f*2.1+bt*5.0+uT*0.13*(1.0+f*0.2));float e=(x-o)*13.0;g+=exp(-e*e)*(0.45+0.75*n2(vec2(bt*22.0-uT*1.6+f*9.0,f)));}
    c+=uFlux*(vec3(0.46,0.52,0.86)*g*0.150+vec3(0.17,0.18,0.34)*exp(-x*x*0.9)*0.26)*smoothstep(-0.03,0.05,d.y)*smoothstep(0.0,0.06,bt+0.02);}
  // the sun: a point, near enough, and too bright to look at
  c+=vec3(1.0,0.97,0.91)*(exp(-ms*ms/0.0000045)*5.0+0.34*exp(-ms*60.0)+0.085*exp(-ms*11.0))*uSl;
  // in the dark, the last of the air shines faintly along the horizon
  c+=uEcl*(vec3(0.080,0.050,0.020)*exp(-max(0.0,d.y)*30.0)+vec3(0.012,0.018,0.018)*exp(-max(0.0,d.y)*11.0));
  // fast particles, straight through the camera
  if(uRad>0.0){vec2 g=floor(gl_FragCoord.xy/1.5);float f=h2(g+fract(floor(uT*9.0)*0.137)*311.0);c+=step(1.0-0.00022*uRad,f)*0.30;}
  c+=(h2(gl_FragCoord.xy+fract(uT)*61.0)-0.5)/255.0;gl_FragColor=vec4(c,1.0);}`;
// a plume: gas thrown up from a vent at a kilometre a second, over the top, and down again as frost
const PVS=`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const PFS=NOISE+`uniform mat4 projectionMatrix;uniform vec3 uCam,uSun,uC;uniform float uSl,uEcl,uT,uR,uH,uM,uPe,uA,uSd;varying vec3 vW;
float gas(vec3 p,float st){float r=length(p.xz),v=p.y/uH,u=r/uM;if(v<0.0||v>1.12||u>1.1)return 0.0;float a=atan(p.z,p.x),e=1.0-u*u*0.94;
  float T=uT*0.30+uSd;float along=u*0.9+v*0.35;float n1=n2(vec2(a*3.1+uSd,along*5.0-T*2.0)),nb=n2(vec2(a*9.0+uSd,along*3.4-T*2.6));float n=0.10+1.25*n1*n1+1.15*nb*nb*nb+0.18*n2(vec2(a*23.0,along*9.0-T*4.0));
  float jw=uR*(0.24+0.62*v);float jet=smoothstep(1.02,0.80,v)*exp(-r*r/(jw*jw))*(1.25-0.85*min(1.0,v))*(0.65+0.5*n2(vec2(a*2.0,v*9.0-T*6.0)));
  float w0=0.050+0.040*u,k=0.42*st/uH,w=sqrt(w0*w0+k*k);float s=(v-e*0.965)/w;float shell=exp(-s*s)*(w0/w)*(0.55+0.75*u)*(1.0-smoothstep(0.92,1.08,u));float fill=0.115*smoothstep(e,e-0.25,v)*(0.4+0.6*v);
  return (jet*0.90+(shell*0.62+fill*0.75)*n)*smoothstep(0.0,0.03,v);}
void main(){vec3 d=normalize(vW-uCam),o=uCam-uC;float A=dot(d.xz,d.xz),B=dot(o.xz,d.xz),C=dot(o.xz,o.xz)-uM*uM*1.21;float q=B*B-A*C;if(q<=0.0||A<1e-6)discard;q=sqrt(q);float t0=(-B-q)/A,t1=(-B+q)/A;
  float ya=(0.0-o.y)/d.y,yb=(uH*1.1-o.y)/d.y;if(abs(d.y)>1e-4){t0=max(t0,min(ya,yb));t1=min(t1,max(ya,yb));}
  t0=max(t0,25.0);{float b=d.y,a=A/CURVE,c=uCam.y-FLOOR+1.0,D=b*b-4.0*a*c;if(D>0.0&&b<0.0){float g=(-b-sqrt(D))/(2.0*a);if(g>0.0)t1=min(t1,g);}}
  if(t1<=t0)discard;float n=float(PST),st=(t1-t0)/n,j=0.5+0.6*(h2(gl_FragCoord.xy+fract(uT)*17.0)-0.5),od=0.0;for(int i=0;i<PST;i++)od+=gas(o+d*(t0+(float(i)+j)*st),st);od*=st/uR;
  float mu=dot(d,uSun),f=0.20+1.05*pow(max(0.0,mu),6.0)+1.2*pow(max(0.0,mu),50.0);                    // fine frost: brightest when the sun is behind it. that is how it was found
  vec3 c=mix(vec3(0.80,0.86,1.0),vec3(1.0,0.74,0.62),uPe)*uSl*f*(1.0-exp(-od*0.40))*0.86;c+=uEcl*mix(vec3(0.12,0.24,0.78),vec3(0.20,0.20,0.62),uPe)*(1.0-exp(-od*0.55))*0.30;
  vec3 e=uCam+d*t0;float nd=length((o+d*max(t0,-B/A)).xz)/uR;float gy=max(0.0,(o+d*clamp(-B/A,t0,t1)).y);c+=vec3(1.0,0.26,0.06)*0.55*exp(-nd*nd*14.0)*exp(-gy/5.5)*(1.0-exp(-od*0.5));
  gl_FragColor=vec4(c*uA,1.0);vec4 k=projectionMatrix*vec4(0.0,0.0,-max(1.0,dot(d,uF)*t0),1.0);gl_FragDepth=clamp(k.z/k.w*0.5+0.5,0.0,1.0);}`;
let O=null,G=null,SKY=null,HEAD='',PL=[],T0=performance.now();
// where the sun is, by where you are: degrees round (0 is straight ahead), degrees up
const TRACK=[[0,31,4.2],[3200,21,9.5],[7600,3.5,13.2],[10650,-6.2,14.8],[12500,-22,17.5],[14350,-38.2,19.2],[17000,-58,27],[22000,-96,36],[23600,-118,37],[27500,-140,37]];
function sunAt(s,o){let i=0;while(i<TRACK.length-2&&s>TRACK[i+1][0])i++;const a=TRACK[i],b=TRACK[i+1],k=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0]))),z=(a[1]+(b[1]-a[1])*k)*D2R,e=(a[2]+(b[2]-a[2])*k)*D2R;return o.set(Math.sin(z)*Math.cos(e),Math.sin(e),-Math.cos(z)*Math.cos(e));}
const ss=function(a,b,x){const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
function mat(vs,fs,x,more){return new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign(x||{},U),vertexShader:HEAD+vs,fragmentShader:HEAD+fs},more||{}));}
function build(){const o=O;HEAD='#define FLOOR '+o.floor.toFixed(2)+'\n#define CURVE 92000.0\n#define NB '+NB+'\n#define NP '+NP+'\n#define PST '+(LO?11:14)+'\n#define JSIN '+Math.sin(JR).toFixed(5)+'\n';
  U.uPel.value.set(o.pele.x,o.pele.s,0);
  const lv=[];for(let i=0;i<7;i++)lv.push(new V3(0,1,0));G=new THREE.Mesh(sheet(),mat(VS,FS,{uLv:{value:lv}},{side:THREE.DoubleSide}));G.frustumCulled=false;G.userData.lv=lv;o.scene.add(G);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const iv={value:new THREE.Matrix4()},pv=new THREE.Matrix4();
  SKY=new THREE.Mesh(g,mat('uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',SKY_FS,{uIV:iv},{depthWrite:false}));
  SKY.frustumCulled=false;SKY.renderOrder=1;SKY.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};o.scene.add(SKY);
  const cy=new THREE.CylinderGeometry(1.14,1.14,1.1,28,1);cy.translate(0,0.55,0);
  for(let i=0;i<NP;i++){const u={uC:v(),uR:f1(1),uH:f1(1),uM:f1(1),uPe:f1(),uA:f1(),uSd:f1(i*7.3),uF:v()};const m=new THREE.Mesh(cy,mat(PVS,PFS.replace('uniform mat4 projectionMatrix;','uniform mat4 projectionMatrix;uniform vec3 uF;'),u,{side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    m.visible=false;m.frustumCulled=false;m.renderOrder=3;m.userData.u=u;m.onBeforeRender=function(r,s,cam){cam.getWorldDirection(u.uF.value);};o.scene.add(m);PL.push(m);}
  (o.plain||[]).forEach(function(q){q.visible=false;});window.MOONIO.ready=true;}
function stone(m,frost){m.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);
    sh.vertexShader=HEAD+'uniform vec3 uCam;varying vec3 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n  {vec4 wq=modelMatrix*vec4(transformed,1.0);vec2 dq=wq.xz-uCam.xz;float dy=dot(dq,dq)/CURVE;wq.y-=dy;vWp=wq.xyz;mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;}');
    sh.fragmentShader=HEAD+NOISE+LIT+TM+'uniform float uCold;varying vec3 vWp;\n'+sh.fragmentShader
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','vec3 nw=normalize((vec4(normal,0.0)*viewMatrix).xyz);float oa=1.0;\n#ifdef USE_AOMAP\n  oa=texture2D(aoMap,vUv2).r;\n#endif\n'+(frost?
        '  float sp=h2(floor(vWp.xy*3.0));vec3 al=vec3(0.80,0.81,0.80);vec3 cc=io(vWp,nw,al,1.0,1.0);vec3 vv=normalize(vWp-uCam);cc=cc*(0.55+0.25*sp)+al*uSl*0.26*pow(max(0.0,dot(vv,uSun)),5.0)*(0.5+0.5*pow(1.0-abs(dot(nw,vv)),1.5));\n':
        '  oa*=0.40+0.60*smoothstep(FLOOR-0.4,FLOOR+2.0,vWp.y);vec3 al=mix(diffuseColor.rgb*1.25,vec3(0.47,0.42,0.27),smoothstep(0.25,0.90,nw.y)*0.72);al=mix(al,vec3(0.68,0.68,0.64),uCold*smoothstep(0.3,0.9,nw.y)*0.6);al=mix(al,diffuseColor.rgb*0.45,min(1.0,uLava));vec3 cc=io(vWp,nw,al,oa,smoothstep(-0.01,0.03,uSun.y));cc*=1.0+0.9*uEcl;\n')+'  gl_FragColor=vec4(aces(cc),1.0);')
      .replace('#include <tonemapping_fragment>','').replace('#include <fog_fragment>','');};
  m.customProgramCacheKey=function(){return frost?'iof':'io';};m.needsUpdate=true;}
window.MOONIO={
  U:U,get parts(){return {ground:G,sky:SKY,plumes:PL};},sunAt:sunAt,
  begin:function(o){O=o;
    if(!o.renderer.capabilities.isWebGL2||!o.renderer.capabilities.maxVertexTextures)return;
    const tex=function(n){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+n+(LO?'-1k':'')+'.webp?v='+V,function(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(LO?2:4,o.renderer.capabilities.getMaxAnisotropy());ok(t);},undefined,no);});};
    const warn=function(e){try{console.warn('io',e);}catch(_){}};
    Promise.all([tex('io-a'),tex('io-b'),tex('loki-a'),tex('loki-b'),tex('jupiter')]).then(function(r){U.tA.value=r[0];U.tB.value=r[1];U.tL1.value=r[2];U.tL2.value=r[3];U.tJ.value=r[4];
      const go=function(){if(o.busy()){setTimeout(go,300);return;}try{build();if(o.stone)stone(o.stone,0);if(o.frost)stone(o.frost,1);}catch(e){warn(e);}};go();}).catch(warn);},
  frame:function(s,cam){if(!G)return;const now=performance.now()/1000,dt=Math.min(0.1,Math.max(0,now-T0));T0=now;U.uT.value=(now%3600)*(CALM?0.4:1);U.uS.value=s;U.uCam.value.copy(cam.position);(O.plain||[]).forEach(function(q){q.visible=false;});
    sunAt(s,U.uSun.value);const sep=Math.acos(Math.max(-1,Math.min(1,U.uSun.value.dot(J)))),vis=ss(JR-0.006,JR+0.030,sep),ecl=1-vis;U.uSep.value=sep;U.uSl.value=1.35*vis;U.uEcl.value=ecl;U.uKl.value=0.050+0.085*vis;
    const lava=ss(7350,8000,s)*(1-ss(10150,10750,s));U.uLava.value=lava;U.uCold.value=ss(11000,12400,s)*(1-ss(14500,16200,s));const fx=ss(18500,20600,s);U.uFlux.value=fx;U.uRad.value=CALM?0:ss(18900,20300,s);
    if(O.scene.background&&O.scene.background.setRGB)O.scene.background.setRGB(0.003,0.003,0.005);
    const lv=G.userData.lv;let a=Math.floor((s-cam.position.z-24)/LV[0][0])*LV[0][0];for(let i=0;i<LV.length;i++){const st=LV[i][0],nx=i+1<LV.length?LV[i+1][0]:st;const e=Math.floor((a+st*LV[i][1])/nx)*nx;lv[i].set(a,st,e);a=e;}
    const f=O.fire?O.fire():null;if(f){U.uFp.value.set(f[0],f[1],f[2]);U.uFc.value.set(f[3],f[4],f[5]);}else U.uFc.value.set(0,0,0);
    const B=U.uB.value;let nb=0;for(let i=0;i<NB;i++)B[i].w=0;const me=O.me?O.me():null;if(me)B[nb++].set(me.x,me.y,me.z,me.w);const H=O.things?O.things():[];for(let i=0;i<H.length&&nb<NB;i++){const h=H[i],z=h.mesh.position.z;if(!h.mesh.visible||z>30||z<-380)continue;B[nb++].set(h.x,h.y,z,h.r*0.95);}
    // the plumes: the page knows where they are. they are only given a body
    const Q=O.plumes(),P=U.uP.value,K=U.uPk.value;for(let i=0;i<Q.length;i++)if(Q[i].vis)Q[i].vis.col.visible=Q[i].vis.cap.visible=false;
    const L=Q.slice().sort(function(a,b){return (b.big?1:0)-(a.big?1:0)||a.s-b.s;});for(let i=0;i<NP;i++){const q=L[i],m=PL[i];if(!q){P[i].z=0;K[i].x=0;m.visible=false;continue;}if(q.born===undefined)q.born=q.big?-99:now;
      const z=-(q.s-s),gr=Math.min(1,(now-q.born)/1.6),r=Math.hypot(q.x-cam.position.x,z-cam.position.z),pe=q.s===O.pele.s?1:0;P[i].set(q.x,z,q.R,q.top);K[i].set(gr,pe,0,0);
      const u=m.userData.u,y=O.floor-0.5-r*r/92000;m.visible=true;m.position.set(q.x,y,z);const um=q.top*(pe?0.98:q.big?1.02:0.86);K[i].z=um;m.scale.set(um,q.top,um);u.uM.value=um;u.uC.value.set(q.x,y,z);u.uR.value=q.R;u.uH.value=q.top;u.uPe.value=pe;u.uSd.value=(q.s*0.137)%50;u.uA.value=gr*(1-ss(2600,3400,r))*Math.min(1,Math.max(0,(q.s-s+150)/90));}
    if(O.dim)O.dim(vis,lava,fx,U.uSun.value);
  }
};
})();
