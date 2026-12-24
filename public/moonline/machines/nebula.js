/* MOONLINE: the Boomerang, for Still.
   A dying star is throwing itself off. The gas has spread so fast for so long that it has cooled to one degree, and it is the coldest natural place known.
   It is shaped like an hourglass, with a thick belt of dust round the middle that hides the star. The two bulbs are lit only by light that got out
   through the ends and was scattered on the way. You go down the inside of one of them, through the belt, to the star.
   Before that there is only the dark patch: the one that has been in every sky.
   Drawing only: nothing here is known to the crossing, and nothing here draws from its numbers. If anything fails, the plain sky stays.
   A rule: never ask how fast a thing is changing from inside a branch. some phones answer nonsense. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const V3=THREE.Vector3,NA=LO?700:1700,NL=LO?6:10,NS=LO?4:6,GAP=430,OUTF=328,SA=22500;
const v=function(){return {value:new V3()};},f1=function(x){return {value:x||0};};
const U={tD:{value:null},uT:f1(),uS:f1(),uCam:v(),uMe:v(),uSd:v(),uDist:f1(1),uStars:f1(1),uHole:f1(0),uLobe:f1(0),uLobeC:v(),uDim:f1(1),uDustC:v(),uDustT:v(),uStarC:v(),uStarR:f1(0.004),uGlare:f1(0),uE:f1(1),uEc:v(),uAmb:v(),uWarm:f1(0),
  uLa:{value:[]},uLb:{value:[]}};
for(let i=0;i<10;i++){U.uLa.value.push(new THREE.Vector4());U.uLb.value.push(new THREE.Vector4());}
let O=null,SKY=null,MOTE=null,TAIL=null,TAILG=null,drift=0,last=0;
// place by place. [stars, hole, lobe, dust cover, dust light, dust dark, star glare, E, warm] ; between places it is eased
const LOOK=[
 [0,     1.00,0.62,0.00,0.00,0.00,0.0, 0.00,0.10,0.00],
 [1500,  0.92,1.00,0.02,0.00,0.05,0.5, 0.00,0.10,0.00],
 [2900,  0.42,1.60,0.08,0.36,0.09,0.7, 0.00,0.10,0.00],
 [5200,  0.18,1.90,0.15,0.44,0.15,0.9, 0.00,0.12,0.00],
 [8000,  0.05,2.00,0.27,0.48,0.20,1.0, 0.00,0.15,0.00],
 [11200, 0.02,0.00,0.80,0.26,0.30,0.7, 0.12,0.26,0.02],
 [14400, 0.00,0.00,0.95,0.36,0.34,0.8, 0.15,0.30,0.08],
 [16000, 0.00,0.00,0.40,0.66,0.27,1.4, 0.07,0.20,0.55],
 [18200, 0.00,0.00,0.15,0.72,0.42,1.6, 0.14,0.26,0.90],
 [19500, 0.00,0.00,0.12,0.58,0.72,1.1, 0.42,0.52,1.00],
 [20600, 0.02,0.00,0.10,0.30,0.95,0.6, 0.90,1.00,1.00],
 [22000, 0.05,0.00,0.08,0.12,0.95,0.3, 1.00,1.15,1.00]];
const D=new Float32Array(10);
function look(s){let i=0;while(i<LOOK.length-2&&s>LOOK[i+1][0])i++;const a=LOOK[i],b=LOOK[i+1];let k=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));k=k*k*(3-2*k);for(let j=1;j<10;j++)D[j]=a[j]+(b[j]-a[j])*k;}
const ss=function(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
float h3(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1.0,0.0,0.0)),f.x),mix(h3(i+vec3(0.0,1.0,0.0)),h3(i+vec3(1.0,1.0,0.0)),f.x),f.y),mix(mix(h3(i+vec3(0.0,0.0,1.0)),h3(i+vec3(1.0,0.0,1.0)),f.x),mix(h3(i+vec3(0.0,1.0,1.0)),h3(i+vec3(1.0)),f.x),f.y),f.z);}
vec3 aces(vec3 c){c*=0.98/0.6;const mat3 a=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);const mat3 b=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
  c=a*c;c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081);return clamp(b*c,0.0,1.0);}
`;
const LIT='uniform vec3 uCam,uMe,uSd,uEc,uAmb;uniform float uT,uS,uE,uWarm;\n';
const SKY_FS='precision highp sampler2D;\n'+NOISE+`varying vec3 vD;uniform sampler2D tD;uniform vec3 uCam,uSd,uLobeC,uDustC,uDustT,uStarC;uniform float uT,uS,uDist,uStars,uHole,uLobe,uDim,uStarR,uGlare,uWarm;uniform vec4 uLa[NL];uniform vec4 uLb[NL];
float PX=0.001;      // how wide a pixel is, as an angle. asked once, at the top
float stars(vec3 d,float n,float th){vec3 a=abs(d);vec2 q;float f;if(a.x>a.y&&a.x>a.z){q=d.yz/a.x;f=d.x>0.0?0.0:1.0;}else if(a.y>a.z){q=d.xz/a.y;f=d.y>0.0?2.0:3.0;}else{q=d.xy/a.z;f=d.z>0.0?4.0:5.0;}
  q=(q*0.5+0.5)*n;vec2 i=floor(q)+f*71.0;float r=h2(i);if(r<th)return 0.0;vec2 o=vec2(h2(i+3.7),h2(i+9.1))*0.6+0.2;float w=max(0.05,PX*n*0.60);float e=length(fract(q)-o);return exp(-e*e/(w*w)*1.4)*pow((r-th)/(1.0-th),3.0);}
vec3 tx(vec2 u,float g){g=clamp(g,0.0,0.2);return textureGrad(tD,u,vec2(g,0.0),vec2(0.0,g)).rgb;}
void main(){vec3 d=normalize(vD);PX=clamp(max(length(dFdx(d)),length(dFdy(d))),0.0002,0.02);
  float cs=dot(d,uSd),an=acos(clamp(cs,-1.0,1.0));vec3 c=vec3(0.0),T=vec3(1.0);
  // from the outside: the sky has a glow of its own, left over from the beginning. what is ahead is colder than that, so it is a hole in it
  if(uStars>0.002){float bd=dot(d,normalize(vec3(0.60,0.80,0.055))),band=exp(-15.0*bd*bd);vec3 p=d*3.1+11.0;float a=n3(p)*0.5+n3(p*2.3+1.7)*0.27+n3(p*5.1+3.1)*0.15+n3(p*11.0)*0.08;float q=n3(d*7.0+3.0)*0.5+n3(d*17.0)*0.3+n3(d*39.0)*0.13+n3(d*90.0)*0.07;
    float lane=smoothstep(0.40,0.60,a+abs(bd+0.02)*1.5);
    c=vec3(0.0078,0.0082,0.0102)+vec3(0.94,0.96,1.0)*(stars(d,64.0,0.90)*1.25+stars(d,170.0,0.86)*0.60*(0.8+1.5*band*lane)+stars(d,390.0,0.80)*0.42*band*(0.15+lane))+vec3(0.088,0.083,0.086)*band*(0.06+0.94*lane)*(0.12+3.3*q*q*q)*1.15;
    vec3 rt=normalize(vec3(uSd.z,0.0,-uSd.x)),up=cross(uSd,rt)*-1.0;vec2 e=vec2(dot(d,rt),dot(d,up))/max(0.05,cs);float az=atan(e.y,e.x);float bow=length(e*vec2(0.62,1.0))/(0.10*uHole*(0.75+0.5*abs(cos(az))));       // two bulbs and a waist
    float rag=(n3(vec3(e*9.0/uHole,2.0))-0.5)*0.55+(n3(vec3(e*26.0/uHole,5.0))-0.5)*0.22;float hole=uHole>0.01?smoothstep(1.28,0.72,bow+rag)*smoothstep(-0.1,0.3,cs):0.0;
    c*=mix(1.0,mix(0.035,1.0,smoothstep(1.4,2.6,uHole)*0.0),hole);c*=uStars;}
  // the star. through that much dust it is a red coal. then it is the only warm thing there is
  {float r=an/uStarR;float disc=1.0-smoothstep(1.0-PX/uStarR,1.0+PX/uStarR,r);c+=uStarC*(disc*(2.2+1.6*sqrt(max(0.0,1.0-r*r)))*smoothstep(0.16,0.42,uGlare)+uGlare*(0.55/(1.0+r*r*0.55)+0.060/(1.0+an*an*260.0)+0.060*exp(-an*5.5)));}
  // the glass of the hourglass: skins of dust, one inside another, seen from within. lit from the narrow end, so everything runs toward the star
  if(uLobe>0.002){vec3 sum=vec3(0.0);
    for(int i=0;i<NSH;i++){float fi=float(i);float m=0.050*pow(1.62,fi);                                // how wide it opens
      float a0=m*(uDist+900.0),k=-m;vec2 o=uCam.xy*0.6,dd=d.xy;float dz=-d.z;                        // radius now, and how it narrows ahead
      float A=dot(dd,dd)-k*k*dz*dz,B=dot(o,dd)-a0*k*dz,C=dot(o,o)-a0*a0;float q=B*B-A*C;if(q<0.0)continue;q=sqrt(q);
      float t1=(-B+q)/A,t2=(-B-q)/A;float t=t1>0.0?t1:1e9;if(t2>0.0&&t2<t)t=t2;if(t>30000.0)continue;
      vec2 h=o+dd*t;float ra=length(h),ds=uDist-dz*t;if(ds<40.0||ra<1.0)continue;
      vec3 n=normalize(vec3(h/ra,-m));float nd=max(0.10,abs(dot(n,d)));float ph=atan(h.y,h.x)/6.2831853+fi*0.37;
      float al=log2(ds+400.0)*0.55-(uT*OUTF/(ds+400.0))*0.793*0.55;float per=2.0+fi;float g=t*PX/ra*per*0.16*min(3.0,1.0/nd);
      vec3 x=tx(vec2(ph*per,al*(0.42+0.07*fi)+fi*0.31),g),y=tx(vec2(ph*1.0+0.2,al*0.45+fi*0.47),g*0.5);
      float ray=0.35+1.5*pow(n3(vec3(h/ra*(1.7+fi*0.8),fi*7.0)),2.0);                              // holes in the belt: light gets out of them in shafts
      float den=pow(x.g,2.2)*0.80+0.14+0.75*pow(y.r,1.6);float path=min(3.4,1.0/nd);
      float li=exp(-ds*0.00009)*(0.40+1.1*pow(max(0.0,cs),5.0))*smoothstep(250.0,4200.0,ds);
      sum+=mix(uLobeC,uStarC*0.8,uWarm*0.5*exp(-ds*0.0004))*den*ray*path*li*(0.052-0.0035*fi);}
    c+=sum*uLobe;}
  // and dust, torn off in sheets, coming the other way at 164 kilometres a second
  for(int i=0;i<NL;i++){vec4 L=uLa[i],K=uLb[i];if(L.w<0.004||d.z>-0.03)continue;float t=L.x/(-d.z);vec2 q=(uCam.xy+d.xy*t);float ca=K.x,sa=K.y;vec2 u=mat2(ca,-sa,sa,ca)*q*L.y+vec2(L.z,L.z*1.7);float g=t*PX*L.y/max(0.25,-d.z);
      vec3 a=tx(u,g),b=tx(u*3.7+0.3,g*3.7);float e=a.r*0.86+b.r*0.12+(b.b-0.5)*0.05;
      float hub=smoothstep(60.0,430.0,length(q-uCam.xy*0.2))*0.10;                                       // you find the way through
      float de=smoothstep(K.z-hub,K.z+0.66-hub,e);float tau=de*de*4.2;float al=(1.0-exp(-tau*1.15))*L.w;if(al<0.002)continue;
      float thin=(1.0-exp(-tau*1.6))*exp(-tau*0.62)*1.05;float fwd=0.10+1.25*pow(max(0.0,cs),9.0)+2.2*pow(max(0.0,cs),70.0);
      vec3 lit=uDustC*thin*fwd*(0.75+0.5*b.r)+uDustT*(0.55+0.7*b.r)*(1.0-0.55*de);
      c=c*(1.0-al*vec3(0.90,0.965,1.0))+lit*al;}
  c=aces(c*uDim);c+=(h2(gl_FragCoord.xy+fract(uT)*61.0)-0.5)/255.0;gl_FragColor=vec4(max(c,0.0),1.0);}`;
// what is loose in it: grains of frozen gas, each a line as long as the shutter was open
const MO_VS=LIT+`attribute vec4 g;varying vec3 vC;
void main(){vec3 w=vec3(g.x*95.0+uCam.x*0.7,g.y*62.0+uCam.y*0.7,0.0);float z=mod(g.z*680.0+uS+uT*328.0,680.0);w.z=uCam.z+16.0-680.0+z;w.z-=g.w*(5.0+6.0*fract(g.x*31.0));float dl=length(w-uCam);
  float f=pow(max(0.0,dot(normalize(w-uCam),uSd)),6.0);vC=(uEc*uE*(0.10+0.9*f)+uAmb*1.6)*smoothstep(680.0,380.0,dl)*smoothstep(4.0,24.0,dl)*(1.0-g.w)*(0.25+0.75*fract(g.x*57.0))*0.62;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}`;
const MO_FS='varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.0);}';
// each knot has a tail, blown off it, away from the star. so you meet the tail first
const TA_VS=LIT+`attribute vec4 at;varying vec3 vP;varying vec3 vW;varying float vS;
void main(){vP=position;vS=at.w;float r=(0.55+2.1*pow(position.z,0.8));vec3 w=at.xyz;w.xy+=position.xy*r*abs(at.w);w.z+=position.z*abs(at.w)*17.0-abs(at.w)*0.5;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);if(at.w<=0.0)gl_Position=vec4(2.0,2.0,2.0,1.0);}`;
const TA_FS=NOISE+LIT+`varying vec3 vP;varying vec3 vW;varying float vS;
void main(){float t=vP.z,a=atan(vP.y,vP.x);vec3 V=normalize(vW-uCam);vec3 n=normalize(vec3(vP.xy,-0.12));float e=abs(dot(n,V));float th=n3(vec3(cos(a)*3.4+vS*9.0,sin(a)*3.4,t*2.2-uT*1.7))*0.65+n3(vec3(cos(a)*9.0,sin(a)*9.0+vS*5.0,t*4.0-uT*2.6))*0.35;
  float den=pow(th,2.2)*(1.0-t)*(1.0-t)*smoothstep(0.0,0.10,t+0.03)*(0.35+0.65*e);float dl=length(vW-uCam);float f=pow(max(0.0,dot(V,uSd)),5.0);
  gl_FragColor=vec4((uEc*uE*(0.14+1.0*f)+uAmb*2.6)*den*2.3*smoothstep(8.0,46.0,dl)*smoothstep(1300.0,800.0,dl),1.0);}`;
function build(){const o=O;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const iv={value:new THREE.Matrix4()},pv=new THREE.Matrix4();
  SKY=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uIV:iv},U),depthWrite:false,vertexShader:'uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',fragmentShader:'#define NL '+NL+'\n#define NSH '+NS+'\n#define OUTF '+OUTF+'.0\n'+SKY_FS,extensions:{derivatives:true}}));
  SKY.frustumCulled=false;SKY.renderOrder=-40;SKY.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};o.scene.add(SKY);
  const a=new Float32Array(NA*8),R=Math.random;for(let i=0;i<NA;i++){const x=R()*2-1,y=R()*2-1,z=R();for(let k=0;k<2;k++){const j=i*8+k*4;a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=k;}}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NA*6),3));q.setAttribute('g',new THREE.BufferAttribute(a,4));
  MOTE=new THREE.LineSegments(q,new THREE.ShaderMaterial({uniforms:U,vertexShader:MO_VS,fragmentShader:MO_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));MOTE.frustumCulled=false;MOTE.renderOrder=2;o.scene.add(MOTE);
  if(o.knots){const c=new THREE.CylinderGeometry(1,1,1,LO?14:22,LO?5:8,true);c.rotateX(Math.PI/2);c.translate(0,0,0.5);TAILG=new THREE.InstancedBufferGeometry();TAILG.index=c.index;TAILG.setAttribute('position',c.attributes.position);
    TAILG.setAttribute('at',new THREE.InstancedBufferAttribute(new Float32Array(48*4),4));TAILG.instanceCount=0;
    TAIL=new THREE.Mesh(TAILG,new THREE.ShaderMaterial({uniforms:U,vertexShader:TA_VS,fragmentShader:TA_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));TAIL.frustumCulled=false;TAIL.renderOrder=3;o.scene.add(TAIL);}
  (o.plain||[]).forEach(function(q){q.visible=false;});window.MOONCOLD.ready=true;}
// a knot: dust, and gas frozen onto dust. dark where it is thick, and it lets a little light through where it is not
function knot(m){m.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n  vWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=NOISE+LIT+'varying vec3 vWp;\n'+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`vec3 nw=normalize((vec4(normal,0.0)*viewMatrix).xyz);float oa=1.0;
#ifdef USE_AOMAP
  oa=texture2D(aoMap,vUv2).r;
#endif
  vec3 V=normalize(uCam-vWp),al=diffuseColor.rgb;float ice=smoothstep(0.25,0.70,dot(al,vec3(0.33)));al=mix(al*0.75,al*vec3(0.92,0.97,1.03),ice);
  float nl=dot(nw,uSd),nv=max(0.0,dot(nw,V)),back=max(0.0,-dot(V,uSd));float rim=pow(1.0-nv,2.6);
  vec3 l=uEc*uE*(al*max(0.0,nl*0.85+0.15)*2.6*(0.4+0.6*oa)+(0.10+0.75*ice)*al*rim*pow(back,2.0)*4.2+al*(1.0-oa)*back*0.8);
  l+=al*uAmb*(0.64+0.36*nw.y)*(0.50+0.50*oa)*21.0+(al+0.05)*uAmb*rim*10.0;
  vec3 m=uMe-vWp;float rm=length(m);l+=al*oa*max(0.0,dot(nw,m/rm)*0.8+0.2)*vec3(1.0,0.93,0.84)*1.5/(1.0+rm*rm*0.00016);                             // and your own lamp
  l=aces(l);gl_FragColor=vec4(l,1.0);`).replace('#include <tonemapping_fragment>','').replace('#include <fog_fragment>','');};
  m.customProgramCacheKey=function(){return 'knot';};m.needsUpdate=true;}
const PAL={cold:[0.72,0.82,1.0],dusk:[0.92,0.44,0.23],sun:[1.0,0.79,0.58]},hs=function(n){const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
window.MOONCOLD={
  U:U,LOOK:LOOK,dir:new V3(0,0.037,-1).normalize(),col:new V3(0.1,0.1,0.1),get parts(){return {sky:SKY,mote:MOTE,tail:TAIL};},
  begin:function(o){O=o;if(!o.renderer.capabilities.isWebGL2)return;const warn=function(e){try{console.warn('nebula',e);}catch(_){}};U.uSd.value.copy(this.dir);
    new THREE.TextureLoader().load(BASE+'dust'+(LO?'-1k':'')+'.webp?v=1',function(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=1;U.tD.value=t;const go=function(){if(o.busy()){setTimeout(go,300);return;}try{o.renderer.initTexture(t);build();}catch(e){warn(e);}};go();},undefined,warn);
    const put=function(){if(window.MOONMACHINES&&!window.MOONMACHINES.stonesReady){setTimeout(put,200);return;}try{if(o.stone)knot(o.stone);}catch(e){warn(e);}};put();},
  frame:function(s,cam){if(!SKY)return;const now=performance.now()/1000,dt=Math.min(0.05,Math.max(0,now-last));last=now;if(!O.held||!O.held())drift+=dt;U.uT.value=drift%7200;U.uS.value=s%68000;U.uCam.value.copy(cam.position);(O.plain||[]).forEach(function(q){q.visible=false;});
    const q=Math.max(0,s);look(q);const dist=Math.max(420,SA-q),w=D[9],nk=ss(9000,0,dist);U.uDist.value=dist;
    U.uStars.value=D[1];U.uHole.value=D[2];U.uLobe.value=D[3]*1.25;U.uWarm.value=w;U.uStarR.value=0.0034+0.0165*nk*nk;U.uGlare.value=D[7]*1.15;
    const near=ss(18600,20700,q),C=PAL.cold,Q=PAL.dusk,S=PAL.sun,mx=function(o,a,b,k,m){o.set((a[0]+(b[0]-a[0])*k)*m,(a[1]+(b[1]-a[1])*k)*m,(a[2]+(b[2]-a[2])*k)*m);};
    mx(U.uStarC.value,Q,S,near,1.0+0.6*near);if(q<15000)mx(U.uStarC.value,[0.80,0.86,1.0],Q,ss(12500,16000,q),1.0);
    U.uLobeC.value.set(0.70,0.81,1.0);
    const light=[C[0]+(Q[0]-C[0])*w,C[1]+(Q[1]-C[1])*w,C[2]+(Q[2]-C[2])*w];for(let k=0;k<3;k++)light[k]+=(S[k]-light[k])*near;
    U.uDustC.value.set(light[0],light[1],light[2]).multiplyScalar(D[5]*0.62);U.uDustT.value.set(0.0090+0.013*w,0.0110+0.003*w,0.0150-0.006*w).multiplyScalar(D[6]*(0.6+0.6*D[3]));
    U.uEc.value.set(light[0],light[1],light[2]);U.uE.value=D[8]*1.35;this.col.set(light[0],light[1],light[2]).multiplyScalar(D[8]*1.15);U.uAmb.value.set(0.050+0.022*D[3]+0.020*w,0.058+0.030*D[3]+0.004*w,0.074+0.040*D[3]-0.014*w).multiplyScalar(0.55+0.45*D[3]);
    // the sheets: they stand where they are in a gas that is coming at you
    const at=q+drift*OUTF*0.55,first=Math.ceil((at+26)/GAP);
    for(let i=0;i<NL;i++){const n=first+(NL-1-i),z=n*GAP+(hs(n)-0.5)*GAP*0.5-at,a=U.uLa.value[i],b=U.uLb.value[i],where=q+z;const cov=D[4],h=hs(n+0.37),th=hs(n+5.1)*6.283;
      const show=cov>0.004?ss(NL*GAP,NL*GAP*0.62,z)*ss(18,150,z)*ss(0.0,0.06,cov)*(where>21300?Math.max(0,1-(where-21300)/900):1)*(where<1500?0:1):0;
      a.set(Math.max(4,z),(0.00019+0.00015*h),hs(n+2.2)*3.0,show*(0.72+0.28*w));b.set(Math.cos(th),Math.sin(th),0.98-cov*0.86+(h-0.5)*0.16,0);}
    if(TAIL){const L=O.knots(),A=TAILG.attributes.at,P=A.array;let n=0;for(let i=0;i<L.length&&n<48;i++){const k=L[i];if(!k.mesh.visible)continue;const p=k.mesh.position;P[n*4]=p.x;P[n*4+1]=p.y;P[n*4+2]=p.z;P[n*4+3]=k.r||1;n++;}A.needsUpdate=true;TAILG.instanceCount=n;TAIL.visible=n>0;}
    const me=O.me?O.me():null;if(me)U.uMe.value.set(me.x,me.y,me.z);
    if(O.dim)O.dim(D[8],light,this.dir,D);
  }
};
})();
