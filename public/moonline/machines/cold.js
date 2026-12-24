/* MOONLINE: the three machines built for the cold. PHONON, MISER, MEISSNER.
   Modelled and worn in Blender like the others, and flown here. What each one has left of its warmth, you can see in it:
   PHONON's is a light inside a crystal, MISER's is a pilot light behind glass. As it goes, they dim, and what little gas there is out there settles on them as frost.
   MEISSNER carries none. It is frosted from the start; its lights are its current, and its magnet is held up by nothing.
   True: how each keeps or loses heat. Invented: that you could see it. Drawing only. If anything here fails, the plain ones fly. */
(function(){
'use strict';
const M=window.MOONMACHINES;if(!M||!M.shop||!window.THREE)return;
const S0=M.shop,MAKE=S0.MAKE,WHERE=S0.WHERE,LO=S0.LO,dsin=Math.sin,V3=THREE.Vector3;
Object.assign(WHERE,{"phonon":{"nose":[[0.47,0.47,-0.82],[-0.65,0.28,-0.82],[0.42,-0.50,-0.82]],"hull":[[0.35,0.9,0.1],[-0.89,0.2,0.12],[0.89,0.37,0.08]],"wing":[[1.18,1.51,0.1],[-1.63,1.63,0.17],[1.5,-0.1,0.11]],"drive":[[0.1,0.31,1.62],[-0.33,0.13,1.75],[0.2,0.2,1.76]]},"miser":{"nose":[[0.19,0.76,-1.62],[-0.79,0.39,-1.45],[0.59,1.28,-1.3]],"hull":[[0.42,1.0,-0.72],[-0.73,0.7,0.38],[0.3,0.95,0.55]],"wing":[[1.15,0.1,1.82],[-0.62,0.98,1.82],[-1.12,-0.12,1.81]],"drive":[[0.14,0.38,2.85],[-0.33,0.18,2.7],[0.45,0.48,2.14]]},"meissner":{"nose":[[1.34,1.34,-0.29],[-1.75,0.72,-0.29],[0.4,1.86,-0.29]],"hull":[[1.4,1.67,0.05],[-1.0,2.06,0.1],[0.55,1.82,0.29]],"wing":[[-1.86,-0.4,0.29],[1.9,-0.42,0.28],[1.52,1.12,0.29]],"drive":[[0.05,-1.42,2.42],[0.1,-2.06,0.3],[-0.42,-1.9,2.53]]}});
const N3=`float ch(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// frost: it starts in the corners and on the thin things, and closes over the rest
function frosted(S){
  const uFr={value:0},was=S.mat.onBeforeCompile;S.uFr=uFr;
  S.mat.onBeforeCompile=function(sh,r){was.call(this,sh,r);sh.uniforms.uFr=uFr;
    sh.fragmentShader='uniform float uFr;\n'+N3+sh.fragmentShader
      .replace('metalnessFactor=mix(metalnessFactor,H.metal,H.mixc);',`metalnessFactor=mix(metalnessFactor,H.metal,H.mixc);
      float fzn=0.0;if(uFr>0.004){float q=cn(vRest*2.1+5.0)*0.55+cn(vRest*9.0)*0.30+cn(vRest*34.0)*0.15,oc=1.0-texture2D(aoMap,vUv2).r;
        fzn=smoothstep(0.88-uFr*0.72,1.06-uFr*0.72,q+oc*0.26);float gr=cn(vRest*70.0);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(0.50,0.58,0.67),vec3(0.80,0.86,0.92),gr),fzn*0.90);roughnessFactor=mix(roughnessFactor,0.88,fzn);metalnessFactor*=1.0-fzn*0.92;}`)
      .replace('+uH*(ht*ht*ht*1.6+ht*0.05)*(1.0-H.dead)','+uH*(ht*ht*ht*1.6+ht*0.05)*(1.0-H.dead)*(1.0-0.6*fzn)');};
  const k=S.mat.customProgramCacheKey;S.mat.customProgramCacheKey=function(){return 'frost'+(k?k.call(this):'');};
  return uFr;
}
// ---- a crystal you can see into. light is followed through it from face to face, as it is in the diamonds of Fathom, and somewhere in there is what keeps it alive
const CR_VS='varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const CR_FS=N3+`uniform vec4 uPl[NP];uniform vec3 uCam,uL,uLc,uUp;uniform float uOp,uW,uT,uFr,uAmb,uCore;varying vec3 vP;
vec3 heat(float w){return mix(vec3(0.50,0.040,0.004),mix(vec3(1.0,0.22,0.030),vec3(1.0,0.56,0.20),smoothstep(0.45,1.0,w)),smoothstep(0.0,0.45,w));}
vec3 sky(vec3 d){float s=max(0.0,dot(d,uL)),u=dot(d,uUp);return uAmb*mix(vec3(0.030,0.034,0.042),vec3(0.115,0.128,0.150),smoothstep(-0.4,0.9,u))+uLc*(pow(s,60.0)*2.6+pow(s,6.0)*0.22)+uAmb*vec3(0.20,0.23,0.28)*smoothstep(0.93,0.97,dot(d,normalize(uUp+vec3(0.5,0.1,-0.6))));}
// the warmth: a bright thread, and the glow round it. closest approach of a stretch of light to the axis
vec3 ember(vec3 a,vec3 d,float l){vec3 c=vec3(0.0);if(uCore<=0.0)return c;
  float dd=dot(d.xy,d.xy),t=dd>1e-5?clamp(-dot(a.xy,d.xy)/dd,0.0,l):0.5*l;vec3 p=a+d*t;float z=p.z+0.30,e=1.0-smoothstep(uCore*0.55,uCore*1.05,abs(z));
  float r2=dot(p.xy,p.xy);float fl=0.90+0.10*cn(vec3(p.z*3.0,uT*0.7,2.0));float br=(0.10+0.90*uW)*smoothstep(0.0,0.10,uW);
  c+=heat(uW)*e*(exp(-r2*48.0)*1.30+exp(-r2*7.0)*0.150)*fl*br;c+=vec3(1.0,0.86,0.62)*e*exp(-r2*420.0)*3.4*fl*br*uW;
  vec3 m=a+d*(l*0.5);float v=cn(m*5.0+1.0)*0.6+cn(m*13.0)*0.4;c+=heat(uW)*br*pow(v,4.0)*0.62/(1.0+dot(m,m)*2.2);                     // veils in the glass, lit from inside
  return c;}
void main(){vec3 rd=normalize(vP-uCam),n=vec3(0.0,0.0,1.0);float be=1e3,b2=1e3;
  for(int i=0;i<NP;i++){float q=abs(dot(uPl[i].xyz,vP)-uPl[i].w);if(q<be){b2=be;be=q;n=uPl[i].xyz;}else if(q<b2)b2=q;}
  if(dot(n,rd)>0.0)n=-n;
  float c0=max(0.0,-dot(n,rd)),F=0.075+0.925*pow(1.0-c0,5.0);vec3 col=F*sky(reflect(rd,n));
  float fz=0.0;if(uFr>0.004)fz=smoothstep(0.92-uFr*0.80,1.12-uFr*0.80,cn(vP*3.0)*0.5+cn(vP*11.0)*0.3+cn(vP*40.0)*0.2+0.25*exp(-b2*9.0));
  vec3 d=refract(rd,n,1.0/1.62),p=vP;float th=(1.0-F);vec3 tint=vec3(1.0);
  for(int k=0;k<BN;k++){float t=1e3;vec3 m=vec3(0.0);
    for(int i=0;i<NP;i++){float dn=dot(uPl[i].xyz,d);if(dn<1e-4)continue;float q=(uPl[i].w-dot(uPl[i].xyz,p))/dn;if(q>1e-3&&q<t){t=q;m=uPl[i].xyz;}}
    if(t>50.0)break;col+=th*tint*ember(p,d,t);tint*=exp(-vec3(0.34,0.40,0.46)*t);p+=d*t;
    vec3 o=refract(d,-m,1.62);float f=1.0;if(dot(o,o)>0.01){float c1=dot(o,m);f=0.056+0.944*pow(1.0-c1,5.0);col+=th*tint*(1.0-f)*sky(o);}
    th*=f;d=reflect(d,m);if(th<0.02)break;}
  col+=vec3(0.62,0.72,0.84)*exp(-b2*b2*5200.0*uCore-b2*b2*2600.0)*0.16*uAmb+heat(uW)*exp(-b2*b2*2200.0)*0.10*uW*step(0.001,uCore);                          // the edges, worn a little
  col=mix(col,vec3(0.30,0.345,0.395)*(uAmb*0.8+0.4*max(0.0,dot(n,uL))*uLc)*(0.7+0.5*cn(vP*50.0))+heat(uW)*0.10*uW,fz*0.93);
  gl_FragColor=vec4((1.0-exp(-col*1.5)),uOp);}`;
function planes(k){   // [normal, distance]
  const P=[],n=function(x,y,z,w){const l=Math.hypot(x,y,z);P.push(new THREE.Vector4(x/l,y/l,z/l,w/l));};
  for(let i=0;i<k.sides;i++){const a=i*TAU/k.sides+(k.turn||0),c=Math.cos(a),s=Math.sin(a);if(k.r)n(c,s,0,k.r);n(c,s,-k.f,k.f0);n(c,s,k.b,k.b0);}
  if(k.z0)n(0,0,-1,k.z0);if(k.z1)n(0,0,1,k.z1);return P;}
const TAU=Math.PI*2;
function crystal(rings,sides,P,core,turn){
  const pos=[],ix=[];rings.forEach(function(q){for(let i=0;i<sides;i++){const a=(i+0.5)*TAU/sides+(turn||0),r=q[1]/Math.cos(Math.PI/sides);pos.push(r*Math.cos(a),r*Math.sin(a),q[0]);}});
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){const a=j*sides+i,b=j*sides+(i+1)%sides;ix.push(a,b,b+sides,a,b+sides,a+sides);}
  const e=(rings.length-1)*sides;for(let i=1;i<sides-1;i++){ix.push(0,i+1,i);ix.push(e,e+i,e+i+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);
  const m=new THREE.ShaderMaterial({defines:{NP:P.length,BN:core?(LO?3:5):(LO?2:3)},vertexShader:CR_VS,fragmentShader:CR_FS,transparent:true,side:THREE.FrontSide,
    uniforms:{uPl:{value:P},uCam:{value:new V3()},uL:{value:new V3(0,1,0)},uLc:{value:new V3(1,1,1)},uUp:{value:new V3(0,1,0)},uOp:{value:1},uW:{value:1},uT:{value:0},uFr:{value:0},uAmb:{value:1},uCore:{value:core||0}}});
  return {g:g,m:m};}
const IM=new THREE.Matrix4(),TV=new V3();
function seen(mesh,U){   // where you, the star and up are, as the crystal has it
  mesh.onBeforeRender=function(r,s,cam){IM.copy(mesh.matrixWorld).invert();U.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(IM);
    const w=S0.world(),l=w.star?w.star():null;if(l){TV.copy(l.dir).transformDirection(IM);U.uL.value.copy(TV);U.uLc.value.copy(l.col);}U.uUp.value.set(0,1,0).transformDirection(IM);U.uAmb.value=w.light?0.35+0.65*Math.min(1.2,w.light()):1;mesh.material.uniformsNeedUpdate=true;};}
const amber=function(c,w,k){return c.setRGB(1.0*k,(0.20+0.42*w)*k,(0.03+0.22*w)*k);};
const warmOf=function(u){const w=u.host.userData.warm;return w===undefined?1:w;},iceOf=function(w){return Math.max(0,Math.min(1,(0.54-w)/0.52));};

MAKE.phonon=function(K,u){
  const S=S0.skin(K,{env:2.1,bare:1,crack:0.5}),fr=frosted(S);
  // one arm was made. here are the eight, each in its own place, so that each can be hurt on its own
  const arm=K.parts.filter(function(q){return q.name==='arm';})[0].geo,body=K.parts.filter(function(q){return q.name==='body';})[0].geo;
  const ix=arm.index.array,map=new Map(),ids=[];const nx=new Uint32Array(ix.length);for(let i=0;i<ix.length;i++){let k=map.get(ix[i]);if(k===undefined){k=ids.length;map.set(ix[i],k);ids.push(ix[i]);}nx[i]=k;}
  const A0=arm.attributes,n=ids.length,uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=A0.uv.getX(ids[i]);uv[i*2+1]=A0.uv.getY(ids[i]);}
  const uva=new THREE.BufferAttribute(uv,2),ixa=new THREE.BufferAttribute(n>65535?nx:new Uint16Array(nx),1);
  const g=new THREE.Group();g.add(new THREE.Mesh(body,S.mat));const arms=[];
  const tipP=planes({sides:4,f:0.62,f0:0.105,b:0.62,b0:0.105}),tip=crystal([[-0.168,0.0009],[0,0.105],[0.168,0.0009]],4,tipP,0);
  for(let k=0;k<8;k++){const a=k*TAU/8,c=Math.cos(a),s=Math.sin(a),p=new Float32Array(n*3),q=new Float32Array(n*3);
    for(let i=0;i<n;i++){const j=ids[i],x=A0.position.getX(j),y=A0.position.getY(j),X=A0.normal.getX(j),Y=A0.normal.getY(j);p[i*3]=x*c-y*s;p[i*3+1]=x*s+y*c;p[i*3+2]=A0.position.getZ(j);q[i*3]=X*c-Y*s;q[i*3+1]=X*s+Y*c;q[i*3+2]=A0.normal.getZ(j);}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(q,3));G.setAttribute('uv',uva);G.setAttribute('uv2',uva);G.setIndex(ixa);G.boundingSphere=new THREE.Sphere(new V3(),4);
    const h=new THREE.Group(),m=new THREE.Mesh(G,S.mat);h.position.set(1.03*c,1.03*s,0.10);m.position.set(-1.03*c,-1.03*s,-0.10);h.add(m);
    const t=new THREE.Mesh(tip.g,tip.m);t.position.set(1.70*c,1.70*s,0);t.rotation.set(0,0,a);h.add(t);seen(t,tip.m.uniforms);
    g.add(h);arms.push({h:h,ax:new V3(-s,c,0)});}
  S0.hurtOn('phonon',S,u);
  const cr=crystal([[-1.62,0.2232],[-0.36,0.765],[0.26,0.765],[0.985,0.482]],8,planes({sides:8,r:0.765,f:0.43,f0:0.9198,b:0.39,b0:0.8664,z0:1.62,z1:0.985}),0.78),X=new THREE.Mesh(cr.g,cr.m),U=cr.m.uniforms;X.renderOrder=1;seen(X,U);g.add(X);
  const glowS=S0.ember(1.9,0xff9a48);glowS.position.z=-0.1;glowS.renderOrder=2;const gl=new THREE.Group();gl.add(glowS);g.add(gl);     // and a little of it gets out
  const dr=S0.plume(0.30,1.7);dr.position.set(0,0,1.86);g.add(dr);
  let T=Math.random()*9,fz=0,spin=0;const C=new THREE.Color();
  u.anim=function(dt,st){
    const H=u.host.userData,w=warmOf(u),f=H.fold===undefined?0:H.fold;T+=dt;fz+=(f-fz)*Math.min(1,dt*8);
    const e=fz*fz*(3-2*fz);for(let i=0;i<8;i++)arms[i].h.quaternion.setFromAxisAngle(arms[i].ax,-(0.02+1.42*e+0.012*dsin(T*0.9+i*2.1)*(1-e)));
    if(st.speed>1){spin+=dt*0.12*(1-fz);g.rotation.z=spin;}                 // open, it turns slowly. folded, it is still
    const ice=iceOf(w);fr.value=ice;U.uFr.value=ice*(0.45+0.5*ice);U.uW.value=w;U.uT.value=T;tip.m.uniforms.uFr.value=ice;tip.m.uniforms.uW.value=0;
    const ok=S0.falter(T,u.W.drive,0.4),br=0.97+0.03*dsin(T*1.3);
    amber(S.uF.value,w,(0.05+1.9*w)*br);amber(S.uH.value,w,(0.03+0.85*w*(1-0.35*e))*br*(1-0.5*u.W.wing));
    const vis=w*w;glowS.material.opacity=0.030+0.13*vis;amber(glowS.material.color,w,1);
    dr.scale.set(1,0.55+0.7*st.n*(1-0.5*e),1);dr.material.uniforms.uB.value=1;dr.material.uniforms.uT.value=T*0.6;dr.material.opacity=(0.03+0.17*st.n*(1-0.6*e))*(0.3+0.7*w)*ok;
  };
  const face=new THREE.Quaternion();X.onAfterRender=function(r,s,cam){g.getWorldQuaternion(face).invert();gl.quaternion.copy(face).multiply(cam.quaternion);};
  return g;
};

MAKE.miser=function(K,u){
  const S=S0.skin(K,{env:3.3,bare:1,crack:0.7}),fr=frosted(S),A=S0.assemble(K,S,{valve:[0,1.37,-0.5],wheel:[0,0,2.10]}),g=A.g,P=A.P;S0.hurtOn('miser',S,u);
  const f0=S0.plume(0.36,2.4);f0.position.set(0,0,2.95);g.add(f0);
  const hot=S0.ember(0.16,0xffd29a);hot.position.set(0,0,2.29);hot.userData.flame=true;g.add(hot);
  const port=S0.ember(0.24,0xffa652);port.position.set(0,0,-2.262);port.rotation.y=Math.PI;g.add(port);const halo=S0.ember(0.62,0xff9040);halo.position.set(0,0,-2.33);halo.rotation.y=Math.PI;g.add(halo);
  let T=Math.random()*9,sp=0,rate=0.3;
  u.anim=function(dt,st){
    const H=u.host.userData,w=warmOf(u),s=(H.spend||0)*(w>0?1:0);T+=dt;sp+=(s-sp)*(1-Math.exp(-dt*(s>sp?6:2.4)));
    const ok=S0.falter(T,u.W.drive,1.1);rate+=((0.30*Math.min(1,w*3)+sp*8.5)*ok-rate)*(1-Math.exp(-dt*(sp>rate/9?2.6:0.7)));     // a flywheel keeps what it is given
    P.wheel.rotation.z-=dt*rate;P.valve.rotation.y+=dt*(0.05+sp*1.6);
    const fl=0.93+Math.random()*0.10;f0.scale.set(1,(0.32+sp*0.95)*(0.97+Math.random()*0.05),1);f0.material.opacity=(0.05+0.06*st.n+0.86*sp)*fl*ok*Math.min(1,w*5);f0.material.uniforms.uT.value=T;f0.material.uniforms.uB.value=0.10*sp;hot.material.opacity=Math.min(1,(0.18+0.95*sp)*fl*Math.min(1,w*5));
    const pw=(0.82+0.18*dsin(T*2.1)*dsin(T*0.7));port.material.opacity=(0.10+0.75*w)*pw*Math.min(1,w*8);halo.material.opacity=0.16*w*pw;S.uH.value.setRGB(1.0,0.34+0.26*w,0.07+0.16*w).multiplyScalar((0.05+1.0*w)*pw);
    S.uF.value.setRGB(1.0,0.56,0.24).multiplyScalar((0.05+2.5*sp)*fl*ok);fr.value=iceOf(w);
  };
  return g;
};

// the field between the ring and what floats in it. nobody could see it. drawn as iron filings would have it
const FL_FS=`uniform float uT,uK,uOp;varying vec2 vU;varying vec3 vV;varying vec3 vN;
float h(float p){p=fract(p*0.1031);p*=p+33.33;p*=p+p;return fract(p);}
void main(){float a=vU.x*48.0,i=floor(a),f=abs(fract(a)-0.5);float w=fwidth(a)*0.9+0.035;float r=h(i+3.0);
  float l=(1.0-smoothstep(0.0,w,f))*(0.35+0.65*r);float s=vU.y,run=0.55+0.45*sin((s*3.0-uT*(0.5+r*0.6)+r*7.0)*6.2831853);
  float e=smoothstep(0.0,0.16,s)*smoothstep(1.0,0.84,s);float fr=0.35+0.65*pow(1.0-abs(dot(normalize(vN),normalize(vV))),1.5);
  vec3 c=vec3(0.44,0.70,1.0)*(l*run*(0.55+0.9*uK)+0.055*uK)*e*fr;gl_FragColor=vec4((1.0-exp(-c))*uOp,1.0);}`;
MAKE.meissner=function(K,u){
  const S=S0.skin(K,{env:2.3,bare:1,crack:0.6}),A=S0.assemble(K,S,{}),g=A.g,P=A.P;S0.hurtOn('meissner',S,u);S.uGC.value.setRGB(0.55,0.75,1.0);
  const F=[];[1,-1].forEach(function(q){const pr=[];for(let i=0;i<=16;i++){const s=i/16;pr.push(new THREE.Vector2(1.60+(0.66-1.60)*s,q*(0.40*Math.sin(Math.PI*s)*(1-0.35*s)+0.05*(1-s))));}
    const m=new THREE.Mesh(new THREE.LatheGeometry(pr,96),new THREE.ShaderMaterial({extensions:{derivatives:true},vertexShader:'varying vec2 vU;varying vec3 vV;varying vec3 vN;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.0);vV=-p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}',fragmentShader:FL_FS,
      uniforms:{uT:{value:0},uK:{value:0},uOp:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.x=Math.PI/2;g.add(m);F.push(m);});
  const f0=S0.plume(0.30,2.5);f0.position.set(0,-1.9,2.42);g.add(f0);const src=S0.ember(0.13,0xcfe6ff);src.position.set(0,-1.9,2.262);src.userData.flame=true;g.add(src);
  const tide=S0.halo(1.598,0.016,0.20);g.add(tide);
  // when it goes, what kept it cold goes too: helium, out of the turrets
  const vents=[];for(let k=0;k<4;k++){const a=TAU*(1+3*k)/12+Math.PI/12;for(let j=0;j<9;j++){const m=S0.ember(0.42,0xdde8f4);m.material.opacity=0;m.visible=false;g.add(m);vents.push({m:m,a:a,j:j});}}
  let T=Math.random()*9,lev=1,y=0,vy=0,heat=0,was=1,gone=9,b=0;const cold=new THREE.Color(0.50,0.78,1.0),hotc=new THREE.Color(1.0,0.26,0.06),C=new THREE.Color();
  u.anim=function(dt,st){
    const H=u.host.userData,sc=H.sc===undefined?1:H.sc,I=H.I===undefined?0.4:H.I;T+=dt;
    if(was&&!sc){gone=0;heat=1;}was=sc;gone+=dt;heat=Math.max(sc?0:0.18,heat-dt*0.22);if(sc)heat=Math.max(0,heat-dt*0.6);
    lev+=((sc?1:0)-lev)*Math.min(1,dt*(sc?1.2:7));b+=((I>0.6?1:0)-b)*(1-Math.exp(-dt*6));
    // held, it is on a spring made of nothing. let go, it falls until the ring stops it
    const d=Math.min(0.05,dt);if(sc){vy+=((0.05*dsin(T*1.1)-y)*(5+lev*9)-vy*3.2)*d;}else vy+=-6.5*d;y+=vy*d;if(y<-0.93){y=-0.93;vy=Math.abs(vy)>0.4?-vy*0.32:0;}
    P.puck.position.y=y;P.puck.position.z=0.03*lev*dsin(T*0.83);P.puck.rotation.z+=dt*(0.10+0.35*st.n+b*0.5)*lev;P.puck.rotation.x=(1-lev)*0.30;P.puck.rotation.y=0.05*lev*dsin(T*0.7);
    F.forEach(function(m){m.position.y=y*0.5;m.material.uniforms.uT.value=T*(0.35+b*0.5);m.material.uniforms.uK.value=I;m.material.uniforms.uOp.value=0.85*lev*lev;});
    const ok=S0.falter(T,u.W.drive,2.2),hum=0.97+0.03*dsin(T*31.0);C.copy(cold).lerp(hotc,Math.min(1,heat*1.2));
    S.uF.value.copy(C).multiplyScalar(((0.35+1.1*I)*lev+heat*1.3)*hum);S.uH.value.copy(C).multiplyScalar(((0.22+0.75*I)*lev+heat*0.55)*hum);
    tide.material.uniforms.uC.value.copy(C);tide.material.uniforms.uOp.value=(0.10+0.34*I)*lev*hum+heat*0.25;
    f0.scale.set(1,(0.50+0.6*st.n+0.5*b)*(0.98+Math.random()*0.04),1);f0.material.uniforms.uB.value=1;f0.material.uniforms.uT.value=T;f0.material.opacity=(0.07+(0.20+0.30*b)*st.n)*(0.25+0.75*lev)*ok;src.material.opacity=(0.30+0.5*st.n)*(0.3+0.7*lev)*ok;
    for(let i=0;i<vents.length;i++){const v=vents[i],q=(gone*2.1-v.j*0.122);const on=gone<3.4&&q>0;v.m.visible=on;if(!on)continue;const k=q%1.1/1.1,r=2.40+Math.sqrt(k)*(1.35+(v.j%3)*0.22),s=0.16+k*1.15;const wa=v.a+dsin(v.j*2.4+k*3.0)*0.045*k;v.m.position.set(Math.cos(wa)*r,Math.sin(wa)*r,k*k*2.6);v.m.scale.set(s,s,1);v.m.material.opacity=0.24*(1-k)*Math.min(1,k*9)*Math.max(0,1-gone/3.4);}
  };
  return g;
};
})();
