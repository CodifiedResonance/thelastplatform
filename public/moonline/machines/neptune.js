/* MOONLINE: Neptune, for Fathom.
   You go in head first, so straight ahead is straight down, and the Sun, what there is of it out here, is directly behind you. That gives you one companion:
   your own shadow, going down ahead of you on the tops of the clouds with a faint ring of colour round it. The ring is called a glory. It goes with the light.
   After that there is your lamp. Sometimes, a long way off, lightning goes through a cloud without a sound and you see how big the place is.
   Then heat, from underneath. The clouds were marched through properly, so that light goes in and comes back out. Drawing only: nothing here is known to the
   crossing, and nothing here draws from its numbers. If anything fails, the plain sky stays.
   A rule: never ask how fast a thing is changing from inside a branch. some phones answer nonsense. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const V='1',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const CALM=(function(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const V3=THREE.Vector3,V4=THREE.Vector4,NL=LO?9:13,REACH=1750;
const v=function(){return {value:new V3()};},f1=function(x){return {value:x||0};},arr=function(n){const a=[];for(let i=0;i<n;i++)a.push(new V4(0,0,0,0));return {value:a};};
const AS=new V3(0.150,0.085,-1).normalize();         // where the Sun is not: the way your shadow falls
const U={uT:f1(),uS:f1(),uCam:v(),uDn:v(),uSd:v(),uUp:v(),uSl:f1(1),uDen:f1(.001),uGl:f1(1),uLamp:f1(),uEmb:f1(),uA:{value:AS},uMe:v(),uR:f1(2),uKi:f1(0),uRo:f1(0),uBolt:{value:new V4(0,0,-900,0)},uStar:f1(),uL1:arr(NL),uL2:arr(NL),uL3:arr(NL),uEye:v(),tN:{value:null}};
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
`;
// what is there when there is no cloud: down, along, or back up the way you came
const AIR=`
uniform vec3 uCam,uDn,uSd,uUp,uA,uMe;uniform float uT,uS,uSl,uDen,uLamp,uEmb;uniform vec4 uBolt;
vec3 air(vec3 d){float k=-d.z;return k>0.0?mix(uSd,uDn,pow(k,uEmb>0.5?9.0:5.0)):mix(uSd,uUp,pow(-k,1.6));}
vec3 lampc(float r){return vec3(0.92,0.96,1.0)*uLamp/(1.0+r*r*0.00016);}
`;
const TM=`
vec3 aces(vec3 c){c*=0.98/0.6;const mat3 a=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);const mat3 b=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
  c=a*c;c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081);return clamp(b*c,0.0,1.0);}
`;
const SKY_FS=NOISE+AIR+`uniform sampler2D tN;uniform float uGl,uStar,uR,uKi,uRo;uniform vec4 uL1[NL],uL2[NL],uL3[NL];uniform vec3 uEye;varying vec3 vD;
// the shape of each machine from behind, for its shadow. less than nought is inside
float bx(vec2 p,vec2 c,vec2 b){vec2 q=abs(p-c)-b;return max(q.x,q.y);}
float shape(vec2 p){float cs=cos(uRo),sn=sin(uRo);p=mat2(cs,-sn,sn,cs)*p;p.x=abs(p.x);
  if(uKi<0.5)return min(min(length(p)-0.50,length(p-vec2(1.02,-0.04))-0.27),min(bx(p,vec2(0.65,-0.02),vec2(0.72,0.055)),bx(p,vec2(0.0,0.62),vec2(0.045,0.36))));
  if(uKi<1.5)return min(min(abs(length(p)-0.72)-0.12,length(p-vec2(1.42,0.0))-0.24),min(bx(p,vec2(0.8,0.0),vec2(0.75,0.05)),length(p)-0.24));
  if(uKi<2.5)return min(min(bx(p,vec2(0.0,0.62),vec2(1.45,0.62)),length(p+vec2(0.0,0.22))-0.27),bx(p,vec2(0.0,0.4),vec2(0.04,1.15)));
  return min(min(abs(length(p)-1.12)-0.13,length(p)-0.36),min(bx(p,vec2(0.6,0.0),vec2(0.55,0.045)),bx(p,vec2(0.0,0.0),vec2(0.045,1.1))));}
void main(){vec3 d=normalize(vD);float PX=clamp(max(length(dFdx(d)),length(dFdy(d))),0.0002,0.02);vec3 c=vec3(0.0),base=air(d);float T=1.0,last=0.0;
  float th=acos(clamp(dot(d,uA),-1.0,1.0));
  // the glory: light turned right round inside the droplets and sent back the way it came
  vec3 ring=vec3(1.0,0.97,0.92)*0.55*exp(-th*th/0.0020)+vec3(1.0,0.62,0.46)*0.42*exp(-pow((th-0.066)/0.0125,2.0))+vec3(0.60,0.86,0.70)*0.22*exp(-pow((th-0.092)/0.014,2.0))+vec3(0.46,0.62,1.0)*0.26*exp(-pow((th-0.116)/0.016,2.0))+vec3(1.0,0.70,0.58)*0.13*exp(-pow((th-0.152)/0.017,2.0))+vec3(0.55,0.68,1.0)*0.08*exp(-pow((th-0.196)/0.022,2.0));
  if(d.z<-0.03){float iz=1.0/(-d.z);
    for(int i=0;i<NL;i++){float z=uL1[i].x;if(z<=1.0)continue;float dist=z*iz;vec2 p=uCam.xy+d.xy*dist;
      float tr=exp(-uDen*max(0.0,dist-last));c+=T*(1.0-tr)*base;T*=tr;last=dist;if(T<0.015)break;
      float hole=1.0,rim=0.0;vec2 q=p;
      if(uL3[i].x>0.0){q=p-uEye.xy;float r=length(q),R=uL3[i].x,sp=uL3[i].y+uL2[i].z*uEye.z*0.85*log(max(0.06,r/R));float cs=cos(sp),sn=sin(sp);q=mat2(cs,-sn,sn,cs)*q;float e=r/R+(n2(q*3.2/R+uL3[i].y)-0.5)*0.55;hole=smoothstep(0.82,1.30,e);rim=exp(-pow((e-1.42)/0.34,2.0));}
      float sc=uL2[i].x;vec2 uv=vec2(q.x*uL2[i].y,q.y)/sc+uL1[i].yz;float g=PX*dist/sc*1.1;vec3 t=textureGrad(tN,uv,vec2(g*uL2[i].y,0.0),vec2(0.0,g)).rgb;
      float cv=uL1[i].w,a,L;
      if(uL2[i].w<0.5){float nk=1.0-smoothstep(160.0,620.0,z);if(nk>0.0){vec3 f=textureGrad(tN,uv*5.3+0.31,vec2(g*5.3,0.0),vec2(0.0,g*5.3)).rgb;t.r+=(f.r-0.5)*0.26*nk;t.g+=(f.g-0.62)*0.50*nk;}a=smoothstep(0.93-cv,1.20-cv+uEmb*0.42,t.r+rim*0.25);L=0.40+0.75*t.g;}
      else{a=t.b*cv;a=clamp(a*1.25,0.0,0.94);L=0.80+0.25*t.b;}
      a*=hole*smoothstep(6.0,uL2[i].w<0.5?95.0:150.0,z);if(a<0.004)continue;
      vec3 col=vec3(0.80,0.88,0.92)*L*uL3[i].w*uSl*(1.0+rim*0.9);
      // you, on it
      float zc=z-uCam.z;if(uGl>0.004&&zc>2.0){vec2 s=p-(uMe.xy+uA.xy/(-uA.z)*zc);float w=0.05+zc*0.0012,e=dot(s,s)<uR*uR*9.0?shape(s/uR):9.0;col*=1.0-uGl*0.86*(1.0-smoothstep(-w,w,e));col+=col*ring*uGl*1.15*(uL2[i].w<0.5?1.0:0.7);}
      col+=air(d)*0.55*(1.0-uEmb*0.55);
      col+=lampc(dist)*L*0.42*exp(-dot(p-uMe.xy,p-uMe.xy)/(900.0+zc*zc*0.10))*vec3(0.80,0.86,0.92);
      if(uBolt.w>0.001){vec2 b=p-uBolt.xy;float bz=z+uBolt.z;col+=vec3(0.62,0.68,0.86)*uBolt.w*(0.06+1.55*L*L*L)*(2.1*exp(-dot(b,b)/110000.0-bz*bz/150000.0)+0.62*exp(-dot(b,b)/900000.0-bz*bz/900000.0))*(bz<0.0?0.60:1.0);}
      col*=1.0-uEmb*0.62*a;
      c+=T*a*col;T*=1.0-a;if(T<0.015)break;}
    float far=max(0.0,2400.0-last);float tr=exp(-uDen*far);
    if(uBolt.w>0.001){vec2 b=uCam.xy+d.xy*(-uBolt.z)*iz-uBolt.xy;c+=T*vec3(0.42,0.48,0.70)*uBolt.w*(0.55*exp(-dot(b,b)/60000.0)+0.16*exp(-dot(b,b)/700000.0));}
    c+=T*base;
    // with nothing to fall on, it is only a colour in the haze
    c+=T*base*ring*uGl*0.32;
  }else c=base;
  if(d.z>-0.25&&uStar>0.004){float k=uStar*smoothstep(-0.02,0.22,d.z);vec3 a=abs(d);vec2 q;float f;if(a.x>a.y&&a.x>a.z){q=d.yz/a.x;f=d.x>0.0?0.0:1.0;}else if(a.y>a.z){q=d.xz/a.y;f=d.y>0.0?2.0:3.0;}else{q=d.xy/a.z;f=4.0;}
    q=(q*0.5+0.5)*90.0;vec2 i=floor(q)+f*71.0;float r=h2(i),w=max(0.06,PX*55.0);vec2 o=vec2(h2(i+3.7),h2(i+9.1))*0.6+0.2;float e=length(fract(q)-o);c+=k*step(0.90,r)*exp(-e*e/(w*w)*1.4)*pow(max(0.0,r-0.90)*10.0,3.0)*vec3(0.95,0.97,1.0);}
  // the Sun, from thirty times as far: a star you can just about not look at. and further down, a place where it was
  {float m=acos(clamp(-dot(d,uA),-1.0,1.0));c+=uUp*(1.6*exp(-m*9.0)+0.7*exp(-m*2.6));c+=vec3(1.0,0.98,0.94)*min(1.0,uSl)*(4.0*exp(-m*m/0.0000050)+0.5*exp(-m*70.0))*step(0.35,uSl);}
  // your lamp, going down ahead of you into it
  if(uLamp>0.004&&d.z<-0.05){float l=0.0,zz=5.0,sp=5.0;for(int k=0;k<7;k++){float t=(zz+uCam.z)/(-d.z);vec2 b=uCam.xy+d.xy*t-uMe.xy;float w=1.5+zz*0.17;float n=0.45+1.5*n2(vec2(b.x*0.16+zz*0.05,b.y*0.16-(zz+uS)*0.03)+float(k)*3.1)*n2(vec2(b.y*0.05,(zz+uS)*0.011)+7.0)*1.6;
      l+=sp*n*exp(-dot(b,b)/(w*w))/(w*w+6.0)*exp(-zz*0.0055);sp*=1.62;zz+=sp;}
    c+=vec3(0.52,0.60,0.66)*uLamp*min(0.40,l*0.115);}
  c+=(h2(gl_FragCoord.xy+fract(uT)*61.0)-0.5)*1.35/255.0;gl_FragColor=vec4(max(c,0.0),1.0);}`;
let O=null,SKY=null,HEAD='',LAY=[],T0=performance.now(),BO={t:-1,next:3,n:0},WISP=null;
const hs=function(n){const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s);},ss=function(a,b,x){const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
// every layer of cloud there is, top to bottom. {s, kind (0 heaped, 1 combed), cover, scale, stretch, hole, how bright, how it hangs together with its neighbours}
function lay(){const L=[],add=function(s,k,c,sc,st,hole,b,id){L.push({s:s,k:k,c:c,sc:sc,st:st,h:hole||0,b:b,ox:hs(id),oy:hs(id+0.5)});};
  let id=1;const deck=function(s,c,sc,b,hole,gap){id++;for(let j=0;j<4;j++)add(s+j*(gap||12),0,c+[0,.22,.42,.75][j],sc,1,hole?hole*(1-j*0.035):0,b*[1,.90,.80,.70][j],id);};
  for(let s=420;s<2700;s+=250){id++;add(s+hs(id+9)*90,1,0.42+0.45*hs(id+3),1500+900*hs(id+4),0.42,0,0.62,id);}
  deck(2790,0.50,820,0.72);
  for(let s=3020;s<9050;s+=165){id++;const q=hs(id+3);if(id%6===0)deck(s,0.18+0.20*q,640+300*hs(id+7),0.66,0,8);else add(s+hs(id+9)*50,1,0.55+0.60*q,1000+1100*hs(id+4),0.36+0.25*hs(id+5),0,0.72,id);}
  deck(9190,0.72,900,0.66,205);
  for(let s=9330;s<12650;s+=128){id++;const k=(s-9330)/3300;if(id%3===0)add(s,1,0.75,700,0.55,185-125*k,0.60,id);else add(s,0,0.62+0.25*hs(id+3),620+260*hs(id+4),1,190-132*k,0.55,id);}
  deck(12790,0.80,900,0.50,0);
  for(let s=13050;s<16100;s+=250){id++;add(s,0,0.50+0.24*hs(id+3),1500+900*hs(id+4),1,330+230*hs(id+6),0.6,id);}
  for(let s=16250;s<29000;s+=215){id++;add(s,0,0.24+0.26*hs(id+3),880+620*hs(id+4),0.8,s<21000?0:240,0.6,id);}
  L.sort(function(a,b){return a.s-b.s;});return L;}
// how it is, by how far down: straight down, along, back up (as seen), sunlight, thickness, your shadow, lamp, stars, heat from below
const DOWN=[
 [0,     .044,.108,.158, .125,.225,.285, .110,.190,.235, 1.00,.00080,0.95,0.0, .55,0],
 [1800,  .056,.132,.188, .150,.255,.318, .220,.330,.380, 1.00,.00090,1.00,0.0, .10,0],
 [2800,  .080,.168,.225, .180,.292,.350, .285,.395,.445, 0.98,.00120,1.00,0.0, 0,0],
 [4200,  .046,.115,.172, .130,.232,.300, .245,.355,.410, 0.90,.00095,0.95,0.0, 0,0],
 [6600,  .026,.074,.120, .086,.165,.224, .180,.280,.340, 0.70,.00095,0.85,0.0, 0,0],
 [9100,  .016,.045,.075, .052,.105,.148, .115,.190,.240, 0.50,.00110,0.70,0.0, 0,0],
 [10800, .0085,.021,.034, .025,.050,.071, .062,.108,.140, 0.27,.00140,0.42,0.0, 0,0],
 [12300, .0028,.0070,.0120, .0085,.0170,.0260, .022,.041,.056, 0.105,.00150,0.16,0.35,0,0],
 [13100, .0010,.0020,.0034, .0020,.0038,.0060, .0050,.0095,.0140, 0.012,.00130,0.0,0.90,0,0],
 [15400, .0009,.0014,.0022, .0009,.0014,.0022, .0009,.0016,.0024, 0.0,.00115,0.0,1.00,0,0],
 [16900, .0300,.0085,.0034, .0060,.0022,.0014, .0010,.0009,.0011, 0.0,.00115,0.0,0.92,0,0.35],
 [19400, .1300,.0380,.0122, .0260,.0078,.0034, .0026,.0012,.0010, 0.0,.00105,0.0,0.85,0,0.85],
 [22000, .2250,.0730,.0240, .0440,.0132,.0056, .0042,.0017,.0012, 0.0,.00100,0.0,0.85,0,1.0],
 [27000, .2450,.0810,.0265, .0480,.0145,.0060, .0045,.0018,.0012, 0.0,.00100,0.0,0.85,0,1.0]];
function down(s){let i=0;while(i<DOWN.length-2&&s>DOWN[i+1][0])i++;const a=DOWN[i],b=DOWN[i+1],k=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));return a.map(function(q,j){return q+(b[j]-q)*k;});}
function build(){const o=O;HEAD='#define NL '+NL+'\n';LAY=lay();LAY.forEach(function(l){l.w=l.s<12900?o.wind(l.s):6*(hs(l.s)-0.5);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const iv={value:new THREE.Matrix4()},pv=new THREE.Matrix4();
  SKY=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uIV:iv},U),depthWrite:false,vertexShader:'uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',fragmentShader:HEAD+SKY_FS}));
  SKY.frustumCulled=false;SKY.renderOrder=-40;SKY.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};o.scene.add(SKY);
  // the torn cloud that goes by close: the page moves it, it is only given a better edge
  try{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);const N=function(u,w){const i=Math.floor(u),j=Math.floor(w);let f=u-i,h=w-j;f=f*f*(3-2*f);h=h*h*(3-2*h);const q=function(a,b){return hs(a*17.3+b*91.7);};return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h;};
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n*2-1,w=j/n*2-1,r=Math.sqrt(u*u+w*w),m=N(u*2+5,w*6+3)*0.5+N(u*5+9,w*15+1)*0.32+N(u*11,w*34)*0.18,a=Math.max(0,1-r*(0.95+0.4*m)),k=(j*n+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=255*Math.min(1,a*a*(3-2*a)*Math.max(0,m*2.1-0.45));}
    x.putImageData(im,0,0);WISP=new THREE.CanvasTexture(c);(o.puffs||[]).forEach(function(q){q.m.material.map=WISP;q.m.material.needsUpdate=true;});}catch(e){}
  (o.plain||[]).forEach(function(q){q.visible=false;});window.MOONDEEP.ready=true;}
// ice in the sun, then ice in a lamp
const BODY='vec3 vv=vWp-uCam;float ds=length(vv);vec3 dr=vv/ds,nw=normalize((vec4(normal,0.0)*viewMatrix).xyz);';
function crystal(){const g=new THREE.OctahedronGeometry(1,1),p=g.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=Math.abs(v.x)+Math.abs(v.y)+Math.abs(v.z);if(a>1.05){const k=0.86;v.multiplyScalar(k);}p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();g.computeBoundingSphere();return g;}
let RAIN=null;const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),E3=new THREE.Euler(),PP=new V3(),SS=new V3();
function rain(){const n=O.glints.length/3,m=new THREE.InstancedMesh(crystal(),O.gem,n);m.frustumCulled=false;m.visible=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);O.scene.add(m);RAIN=m;}
function dress(m,gem){m.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n  vec4 wq=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n  wq=instanceMatrix*wq;\n#endif\n  vWp=(modelMatrix*wq).xyz;');
    const ICE='float oa=1.0;\n#ifdef USE_AOMAP\n  oa=texture2D(aoMap,vUv2).r;\n#endif\n  '+BODY+'vec3 al=mix(vec3(0.62,0.72,0.80),diffuseColor.rgb,0.55);vec3 l=al*oa*(vec3(0.86,0.95,1.0)*uSl*(0.10+0.62*max(0.0,dot(nw,-uA)))+air(nw)*1.5);vec3 q=vWp-uMe;float r=length(q);l+=al*lampc(r)*2.3*(0.12+0.88*max(0.0,dot(nw,-q/max(r,0.1))))*(0.4+0.6*oa);l+=al*uBolt.w*vec3(0.30,0.34,0.46)*0.35;l=aces(l);';
    // a ray of light, followed through a diamond: in at one face, round the inside for as long as it is held there, and out. each colour leaves by its own road
    if(gem)sh.vertexShader='uniform vec3 uCam,uMe;varying vec3 vLo,vRo,vTo,vZo;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n  {mat3 mm=mat3(modelMatrix);vec3 wp=vec4(modelMatrix*vec4(transformed,1.0)).xyz;\n#ifdef USE_INSTANCING\n  wp=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;mm=mm*mat3(instanceMatrix);\n#endif\n  mm=mat3(normalize(mm[0]),normalize(mm[1]),normalize(mm[2]));vLo=transformed;vRo=(wp-uCam)*mm;vTo=(uMe-wp)*mm;vZo=vec3(0.0,0.0,-1.0)*mm;}');
    const GEMF=`varying vec3 vLo,vRo,vTo,vZo;
vec3 out1(vec3 d,vec3 t,vec3 z,float lm){float a=max(0.0,dot(d,t)),b=max(0.0,dot(d,z));return lm*vec3(0.94,0.97,1.0)*(7.0*pow(a,11.0)+1.5*pow(a,2.5))+air(vec3(0.0,0.0,-1.0))*(1.9*b*b)+vec3(0.030,0.036,0.046)*(0.4+lm);}
vec3 stone(float lm){vec3 r=normalize(vRo),t=normalize(vTo),z=normalize(vZo),n=normalize(cross(dFdx(vLo),dFdy(vLo)));if(dot(n,r)>0.0)n=-n;float F=0.17+0.83*pow(1.0-max(0.0,-dot(n,r)),5.0);vec3 c=F*out1(reflect(r,n),t,z,lm);
  vec3 e=refract(r,n,1.0/2.42),p=vLo;float T=1.0-F;
  for(int k=0;k<5;k++){float tm=9.0;vec3 nn=vec3(0.0,1.0,0.0);for(int i=0;i<4;i++){vec3 q=(i==0?vec3(1.0,1.0,1.0):(i==1?vec3(-1.0,1.0,1.0):(i==2?vec3(1.0,-1.0,1.0):vec3(1.0,1.0,-1.0))))*0.57735;q=normalize(q+vec3(0.10,-0.06,0.04)*float(i-1));float dn=dot(e,q);float sg=dn<0.0?-1.0:1.0;float h=(0.66*sg-dot(p,q))/(abs(dn)<1e-4?1e-4*sg:dn);if(h>0.004&&h<tm){tm=h;nn=q*sg;}}
    if(tm>8.0)break;p+=e*tm;float ci=dot(e,nn);if(ci>0.912){float Fo=0.17+0.83*pow(1.0-(ci-0.912)/0.088,5.0);vec3 o=refract(e,-nn,2.42);vec3 w=(o-nn*dot(o,nn))*0.11;c+=T*(1.0-Fo)*vec3(out1(normalize(o-w),t,z,lm).r,out1(o,t,z,lm).g,out1(normalize(o+w),t,z,lm).b);T*=Fo;}
    e=reflect(e,-nn);if(T<0.04)break;}
  return c+T*0.05*lm;}
`;
    const GEM=BODY+'float r=length(vWp-uMe);vec3 l=aces(stone(lampc(r).g+0.03)*1.15);';
    sh.fragmentShader=NOISE+AIR+TM+'varying vec3 vWp;\n'+(gem?GEMF:'')+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',(gem?GEM:ICE)+'float f=1.0-exp(-uDen*ds*(1.0+0.9*uLamp));gl_FragColor=vec4(mix(l,air(dr),f),1.0);').replace('#include <tonemapping_fragment>','').replace('#include <fog_fragment>','');};
  m.customProgramCacheKey=function(){return gem?'gem8':'ice8';};m.needsUpdate=true;}
window.MOONDEEP={
  U:U,get parts(){return {sky:SKY,layers:LAY};},down:down,bolt:function(){BO.t=0;BO.x=0;},
  begin:function(o){O=o;if(!o.renderer.capabilities.isWebGL2)return;const warn=function(e){try{console.warn('neptune',e);}catch(_){}};
    new THREE.TextureLoader().load(BASE+'neptune'+(LO?'-1k':'')+'.webp?v='+V,function(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(LO?1:2,o.renderer.capabilities.getMaxAnisotropy());U.tN.value=t;
      const go=function(){if(o.busy()){setTimeout(go,300);return;}try{build();}catch(e){warn(e);}};go();
      const put=function(){if(window.MOONMACHINES&&!window.MOONMACHINES.stonesReady){setTimeout(put,200);return;}try{if(o.ice)dress(o.ice,0);if(o.gem){dress(o.gem,1);const g=crystal(),k=o.gemGeo;if(k){k.setIndex(null);k.setAttribute('position',g.attributes.position);k.setAttribute('normal',g.attributes.normal);if(g.attributes.uv)k.setAttribute('uv',g.attributes.uv);k.computeBoundingSphere();}if(o.glints)rain();}}catch(e){warn(e);}};put();},undefined,warn);},
  frame:function(s,cam){if(!SKY)return;const now=performance.now()/1000,dt=Math.min(0.1,Math.max(0,now-T0));T0=now;const T=now%3600;U.uT.value=T;U.uS.value=s;U.uCam.value.copy(cam.position);(O.plain||[]).forEach(function(q){q.visible=false;});
    const D=down(s);U.uDn.value.set(D[1],D[2],D[3]);U.uSd.value.set(D[4],D[5],D[6]);U.uUp.value.set(D[7],D[8],D[9]);U.uSl.value=D[10];U.uDen.value=D[11];U.uGl.value=D[12];U.uLamp.value=D[13];U.uStar.value=D[14];U.uEmb.value=D[15];
    const me=O.me?O.me():null;if(me){U.uMe.value.set(me.x,me.y,me.z);U.uR.value=me.w;U.uKi.value=O.kind();U.uRo.value=O.roll();}
    if(O.scene.fog){O.scene.fog.color.setRGB((D[1]+D[4])/2,(D[2]+D[5])/2,(D[3]+D[6])/2);if(O.busy())O.scene.fog.density=D[11]*1.4+0.011*D[13];}if(O.scene.background&&O.scene.background.setRGB)O.scene.background.setRGB(D[1],D[2],D[3]);
    // the next few layers down, nearest first. what is close enough to stand together stands together
    const cz=cam.position.z,E=O.eye(s+260);U.uEye.value.set(E[0],E[1],O.spin);let i=0;while(i<LAY.length&&LAY[i].s-s+cz<6)i++;
    const pick=[];for(let j=i;j<LAY.length&&LAY[j].s-s+cz<REACH;j++)pick.push(LAY[j]);while(pick.length>NL){let w=1,bg=1e9;for(let k=1;k<pick.length;k++){const g=(pick[k].s-pick[k-1].s)/(80+pick[k].s-s+cz);if(g<bg){bg=g;w=k;}}pick.splice(w,1);}
    for(let k=0;k<NL;k++){const l=pick[k],a=U.uL1.value[k],b=U.uL2.value[k],c=U.uL3.value[k];if(!l){a.x=0;continue;}const z=l.s-s+cz;a.set(z,(l.ox-l.w*T*0.9*l.st/l.sc)%1,l.oy,l.c*(1-ss(REACH*0.72,REACH,z)*(l.k?1:0.6)));const inS=l.s>9000&&l.s<12700;b.set(l.sc,l.st,inS?1:0,l.k);
      c.set(l.h,inS?O.spin*(T*(0.10+0.16*(1-Math.min(1,l.h/200)))+l.s*0.0016):0,0,l.b*(l.s>12900?1:1));}
    // lightning: slow, silent, and never near
    if(s>10600&&s<17600){if(BO.t<0){BO.next-=dt;if(BO.next<0){BO.t=0;BO.n++;const a=hs(BO.n*3.1+now%97)*6.28,z=850+650*hs(BO.n+0.3),r=z*(0.16+0.26*hs(BO.n+0.7));BO.p=[Math.cos(a)*r,Math.sin(a)*r*0.75,s+z];BO.a=0.55+0.6*hs(BO.n+0.9);BO.next=(CALM?9:4.2)+4.5*hs(BO.n+0.1);}}}
    if(BO.t>=0){if(BO.x===0){BO.p=[260,190,s+1050];BO.a=1;BO.x=1;}BO.t+=dt;const q=BO.t,I=(ss(0,0.20,q)*Math.exp(-Math.max(0,q-0.2)*1.9)+0.55*ss(0.55,0.85,q)*Math.exp(-Math.max(0,q-0.85)*1.5))*BO.a*ss(10600,12900,s)*(1-ss(16400,17600,s))*(CALM?0.45:1);U.uBolt.value.set(BO.p[0],BO.p[1],-(BO.p[2]-s+cz),I);if(q>3.6)BO.t=-1;}else U.uBolt.value.w=0;
    if(RAIN){const k=ss(16000,19600,s);RAIN.visible=k>0.02;if(k>0.02){const A=O.glints,n=RAIN.count;for(let i=0;i<n;i++){const z=A[i*3+2];PP.set(A[i*3],A[i*3+1],z);const q=(0.16+0.62*Math.pow(hs(i*1.7),2.4))*(hs(i+0.4)<k?1:0);SS.set(q,q*1.25,q);E3.set(T*(0.5+hs(i))+i,T*(0.4+hs(i+0.2))+i*2,0);QQ.setFromEuler(E3);M4.compose(PP,QQ,SS);RAIN.setMatrixAt(i,M4);}RAIN.instanceMatrix.needsUpdate=true;}}
    if(O.dim)O.dim(D,U.uBolt.value.w);
  }
};
})();
