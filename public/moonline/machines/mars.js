/* MOONLINE: Mars, for Mariner.
   Valles Marineris, four thousand kilometres of canyon and up to seven deep. The walls were built and lit in Blender the way that place is made: spurs, and
   the gullies between them, hard beds that stand and soft ones that do not, and under every gully a fan of what fell. A small sun, less than half as
   strong as ours, and dust in the air, so the day is brown and it is the light close around a low sun that turns blue. The canyon throws its own shadow.
   Drawing only: nothing here is known to the crossing, and nothing here draws from its numbers. If anything fails, the plain canyon stays. */
(function(){
'use strict';
if(!window.THREE||window.MOONPLAIN)return;
const V='1',BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const LO=(function(){try{return !!window.MOONLITE||window.matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);}catch(e){return false;}})();
const CALM=(function(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const V3=THREE.Vector3,V4=THREE.Vector4,NB=LO?3:7,NC=LO?3:5;
const v=function(){return {value:new V3()};},f1=function(x){return {value:x||0};},arr=function(n){const a=[];for(let i=0;i<n;i++)a.push(new V4(0,-999,0,0));return {value:a};};
const U={uS:f1(),uT:f1(),uWs:f1(),uCam:v(),uHor:v(),uZen:v(),uGl:v(),uSun:v(),uSl:f1(1),uKl:f1(1),uDen:f1(.001),uMist:f1(),uMc:v(),uStar:f1(),uCir:f1(),uPale:f1(),uStorm:f1(),uDisc:f1(1),uFp:v(),uFc:v(),
  uB:arr(NB),uC:arr(NC),uNp:f1(),tP:{value:null},tW1:{value:null},tW2:{value:null},tG1:{value:null},tG2:{value:null}};
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y);}
`;
// the sky, from any direction. dust makes it brown; the same dust sends the blue straight on, so it is round the sun that it goes blue
const SKYF=`
uniform vec3 uHor,uZen,uGl,uSun,uCam,uMc;uniform float uDen,uMist,uStorm,uT,uWs;
vec3 skyAt(vec3 d){float y=max(0.0,d.y);vec3 c=mix(uHor,uZen,1.0-exp(-y*2.6));float m=1.0-dot(d,uSun);
  return c+uGl*(0.42*exp(-m*7.0)+0.75*exp(-m*55.0));}
vec3 through(vec3 c,vec3 P){vec3 q=P-uCam;float d=length(q);vec3 w=q/max(d,0.01);
  float x=uDen*d;if(uStorm>0.01)x*=1.0+uStorm*0.62*(n2(P.xz*vec2(0.021,0.010)+vec2(uT*0.55,uWs*0.010))+n2(vec2(P.x+P.z,P.y*2.0)*0.05+uT*0.8)-1.0);
  float f=1.0-exp(-x*x);vec3 h=skyAt(normalize(vec3(w.x,max(w.y,0.02),w.z)));
  c=mix(c,h,f);
  if(uMist>0.0001){float a=max(0.0,(uCam.y-FLOOR)/9.0),b=max(0.0,(P.y-FLOOR)/9.0),k=b-a;float od=uMist*d*(abs(k)<0.02?exp(-a):(exp(-a)-exp(-b))/k);     // it lies on the floor of the canyon
    od*=0.55+0.9*n2(P.xz*vec2(0.030,0.012)+vec2(0.0,uWs*0.012)+uT*0.02);c=mix(c,uMc+uGl*0.42*exp(-(1.0-dot(w,uSun))*9.0),1.0-exp(-od));}
  return c;}
`;
const LIT=`
uniform float uSl,uKl;uniform vec3 uFp,uFc;uniform vec4 uB[NB],uC[NC];
float shade(vec3 P){float k=1.0;                                                         // what stands between this and the sun: stones, mesas, you
  for(int i=0;i<NB;i++){vec3 q=uB[i].xyz-P;float t=dot(q,uSun);if(t>0.0&&uB[i].w>0.0){float r=uB[i].w;k*=1.0-0.86*(1.0-smoothstep(r*0.72,r*1.12+t*0.012,length(q-uSun*t)));}}
  vec2 L=uSun.xz;float ll=max(1e-4,dot(L,L));
  for(int i=0;i<NC;i++){if(uC[i].z<=0.0)continue;vec2 q=uC[i].xy-P.xz;float t=dot(q,L)/ll;float r=uC[i].z;if(t>0.0&&dot(q,q)>r*r*1.6){float y=P.y+uSun.y*t;k*=1.0-0.9*(1.0-smoothstep(r*0.86,r*1.08+t*0.01,length(q-L*t)))*(1.0-smoothstep(uC[i].w-1.0,uC[i].w+0.6,y));}}
  return k;}
vec3 mars(vec3 P,vec3 N,vec3 alb,float ao,float lit){
  float up=N.y*0.5+0.5;vec3 c=alb*ao*uKl*mix(vec3(0.74,0.56,0.42),vec3(1.0,0.84,0.68),up)*(0.50+0.66*up);
  float nl=max(0.0,dot(N,uSun));c+=alb*uSl*nl*lit*vec3(1.0,0.88,0.74)*(0.62+0.38*ao);
  c+=alb*ao*uSl*vec3(1.0,0.74,0.54)*(0.235-0.165*N.y)*smoothstep(-1.6,0.6,-N.y+0.9);                    // what the lit ground and the far wall give back
  c+=alb*uGl*1.1*uKl*ao*pow(max(0.0,dot(N,uSun)*0.5+0.5),3.0);                                   // the bright part of the sky, round a low sun
  vec3 f=uFp-P;float fd=dot(f,f);c+=alb*1.5*(0.35+0.65*ao)*uFc*(max(0.0,dot(N,f)/sqrt(fd+0.01))*0.85+0.15)*2.7/(1.0+fd*0.012);
  return c;}
`;
const TM=`
vec3 aces(vec3 c){c*=0.98/0.6;const mat3 a=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);const mat3 b=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
  c=a*c;c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081);c=clamp(b*c,0.0,1.0);return mix(vec3(dot(c,vec3(0.30,0.59,0.11))),c,0.86);}
`;
// how far below the line of the sun a place is: the canyon's own shadow
const VCOM=`
uniform sampler2D tP,tW1,tG1;uniform float uS,uNp;uniform vec3 uCam,uSun;
vec2 path(float s){float x=clamp((s+400.0)/8.0,0.0,uNp-2.0);float i=floor(x);return mix(texelFetch(tP,ivec2(int(i),0),0).xy,texelFetch(tP,ivec2(int(i)+1,0),0).xy,x-i);}
float wu(float s,float sd){return sd>0.0?(s+37.0)/512.0:(211.0-s)/512.0;}
float reli(float s,float sd,float h,float lod){return textureLod(tW1,vec2(wu(s,sd),(h+4.0)/64.0),lod).r*8.6-0.4;}
float over(vec3 P){if(P.y>RIM+1.0)return 9.0;float tm=(RIM+1.0-P.y)/max(uSun.y,0.012);float m=9.0;
  for(int i=1;i<=STEPS;i++){float k=float(i)/float(STEPS);float t=tm*k*k;vec3 q=P+uSun*t;float s=uS-q.z;vec2 c=path(s);float off=q.x-c.x,sd=off<0.0?-1.0:1.0;
    float e=abs(off)-c.y;if(e<0.0)continue;float back=e-10.0*clamp((q.y-FLOOR)/53.0,0.0,1.0)-reli(s,sd,clamp(q.y-FLOOR,2.0,51.0),2.0);     // how far inside the rock the ray is
    m=min(m,-back+min(t*0.05,1.2));}
  return m;}
`;
const LV=LO?[[1.4,44],[2.8,38],[5.6,34],[11.2,32],[22.4,34]]:[[0.8,76],[1.6,58],[3.2,48],[6.4,42],[12.8,34],[25.6,24]];
function sheet(){   // x: which part (0 floor, 1 wall, 2 the plain above), y: how far through it, z: side
  const C=[],nf=LO?22:40,nw=LO?30:66,np=LO?12:20;
  for(let i=np;i>0;i--)C.push([2,i/np,-1]);for(let i=nw;i>=0;i--)C.push([1,i/nw,-1]);for(let i=0;i<=nf;i++)C.push([0,i/nf*2-1,1]);for(let i=0;i<=nw;i++)C.push([1,i/nw,1]);for(let i=1;i<=np;i++)C.push([2,i/np,1]);
  const nc=C.length;let nr=0;LV.forEach(function(l){nr+=l[1]+1;});const p=new Float32Array(nr*nc*3),r=new Float32Array(nr*nc*2),ix=[];let k=0,b=0;
  LV.forEach(function(l,li){for(let j=0;j<=l[1];j++)for(let i=0;i<nc;i++){p[k*3]=C[i][0];p[k*3+1]=C[i][1];p[k*3+2]=C[i][2];r[k*2]=li;r[k*2+1]=j;k++;}
    for(let j=0;j<l[1];j++)for(let i=0;i<nc-1;i++){if(C[i][0]+C[i+1][0]===1)continue;const a=b+j*nc+i;ix.push(a,a+1,a+nc,a+1,a+nc+1,a+nc);}b+=(l[1]+1)*nc;});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('row',new THREE.BufferAttribute(r,2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix),1));return g;}
const VS=NOISE+VCOM+`
attribute vec2 row;uniform vec3 uLv[6];varying vec3 vP;varying vec4 vA;varying vec4 vQ;varying float vM;
void main(){
  int L=int(row.x+0.5);vec3 lv=uLv[L];float s=min(lv.x+row.y*lv.y,lv.z);vec2 cw=path(s),c2=path(s+4.0);float part=position.x,t=position.y,sd=position.z,lod=log2(max(1.0,lv.y*8.0))+(row.x>0.5?0.7:0.0);
  float dC=(c2.x-cw.x)/4.0,dW=(c2.y-cw.y)/4.0;vec3 p;vQ=vec4(0.0);
  if(part<0.5){float d=sign(t)*pow(abs(t),mix(1.0,2.4,smoothstep(165.0,500.0,cw.y)))*(cw.y+9.5);float h=textureLod(tG1,vec2(d,s)/96.0,log2(max(1.0,max(lv.y,cw.y*0.012)*13.0))).r*2.6-1.2;float e=min(22.0,max(0.0,abs(d)-cw.y*0.72));
    float big=n2(vec2(d,s)*vec2(0.045,0.021))-0.5;p=vec3(cw.x+d,FLOOR-0.15+h*0.62+big*0.9+e*e*0.012,uS-s);vA=vec4(0.0,d,0.0,0.0);vQ=vec4(d,s,s,dC);}
  else{float h=part<1.5?t*55.0-2.0:53.0;h=min(h,53.0);float D=reli(s,sd,h,max(0.0,lod));float out0=cw.y+10.0*clamp(h/53.0,0.0,1.0)+D;
    if(part<1.5){p=vec3(cw.x+sd*out0,FLOOR+h,uS-s);vA=vec4(1.0,h,sd,D);vQ=vec4(wu(s,sd),(h+4.0)/64.0,s,dC+sd*dW);}
    else{float g=t*3.0+pow(t,3.2)*900.0,d=sd*(out0+g);float o1=smoothstep(60.0,420.0,g);p=vec3(cw.x+d,RIM+(n2(vec2(d,s)*0.05)-0.5)*1.4*smoothstep(0.0,0.1,t)+o1*(n2(vec2(d,s)/310.0)*24.0-7.0),uS-s);vA=vec4(2.0,g,sd,0.0);vQ=vec4(d,s,s,dC);}}
  if(part>0.5)p.y-=95.0*smoothstep(420.0,980.0,cw.y);
  float r=length(p.xz-uCam.xz);p.y-=r*r/420000.0;
  vM=part>1.5?9.0:over(p);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);}`;
const ROCK=`
uniform sampler2D tW1,tW2,tG1,tG2;uniform float uPale;vec2 gqx,gqy,gux,guy;      // slopes, asked once at the top and never inside a branch
// one piece of wall: where on the tile, how high, the thing it belongs to
void wall(vec2 q,float h,float s,float near,out vec3 alb,out float ao,out vec2 g){
  vec3 a=textureGrad(tW1,q,gqx,gqy).rgb,b=textureGrad(tW2,q,gqx,gqy).rgb;g=(b.rg-0.5)*vec2(6.0,5.0);ao=mix(a.g,1.0,0.22);float bed=a.b*2.0-1.0,fell=b.b;
  vec2 u=vec2(q.x*512.0,h);float big=n2(vec2(s,h*1.6)*0.021),mid=n2(vec2(s*0.11,h*0.35));
  if(near>0.0){vec2 uv=u/13.0;vec3 e=textureGrad(tG2,uv,gux/13.0,guy/13.0).rgb;float k=near*(0.55+0.45*(1.0-fell));g+=(e.rg-0.5)*2.6*k;ao*=mix(1.0,0.55+0.6*textureGrad(tG1,uv,gux/13.0,guy/13.0).g,near*0.7);}
  float lay=0.5+0.5*sin(h*1.9+big*7.0+sin(h*0.61)*2.0);
  vec3 dark=mix(vec3(0.112,0.088,0.074),vec3(0.178,0.134,0.106),big),warm=mix(vec3(0.222,0.158,0.114),vec3(0.285,0.208,0.150),mid),pale=vec3(0.350,0.284,0.214);
  alb=mix(warm,dark,0.80*smoothstep(-0.15,0.85,bed*0.75+lay*0.30-0.1));                                          // hard beds are dark old lava. between them, softer stuff
  alb=mix(alb,pale,uPale*smoothstep(0.35,0.85,lay*0.55+0.5*n2(vec2(s*0.013,h*0.11+3.0))));                    // in Melas, pale beds laid down in water
  vec3 dust=vec3(0.295,0.213,0.152);float lies=smoothstep(0.35,1.6,g.y+0.15*mid);alb=mix(alb,dust,lies*0.72*(1.0-fell*0.4));   // dust on every ledge
  alb=mix(alb,mix(vec3(0.185,0.135,0.101),dust,0.30+0.55*mid),fell*0.88);
}
`;
const FS=NOISE+SKYF+LIT+TM+ROCK+`
varying vec3 vP;varying vec4 vA;varying vec4 vQ;varying float vM;
void main(){
  gqx=dFdx(vQ.xy);gqy=dFdy(vQ.xy);gux=vec2(gqx.x*512.0,dFdx(vA.y));guy=vec2(gqy.x*512.0,dFdy(vA.y));
  float d=length(vP-uCam),near=1.0-smoothstep(24.0,90.0,d);vec3 alb,N;float ao,mg=vM;vec2 g;
  if(vA.x>0.5&&vA.x<1.5){float h=vA.y,sd=vA.z;wall(vQ.xy,h,vQ.z,near,alb,ao,g);float fs=vQ.w+g.x;                                 // g.x: along the tile; g.y: up it
    N=normalize(vec3(-sd,0.19+g.y,-(sd*vQ.w+sd*0.0+g.x*(sd>0.0?1.0:-1.0))));
    ao*=mix(0.68,1.0,smoothstep(0.0,40.0,h));}
  else{vec2 q=vQ.xy/96.0,qx=gqx/96.0,qy=gqy/96.0;mat2 m2=mat2(0.23,-0.09,0.09,0.23);vec3 a=textureGrad(tG1,q,qx,qy).rgb,b=textureGrad(tG2,q,qx,qy).rgb,b2=textureGrad(tG2,m2*q+0.37,m2*qx,m2*qy).rgb;g=(b.rg-0.5)*4.0+(b2.rg-0.5)*2.0*smoothstep(40.0,200.0,d);
    if(near>0.0)g+=(textureGrad(tG2,q*6.7,qx*6.7,qy*6.7).rg-0.5)*1.5*near;
    float soil=b.b,wd=n2(vQ.xy*vec2(0.033,0.012)),w2=n2(vQ.xy*0.011+7.0);ao=a.g*(0.80+0.25*a.r);
    alb=mix(mix(vec3(0.105,0.083,0.069),vec3(0.215,0.162,0.122),a.b),mix(vec3(0.195,0.138,0.098),vec3(0.300,0.217,0.153),wd),soil*0.9);alb*=0.74+0.52*w2;
    N=normalize(vec3(-g.x*1.05-vQ.w*0.0,1.0,g.y*1.05));if(vA.x<0.5)ao*=0.72+0.10*smoothstep(8.0,34.0,abs(vA.y));}
  float lit=smoothstep(-1.1,0.9,mg);if(lit>0.01&&uSl>0.02)lit*=shade(vP+N*0.15);
  vec3 c=mars(vP,N,alb,ao,lit);
  gl_FragColor=vec4(through(aces(c),vP),1.0);}`;
// a mesa: a piece of the same wall, left standing
const MVS=NOISE+VCOM+`
varying vec3 vP;varying vec4 vA,vQ;varying vec3 vR;varying float vM;
void main(){vec3 o=modelMatrix[3].xyz;float R=length(modelMatrix[0].xyz),H=length(modelMatrix[1].xyz);float a=position.x,h=position.y*(H+1.0),top=position.z;vec4 w0=modelMatrix*vec4(cos(a),0.0,sin(a),0.0);vec2 dr=normalize(w0.xz);
  float th=atan(dr.x,dr.y),se=fract(R*37.7)*400.0;float q=(se+abs(th)*R*1.15)/512.0;float hh=53.0-(H-h);      // hung from its top: it has the same caprock as the walls
  float D=textureLod(tW1,vec2(q,(clamp(hh,1.0,52.6)+4.0)/64.0),0.0).r*8.6-0.4;float lump=n2(vec2(th*0.9+se,se))*0.0+sin(th*2.0+se)*0.07+sin(th*3.0+se*1.7)*0.05;
  float r=R*(1.10+lump)-D*min(0.42,R*0.055)+max(0.0,9.0-h)*0.16;if(top>0.5)r*=2.0-top-0.0;
  vec3 p=vec3(o.x+dr.x*r,o.y-H*0.5+h-(top>0.5?(top-1.0)*0.4:0.0),o.z+dr.y*r);vR=vec3(dr.x,top>0.5?9.0:0.12,dr.y);vA=vec4(1.0,hh,th<0.0?-1.0:1.0,H-h);vQ=vec4(q,(clamp(hh,-3.0,52.8)+4.0)/64.0,se+th*R,0.0);
  vM=over(p+vec3(dr.x,0.0,dr.y)*0.6);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);}`;
const MFS=NOISE+SKYF+LIT+TM+ROCK+`
varying vec3 vP;varying vec4 vA,vQ;varying vec3 vR;varying float vM;
void main(){gqx=dFdx(vQ.xy);gqy=dFdy(vQ.xy);gux=vec2(gqx.x*512.0,dFdx(vA.y));guy=vec2(gqy.x*512.0,dFdy(vA.y));float d=length(vP-uCam),near=1.0-smoothstep(24.0,90.0,d);vec3 alb;float ao;vec2 g;wall(vQ.xy,vA.y,vQ.z,near,alb,ao,g);vec3 R=normalize(vec3(vR.x,0.0,vR.z)),T=vec3(R.z,0.0,-R.x)*vA.z;
  vec3 N=vR.y>4.0?normalize(vec3(g.x*0.2,1.0,g.y*0.1)):normalize(R+T*g.x*0.75+vec3(0.0,0.12+g.y*0.8,0.0));if(vR.y>4.0)alb=vec3(0.255,0.184,0.131);
  float lit=smoothstep(-1.1,0.9,vM);if(lit>0.01&&uSl>0.02)lit*=shade(vP+N*0.2);
  gl_FragColor=vec4(through(aces(mars(vP,N,alb,mix(ao,1.0,0.12),lit)),vP),1.0);}`;
const SKY_FS=NOISE+SKYF+`uniform float uStar,uCir,uDisc;varying vec3 vD;
float PX=0.001;      // how wide a pixel is, as an angle. asked once, at the top: asked inside a branch, some phones answer nonsense
float stars(vec3 d,float n,float th){vec3 a=abs(d);vec2 q;float f;if(a.x>a.y&&a.x>a.z){q=d.yz/a.x;f=d.x>0.0?0.0:1.0;}else if(a.y>a.z){q=d.xz/a.y;f=d.y>0.0?2.0:3.0;}else{q=d.xy/a.z;f=d.z>0.0?4.0:5.0;}
  q=(q*0.5+0.5)*n;vec2 i=floor(q)+f*71.0;float r=h2(i);if(r<th)return 0.0;vec2 o=vec2(h2(i+3.7),h2(i+9.1))*0.6+0.2;float w=max(0.05,PX*n*0.60);float e=length(fract(q)-o);return exp(-e*e/(w*w)*1.4)*pow((r-th)/(1.0-th),3.0);}
void main(){vec3 d=normalize(vD);float y=max(0.0,d.y);vec3 c=skyAt(d);PX=clamp(max(length(dFdx(d)),length(dFdy(d))),0.0002,0.02);
  if(uStar>0.01){float k=uStar*smoothstep(0.01,0.22,d.y);if(k>0.003){float bd=dot(d,normalize(vec3(0.55,0.42,0.60)));float band=exp(-17.6*bd*bd);float s=stars(d,70.0,0.92)*1.5+stars(d,170.0,0.92)*0.75*(1.0+band);c+=k*(vec3(0.95,0.97,1.0)*s+band*vec3(0.030,0.028,0.032)*(0.4+n2(d.xy*9.0+d.z*5.0)));}
    // two small moons
    vec3 pd=normalize(vec3(-0.215,0.175,-0.90)),X=normalize(cross(vec3(0.0,1.0,0.0),pd)),Y=cross(pd,X);vec2 m=vec2(dot(d,X)*0.94,dot(d,Y)*1.28+dot(d,X)*0.25)/0.0105;float r=length(m)+0.16*(n2(m*1.3+4.0)-0.5);if(dot(d,pd)>0.9){float aa=PX*1.3/0.0105+0.02;float t=(0.55+0.45*n2(m*3.1))*(1.0-0.45*(1.0-smoothstep(0.10,0.42,length(m-vec2(-0.42,0.1)))));c=mix(c,vec3(0.40,0.35,0.30)*t*min(1.0,uStar*1.3)+c*0.3,(1.0-smoothstep(1.0-aa,1.0+aa,r))*uStar);}
    float dm=1.0-dot(d,normalize(vec3(0.33,0.235,-0.85)));c+=uStar*vec3(0.95,0.90,0.82)*exp(-dm*1.6e6)*1.1;}
  // and one star that is not one: low in the dawn, blue, with a smaller one beside it. home
  if(uCir>0.4&&uSun.z<0.0){vec3 e=normalize(vec3(-0.17,0.285,-1.0));float a=1.0-dot(d,e),b=1.0-dot(d,normalize(e+vec3(0.0030,0.0012,0.0)));c+=vec3(0.72,0.86,1.0)*(exp(-a*1.7e6)*1.5+0.10*exp(-a*9.0e4))+vec3(0.8,0.8,0.78)*exp(-b*3.4e6)*0.5;}
  // ice, very high up, that still has the sun when you do not
  if(uCir>0.01&&d.y>0.03){vec2 p=d.xz/(0.14+y);p=vec2(p.x*0.50+p.y*0.42,p.y*0.62-p.x*0.35-uWs*0.00006);float n=n2(p*2.3+n2(p*1.1)*1.8)*0.6+n2(p*vec2(9.0,3.0)+3.0)*0.4;c+=uCir*(uGl*0.35+uHor*0.45)*smoothstep(0.50,1.0,n)*smoothstep(0.02,0.14,d.y)*0.30*(0.55+0.45*exp(-(1.0-dot(d,uSun))*2.0));}
  if(uStorm>0.01){vec2 p=d.xz/(0.16+y);float n=n2(p*1.4+vec2(uT*0.10,-uWs*0.0011)+n2(p*2.7)*0.8)*0.65+n2(p*4.1+uT*0.16)*0.35;c*=1.0+uStorm*(n-0.52)*0.85;}
  float m=acos(clamp(dot(d,uSun),-1.0,1.0));float aa=PX*1.2+1e-5;c+=uDisc*vec3(1.25,1.18,1.08)*(1.0-smoothstep(0.0062-aa,0.0062+aa,m));                                        // two thirds the size it is from home
  c+=(h2(gl_FragCoord.xy+fract(uT)*61.0)-0.5)/255.0;gl_FragColor=vec4(c,1.0);}`;
// dust devils. on Mars they stand for kilometres
const DVS=`varying vec2 vU;varying vec3 vP;varying float vH;void main(){vec3 o=modelMatrix[3].xyz;float R=length(modelMatrix[0].xyz)*5.5,H=length(modelMatrix[1].xyz);vec3 q=cameraPosition-o;vec2 r=normalize(vec2(q.z,-q.x));vec3 p=vec3(o.x+r.x*position.x*R*2.3,o.y-H*0.5+position.y*H*1.12,o.z+r.y*position.x*R*2.3);vU=vec2(position.x*2.3,position.y);vP=p;vH=H/R;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);}`;
const DFS=NOISE+SKYF+`uniform float uOp,uSl,uKl,uSeed;varying vec2 vU;varying vec3 vP;varying float vH;
void main(){float v=vU.y,T=uT*1.0+uSeed;float bend=(sin(v*4.3+T*0.7)*0.16+sin(v*9.0-T*1.1)*0.05)*smoothstep(0.0,0.4,v);float w=mix(0.34,1.12,pow(v,0.8))*(0.86+0.14*sin(v*7.0+T));float x=(vU.x-bend)/w;
  float skirt=exp(-v*vH*1.1)*exp(-vU.x*vU.x*0.96);float a=0.0,ang=0.0;
  if(abs(x)<1.25){float xc=clamp(x,-1.0,1.0);ang=asin(xc);float len=sqrt(max(0.0,1.0-xc*xc)),core=sqrt(max(0.0,0.40-x*x));
    float f=n2(vec2(ang*2.2-T*7.0+v*9.0,v*vH*1.5-T*1.6)),g=n2(vec2(-ang*3.1-T*9.0+v*14.0,v*vH*3.2-T*2.4)),e=n2(vec2(x*5.0-T*4.0,v*vH*7.0-T*3.0));
    a=(len*1.55-core*0.70)*(0.42+0.70*f+0.34*g+0.22*e);a*=1.0-smoothstep(0.82,1.05,abs(x)+(e-0.5)*0.30);}
  a=max(a*0.92,0.0)*(1.0-smoothstep(0.72,1.0,v+0.12*(n2(vec2(ang*2.0,T))-0.5)))*(1.0-0.38*v);a=1.0-(1.0-a)*(1.0-skirt*(0.45+0.75*n2(vec2(vU.x*3.0-T*3.0,v*vH*4.0-T))));
  float side=0.5+0.5*x*sign(uSun.x+0.001);vec3 c=vec3(0.60,0.455,0.325)*(0.22+0.26*uKl+0.40*min(1.6,uSl)*(0.35+0.65*side))*(0.80+0.35*n2(vec2(ang*2.2-T*7.0+v*9.0,v*vH*1.5-T*1.6)));c=through(c,vP);
  gl_FragColor=vec4(c,clamp(a*uOp,0.0,0.93));}`;
// and what a slide leaves in the air
const PVS=`attribute vec4 at;attribute float al;varying vec2 vU;varying float vA;varying vec3 vP;void main(){vec4 m=viewMatrix*vec4(at.xyz,1.0);m.xy+=position.xy*at.w;vU=position.xy;vA=al;vP=at.xyz+vec3(position.xy*at.w,0.0);gl_Position=projectionMatrix*m;}`;
const PFS=NOISE+SKYF+`uniform float uSl,uKl;varying vec2 vU;varying float vA;varying vec3 vP;void main(){float r=length(vU);if(r>1.0)discard;float n=n2(vU*2.3+vP.xy*0.13+vA*17.0)*0.6+n2(vU*5.1+vP.yz*0.2)*0.4;float a=pow(1.0-smoothstep(0.0,1.0,r+(n-0.5)*0.8),1.5)*vA*1.5;vec3 c=vec3(0.60,0.455,0.325)*(0.26+0.34*uKl+0.30*min(1.5,uSl)*(0.7+0.3*vU.y));gl_FragColor=vec4(through(c,vP),a);}`;
let O=null,G=null,SKY=null,PU=null,HEAD='',T0=performance.now(),LL=[0,0,0];
// where along the canyon: the sky at the horizon and overhead and close round the sun (as seen), sunlight, skylight, how thick the air is, what lies on the floor of it, stars, high ice, pale beds, storm, the disc
const DAY=[
 [0,     .215,.185,.180, .078,.074,.094, .34,.45,.60, 0.62,0.44,.0018,.034, .45,.80,0.0,0,1.00],
 [2700,  .235,.196,.182, .092,.084,.098, .38,.46,.56, 0.80,0.46,.0016,.024, .22,.65,0.0,0,1.00],
 [3800,  .345,.255,.186, .205,.152,.116, .34,.31,.26, 1.75,0.50,.0012,.004, 0,  .15,0.1,0,1.00],
 [7100,  .365,.270,.194, .225,.165,.122, .32,.28,.22, 1.85,0.52,.0011,.002, 0,  .08,0.2,0,1.00],
 [8200,  .445,.340,.245, .315,.235,.168, .22,.19,.15, 2.10,0.66,.0008,.000, 0,  .06,1.0,0,1.00],
 [11300, .430,.322,.226, .300,.218,.150, .22,.18,.13, 2.00,0.64,.0009,.002, 0,  .00,0.7,0,1.00],
 [12800, .205,.128,.076, .150,.088,.048, .10,.07,.04, 0.16,0.42,.0050,.010, 0,  .00,0.1,1,0.10],
 [17300, .190,.117,.069, .135,.078,.042, .10,.07,.04, 0.14,0.38,.0052,.010, 0,  .00,0.0,1,0.08],
 [18500, .330,.240,.172, .175,.130,.103, .22,.19,.15, 1.70,0.46,.0014,.003, 0,  .05,0.2,0,1.00],
 [21300, .310,.224,.166, .150,.112,.096, .26,.25,.24, 1.45,0.42,.0012,.002, 0,  .15,0.1,0,1.00],
 [22500, .250,.200,.186, .058,.053,.074, .30,.42,.60, 0.62,0.50,.0010,.004, .75,.60,0.0,0,1.00],
 [24000, .205,.170,.176, .026,.026,.044, .26,.38,.58, 0.36,0.42,.0010,.007, 1.0,.75,0.0,0,1.00]];
function day(s){let i=0;while(i<DAY.length-2&&s>DAY[i+1][0])i++;const a=DAY[i],b=DAY[i+1];let k=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));k=k*k*(3-2*k)*0.5+k*0.5;return a.map(function(q,j){return q+(b[j]-q)*k;});}
// over the line, where nothing can touch you, the walls fall away: it lets you out onto the plains
function wide(s){const k=Math.max(0,Math.min(1,(s-O.finish-30)/1500));return O.width(s)+1100*k*k*(3-2*k);}
function mat(vs,fs,x,more){return new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign(x||{},U),vertexShader:HEAD+vs,fragmentShader:HEAD+fs},more||{}));}
function build(){
  const o=O,n=Math.ceil((o.finish+5400)/8),P=new Float32Array(n*4);for(let i=0;i<n;i++){const s=i*8-400;P[i*4]=o.centre(s);P[i*4+1]=wide(s);}
  const t=new THREE.DataTexture(P,n,1,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;U.tP.value=t;U.uNp.value=n;
  HEAD='#define FLOOR '+o.floor.toFixed(2)+'\n#define RIM '+o.rim.toFixed(2)+'\n#define NB '+NB+'\n#define NC '+NC+'\n#define STEPS '+(LO?8:14)+'\n';
  const lv=[];for(let i=0;i<6;i++)lv.push(new V3(0,1,0));
  G=new THREE.Mesh(sheet(),mat(VS,FS,{uLv:{value:lv}},{side:THREE.DoubleSide}));G.frustumCulled=false;G.userData.lv=lv;o.scene.add(G);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const iv={value:new THREE.Matrix4()},pv=new THREE.Matrix4();
  SKY=new THREE.Mesh(g,mat('uniform mat4 uIV;varying vec3 vD;void main(){vec4 a=uIV*vec4(position.xy,-1.0,1.0),b=uIV*vec4(position.xy,1.0,1.0);vD=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(position.xy,0.99999,1.0);}',SKY_FS,{uIV:iv},{depthWrite:false}));
  SKY.frustumCulled=false;SKY.renderOrder=1;SKY.onBeforeRender=function(r,s,cam){pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);iv.value.copy(pv).invert();};o.scene.add(SKY);
  // the mesas: the page keeps its own, they are only given this body
  if(o.mesa){const na=LO?28:56,nh=LO?26:52,p=[],ix=[];for(let j=0;j<=nh+3;j++)for(let i=0;i<=na;i++)p.push(i/na*6.2831853,Math.min(1,j/nh),j<=nh?0:1+(j-nh)/3);
    for(let j=0;j<nh+3;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+na+1;ix.push(a,b,a+1,a+1,b,b+1);}
    const q=o.mesa.geo;q.setIndex(ix);Object.keys(q.attributes).forEach(function(k){q.deleteAttribute(k);});q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.boundingSphere=new THREE.Sphere(new V3(0,0,0),1.6);q.boundingBox=null;
    const m=mat(MVS,MFS,{},{side:THREE.DoubleSide});o.mesa.set(m);}
  if(o.devil){const q=new THREE.PlaneGeometry(2,1,1,1);q.translate(0,0.5,0);q.boundingSphere=new THREE.Sphere(new V3(0,0,0),2);const k=o.devil.geo;Object.keys(k.attributes).forEach(function(n){k.deleteAttribute(n);});k.setIndex(q.index);k.setAttribute('position',q.attributes.position);k.boundingSphere=q.boundingSphere;
    const mk=function(){const m=mat(DVS,DFS,{uOp:f1(),uSeed:f1(Math.random()*50)},{transparent:true,depthWrite:false,side:THREE.DoubleSide});return m;};
    window.MOONMARS.devil=function(mesh){if(mesh.userData.dv)return;const old=mesh.material,m=mk();mesh.userData.dv=1;mesh.material=m;mesh.renderOrder=4;m.opacity=old.opacity;mesh.onBeforeRender=function(){m.uniforms.uOp.value=Math.min(1,m.opacity*5);};};}
  {const N=60,q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));q.setIndex([0,1,2,0,2,3]);const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(N),1);a.setUsage(THREE.DynamicDrawUsage);b.setUsage(THREE.DynamicDrawUsage);q.setAttribute('at',a);q.setAttribute('al',b);q.instanceCount=0;
    PU=new THREE.Mesh(q,mat(PVS,PFS,{},{transparent:true,depthWrite:false}));PU.frustumCulled=false;PU.renderOrder=3;PU.visible=false;PU.userData={a:a,b:b,n:N};o.scene.add(PU);}
  (o.plain||[]).forEach(function(q){q.visible=false;});
  window.MOONMARS.ready=true;
}
function stone(m){m.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);const PS=HEAD+NOISE;
    sh.vertexShader=PS+VCOM+'varying vec3 vWp;varying float vMg;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n  vec4 wq=modelMatrix*vec4(transformed,1.0);vWp=wq.xyz;vMg=over(modelMatrix[3].xyz+vec3(0.0,1.0,0.0));');
    sh.fragmentShader=PS+SKYF+LIT+TM+'varying vec3 vWp;varying float vMg;\n'+sh.fragmentShader
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','vec3 nw=normalize((vec4(normal,0.0)*viewMatrix).xyz);float oa=1.0;\n#ifdef USE_AOMAP\n  oa=texture2D(aoMap,vUv2).r;\n#endif\n  oa*=0.35+0.65*smoothstep(FLOOR-0.4,FLOOR+2.0,vWp.y);vec3 al=mix(diffuseColor.rgb,vec3(0.275,0.198,0.140),smoothstep(0.35,0.95,nw.y)*0.62);\n  gl_FragColor=vec4(through(aces(mars(vWp,nw,al,oa,smoothstep(-1.1,0.9,vMg))),vWp),1.0);')
      .replace('#include <tonemapping_fragment>','').replace('#include <fog_fragment>','');};
  m.customProgramCacheKey=function(){return 'mars';};m.needsUpdate=true;}
// the same question the shader asks, asked once for the machine: is the sun on it
function sunOn(x,y,s){const L=U.uSun.value,o=O,F=o.floor,R=o.rim;if(y>R+1)return 1;const tm=(R+1-y)/Math.max(L.y,0.012);let m=9;for(let i=1;i<=14;i++){const k=i/14,t=tm*k*k,qy=y+L.y*t,qs=s-L.z*t,off=x+L.x*t-o.centre(qs),e=Math.abs(off)-wide(qs);if(e<0)continue;m=Math.min(m,3.4+10*Math.min(1,(qy-F)/53)-e+Math.min(t*0.05,1.2));}
  const k=Math.max(0,Math.min(1,(m+2.5)/4.5));return k*k*(3-2*k);}
let ON=0.5;
window.MOONMARS={
  U:U,get parts(){return {ground:G,sky:SKY,puffs:PU};},day:day,on:function(){return ON;},
  begin:function(o){O=o;
    if(!o.renderer.capabilities.isWebGL2||!o.renderer.capabilities.maxVertexTextures)return;
    const tex=function(n,cl){return new Promise(function(ok,no){new THREE.TextureLoader().load(BASE+n+(LO?'-1k':'')+'.webp?v='+V,function(t){t.wrapS=THREE.RepeatWrapping;t.wrapT=cl?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.anisotropy=Math.min(LO?2:4,o.renderer.capabilities.getMaxAnisotropy());ok(t);},undefined,no);});};
    const warn=function(e){try{console.warn('mars',e);}catch(_){}};
    Promise.all([tex('wall-a',1),tex('wall-b',1),tex('mars-a'),tex('mars-b')]).then(function(r){U.tW1.value=r[0];U.tW2.value=r[1];U.tG1.value=r[2];U.tG2.value=r[3];
      const go=function(){if(o.busy()){setTimeout(go,300);return;}try{build();if(o.stone)stone(o.stone);}catch(e){warn(e);}};go();}).catch(warn);},
  frame:function(s,cam){if(!G)return;const now=performance.now()/1000,dt=Math.min(0.1,Math.max(0,now-T0));T0=now;U.uT.value=(now%3600)*(CALM?0.4:1);U.uS.value=s;U.uWs.value=s;U.uCam.value.copy(cam.position);
    (O.plain||[]).forEach(function(q){q.visible=false;});
    const L=day(s);U.uHor.value.set(L[1],L[2],L[3]);U.uZen.value.set(L[4],L[5],L[6]);U.uGl.value.set(L[7],L[8],L[9]);U.uSl.value=L[10];U.uKl.value=L[11];U.uDen.value=L[12];U.uMist.value=L[13];U.uStar.value=L[14];U.uCir.value=L[15];U.uPale.value=L[16];U.uStorm.value=L[17];U.uDisc.value=L[18];
    U.uMc.value.set(L[1]*1.15+0.02,L[2]*1.18+0.02,L[3]*1.25+0.025);const sp=O.sun();U.uSun.value.copy(sp).normalize();
    if(O.scene.fog){O.scene.fog.color.setRGB(L[1],L[2],L[3]);if(O.busy())O.scene.fog.density=L[12];}if(O.scene.background&&O.scene.background.setRGB)O.scene.background.setRGB(L[1],L[2],L[3]);
    const lv=G.userData.lv;let a=Math.floor((s-cam.position.z-24)/LV[0][0])*LV[0][0];for(let i=0;i<LV.length;i++){const st=LV[i][0],nx=i+1<LV.length?LV[i+1][0]:st;const e=Math.floor((a+st*LV[i][1])/nx)*nx;lv[i].set(a,st,e);a=e;}
    const f=O.fire?O.fire():null;if(f){U.uFp.value.set(f[0],f[1],f[2]);U.uFc.value.set(f[3],f[4],f[5]);}else U.uFc.value.set(0,0,0);
    // what throws a shadow: you, the nearest stones, the nearest mesas
    const B=U.uB.value,C=U.uC.value;let nb=0,nc=0;for(let i=0;i<NB;i++)B[i].w=0;for(let i=0;i<NC;i++)C[i].z=0;const me=O.me?O.me():null;if(me)B[nb++].set(me.x,me.y,me.z,me.w);
    const H=O.things?O.things():[];for(let i=0;i<H.length;i++){const h=H[i],z=h.mesh.position.z;if(!h.mesh.visible||z>30)continue;if(h.col){if(nc<NC)C[nc++].set(h.x,z,h.r,h.top);}else if(nb<NB&&z>-420)B[nb++].set(h.x,h.y,z,h.r);}
    if(PU){let k=0;const A=PU.userData.a.array,Q=PU.userData.b.array;for(let i=0;i<H.length&&k<PU.userData.n;i++){const h=H[i];if(h.col||!h.g||!h.mesh.visible)continue;const z=h.mesh.position.z;for(let j=1;j<=5&&k<PU.userData.n;j++){const u=j*0.10;A[k*4]=h.x-h.vx*u;A[k*4+1]=h.y-h.vy*u+0.5*h.g*u*u*-1+j*0.3;A[k*4+2]=z-j*0.6;A[k*4+3]=h.r*(0.9+j*0.55);Q[k]=0.34*(1-j/6.5);k++;}}
      PU.visible=k>0;if(k){PU.geometry.instanceCount=k;PU.userData.a.needsUpdate=true;PU.userData.b.needsUpdate=true;}}
    if(me){const w=sunOn(me.x,me.y,s-me.z)*(L[10]>0.25?1:L[10]*2);ON+=(w-ON)*Math.min(1,dt*9);}
    if(O.dim)O.dim(L,ON);
  }
};
})();
