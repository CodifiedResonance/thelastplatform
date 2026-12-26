/* MOONLINE: what is under you on Ironlight, and the star over it.
   There is no ground on KELT-9 b. This is the top of a sky with no bottom: cloud heaped in Blender and lit there from below, from above and from
   the star at three heights, then stood up here in relief. Where it tears you see further down, and further down is hotter.
   Drawing only: nothing here is known to the crossing. If anything fails, the plain planet and the plain star stay. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const V='1',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
float h3(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
const float TILE=2400.0;
// the same tile, never twice the same way: bent, and mirrored where the bend says so
vec2 bend(vec2 w){return w+vec2(n2(w/2100.0+7.0)-0.5,n2(w/2100.0+31.0)-0.5)*520.0;}
vec2 uvA(vec2 b){return b/TILE;}
vec2 uvB(vec2 b){return vec2(0.37-b.x/TILE,b.y/TILE+0.41);}
float msk(vec2 w){return smoothstep(0.42,0.58,n2(w/1500.0+3.0));}
`;
const C=LO?80:104;
function grid(hole){   // one square of the clipmap, -C/2..C/2
  const n=C+1,p=new Float32Array(n*n*3),ix=new Uint32Array(C*C*6);let k=0;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){p[k++]=i-C/2;p[k++]=0;p[k++]=j-C/2;}
  k=0;const hl=hole?C/4-2:0;for(let j=0;j<C;j++)for(let i=0;i<C;i++){if(hl&&i>=C/2-hl&&i<C/2+hl&&j>=C/2-hl&&j<C/2+hl)continue;const a=j*n+i;ix[k++]=a;ix[k++]=a+n;ix[k++]=a+1;ix[k++]=a+1;ix[k++]=a+n;ix[k++]=a+n+1;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(ix.slice(0,k),1));return g;
}
function v3(a,b,c){return {value:new THREE.Vector3(a,b,c)};}
const U={tA:{value:null},tB:{value:null},uS:{value:0},uT:{value:0},uCam:{value:new THREE.Vector3()},uTop:{value:-64},uRel:{value:190},uOpen:{value:0},uL:{value:0.3},uW:{value:0.4},uDir:{value:new THREE.Vector3(0,0,-1)},uGl:{value:0},uFew:{value:0},uFine:{value:1},uHc:v3(-1,0,0),uA0:v3(0.34,0.30,0.29),uA1:v3(0.60,0.54,0.50),uSk:v3(0.92,0.96,1.0),uH0:v3(0.020,0.0065,0.0050),uH1:v3(0.60,0.42,0.33),uH2:v3(0.95,0.80,0.72)};
const VS=NOISE+`
uniform sampler2D tA;uniform float uS,uTop,uRel,uOpen;uniform vec3 uCam;uniform float uC;uniform vec2 uO;uniform float uHalf;
varying vec3 vP;varying vec2 vW;varying vec3 vB;
#if __VERSION__ >= 300
#define TL(t,u,l) textureLod(t,u,l)
#else
#define TL(t,u,l) texture2DLod(t,u,l)
#endif
void main(){
  vec2 g=position.xz;float e=max(abs(g.x),abs(g.y))/uHalf;float m=smoothstep(0.72,0.94,e);
  g-=fract(g*0.5)*2.0*m;                                   // toward the edge every other line leans onto its neighbour, so the next ring fits
  vec2 w=g*uC+uO;                                          // x, and how far along the crossing
  vec2 b=bend(w);float l=log2(max(1.0,uC*(1.0+m)*`+(LO?'0.43':'0.86')+`));
  float h=mix(TL(tA,uvA(b),l).r,TL(tA,uvB(b),l).r,msk(w))*1.3;
  h=max(0.0,h-uOpen);vB=vec3(b,msk(w));
  vec3 p=vec3(w.x,uTop+(h-1.12)*uRel,uS-w.y);
  float d=length(p.xz-uCam.xz);p.y-=d*d/210000.0;           // the world is round
  p.y=min(p.y,uCam.y-15.0+max(0.0,d-20.0)*0.4);            // go down to it and it opens for you
  vP=p;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);
}`;
const FS=NOISE+`
uniform sampler2D tA,tB;uniform vec3 uCam,uDir;uniform float uT,uL,uW,uOpen,uGl,uRel;uniform vec4 uIn;uniform float uFine;varying vec3 vP;varying vec2 vW;varying vec3 vB;
uniform vec3 uHc,uA0,uA1,uSk,uH0,uH1,uH2;vec3 heat(float x){return uHc.x>=0.0?uHc*x:vec3(1.0,0.115,0.012)*x+vec3(0.55,0.42,0.06)*x*x*0.55+vec3(0.30,0.42,0.52)*x*x*x*0.12;}   // hotter is not only brighter
void main(){
  if(vW.x>uIn.x&&vW.x<uIn.y&&vW.y>uIn.z&&vW.y<uIn.w)discard;
  vec2 b=vB.xy;float k=vB.z;vec2 a1=uvA(b),a2=uvB(b);
  vec3 A=mix(texture2D(tA,a1).rgb,texture2D(tA,a2).rgb,k),B=mix(texture2D(tB,a1,0.8).rgb,texture2D(tB,a2,0.8).rgb,k);
  vec3 V=vP-uCam;float d=length(V);V/=d;
  float h=max(0.0,A.r*1.3-uOpen);float gl=A.g*A.g*1.1,sky=A.b*0.75;B*=B*0.9;
  vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));if(N.y<0.0)N=-N;float wall=(1.0-smoothstep(0.35,0.80,N.y))`+(LO?'*0.22':'')+`;
  // what the picture cannot hold up close: finer cloud, in the round, so a wall has it as well as a top
  float nr=(1.0-smoothstep(140.0,900.0,d))*uFine;float hy=vP.y+d*d/210000.0;vec3 q=vec3(vW.x,hy*1.2,vW.y);float dt=0.5;
  if(nr>0.0){float f1=abs(n3(q/17.0)-0.5)*2.0,f2=abs(n3(q/6.1+9.0)-0.5)*2.0;dt=mix(0.5,f1*0.62+f2*0.38,nr);}
  float dm=0.80+0.40*dt;
  float el=uDir.y;                                          // how high the star stands
  float s=el<0.19?mix(B.r,B.g,clamp((el-0.03)/0.16,0.0,1.0)):mix(B.g,B.b,clamp((el-0.19)/0.34,0.0,1.0));
  s*=smoothstep(-0.13,0.05,el);
  vec3 alb=mix(uA0,uA1,smoothstep(0.35,1.05,h));                                     // iron and rock, as cloud. it is not white
  vec3 c=alb*dm*(uSk*s*uL*2.3+vec3(0.30,0.36,0.55)*sky*0.060+vec3(0.75,0.40,0.26)*sky*uL*0.16);
  float toS=pow(max(0.0,dot(V,uDir)),7.0);
  // the deep. it turns over, slowly; dark rafts of what has not sunk yet
  float fr=1.0-smoothstep(0.05,0.20,h);float t1=0.5,t2=0.5;if(fr>0.0){vec2 fl=vW/260.0+vec2(uT*0.010,uT*0.006);t1=n2(fl*1.0+n2(fl*2.3+uT*0.02)*1.6);t2=n2(fl*4.3+t1*2.0-uT*0.03);}
  float deep=smoothstep(0.20,0.80,t1*0.62+t2*0.38);
  float g=gl*mix(1.0,0.10+1.25*deep,fr)+wall*0.60*exp(-h*3.2)*(1.0-fr)+(1.0-fr)*0.10*exp(-h*4.5);
  g*=mix(1.0,0.45+0.95*dt,1.0-fr*0.7);
  c+=heat(g*uW*1.05)*mix(vec3(0.62,0.55,0.55),vec3(1.0),fr);
  // it is vapour: where you look along its edge you are looking through it
  float gz=pow(1.0-abs(dot(N,V)),3.0)*(1.0-fr)*smoothstep(40.0,200.0,d)`+(LO?'*0.4':'')+`;
  vec3 veil=heat(0.05+0.16*uW)*(0.25+0.75*exp(-h*2.0))*0.55+vec3(0.80,0.78,0.80)*uL*(0.035+0.16*toS)*smoothstep(-0.12,0.06,el)+vec3(0.010,0.010,0.014);c=mix(c,veil,gz*0.78);
  // the air between. thicker the further down you look, and lit by whatever is under it
  float am=exp(-h*2.6);vec3 mist=heat(0.10+0.22*uW)*(0.10+0.55*uW)*0.45;c=mix(c,mist,am*0.22*smoothstep(60.0,700.0,d));
  vec3 hz=uH0+vec3(0.30,0.075,0.030)*uW*uW*0.20+uH1*uL*uL*0.17+uH2*toS*uL*0.34*smoothstep(-0.12,0.06,el);
  float f=1.0-exp(-pow(d/3600.0,1.5)*(1.0+uGl*1.6));c=mix(c,hz,f);
  gl_FragColor=vec4(c,1.0);
  #include <tonemapping_fragment>
}`;
// thin cloud lying across the canyons, part of the way down. it knows where the walls are, so it never cuts them
const SV=NOISE+`uniform float uS,uTop,uRel;uniform vec3 uCam;uniform vec2 uO;uniform float uLv;varying vec3 vP;varying vec2 vW;varying vec3 vB;
void main(){vec2 g=position.xz;vec2 a=abs(g)/`+(C/2)+`.0;g=sign(g)*a*a*4200.0;vec2 w=g+uO;vW=w;vB=vec3(bend(w),msk(w));vec3 p=vec3(w.x,uTop+(uLv-1.12)*uRel,uS-w.y);float d=length(p.xz-uCam.xz);p.y-=d*d/210000.0;p.y=min(p.y,uCam.y-22.0+max(0.0,d-20.0)*0.4);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);}`;
const SF=NOISE+`uniform sampler2D tA;uniform vec3 uCam,uDir;uniform float uT,uL,uW,uOpen,uLv,uGl;varying vec3 vP;varying vec2 vW;varying vec3 vB;
uniform vec3 uHc,uA0,uA1,uSk,uH0,uH1,uH2;vec3 heat(float x){return uHc.x>=0.0?uHc*x:vec3(1.0,0.115,0.012)*x+vec3(0.55,0.42,0.06)*x*x*0.55+vec3(0.30,0.42,0.52)*x*x*x*0.12;}
void main(){vec2 m=mix(texture2D(tA,uvA(vB.xy)).rg,texture2D(tA,uvB(vB.xy)).rg,vB.z);float h=max(0.0,m.x*1.3-uOpen);if(h>uLv)discard;
  vec3 V=vP-uCam;float d=length(V);V/=d;vec2 p=vW/vec2(210.0,330.0)+vec2(uT*0.012,uLv*9.0);
  float n=n2(p+n2(p*1.9+uT*0.015)*1.3)*0.55+n2(p*3.1+n2(p*2.7)*1.6+uT*0.03)*0.30+n2(p*8.7-uT*0.05)*0.15;
  float a=smoothstep(0.44,0.78,n)*smoothstep(0.0,0.17,uLv-h)*smoothstep(50.0,220.0,d)*exp(-pow(d/3000.0,2.0));a*=mix(0.55,0.9,smoothstep(0.55,0.12,abs(V.y)));
  float el=uDir.y,toS=pow(max(0.0,dot(V,uDir)),6.0);
  vec3 c=heat(0.05+0.30*uW*m.y*m.y+0.10*uW)*0.75+vec3(0.85,0.80,0.80)*uL*(0.05+0.30*toS)*smoothstep(-0.12,0.06,el)+vec3(0.006,0.006,0.009);
  gl_FragColor=vec4(c,1.0);
  #include <tonemapping_fragment>
  gl_FragColor.a=a*0.80;}`;
// the tops, in the round: heaps of the same cloud standing on the deck, so that nothing up there has a hard edge
const PV=NOISE+`uniform sampler2D tA;uniform float uS,uTop,uRel,uOpen;uniform vec3 uCam,uDir;uniform vec2 uO;attribute vec2 cell;uniform float uFew;varying vec2 vUv;varying vec2 vQ;varying vec3 vP;varying vec2 vW;varying vec3 vL;varying float vF,vA,vHt;varying vec3 vB;
#if __VERSION__ >= 300
#define TL(t,u,l) textureLod(t,u,l)
#else
#define TL(t,u,l) texture2DLod(t,u,l)
#endif
float H(vec2 w){vec2 b=bend(w);return max(0.0,mix(TL(tA,uvA(b),4.0).r,TL(tA,uvB(b),4.0).r,msk(w))*1.3-uOpen);}
void main(){vec2 id=cell+floor(uO/CELL+0.5);float r1=h2(id+0.5),r2=h2(id+17.3),r3=h2(id+41.7),r4=h2(id+73.1);
  vec2 w=(id+vec2(r1,r2)*0.9)*CELL;float h=H(w);float sz=mix(26.0,66.0,r3*r3)*(0.7+0.5*h);
  float y=uTop+(h-1.12)*uRel+sz*0.10;vec3 p=vec3(w.x,y,uS-w.y);float d=length(p.xz-uCam.xz);p.y-=d*d/210000.0;
  vA=smoothstep(0.40,0.62,h+uOpen*0.4)*smoothstep(55.0,150.0,length(p-uCam))*(1.0-smoothstep(1500.0,2000.0,d))*smoothstep(0.0,10.0,uCam.y-p.y-sz*0.6)*(0.55+0.45*r4)*(1.0-uFew*step(0.5,r2));
  vHt=h;vF=r4>0.5?1.0:-1.0;float k=floor(r1*3.999);vec2 u=position.xy/vec2(1.5,1.45);   // the frame of the made cloud: 3 by 2.9, hung low
  vUv=vec2((u.x*vF*0.5+0.5)*0.5+mod(k,2.0)*0.5,(u.y*0.5+0.5)*0.5+(k<2.0?0.5:0.0));vQ=position.xy;
  vec4 c=viewMatrix*vec4(p,1.0);vec3 up=(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz;up=normalize(vec3(up.xy,0.0));vec3 rt=vec3(up.y,-up.x,0.0);vec2 o=vec2(position.x*1.35,position.y-0.30)*sz;
  c.xyz+=rt*o.x+up*o.y;vec3 l=normalize((viewMatrix*vec4(uDir,0.0)).xyz);vL=vec3(dot(l,rt),dot(l,up),l.z);
  vP=p+vec3(o.x,o.y,0.0);vW=vec2(w.x+o.x,w.y);vB=vec3(bend(vW),msk(vW));if(vA<0.004)c.xyz=vec3(0.0,0.0,10.0);gl_Position=projectionMatrix*c;}`;
const PF=NOISE+`uniform sampler2D tA,cA,cB,cM;uniform vec3 uCam,uDir;uniform float uT,uL,uW,uOpen,uGl,uTop,uRel;varying vec2 vUv;varying vec2 vQ;varying vec3 vP;varying vec2 vW;varying vec3 vL;varying float vF,vA,vHt;varying vec3 vB;
uniform vec3 uHc,uA0,uA1,uSk,uH0,uH1,uH2;vec3 heat(float x){return uHc.x>=0.0?uHc*x:vec3(1.0,0.115,0.012)*x+vec3(0.55,0.42,0.06)*x*x*0.55+vec3(0.30,0.42,0.52)*x*x*x*0.12;}
void main(){float al=texture2D(cM,vUv).r;if(al*vA<0.012)discard;vec3 a=texture2D(cA,vUv).rgb,b=texture2D(cB,vUv).rgb;a*=a*1.25;b*=b*1.25;
  float h=max(0.0,mix(texture2D(tA,uvA(vB.xy)).r,texture2D(tA,uvB(vB.xy)).r,vB.z)*1.3-uOpen);
  vec3 V=vP-uCam;float d=length(V);V/=d;float dy=vP.y+d*d/210000.0-(uTop+(h-1.12)*uRel);
  al*=vA*smoothstep(-2.0,26.0,dy+8.0);
  float el=uDir.y,toS=pow(max(0.0,dot(V,uDir)),7.0),up=smoothstep(-0.13,0.05,el);
  float Rr=vF>0.0?a.r:a.g,Ll=vF>0.0?a.g:a.r;vec3 q=vL*vL;float li=(vL.x>0.0?Rr:Ll)*q.x+(vL.y>0.0?a.b:b.r)*q.y+(vL.z>0.0?b.g:b.b*(0.40+0.75*smoothstep(-0.5,0.8,vQ.y)))*q.z;
  vec3 alb=uA1*0.84*(0.70+0.45*smoothstep(0.4,1.1,vHt));
  vec3 c=alb*(uSk*(li*0.95+a.b*0.22)*uL*up*1.25+vec3(0.30,0.36,0.55)*a.b*0.050+vec3(0.75,0.40,0.26)*a.b*uL*0.10)+heat(b.r*uW*0.62*exp(-vHt*1.6)+0.004);
  vec3 hz=uH0+vec3(0.30,0.075,0.030)*uW*uW*0.20+uH1*uL*uL*0.17+uH2*toS*uL*0.34*smoothstep(-0.12,0.06,el);
  c=mix(c,hz,1.0-exp(-pow(d/3600.0,1.5)*(1.0+uGl*1.6)));gl_FragColor=vec4(c,1.0);
  #include <tonemapping_fragment>
  gl_FragColor.a=al*0.92;}`;
const CELL=LO?104:86;
function heaps(tx){const nx=LO?15:22,nz=LO?19:26,q=new THREE.InstancedBufferGeometry(),c=[];
  q.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1.5,-1.45,0,1.5,-1.45,0,1.5,1.45,0,-1.5,1.45,0]),3));q.setIndex([0,1,2,0,2,3]);
  for(let j=nz-3;j>=-3;j--)for(let i=0;i<nx;i++)c.push(i-nx/2,j);      // the far ones first
  q.setAttribute('cell',new THREE.InstancedBufferAttribute(new Float32Array(c),2));q.instanceCount=c.length/2;
  const def='#define CELL '+CELL.toFixed(1)+'\n';
  const m=new THREE.Mesh(q,new THREE.ShaderMaterial({uniforms:Object.assign({uO:{value:new THREE.Vector2()},cA:{value:tx[0]},cB:{value:tx[1]},cM:{value:tx[2]}},U),vertexShader:def+PV,fragmentShader:PF,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
  m.frustumCulled=false;m.renderOrder=-3;return m;
}
let D=null;
function build(scene,tx){
  const g=grid(),gh=grid(true),R=[],G=new THREE.Group();
  for(let i=0;i<(LO?5:5);i++){const c=(LO?11:8.5)*Math.pow(2,i);
    const m=new THREE.Mesh(i?gh:g,new THREE.ShaderMaterial({uniforms:Object.assign({uC:{value:c},uO:{value:new THREE.Vector2()},uHalf:{value:C/2},uIn:{value:new THREE.Vector4(1,0,1,0)}},U),vertexShader:VS,fragmentShader:FS,extensions:{derivatives:true},side:THREE.DoubleSide}));
    m.frustumCulled=false;R.push(m);G.add(m);}
  const Z=[];[0.46].forEach(function(lv,i){const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uO:{value:new THREE.Vector2()},uLv:{value:lv}},U),vertexShader:SV,fragmentShader:SF,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    m.frustumCulled=false;m.renderOrder=-4-i*0.1;Z.push(m);G.add(m);});
  const h=heaps(tx);Z.push(h);G.add(h);
  scene.add(G);return {R:R,G:G,Z:Z};
}
// ---- the star. it has no edge: it thins, and what is thinning is on its way here. flattened, because it turns in half a day; so its poles burn hotter than its waist.
function sunny(scene,o){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{uT:U.uT,uG:{value:0}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`varying vec2 q;varying float vY;void main(){q=position.xy*4.2;vec4 c=viewMatrix*vec4(modelMatrix[3].xyz,1.0);vec3 up=(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz;up=normalize(vec3(up.xy,0.0));float s=length(modelMatrix[0].xyz);
      vY=modelMatrix[3].y+q.y*s;c.xyz+=(vec3(up.y,-up.x,0.0)*q.x+up*q.y)*s;gl_Position=projectionMatrix*c;gl_Position.z=gl_Position.w*0.99999;}`,
    fragmentShader:NOISE+`uniform float uT,uG;varying vec2 q;varying float vY;
      void main(){vec2 p=vec2(q.x,q.y/0.82);float r=length(p);vec2 u=p/max(r,1e-4);
        float a=n3(vec3(u*5.0,uT*0.05))*0.55+n3(vec3(u*13.0,uT*0.08+r*1.3))*0.45;
        float R=1.0+(a-0.5)*0.030;float x=r-R;
        float disc=1.0-smoothstep(-0.016,0.012,x);
        float mu=sqrt(max(0.0,1.0-min(1.0,r*r)));float lat=abs(p.y);
        vec3 c=mix(vec3(0.50,0.68,1.0),vec3(1.0,1.0,1.0),smoothstep(0.0,0.62,mu+0.10*lat))*(0.95+2.3*pow(mu,0.55)+0.25*lat*lat);
        float out1=max(0.0,x);float st=0.55+0.9*pow(n3(vec3(u*3.2,uT*0.03+4.0))*0.6+n3(vec3(u*9.0,uT*0.05-out1*1.5))*0.4,1.6)*1.6;
        float co=0.62*exp(-out1*15.0)+0.26*exp(-out1*4.4)*st+0.085*exp(-out1*1.35)*mix(1.0,st,0.5);
        co*=1.0-smoothstep(1.9,3.1,out1);
        vec3 k=mix(vec3(0.44,0.56,0.86),vec3(0.90,0.95,1.0),exp(-out1*7.0))*co*(1.0-disc);
        // low down you see it through all of that air
        float ex=smoothstep(-120.0,620.0,vY);vec3 T=mix(vec3(1.0,0.42,0.20)*0.62,vec3(1.0),ex);
        gl_FragColor=vec4((c*disc+k)*T,1.0);
        #include <tonemapping_fragment>
        gl_FragColor.a=clamp(disc+max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b))*(1.0-disc)*0.6,0.0,1.0);}`}));
  m.frustumCulled=false;m.renderOrder=-5;scene.add(m);return m;
}
let S=null,O=null,LIMB=null;
// ---- the way out. the star goes down behind the world, and what is left is the edge of it, burning, with the sky coming off.
// True: KELT-9 b is losing its hydrogen for good, and the hydrogen is lit: it was found by its red light. Tuned: that an eye could see it.
const W2={uDip:{value:0.05},uOn:{value:0},uAz:{value:new THREE.Vector2(0,-1)}};
function limb(scene){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const iv={value:new THREE.Matrix4()},pv=new THREE.Matrix4();
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uIV:iv,uT:U.uT},W2),transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,extensions:{derivatives:true},
    vertexShader:'uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',
    fragmentShader:NOISE+`uniform float uT,uDip,uOn;uniform vec2 uAz;varying vec3 vD;
    void main(){vec3 d=normalize(vD);float px=max(0.0004,length(fwidth(d)));vec2 h=normalize(d.xz+vec2(1e-5));float a=atan(h.x*uAz.y-h.y*uAz.x,dot(h,uAz));
      float el=asin(clamp(d.y,-1.0,1.0))+uDip;float up=max(0.0,el),in0=smoothstep(-px,px,el);float I=exp(-a*a*3.4),J=exp(-a*a*0.62);
      float w=0.0021+px*0.8;vec3 c=mix(vec3(1.0,0.22,0.055),vec3(0.95,0.98,1.12),I*I)*exp(-el*el/(w*w))*(0.05+2.6*I)*(0.35+0.65*in0);      // the edge: the star, bent through the last of the air
      c+=in0*(vec3(1.0,0.30,0.11)*exp(-up*44.0)*(0.05+0.62*I)+vec3(0.80,0.10,0.085)*exp(-up*12.0)*(0.018+0.17*J));
      // and the sky, leaving. it goes up in threads, it leans as it goes, and it does not come back
      float a2=a*(1.0-0.34*smoothstep(0.0,0.8,up))+0.05*sin(up*5.0-uT*0.11);float v=up*2.6-uT*0.085;
      float f1=n2(vec2(a2*7.0+3.0,v)),f2=n2(vec2(a2*23.0+f1*2.6,v*1.5+7.0)),f3=n2(vec2(a2*66.0+f2*2.0,v*2.1+f1));
      float s=smoothstep(0.40,0.92,f1*0.46+f2*0.34+f3*0.20);float tall=exp(-up*mix(3.4,1.9,f1));
      c+=in0*s*tall*(1.0-exp(-up*20.0))*(0.03+0.97*J)*mix(vec3(0.68,0.090,0.120),vec3(0.30,0.105,0.30),smoothstep(0.05,0.75,up))*0.44;
      float dn=1.0-in0;vec3 g=vec3(0.0085,0.0030,0.0026)+vec3(0.060,0.012,0.005)*exp(el*14.0)*J;c+=dn*g*step(el,0.0);
      gl_FragColor=vec4(c,1.0);
      #include <tonemapping_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*uOn,uOn*max(dn,clamp(max(gl_FragColor.r,gl_FragColor.g)*0.9,0.0,1.0)));}`}));
  m.frustumCulled=false;m.renderOrder=-7;m.visible=false;m.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};scene.add(m);return m;}
// if a machine cannot keep up, the sky gives way before the flying does: first the thin sheet, then the smaller heaps, then the close grain
const GOV={t:0,n:0,sum:0,lv:0};
function govern(){const n=performance.now(),d=n-GOV.t;GOV.t=n;if(d<=0||d>250)return;GOV.sum+=d;if(++GOV.n<75)return;const a=GOV.sum/GOV.n;GOV.n=0;GOV.sum=0;
  if(a>21.5&&GOV.lv<3){GOV.lv++;if(GOV.lv===1)D.Z[0].visible=false;if(GOV.lv===2)U.uFew.value=1;if(GOV.lv===3)U.uFine.value=0;GOV.n=-60;}}
const LOOK=[   // where along the crossing, how high it stands, how deep it is cut, how far it is torn, how hot the deep
  [0,-96,230,0.02,0.62],[3400,-96,230,0.02,0.62],[4400,-92,280,0.00,0.70],[8000,-92,280,0.02,0.84],[9200,-94,265,0.09,1.12],[13000,-94,265,0.11,1.22],[14200,-98,300,0.20,1.62],[17400,-98,300,0.19,1.55],[18600,-84,310,0.06,1.12],[22000,-84,310,0.06,1.00],[23200,-110,270,0.05,0.62],[25950,-150,262,0.05,0.44],[27100,-520,240,0.05,0.30],[29000,-1900,230,0.05,0.20],[33000,-4200,230,0.05,0.14]];
function look(s){let i=0;while(i<LOOK.length-2&&s>LOOK[i+1][0])i++;const a=LOOK[i],b=LOOK[i+1];let k=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));k=k*k*(3-2*k);return a.map(function(v,j){return v+(b[j]-v)*k;});}
window.MOONDECK={
  begin:function(o){O=o;if(o.pal)for(const k in o.pal)U[k].value.fromArray(o.pal[k]);   // scene, surface, star, halo, galaxy, light(), glare(), busy()
    const tex=function(n){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+n+(LO?'-1k':'')+'.webp?v='+V,function(t){if(n[0]==='d')t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(LO?4:8,o.renderer.capabilities.getMaxAnisotropy());ok(t);},undefined,no);});};
    if(!o.renderer.capabilities.maxVertexTextures)return;
    Promise.all([tex('deck-a'),tex('deck-b'),tex('iron-a'),tex('iron-b'),tex('iron-m')]).then(function(r){U.tA.value=r[0];U.tB.value=r[1];
      const go=function(){if(o.busy()){setTimeout(go,300);return;}
        try{D=build(o.scene,r.slice(2));o.surface.visible=false;if(o.halo){S=sunny(o.scene,o);if(o.finish)LIMB=limb(o.scene);o.star.visible=false;o.halo.visible=false;}(o.behind||[]).forEach(function(m){m.renderOrder=-8;});(o.motes||[]).forEach(function(m){m.blending=THREE.AdditiveBlending;});   // grains catch the light; they do not blot it out
          window.MOONDECK.ready=true;}
        catch(e){try{console.warn('deck',e);}catch(_){}}};go();
    }).catch(function(e){try{console.warn('deck',e);}catch(_){}});},
  quality:GOV,
  frame:function(s,cam){if(!D)return;if(O.busy())govern();else{GOV.t=performance.now();GOV.n=0;GOV.sum=0;}
    U.uS.value=s;U.uT.value=(performance.now()/1000)%7200;U.uCam.value.copy(cam.position);
    const L=O.look?O.look(s):look(s);D.G.visible=L[1]>-900;if(!D.G.visible)return;U.uTop.value=L[1];U.uRel.value=L[2];U.uOpen.value=L[3];U.uW.value=L[4];U.uL.value=O.light();U.uGl.value=O.glare();
    if(O.dir)U.uDir.value.copy(O.dir());else U.uDir.value.copy(O.star.position).sub(cam.position).normalize();
    const cx=cam.position.x,cs=s-cam.position.z;let box=null;
    for(let i=0;i<D.R.length;i++){const u=D.R[i].material.uniforms,c=u.uC.value,q=c*2,x=Math.round(cx/q)*q,y=Math.round(cs/q)*q,h=c*C/2;
      u.uO.value.set(x,y);if(box)u.uIn.value.set(box[0]+0.5,box[1]-0.5,box[2]+0.5,box[3]-0.5);box=[x-h,x+h,y-h,y+h];}
    D.Z.forEach(function(m){m.material.uniforms.uO.value.set(cx,cs);});
    if(LIMB){const k=Math.max(0,Math.min(1,(s-O.finish+500)/1100));W2.uOn.value=k*k*(3-2*k);LIMB.visible=k>0;const hh=Math.max(1,cam.position.y-L[1]);W2.uDip.value=Math.sqrt(2*hh/105000);
      W2.uAz.value.set(O.star.position.x-cam.position.x,O.star.position.z-cam.position.z).normalize();}
    if(S){S.position.copy(O.star.position);S.scale.setScalar(560*O.star.scale.x);}}
};
})();
