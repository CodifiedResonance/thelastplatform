/* MOONLINE: a machine comes out of atoms.
   They do not fly together. Each one is somewhere, then somewhere else, and likelier and likelier to be here, until it is.
   They are on the platform before the machine is, while it is still on its way to you; and when you choose another, the same atoms come loose and are that.
   True: an atom has no path, only places it is likely to be. Tuned: how large they are, how long it takes, and that a whole machine would do it.
   Drawing only. Nothing here is known to the crossing, and nothing here draws from its numbers. If it fails, the machine is simply there. */
(function(){
'use strict';
if(!window.THREE)return;
const mm=function(q){try{return window.matchMedia(q).matches;}catch(e){return false;}};
const LO=!!window.MOONLITE||mm('(pointer: coarse)'),CALM=mm('(prefers-reduced-motion: reduce)');
const N=LO?34000:130000,LOOSE=Math.floor(N*0.05);     // not every atom is needed. a few are never quite sure
const FIRST=2.6,NEXT=2.0,LIGHT=0.7,WAITS=0.14;         // seconds to be, seconds to be something else, seconds for the engines to light; and where it waits if the machine is late
// when each place on the machine is certain. the atoms and the skin ask the same question, so they always agree.
const WHEN=`
float ah(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float an(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z);}
float order(vec3 p){return clamp(an(p*0.95+9.0)*0.85+an(p*3.1)*0.15,0.0,1.0);}
float binds(vec3 p){return 0.22+0.42*order(p);}
float leaves(vec3 p){return 0.02+0.16*order(p);}
`;
const VS=WHEN+`
attribute vec3 aP;attribute vec3 aC;attribute vec3 bP;attribute vec3 bN;attribute vec3 bC;attribute vec4 rnd;
uniform mat4 uMA;uniform mat4 uMB;uniform float uP;uniform float uT;uniform float uFirst;uniform float uPx;uniform float uAll;uniform float uHas;
varying vec4 vC;
vec3 g3(vec3 s){vec3 u=vec3(ah(s*91.7+1.3),ah(s*73.1+7.7),ah(s*57.9+3.1));vec3 w=vec3(ah(s*37.3+11.0),ah(s*29.9+17.0),ah(s*83.3+23.0));return sqrt(-2.0*log(max(u,0.001)))*cos(6.2831853*w);}
void main(){
  vec3 wa=(uMA*vec4(aP,1.0)).xyz,wb=(uMB*vec4(bP,1.0)).xyz;
  float tb=binds(bP),ta=uFirst>0.5?-1.0:leaves(aP),loose=step(rnd.z,0.0);
  float a=smoothstep(ta,ta+0.26,uP),b=smoothstep(tb,tb+0.24,uP)*(1.0-loose)*uHas;
  float ep=uT*(1.15+0.85*rnd.y)+rnd.w*9.0,e=floor(ep),f=fract(ep);vec3 s=fract(rnd.xyw+vec3(e*0.137,e*0.071,e*0.193));   // one place after another
  float sure=smoothstep(0.02,tb+0.14,uP);
  float wide=mix(uFirst>0.5?6.5:3.4,mix(0.10,0.42,loose),sure*(2.0-sure))*(uFirst>0.5?1.0:a);                              // how far from certain
  vec3 base=uFirst>0.5?wb:mix(wa,wb,step(ah(s*51.3),smoothstep(0.08,0.36,uP)));
  float lock=step(0.5,b);vec3 pos=mix(base+g3(s)*wide*vec3(1.0,0.72,1.0),wb,lock);float al=mix(sin(3.14159*f),1.0,lock);
  // on the old machine it is still skin; on the new one, it hands over to skin
  float on=uFirst>0.5?1.0:smoothstep(ta-0.01,ta+0.03,uP);
  float gone=mix(1.0-smoothstep(tb+0.25,tb+0.36,uP),mix(1.0,0.45,smoothstep(0.6,1.0,uP)),max(loose,1.0-uHas));
  vec3 n=normalize(mat3(uMB)*bN);float li=0.22+0.95*max(0.0,dot(n,normalize(vec3(0.52,0.76,0.39))))+0.25*max(0.0,dot(n,vec3(-0.8,0.12,-0.58)));
  vec3 gas=vec3(0.52,0.60,0.74);
  vec3 c=mix(mix(mix(aC*1.6+0.05,gas,smoothstep(0.0,0.6,a)),gas,uFirst),(bC*1.9+0.045)*li,b*b)+vec3(1.0,0.90,0.78)*b*b*(1.0-b)*0.9;
  vec4 mv=viewMatrix*vec4(pos,1.0);gl_Position=projectionMatrix*mv;float px=uPx*(0.011+0.010*rnd.y*rnd.y)/max(0.5,-mv.z);
  gl_PointSize=max(1.3,px);
  vC=vec4(c,al*on*gone*mix(0.32,0.85,b*b)*min(1.0,px*px/1.7)*smoothstep(1.5,5.0,-mv.z)*uAll);
  if(vC.a<0.004)gl_Position=vec4(2.0,2.0,2.0,1.0);
}`;
const FS='varying vec4 vC;void main(){vec2 p=gl_PointCoord*2.0-1.0;float r=dot(p,p);if(r>1.0)discard;gl_FragColor=vec4(vC.rgb,vC.a*(1.0-r*r));}';
const uP={value:0},uT={value:0};
let O=null,PTS=null,G=null,U=null;const C=[];   // C: one per machine
let to=-1,from=-1,p=0,first=true,ig=0,T0=0,out=1,rest=0;
function paint(map){   // the colour of the skin where the atom will sit
  try{const k=document.createElement('canvas');k.width=k.height=512;const x=k.getContext('2d');x.drawImage(map.image,0,0,512,512);const d=x.getImageData(0,0,512,512).data,g=[];for(let i=0;i<256;i++)g.push(Math.pow(i/255,2.2));
    return function(u,v,o,i){const a=(Math.min(511,Math.max(0,((1-v)*511)|0))*512+Math.min(511,Math.max(0,(u*511)|0)))*4;o[i]=g[d[a]];o[i+1]=g[d[a+1]];o[i+2]=g[d[a+2]];};}catch(e){return null;}}
function survey(g){   // every surface it has, as places for atoms to be
  g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),L=[],fires=[],skins=[];
  g.traverse(function(m){if(!m.isMesh)return;const q=m.material;
    if(q.isMeshStandardMaterial){L.push([m,1]);if(skins.indexOf(q)<0)skins.push(q);}
    else{const film=!!(q.uniforms&&q.uniforms.uTr);fires.push({m:m,last:null,base:1,film:film});if(film)L.push([m,0.30]);}});
  const T=[],cum=[],A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),e=new THREE.Vector3(),f=new THREE.Vector3();let sum=0;
  L.forEach(function(q,k){const P=q[0].geometry.attributes.position,ix=q[0].geometry.index,n=ix?ix.count:P.count;q.M=new THREE.Matrix4().multiplyMatrices(inv,q[0].matrixWorld);
    for(let i=0;i<n;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;A.fromBufferAttribute(P,a);B.fromBufferAttribute(P,b);D.fromBufferAttribute(P,c);
      const ar=e.subVectors(B,A).cross(f.subVectors(D,A)).length()*q[1];if(!(ar>0))continue;sum+=ar;cum.push(sum);T.push(k,a,b,c);}});
  const hp=new Float32Array(N*3),hn=new Float32Array(N*3),hc=new Float32Array(N*3),cols=L.map(function(q){return q[0].material.map?paint(q[0].material.map):null;}),nm=new THREE.Vector3(),v=new THREE.Vector3();
  for(let i=0;i<N;i++){const r=Math.random()*sum;let lo=0,hi=cum.length-1;while(lo<hi){const h=(lo+hi)>>1;if(cum[h]<r)lo=h+1;else hi=h;}
    const k=T[lo*4],a=T[lo*4+1],b=T[lo*4+2],c=T[lo*4+3],g0=L[k][0].geometry.attributes,P=g0.position,Q=g0.normal,W=g0.uv,s=Math.sqrt(Math.random()),t=Math.random(),w0=1-s,w1=s*(1-t),w2=s*t;
    v.set(P.getX(a)*w0+P.getX(b)*w1+P.getX(c)*w2,P.getY(a)*w0+P.getY(b)*w1+P.getY(c)*w2,P.getZ(a)*w0+P.getZ(b)*w1+P.getZ(c)*w2).applyMatrix4(L[k].M);
    if(Q)nm.set(Q.getX(a),Q.getY(a),Q.getZ(a)).transformDirection(L[k].M);else nm.set(0,1,0);
    const j=i*3;hp[j]=v.x+nm.x*0.006;hp[j+1]=v.y+nm.y*0.006;hp[j+2]=v.z+nm.z*0.006;hn[j]=nm.x;hn[j+1]=nm.y;hn[j+2]=nm.z;
    if(cols[k]&&W)cols[k](W.getX(a)*w0+W.getX(b)*w1+W.getX(c)*w2,W.getY(a)*w0+W.getY(b)*w1+W.getY(c)*w2,hc,j);else{hc[j]=0.34;hc[j+1]=0.40;hc[j+2]=0.52;}}
  // the skin is there where, and when, the atoms are certain
  const uAt={value:2},uDir={value:1},uIg={value:1};
  skins.forEach(function(q){const was=q.onBeforeCompile;q.onBeforeCompile=function(sh,r){was.call(q,sh,r);sh.uniforms.uAt=uAt;sh.uniforms.uDir=uDir;sh.uniforms.uIg=uIg;
      sh.fragmentShader='uniform float uAt;uniform float uDir;uniform float uIg;\n'+sh.fragmentShader.replace('void main() {',WHEN+'void main() {\n  float at0=1.0;if(uAt<1.5){float gr=ah(floor(vRest*34.0));at0=uDir>0.0?uAt-binds(vRest)-0.22-0.07*gr:leaves(vRest)+0.03*gr-uAt;if(at0<0.0)discard;}')
        .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight-=totalEmissiveRadiance*(1.0-uIg);if(uAt<1.5)outgoingLight+=vec3(0.70,0.78,0.92)*(0.12*exp(-at0*50.0));gl_FragColor = vec4( outgoingLight, diffuseColor.a );');};
    q.needsUpdate=true;});
  return {p:hp,n:hn,c:hc,fires:fires,uAt:uAt,uDir:uDir,uIg:uIg,film:1};}
function fire(c,v){   // its own fire is still its own: this only holds it back
  c.uIg.value=v;c.fires.forEach(function(f){const q=f.m.material,un=(q.uniforms&&!f.m.userData.flame)?q.uniforms.uOp:null,cur=un?un.value:q.opacity;if(cur!==f.last)f.base=cur;
    const w=f.film?c.film:v;f.last=f.base*w;if(un)un.value=f.last;else q.opacity=f.last;f.m.layers.set(w>0.002?0:31);});}
function whole(){C.forEach(function(c){if(!c||c.done)return;c.done=true;c.uAt.value=2;c.film=1;fire(c,1);});}
function put(n,arr){const a=G.attributes[n];a.array.set(arr);a.needsUpdate=true;}
function field(){
  G=new THREE.BufferGeometry();['position','aP','aC','bP','bN','bC'].forEach(function(k){G.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*3),3));});
  const r=new Float32Array(N*4),h=new Float32Array(N*3);
  for(let i=0;i<N;i++){r[i*4]=Math.random();r[i*4+1]=Math.random();r[i*4+2]=i<LOOSE?0:1;r[i*4+3]=Math.random();const t=Math.random()*6.283,q=Math.sqrt(Math.random());h[i*3]=Math.cos(t)*q*2.4;h[i*3+1]=(Math.random()-0.5)*1.6;h[i*3+2]=(Math.random()-0.5)*8;}
  G.setAttribute('rnd',new THREE.BufferAttribute(r,4));put('bP',h);
  U={uMA:{value:new THREE.Matrix4()},uMB:{value:new THREE.Matrix4()},uP:uP,uT:uT,uFirst:{value:1},uPx:{value:900},uAll:{value:0},uHas:{value:0}};
  PTS=new THREE.Points(G,new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));PTS.frustumCulled=false;PTS.renderOrder=5;O.scene.add(PTS);}
function ready(i){const g=O.mesh(i);if(!g||!g.userData.made)return false;if(!C[i])C[i]=survey(g);return true;}
function become(i){
  const old=to;
  if(old>=0&&C[old]&&p>=0.55){from=old;first=false;put('aP',C[old].p);put('aC',C[old].c);p=0;}
  else if(old>=0&&!first){p=Math.min(p,0.2);if(from===i){first=true;from=-1;}}
  else{first=true;from=-1;p=Math.min(p,0.2);}
  to=i;ig=0;U.uHas.value=0;if(C[i])C[i].done=false;}
window.MOONATOMS={
  ready:false,
  begin:function(o){O=o;try{field();this.ready=true;}catch(e){try{console.warn('atoms',e);}catch(_){}}},   // scene, renderer, sel(), mesh(i), count, busy(), motes()
  sees:function(i){const g=O.mesh(i);if(i===to||to<0&&i===O.sel())return !g.userData.waiting;return i===from&&p<0.24;},
  lit:function(){return ig*ig*(3-2*ig);},
  at:function(){return {p:p,to:to,from:from,first:first,ig:ig};},
  frame:function(cam){if(!PTS)return;const now=performance.now()/1000,dt=Math.min(0.05,Math.max(0,now-T0));T0=now;uT.value+=dt;
    if(O.busy()){   // away: whatever it was doing, it is whole
      if(out>0){out=Math.max(0,out-dt*2.6);whole();U.uAll.value=Math.min(U.uAll.value,out);PTS.visible=out>0;}return;}
    const hu=O.hurry?O.hurry():1,s=O.sel();if(s!==to)become(s);
    const g=O.mesh(to),has=ready(to);
    if(!has&&g&&!g.userData.waiting){U.uAll.value=Math.max(0,U.uAll.value-dt);ig=1;p=1;uP.value=1;return;}    // only the plain one came. it is simply there
    if(has&&!U.uHas.value){put('bP',C[to].p);put('bN',C[to].n);put('bC',C[to].c);U.uHas.value=1;C[to].done=false;}
    U.uAll.value=CALM?0:Math.min(1,U.uAll.value+dt*1.6);
    if(p<WAITS||has)p=Math.min(1,p+dt*hu/(first?FIRST:NEXT));
    uP.value=p;U.uFirst.value=first?1:0;ig=p>0.90?Math.min(1,ig+dt*hu/LIGHT):0;const li=this.lit();
    C.forEach(function(c,k){if(!c)return;
      if(k===to){if(c.done)return;c.uAt.value=p>=1?2:p;c.uDir.value=1;const f=Math.max(0,Math.min(1,(p-0.52)/0.4));c.film=f*f*(3-2*f);fire(c,li);if(p>=1&&ig>=1)c.done=true;}
      else if(k===from){c.uAt.value=p;c.uDir.value=-1;c.film=Math.max(0,1-p/0.14);fire(c,c.film);}});
    if(O.motes&&li<1)O.motes().forEach(function(m){if(m)m.opacity*=0.18+0.82*li;});     // the embers of the place stand back while it happens
    if(g){g.updateMatrixWorld();U.uMB.value.copy(g.matrixWorld);}if(from>=0){const mf=O.mesh(from);mf.updateMatrixWorld();U.uMA.value.copy(mf.matrixWorld);}
    G.setDrawRange(0,p>=1?LOOSE:N);PTS.visible=U.uAll.value>0;
    U.uPx.value=O.renderer.getDrawingBufferSize(new THREE.Vector2()).y*0.5/Math.tan(cam.fov*Math.PI/360);
    // while you look at this one, find the places in the others
    if(p>=1&&ig>=1){rest+=dt;if(rest>0.4){rest=0;for(let i=0;i<O.count;i++)if(!C[i]&&O.mesh(i)&&O.mesh(i).userData.made){ready(i);break;}}}else rest=0;}
};
})();
