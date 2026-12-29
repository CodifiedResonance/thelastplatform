/* MOONLINE: CP 1919, for Metronome.
   Twenty kilometres of star, heavier than the Sun, turning once every 1.3373 seconds. You go past it close, on your left.
   Its beam is radio, so it is never drawn. What you can see is the hot place on the star that the beam stands on, coming round, and the ash
   the beam goes through: each time it passes, the ash is pushed. When the hot place faces you, you hear it.
   The star is so heavy that light bends round it: you see over its edges, and the sky behind it is pushed outward.
   The ash is what is left of the star that died here. Nobody has seen any at CP 1919. Drawing only: nothing here is known to the crossing,
   and nothing here draws from its numbers. If anything fails, the plain sky stays.
   A rule: never ask how fast a thing is changing from inside a branch. some phones answer nonsense. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const CALM=(function(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const V3=THREE.Vector3,R0=88,TAU=Math.PI*2,NA=LO?900:2200;
const v=function(){return {value:new V3()};},f1=function(x){return {value:x||0};};
const U={uT:f1(),uS:f1(),uTh:f1(),uCam:v(),uP:v(),uMe:v(),uE:f1(1),uAsh:f1(24),uSoft:f1(CALM?0.4:1),uK:f1(0)};
let O=null,SKY=null,ASH=null,T0=0,RUN=0,GONE=0;
const CREEP=CALM?1.2:2.9;   // in the hangar nothing is going by to hide the push, and it reads as the sky slipping back and jumping. so there the ash only drifts, one way; the push comes in once you are away
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float h3(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1.0,0.0,0.0)),f.x),mix(h3(i+vec3(0.0,1.0,0.0)),h3(i+vec3(1.0,1.0,0.0)),f.x),f.y),mix(mix(h3(i+vec3(0.0,0.0,1.0)),h3(i+vec3(1.0,0.0,1.0)),f.x),mix(h3(i+vec3(0.0,1.0,1.0)),h3(i+vec3(1.0)),f.x),f.y),f.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
`;
// where the beam is: how much of a turn ago it went through this place. and what it did to the ash there
const BEAT=`
uniform vec3 uCam,uP,uMe;uniform float uT,uS,uTh,uE,uAsh,uSoft,uK;
const float R=88.0;const float TAU=6.2831853;
float ago(vec2 q){return fract((uTh-atan(q.x,-q.y))/TAU);}
vec3 kick(vec3 w){vec2 q=w.xz-uP.xz;float r=max(length(q),1.0),p=ago(q),h=max(6.0,r*0.045),e=(w.y-uP.y)/h;float el=max(0.0,1.0-e*e);el*=el;
  return vec3(q.x,0.0,q.y)/r*(26.0*uSoft*uK*min(1.0,sqrt(240.0/r))*el*(smoothstep(0.0,0.085,p)-p));}
const vec3 LC=vec3(0.90,0.95,1.0);           // the light of it
`;
const TM=`
vec3 aces(vec3 c){c*=0.98/0.6;const mat3 a=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);const mat3 b=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
  c=a*c;c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081);return clamp(b*c,0.0,1.0);}
`;
const SKY_FS=NOISE+BEAT+TM+`varying vec3 vD;
float PX=0.001;      // how wide a pixel is, as an angle. asked once, at the top
float stars(vec3 d,float n,float th){vec3 a=abs(d);vec2 q;float f;if(a.x>a.y&&a.x>a.z){q=d.yz/a.x;f=d.x>0.0?0.0:1.0;}else if(a.y>a.z){q=d.xz/a.y;f=d.y>0.0?2.0:3.0;}else{q=d.xy/a.z;f=d.z>0.0?4.0:5.0;}
  q=(q*0.5+0.5)*n;vec2 i=floor(q)+f*71.0;float r=h2(i);if(r<th)return 0.0;vec2 o=vec2(h2(i+3.7),h2(i+9.1))*0.6+0.2;float w=max(0.05,PX*n*0.60);float e=length(fract(q)-o);return exp(-e*e/(w*w)*1.4)*pow((r-th)/(1.0-th),3.0);}
vec3 far(vec3 d){float bd=dot(d,normalize(vec3(-0.46,0.86,0.13))),band=exp(-19.0*bd*bd);vec3 p=d*3.1+4.0;float a=n3(p)*0.5+n3(p*2.3+1.7)*0.27+n3(p*5.1+3.1)*0.15+n3(p*11.0)*0.08;
  float q=n3(d*7.0+9.0)*0.5+n3(d*17.0)*0.3+n3(d*39.0)*0.13+n3(d*90.0)*0.07;
  float lane=smoothstep(0.40,0.60,a+abs(bd+0.02)*1.5);                // the Milky Way, from a thousand light-years along it, with its own dust in front
  float hub=0.45+0.75*smoothstep(-0.2,1.0,dot(d,normalize(vec3(0.35,0.10,-0.93))));
  return vec3(0.0014,0.0016,0.0025)+vec3(0.94,0.96,1.0)*(stars(d,64.0,0.90)*1.25+stars(d,170.0,0.86)*0.60*(0.8+1.6*band*lane))+vec3(0.94,0.95,1.0)*stars(d,390.0,0.80)*0.42*band*(0.15+lane)+vec3(0.088,0.083,0.086)*band*hub*(0.06+0.94*lane)*(0.12+2.1*q*q*q*1.6);}
// the skin of the star. nothing in the universe is smoother. what shows is heat: its poles are hotter than its waist, and it goes round so fast that everything finer is drawn into lines
vec3 skin(vec3 n,float ca,float fine,float cl){
  float lon=atan(n.x,-n.z),lat=asin(clamp(n.y,-1.0,1.0)),l=lon-uTh;l=l-TAU*floor(l/TAU+0.5);
  float m=l-2.45;m=m-TAU*floor(m/TAU+0.5);
  vec3 a=vec3(sin(uTh),0.0,-cos(uTh)),b=vec3(0.545*sin(uTh+2.45),-0.838,-0.545*cos(uTh+2.45));float da=dot(n,a),db=dot(n,b);
  float T=0.200+0.36*pow(0.5+0.5*da,3.0)+0.24*pow(0.5+0.5*db,4.0);
  float s=n2(vec2(l*2.0+3.0,lat*41.0))*0.35+(n2(vec2(l*3.0+9.0,lat*113.0))*0.35+n2(vec2(l*5.0+1.0,lat*290.0))*0.30)*fine+0.325*(1.0-fine);T*=0.86+0.28*s;T=mix(T,0.30+(T-0.30)*0.45,cl);
  float tl=smoothstep(-0.16,-0.03,l)*smoothstep(0.075,0.02,l);                                                                  // the place the beam stands on. it leaves a little of itself behind as it goes
  float tm=smoothstep(-0.26,-0.05,m)*smoothstep(0.13,0.03,m);float lb=lat+0.994;
  T+=(4.2-1.6*cl)*tl*exp(-lat*lat*1300.0)+(0.62-0.40*cl)*exp(-(l*l+lat*lat)*(30.0+40.0*cl))+2.4*tm*exp(-lb*lb*1100.0)+0.55*exp(-(m*m*0.30+lb*lb)*30.0);
  T*=0.13+0.87*pow(ca,0.62);vec3 h=vec3(0.76,0.89,1.10)*T*0.98+vec3(1.0,0.96,0.90)*T*T*0.35;return aces(h*mix(2.0,1.45,cl));}
float erfa(float x){float a=abs(x);float k=1.0+a*(0.278393+a*(0.230389+a*(0.000972+a*0.078108)));k*=k;k*=k;return sign(x)*(1.0-1.0/k);}
// the ash: a thin sheet, thinner than it looks, all the way round the star, in the plane the beam sweeps. lit by the star alone
float ash(vec3 p,vec3 d,float l0,float l1,float lc,float bb){
  float sum=0.0,B=max(bb,R*0.9),u0=(l0-lc)/B,u1=(l1-lc)/B;u0=log(u0+sqrt(u0*u0+1.0));u1=log(u1+sqrt(u1*u1+1.0));float y=p.y+d.y*l0-uP.y,l=l0;
  for(int i=1;i<=NS;i++){float u=mix(u0,u1,float(i)/float(NS));float lb=lc+B*0.5*(exp(u)-exp(-u));float yb=p.y+d.y*lb-uP.y;vec3 m=p+d*(0.5*(l+lb));vec2 q=m.xz-uP.xz;float r=max(length(m-uP),R);
    float H=5.0+0.011*r,k=0.7071/H;float dy=yb-y;float col=abs(dy)<H*0.02?exp(-0.5*y*y/(H*H))*(lb-l):(lb-l)/dy*1.2533*H*(erfa(yb*k)-erfa(y*k));
    float g=0.42+1.10*pow(max(0.0,dot(normalize(m-uP),d*-1.0)),6.0);                       // light goes on through ash more than it comes back
    float pa=ago(q);float hand=smoothstep(0.0,0.05,pa)*exp(-pa*4.5);                          // heaped, where the beam has just been
    float lanes=0.55+0.9*n2(vec2(r*0.021,3.0))*n2(vec2(r*0.0063,8.0))+0.35*n2(q*0.03);
    sum+=col*g*lanes*(1.0+0.55*hand*uSoft)/(r*r)*(1.0-exp(-(r-R*0.95)*0.02))*exp(-r*0.00006);y=yb;l=lb;}
  return sum;}
void main(){vec3 d=normalize(vD);PX=clamp(max(length(dFdx(d)),length(dFdy(d))),0.0002,0.02);
  vec3 w=uP-uCam;float D0=length(w),D=max(D0,R*1.12);vec3 er=-w/D0;float cp=-dot(d,er);vec3 pt=d+er*cp;float sp=length(pt);vec3 et=pt/max(sp,1e-5);
  float lap=sqrt(1.0-0.35*R/D),b=D*sp/lap,bs=R*1.24035;float aw=max(PX*D,0.02)*1.1;float on=cp>0.0?1.0-smoothstep(bs-aw,bs+aw,b):0.0;
  vec3 c=vec3(0.0);float lc=max(0.0,D0*cp);
  if(on<0.999){float m=0.175*R/max(b,bs);float al=cp>-0.2?m*(4.0+m*(11.78+42.67*m))*0.5*(1.0+cp):0.0;vec3 td=(-er-d*cp)/max(sp,1e-5);vec3 o=normalize(d*cos(al)+td*sin(al));
    c=far(o);vec3 p1=uCam+d*lc;c+=LC*uAsh*ash(p1,o,0.0,16000.0,0.0,D0*sp);}
  if(on>0.001){float sa=min(1.0,b/bs),ca=sqrt(1.0-sa*sa);float psi=acos(clamp(1.0-(1.0-ca)/0.65,-1.0,1.0))-asin(min(1.0,sp));vec3 n=er*cos(psi)+et*sin(psi);
    float fine=1.0-smoothstep(0.004,0.013,PX*(D-R*ca));c=mix(c,skin(n,ca,fine,smoothstep(780.0,330.0,D)),on);}
  if(lc>1.0)c+=LC*uAsh*ash(uCam,d,0.0,mix(lc,max(1.0,D0-R),on),D0*cp,D0*sp);
  float th=cp>0.0?sp:1.0,gl=R/D0;c+=vec3(0.62,0.74,1.0)*(0.26*exp(-max(0.0,b/bs-1.0)*7.0)*smoothstep(0.004,0.05,gl)*step(0.0,cp)+0.170*gl*gl/(th*th+gl*gl*1.1)+0.0110*gl/(th+gl*1.2+0.004)+(1.5*exp(-th*th/(0.0000045+PX*PX*2.0))+0.10*exp(-th*70.0))*smoothstep(0.050,0.010,gl))*(1.0-0.75*on);     // a little of it spills in the eye
  c+=(h2(gl_FragCoord.xy+fract(uT)*61.0)-0.5)/255.0;gl_FragColor=vec4(max(c,0.0),1.0);}`;
// ash close by: grains, each a short line as long as the shutter was open. the beam moves them
const ASH_VS=BEAT+`attribute vec4 g;varying float vA;
void main(){vec3 w=vec3(g.x*92.0,uP.y+g.y,0.0);float z=mod(g.z*720.0+uS,720.0);w.z=uCam.z+18.0-720.0+z;w.x+=uCam.x*0.6;
  vec3 k=kick(w);w+=k;w.z-=g.w*7.0;float dl=length(w-uCam);vec3 L=normalize(w-uP),V=normalize(uCam-w);
  vA=(0.17+0.95*pow(max(0.0,dot(L,V)),3.0)+0.12*fract(g.z*91.0))*uE*smoothstep(720.0,420.0,dl)*smoothstep(4.0,22.0,dl)*(1.0-g.w)*smoothstep(720.0,706.0,z)*(0.35+0.65*fract(g.x*57.0));
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}`;
const ASH_FS=`varying float vA;void main(){gl_FragColor=vec4(vec3(0.84,0.89,0.96)*vA*0.85,1.0);}`;
function build(){const o=O;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const iv={value:new THREE.Matrix4()},pv=new THREE.Matrix4();
  SKY=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uIV:iv},U),depthWrite:false,vertexShader:'uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',fragmentShader:'#define NS '+(LO?8:12)+'\n'+SKY_FS,extensions:{derivatives:true}}));
  SKY.frustumCulled=false;SKY.renderOrder=-40;SKY.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};o.scene.add(SKY);
  const a=new Float32Array(NA*8),R=Math.random;for(let i=0;i<NA;i++){const x=R()*2-1,y=(R()+R()+R()-1.5)*(i%4?9:26),z=R();for(let k=0;k<2;k++){const j=i*8+k*4;a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=k;}}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NA*6),3));q.setAttribute('g',new THREE.BufferAttribute(a,4));
  ASH=new THREE.LineSegments(q,new THREE.ShaderMaterial({uniforms:U,vertexShader:ASH_VS,fragmentShader:ASH_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));ASH.frustumCulled=false;ASH.renderOrder=2;o.scene.add(ASH);
  (o.grains||[]).forEach(function(m){m.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);sh.vertexShader=BEAT+sh.vertexShader.replace('#include <project_vertex>','transformed+=kick((modelMatrix*vec4(transformed,1.0)).xyz);\n#include <project_vertex>');};m.customProgramCacheKey=function(){return 'beat'+m.type;};m.needsUpdate=true;});
  (o.plain||[]).forEach(function(q){q.visible=false;});window.MOONBEAT.ready=true;}
// iron, lit by the star from wherever the star has got to, and by you when you are close. where the beam goes through it, currents run in it and it warms
function iron(m){m.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n  vWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=NOISE+BEAT+TM+'varying vec3 vWp;\n'+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`vec3 nw=normalize((vec4(normal,0.0)*viewMatrix).xyz);float oa=1.0,bare=0.0,ro=0.6;
#ifdef USE_AOMAP
  vec3 orm=texture2D(aoMap,vUv2).rgb;oa=orm.r;ro=orm.g;bare=orm.b;
#endif
  vec3 V=normalize(uCam-vWp),q=uP-vWp;float r=length(q);vec3 L=q/r;float big=min(0.5,R/r);float nl=clamp((dot(nw,L)+big)/(1.0+big),0.0,1.0);vec3 al=min(diffuseColor.rgb,vec3(0.16,0.153,0.150))*mix(1.9,0.75,bare);vec3 F0=mix(vec3(0.05),vec3(0.52,0.50,0.48),0.35+0.65*bare);
  float nv=max(0.0,dot(nw,V));vec3 rr=reflect(-V,nw),F=F0+(1.0-F0)*pow(1.0-nv,5.0);float rim=pow(1.0-nv,3.0),gs=mix(5.0,42.0,clamp(1.15-ro*1.3,0.0,1.0));
  vec3 l=LC*uE*al*nl*2.1*(0.35+0.65*oa);
  l+=F*oa*(LC*uE*(1.5*pow(max(0.0,dot(rr,L)),gs)+0.30*pow(max(0.0,dot(rr,L)),2.5))+vec3(0.15,0.16,0.185)*uE*exp(-rr.y*rr.y*26.0)+vec3(0.020,0.022,0.027));      // metal: what you see in it is what is round it. a star, and a line of ash
  l+=LC*uE*rim*pow(max(0.0,-dot(V,L)),2.0)*0.42*oa;
  l+=al*oa*vec3(0.066,0.071,0.082)*(0.55+0.45*abs(nw.y))*(0.7+0.6*uE);                                                     // what the ash gives back
  vec3 m=uMe-vWp;float rm=length(m);l+=(al*oa*max(0.0,dot(nw,m/rm)*0.8+0.2)+F*0.9*pow(max(0.0,dot(rr,m/rm)),7.0))*vec3(1.0,0.95,0.90)*1.05/(1.0+rm*rm*0.00020);
  float pa=ago(vWp.xz-uP.xz),yb=(vWp.y-uP.y)/max(6.0,r*0.045);float ht=max(0.0,1.0-yb*yb)*smoothstep(0.0,0.08,pa)*exp(-pa*3.4)*min(1.0,sqrt(240.0/r))*uSoft;l+=ht*vec3(0.30,0.105,0.040)*(0.10+0.9*(1.0-oa)+0.5*rim);
  l=aces(l);float f=1.0-exp(-r*0.0);gl_FragColor=vec4(l,1.0);`).replace('#include <tonemapping_fragment>','').replace('#include <fog_fragment>','');};
  m.customProgramCacheKey=function(){return 'slag';};m.needsUpdate=true;}
window.MOONBEAT={
  U:U,CREEP:CREEP,get parts(){return {sky:SKY,ash:ASH};},
  begin:function(o){O=o;if(!o.renderer.capabilities.isWebGL2)return;const warn=function(e){try{console.warn('pulsar',e);}catch(_){}};
    const go=function(){if(o.busy()){setTimeout(go,300);return;}try{build();}catch(e){warn(e);}};setTimeout(go,0);
    const put=function(){if(window.MOONMACHINES&&!window.MOONMACHINES.stonesReady){setTimeout(put,200);return;}try{if(o.stone)iron(o.stone);}catch(e){warn(e);}};put();},
  frame:function(s,cam){if(!SKY)return;const now=performance.now()/1000,dt=T0?Math.min(0.1,now-T0):0;T0=now;U.uT.value=now%3600;
    if(O.bay&&O.bay()){RUN=0;GONE+=CREEP*dt;}else RUN=Math.min(1,RUN+dt/2.5);U.uK.value=RUN*RUN*(3-2*RUN);U.uS.value=(s+GONE)%72000;U.uTh.value=O.th()%TAU;U.uCam.value.copy(cam.position);const p=O.star();U.uP.value.set(p[0],p[1],-(p[2]-s));
    (O.plain||[]).forEach(function(q){q.visible=false;});const D=Math.max(R0*1.1,U.uP.value.distanceTo(cam.position));
    // how much of its light there is where you are. a true star would fall off far faster than this
    const E=0.34+0.90*Math.pow(R0*2.2/(D+R0*1.2),0.62);U.uE.value=E;const me=O.me?O.me():null;if(me)U.uMe.value.set(me.x,me.y,me.z);
    if(O.dim)O.dim(E,U.uP.value,D);
  }
};
})();
