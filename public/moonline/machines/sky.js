/* MOONLINE: what is out there. Edition I's skies, planets and holes.
   Drawing only: nothing here is known to the crossing, and nothing here draws from its numbers.
   A world builds its plain sky as it always did; when the made one is ready it takes its place, never in the middle of a crossing.
   If anything here fails, the plain one stays. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const V='1',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const V3=THREE.Vector3,V2=THREE.Vector2;
const T={value:0};
let O=null,WORLD='',READY=false;
const FR=[];      // what must be told where you are, every frame
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
float h3(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function tex(n,opt){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+n+((LO&&!(opt&&opt.one))?'-1k':'')+'.webp?v='+V,function(t){
  if(opt&&opt.wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(opt&&opt.wrapS)t.wrapS=THREE.RepeatWrapping;t.anisotropy=Math.min((opt&&opt.an)||4,O.renderer.capabilities.getMaxAnisotropy());ok(t);},undefined,no);});}
const PREMUL={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
function mix(a,b){return Object.assign({},a,b);}
function hide(l){l.forEach(function(m){if(m){m.visible=false;m.userData.gone=true;}});}
// a square that always faces you, pushed to the back of everything. q runs -k..k in units of its own radius
const FACE=`varying vec2 q;varying vec3 vC;uniform float uK;void main(){q=position.xy*uK;vec4 c=viewMatrix*vec4(modelMatrix[3].xyz,1.0);vec3 up=(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz;up=normalize(vec3(up.xy,0.0));float s=length(modelMatrix[0].xyz);vC=modelMatrix[3].xyz;
  c.xyz+=(vec3(up.y,-up.x,0.0)*q.x+up*q.y)*s;gl_Position=projectionMatrix*c;gl_Position.z=gl_Position.w*0.99999;}`;
function facing(k,frag,uni,order){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial(mix(PREMUL,{uniforms:mix({uT:T,uK:{value:k}},uni),vertexShader:FACE,fragmentShader:frag})));
  m.frustumCulled=false;m.renderOrder=order;O.scene.add(m);return m;}
// a sky all round you: one triangle over the whole screen, behind everything
function dome(frag,uni,order,blend){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
  const iv={value:new THREE.Matrix4()};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial(mix(blend||{transparent:true,depthWrite:false,blending:THREE.NoBlending},{uniforms:mix({uT:T,uIV:iv},uni),vertexShader:'uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',fragmentShader:frag})));
  m.frustumCulled=false;m.renderOrder=order;const pv=new THREE.Matrix4();
  m.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};
  O.scene.add(m);return m;}
const STARS=`
// stars, for a sky that has to bend: a few thousand, by direction
vec3 starry(vec3 d,float dim){vec3 c=vec3(0.0);
  for(int k=0;k<2;k++){float N=k==0?46.0:92.0;vec3 a=abs(d);vec2 u;float f;
    if(a.x>a.y&&a.x>a.z){u=d.yz/a.x;f=d.x>0.0?0.0:1.0;}else if(a.y>a.z){u=d.xz/a.y;f=d.y>0.0?2.0:3.0;}else{u=d.xy/a.z;f=d.z>0.0?4.0:5.0;}
    vec2 g=u*N*0.5+f*131.0;vec2 i=floor(g),fg=fwidth(g);float r=h2(i+7.7);if(r>0.80){vec2 o=vec2(h2(i+1.3),h2(i+5.1))*0.7+0.15;float dd=length(g-i-o);float b=(r-0.80)*5.0;b=b*b*b;
      float w=max(fg.x,fg.y);float s=max(0.045,w*0.9);float e=exp(-dd*dd/(s*s));
      c+=mix(vec3(0.72,0.82,1.0),vec3(1.0,0.88,0.72),h2(i+3.9))*e*(0.10+b*1.1)*min(1.0,0.0040/(w*w+0.0008))*step(w,0.7);}}
  return c*dim;}
`;
// ---------------------------------------------------------------- shared: what is behind everything, in every world
// a galaxy, tilted, very far: not a handful of dots. and the far sun with no edge.
function far(o){
  if(o.galaxy)tex('galaxy',{one:1}).then(function(t){later(function(){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{tG:{value:t},uD:{value:o.galaxyDim||1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position.z=gl_Position.w*0.99998;}',
      fragmentShader:'uniform sampler2D tG;uniform float uD;varying vec2 u;void main(){vec3 c=texture2D(tG,u).rgb;gl_FragColor=vec4(c*c*uD,1.0);}'}));
    m.position.copy(o.galaxy.position);m.scale.set(980,980,1);m.rotation.z=0.5;m.renderOrder=-26;m.lookAt(0,0,0);m.rotateZ(0.42);O.scene.add(m);hide([o.galaxy]);o.galaxyMade=m;});}).catch(warn);
  if(o.sunGlow){const m=facing(1,`uniform float uT;varying vec2 q;varying vec3 vC;void main(){float r=length(q);float d=exp(-r*r*2600.0)*1.0+0.30*exp(-r*26.0)+0.070*exp(-r*7.0);d*=smoothstep(1.0,0.55,r);
      gl_FragColor=vec4(vec3(1.0,0.95,0.86)*d*0.95,0.0);}`,{},-8);m.position.copy(o.sunGlow.position);m.scale.setScalar(1500);later(function(){hide([o.sunGlow]);});}
  // the start: two small lamps and a line of light, not two balls and a plank
  o.scene.children.slice().forEach(function(c){const p=c.geometry&&c.geometry.parameters;if(!p)return;
    if(p.radius===0.55&&p.widthSegments===8)lamp(c);
    else if(p.radius===15&&p.tube===0.35)later(function(){const op={value:0};c.geometry=new THREE.PlaneGeometry(52,52);const m=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T},transparent:true,opacity:c.material.opacity,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,      // the way out: a ring of light, thin as a wire
      vertexShader:'varying vec2 q;void main(){q=position.xy;vec4 v=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float uO,uT;varying vec2 q;void main(){float r=length(q)-15.0;float w=max(0.10,fwidth(r)*0.9);float f=exp(-r*r/(w*w))*min(1.0,0.22/w+0.25)+exp(-abs(r)*1.1)*0.16+exp(-abs(r)*0.33)*0.035;gl_FragColor=vec4(vec3(0.88,0.94,1.0)*f*uO*1.15*smoothstep(26.0,20.0,length(q)),1.0);}',extensions:{derivatives:true}});
      c.material=m;c.onBeforeRender=function(){op.value=m.opacity;};});
    else if(p.width===33&&p.height===0.1)skin(c,'uniform float uO,uT;varying vec2 u;varying vec3 vP;void main(){float x=abs(u.x*2.0-1.0),y=abs(u.y*2.0-1.0);float f=exp(-y*y*26.0)*0.9+exp(-y*y*3.0)*0.10*(1.0-y);gl_FragColor=vec4(vec3(0.86,0.92,1.0)*f*smoothstep(1.0,0.9,x)*uO,1.0);}',33.4,2.6);});
  (o.stars||[]).forEach(function(m){m.renderOrder=-30;});o.scene.children.forEach(function(c){if(c.geometry&&c.geometry.parameters&&c.geometry.parameters.radius===15500)c.renderOrder=-31;});
  (o.motes||[]).forEach(function(m){m.blending=THREE.AdditiveBlending;});       // grains catch the light; they do not blot it out
}
function warn(e){try{console.warn('sky',e);}catch(_){}}
const LATER=[];
function later(f){LATER.push(f);flush();}
// if a machine cannot keep up, the picture gives a little sharpness before the flying gives anything. it remembers, for a week.
const GOV={t:0,n:0,sum:0,last:0,off:false,r:0};
// never in the middle of a frame: the new size would land on a picture half drawn, and for one frame the world would be a small one in the corner. so between frames.
function ratio(r,keep){GOV.r=r;window.dprNow=r;if(keep)setTimeout(function(){O.renderer.setPixelRatio(GOV.r);},0);else O.renderer.setPixelRatio(r);if(keep)try{localStorage.setItem('moonline.sharp',JSON.stringify({r:r,at:Date.now()}));}catch(e){}}
function govern(){const n=performance.now(),d=n-GOV.t;GOV.t=n;if(GOV.off||d<=0||d>2500)return;GOV.sum+=Math.min(d,400);++GOV.n;if(GOV.n<70&&!(GOV.n>=14&&GOV.sum/GOV.n>70))return;const a=GOV.sum/GOV.n;GOV.n=0;GOV.sum=0;
  if(GOV.last&&a>GOV.last*0.93){GOV.off=true;ratio(GOV.was,true);return;}            // it was not the picture holding it back
  if(a<=20.5){GOV.last=0;return;}
  const L=[2,1.6,1.3,1.05,0.85];const nx=L.find(function(q){return q<GOV.r-0.01;});if(!nx){GOV.off=true;return;}GOV.last=a;GOV.was=GOV.r;ratio(nx,true);GOV.n=-25;}
function flush(){if(O&&O.busy())return;while(LATER.length){const f=LATER.shift();try{f();}catch(e){warn(e);}}}

// ---------------------------------------------------------------- THE WELL
// The hole is drawn by the equations: every line of sight is a path light would really take round a mass with no surface (Schwarzschild's).
// One table, worked out once when the page opens: for each aim, how far from the hole the light is as it goes round. Everything else is geometry.
// True: the size of the shadow, how the disk folds over the top and under, the stars smeared into a ring, the near side of the disk brighter where it comes toward you.
// Tuned: how bright, how fast it turns, and how large it is beside you.
function well(o){
  const r=O.renderer;if(!r.capabilities.isWebGL2||!THREE.DataUtils)return;
  const NB=256,NP=512,PM=Math.PI*3.0,BC=Math.sqrt(27),HF=THREE.DataUtils.toHalfFloat;
  const bOf=function(s){return s<0.5?BC*(1-Math.pow(1-2*s,2)*1.0):BC+Math.pow(2*s-1,2)*70;};
  const A=new Uint16Array(NB*NP*4),P=new Uint16Array(NB*4),NI=128,I=new Uint16Array(NB*NI*4);
  for(let j=0;j<NB;j++){const b=Math.max(0.02,bOf((j+0.5)/NB));let u=0,w=1/b,h=PM/(NP-1)/4,pk=-1,um=0;const inn=new Float32Array(NI).fill(-1);let ii=0,dead=false;
    for(let i=0;i<NP;i++){const v=dead?1:u;A[(j*NP+i)*4]=HF(Math.max(-1,Math.min(1,v)));A[(j*NP+i)*4+3]=HF(1);
      if(!dead)for(let k=0;k<4;k++){const f=function(U){return 3*U*U-U;};
        const k1u=w,k1w=f(u),k2u=w+h/2*k1w,k2w=f(u+h/2*k1u),k3u=w+h/2*k2w,k3w=f(u+h/2*k2u),k4u=w+h*k3w,k4w=f(u+h*k3u);
        const pu=u,pw=w,ph=(i*4+k)*h;u+=h/6*(k1u+2*k2u+2*k3u+k4u);w+=h/6*(k1w+2*k2w+2*k3w+k4w);
        while(ii<NI&&pk<0&&u>=(ii+0.5)/NI*0.34&&u>pu){inn[ii]=ph+h*(((ii+0.5)/NI*0.34-pu)/(u-pu));ii++;}
        if(pk<0&&pw>0&&w<=0){pk=ph+h*pw/(pw-w);um=u;}
        if(u>=0.9){dead=true;break;}if(u<-1){dead=false;u=-1;w=0;}}
    }
    P[j*4]=HF(pk<0?20:pk);P[j*4+3]=HF(1);for(let k=0;k<NI;k++){I[(j*NI+k)*4]=HF(inn[k]<0?(pk<0?1.5:pk):inn[k]);I[(j*NI+k)*4+3]=HF(1);}
  }
  const dt=function(a,w,h){const t=new THREE.DataTexture(a,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;};
  const U={tU:{value:dt(A,NP,NB)},tP:{value:dt(P,1,NB)},tI:{value:dt(I,NI,NB)},uH:{value:new V3()},uM:{value:100},uN:{value:new V3(0,1,0)},uX:{value:new V3(1,0,0)},uCam:{value:new V3()},uL:{value:0.6},uSt:{value:1},tG:{value:null},uG:{value:0}};
  const sky=dome(NOISE+STARS+`
  uniform sampler2D tU,tP,tI,tG;uniform float uG;uniform vec3 uH,uN,uX,uCam;uniform float uM,uT,uL,uSt;varying vec3 vD;
  const float BC=5.196152;const float PM=9.424778;
  float sOf(float b){return b<BC?0.5*(1.0-sqrt(max(0.0,1.0-b/BC))):0.5+0.5*sqrt((b-BC)/70.0);}
  vec3 fire(float x){return vec3(1.0,0.40,0.105)*x+vec3(0.50,0.62,0.42)*x*x*0.55+vec3(0.35,0.55,0.95)*x*x*x*0.16;}
  void main(){
    vec3 d=normalize(vD);vec3 c=uH-uCam;float D=length(c)/uM;vec3 er=-normalize(c);float cp=-dot(d,er);
    vec3 pt=d+er*cp;float sp=length(pt);vec3 et=pt/max(sp,1e-5);
    float b=min(D*sp/sqrt(1.0-2.0/D),75.0);float s=sOf(b);
    float pin=texture2D(tI,vec2((1.0/D)/0.34,s)).r;float pk=texture2D(tP,vec2(0.5,s)).r;
    bool cap=b<BC;float fx=pk-pin;if(!cap)fx=mix(asin(min(1.0,abs(cp))),fx,smoothstep(0.04,0.42,abs(cp)));   // where the light turns, it is geometry: no seam
    float f0=cp>=0.0?pk-fx:pk+fx;if(cap)f0=cp>=0.0?pin:0.0;
    vec3 col=vec3(0.0);float tr=1.0;
    bool away=cp<0.0&&cap;                                   // looking straight out, away from it: the sky as it is
    // where the line of sight goes through the disk: over, round the back, and round again
    float en=dot(er,uN),tn=dot(et,uN);float d1=atan(-en,tn);if(d1<=0.0)d1+=3.14159265;
    if(!away)for(int k=0;k<3;k++){float dl=d1+float(k)*3.14159265;float f=f0+dl;if(f>PM||tr<0.02)break;if(!cap&&f>2.0*pk)break;
      float u=texture2D(tU,vec2((f/PM*511.0+0.5)/512.0,s)).r;if(cap&&u>0.55)break;if(u<0.012)continue;float rr=1.0/u;
      float inn=smoothstep(3.0,4.6,rr),outr=1.0-smoothstep(12.0,30.0,rr);if(inn*outr<=0.0)continue;
      vec3 p=er*cos(dl)+et*sin(dl);float az=atan(dot(p,cross(uN,uX)),dot(p,uX));
      // it turns: faster further in, so everything in it is drawn out into arcs
      float om=0.9*pow(rr/6.0,-1.5);float ph=az;
      float a1=0.0;for(int m=0;m<2;m++){float cyc=uT*0.045+float(m)*0.5;float cf=fract(cyc);float wgt=1.0-abs(cf*2.0-1.0);float an=ph-om*(cf-0.5)*22.0;vec2 q=vec2(cos(an),sin(an));float lr=log(rr)*7.0+floor(cyc)*3.7;
        float n=n3(vec3(q*2.2,lr*1.1))*0.42+n3(vec3(q*5.0,lr*3.1))*0.33+n3(vec3(q*11.0,lr*8.0))*0.25;a1+=n*wgt;}
      float tx=smoothstep(0.22,0.82,a1);
      // toward you: brighter and bluer. away: dimmer, redder. and everything loses a little climbing out
      float lz=b*dot(cross(er,et),uN);float g=sqrt(max(0.02,1.0-3.0/max(rr,3.05)))/(1.0+pow(rr,-1.5)*lz);g=clamp(g,0.25,1.75);
      float fl=pow(6.0/rr,2.1)*(0.30+1.15*tx);float e=fl*g*g*g;
      float al=inn*outr*clamp(0.32+0.85*tx,0.0,1.0)*(k==0?0.94:1.0);
      col+=tr*al*fire(1.9*(1.0-exp(-e*0.36)))*uL;tr*=1.0-al;}
    // the ring of light that went round before it left
    float gl=exp(-abs(b-BC)*(b<BC?26.0:7.0))*0.55+exp(-abs(b-BC)*1.1)*0.05;if(!away)col+=tr*vec3(1.0,0.80,0.55)*gl*uL*step(BC-0.35,b);
    if(!cap||away){float fin=away?0.0:2.0*pk-f0;vec3 o2=away?d:(er*cos(fin)+et*sin(fin));if(D>70.0)o2=d;
      col+=tr*starry(normalize(o2),uSt);vec3 gd=normalize(vec3(0.29,0.145,-0.94));float gz=dot(o2,gd);if(gz>0.9&&uG>0.5){vec3 gx=normalize(vec3(0.83,0.42,0.30));gx=normalize(gx-gd*dot(gx,gd));vec3 gy=cross(gd,gx);vec2 gu=vec2(dot(o2,gx),dot(o2,gy))/0.27+0.5;if(gu.x>0.0&&gu.x<1.0&&gu.y>0.0&&gu.y<1.0){vec3 gt=textureLod(tG,gu,0.0).rgb;col+=tr*gt*gt*0.45;}}float mb=dot(o2,normalize(vec3(-0.25,0.86,0.42)));col+=tr*vec3(0.020,0.018,0.022)*exp(-mb*mb*9.0)*(0.5+n3(o2*5.0));}
    col+=vec3(0.0010,0.0011,0.0022);
    gl_FragColor=vec4(col,1.0);
    #include <tonemapping_fragment>
  }`,U,-20,{depthWrite:false,depthTest:true});
  sky.material.extensions={derivatives:true};
  tex('galaxy',{one:1}).then(function(t){U.tG.value=t;U.uG.value=1;}).catch(warn);
  later(function(){hide([o.shadow,o.photonRing,o.diskGrp,o.arc,o.arc2].concat(o.starsOld||[],o.scene.children.filter(function(c){return c.geometry&&c.geometry.parameters&&c.geometry.parameters.radius===15500;})));O.scene.background=new THREE.Color(0x020206);});
  const n0=new V3(0.10,0.972,0.215).normalize(),e=new V3();
  FR.push(function(s,cam){U.uH.value.copy(o.hole.position);U.uM.value=100*o.hole.scale.x;U.uCam.value.copy(cam.position);U.uL.value=0.55+0.45*Math.min(1,O.light());
    // the plane of the disk leans a little as you come round it
    const wh=Math.max(0,Math.min(1,(s-10200)/5200));U.uN.value.set(0.10-0.30*wh,0.972,0.215-0.05*wh).normalize();e.set(1,0,0).addScaledVector(U.uN.value,-U.uN.value.x).normalize();U.uX.value.copy(e);});
  // the seam: the depth you do not come back from. not a slab: a surface where light runs out of room
  if(o.seam)skin(o.seam,`uniform float uO,uT;varying vec2 u;varying vec3 vP;void main(){float x=abs(u.x*2.0-1.0);float l=vP.z*0.02;float n=n2(vec2(u.x*7.0,l*1.4-uT*0.9))*0.6+n2(vec2(u.x*19.0,l*4.0-uT*1.7))*0.4;
      float ed=exp(-(1.0-x)*22.0)*1.1;float f=(0.03+0.50*pow(n,2.6)+ed)*smoothstep(1.0,0.93,x)*exp(-max(0.0,-vP.z)/900.0);gl_FragColor=vec4(vec3(1.0,0.17,0.08)*f*uO*0.72,1.0);}`,34,4000);
  if(o.deep)skin(o.deep,`uniform float uO,uT;varying vec2 u;varying vec3 vP;void main(){float x=abs(u.x*2.0-1.0);float l=vP.z*0.05;float f=exp(-x*x*9.0)*(0.35+0.65*n2(vec2(l*1.0-uT*6.0,3.0)))*exp(-max(0.0,-vP.z)/700.0)*smoothstep(6.0,60.0,length(vP));gl_FragColor=vec4(vec3(1.0,0.70,0.38)*f*uO*1.1,1.0);}`,3.2,4000);
}
function lamp(b){later(function(){b.geometry=new THREE.PlaneGeometry(1,1);const op={value:0};const m=new THREE.ShaderMaterial({uniforms:{uO:op},transparent:true,opacity:b.material.opacity,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec2 q;void main(){q=position.xy*2.0;vec4 c=modelViewMatrix*vec4(0.0,0.0,0.0,1.0);c.xy+=q*2.4;gl_Position=projectionMatrix*c;}',
  fragmentShader:'uniform float uO;varying vec2 q;void main(){float r=length(q);float f=exp(-r*r*900.0)*1.4+exp(-r*16.0)*0.55+exp(-r*4.5)*0.06;gl_FragColor=vec4(vec3(0.82,0.90,1.0)*f*smoothstep(1.0,0.6,r)*uO,1.0);}'});
  b.material=m;b.frustumCulled=false;b.onBeforeRender=function(){op.value=m.opacity;};});}
// give a plain slab a finer skin. its place and its strength still come from the crossing
function skin(mesh,frag,w,l){later(function(){const op={value:0};const g=new THREE.PlaneGeometry(1,1,1,40);g.rotateX(-Math.PI/2);g.scale(w,1,l);mesh.geometry=g;
  const old=mesh.material;const m=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T},transparent:true,opacity:old.opacity,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 u;varying vec3 vP;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.0);vP=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:NOISE+frag});
  mesh.material=m;mesh.onBeforeRender=function(){op.value=m.opacity;};});}
// long soft threads of gas going the way you go, in place of long boxes
function threads(list,rgb){list.forEach(function(rb,i){later(function(){const p=rb.geometry.parameters||{width:40,depth:900};const op={value:0},w=p.width*1.6,l=(p.depth||900)*1.5;
  const m=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T,uC:{value:new V3(rgb[0],rgb[1],rgb[2])},uK:{value:i*3.7}},transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 u;varying vec3 vP;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.0);vP=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:NOISE+`uniform float uO,uT,uK;uniform vec3 uC;varying vec2 u;varying vec3 vP;void main(){float x=u.x*2.0-1.0;float l=u.y*9.0+uT*0.55+uK;x+=(n2(vec2(l*0.5,uK))-0.5)*0.9;
      float n=n2(vec2(x*3.0+uK,l*1.3))*0.5+n2(vec2(x*9.0,l*2.7+uK))*0.32+n2(vec2(x*23.0,l*5.0))*0.18;float f=exp(-x*x*5.0)*smoothstep(0.30,0.85,n)*smoothstep(0.0,0.25,u.y)*smoothstep(1.0,0.7,u.y);
      gl_FragColor=vec4(uC*f*uO*3.4*smoothstep(10.0,90.0,length(vP)),1.0);}`});
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);g.rotateZ((i%3-1)*0.7);g.scale(w,w,l);rb.geometry=g;rb.material=m;rb.onBeforeRender=function(){op.value=m.opacity;};});});}

// ---------------------------------------------------------------- a star with a body: colour, grain, spots, and an edge that burns off
function sun(o,p){   // p: core, edge, glow colours; grain, spots, flat (how oblate)
  const v=function(a){return {value:new V3(a[0],a[1],a[2])};};
  const m=facing(3.6,NOISE+`uniform float uT,uGr,uSp;uniform vec3 cC,cE,cG;varying vec2 q;varying vec3 vC;
    void main(){float r=length(q);vec2 u=q/max(r,1e-4);float a=n3(vec3(u*4.0,uT*0.05))*0.55+n3(vec3(u*11.0,uT*0.07+r*1.5))*0.45;
      float R=1.0+(a-0.5)*0.022;float x=r-R;float disc=1.0-smoothstep(-0.012,0.010,x);
      float mu=sqrt(max(0.0,1.0-min(1.0,r*r)));vec3 n=vec3(q,mu);float ca=cos(uT*0.006),sa=sin(uT*0.006);n=vec3(n.x*ca-n.z*sa,n.y,n.x*sa+n.z*ca);
      float g=n3(n*26.0+uT*0.03)*0.5+n3(n*58.0-uT*0.05)*0.5;float big=n3(n*2.6+3.0)*0.6+n3(n*6.0+9.0)*0.4;float sp=smoothstep(0.67,0.76,big)*uSp*smoothstep(0.1,0.4,mu);
      vec3 c=mix(cE,cC,pow(mu,0.7))*(0.42+0.75*pow(mu,0.6));c*=1.0+(g-0.5)*uGr;c*=1.0-0.72*sp;c+=cC*smoothstep(0.60,0.66,big)*(1.0-sp)*0.10*uSp;
      float o1=max(0.0,x);float st=0.5+0.9*pow(n3(vec3(u*3.0,uT*0.03+4.0))*0.6+n3(vec3(u*8.0,uT*0.05-o1*1.5))*0.4,1.6)*1.6;
      float co=0.75*exp(-o1*20.0)+0.24*exp(-o1*5.0)*st+0.055*exp(-o1*1.7)*mix(1.0,st,0.5);co*=1.0-smoothstep(1.5,2.5,o1);
      // loops of it, thrown up and held
      float pr=0.0;for(int i=0;i<2;i++){float an=i==0?0.75:3.6;vec2 d=vec2(cos(an),sin(an));vec2 t=vec2(-d.y,d.x);vec2 z=vec2(dot(q,t),dot(q,d)-0.985);float w=i==0?0.085:0.055;float rr=length(z/vec2(1.0,1.25));pr+=exp(-pow((rr-w)/0.011,2.0))*step(0.0,z.y)*(0.5+0.8*n2(z*60.0+uT*0.2));}
      vec3 k=(cG*co+cC*pr*0.55)*(1.0-disc);gl_FragColor=vec4(c*disc+k,1.0);
      #include <tonemapping_fragment>
      gl_FragColor.a=clamp(disc+max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b))*(1.0-disc)*0.6,0.0,1.0);}`,{cC:v(p.core),cE:v(p.edge),cG:v(p.glow),uGr:{value:p.grain},uSp:{value:p.spots}},-5);
  m.visible=false;later(function(){hide([o.star,o.halo]);m.visible=true;});
  FR.push(function(){m.position.copy(o.star.position);m.scale.setScalar(560*o.star.scale.x);});return m;
}
// ---------------------------------------------------------------- THE BEHEMOTH
// GJ 436 b, the size of Neptune, so close to its star that its sky is coming off. You start beside it and ride out on what it is losing.
// True: the planet, the small red star, and a cloud of hydrogen many times wider than the planet. Tuned: you could not see that gas. It shows only in ultraviolet.
const BRE=`uniform vec3 uS;uniform float uT,uA,uF,uC,uRun;varying vec3 vD;
vec3 flow(vec3 d){float cz=-d.z;vec2 u=d.xy;float su=length(u);return vec3(atan(su,cz),u/max(su,1e-4));}     // how far round from dead ahead, and which way
`;
function behemoth(o){
  const B={uS:{value:new V3(0,0,-1)},uA:{value:0},uF:{value:9},uC:{value:9},uRun:{value:0},uOp:{value:0}};
  const U={uP:{value:new V3()},uR:{value:4200},uS:{value:new V3(0,0,-1)},uCam:{value:new V3()},uDen:{value:1},uW:{value:0},uS0:{value:0},uBr:{value:0},uIn:{value:0}};
  const m=dome(NOISE+`uniform vec3 uP,uS,uCam;uniform float uR,uT,uDen,uW,uS0,uBr,uIn;varying vec3 vD;
    float bands(vec3 n){float w=(n3(n*vec3(2.2,3.0,2.2)+vec3(uT*0.004,0.0,0.0))-0.5);float y=n.y+w*0.10+(n3(n*vec3(7.0,11.0,7.0))-0.5)*0.035;return n3(vec3(y*7.0,1.0,1.0))*0.55+n3(vec3(y*19.0,4.0,1.0))*0.30+n3(vec3(y*47.0,9.0,2.0)+n*vec3(1.5,0.0,1.5))*0.15;}
    void main(){vec3 d=normalize(vD);vec3 oc=uCam-uP;float b=dot(oc,d),c0=dot(oc,oc);float near2=c0-b*b;float R2=uR*uR;float h=R2-near2;float pr=sqrt(max(0.0,near2))/uR;     // how close this line of sight passes
      float ah=b<0.0?1.0:0.0;vec3 col=vec3(0.0);float al=0.0;
      if(h>0.0&&b<0.0){float t=-b-sqrt(h);vec3 n=normalize(oc+d*t);float mu=max(0.0,-dot(n,d));float l=dot(n,uS);
        float day=smoothstep(-0.10,0.55,l);float k=bands(vec3(n.x*0.94-n.y*0.34,n.x*0.34+n.y*0.94,n.z));
        vec3 a=mix(vec3(0.055,0.085,0.21),vec3(0.23,0.29,0.45),smoothstep(0.25,0.75,k));a=mix(a,vec3(0.42,0.44,0.55),smoothstep(0.70,0.85,k)*0.5);
        col=a*vec3(1.0,0.76,0.66)*day*1.75;                                                       // a red star's light on a blue world
        col+=vec3(0.34,0.44,0.86)*pow(1.0-mu,3.2)*(0.045+0.66*smoothstep(-0.38,0.45,l));           // air, seen edge on
        col+=a*0.055*(0.4+0.6*mu);                                                                // the night of it: not quite nothing
        al=smoothstep(0.0,0.010,1.0-pr);col*=al;}
      if(ah>0.5&&pr>=0.985){float x=max(0.0,pr-1.0);vec3 cl=normalize(oc-d*b);float l=dot(cl,uS);float g=smoothstep(-0.75,0.6,l);
        vec3 hz=vec3(0.40,0.50,0.92)*(0.62*exp(-x*42.0)*g+0.100*exp(-x*7.0)*(0.25+0.75*g)+0.030*exp(-x*1.9));col+=hz*(1.0-al);}
      // the breath: everything round you is going the way you are going. thin, torn, deep
      vec3 ax=normalize(vec3(uW*0.045,0.05,-1.0));float cz=dot(d,ax);vec3 u=d-ax*cz;float su=length(u);u/=max(su,1e-4);
      float r=atan(su,cz);float l=log(max(0.02,tan(min(r,2.8)*0.5)));vec3 e1=normalize(cross(ax,vec3(0.0,1.0,0.0))),e2=cross(e1,ax);vec2 c2=vec2(dot(u,e1),dot(u,e2));
      float ph=l*1.15-uS0*0.00115-uT*0.05;float w1=n3(vec3(c2*1.3,ph*0.7));
      float f1=n3(vec3(c2*2.1+w1*0.8,ph*1.0+w1)),f2=n3(vec3(c2*5.2+f1*1.1,ph*1.9)),f3=n3(vec3(c2*13.0+f2,ph*3.4+f1));
      float g=smoothstep(0.40,0.86,f1*0.52+f2*0.30+f3*0.18+0.05*uBr);float env=smoothstep(0.05,0.42,r)*(1.0-smoothstep(1.7,2.7,r));
      vec3 gas=mix(vec3(0.115,0.155,0.40),vec3(0.36,0.40,0.70),g*g)*g*env*(0.30+0.36*uDen)*(0.75+0.35*uBr);float toS=pow(max(0.0,dot(d,uS)),5.0);gas+=vec3(0.52,0.22,0.17)*g*toS*0.16;
      float ga=clamp(g*env*0.42*uDen,0.0,0.5);
      col=col*(1.0-ga*0.55)+gas*uIn;al=max(al,ga*uIn);
      gl_FragColor=vec4(col,1.0);
      #include <tonemapping_fragment>
      gl_FragColor.a=al;}`,U,-20,PREMUL);
  m.visible=false;later(function(){hide([o.planet]);m.visible=true;});
  sun(o,{core:[1.22,0.42,0.20],edge:[0.72,0.115,0.045],glow:[0.95,0.23,0.11],grain:0.34,spots:1});
  FR.push(function(s,cam){U.uP.value.set(-5650,-1150,-(6300-s));U.uCam.value.copy(cam.position);U.uS.value.copy(o.star.position).sub(cam.position).normalize();
    U.uDen.value=Math.min(1.2,o.den());U.uW.value=o.wind();U.uS0.value=s;U.uBr.value=Math.sin(O.t()*0.75);
    // the last breath: it comes up from behind and closes over you, stars and all. then it goes on ahead without you
    const F=o.finish||1e9,ss=function(a,b,x){const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);},ou=o.out?o.out():0,cl=Math.max(0,Math.min(1,(ou-0.7)/6.3));
    B.uA.value=ou>0?1:ss(F-3000,F-2400,s);B.uF.value=2.9*(1-ss(F-2900,F-500,s))-0.5;B.uC.value=ou>0.7?2.75*Math.pow(1-cl,1.55)-0.22*cl:9;B.uRun.value=s*0.0011;B.uS.value.copy(U.uS.value);V.visible=B.uA.value>0&&cl<1;D.visible=ou>0.7||V.visible;
    U.uIn.value=ou>0?Math.max(0,1-ou/1.2):1;B.uOp.value=ou>0?1:0;});
  // what it had been hiding the whole way
  const D=dome(NOISE+BRE+`uniform float uOp;float PX=0.001;
    float stars(vec3 d,float n,float th){vec3 a=abs(d);vec2 q;float f;if(a.x>a.y&&a.x>a.z){q=d.yz/a.x;f=d.x>0.0?0.0:1.0;}else if(a.y>a.z){q=d.xz/a.y;f=d.y>0.0?2.0:3.0;}else{q=d.xy/a.z;f=d.z>0.0?4.0:5.0;}
      q=(q*0.5+0.5)*n;vec2 i=floor(q)+f*71.0;float r=h2(i);if(r<th)return 0.0;vec2 o=vec2(h2(i+3.7),h2(i+9.1))*0.6+0.2;float w=max(0.05,PX*n*0.60);float e=length(fract(q)-o);return exp(-e*e/(w*w)*1.4)*pow((r-th)/(1.0-th),3.0);}
    void main(){vec3 d=normalize(vD);PX=clamp(max(length(dFdx(d)),length(dFdy(d))),0.0002,0.02);vec3 g=flow(d);float open=uOp*smoothstep(uC-0.10,uC+0.45,g.x);
      float bd=dot(d,normalize(vec3(0.42,0.80,0.43)));float band=exp(-13.0*bd*bd);float a=n3(d*3.1+4.0)*0.55+n3(d*7.3+1.7)*0.28+n3(d*17.0)*0.17;float lane=smoothstep(0.36,0.62,a+abs(bd+0.03)*1.3);
      vec3 c=vec3(0.94,0.96,1.0)*(stars(d,84.0,0.88)*0.95+stars(d,190.0,0.84)*0.62*(0.6+1.5*band*lane))+vec3(0.95,0.94,1.0)*stars(d,410.0,0.78)*0.46*(0.12+band*(0.2+lane));
      c+=vec3(0.028,0.027,0.031)*band*(0.08+0.92*lane)*(0.25+1.5*a*a);gl_FragColor=vec4(c*open,0.0);}`,B,-22,PREMUL);D.material.extensions={derivatives:true};D.visible=false;
  const V=dome(NOISE+BRE+`void main(){vec3 d=normalize(vD);vec3 g=flow(d);float r=g.x;
      float ph=log(max(0.03,tan(min(r,2.95)*0.5)))*1.25+uRun+uT*0.10;vec2 c2=g.yz;float w1=n3(vec3(c2*1.2,ph*0.7));      // it is going the way you are going, and faster
      float f1=n3(vec3(c2*1.5+w1*0.8,ph*1.25+w1)),f2=n3(vec3(c2*3.1+f1*1.3,ph*2.6)),f3=n3(vec3(c2*6.5+f2,ph*5.2+f1));float n=f1*0.52+f2*0.31+f3*0.17;
      float al=uA*smoothstep(uF-0.35,uF+0.55,r+(n-0.5)*0.9)*(1.0-smoothstep(uC-0.42,uC+0.16,r+(n-0.5)*0.75));if(al<0.002)discard;
      float in1=smoothstep(0.10,0.85,r);float s=mix(0.42,smoothstep(0.22,0.86,n),in1);float body=0.94+0.06*s;vec3 c=vec3(0.0175,0.0215,0.0500)+mix(vec3(0.038,0.048,0.122),vec3(0.108,0.120,0.228),s)*s*(0.62+0.38*smoothstep(2.4,0.2,r));
      float toS=max(0.0,dot(d,uS));c+=vec3(0.62,0.165,0.085)*(pow(toS,220.0)*0.42+pow(toS,26.0)*0.070)*(0.5+s);
      gl_FragColor=vec4(c,1.0);
      #include <tonemapping_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*al,al*body*0.985);}`,B,-4,PREMUL);V.visible=false;
}

// ---------------------------------------------------------------- RINGFALL
// Saturn, and the sheet you fly in. You go in as the rings do: 2.33 Saturn radii out at the F ring, 2.02 at the Cassini Division, the cloud tops at 1.
// The Sun stands beyond the planet. The Shadow is not a dimmer: it is the Sun going down behind Saturn, and coming up again. What is dark on the rings is worked out, not painted.
const RG=[[0,2.335,34],[3800,2.266,34],[8800,2.07,33],[9800,2.005,32],[13150,1.952,21],[15500,1.88,8],[17900,1.78,20],[18700,1.74,29],[21000,1.60,50],[23200,1.45,62],[27000,1.10,66],[60000,1.06,66]];   // [how far along, how many radii out, how far round to port]
function along(L,s){let i=0;while(i<L.length-2&&s>L[i+1][0])i++;const a=L[i],b=L[i+1];let k=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));const kk=k*k*(3-2*k);k=k*0.6+kk*0.4;return a.map(function(v,j){return v+(b[j]-v)*k;});}
function ringProfile(){   // how much ice, from 1.10 to 2.40 Saturn radii: the C ring thin, B thick, the Division, A with its two gaps, and F a thread
  const N=2048,a=new Uint8Array(N*4);let sd=7;const rnd=function(){sd=(sd*16807)%2147483647;return sd/2147483647;};
  const oct=[];[14,40,110,300,800].forEach(function(n,k){const v=[];for(let i=0;i<=n+1;i++)v.push(rnd());oct.push([n,v,[0.34,0.26,0.18,0.13,0.09][k]]);});
  const nz=function(x,f){let r=0;for(let k=f||0;k<5;k++){const n=oct[k][0],p=x*n,i=Math.floor(p),t=p-i,u=t*t*(3-2*t);r+=(oct[k][1][i]*(1-u)+oct[k][1][i+1]*u)*oct[k][2];}return r;};
  const st=function(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  for(let i=0;i<N;i++){const x=i/(N-1),r=1.10+x*1.30,n=nz(x),f=nz(x,2)/0.40;let t=0,w=0.5;
    if(r>1.235&&r<1.527){t=0.07+0.14*Math.pow(f,3)+0.10*st(1.40,1.527,r);w=0.25;}
    if(r>=1.527&&r<1.951){t=0.55+0.55*n+0.35*(f-0.5);if(r>1.66)t+=0.20;t*=st(1.527,1.532,r);w=0.70;}
    if(r>=1.951&&r<2.027){t=0.045+0.11*st(1.975,1.98,r)*st(2.018,2.010,r)*(0.6+0.8*f);w=0.30;if(r<1.957)t=0.004;}
    if(r>=2.027&&r<2.269){t=0.44+0.30*(n-0.45)+0.22*(f-0.5);w=0.60;if(Math.abs(r-2.2145)<0.0030)t=Math.abs(r-2.2145)<0.0004?0.12:0.0;if(Math.abs(r-2.2642)<0.0016)t=0.0;}
    if(Math.abs(r-2.326)<0.012){const q=(r-2.326)/0.0028,q2=(r-2.332)/0.0016,q3=(r-2.319)/0.0014;t=0.42*Math.exp(-q*q)+0.22*Math.exp(-q2*q2)+0.18*Math.exp(-q3*q3)+0.03;w=0.5;}
    a[i*4]=Math.max(0,Math.min(255,t*200));a[i*4+1]=Math.max(0,Math.min(255,(w+(f-0.5)*0.35)*255));a[i*4+2]=0;a[i*4+3]=255;}
  const T0=new THREE.DataTexture(a,N,1,THREE.RGBAFormat);T0.minFilter=T0.magFilter=THREE.LinearFilter;T0.needsUpdate=true;return T0;
}
const SATG=`
  uniform sampler2D tR;uniform vec3 uC,uL,uCam;uniform float uR,uT,uS0,uLit,uRg,uPl;
  const float OB=1.1086;                                            // it bulges: a tenth wider than it is tall
  float hitS(vec3 p,vec3 d){vec3 o=p-uC;o.y*=OB;vec3 e=d;e.y*=OB;float A=dot(e,e),B=dot(o,e),C2=dot(o,o)-uR*uR;float h=B*B-A*C2;return (-B-sqrt(max(0.0,h)))/A;}
  float missS(vec3 p,vec3 d){vec3 o=p-uC;o.y*=OB;vec3 e=normalize(vec3(d.x,d.y*OB,d.z));float B=dot(o,e);return B>0.0?9.0:sqrt(max(0.0,dot(o,o)-B*B))/uR;}     // how wide of the planet it passes
  vec2 ice(float r){return texture2D(tR,vec2((r-1.10)/1.30,0.5)).rg*step(1.10,r)*step(r,2.40);}
`;
function ringfall(o){
  const U={tR:{value:ringProfile()},uC:{value:new V3()},uL:{value:new V3(0.1530,0.2079,-0.9661)},uCam:{value:new V3()},uR:{value:1900},uS0:{value:0},uLit:{value:1},uRg:{value:1},uPl:{value:-3.6}};
  const m=dome(NOISE+SATG+`varying vec3 vD;
    float zone(float y){return n3(vec3(y*9.0,1.0,1.0))*0.5+n3(vec3(y*23.0,5.0,1.0))*0.32+n3(vec3(y*61.0,9.0,1.0))*0.18;}
    void main(){vec3 d=normalize(vD);vec3 col=vec3(0.0);float al=0.0;
      // the planet
      float ms=missS(uCam,d);float px=min(0.02,fwidth(ms));float cov=1.0-smoothstep(1.0-px*0.8,1.0+px*0.8,ms);float t=cov>0.0?hitS(uCam,d):-1.0;vec3 sky=vec3(0.0);
      if(t>0.0){vec3 p=uCam+d*t-uC;vec3 n=normalize(vec3(p.x,p.y*OB*OB,p.z));float mu=max(0.0,-dot(n,d)),l=dot(n,uL);
        float la=p.y*OB/uR;float w=(n3(vec3(n.x*5.0,la*26.0,n.z*5.0)+vec3(uT*0.01,0.0,0.0))-0.5)*0.022+(n3(vec3(n.x*17.0,la*70.0,n.z*17.0))-0.5)*0.008;float z=zone(la+w);
        vec3 a=mix(vec3(0.50,0.385,0.235),vec3(0.86,0.74,0.53),smoothstep(0.25,0.78,z));a=mix(a,vec3(0.60,0.56,0.50),smoothstep(0.72,0.98,abs(la))*0.6);
        float day=smoothstep(-0.055,0.30,l);
        // the rings lay their own shadow across it
        float sh=1.0;if(uL.y*-p.y>0.0){vec3 q=p+uL*(-(p.y)/uL.y);sh=exp(-ice(length(q.xz)/uR).x*3.4*1.275);}
        col=a*(day*sh*0.66*vec3(1.0,0.97,0.90)*(0.55+0.45*mu));
        col+=vec3(1.0,0.80,0.52)*pow(1.0-mu,5.0)*smoothstep(-0.30,0.25,l)*0.62;                    // its edge, with the Sun behind
        float rs=max(0.0,n.y+0.12)*(1.0-smoothstep(0.55,1.0,n.y));col+=a*vec3(0.95,0.90,0.80)*0.19*rs*uRg*(0.35+0.65*uLit);   // ringlight on its night
        col+=a*0.010;col*=cov;al=cov;}
      float x=max(0.0,ms-1.0);vec3 sd=uL;float ds=dot(d,sd);
      {float lm=smoothstep(0.80,0.99,ds)*0.9+0.16;sky+=vec3(1.0,0.74,0.44)*(exp(-x*230.0)*1.15+exp(-x*34.0)*0.12)*lm*step(ms,5.0);}
      // the Sun: nine and a half times further than ours. small, and still too much
      {float an=acos(clamp(ds,-1.0,1.0));sky+=vec3(1.0,0.96,0.88)*(6.0*exp(-an*an*62000.0)+0.55*exp(-an*52.0)+0.13*exp(-an*11.0)+0.030*exp(-an*3.2))*smoothstep(1.0,1.004,ms);}
      col+=sky*(1.0-cov);
      // the sheet
      float hh=uCam.y-uPl;float tp=-hh/d.y;vec2 pw=uCam.xz+d.xz*tp;float fr0=fwidth(length(pw-uC.xz)/uR);float fp0=max(length(dFdx(pw)),length(dFdy(pw)));      // asked out here: inside a branch some phones answer nonsense
      if(tp>0.0&&uRg>0.01){float bh=(t>0.0&&tp>t)?1.0-cov:1.0;vec3 p=uCam+d*tp;vec2 rv=p.xz-uC.xz;float r=length(rv)/uR;vec2 ic=ice(r);float fr=fr0;
        vec2 a0=ice(r-fr*0.4),a1=ice(r+fr*0.4);ic=(ic+a0+a1)/3.0;                      // never sharper than you could see
        vec2 w=vec2(p.x,uS0-p.z);float fp=fp0;
        // close to, it is not smooth: clumps, drawn out by the pull into long slanted wakes, and in them the ice itself
        float c0=n2(vec2(w.x*0.012+w.y*0.004,w.y*0.0045-w.x*0.0012)),c1=n2(vec2(w.x*0.055+w.y*0.020,w.y*0.013-w.x*0.005)),c2=n2(vec2(w.x*0.23+w.y*0.07,w.y*0.075-w.x*0.02)),c3=n2(w*vec2(0.9,0.7));
        float k1=1.0-smoothstep(14.0,60.0,fp),k2=1.0-smoothstep(3.0,14.0,fp),k3=1.0-smoothstep(0.7,3.5,fp);
        float rl=length(rv);float kf=1.0-smoothstep(20.0,70.0,fr*uR);float kn=smoothstep(60.0,420.0,tp);float rg=(n2(vec2(rl/130.0,1.0))-0.5)*0.9+(n2(vec2(rl/41.0,7.0))-0.5)*0.8*(1.0-smoothstep(8.0,26.0,fr*uR))+(n2(vec2(rl/13.0,3.0))-0.5)*0.6*(1.0-smoothstep(3.0,9.0,fr*uR));     // ringlets in the ringlets
        float cl=0.5+rg*(0.25+0.75*kn)+(c0-0.5)*0.42+(c1-0.5)*0.55*k1+(c2-0.5)*0.55*k2+(c3-0.5)*0.40*k3;
        float den=ic.x*1.275;float loc=clamp(den*(0.35+1.35*cl),0.0,1.6);
        float op=1.0-exp(-loc*(1.5+0.10/max(0.012,-d.y)));
        // stones you could count
        float st=0.0,sg=0.0;for(int i=0;i<2;i++){float cs=i==0?0.55:0.95;float kk=1.0-smoothstep(cs*0.10,cs*0.42,fp);if(kk<=0.0)continue;vec2 g=w/cs+float(i)*17.0;vec2 gi=floor(g);vec2 o2=vec2(h2(gi+1.1),h2(gi+4.7))*0.5+0.25;float rr=0.14+0.26*h2(gi+9.3);vec2 q=(g-gi-o2)/rr;float q2=dot(q,q);
          if(q2<1.0&&h2(gi+2.2)<loc*1.1){vec3 n=vec3(q.x,sqrt(1.0-q2),-q.y);n=normalize(n+(vec3(n2(g*9.0),n2(g*9.0+5.0),n2(g*9.0+11.0))-0.5)*0.7);float b=0.18+0.95*max(0.0,dot(n,uL))+0.35*pow(max(0.0,1.0-n.y),2.0);sg=mix(sg,b*(0.6+0.7*h2(gi+6.6)),kk);st=max(st,kk);}}
        // is the Sun behind Saturn, from here?
        float ms2=missS(p,uL);float lit=smoothstep(0.985,1.012,ms2);float red=exp(-pow((ms2-1.0)/0.012,2.0));
        float ph=0.62+1.9*pow(max(0.0,dot(d,normalize(vec3(uL.x,-uL.y,uL.z)))),9.0)+0.5*pow(max(0.0,dot(d,uL)),3.0);       // brightest under the Sun
        vec3 ca=mix(vec3(0.40,0.335,0.26),vec3(0.80,0.755,0.67),clamp(ic.y*1.15+(cl-0.5)*0.5,0.0,1.0));
        vec3 c=ca*(0.09+0.30*clamp(cl,0.0,1.3)+0.075*sg*st)*ph*lit*vec3(1.0,0.96,0.89);c*=1.0-0.12*st*(1.0-step(0.001,sg));
        c+=ca*vec3(1.0,0.45,0.18)*red*0.10;
        float sat=0.5+0.5*dot(normalize(vec3(uC.x-p.x,0.0,uC.z-p.z)),vec3(uL.x,0.0,uL.z));c+=ca*vec3(0.9,0.72,0.48)*0.020*(1.2-sat)/(r*r)*(0.4+cl);                 // Saturnlight
        c+=ca*0.0045;
        op*=uRg*bh;col=col*(1.0-op)+c*op;al=max(al,op);}
      gl_FragColor=vec4(col,1.0);
      #include <tonemapping_fragment>
      gl_FragColor.a=clamp(al,0.0,1.0);}`,U,-20,PREMUL);
  m.material.extensions={derivatives:true};m.visible=false;
  // the sheet, in the round: small ice, all round you. too small to matter. what matters is bigger than you are used to
  const NPB=LO?900:2600,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  const sd=new Float32Array(NPB*4);for(let i=0;i<NPB*4;i++)sd[i]=Math.random();g.setAttribute('sd',new THREE.InstancedBufferAttribute(sd,4));g.instanceCount=NPB;
  const PU={uS0:U.uS0,uLit:U.uLit,uDn:{value:0.5},uRg:U.uRg,uL:U.uL,uCam:U.uCam};
  const peb=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:PU,transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 sd;uniform float uS0,uDn;uniform vec3 uCam;varying vec2 q;varying float vS,vA;void main(){q=position.xy;vS=sd.w;float L=430.0;float z=mod(sd.x*L+uS0,L)-L+18.0;float yy=sd.y*sd.y;vec3 p=vec3((sd.z*2.0-1.0)*95.0+uCam.x,-3.5+yy*5.6,z);
      float sz=0.045+0.20*sd.w*sd.w*sd.w;vec4 c=viewMatrix*vec4(p,1.0);vA=step(fract(sd.w*7.13+sd.x),0.10+uDn)*smoothstep(-412.0,-300.0,z)*smoothstep(3.0,9.0,-c.z);if(vA<0.01)sz=0.0;c.xy+=position.xy*sz;gl_Position=projectionMatrix*c;}`,
    fragmentShader:NOISE+`uniform float uLit,uRg;uniform vec3 uL;varying vec2 q;varying float vS,vA;void main(){float r2=dot(q,q)*(1.0+0.9*(n2(q*2.0+vS*90.0)-0.5));if(r2>1.0)discard;vec3 n=vec3(q,sqrt(max(0.0,1.0-r2)));n=normalize(n+(vec3(n2(q*3.0+vS*50.0),n2(q*3.0+vS*70.0+9.0),0.5)-0.5)*0.9);
      vec3 l=normalize((viewMatrix*vec4(uL,0.0)).xyz);float b=0.10+0.80*max(0.0,dot(n,l))+0.55*pow(1.0-n.z,2.0)*max(0.0,-l.z);gl_FragColor=vec4(vec3(0.92,0.88,0.80)*b*(0.03+0.97*uLit)*0.85,vA*uRg*smoothstep(1.0,0.75,r2));}`}));
  peb.frustumCulled=false;peb.renderOrder=-3;peb.visible=false;O.scene.add(peb);
  later(function(){hide([o.saturn,o.farRing,o.sheetTop,o.sheetBot,o.shadowBand]);m.visible=true;peb.visible=true;
    o.sun.position.set(-520,560,-60);});
  if(o.daphnis)later(function(){const w=setInterval(function(){if(!window.MOONMACHINES||!window.MOONMACHINES.stonesReady||O.busy())return;clearInterval(w);const d=o.daphnis;d.geometry=o.astGeos[0];d.material=o.astMat.clone();d.material.onBeforeCompile=o.astMat.onBeforeCompile;d.material.fog=false;d.scale.set(11,7.5,9);d.rotation.set(0.2,0.8,0.1);},400);});
  FR.push(function(s,cam){const g=along(RG,s),a=g[2]*Math.PI/180,D=g[1]*U.uR.value;{let q=Math.max(0,Math.min(1,(s-22000)/4400));q=q*q*(3-2*q);const dip=q*Math.PI/2,D2=D+(U.uR.value*1.012-D)*q;     // you do not arrive beside a planet. it rolls under you
      U.uC.value.set(-Math.sin(a)*D2*Math.cos(dip),U.uPl.value-Math.sin(dip)*D2,-Math.cos(a)*D2*Math.cos(dip));}U.uCam.value.copy(cam.position);U.uS0.value=s;U.uLit.value=Math.min(1,O.light());
    const f=Math.max(0,Math.min(1,(s-23600)/2600));U.uRg.value=1-f;PU.uDn.value=Math.min(0.9,o.den(s));});
}
// a smudge standing over the ring: dust, lifted by charge. nobody is sure how
function smudge(mesh){const op={value:0};mesh.geometry=new THREE.PlaneGeometry(44,15);const sd=Math.random()*40;const old=mesh.material;
  mesh.material=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T},transparent:true,opacity:old.opacity,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;varying float vD;void main(){u=uv*2.0-1.0;vec4 c=modelViewMatrix*vec4(position,1.0);vD=-c.z;gl_Position=projectionMatrix*c;}',
    fragmentShader:NOISE+'uniform float uO,uT;varying vec2 u;varying float vD;void main(){vec2 p=u*vec2(2.4,1.1)+'+sd.toFixed(2)+';float n=n2(p+n2(p*2.1+uT*0.12)*1.2)*0.6+n2(p*4.3-uT*0.10)*0.4;float f=smoothstep(1.0,0.1,length(u))*smoothstep(0.25,0.8,n);gl_FragColor=vec4(vec3(0.62,0.66,0.80)*f*uO*1.8*smoothstep(4.0,40.0,vD),1.0);}'});
  mesh.onBeforeRender=function(){op.value=mesh.material.opacity;};}

// ---------------------------------------------------------------- THE CROSSING
// The Moon, near side: seas, great craters and rays where they are; lit once, properly, with the Sun low to starboard, and looked at here.
const BALL='varying vec3 vN;varying vec3 vP;uniform vec3 uO;void main(){vec4 w=modelMatrix*vec4(position,1.0);vP=w.xyz;vN=w.xyz-modelMatrix[3].xyz;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=min(gl_Position.z,gl_Position.w*0.99995);}';      // however far, it is there
const SUNR=new V3(0.70,0.25,0.62).normalize();
function crossing(o){
  tex('moon',{an:8}).then(function(t){later(function(){const m=o.moon;m.geometry=new THREE.SphereGeometry(1700,LO?96:160,LO?64:110);m.renderOrder=-4;
    m.frustumCulled=false;m.material=new THREE.ShaderMaterial({transparent:true,uniforms:{tM:{value:t}},vertexShader:BALL,fragmentShader:NOISE+`uniform sampler2D tM;varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN);float c=acos(clamp(n.z,-1.0,1.0));vec2 u=n.xy/max(length(n.xy),1e-5)*c/1.5358897*0.5+0.5;
        vec3 t=texture2D(tM,u).rgb;float L=t.r*t.r*0.34,E=t.g*t.g*0.34;vec3 V=normalize(cameraPosition-vP);
        float d=distance(cameraPosition,vP);float k=smoothstep(2600.0,900.0,d);if(k>0.0){float g=n3(n*900.0)*0.5+n3(n*2300.0)*0.5;L*=1.0+(g-0.5)*0.34*k;}         // close to, there is grain in it
        vec3 tint=mix(vec3(1.0,0.985,0.955),mix(vec3(0.93,0.97,1.03),vec3(1.05,0.985,0.90),t.b),0.55);
        gl_FragColor=vec4(tint*L*3.0+vec3(0.35,0.52,1.0)*E*0.085,1.0);          // and on its night, the light of home
        #include <tonemapping_fragment>
      }`});});}).catch(warn);
  // the station: the deck they stand on and the gantry they go out under
  Promise.all([fetch(BASE+'station.bin?v='+V).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}),tex('station-color',{an:8}),tex('station-orm',{an:4}),tex('station-normal',{an:8})]).then(function(r){later(function(){
    const b=r[0],dv=new DataView(b),hl=dv.getUint32(0,true),D=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let at=4+hl;const nv=D.nv;
    const cl=new Uint8Array(b,at,nv*4);at+=nv*4;const ix=D.i32?new Uint32Array(b,at,D.ni):new Uint16Array(b,at,D.ni);at+=D.ni*(D.i32?4:2);at+=(4-at%4)%4;const p=new Int16Array(b,at,nv*3);at+=nv*6;const nn=new Int8Array(b,at,nv*3);
    const P=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)P[i]=p[i]*D.s;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(nn),3,true));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(cl),4,true));g.setIndex(new THREE.BufferAttribute(ix.slice(),1));g.boundingSphere=new THREE.Sphere(new V3(0,2,0),28);
    const env=window.MOONMACHINES&&window.MOONMACHINES.env?window.MOONMACHINES.env():null;
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.52,metalness:0.35,envMap:env,envMapIntensity:1.3});
    m.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','float lamp=vColor.a;diffuseColor.rgb*=vColor.rgb*vColor.rgb*1.9;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.0,0.93,0.80)*1.6*lamp;');};
    const f=new THREE.Mesh(g,m);f.position.y=0.4;
    const q=new THREE.PlaneGeometry(34,30);q.rotateX(-Math.PI/2);const qp=q.attributes.position,uv=q.attributes.uv;for(let i=0;i<qp.count;i++)uv.setXY(i,0.5-qp.getX(i)/34,0.5+qp.getZ(i)/30);q.translate(0,0.4,0);
    r[1].encoding=THREE.sRGBEncoding;const dm=new THREE.MeshStandardMaterial({map:r[1],roughnessMap:r[2],metalnessMap:r[2],normalMap:r[3],roughness:1,metalness:1,envMap:env,envMapIntensity:1.2});
    o.deck.geometry=q;o.deck.material=dm;o.deck.add(f);hide(o.gantry);
    o.scene.children.slice().forEach(function(c){const k=c.geometry&&c.geometry.parameters;if(k&&k.width===0.3&&k.height===0.12&&k.depth===30)skin(c,'uniform float uO,uT;varying vec2 u;varying vec3 vP;void main(){float x=u.x*2.0-1.0;float z=u.y*15.0;float d=abs(fract(z)-0.5)*2.0;float f=exp(-x*x*60.0)*0.35+exp(-(x*x*26.0+d*d*22.0))*1.5+exp(-x*x*3.5)*0.10*(1.0-x*x);gl_FragColor=vec4(vec3(0.55,0.72,1.0)*f*uO*1.3,1.0);}',2.6,30);});
    window.MOONSKY.station=true;});}).catch(warn);
  // the visitor: a comet. dark ice with its own weather, the only light in the Nothing. its tail blows away from the Sun, which is ahead, so it streams toward you
  if(o.visitor)later(function(){const v=o.visitor,q='varying vec2 q;void main(){q=position.xy*2.0;vec4 c=modelViewMatrix*vec4(0.0,0.0,0.0,1.0);c.xy+=position.xy*2.0*SZ;gl_Position=projectionMatrix*c;}';
    const soft=function(b,sz,k,frag){const op={value:0};const m=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T},transparent:true,opacity:b.material.opacity,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:q.replace('SZ',sz.toFixed(1)),fragmentShader:NOISE+frag});
      b.geometry=new THREE.PlaneGeometry(1,1);b.material=m;b.frustumCulled=false;b.onBeforeRender=function(){op.value=m.opacity*k;};};
    soft(v.coma,26,3.6,'uniform float uO,uT;varying vec2 q;void main(){float r=length(q);float a=atan(q.y,q.x);float j=0.55+0.9*pow(n3(vec3(cos(a)*2.2,sin(a)*2.2,uT*0.10-r*1.6)),1.5);float f=exp(-r*13.0)*1.5+exp(-r*5.0)*0.42*j;gl_FragColor=vec4(vec3(0.70,0.90,0.96)*f*smoothstep(1.0,0.55,r)*uO,1.0);}');
    soft(v.coma2,74,3.2,'uniform float uO,uT;varying vec2 q;void main(){float r=length(q);gl_FragColor=vec4(vec3(0.34,0.62,0.66)*exp(-r*4.2)*smoothstep(1.0,0.5,r)*uO,1.0);}');
    const op={value:0},t=v.tail,m=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T},transparent:true,opacity:t.material.opacity,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
      vertexShader:'varying float h;varying vec3 n,p,l;void main(){h=uv.y;l=position;n=normalize(normalMatrix*normal);vec4 c=modelViewMatrix*vec4(position,1.0);p=c.xyz;gl_Position=projectionMatrix*c;}',
      fragmentShader:NOISE+'uniform float uO,uT;varying float h;varying vec3 n,p,l;void main(){float f=abs(dot(normalize(n),normalize(-p)));float a=atan(l.z,l.x);float s=n3(vec3(cos(a)*3.0,sin(a)*3.0,h*3.0+uT*0.35))*0.6+n3(vec3(cos(a)*9.0,sin(a)*9.0,h*7.0+uT*0.7))*0.4;float k=pow(f,1.6)*smoothstep(0.18,0.8,s)*pow(h,1.5)*smoothstep(4.0,40.0,length(p));gl_FragColor=vec4(mix(vec3(0.62,0.60,0.52),vec3(0.60,0.84,0.92),h)*k*uO*5.0,1.0);}'});
    t.geometry=new THREE.ConeGeometry(17,190,72,24,true);t.position.z=94;t.material=m;t.frustumCulled=false;t.onBeforeRender=function(){op.value=m.opacity;};
    const w=setInterval(function(){if(!window.MOONMACHINES||!window.MOONMACHINES.stonesReady||O.busy())return;clearInterval(w);const g=o.rocks;v.core.geometry=g.geos[0];const cm=g.mat.clone();cm.onBeforeCompile=g.mat.onBeforeCompile;cm.fog=false;if(cm.color)cm.color.setRGB(0.55,0.60,0.66);if(cm.emissive){cm.emissive.setRGB(0.10,0.17,0.19);}v.core.material=cm;v.core.scale.set(3.4,2.6,2.9);},400);});
  // the ringed world you pass
  later(function(){const p=o.planet,r=o.pring;const RT={value:ringProfile()};p.geometry=new THREE.SphereGeometry(240,96,64);p.frustumCulled=false;p.material=new THREE.ShaderMaterial({transparent:true,uniforms:{uT:T,uL:{value:SUNR},tR:RT},vertexShader:BALL,fragmentShader:NOISE+`uniform float uT;uniform vec3 uL;uniform sampler2D tR;varying vec3 vN;varying vec3 vP;
      const vec3 RN=vec3(0.0,0.3153,0.9490);
      void main(){vec3 n=normalize(vN);vec3 V=normalize(cameraPosition-vP);float mu=max(0.0,dot(n,V)),l=dot(n,uL);vec3 ax=normalize(vec3(0.10,0.95,0.30));float la=dot(n,ax);
        float w=(n3(n*vec3(3.0,9.0,3.0)+uT*0.01)-0.5)*0.10+(n3(n*vec3(9.0,26.0,9.0))-0.5)*0.035;float y=la+w;float z=n3(vec3(y*7.0,1.0,1.0))*0.5+n3(vec3(y*19.0,5.0,1.0))*0.3+n3(vec3(y*50.0,9.0,1.0))*0.2;
        vec3 a=mix(vec3(0.24,0.125,0.070),vec3(0.62,0.42,0.26),smoothstep(0.25,0.75,z));a=mix(a,vec3(0.72,0.60,0.46),smoothstep(0.70,0.9,z)*0.6);
        float sh=1.0;float dn=dot(uL,RN);float tt=-dot(vN,RN)/dn;if(tt>0.0){float r=length(vN+uL*tt)/240.0;sh=1.0-0.75*texture2D(tR,vec2((r*1.27-1.10)/1.30,0.5)).r;}
        vec3 c=a*(smoothstep(-0.06,0.5,l)*sh*0.80*(0.5+0.5*mu)+0.010)+vec3(1.0,0.70,0.45)*pow(1.0-mu,4.0)*smoothstep(-0.2,0.5,l)*0.16;gl_FragColor=vec4(c,1.0);
        #include <tonemapping_fragment>
      }`});
    r.geometry=new THREE.RingGeometry(290,452,160,1);r.rotation.x=1.25;r.material=new THREE.ShaderMaterial({uniforms:{uL:{value:SUNR},tR:RT},transparent:true,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},vertexShader:BALL,fragmentShader:`uniform vec3 uL;uniform sampler2D tR;varying vec3 vN;varying vec3 vP;
      void main(){float r=length(vN)/240.0;float fw=fwidth(r)*1.27/1.30;float rx=(r*1.27-1.10)/1.30;vec2 q=vec2(0.0);for(int i=0;i<7;i++)q+=texture2D(tR,vec2(rx+(float(i)-3.0)*fw*0.33,0.5)).rg/7.0;vec3 o=vN;float b=dot(o,uL);float m=sqrt(max(0.0,dot(o,o)-b*b));float lit=b>0.0?1.0:smoothstep(232.0,246.0,m);
        vec3 c=mix(vec3(0.34,0.27,0.21),vec3(0.78,0.68,0.56),q.y)*(0.62*lit+0.015);float a=(1.0-exp(-q.x*3.2))*smoothstep(1.21,1.24+fw,r)*smoothstep(1.875,1.835-fw,r);gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
      }`});r.renderOrder=-6;p.renderOrder=-7;r.frustumCulled=false;
    // home, behind you
    const h=o.home;h.geometry=new THREE.SphereGeometry(60,64,48);h.material=new THREE.ShaderMaterial({uniforms:{uT:T,uL:{value:SUNR}},vertexShader:BALL,fragmentShader:NOISE+`uniform float uT;uniform vec3 uL;varying vec3 vN;varying vec3 vP;
      float fb(vec3 p){return n3(p)*0.5+n3(p*2.1)*0.27+n3(p*4.3)*0.15+n3(p*8.9)*0.08;}
      void main(){vec3 n=normalize(vN);vec3 V=normalize(cameraPosition-vP);float mu=max(0.0,dot(n,V)),l=dot(n,uL);float ld=smoothstep(0.52,0.56,fb(n*1.7+4.0));vec3 a=mix(vec3(0.012,0.040,0.115),mix(vec3(0.10,0.13,0.05),vec3(0.34,0.27,0.16),smoothstep(0.4,0.6,fb(n*4.0))),ld);a=mix(a,vec3(0.7),smoothstep(0.86,0.93,abs(n.y)));
        float cl=smoothstep(0.50,0.74,fb(n*vec3(2.6,4.4,2.6)+vec3(uT*0.004,0.0,0.0)+fb(n*3.0)*0.9));a=mix(a,vec3(0.82),cl*0.9);float day=smoothstep(-0.08,0.35,l);vec3 hv=normalize(uL+V);
        vec3 c=a*day*1.25+vec3(1.0,0.9,0.75)*pow(max(0.0,dot(n,hv)),60.0)*(1.0-ld)*(1.0-cl)*day*0.7+vec3(0.28,0.52,1.0)*pow(1.0-mu,3.0)*(0.05+0.75*smoothstep(-0.25,0.5,l))+vec3(1.0,0.62,0.28)*ld*(1.0-day)*smoothstep(0.62,0.72,n3(n*40.0))*0.35*(1.0-cl);gl_FragColor=vec4(c,1.0);
        #include <tonemapping_fragment>
      }`});});
}

const MAKE={well:well,behemoth:behemoth,ringfall:ringfall,crossing:crossing,ironlight:function(){}};
// ---------------------------------------------------------------- struck: what flies off. the same in every world, made of whatever you hit
const HITC={still:[[1.0,0.74,0.48],[0.50,0.55,0.62]],metronome:[[1.0,0.66,0.34],[0.26,0.26,0.29]],fathom:[[0.86,0.94,1.0],[0.42,0.52,0.60]],crescent:[[1.0,0.84,0.46],[0.40,0.36,0.24]],mariner:[[1.0,0.74,0.46],[0.36,0.25,0.17]],echo:[[1.0,0.56,0.22],[0.20,0.11,0.06]],crossing:[[1.0,0.58,0.22],[0.42,0.38,0.34]],ringfall:[[0.86,0.94,1.0],[0.55,0.62,0.72]],ironlight:[[1.0,0.46,0.12],[0.60,0.16,0.05]],behemoth:[[0.20,0.25,0.42],[0.40,0.48,0.95]],well:[[1.0,0.60,0.24],[0.50,0.18,0.05]]};
const HITS=[];let HGEO=null;
function strike(x,y,s,side,size,speed){
  if(!HGEO){const n=LO?46:90;HGEO=new THREE.InstancedBufferGeometry();HGEO.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));HGEO.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=Math.random();HGEO.setAttribute('sd',new THREE.InstancedBufferAttribute(a,4));HGEO.instanceCount=n;}
  let h=HITS.find(function(q){return q.t>1.6;});
  if(!h){if(HITS.length>4)return;const c=HITC[WORLD]||HITC.crossing;h={t:9,u:{uA:{value:9},uP:{value:new V3()},uSd:{value:0},uSz:{value:1},uV:{value:300},uR:{value:0},c0:{value:new V3().fromArray(c[0])},c1:{value:new V3().fromArray(c[1])}}};
    h.m=new THREE.Mesh(HGEO,new THREE.ShaderMaterial({uniforms:h.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
      vertexShader:`attribute vec4 sd;uniform float uA,uSd,uSz,uV,uR;uniform vec3 uP;varying vec2 q;varying float vK,vL;void main(){q=position.xy;float big=step(0.86,sd.w);vK=big;float an=fract(sd.x+uR)*6.2832;float sp=(4.0+26.0*sd.y*sd.y)*(0.7+0.5*uSz);
        float dr=exp(-uA*1.1);float go=(1.0-dr)/1.1;vec3 v=vec3(cos(an)*sp+uSd*13.0,sin(an)*sp*0.8+3.0,-uV*(0.45+0.70*sd.z));vec3 p=uP+vec3(v.xy*go,v.z*uA);float life=0.35+0.95*fract(sd.w*7.7);vL=max(0.0,1.0-uA/life);
        vec4 a=viewMatrix*vec4(p,1.0),b=viewMatrix*vec4(p-(v+vec3(0.0,0.0,uV))*vec3(1.0,1.0,0.9)*mix(0.028,0.006,big),1.0);vec2 d=a.xy/-a.z-b.xy/-b.z;float l=length(d);d=l>1e-5?d/l:vec2(0.0,1.0);vec2 n=vec2(-d.y,d.x);float w=mix(0.040,0.60+uA*3.4,big)*(0.6+0.5*uSz);
        vec4 c=mix(b,a,q.y*0.5+0.5);c.xy+=n*q.x*w+d*q.y*w;if(vL<=0.0||a.z>-1.5)c=vec4(0.0,0.0,10.0,1.0);gl_Position=projectionMatrix*c;}`,
      fragmentShader:'uniform vec3 c0,c1;varying vec2 q;varying float vK,vL;void main(){float r=length(q);float f=smoothstep(1.0,0.0,r);vec3 c=vK>0.5?c1*f*f*0.55*vL:mix(c0,vec3(1.0),vL*vL*0.25)*f*vL*1.15;gl_FragColor=vec4(c,1.0);}'}));
    h.m.frustumCulled=false;h.m.visible=false;O.scene.add(h.m);HITS.push(h);}
  h.t=0;h.s=s;h.at=performance.now();h.u.uP.value.set(x,y,0);h.u.uSd.value=side;h.u.uSz.value=0.4+size;h.u.uV.value=speed;h.u.uR.value=Math.random();h.m.visible=true;
}
FR.push(function(s){for(let i=0;i<HITS.length;i++){const h=HITS[i];if(!h.m.visible)continue;h.t=(performance.now()-h.at)/1000;h.u.uA.value=h.t;h.u.uP.value.z=-(h.s-s);if(h.t>1.6)h.m.visible=false;}});
window.MOONSKY={
  strike:function(){try{strike.apply(null,arguments);}catch(e){}},
  threads:threads,smudge:smudge,
  begin:function(world,o){O=o;WORLD=world;GOV.r=O.renderer.getPixelRatio();try{const q=JSON.parse(localStorage.getItem('moonline.sharp')||'null');if(q&&!o.noGov&&q.r<GOV.r&&Date.now()-q.at<7*864e5)ratio(q.r);}catch(e){}
    try{far(o);if(MAKE[world])MAKE[world](o);if(o.threads)threads(o.threads.list,o.threads.rgb);}catch(e){warn(e);}
    setInterval(flush,250);later(function(){window.MOONSKY.ready=true;});},
  quality:GOV,
  frame:function(s,cam){if(O.busy()&&!O.noGov)govern();else{GOV.t=performance.now();GOV.n=0;GOV.sum=0;GOV.last=0;}
    T.value=(performance.now()/1000)%7200;for(let i=0;i<FR.length;i++)FR[i](s,cam);}
};
})();
