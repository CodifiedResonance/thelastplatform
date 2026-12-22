/* MOONLINE machines: modelled and worn in Blender, flown here.
   Drawing only. A world builds its plain machine as it always did; when the made one has arrived it takes its place.
   Same size, same place, nothing the crossing can feel. If anything here fails, the plain machine flies on. */
(function(){
'use strict';
if(!window.THREE||!THREE.PMREMGenerator||!window.fetch)return;
const V='1',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
// a phone gets the smaller skins: same shapes, a quarter of the memory
const LO=(function(){try{return window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const dsin=Math.sin;
function matGlow(c,op){return new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op===undefined?0.85:op,blending:THREE.AdditiveBlending,depthWrite:false});}
let SOFT=null;
function ember(r,c){   // a hot spot with no edge
  if(!SOFT){const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fff');g.addColorStop(0.35,'#c8c8c8');g.addColorStop(0.7,'#3c3c3c');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,64);SOFT=new THREE.CanvasTexture(k);}
  const m=matGlow(c,1);m.map=SOFT;return new THREE.Mesh(new THREE.CircleGeometry(r,28),m);
}
let renderer=null,ENV=null;
const KIT={},WAIT=[];
// what they reflect: almost nothing. one far sun, a breath of starlight, the dark.
function env(){
  if(ENV)return ENV;
  const es=new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`varying vec3 d;void main(){vec3 v=normalize(d);
      float s=max(dot(v,normalize(vec3(0.52,0.76,0.39))),0.0);
      float b=max(dot(v,normalize(vec3(-0.80,0.12,-0.58))),0.0);
      float bn=(v.x*0.35+v.y*0.9+0.10)/0.16;float band=exp(-bn*bn);
      vec3 c=vec3(0.020,0.024,0.036)*max(0.0,0.6+0.6*v.y)+band*vec3(0.060,0.066,0.085);
      c+=vec3(1.0,0.94,0.85)*(pow(s,90.0)*9.0+pow(s,7.0)*0.22);
      c+=vec3(0.45,0.58,0.85)*pow(b,14.0)*0.55;
      gl_FragColor=vec4(c,1.0);
      #include <encodings_fragment>
    }`})));
  const pm=new THREE.PMREMGenerator(renderer);ENV=pm.fromScene(es,0,0.1,100).texture;pm.dispose();return ENV;
}
function load(key){
  if(KIT[key])return KIT[key].p;
  const K=KIT[key]={ready:false};
  const tex=function(n,srgb){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+key+'-'+n+(LO?'-1k':'')+'.webp?v='+V,function(t){
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(srgb)t.encoding=THREE.sRGBEncoding;ok(t);},undefined,no);});};
  const geo=fetch(BASE+key+'.bin?v='+V).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(b){
    const dv=new DataView(b),hl=dv.getUint32(0,true),D=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));
    const o=4+hl,nv=D.nv,p=new Int16Array(b,o,nv*3),u=new Uint16Array(b,o+nv*6,nv*2),ix=D.i32?new Uint32Array(b,o+nv*10,D.ni):new Uint16Array(b,o+nv*10,D.ni),n=new Int8Array(b,o+nv*10+D.ni*(D.i32?4:2),nv*3);
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2);
    for(let i=0;i<nv*3;i++){P[i]=p[i]*D.s;N[i]=n[i]/127;}
    for(let i=0;i<nv*2;i++)U[i]=u[i]/65535;
    const pa=new THREE.BufferAttribute(P,3),na=new THREE.BufferAttribute(N,3),ua=new THREE.BufferAttribute(U,2);
    K.parts=D.parts.map(function(q){const g=new THREE.BufferGeometry();g.setAttribute('position',pa);g.setAttribute('normal',na);g.setAttribute('uv',ua);g.setAttribute('uv2',ua);
      g.setIndex(new THREE.BufferAttribute(ix.slice(q.a,q.a+q.n),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0.5,0),7);return {name:q.name,geo:g};});
  });
  K.p=Promise.all([geo,tex('color',true),tex('orm'),tex('normal'),tex('glow')]).then(function(r){K.map=r[1];K.orm=r[2];K.nrm=r[3];K.glow=r[4];
    // hand the skins to the GPU one at a time, so nothing stutters
    return [K.map,K.orm,K.nrm,K.glow].reduce(function(pr,t){return pr.then(function(){return new Promise(function(ok){setTimeout(function(){if(!busy()&&renderer.initTexture)renderer.initTexture(t);ok();},30);});});},Promise.resolve());
  }).then(function(){K.ready=true;settle();});
  return K.p;
}
function skin(K,o){
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,map:K.map,roughness:1,metalness:1,roughnessMap:K.orm,metalnessMap:K.orm,aoMap:K.orm,aoMapIntensity:1,
    normalMap:K.nrm,normalScale:new THREE.Vector2(1,1),envMap:env(),envMapIntensity:o.env||1.5,emissive:0xffffff,emissiveMap:K.glow});
  const uF={value:new THREE.Color(0,0,0)},uH={value:new THREE.Color(0,0,0)};
  mat.onBeforeCompile=function(sh){sh.uniforms.uF=uF;sh.uniforms.uH=uH;
    sh.fragmentShader='uniform vec3 uF;uniform vec3 uH;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
      'vec4 glw=texture2D(emissiveMap,vUv);float ht=glw.g*glw.g;totalEmissiveRadiance=uF*glw.r*glw.r*(diffuseColor.rgb+0.025)*(1.0-0.93*smoothstep(0.12,0.45,glw.g))+uH*(ht*ht*ht*1.6+ht*0.05);');};
  return {mat:mat,uF:uF,uH:uH};
}
function assemble(K,S,pivots){
  const g=new THREE.Group(),P={};
  K.parts.forEach(function(q){const v=pivots[q.name]||[0,0,0],h=new THREE.Group(),m=new THREE.Mesh(q.geo,S.mat);
    h.position.set(v[0],v[1],v[2]);m.position.set(-v[0],-v[1],-v[2]);h.add(m);g.add(h);P[q.name]=h;});
  return {g:g,P:P};
}
const PLUME_VS='varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
// fire as a volume: you can look down the throat of it or across it, and it is the same fire
const PLUME_FS=`
uniform vec3 uCam;uniform float uT;uniform float uOp;uniform float uB;uniform float uL;uniform float uR;uniform float uRb;uniform float uLen;varying vec3 vP;
float h(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  vec3 d=normalize(vP-uCam);
  float a=dot(d.xz,d.xz),b=dot(vP.xz,d.xz),c=dot(vP.xz,vP.xz)-uRb*uRb;
  float far=a>1e-6?(-b+sqrt(max(b*b-a*c,0.0)))/a:1e4;
  if(d.y>1e-5)far=min(far,(uL-vP.y)/d.y);else if(d.y<-1e-5)far=min(far,-vP.y/d.y);
  far=max(far,0.0);
  const int NS=20;float st=far/float(NS);
  float j=h(vec3(gl_FragCoord.xy,uT*7.0));
  float wst=st*length(vec3(d.x,d.y*uLen,d.z));       // the step in true length, after the burn stretches it
  vec3 acc=vec3(0.0);
  vec3 cSh=mix(vec3(1.0,0.42,0.10),vec3(0.36,0.62,1.0),uB);
  vec3 cIn=mix(vec3(1.0,0.72,0.36),vec3(0.66,0.86,1.0),uB);
  for(int i=0;i<NS;i++){
    vec3 p=vP+d*st*(float(i)+j);
    float t=clamp(p.y/uL,0.0,1.0);
    float y=p.y*uLen;                                  // true distance from the lip
    float r=length(p.xz)/uR;
    vec3 q=vec3(p.xz/uR*2.3,y/uR*0.9-uT*15.0);
    float n=vn(q)*0.65+vn(q*2.3+4.0)*0.35;
    float w=(1.0+0.10*smoothstep(0.0,0.12,t))*(1.0-pow(t,1.25)*0.86);
    float rr=r/max(w,0.05)+(n-0.5)*(0.25+t*1.5);
    float sheath=exp(-rr*rr*2.6)*(1.0-smoothstep(0.55,1.0,t+(n-0.5)*0.45));
    float hollow=mix(1.0,0.55+0.45*smoothstep(0.1,0.7,rr),0.5*(1.0-t));
    float ce=r/max(w*0.46,0.04);float core=exp(-ce*ce*1.8)*pow(1.0-t,1.7);
    float ph=y/(uR*1.55);                              // shock diamonds: the exhaust arguing with nothing
    float di=pow(0.5+0.5*cos(6.2831853*(ph-0.42)),5.0)*exp(-y/(uR*4.6));
    float dw=r/(0.13+0.27*(0.5+0.5*cos(6.2831853*(ph-0.42))));
    float dia=di*exp(-dw*dw*1.5)*(1.0-smoothstep(0.35,0.75,t));
    acc+=(cSh*sheath*hollow*(0.42+0.7*n)+cIn*core*1.5+vec3(1.0,0.97,0.92)*dia*(2.2+uB*1.8))*wst/uR;
  }
  vec3 col=1.0-exp(-acc*1.9*uOp);
  gl_FragColor=vec4(col,1.0);
}`;
function makePlume(R,L){
  const Rb=R*1.75,g=new THREE.CylinderGeometry(Rb,Rb,L,20,1,false);g.translate(0,L/2,0);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:PLUME_VS,fragmentShader:PLUME_FS,
    uniforms:{uCam:{value:new THREE.Vector3()},uT:{value:0},uOp:{value:1},uB:{value:0},uL:{value:L},uR:{value:R},uRb:{value:Rb},uLen:{value:1}},
    blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
  m.rotation.x=Math.PI/2;m.userData.flame=true;
  m.onBeforeRender=function(r,s,cam){const U=m.material.uniforms;if(!U)return;
    m.worldToLocal(U.uCam.value.setFromMatrixPosition(cam.matrixWorld));
    U.uOp.value=m.material.opacity;U.uLen.value=m.scale.y;};
  return m;
}

function vecHeat(c,h){return c.setRGB(1.0*Math.min(1,h*1.6),0.62*h*h,0.30*h*h*h);}   // ember, orange, white-gold

const MAKE={};
MAKE.ship=function(K,u){
  const S=skin(K,{}),A=assemble(K,S,{}),g=A.g,uF=S.uF,uH=S.uH;
  const flames=[];
  const f0=makePlume(0.80,3.0);f0.position.set(0,0,4.55);g.add(f0);flames.push(f0);
  for(let s=-1;s<=1;s+=2){const f=makePlume(0.36,2.1);f.position.set(s*2.0,0,3.25);g.add(f);flames.push(f);}
  // inside the bell: the fire before it leaves
  const throats=[],cores=[];
  [[0,3.42,0.24,0.62,1.14],[-2.0,2.62,0.16,0.27,0.62],[2.0,2.62,0.16,0.27,0.62]].forEach(function(q){
    const c=new THREE.CylinderGeometry(q[3],q[2],q[4],28,1,true);c.translate(0,q[4]/2,0);
    const m=new THREE.Mesh(c,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{uC:{value:new THREE.Color(1,1,1)},uOp:{value:1}},
      vertexShader:'varying vec3 n;varying vec3 v;varying float y;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.0);v=normalize(-p.xyz);y=uv.y;gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform vec3 uC;uniform float uOp;varying vec3 n;varying vec3 v;varying float y;void main(){float f=abs(dot(normalize(n),normalize(v)));float k=f*f*(1.0-y*0.72);gl_FragColor=vec4((1.0-exp(-(uC*k*1.6+vec3(1.0,0.96,0.90)*k*pow(1.0-y,2.0)*2.2)*uOp)),1.0);}'}));
    m.rotation.x=Math.PI/2;m.position.set(q[0],0,q[1]);m.userData.flame=true;
    m.onBeforeRender=function(){if(m.material.uniforms)m.material.uniforms.uOp.value=m.material.opacity;};
    g.add(m);throats.push(m);
    const hot=ember(q[0]?0.37:0.33,0xffd9a0);hot.position.set(q[0],0,q[1]-(q[0]?0.02:0.05));hot.userData.flame=true;g.add(hot);cores.push(hot);});
  const sparks=[];
  const sg=new THREE.BoxGeometry(0.03,0.03,0.42);
  for(let i=0;i<16;i++){const sp=new THREE.Mesh(sg,matGlow(0xffc36b,0));sp.visible=false;g.add(sp);sparks.push({m:sp,life:0,x:0,y:0,z:0,vx:0,vy:0,vz:0});}
  let T=Math.random()*10,len=0.6,b=0,heat=0.25;const cA=new THREE.Color(1.0,0.50,0.18),cB=new THREE.Color(0.50,0.72,1.0);
  u.anim=function(dt,st){
    T+=dt;const k=1-Math.exp(-dt*9);
    b+=((st.boost?1:0)-b)*k;len+=((0.85+st.n*1.25+(st.boost?1.15:0))-len)*k;
    const burn=0.55+st.n*0.38+b*0.16;
    heat+=((0.30+st.n*0.45+b*0.25)-heat)*(1-Math.exp(-dt*(st.boost?1.6:0.7)));      // metal is slower than fire
    const fl=0.90+Math.random()*0.14;
    for(let i=0;i<flames.length;i++){const f=flames[i];
      f.scale.set(1,len*(0.97+Math.random()*0.06),1);f.material.opacity=burn*1.15*fl;
      f.material.uniforms.uT.value=T+i*3.7;f.material.uniforms.uB.value=b;}
    for(let i=0;i<throats.length;i++){const f=throats[i];f.scale.set(1,1,1);f.material.opacity=burn*fl;f.material.uniforms.uC.value.copy(cA).lerp(cB,b);}
    for(let i=0;i<cores.length;i++){cores[i].scale.set(1,1,1);cores[i].material.opacity=Math.min(1,burn*1.1)*fl;cores[i].material.color.setRGB(1.0-0.22*b,0.80+0.10*b,0.50+0.50*b);}
    uF.value.copy(cA).lerp(cB,b).multiplyScalar(burn*7.5*fl);
    vecHeat(uH.value,heat).multiplyScalar(0.7+1.0*heat);
    const want=(st.boost?3:(st.n>0.65?1:0));
    for(let w=0;w<want;w++)for(let i=0;i<sparks.length;i++){const s=sparks[i];if(s.life>0)continue;
      s.life=0.5+Math.random()*0.3;s.x=(Math.random()-0.5)*0.9;s.y=(Math.random()-0.5)*0.9;s.z=4.8;
      s.vx=(Math.random()-0.5)*3.4;s.vy=(Math.random()-0.5)*3.4;s.vz=11+Math.random()*10;s.m.visible=true;break;}
    for(let i=0;i<sparks.length;i++){const s=sparks[i];if(s.life<=0)continue;
      s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.m.position.set(s.x,s.y,s.z);
      s.m.material.opacity=Math.max(0,s.life)*1.6;s.m.material.color.setHex(st.boost?0x9fd4ff:0xffc36b);
      if(s.life<=0)s.m.visible=false;}
  };
  u.cool=function(h,inK){const e=1-inK;uF.value.multiplyScalar(e);vecHeat(uH.value,Math.max(heat*e,h*0.95)).multiplyScalar(0.35+0.85*h);};
  return g;
};

// a ring of soft light: r0 is where it burns, w how wide it breathes
const RING_FS='uniform vec3 uC;uniform float uOp;uniform float uR0;uniform float uW;varying vec2 vP;void main(){float r=length(vP);float x=(r-uR0)/uW;float k=exp(-x*x)+0.22*exp(-abs(x)*0.55);gl_FragColor=vec4(uC*k*uOp,1.0);}';
function halo(r0,w,ext){
  const m=new THREE.Mesh(new THREE.RingGeometry(Math.max(0.01,r0-ext),r0+ext,72,1),new THREE.ShaderMaterial({vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:RING_FS,uniforms:{uC:{value:new THREE.Color(0.35,0.90,0.82)},uOp:{value:0},uR0:{value:r0},uW:{value:w}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  return m;
}
MAKE.pendulum=function(K,u){
  const S=skin(K,{env:2.4}),A=assemble(K,S,{beam:[0,0.35,0],gearA:[0.30,0.23,0],gearB:[-0.28,0.27,0]}),g=A.g,P=A.P;
  const ring=halo(1.02,0.030,0.42);ring.position.z=0.43;g.add(ring);
  const ringF=halo(1.02,0.030,0.42);ringF.position.z=-0.43;g.add(ringF);
  // its fire is time: light streams off the ring, and every tick goes down it and falls behind
  const tg=new THREE.CylinderGeometry(0.34,1.02,1,72,24,true);tg.translate(0,0.5,0);
  const tail=new THREE.Mesh(tg,new THREE.ShaderMaterial({vertexShader:'varying vec2 vU;varying vec3 vV;varying vec3 vN;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.0);vV=-p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform vec3 uC;uniform float uT;uniform float uOp;uniform vec4 uP;uniform float uB;varying vec2 vU;varying vec3 vV;varying vec3 vN;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=mod(i.x,per),b=mod(i.x+1.0,per);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.0)),h(vec2(b,i.y+1.0)),f.x),f.y);}
      float pu(float s,float p){float d=(s-p)/(0.022+p*0.05);return p>1.0?0.0:exp(-d*d)*(1.0-p)*(1.0-p);}
      void main(){float s=vU.y;
        float n=vn(vec2(vU.x*64.0,s*2.2-uT*2.6),64.0)*0.6+vn(vec2(vU.x*150.0,s*3.5-uT*4.2),150.0)*0.4;
        float st=0.25+2.1*pow(n,3.0);
        float f=exp(-s*1.9)*(1.0-s);
        float pl=pu(s,uP.x)+pu(s,uP.y)+pu(s,uP.z)+pu(s,uP.w);
        float e=0.55+0.45*pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.0);
        vec3 c=uC*(st*f*(1.35+1.1*uB)+pl*(0.35+0.9*n)*1.15)*e+vec3(1.0)*(pl*pl*0.25+f*f*0.10*uB);
        gl_FragColor=vec4((1.0-exp(-c*2.2))*uOp,1.0);}`,
    uniforms:{uC:{value:new THREE.Color(0.3,0.88,0.8)},uT:{value:0},uOp:{value:1},uB:{value:0},uP:{value:new THREE.Vector4(9,9,9,9)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  tail.rotation.x=Math.PI/2;tail.position.z=0.43;g.add(tail);const pt=[9,9,9,9];let len=2;
  const teal=new THREE.Color(0.30,0.88,0.80),pale=new THREE.Color(0.72,1.0,0.95),C=new THREE.Color();
  let tickT=0,glow=0,swing=Math.random()*6,rot=0,to=0,b=0,wi=0;
  u.anim=function(dt,st){
    const T=st.boost?0.25:0.5;b+=((st.boost?1:0)-b)*(1-Math.exp(-dt*7));
    tickT+=dt;
    if(tickT>=T){tickT-=T;to+=Math.PI/6;glow=1;pt[wi++%4]=0;}
    glow=Math.max(0,glow-dt*4);
    rot+=(to-rot)*(1-Math.exp(-dt*34));P.esc.rotation.z=rot;               // it does not turn. it arrives.
    swing+=dt*(2.1+st.n*1.4);P.beam.rotation.z=dsin(swing)*0.16*(0.35+st.n*0.65);
    P.gearA.rotation.z-=dt*(0.8+st.n*2.6+b*3);P.gearB.rotation.z+=dt*(1.05+st.n*3.4+b*3.9);
    C.copy(teal).lerp(pale,b*0.6);
    const L=0.45+st.n*0.35+glow*0.9+b*0.45;
    S.uF.value.copy(C).multiplyScalar(L*2.1);S.uH.value.copy(C).multiplyScalar(0.35+L*0.75);
    ring.material.uniforms.uOp.value=ringF.material.uniforms.uOp.value=0.30+st.n*0.20+glow*0.65+b*0.25;
    ring.material.uniforms.uC.value.copy(C);ringF.material.uniforms.uC.value.copy(C);
    len+=((2.0+st.n*5.0+b*4.0)-len)*(1-Math.exp(-dt*6));tail.scale.set(1,len,1);
    for(let i=0;i<4;i++)pt[i]+=dt*(1.25+b*0.9);
    const Q=tail.material.uniforms;Q.uP.value.set(pt[0],pt[1],pt[2],pt[3]);Q.uT.value+=dt*(0.6+st.n*0.8+b);Q.uB.value=b;Q.uC.value.copy(C);Q.uOp.value=0.45+st.n*0.45+b*0.1;
  };
  return g;
};

// the sail: a film you can see through, drawn by the light it is holding
const SAIL_VS='varying vec2 vU;varying vec3 vV;varying vec3 vN;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.0);vV=-p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}';
const SAIL_FS=`uniform float uT;uniform float uN;uniform float uB;uniform float uOp;uniform vec2 uG;varying vec2 vU;varying vec3 vV;varying vec3 vN;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float seam(float x,float w){float f=abs(fract(x-0.5)-0.5);float a=fwidth(x);return 1.0-smoothstep(w,w+a*1.4,f);}
void main(){
  vec2 g=vU*uG;vec2 id=floor(g);vec2 f=fract(g);
  float tone=h(id+3.0);
  // creases run out from the corners of every panel, where the tension is
  vec2 e=min(f,1.0-f);float cr=0.0;
  float an=atan(e.y,e.x);cr+=pow(vn(vec2(an*9.0+tone*20.0,length(e)*2.0+tone*7.0)),2.0)*exp(-length(e)*3.0);
  cr+=0.45*pow(1.0-abs(2.0*vn(vec2(g.x*2.2+g.y*0.8,g.y*1.1-g.x*0.5)+tone*9.0)-1.0),6.0);
  vec3 N=normalize(vN),V=normalize(vV);float fr=pow(1.0-abs(dot(N,V)),2.0);
  float rip=max(seam(g.x*4.0,0.02),seam(g.y*4.0,0.02))*0.10;
  float ed=min(min(vU.x,1.0-vU.x)*uG.x,min(vU.y,1.0-vU.y)*uG.y);float hem=1.0-smoothstep(0.05,0.09,ed);
  float shim=0.5+0.5*sin(uT*0.7+vU.x*3.0+vn(vU*3.0+uT*0.15)*5.0);
  float hot=exp(-dot(vU-vec2(0.5+0.12*sin(uT*0.31),0.55),vU-vec2(0.5+0.12*sin(uT*0.31),0.55))*5.0);
  float body=0.060+0.018*tone+cr*0.17+fr*0.20+shim*0.035+hot*(0.12+0.30*uN);
  body*=0.75+uN*0.7;
  // a flare arrives as a front of light, and crosses the sail
  float sw=fract(uT*0.9);float wv=exp(-pow((vU.y*0.8+vU.x*0.25-sw*1.5+0.2)*4.5,2.0)*1.0);
  body+=uB*(0.20+hot*0.42+wv*0.38+cr*0.25);
  vec3 c=mix(vec3(0.62,0.76,1.0),vec3(1.0,0.96,0.88),clamp(hot*0.75+uB*0.35,0.0,1.0))*body;
  c+=vec3(0.80,0.88,1.0)*(max(seam(g.x,0.007)*0.75,seam(g.y,0.009)*0.35)*(0.055+0.07*uN+0.25*uB)+rip*(0.10+0.2*uN)+hem*(0.16+0.18*uN+0.35*uB));
  gl_FragColor=vec4((1.0-exp(-c*1.25))*uOp,1.0);
}`;
function film(pos,uv,idx,G){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return new THREE.Mesh(g,new THREE.ShaderMaterial({extensions:{derivatives:true},vertexShader:SAIL_VS,fragmentShader:SAIL_FS,uniforms:{uT:{value:0},uN:{value:0},uB:{value:0},uOp:{value:1},uG:{value:new THREE.Vector2(G[0],G[1])}},
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
}
MAKE.sail=function(K,u){
  const S=skin(K,{env:1.2}),A=assemble(K,S,{sail:[0,1.9,0.65]}),g=A.g,P=A.P,F=[];
  (function(){const nx=44,ny=26,pos=[],uv=[],ix=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=i/nx*2-1,v=j/ny;
      const w=(3.18+(3.70-3.18)*v)-0.20*Math.sin(Math.PI*v);
      const y=(0.55+0.16*(1-a*a)*(1-v))+(3.34-0.55-0.16*(1-a*a)*(1-v))*v-0.05*(1-Math.pow(Math.abs(Math.sin(a*Math.PI*2)),0.5))*(v>0.97?0.4:0);
      const z=0.46-0.78*(1-a*a*0.92)*Math.pow(Math.sin(Math.PI*Math.min(1,v*0.96+0.02)),0.8);
      pos.push(a*w,y-1.9,z-0.65);uv.push(i/nx,v);}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1);}
    const m=film(pos,uv,ix,[12,3]);P.sail.add(m);F.push(m);})();
  for(let s=-1;s<=1;s+=2){   // the light keel: two small films under the hull
    const pos=[],uv=[],ix=[],n=10;const a=[0.12,-0.04,0.03],b=[0.12,-0.04,1.27],k=[1.30,-0.96,0.36];
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const p=i/n,q=j/n,sag=0.10*Math.sin(Math.PI*q)*(1-p*0.4);
      const ex=a[0]+(k[0]-a[0])*q,ey=a[1]+(k[1]-a[1])*q-sag,z0=a[2]+(k[2]-a[2])*q,z1=b[2]+(k[2]-b[2])*q;
      pos.push(s*ex,ey,z0+(z1-z0)*p);uv.push(p,q);}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const c=j*(n+1)+i;ix.push(c,c+1,c+n+2,c,c+n+2,c+n+1);}
    const m=film(pos,uv,ix,[4,3]);g.add(m);F.push(m);}
  let T=Math.random()*9,b=0,nn=0;
  u.anim=function(dt,st){
    T+=dt;b+=((st.boost?1:0)-b)*(1-Math.exp(-dt*(st.boost?8:3)));nn+=(st.n-nn)*(1-Math.exp(-dt*4));
    P.sail.rotation.z=dsin(T*0.6)*0.05;P.sail.rotation.x=-0.12-st.n*0.1;      // the sail leans into the light
    for(let i=0;i<F.length;i++){const U=F[i].material.uniforms;U.uT.value=T+i*2.3;U.uN.value=nn;U.uB.value=b;U.uOp.value=i?0.8:0.92;}
    S.uF.value.setRGB(0.80,0.90,1.0).multiplyScalar(0.30+nn*0.55+b*1.5+dsin(T*2.3)*0.04);
    S.uH.value.setRGB(1.0,0.86,0.62).multiplyScalar(0.75+dsin(T*3.1)*0.06+b*0.3);          // the lanterns stay lit
  };
  return g;
};

// the field: what the sky looks like while it is being eaten
const FIELD_FS=`uniform float uT;uniform float uD;uniform float uOp;varying vec2 vU;varying vec3 vV;varying vec3 vN;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float x0=mod(i.x,per),x1=mod(i.x+1.0,per);return mix(mix(h(vec2(x0,i.y)),h(vec2(x1,i.y)),f.x),mix(h(vec2(x0,i.y+1.0)),h(vec2(x1,i.y+1.0)),f.x),f.y);}
void main(){
  float s=vU.y;                                   // 0 far out ahead, 1 in the throat
  float a=vU.x+s*s*0.35;                          // the lines wind up as they fall in
  float n=vn(vec2(a*46.0,s*3.0-uT*2.4),46.0)*0.6+vn(vec2(a*110.0,s*5.0-uT*3.6),110.0)*0.4;
  float line=pow(n,3.2);
  float e=smoothstep(0.0,0.30,s)*(0.30+0.95*s*s);
  float fr=0.45+0.55*pow(1.0-abs(dot(normalize(vN),normalize(vV))),1.5);
  vec3 c=mix(vec3(0.30,0.58,0.95),vec3(0.78,0.92,1.0),s*s)*(line*2.3+0.10)*e*fr*uD;
  gl_FragColor=vec4((1.0-exp(-c))*uOp,1.0);
}`;
MAKE.trawler=function(K,u){
  const S=skin(K,{env:1.6}),A=assemble(K,S,{mouth:[0,0.1,0],counter:[0,0.1,0]}),g=A.g,P=A.P;
  const prof=[];[[2.75,-4.6],[2.45,-3.6],[2.12,-2.75],[1.92,-2.25],[1.45,-1.95],[0.95,-1.80],[0.58,-1.70],[0.40,-1.50],[0.27,-1.30]].forEach(function(q){prof.push(new THREE.Vector2(q[0],q[1]));});
  const fg=new THREE.LatheGeometry(prof,64),fm=new THREE.Mesh(fg,new THREE.ShaderMaterial({vertexShader:SAIL_VS,fragmentShader:FIELD_FS,uniforms:{uT:{value:0},uD:{value:0.5},uOp:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  fm.rotation.x=Math.PI/2;fm.position.set(0,0.1,0);g.add(fm);
  const f0=makePlume(0.44,2.9);f0.position.set(0,0.1,3.32);g.add(f0);
  const hot=ember(0.18,0xd8ecff);hot.position.set(0,0.1,2.60);hot.userData.flame=true;g.add(hot);
  const gulp=halo(0.0,0.30,0.75);gulp.position.set(0,0.1,-1.58);g.add(gulp);
  let T=Math.random()*9,b=0,D=0.5,len=0.7;const blue=new THREE.Color(0.42,0.76,1.0);
  u.anim=function(dt,st){
    T+=dt;const den=st.den===undefined?0.5:st.den;D+=(den-D)*(1-Math.exp(-dt*3));b+=((st.boost?1:0)-b)*(1-Math.exp(-dt*8));len+=((0.75+st.n*0.85+(st.boost?0.65:0))-len)*(1-Math.exp(-dt*9));
    P.mouth.rotation.z+=dt*(0.4+den*1.6);P.counter.rotation.z-=dt*(0.6+den*2.2);      // it spins harder where the feeding is good
    const U=fm.material.uniforms;U.uT.value=T*(0.6);U.uD.value=0.65+D*1.9+st.n*0.6+b*0.8;
    gulp.material.uniforms.uC.value.setRGB(0.55,0.80,1.0);gulp.material.uniforms.uOp.value=0.25+D*0.55+b*0.3+dsin(T*6)*0.04*D;
    const fl=0.92+Math.random()*0.12,burn=0.55+st.n*0.35+b*0.2;
    f0.scale.set(1,len*(0.97+Math.random()*0.06),1);f0.material.opacity=burn*fl;f0.material.uniforms.uT.value=T;f0.material.uniforms.uB.value=0.82+b*0.18;hot.scale.set(1,1,1);hot.material.opacity=Math.min(1,burn*1.2)*fl;
    S.uF.value.copy(blue).multiplyScalar(0.8+D*1.5+st.n*0.8+b*1.4);S.uH.value.copy(blue).multiplyScalar(0.45+D*0.75+b*0.3);
  };
  u.cool=function(h,inK){S.uF.value.multiplyScalar(1-inK*0.7);S.uH.value.multiplyScalar(0.35+0.65*h);};
  return g;
};

// ---- taking the plain one's place. never in the middle of a crossing.
let busy=function(){return false;};
function settle(){
  if(busy())return;
  for(let i=WAIT.length-1;i>=0;i--){const w=WAIT[i],K=KIT[w.key];if(!K||!K.ready)continue;
    WAIT.splice(i,1);
    if(w.g.userData.plain)continue;
    try{const u={},n=MAKE[w.key](K,u);u.anim(0.016,{n:0,speed:0,boost:false,den:0.5});
      w.old.forEach(function(o){w.g.remove(o);});w.g.add(n);w.g.userData.anim=u.anim;w.g.userData.cool=u.cool||null;w.g.userData.after=[];w.g.userData.made=true;
    }catch(e){try{console.warn('machine',w.key,e);}catch(_){}}
  }
}
window.MOONMACHINES={
  begin:function(r,isBusy){renderer=r;busy=isBusy||busy;setInterval(settle,250);
    let p=Promise.resolve();['ship','pendulum','sail','trawler'].forEach(function(k){p=p.then(function(){return load(k);}).catch(function(){});});},
  fit:function(key,g){WAIT.push({key:key,g:g,old:g.children.slice()});return g;},
  want:function(key){if(renderer)load(key);},
  kit:KIT
};
})();
