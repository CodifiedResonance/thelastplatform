/* MOONLINE: Venus, for Echo.
   Baltis Vallis, 6,800 km of dry channel under a sky nobody sees through. The ground was built in Blender, slab and grit and rope, and lit there the way
   Venus is lit: by the whole sky at once, with no sun in it. You fly out of the day. On the far side the rock is at 465 C, just hot enough to show at
   the very red edge of seeing; Parker Solar Probe photographed it. After that there is only the echo: rough ground answers, smooth ground does not.
   The channel does end under younger lava. That the lava is still moving is ours: nobody knows. There the echo stops coming back, and you can see.
   Drawing only: nothing here is known to the crossing, and nothing here draws from its numbers. If anything fails, the plain ground stays. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const V='1',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const CALM=(function(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const V3=THREE.Vector3;
const v=function(a,b,c){return {value:new V3(a,b,c)};};
const U={uS:{value:0},uT:{value:0},uCam:v(0,0,0),uFog:v(0,0,0),uZen:v(0,0,0),uDen:{value:0.004},uL:{value:0.5},uGlow:{value:0},uE:{value:0},uEr:{value:0},uEp:v(0,0,0),uFp:v(0,0,0),uFc:v(0,0,0),uBack:{value:0},uMurk:{value:1},
  tP:{value:null},tC1:{value:null},tC2:{value:null},tF1:{value:null},tF2:{value:null},uFar:{value:1},tK1:{value:null},tK2:{value:null},uFin:{value:1e9},uLm:{value:0},uUn:{value:0},uCx:{value:0},uA:{value:0}};
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
`;
// the light of the last lava, in the air ahead of you, long before you can see any lava
const EMBER=`vec3 ember(vec3 v){return uLm*vec3(0.150,0.0235,0.0050)*(exp(-max(0.0,v.y)*7.0)*0.55+exp(-max(0.0,v.y)*26.0)*0.75)*exp(min(0.0,v.y)*3.2)*(0.06+0.94*smoothstep(-0.15,0.98,-v.z));}`;
// the end of the channel is an edge. it curves away ahead of you on both sides, and everything beyond it is a long way down.
const DROP=132;
const LAVA=`#define DROP 132.0
uniform float uFin,uCx;
float lip(float x){float o=abs(x-uCx);return uFin+64.0+1.75*o*o/(o+150.0)+(n2(vec2(x*0.017,7.0))-0.5)*150.0*smoothstep(10.0,110.0,o)+(n2(vec2(x*0.09,2.0))-0.5)*13.0;}
float down(vec2 p){float w=p.y-lip(p.x);return w<=0.0?0.0:DROP*(1.0-exp(-w*w/(w+26.0)/40.0));}
float young(vec2 p){return p.y-lip(p.x)-118.0-(n2(p*0.021)-0.5)*70.0-(n2(p*0.075)-0.5)*24.0;}     // the shore of it
float riv(vec2 w){vec2 z=w*vec2(0.0062,0.0030)+vec2(3.0,9.0);z+=(vec2(n2(z*2.1+1.7),n2(z*2.1+8.3))-0.5)*0.85;return n2(z)*0.62+n2(z*2.3+7.0)*0.38;}
`;
// one light for everything that lies on Venus, ground and stone alike
const LIT=`
uniform float uL,uGlow,uE,uEr,uDen,uBack,uT,uLm,uUn;uniform vec3 uCam,uFog,uZen,uEp,uFp,uFc;
`+EMBER+`
vec3 venus(vec3 P,vec3 N,vec3 alb,float ao,float hid){
  float up=N.y*0.5+0.5;
  vec3 c=alb*ao*uL*mix(vec3(0.62,0.33,0.15),vec3(1.0,0.62,0.33),up)*(0.45+0.85*up);        // from everywhere, a little more from above
  c+=alb*ao*uBack*vec3(1.0,0.46,0.17)*pow(max(0.0,N.z*0.75+N.y*0.25),1.5);                    // the last of the day, behind you
  c+=vec3(1.0,0.085,0.012)*uGlow*(0.46+2.6*hid)*(0.75+0.25*up);                          // it glows by itself. a crack glows more: it is a furnace with a small door
  c+=alb*ao*vec3(1.0,0.19,0.045)*(uLm*0.55*max(0.0,-N.z*0.8+0.12));     // the lava ahead, and then below
  vec3 f=uFp-P;float fd=dot(f,f);float fl=max(0.0,dot(N,f)/sqrt(fd+0.01))*0.85+0.15;c+=(alb*1.6+0.012)*(0.35+0.65*ao)*uFc*fl*2.7/(1.0+fd*0.011);   // your own fire
  return c;}
// what comes back. facing ground and broken ground answer; still lava swallows it
vec3 echo(vec3 P,vec3 N,float rough,float ao){
  vec3 q=P-uEp;float r=length(q);float x=uEr-r;if(x<0.0||uE<=0.0)return vec3(0.0);
  float w=10.0+r*0.34;float k=exp(-x/w)*smoothstep(0.0,8.0+r*0.07,x);k=k*0.8+0.2*exp(-x/(w*3.0));
  vec3 d=q/max(r,0.01);float face=max(0.0,-dot(N,d));
  float s=(0.05+1.15*rough*rough+9.0*face*face*(0.20+0.80*rough))*(0.15+0.85*ao*ao);s=1.0-exp(-s*k*2.6);
  return mix(vec3(1.0,0.50,0.20),vec3(1.0,0.74,0.46),s)*s*0.78*uE*(0.05+0.95*smoothstep(12.0,150.0,r))*exp(-r/1100.0);}
vec3 through(vec3 c,vec3 e,vec3 P){vec3 v=P-uCam;float d=length(v);float f=1.0-exp(-uDen*uDen*d*d);return mix(c,uFog+ember(v/max(d,0.01)),f)+e;}
`;
const TM=`
vec3 aces(vec3 c){c*=0.98/0.6;const mat3 a=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);const mat3 b=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
  c=a*c;c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081);return clamp(b*c,0.0,1.0);}
`;
// ---- the ground: rows laid along the channel, finer the nearer; every column keeps its place across it, so nothing swims
const LV=LO?[[1.2,44],[2.4,36],[4.8,34],[9.6,30],[19.2,34]]:[[0.7,70],[1.4,54],[2.8,46],[5.6,40],[11.2,32],[22.4,22]];
function columns(){   // x: which part (0 floor, 1 bank, 2 plain), y: how far through it, z: side
  const a=[],nf=LO?26:48,nb=LO?6:12,np=LO?30:44;
  for(let i=np;i>0;i--)a.push([2,i/np,-1]);for(let i=nb;i>0;i--)a.push([1,i/nb,-1]);
  for(let i=0;i<=nf;i++)a.push([0,i/nf*2-1,1]);
  for(let i=1;i<=nb;i++)a.push([1,i/nb,1]);for(let i=1;i<=np;i++)a.push([2,i/np,1]);return a;}
function sheet(){
  const C=columns(),nc=C.length;let nr=0;LV.forEach(function(l){nr+=l[1]+1;});
  const p=new Float32Array(nr*nc*3),r=new Float32Array(nr*nc*2),ix=new Uint32Array(LV.reduce(function(a,l){return a+l[1];},0)*(nc-1)*6);let k=0,q=0,b=0;
  LV.forEach(function(l,li){for(let j=0;j<=l[1];j++)for(let i=0;i<nc;i++){p[k*3]=C[i][0];p[k*3+1]=C[i][1];p[k*3+2]=C[i][2];r[k*2]=li;r[k*2+1]=j;k++;}
    for(let j=0;j<l[1];j++)for(let i=0;i<nc-1;i++){const a=b+j*nc+i;ix[q++]=a;ix[q++]=a+1;ix[q++]=a+nc;ix[q++]=a+1;ix[q++]=a+nc+1;ix[q++]=a+nc;}
    b+=(l[1]+1)*nc;});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('row',new THREE.BufferAttribute(r,2));g.setIndex(new THREE.BufferAttribute(ix,1));return g;}
const VS=NOISE+LAVA+`
attribute vec2 row;uniform sampler2D tP,tC1,tF1;uniform vec3 uLv[6];uniform float uS,uNp;uniform vec3 uCam;
varying vec3 vP,vN,vX,vB;varying vec2 vQ;varying float vK,vD;
vec2 path(float s){float x=clamp((s+400.0)/8.0,0.0,uNp-2.0);float i=floor(x);return mix(texelFetch(tP,ivec2(int(i),0),0).xy,texelFetch(tP,ivec2(int(i)+1,0),0).xy,x-i);}
void main(){
  int L=int(row.x+0.5);vec3 lv=uLv[L];float s=min(lv.x+row.y*lv.y,lv.z);
  vec2 cw=path(s);float ds=4.0;vec2 c2=path(s+ds);float dC=(c2.x-cw.x)/ds;
  float part=position.x,t=position.y,sd=position.z,d,y,arc;vec3 N=vec3(0.0,1.0,0.0),T=vec3(1.0,0.0,0.0);float fl=0.0;
  if(part<0.5){d=t*cw.y;y=FLOOR;arc=d;fl=1.0-smoothstep(0.80,1.0,abs(t));sd=t<0.0?-1.0:1.0;}
  else if(part<1.5){float u=t;float ln=u<0.8?u*3.125:(u<0.92?2.5+(u-0.8)/0.12*0.7:3.2+(u-0.92)/0.08*0.8);d=sd*(cw.y+ln);y=mix(FLOOR,RIM,u);arc=sd*(cw.y+u*7.4);
    N=normalize(vec3(-sd*0.83,0.55,0.0));T=normalize(vec3(sd*0.55,0.83,0.0))*sd;}
  else{float g=t*6.0+pow(t,3.6)*760.0;d=sd*(cw.y+4.0+g);y=RIM;arc=sd*(cw.y+7.4+g);float k=smoothstep(0.0,0.012,t);N=normalize(mix(vec3(-sd*0.5,0.85,0.0),vec3(0.0,1.0,0.0),k));}
  float hK=1.0;vec2 q=vec2(arc,s);float dist=abs(s-(uS-uCam.z));
  float lod=log2(max(1.0,lv.y*13.0));
  float h=mix(textureLod(tC1,q/96.0,lod).r*4.4-1.5,textureLod(tF1,vec2(arc,s)/96.0,lod).r*1.4-0.7,fl);
  h=h>0.7?0.7+(h-0.7)*0.45:h;
  float amp=part<0.5?mix(0.75,1.0,fl):(part<1.5?0.62*(1.0-0.3*t):0.85);
  float dn=0.0;if(s>uFin-10.0){vec2 g=vec2(cw.x+d,s);dn=down(g);float yl=smoothstep(-2.0,14.0,young(g));float cl=smoothstep(2.0,30.0,dn);
    y=mix(y,FLOOR+0.5,smoothstep(20.0,DROP*0.7,dn))-dn;amp=mix(mix(amp,3.4,cl),0.05,yl);hK=(1.0-cl);
    vec3 nd=normalize(vec3(-(down(g+vec2(3.0,0.0))-down(g-vec2(3.0,0.0)))/-6.0,1.0,-(down(g+vec2(0.0,3.0))-down(g-vec2(0.0,3.0)))/6.0));N=normalize(mix(N,nd,smoothstep(0.0,3.0,dn)));T=normalize(mix(T,normalize(cross(vec3(0.0,0.0,-1.0),N)+vec3(0.001)),cl));}
  // far out the plain is not a plain: old flows, and ridges where it was squeezed
  float off=abs(d);float out1=smoothstep(130.0,420.0,off);float hill=0.0;if(out1>0.0){float rg=1.0-abs(2.0*n2(vec2(d,s)/vec2(210.0,520.0)+4.0)-1.0);
  hill=out1*(n2(vec2(d,s)/380.0)*20.0+pow(rg,6.0)*13.0-6.0);}
  vec3 p=vec3(cw.x+d,y,uS-s)+N*(h*amp)+vec3(0.0,hill*hK,0.0);
  float r=length(p.xz-uCam.xz);p.y-=r*r/260000.0;
  vP=p;vN=N;vX=T;vB=normalize(vec3(dC,0.0,-1.0));vQ=q;vK=fl;vD=d;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);}`;
const FS=NOISE+LAVA+LIT+TM+`
uniform sampler2D tC1,tC2,tF1,tF2,tK1,tK2;uniform float uFar,uS,uA;
vec3 hot(float t){return vec3(1.0,0.205,0.030)*smoothstep(0.02,0.50,t)*0.80+vec3(0.55,0.40,0.08)*smoothstep(0.50,0.95,t)+vec3(0.35,0.36,0.20)*smoothstep(0.92,1.25,t);}
varying vec3 vP,vN,vX,vB;varying vec2 vQ;varying float vK,vD;
void main(){
  vec2 q=vQ/96.0;float d=length(vP-uCam);vec2 w=vec2(vP.x,uS-vP.z),wx=dFdx(w)/96.0,wy=dFdy(w)/96.0;
  vec2 qx=dFdx(q),qy=dFdy(q);vec3 a=vec3(0.0),b=vec3(0.0);                                          // only ask for the rock that is there
  if(vK<0.995){a+=textureGrad(tC1,q,qx,qy).rgb*(1.0-vK);b+=textureGrad(tC2,q,qx,qy).rgb*(1.0-vK);}
  if(vK>0.005){a+=textureGrad(tF1,q,qx,qy).rgb*vK;b+=textureGrad(tF2,q,qx,qy).rgb*vK;}
  // the same slabs, larger and turned, so that no two miles are the same
  vec2 q2=vec2(q.x*0.27+q.y*0.11+0.37,q.y*0.27-q.x*0.11+0.61);vec3 a2=texture2D(tC1,q2).rgb,b2=vec3(0.5);float big=(1.0-vK*0.75)*uFar;if(big>0.3)b2=textureGrad(tC2,q2,mat2(0.27,-0.11,0.11,0.27)*qx,mat2(0.27,-0.11,0.11,0.27)*qy).rgb;
  vec2 g=(b.rg-0.5)*4.0+(b2.rg-0.5)*2.2*big;
  // close to, the grain of it
  float nr=1.0-smoothstep(18.0,70.0,d);float gr=0.5;if(nr>0.0){vec2 um=mix(vec2(7.3),vec2(9.0,3.5),vK),u=q*um+0.17,ux=qx*um,uy=qy*um;gr=mix(0.5,textureGrad(tC1,u,ux,uy).b*1.15,nr);g+=(textureGrad(tC2,u,ux,uy).rg-0.5)*2.6*nr;}
  float ao=clamp(a.g*1.15,0.0,1.0);ao=mix(ao,1.0,0.16);ao*=mix(1.0,clamp(a2.g*1.2,0.0,1.0),0.55*big);
  float hid=1.0-ao;
  // the foot of the bank sees less of the sky
  float rim=smoothstep(0.0,1.0,(vP.y-FLOOR)/(RIM-FLOOR));ao*=mix(0.62,1.0,rim)+0.22*vK*(1.0-rim);hid=mix(hid,1.0-ao,0.30);
  vec3 N=normalize(normalize(vN)-normalize(vX)*g.x*1.15-normalize(vB)*g.y*1.15);
  float soil=b.b,tone=a.b;float wd=clamp(0.5+(a2.b-0.45)*1.9,0.0,1.0);
  vec3 rock=mix(vec3(0.105,0.086,0.074),vec3(0.215,0.180,0.152),tone);vec3 grit=mix(vec3(0.150,0.118,0.094),vec3(0.205,0.160,0.124),wd);
  vec3 alb=mix(rock,grit,soil*0.85)*(0.78+0.44*wd)*mix(1.0,0.72,vK)*(0.45+1.10*gr);
  float rough=mix(0.42+0.75*length(g),0.10,vK*0.85);rough=clamp(mix(rough,0.20,soil*0.7),0.0,1.3);
  // it is worn to a dull shine: at a low angle the ground carries the sky
  vec3 Vv=normalize(uCam-vP);float fr=pow(1.0-max(0.0,dot(N,Vv)),4.0);
  vec3 c=venus(vP,N,alb,ao,hid)+uL*ao*fr*vec3(0.95,0.52,0.24)*mix(0.035,0.10,vK);
  vec3 ec=echo(vP,N,rough,ao),em=vec3(0.0);
  if(w.y>uFin-10.0){float dn=down(w)/DROP;
    c+=alb*(0.35+0.65*ao)*vec3(1.0,0.175,0.034)*uUn*(3.6*dn*dn+0.25*dn)*(0.45+0.75*max(0.0,1.0-N.y));ec*=1.0-smoothstep(0.0,0.05,dn);                  // the cliff, lit by what is below it
    float y=young(w),k=smoothstep(-1.5,2.5,y);
    if(k>0.0){vec2 mv=w-vec2(0.0,uT*0.5);vec3 e1=textureGrad(tK1,mv/250.0,wx*0.384,wy*0.384).rgb,e2=textureGrad(tK2,mv/250.0,wx*0.384,wy*0.384).rgb;
      vec2 u2=vec2(mv.x*0.93+mv.y*0.27,mv.y*0.93-mv.x*0.27)/79.0+0.43;float fine=textureGrad(tK2,u2,wx*1.17,wy*1.17).b;
      vec2 g2=(e2.rg-0.5)*1.3;vec3 M=normalize(vec3(-g2.x,1.0,g2.y));
      float pat=smoothstep(0.34,0.74,n2(w*vec2(0.0062,0.0040)+3.0)),fp=max(length(wx),length(wy));
      float a=riv(w),wd=0.45+1.0*n2(w*0.011+2.0);vec2 ga=vec2(riv(w+vec2(5.0,0.0))-a,riv(w+vec2(0.0,5.0))-a)/5.0;float gl=max(length(ga),0.0011);
      float run=1.0-smoothstep(2.0*wd,6.6*wd,abs(a-0.50)/gl);run=max(run,(1.0-smoothstep(1.0,3.8,abs(a-0.335)/gl))*0.8);run*=smoothstep(0.26,0.44,n2(w*0.0042+vec2(5.0,21.0)));                            // rivers of it, with skin riding on them
      float raft=smoothstep(0.36,0.66,n2(mv*0.055)*0.6+n2(mv*0.19)*0.4);
      float shore=exp(-y*y/160.0);
      float T=e2.b*(0.26+0.44*pat)+fine*(0.05+0.24*pat)+run*(0.16+0.30*e2.b+0.56*raft)+shore*(0.12+0.42*raft);
      // far out, a piece of the skin goes under. slowly. it has nothing to do with you
      float r0=length((w-vec2(uCx+60.0,uFin+2500.0))*vec2(1.0,0.72)+(n2(w*0.013)-0.5)*120.0+(n2(w*0.05)-0.5)*30.0),R=max(0.0,uA-3.2)*21.0;float in0=smoothstep(R+9.0,R-9.0,r0)*smoothstep(3.2,4.4,uA);
      T+=in0*(0.52*exp(-max(0.0,R-r0)/60.0)+0.16)*(0.55+0.6*raft)*exp(-max(0.0,uA-9.0)*0.05);
      T*=0.82+0.18*(1.0-e1.b);T*=1.0-0.45*smoothstep(0.03,0.22,fp);
      vec3 l=mix(vec3(0.0040,0.0022,0.0018),vec3(0.0085,0.0042,0.0030),e1.b)*(0.6+0.8*max(0.0,dot(M,normalize(vec3(0.3,0.8,-0.5)))));
      em=(hot(T)*(0.60+0.34*pat+0.36*run)+vec3(0.0105,0.0011,0.0002)*(0.3+pat))*k*exp(-uDen*uDen*d*d*0.55);
      c=mix(c,l,k);}}                                                   // smooth lava swallows the echo. nothing comes back
  gl_FragColor=vec4(through(aces(c+em),ec,vP),1.0);
}`;
// ---- the sky. it is one colour and you are inside it. at the start there is cloud in your face; then a ceiling, racing; then nothing but the light going
const SKY_FS=NOISE+`uniform vec3 uFog,uZen;uniform float uT,uMurk,uS,uBack,uLm;varying vec3 vD;
`+EMBER+`
void main(){vec3 d=normalize(vD);float y=max(0.0,d.y);
  vec3 c=mix(uFog,uZen,1.0-exp(-y*3.6));
  c+=uBack*vec3(0.50,0.19,0.055)*pow(max(0.0,d.z),2.0)*exp(-y*3.0)*0.55;
  float m=uMurk;if(m>0.002){vec2 p=d.xz/(0.10+y)*vec2(0.55,0.42)+vec2(uT*0.045,-uS*0.00042);
    float n=n2(p+n2(p*2.1+3.0)*0.9)*0.55+n2(p*2.7-uT*0.02)*0.30+n2(p*6.3+uT*0.03)*0.15;float e=smoothstep(0.02,0.30,y);
    c*=1.0+m*(n-0.5)*1.15*e;}
  c+=ember(d);
  c+=(h2(gl_FragCoord.xy+fract(uT)*61.0)-0.5)/255.0;                     // a sky this even would show its steps
  gl_FragColor=vec4(c,1.0);}`;
let O=null,G=null,SKY=null,T0=performance.now(),EC={t:-1,p:0};
// where along the crossing: what the air is lit to at the horizon and overhead (as seen), the light on the ground, the last of the day behind you, the ground's own glow, how much the echo carries, how thick, and how much cloud
const LOOK=[
 [0,     .300,.212,.078, .435,.325,.140, 0.95,0.00,0.00,0.20,0.0062,1.00],
 [1900,  .285,.180,.064, .400,.270,.110, 1.00,0.00,0.00,0.22,0.0054,1.00],
 [3300,  .245,.120,.040, .330,.180,.068, 1.05,0.02,0.00,0.26,0.0040,0.60],
 [6600,  .190,.084,.027, .235,.118,.042, 0.90,0.10,0.00,0.34,0.0035,0.28],
 [10600, .135,.055,.017, .140,.064,.023, 0.62,0.22,0.01,0.46,0.0034,0.16],
 [13500, .078,.027,.009, .056,.024,.010, 0.30,0.26,0.03,0.66,0.0034,0.08],
 [16400, .036,.0105,.0045, .013,.0055,.0045, 0.085,0.09,0.090,0.88,0.0033,0.00],
 [19600, .026,.0068,.0034, .0050,.0030,.0034, 0.030,0.00,0.135,1.00,0.0032,0.00],
 [24000, .031,.0070,.0032, .0050,.0028,.0032, 0.022,0.00,0.170,1.00,0.0034,0.00]];
function look(s){let i=0;while(i<LOOK.length-2&&s>LOOK[i+1][0])i++;const a=LOOK[i],b=LOOK[i+1];let k=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));k=k*k*(3-2*k)*0.5+k*0.5;return a.map(function(q,j){return q+(b[j]-q)*k;});}
function build(){
  const o=O,n=Math.ceil((o.finish+5400)/8),P=new Float32Array(n*4);for(let i=0;i<n;i++){const s=i*8-400;P[i*4]=o.centre(s);P[i*4+1]=o.width(s);}
  const t=new THREE.DataTexture(P,n,1,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;U.tP.value=t;
  const lv=[];for(let i=0;i<6;i++)lv.push(new V3(0,1,0));
  const df='#define FLOOR '+o.floor.toFixed(2)+'\n#define RIM '+o.rim.toFixed(2)+'\n';
  const m=new THREE.ShaderMaterial({uniforms:Object.assign({uLv:{value:lv},uNp:{value:n}},U),vertexShader:df+VS,fragmentShader:df+FS,side:THREE.DoubleSide});
  G=new THREE.Mesh(sheet(),m);G.frustumCulled=false;G.userData.lv=lv;o.scene.add(G);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const iv={value:new THREE.Matrix4()},pv=new THREE.Matrix4();
  SKY=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uIV:iv},U),depthWrite:false,vertexShader:'uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',fragmentShader:SKY_FS}));
  SKY.frustumCulled=false;SKY.renderOrder=1;SKY.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};o.scene.add(SKY);
  (o.plain||[]).forEach(function(q){q.visible=false;});(o.motes||[]).forEach(function(q){q.blending=THREE.AdditiveBlending;});
  window.MOONVENUS.ready=true;
}
// the stones answer to the same light as the ground they lie on
function stone(mat){mat.onBeforeCompile=function(sh){Object.assign(sh.uniforms,{uLm:U.uLm,uUn:U.uUn,uL:U.uL,uGlow:U.uGlow,uE:U.uE,uEr:U.uEr,uDen:U.uDen,uBack:U.uBack,uT:U.uT,uCam:U.uCam,uFog:U.uFog,uZen:U.uZen,uEp:U.uEp,uFp:U.uFp,uFc:U.uFc});
    sh.vertexShader='varying vec3 vWp;varying float vLow;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n  vec4 wq=modelMatrix*vec4(transformed,1.0);vWp=wq.xyz;vLow=(wq.y-modelMatrix[3].y)/max(0.1,length(modelMatrix[1].xyz));');
    sh.fragmentShader='varying vec3 vWp;varying float vLow;\n'+LIT+TM+sh.fragmentShader
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','vec3 nw=normalize((vec4(normal,0.0)*viewMatrix).xyz);float oa=1.0;\n#ifdef USE_AOMAP\n  oa=texture2D(aoMap,vUv2).r;\n#endif\n  oa*=0.45+0.55*smoothstep(-0.75,0.15,vLow);gl_FragColor=vec4(through(aces(venus(vWp,nw,diffuseColor.rgb,oa,1.0-oa)),echo(vWp,nw,1.0,oa)*1.7,vWp),1.0);')
      .replace('#include <tonemapping_fragment>','').replace('#include <fog_fragment>','');};
  mat.customProgramCacheKey=function(){return 'venus';};mat.needsUpdate=true;}
window.MOONVENUS={
  U:U,get parts(){return {ground:G,sky:SKY};},
  begin:function(o){O=o;   // scene, renderer, finish, floor, rim, centre(s), width(s), plain[], motes[], busy(), stone, fire()
    if(!o.renderer.capabilities.isWebGL2||!o.renderer.capabilities.maxVertexTextures)return;
    const tex=function(n){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+n+(LO?'-1k':'')+'.webp?v='+V,function(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(LO?2:4,o.renderer.capabilities.getMaxAnisotropy());ok(t);},undefined,no);});};
    const warn=function(e){try{console.warn('venus',e);}catch(_){}};
    Promise.all([tex('crust-a'),tex('crust-b'),tex('flow-a'),tex('flow-b'),tex('loki-a'),tex('loki-b')]).then(function(r){U.tK1.value=r[4];U.tK2.value=r[5];U.uFin.value=o.finish;U.uCx.value=o.centre(o.finish);U.tC1.value=r[0];U.tC2.value=r[1];U.tF1.value=r[2];U.tF2.value=r[3];
      const go=function(){if(o.busy()){setTimeout(go,300);return;}try{build();if(o.stone)stone(o.stone);}catch(e){warn(e);}};go();}).catch(warn);},
  sweep:function(){return Math.min(1,Math.max(0,U.uEr.value/1800));},
  echoes:true,hold:null,          // hold: for looking at one moment of the pulse
  light:function(){return U.uL.value;},
  below:function(){return U.uA.value>0?Math.min(1,U.uA.value/1.6):0;},   // how much of the light on you comes up from the lava
  frame:function(s,cam){if(!G)return;const now=performance.now()/1000,dt=Math.min(0.1,Math.max(0,now-T0));T0=now;U.uT.value=now%3600;U.uS.value=s;U.uCam.value.copy(cam.position);
    (O.plain||[]).forEach(function(q){q.visible=false;});
    const L=look(s);U.uFog.value.set(L[1],L[2],L[3]);U.uZen.value.set(L[4],L[5],L[6]);U.uL.value=L[7];U.uBack.value=L[8];U.uGlow.value=L[9];U.uDen.value=L[11];U.uMurk.value=L[12];
    const F=U.uFin.value,ss=function(a,b){const k=Math.max(0,Math.min(1,(s-a)/(b-a)));return k*k*(3-2*k);};
    // first it goes dark: the floor is smoother the nearer the end, and less and less comes back. then there is an edge, with light under it
    const dk=ss(F-2300,F-700);U.uGlow.value*=1-0.80*dk;U.uLm.value=0.10*ss(F-3000,F-1500)+0.62*Math.pow(ss(F-1500,F),1.5)-0.20*ss(F+60,F+900);U.uUn.value=ss(F-1300,F-100);
    const open=ss(F+20,F+520);U.uDen.value=L[11]*(1-0.56*open);U.uA.value=s<F?0:U.uA.value+dt;
    if(O.scene.fog){O.scene.fog.color.setRGB(L[1],L[2],L[3]);if(O.busy())O.scene.fog.density=L[11];}
    // rows: each level starts where the finer one stops, on a line they both have
    const lv=G.userData.lv,far=LV[LV.length-1][0];let a=Math.floor((s-cam.position.z-26)/LV[0][0])*LV[0][0];
    for(let i=0;i<LV.length;i++){const st=LV[i][0],nx=i+1<LV.length?LV[i+1][0]:st;const e=Math.floor((a+st*LV[i][1])/nx)*nx;lv[i].set(a,st,e);a=e;}
    // the pulse. it leaves you, and it is gone before the next
    const busy=O.busy(),PER=CALM?4.6:(busy?3.0:4.2),SP=busy?2.35:1.6;EC.p+=dt;if(EC.p>PER)EC.p-=PER;if(window.MOONVENUS.hold!==null)EC.p=window.MOONVENUS.hold;
    const f=O.fire?O.fire():null;if(f){U.uFp.value.set(f[0],f[1],f[2]);U.uFc.value.set(f[3],f[4],f[5]);U.uEp.value.set(f[0],f[1],f[2]-8);}else U.uFc.value.set(0,0,0);
    // it rolls out from under you, and is over the horizon before the next
    U.uEr.value=11*(Math.exp(EC.p*SP)-1);const fade=Math.min(1,EC.p*2.5)*Math.max(0,Math.min(1,(PER-EC.p)*1.6));U.uE.value=window.MOONVENUS.echoes?L[10]*fade*(CALM?0.5:1)*(1-0.86*dk):0;
    if(O.dim)O.dim(Math.max(0.16,Math.min(1,L[7]*0.9+L[10]*0.10)));
  }
};
})();
