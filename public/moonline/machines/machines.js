/* MOONLINE machines: modelled and worn in Blender, flown here.
   Drawing only. A world builds its plain machine as it always did; when the made one has arrived it takes its place.
   Same size, same place, nothing the crossing can feel. If anything here fails, the plain machine flies on. */
(function(){
'use strict';
if(!window.THREE||!THREE.PMREMGenerator||!window.fetch)return;
const V='3',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
// a phone gets the smaller skins: same shapes, a quarter of the memory
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const dsin=Math.sin;
function matGlow(c,op){return new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op===undefined?0.85:op,blending:THREE.AdditiveBlending,depthWrite:false});}
// the world it is in. each one may say: what light comes up from below, where its sun is, how lit this moment is,
// and whether its ground is so bright that fire has to stand in front of it rather than add to it.
let W={ground:null,sun:[0.52,0.76,0.39],side:null,bright:0,light:null};
function stand(mesh,k,base){   // fire against something bright: it hides what is behind it, as fire does
  if(!W.bright)return mesh;const m=mesh.material;
  m.fragmentShader=m.fragmentShader.replace(/gl_FragColor=vec4\((.*),1\.0\);\s*\}\s*$/,function(_,c){return 'vec3 zz='+c+';float za=clamp(max(zz.r,max(zz.g,zz.b))*'+(k*W.bright).toFixed(3)+'+'+(base||0).toFixed(3)+',0.0,1.0);gl_FragColor=vec4(zz*mix(1.0,za,0.35),za);}';});
  m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;return mesh;
}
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
    uniforms:{uSun:{value:new THREE.Vector3(W.sun[0],W.sun[1],W.sun[2])},uGr:{value:new THREE.Vector3().fromArray(W.ground||[0,0,0])},uSd:{value:new THREE.Vector3().fromArray(W.side?W.side.d:[1,0,0])},uSc:{value:new THREE.Vector3().fromArray(W.side?W.side.c:[0,0,0])},uSw:{value:W.side?W.side.w:0.9},uDm:{value:W.dome?1:0},uDz:{value:new THREE.Vector3().fromArray(W.dome?W.dome[0]:[0,0,0])},uDh:{value:new THREE.Vector3().fromArray(W.dome?W.dome[1]:[0,0,0])}},
    fragmentShader:`uniform vec3 uSun;uniform vec3 uGr;uniform vec3 uSd;uniform vec3 uSc;uniform float uSw;uniform float uDm;uniform vec3 uDz;uniform vec3 uDh;varying vec3 d;void main(){vec3 v=normalize(d);
      float s=max(dot(v,normalize(uSun)),0.0);
      float b=max(dot(v,normalize(vec3(-0.80,0.12,-0.58))),0.0);
      float bn=(v.x*0.35+v.y*0.9+0.10)/0.16;float band=exp(-bn*bn);
      vec3 c=vec3(0.020,0.024,0.036)*max(0.0,0.6+0.6*v.y)+band*vec3(0.060,0.066,0.085);
      c+=vec3(1.0,0.94,0.85)*(pow(s,90.0)*9.0+pow(s,7.0)*0.22);
      c+=vec3(0.45,0.58,0.85)*pow(b,14.0)*0.55;
      c=mix(c,mix(uDh,uDz,pow(max(0.0,v.y),0.6))*smoothstep(-0.10,0.06,v.y),uDm);
      c+=uGr*smoothstep(0.04,-0.22,v.y);
      c+=uSc*smoothstep(uSw-0.05,uSw+0.05,dot(v,normalize(uSd)));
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
// what a crossing does to a machine. uSp: where, and how wide. uSi: how bad, how fresh, how far the crew has got, and which.
const SCAR_GLSL=`uniform vec3 uF;uniform vec3 uH;uniform int uSn;uniform vec4 uSp[12];uniform vec4 uSi[12];uniform vec3 uGC;uniform float uCrk;uniform float uBare;varying vec3 vRest;
float sh13(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float svn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(sh13(i),sh13(i+vec3(1,0,0)),f.x),mix(sh13(i+vec3(0,1,0)),sh13(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh13(i+vec3(0,0,1)),sh13(i+vec3(1,0,1)),f.x),mix(sh13(i+vec3(0,1,1)),sh13(i+vec3(1,1,1)),f.x),f.y),f.z);}
struct Hurt{vec3 col;float mixc;float rough;float metal;vec3 bump;vec3 glow;float dead;};
Hurt hurt(vec3 p){
  Hurt H;H.col=vec3(0.0);H.mixc=0.0;H.rough=0.8;H.metal=0.0;H.bump=vec3(0.0);H.glow=vec3(0.0);H.dead=0.0;
  for(int i=0;i<12;i++){if(i>=uSn)break;
    vec4 S=uSp[i],I=uSi[i];vec3 q=p-S.xyz;float raw=length(q)/S.w;if(raw>3.2)continue;
    vec3 e=q;e.z*=e.z>0.0?0.40:1.15;                                   // the wind of it drags the soot aft
    vec3 o=vec3(I.w*7.3,I.w*3.1,0.0);
    float n=svn(p*4.2+o)*0.72+svn(p*11.0+o)*0.22+svn(p*34.0)*0.06;
    float d=raw+(n-0.5)*0.85,ds=length(e)/S.w+(n-0.5)*0.9;
    float open=1.0-I.z;                                               // what the crew has not closed yet
    float core=(1.0-smoothstep(0.40,0.44,d))*step(0.02,open);
    float lip=smoothstep(0.39,0.44,d)*(1.0-smoothstep(0.46,0.56,d));
    float soot=(1.0-smoothstep(0.35,1.45,ds))*(0.55+0.45*I.x)*(1.0-0.6*I.z);
    float rg=1.0-abs(2.0*svn(p*5.5+o*1.7)-1.0);float rg2=1.0-abs(2.0*svn(p*13.0+o)-1.0);
    float cr=max(smoothstep(0.93,0.985,rg),0.7*smoothstep(0.95,0.99,rg2))*(1.0-smoothstep(0.5,1.7+uCrk,raw))*uCrk*open;
    // inside: ribs and dark. at the edge: torn bright metal
    float rib=smoothstep(0.75,0.95,sin(p.z*46.0)*0.5+0.5)*0.8+smoothstep(0.86,0.98,sin((p.x+p.y)*38.0)*0.5+0.5)*0.6;
    vec3 inside=mix(vec3(0.006),vec3(0.13,0.12,0.11),clamp(rib,0.0,1.0)*0.55);
    H.col=mix(H.col,vec3(0.016,0.013,0.011),soot*(1.0-core));H.mixc=max(H.mixc,soot*0.93);
    H.rough=mix(H.rough,0.92,soot);
    H.col=mix(H.col,vec3(0.42,0.39,0.36),lip*open*(0.35+0.65*n));H.mixc=max(H.mixc,lip*open);H.metal=max(H.metal,lip*open*0.9);H.rough=mix(H.rough,0.38,lip*open);
    // paint gone to metal, in the direction it was flying
    float sc=uBare*open*(1.0-core)*smoothstep(0.52,0.66,svn(vec3(p.x*26.0,p.y*26.0,p.z*2.6)+o)*0.75+n*0.25)*(1.0-smoothstep(0.55,1.25,length(q*vec3(1.0,1.0,0.62))/S.w));
    H.col=mix(H.col,vec3(0.60,0.57,0.53)*(0.7+0.5*n),sc);H.mixc=max(H.mixc,sc);H.metal=max(H.metal,sc*0.85);H.rough=mix(H.rough,0.42,sc);
    float lb=lip*open*uBare;H.col=mix(H.col,vec3(0.78,0.74,0.68),lb*0.8);H.metal=mix(H.metal,0.7,lb*0.8);
    H.col=mix(H.col,inside*(1.0+uBare*0.9),core);H.mixc=max(H.mixc,core);H.metal=mix(H.metal,0.4,core);
    H.col=mix(H.col,vec3(0.010),cr);H.mixc=max(H.mixc,cr);
    H.bump+=(vec3(svn(p*19.0+3.0),svn(p*19.0+7.0),svn(p*19.0+11.0))-0.5)*(lip*2.2+soot*0.35)*open;
    // where the crew has been: bare primer, a bead of weld round it
    float pat=I.z>0.02?(1.0-smoothstep(0.62,0.66,raw+(n-0.5)*0.10)):0.0;float want=smoothstep(I.z*1.15-0.08,I.z*1.15+0.02,svn(p*3.1+o)*0.6+raw*0.5);
    float done=pat*(1.0-want);vec3 prim=mix(vec3(0.17,0.16,0.145),vec3(0.24,0.18,0.135),n)*(0.8+0.4*svn(p*30.0));
    H.col=mix(H.col,prim,done);H.mixc=max(H.mixc*(1.0-done),done);H.rough=mix(H.rough,0.7,done);H.metal=mix(H.metal,0.15,done);
    float weld=I.z>0.02?exp(-pow((raw+(n-0.5)*0.10-0.64)/0.022,2.0)*1.0):0.0;H.col=mix(H.col,vec3(0.26,0.25,0.24)*(0.6+0.8*svn(p*60.0)),weld);H.mixc=max(H.mixc,weld*0.9);H.metal=mix(H.metal,0.8,weld);
    // and while it is fresh, it is still hot
    float em=exp(-abs(d-0.43)*15.0)*I.y;float inn=core*I.y*(0.25+0.75*svn(p*24.0+uSi[i].y*3.0));
    H.glow+=uGC*(em*1.7*I.y+inn*0.55+cr*I.y*1.6)+vec3(1.0,0.8,0.55)*em*em*em*0.7*I.y*I.y;
    H.dead=max(H.dead,(1.0-smoothstep(0.5,1.1,raw))*open);
  }
  H.dead=clamp(H.dead,0.0,1.0);return H;}
`;
function skin(K,o){
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,map:K.map,roughness:1,metalness:1,roughnessMap:K.orm,metalnessMap:K.orm,aoMap:K.orm,aoMapIntensity:1,
    normalMap:K.nrm,normalScale:new THREE.Vector2(1,1),envMap:env(),envMapIntensity:o.env||1.5,emissive:0xffffff,emissiveMap:K.glow});
  const uF={value:new THREE.Color(0,0,0)},uH={value:new THREE.Color(0,0,0)};
  const uSn={value:0},uSp={value:[]},uSi={value:[]},uGC={value:new THREE.Color(1.0,0.36,0.08)},uCrk={value:o.crack||0.12},uBare={value:o.bare||0};
  for(let i=0;i<12;i++){uSp.value.push(new THREE.Vector4(0,0,0,1));uSi.value.push(new THREE.Vector4(0,0,0,0));}
  mat.onBeforeCompile=function(sh){const U=sh.uniforms;U.uF=uF;U.uH=uH;U.uSn=uSn;U.uSp=uSp;U.uSi=uSi;U.uGC=uGC;U.uCrk=uCrk;U.uBare=uBare;
    sh.vertexShader='uniform int uSn;uniform vec4 uSp[12];uniform vec4 uSi[12];varying vec3 vRest;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vRest=position;
      for(int i=0;i<12;i++){if(i>=uSn)break;vec3 q=position-uSp[i].xyz;float r=uSp[i].w*0.62;float k=exp(-dot(q,q)/(r*r));
        if(k>0.02){float j=fract(sin(dot(floor(position*23.0),vec3(12.9,78.2,37.7)))*43758.5);transformed-=normal*k*uSp[i].w*(0.12+0.20*uSi[i].x)*(0.80+0.35*j);}}`);
    sh.fragmentShader=SCAR_GLSL+sh.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>\n  Hurt H=hurt(vRest);diffuseColor.rgb=mix(diffuseColor.rgb,H.col,H.mixc);')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n  roughnessFactor=mix(roughnessFactor,H.rough,H.mixc);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n  metalnessFactor=mix(metalnessFactor,H.metal,H.mixc);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n  normal=normalize(normal+H.bump);')
      .replace('#include <emissivemap_fragment>',
      'vec4 glw=texture2D(emissiveMap,vUv);float ht=glw.g*glw.g;totalEmissiveRadiance=uF*glw.r*glw.r*(diffuseColor.rgb+0.025)*(1.0-0.93*smoothstep(0.12,0.45,glw.g))+uH*(ht*ht*ht*1.6+ht*0.05)*(1.0-H.dead)+H.glow;');};
  mat.userData.e0=o.env||1.5;
  return {mat:mat,uF:uF,uH:uH,uSn:uSn,uSp:uSp,uSi:uSi,uGC:uGC};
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
  stand(m,1.5);m.rotation.x=Math.PI/2;m.userData.flame=true;
  m.onBeforeRender=function(r,s,cam){const U=m.material.uniforms;if(!U)return;
    m.worldToLocal(U.uCam.value.setFromMatrixPosition(cam.matrixWorld));
    U.uOp.value=m.material.opacity;U.uLen.value=m.scale.y;};
  return m;
}

function vecHeat(c,h){return c.setRGB(1.0*Math.min(1,h*1.6),0.62*h*h,0.30*h*h*h);}   // ember, orange, white-gold

const WHERE={"ship":{"nose":[[0.33,0.28,-3.4],[-0.46,0.37,-2.5],[0.67,0.39,-1.4]],"hull":[[0.73,0.59,0.35],[-0.79,0.65,1.7],[-0.33,0.71,-0.3]],"wing":[[2.25,0.43,1.55],[-1.6,0.3,2.0],[-2.17,0.43,0.75]],"drive":[[0.01,0.87,4.2],[-0.66,0.35,3.9],[1.96,0.45,2.95]]},"pendulum":{"nose":[[0.19,0.76,-3.0],[0.43,0.48,-2.8],[-0.19,0.64,-2.6]],"hull":[[0.45,0.72,0.12],[-0.63,0.61,-0.1],[0.52,-0.3,1.13]],"wing":[[1.2,-0.09,1.4],[-1.35,-0.08,1.55],[0.75,-0.12,1.25]],"drive":[[0.8,0.99,0.07],[-1.0,0.72,0.07],[0.1,0.35,3.42]]},"sail":{"nose":[[0.12,0.4,-2.75],[-0.22,0.24,-2.2],[0.26,0.26,-1.7]],"hull":[[0.15,0.44,1.25],[-0.3,0.3,0.2],[0.27,0.28,2.0]],"drive":[[1.6,3.42,0.44],[-2.6,3.41,0.44],[-1.4,0.52,0.47]]},"trawler":{"nose":[[1.49,1.58,-2.04],[-2.02,0.75,-2.06],[-0.55,2.13,-2.04]],"hull":[[0.22,0.49,1.3],[-0.82,0.56,1.3],[0.1,0.49,-0.25]],"wing":[[1.45,0.21,1.5],[-1.6,0.2,1.9],[-1.25,0.15,1.2]],"drive":[[0.15,0.5,3.05],[-0.36,0.19,2.9],[0.05,0.43,2.3]]}};
// a list of {p part, w what is still broken, o what it was when it happened, f fresh}. how bad decides how many places show it.
function hurtOn(key,S,u){
  const slot={};let pool=null,n=0;const act=[];
  u.W={nose:0,hull:0,wing:0,drive:0};u.film=[];
  u.scars=function(list){
    const by={};list.forEach(function(s){const b=by[s.p]||(by[s.p]={w:0,o:0,f:false});b.w+=s.w;b.o+=Math.max(s.w,s.o||0);b.f=b.f||!!s.f;});
    act.length=0;n=0;u.film.length=0;for(const k in u.W)u.W[k]=0;
    Object.keys(by).sort().forEach(function(p){const b=by[p];b.w=Math.min(1,b.w);b.o=Math.min(1,b.o);u.W[p]=b.w;
      const L=(WHERE[key]||{})[p]||[],cuts=[0,0.20,0.45];
      for(let i=0;i<3;i++){if(b.o<=cuts[i]+0.001)break;
        const o=Math.min(1,(b.o-cuts[i])/(i===0?0.45:0.5)),w=Math.max(0,Math.min(o,(b.w-cuts[i]*b.w/Math.max(b.o,0.01))/(i===0?0.45:0.5))),id=p+i,was=slot[id]||(slot[id]={w:0,h:0});
        if(b.f&&w>was.w+0.004)was.h=1;was.w=w;
        const mend=1-(b.w/Math.max(0.01,b.o));
        if(key==='sail'&&p==='wing'){u.film.push([i,o*(1-mend*0.8),mend,was]);continue;}
        if(!L[i]||n>=12)continue;
        S.uSp.value[n].set(L[i][0],L[i][1],L[i][2],(key==='pendulum'?0.30:0.36)+0.36*Math.sqrt(o));S.uSi.value[n].set(o,was.h,mend,i+p.length);act.push({s:was,i:n,at:L[i]});n++;}
    });
    S.uSn.value=n;
  };
  u.wound=function(g,dt){      // fresh wounds cool, and shed
    if(W.light)S.mat.envMapIntensity=S.mat.userData.e0*Math.max(0.03,Math.min(1.2,W.light()));
    let hot=0;for(let i=0;i<act.length;i++){const a=act[i];a.s.h=a.s.h>0.10?Math.max(0.10,a.s.h-dt*(a.s.h>0.5?0.10:0.03)):a.s.h;S.uSi.value[a.i].y=a.s.h*(0.86+0.14*Math.sin(performance.now()*0.013+a.i*2.0));hot=Math.max(hot,a.s.h);}
    if(hot>0.35&&!pool){pool=[];const sg=new THREE.BoxGeometry(0.022,0.022,0.30);for(let i=0;i<14;i++){const m=new THREE.Mesh(sg,matGlow(key==='pendulum'?0x8ff5e6:0xffb060,0));m.visible=false;g.add(m);pool.push({m:m,l:0,v:new THREE.Vector3()});}}
    if(!pool)return;
    for(let i=0;i<act.length;i++){const a=act[i];if(a.s.h<0.35||Math.random()>a.s.h*dt*26)continue;
      for(let k=0;k<pool.length;k++){const s=pool[k];if(s.l>0)continue;s.l=0.35+Math.random()*0.4;s.m.position.set(a.at[0],a.at[1],a.at[2]);s.v.set((Math.random()-0.5)*2.4+a.at[0]*0.4,Math.random()*2.2,8+Math.random()*11);s.m.visible=true;break;}}
    for(let k=0;k<pool.length;k++){const s=pool[k];if(s.l<=0)continue;s.l-=dt;s.m.position.addScaledVector(s.v,dt);s.m.material.opacity=Math.max(0,s.l)*2.0;if(s.l<=0)s.m.visible=false;}
  };
}
// a failing thing fails in bursts: mostly fine, then not
function falter(T,w,seed){if(w<0.05)return 1;const a=Math.sin(T*2.1+seed)+Math.sin(T*5.3+seed*2.0)+Math.sin(T*0.83+seed*3.0);return a>1.9-w*2.4?(0.25+0.6*Math.random()):1;}

const MAKE={};
MAKE.ship=function(K,u){
  const S=skin(K,{bare:1}),A=assemble(K,S,{}),g=A.g,uF=S.uF,uH=S.uH;hurtOn('ship',S,u);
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
      const ok=falter(T,i===0?u.W.drive*0.7:(i===2?u.W.wing*1.3:u.W.wing*0.5+u.W.drive*0.4),i*2.7);f.scale.set(1,len*(0.97+Math.random()*0.06)*(0.55+0.45*ok),1);f.material.opacity=burn*1.15*fl*ok;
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
  const S=skin(K,{env:2.4,crack:1.0}),A=assemble(K,S,{beam:[0,0.35,0],gearA:[0.30,0.23,0],gearB:[-0.28,0.27,0]}),g=A.g,P=A.P;hurtOn('pendulum',S,u);S.uGC.value.setRGB(0.25,0.95,0.85);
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
  stand(tail,1.15);tail.rotation.x=Math.PI/2;tail.position.z=0.43;g.add(tail);const pt=[9,9,9,9];let len=2;
  const teal=new THREE.Color(0.30,0.88,0.80),pale=new THREE.Color(0.72,1.0,0.95),C=new THREE.Color();
  let tickT=0,glow=0,swing=Math.random()*6,rot=0,to=0,b=0,wi=0,wk=0,rk=0;
  u.anim=function(dt,st){
    const wd=st.wind||0,rn=Math.min(1,(st.run||0)/1.25);wk+=(wd-wk)*(1-Math.exp(-dt*9));rk+=(rn-rk)*(1-Math.exp(-dt*(rn>rk?16:3)));   // winding, its own time stretches and the light stays in the ring. let go, it all leaves at once
    const T=(st.boost?0.25:0.5)*(1+2.2*wd);b+=((st.boost?1:0)-b)*(1-Math.exp(-dt*7));
    tickT+=dt;
    if(tickT>=T){tickT-=T;to+=Math.PI/6;glow=1;pt[wi++%4]=0;}
    glow=Math.max(0,glow-dt*4);
    rot+=(to-rot)*(1-Math.exp(-dt*34));P.esc.rotation.z=rot+(u.W.drive>0.05?dsin(tickT*90.0)*0.05*u.W.drive*Math.exp(-tickT*9.0)*3.0:0);const ok=falter(swing,u.W.drive+u.W.hull*0.4,1.3);               // it does not turn. it arrives.
    swing+=dt*(2.1+st.n*1.4);P.beam.rotation.z=dsin(swing)*0.16*(0.35+st.n*0.65);
    P.gearA.rotation.z-=dt*(0.8+st.n*2.6+b*3);P.gearB.rotation.z+=dt*(1.05+st.n*3.4+b*3.9);
    C.copy(teal).lerp(pale,b*0.6);
    const L=(0.45+st.n*0.35+glow*0.9+b*0.45+wk*0.75-rk*0.35)*ok;
    S.uF.value.copy(C).multiplyScalar(L*2.1);S.uH.value.copy(C).multiplyScalar(0.35+L*0.75);
    ring.material.uniforms.uOp.value=ringF.material.uniforms.uOp.value=0.30+st.n*0.20+glow*0.65+b*0.25+wk*0.55-rk*0.25;
    ring.material.uniforms.uC.value.copy(C);ringF.material.uniforms.uC.value.copy(C);
    len+=(((2.0+st.n*5.0+b*4.0)*(1-wk*0.75)+rk*12.0)-len)*(1-Math.exp(-dt*(rk>0.3?12:6)));tail.scale.set(1,len,1);
    for(let i=0;i<4;i++)pt[i]+=dt*(1.25+b*0.9);
    const Q=tail.material.uniforms;Q.uP.value.set(pt[0],pt[1],pt[2],pt[3]);Q.uT.value+=dt*(0.6+st.n*0.8+b);Q.uB.value=b*(1-rk*0.6);Q.uC.value.copy(C);Q.uOp.value=(0.45+st.n*0.45+b*0.1)*(1-rk*0.52)*ok;   // the longer it streams, the thinner: you always see the machine
  };
  return g;
};

// the sail: a film you can see through, drawn by the light it is holding
const SAIL_VS='varying vec2 vU;varying vec3 vV;varying vec3 vN;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.0);vV=-p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}';
const SAIL_FS=`uniform float uT;uniform float uN;uniform float uB;uniform float uOp;uniform vec2 uG;uniform vec4 uTr[3];uniform vec4 uTq[3];varying vec2 vU;varying vec3 vV;varying vec3 vN;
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
  // tears: the film parts along a crease, and the edges catch the light and flutter
  float gone=0.0;vec3 fray=vec3(0.0);
  for(int i=0;i<3;i++){vec4 R=uTr[i],Q=uTq[i];if(R.w<=0.0)continue;
    vec2 q=(vU-R.xy)*vec2(2.5,1.0);float ca=cos(R.z),sa=sin(R.z);q=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);
    float L=0.10+0.34*R.w;float a=q.y/L;float jag=(vn(vec2(q.y*26.0,float(i)*9.0))-0.5)*0.055+(vn(vec2(q.y*70.0,float(i)*5.0))-0.5)*0.022;
    float wd=(0.020+0.115*R.w)*pow(max(0.0,1.0-a*a),0.8)*(1.0+0.16*sin(uT*7.0+q.y*14.0));
    float dd=abs(q.x+jag)-wd;float in1=(1.0-smoothstep(-0.004,0.004,dd))*step(abs(a),1.0)*(1.0-Q.x);
    gone=max(gone,in1);
    float ed2=exp(-abs(dd)*95.0)*step(abs(a),1.02);
    float cre=pow(vn(vec2(atan(q.y,q.x)*7.0,length(q)*6.0)),2.0)*exp(-length(q)*5.0)*step(0.0,dd);
    fray+=mix(vec3(0.85,0.92,1.0),vec3(1.0,0.55,0.22),Q.y)*ed2*(0.55+1.6*Q.y)*(1.0-0.7*Q.x)+vec3(0.7,0.8,1.0)*cre*0.35*R.w;
    // stitched: tape across the tear, one strip at a time
    if(Q.x>0.02){float st=abs(fract(q.y*22.0)-0.5);float sp=(1.0-smoothstep(0.16,0.22,st))*step(abs(q.x+jag),wd+0.035)*step(abs(a),1.0)*step((a+1.0)*0.5,Q.x+0.04);fray+=vec3(0.55,0.60,0.66)*sp*0.6;gone*=1.0-sp;}
  }
  c=c*(1.0-gone)+fray*(1.0-gone*0.6);
  gl_FragColor=vec4((1.0-exp(-c*1.25))*uOp,1.0);
}`;
function film(pos,uv,idx,G){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return stand(new THREE.Mesh(g,new THREE.ShaderMaterial({extensions:{derivatives:true},vertexShader:SAIL_VS,fragmentShader:SAIL_FS,uniforms:{uT:{value:0},uN:{value:0},uB:{value:0},uOp:{value:1},uG:{value:new THREE.Vector2(G[0],G[1])},uTr:{value:[0,1,2].map(function(){return new THREE.Vector4(0,0,0,0);})},uTq:{value:[0,1,2].map(function(){return new THREE.Vector4(0,0,0,0);})}},
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide})),0.80,0.085);
}
MAKE.sail=function(K,u){
  const S=skin(K,{env:1.2,crack:0.6}),A=assemble(K,S,{sail:[0,1.9,0.65]}),g=A.g,P=A.P,F=[];hurtOn('sail',S,u);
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
    {const U=F[0].material.uniforms,AT=[[0.70,0.56,0.35],[0.27,0.40,-0.5],[0.47,0.74,1.1]];
      for(let i=0;i<3;i++)U.uTr.value[i].w=0;
      for(let i=0;i<u.film.length;i++){const f=u.film[i],a=AT[f[0]];f[3].h=f[3].h>0.02?f[3].h-dt*0.12:0;U.uTr.value[f[0]].set(a[0],a[1],a[2],0.25+0.75*f[1]);U.uTq.value[f[0]].set(f[2],f[3].h,0,0);}}
    for(let i=0;i<F.length;i++){const U=F[i].material.uniforms;U.uT.value=T+i*2.3;U.uN.value=nn;U.uB.value=b;U.uOp.value=(i?0.8:0.92)*(W.light?0.30+0.70*Math.min(1,W.light()):1);}
    S.uF.value.setRGB(0.80,0.90,1.0).multiplyScalar(0.30+nn*0.55+b*1.5+dsin(T*2.3)*0.04);
    S.uH.value.setRGB(1.0,0.86,0.62).multiplyScalar(0.75+dsin(T*3.1)*0.06+b*0.3);          // the lanterns stay lit
  };
  return g;
};

// the field: what the sky looks like while it is being eaten
const FIELD_FS=`uniform float uT;uniform float uD;uniform float uOp;uniform vec4 uGap;varying vec2 vU;varying vec3 vV;varying vec3 vN;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float x0=mod(i.x,per),x1=mod(i.x+1.0,per);return mix(mix(h(vec2(x0,i.y)),h(vec2(x1,i.y)),f.x),mix(h(vec2(x0,i.y+1.0)),h(vec2(x1,i.y+1.0)),f.x),f.y);}
void main(){
  float s=vU.y;                                   // 0 far out ahead, 1 in the throat
  float a=vU.x+s*s*0.35;                          // the lines wind up as they fall in
  float n=vn(vec2(a*46.0,s*3.0-uT*2.4),46.0)*0.6+vn(vec2(a*110.0,s*5.0-uT*3.6),110.0)*0.4;
  float line=pow(n,3.2);
  float e=smoothstep(0.0,0.30,s)*(0.30+0.95*s*s);
  float g1=abs(fract(vU.x-uGap.x+0.5)-0.5),g2=abs(fract(vU.x-uGap.z+0.5)-0.5);float torn=1.0-(uGap.y>0.0?1.0-smoothstep(uGap.y*0.6,uGap.y,g1):0.0);torn*=1.0-(uGap.w>0.0?1.0-smoothstep(uGap.w*0.6,uGap.w,g2):0.0);e*=0.04+0.96*torn;   // a dead stretch of ring holds no field
  float fr=0.45+0.55*pow(1.0-abs(dot(normalize(vN),normalize(vV))),1.5);
  vec3 c=mix(vec3(0.30,0.58,0.95),vec3(0.78,0.92,1.0),s*s)*(line*2.3+0.10)*e*fr*uD;
  gl_FragColor=vec4((1.0-exp(-c))*uOp,1.0);
}`;
MAKE.trawler=function(K,u){
  const S=skin(K,{env:1.6,bare:1}),A=assemble(K,S,{mouth:[0,0.1,0],counter:[0,0.1,0]}),g=A.g,P=A.P;hurtOn('trawler',S,u);
  const prof=[];[[2.75,-4.6],[2.45,-3.6],[2.12,-2.75],[1.92,-2.25],[1.45,-1.95],[0.95,-1.80],[0.58,-1.70],[0.40,-1.50],[0.27,-1.30]].forEach(function(q){prof.push(new THREE.Vector2(q[0],q[1]));});
  const fg=new THREE.LatheGeometry(prof,64),fm=new THREE.Mesh(fg,new THREE.ShaderMaterial({vertexShader:SAIL_VS,fragmentShader:FIELD_FS,uniforms:{uT:{value:0},uD:{value:0.5},uOp:{value:1},uGap:{value:new THREE.Vector4(0,0,0,0)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  stand(fm,1.1);fm.rotation.x=Math.PI/2;fm.position.set(0,0.1,0);g.add(fm);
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
    f0.scale.set(1,len*(0.97+Math.random()*0.06),1);{const ok=falter(T,u.W.drive,0.7);f0.material.opacity=burn*fl*ok;f0.scale.y*=0.6+0.4*ok;}U.uGap.value.set(0.128+P.mouth.rotation.z/6.2831853,u.W.nose>0.02?0.035+0.10*Math.min(1,u.W.nose*2.0):0.0,0.44+P.mouth.rotation.z/6.2831853,u.W.nose>0.20?0.05+0.08*u.W.nose:0.0);f0.material.uniforms.uT.value=T;f0.material.uniforms.uB.value=0.82+b*0.18;hot.scale.set(1,1,1);hot.material.opacity=Math.min(1,burn*1.2)*fl;
    S.uF.value.copy(blue).multiplyScalar(0.8+D*1.5+st.n*0.8+b*1.4);S.uH.value.copy(blue).multiplyScalar(0.45+D*0.75+b*0.3);
  };
  u.cool=function(h,inK){S.uF.value.multiplyScalar(1-inK*0.7);S.uH.value.multiplyScalar(0.35+0.65*h);};
  return g;
};

// ---- taking the plain one's place. never in the middle of a crossing.
let busy=function(){return false;};
let GAVE=false;
function veil(w,l){w.old.forEach(function(o){o.traverse(function(c){c.layers.set(l);});});}
function show(w){if(w.g.userData.waiting){w.g.userData.waiting=false;veil(w,0);}}
function settle(){
  if(W.light)for(let i=0;i<ICEL.length;i++)ICEL[i].value=Math.max(0.0,Math.min(1.2,W.light()));
  if(busy()){WAIT.forEach(show);return;}
  while(STONE.length)STONE.pop()();
  for(let i=WAIT.length-1;i>=0;i--){const w=WAIT[i],K=KIT[w.key];if(!K||!K.ready)continue;
    WAIT.splice(i,1);
    if(w.g.userData.plain){show(w);continue;}
    const waited=w.g.userData.waiting;w.g.userData.waiting=false;
    try{const u={host:w.g},n=MAKE[w.key](K,u);u.anim(0.016,{n:0,speed:0,boost:false,den:0.5});
      w.old.forEach(function(o){w.g.remove(o);});w.g.add(n);w.g.userData.anim=function(dt,st){u.anim(dt,st);u.wound(n,dt);};w.g.userData.scars=u.scars;if(w.g.userData.scarList)u.scars(w.g.userData.scarList);(w.g.userData.scarM||[]).forEach(function(o){w.g.remove(o);});w.g.userData.scarM=[];w.g.userData.cool=u.cool||null;w.g.userData.after=[];w.g.userData.made=true;if(waited&&w.g.userData.arrive)w.g.userData.arrive();
    }catch(e){show(w);w.old.forEach(function(o){o.traverse(function(c){c.layers.set(0);});});try{console.warn('machine',w.key,e);}catch(_){}}
  }
}
// ---- what is out there. rock you could have visited: Eros, Itokawa, Bennu, a hard shard, a pile. and ring ice: frost, loosely holding on.
// same size as what they replace, on the average: what hits you is what you see. how they fly is not known here.
const STONE=[];
function stones(fam,o){
  const tex=function(n,srgb){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+fam+'-'+n+(LO?'-1k':'')+'.webp?v='+V,function(t){t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());if(srgb)t.encoding=THREE.sRGBEncoding;ok(t);},undefined,no);});};
  const geo=fetch(BASE+fam+'.bin?v='+V).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(b){
    const dv=new DataView(b),hl=dv.getUint32(0,true),D=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let at=4+hl;
    return D.g.map(function(q){const nv=q.nv,p=new Int16Array(b,at,nv*3),u=new Uint16Array(b,at+nv*6,nv*2),ix=new Uint16Array(b,at+nv*10,q.ni),n=new Int8Array(b,at+nv*10+q.ni*2,nv*3);at+=q.len;
      const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2);for(let i=0;i<nv*3;i++){P[i]=p[i]*D.s;N[i]=n[i]/127;}for(let i=0;i<nv*2;i++)U[i]=u[i]/65535;
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));const ua=new THREE.BufferAttribute(U,2);g.setAttribute('uv',ua);g.setAttribute('uv2',ua);g.setIndex(new THREE.BufferAttribute(ix.slice(),1));g.computeBoundingSphere();return g;});});
  Promise.all([geo,tex('color',true),tex('orm'),tex('normal')]).then(function(r){STONE.push(function(){
    const m=o.mat;m.map=r[1];m.aoMap=r[2];m.roughnessMap=r[2];m.roughness=1;m.metalness=0;m.normalMap=r[3];m.normalScale=new THREE.Vector2(1,1);m.flatShading=false;
    m.color.set(0xffffff);if(o.tint)m.color.setRGB(o.tint[0],o.tint[1],o.tint[2]);
    if(fam==='ice'){const uL={value:1};m.onBeforeCompile=function(sh){sh.uniforms.uL=uL;sh.uniforms.uGr={value:new THREE.Vector3().fromArray(W.ground||[0,0,0])};ICEL.push(uL);
      sh.fragmentShader='uniform float uL;uniform vec3 uGr;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        // ice lets a little light through: it is brighter at its thin edges, and blue in its depths. and now and then a face catches the Sun
        float ndv=abs(dot(normal,normalize(vViewPosition)));float th=texture2D(aoMap,vUv2).r;
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(0.55,0.75,1.0)*(pow(1.0-ndv,2.2)*0.26+(1.0-th)*0.08)*uL;
        float dn=-(vec4(normal,0.0)*viewMatrix).y;totalEmissiveRadiance+=diffuseColor.rgb*uGr*smoothstep(-0.55,0.9,dn)*(0.35+0.65*th)*1.25*uL;   // and what the ring throws up at it
        vec2 gc=floor(vUv*420.0);float gl=fract(sin(dot(gc,vec2(12.99,78.23)))*43758.5);vec3 gn=normalize(vec3(fract(gl*17.0)-0.5,fract(gl*71.0)-0.5,0.8));
        totalEmissiveRadiance+=vec3(1.0,0.98,0.94)*step(0.965,gl)*pow(max(0.0,dot(normalize(gn+normal*0.6),normalize(vViewPosition))),40.0)*0.8*uL;`);};}
    m.needsUpdate=true;window.MOONMACHINES.stonesReady=true;
    o.geos.length=0;r[0].forEach(function(g){o.geos.push(g);});
    o.live().forEach(function(a){a.mesh.geometry=o.geos[(Math.random()*o.geos.length)|0];});
  });settle();}).catch(function(e){try{console.warn('stones',e);}catch(_){}});
}
const ICEL=[];
// ---- cloud. not a thing with a surface: drops of iron, condensing out of a sky too hot to hold it any other way, and raining back.
// each was lit from six sides when it was made, so it can be lit here from wherever the star has got to. what fills the frame is what hits you.
const LIVE=[];
const NZ3=`float h3(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n3(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h3(i),h3(i+vec2(1.0,0.0)),f.x),mix(h3(i+vec2(0.0,1.0)),h3(i+vec2(1.0,1.0)),f.x),f.y);}`;
function clouds(fam,o){   // o: geos, mat, live(), star() where the star is, light(), warm() how much the ground gives back, fog
  const tex=function(n){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+fam+'-'+n+(LO?'-1k':'')+'.webp?v='+V,function(t){t.anisotropy=2;ok(t);},undefined,no);});};
  const pl=o.pal||{},v3=function(a){return {value:new THREE.Vector3(a[0],a[1],a[2])};};
  Promise.all([tex('a'),tex('b'),tex('m')]).then(function(r){
    const U={pS:v3(pl.star||[0.90,0.95,1.0]),pB:v3(pl.below||[0.496,0.124,0.040]),pA:v3(pl.air||[0.55,0.65,1.0]),pC:v3(pl.core||[0.165,0.0255,0.0048]),pR:v3(pl.rain||[1.35,0.54,0.162]),pK:{value:pl.air?pl.airK||4:1},uBo:{value:0},uTh:{value:pl.thin||1},tA:{value:r[0]},tB:{value:r[1]},tM:{value:r[2]},uT:{value:0},uS:{value:new THREE.Vector3(0,0,-1)},uL:{value:1},uW:{value:1},uF:{value:0.0018},uFc:{value:new THREE.Color(0,0,0)}};
    const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:`attribute float fl;attribute float sd;uniform vec3 uS;varying vec2 vUv;varying vec2 vQ;varying vec3 vL;varying float vF;varying float vD;varying float vSd;
        void main(){vUv=uv;vQ=position.xy;vF=fl;vSd=sd;float s=length(modelMatrix[0].xyz)/1.5*1.12;vec4 c=modelViewMatrix*vec4(0.0,0.0,0.0,1.0);
          vec3 up=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);up=normalize(vec3(up.xy,0.0));vec3 rt=vec3(up.y,-up.x,0.0);   // it faces you, and rains down
          vec4 p=c;p.xyz+=(rt*position.x+up*position.y)*s;vD=-c.z;
          vec3 l=normalize((viewMatrix*vec4(uS,1.0)).xyz-c.xyz);vL=vec3(dot(l,rt),dot(l,up),l.z);gl_Position=projectionMatrix*p;}`,
      fragmentShader:`uniform sampler2D tA,tB,tM;uniform float uT,uL,uW,uF,pK,uBo,uTh;uniform vec3 uFc,pS,pB,pA,pC,pR;varying vec2 vUv;varying vec2 vQ;varying vec3 vL;varying float vF;varying float vD;varying float vSd;
        `+NZ3+`
        void main(){float T=uT+vSd*37.0;
          vec2 w=vec2(n3(vQ*2.3+vec2(0.0,-T*0.35)),n3(vQ*2.3+vec2(9.0,-T*0.30)))-0.5;vec2 e=smoothstep(vec2(1.5),vec2(1.2),abs(vQ-vec2(0.0,-0.3)));
          vec2 u=vUv+w*vec2(vF,1.0)*0.016*e.x*e.y;                                         // it is turning over, slowly
          vec3 a=texture2D(tA,u).rgb,b=texture2D(tB,u).rgb,m=texture2D(tM,u).rgb;a*=a*1.25;b*=b*1.25;
          float R=vF>0.0?a.r:a.g,L=vF>0.0?a.g:a.r;vec3 q=vL*vL;
          float li=(vL.x>0.0?R:L)*q.x+(vL.y>0.0?a.b:b.r)*q.y+(vL.z>0.0?b.g:b.b*(0.42+0.75*smoothstep(-0.45,0.75,dot(vQ,normalize(vL.xy+vec2(0.0,0.05))))))*q.z;   // the lining is brightest toward the star
          vec3 c=pS*li*uL*1.15+pB*b.r*uW+pA*(a.b*0.030+b.g*0.018)*pK+pS*b.g*uL*0.24+pC*m.b;
          float ph=fract(T*0.55),p2=fract(T*0.55+0.5);                                      // the rain falls: two passes of it, one fading as the other comes
          float rn=texture2D(tM,vUv+vec2(0.0,ph*0.085)).g*(1.0-abs(ph*2.0-1.0))+texture2D(tM,vUv+vec2(0.0,p2*0.085)).g*(1.0-abs(p2*2.0-1.0));
          float fk=uF*vD;float f=exp(-fk*fk);float near=smoothstep(3.0,15.0,vD);
          float al=m.r*uTh;
          // where it is too hot for iron to stay iron: the edges go first, in threads, and stream up and away. what is left is still what hits you
          if(uBo>0.01){float q1=n3(vQ*3.1+vec2(vSd*9.0,-T*0.9)),q2=n3(vQ*8.3+vec2(3.0,-T*2.1));float ed=length(vQ/vec2(1.22,0.92));float eat=smoothstep(0.52,1.05,ed+(q1*0.65+q2*0.35-0.5)*0.75);
            float rim=eat*(1.0-eat)*4.0;al*=1.0-eat*uBo;c+=(vec3(1.0,0.36,0.09)*rim*0.95+vec3(1.0,0.62,0.30)*rim*rim*0.55)*uBo*smoothstep(0.03,0.4,m.r);
            float wisp=smoothstep(0.55,0.85,n3(vec2(vQ.x*5.0,vQ.y*1.6-T*2.6)+q1))*smoothstep(1.15,0.45,vQ.y)*smoothstep(0.35,0.7,vQ.y)*smoothstep(1.05,0.3,abs(vQ.x));al=max(al,wisp*0.42*uBo);c+=vec3(0.9,0.30,0.10)*wisp*0.35*uBo;}
          al*=near*mix(1.0,f,0.35);c=mix(uFc,c,f);
          gl_FragColor=vec4(c,1.0);
          #include <tonemapping_fragment>
          gl_FragColor=vec4(gl_FragColor.rgb*al+pR*rn*near*f,al);}`});
    LIVE.push(function(){U.uT.value=(performance.now()/1000)%3600;U.uS.value.copy(o.star());U.uL.value=o.light();U.uW.value=o.warm();if(o.boil)U.uBo.value+=(Math.max(0,Math.min(1,o.boil()))-U.uBo.value)*0.04;if(o.fog){U.uF.value=o.fog.density;U.uFc.value.copy(o.fog.color);}});
    const G=[];for(let i=0;i<8;i++){const k=i%4,fl=i<4?1:-1,u0=(k%2)*0.5,v0=k<2?0.5:0.0,g=new THREE.BufferGeometry(),x=1.5,y0=-1.75,y1=1.15,A=fl>0?u0:u0+0.5,B=fl>0?u0+0.5:u0;
      g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-x,y0,0,x,y0,0,x,y1,0,-x,y1,0]),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([A,v0,B,v0,B,v0+0.5,A,v0+0.5]),2));
      g.setAttribute('fl',new THREE.BufferAttribute(new Float32Array([fl,fl,fl,fl]),1));const q=i/8;g.setAttribute('sd',new THREE.BufferAttribute(new Float32Array([q,q,q,q]),1));g.setIndex([0,1,2,0,2,3]);
      g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),3.2);G.push(g);}
    STONE.push(function(){o.geos.length=0;G.forEach(function(g){o.geos.push(g);});CLOUD=mat;
      o.live().forEach(function(a){a.mesh.geometry=G[(Math.random()*8)|0];a.mesh.material=mat;});window.MOONMACHINES.stonesReady=true;});
    settle();}).catch(function(e){try{console.warn('clouds',e);}catch(_){}});
}
let CLOUD=null,HOTG=null,RINGG=null;
// a swell in the gas, coming up from behind: a rolled ring, the kind smoke makes. catch it and it carries you.
function swell(mesh,rgb){
  if(!RINGG){RINGG=new THREE.PlaneGeometry(23,23);}
  const op={value:0},T={value:0},sd=Math.random()*50;mesh.geometry=RINGG;
  mesh.material=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T,uC:{value:new THREE.Vector3(rgb[0],rgb[1],rgb[2])}},transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 q;varying float vD;void main(){q=position.xy/7.0;vec4 c=modelViewMatrix*vec4(position,1.0);vD=-c.z;gl_Position=projectionMatrix*c;}',
    fragmentShader:'uniform float uO,uT;uniform vec3 uC;varying vec2 q;varying float vD;'+NZ3+`
      void main(){float r=length(q),a=atan(q.y,q.x);vec2 d=q/max(r,0.001);float n=n3(d*2.6+vec2(uT*0.25,r*3.0-uT*1.6))*0.55+n3(d*7.0+vec2(r*7.0-uT*3.0,uT*0.4))*0.45;
        float x=(r-1.0-(n-0.5)*0.16)/0.20;float tube=exp(-x*x)*(0.35+1.15*n)+0.35*exp(-x*x*9.0);float veil=0.10*smoothstep(1.0,0.2,r)*n;
        gl_FragColor=vec4(uC*(tube+veil)*uO*4.6*smoothstep(1.62,1.35,r)*smoothstep(3.0,22.0,vD),1.0);}`});
  mesh.onBeforeRender=function(){op.value=mesh.material.opacity;T.value=(performance.now()/1000)%3600+sd;};
}
// a column of gas hotter than the air it is rising through. it does not break you. it scalds.
function column(mesh,w){
  if(!HOTG){HOTG=new THREE.PlaneGeometry(1,1);HOTG.boundingSphere=new THREE.Sphere(new THREE.Vector3(),40);}
  const op={value:0},T={value:0},sd=Math.random()*50;mesh.geometry=HOTG;
  mesh.material=new THREE.ShaderMaterial({uniforms:{uO:op,uT:T},transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`varying vec2 q;varying float vD;void main(){q=vec2(position.x*2.0,position.y);vec4 c=modelViewMatrix*vec4(0.0,-9.0,0.0,1.0);vec3 up=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);up=normalize(vec3(up.xy,0.0));
      vec4 p=c;p.xyz+=vec3(up.y,-up.x,0.0)*position.x*`+(w*2).toFixed(2)+`+up*position.y*62.0;vD=-c.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform float uO,uT;varying vec2 q;varying float vD;`+NZ3+`
      void main(){float y=q.y+0.5;float wob=(n3(vec2(y*5.0-uT*1.3,3.0))-0.5)*0.30*(0.3+y);float x=(q.x+wob)/(0.62+0.38*y);
        vec2 p=vec2(x*2.6,y*7.0-uT*2.4);float n=n3(p+n3(p*1.7)*1.4)*0.6+n3(p*vec2(3.1,2.0)+4.0)*0.4;
        float b=smoothstep(1.0,0.15,abs(x))*smoothstep(0.0,0.10,y)*smoothstep(1.0,0.55,y);float f=b*(0.50+0.85*smoothstep(0.30,0.85,n));
        vec3 c=mix(vec3(0.95,0.20,0.04),vec3(1.0,0.66,0.32),clamp(f*(1.1-0.5*y),0.0,1.0));gl_FragColor=vec4(c*f*uO*3.1*smoothstep(2.0,16.0,vD),1.0);}`});
  mesh.onBeforeRender=function(){op.value=mesh.material.opacity;T.value=(performance.now()/1000)%3600+sd;};
}
window.MOONMACHINES={
  clouds:clouds,cloud:function(m){if(CLOUD)m.material=CLOUD;},column:column,swell:swell,frame:function(){for(let i=0;i<LIVE.length;i++)LIVE[i]();},
  stones:stones,env:env,
  begin:function(r,isBusy,world){renderer=r;busy=isBusy||busy;if(world)for(const k in world)W[k]=world[k];setInterval(settle,250);
    let p=Promise.resolve();const first=W.first&&W.first(),L=(W.fleet||['ship','pendulum','sail','trawler']).slice().sort(function(a,b){return (b===first)-(a===first);});
    L.forEach(function(k){p=p.then(function(){return load(k);}).catch(function(){WAIT.forEach(function(w){if(w.key===k)show(w);});});});
    setTimeout(function(){GAVE=true;WAIT.forEach(show);},9000);},
  // you never watch one machine turn into another. the plain one stays out of sight while the made one is on its way,
  // and is only shown if you launch before it lands, or it is not coming.
  fit:function(key,g){const w={key:key,g:g,old:g.children.slice()};if(!GAVE){veil(w,31);g.userData.waiting=true;}WAIT.push(w);return g;},
  scars:function(g,list){g.userData.scarList=list;if(g.userData.waiting)return true;if(g.userData.scars){g.userData.scars(list);return true;}return false;},   // false: still the plain one
  want:function(key){if(renderer)load(key);},
  kit:KIT,
  shop:{MAKE:MAKE,WHERE:WHERE,skin:skin,assemble:assemble,hurtOn:hurtOn,plume:makePlume,ember:ember,halo:halo,glow:matGlow,falter:falter,world:function(){return W;},LO:LO}     // other yards build here too (cold.js)
};
})();
