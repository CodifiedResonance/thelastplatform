/* THE LAST PLATFORM: the chambers, in three dimensions.
   Glass that refracts, liquid with depth, bubbles, brushed metal, a floor that holds the light.
   platform.js runs everything (turning, waking, entering). This file only draws it, in two kinds of stage:
   the drum at the top, and the shelves below it, where the worlds that have settled stand.
   If WebGL is not there, platform.js keeps drawing the flat chambers instead. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const LP = window.LP;
if (LP) {
  try {
    const K = kit();
    const drum = stage(K, { host: LP.ring, srcs: LP.chambers, layout: "drum" });
    (LP.shelves || []).forEach((sh) => { try { sh.attach(stage(K, { host: sh.host, srcs: sh.bays, layout: "shelf" })); } catch (e) { console.warn("shelf:", e); } });
    LP.attach(drum);
  } catch (err) { console.warn("chambers3d:", err); }
}

/* ---------------------------------------------------------------- the parts */
function kit() {
  /* dimensions, in metres or near enough */
  const TR = 0.5, TL = 2.2;                 /* tube radius, straight length */
  const HALF = TL / 2 + TR;                 /* half the glass */
  const CAPH = 0.36, FOOT = 0.08;
  const FLOOR = -(HALF + CAPH + FOOT - 0.12);
  const LEVEL = HALF - 0.62;                /* where the liquid stops */
  const RING = 2.15;                        /* drum radius */
  const FOG = [8.0, 10.9];
  const CORE = -0.3;
  const TANK = 3.3;                         /* how much wider a tank is than a capsule */

  const NOISE = `
    float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
      return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}`;
  const FOGF = `float fogk(float z){return 1.-smoothstep(${FOG[0].toFixed(2)},${FOG[1].toFixed(2)},z);}`;
  const glassGeo = new THREE.CapsuleGeometry(TR, TL, 24, 72);
  const liquidGeo = new THREE.CapsuleGeometry(TR * 0.9, TL, 20, 56);
  const bubbleGeo = new THREE.SphereGeometry(1, 14, 10);
  const coreGeo = new THREE.PlaneGeometry(0.86, 1.72);
  /* the metal is turned, like a part off a lathe. A point given twice is a sharp edge, so every
     chamfer and groove catches its own line of light. */
  function turned(pts, segs) {
    const P = [];
    pts.forEach(([r, y, sharp]) => { P.push(new THREE.Vector2(r, y)); if (sharp) P.push(new THREE.Vector2(r, y)); });
    return { geo: new THREE.LatheGeometry(P, segs), at: (r, y) => P.findIndex((q) => Math.abs(q.x - r) < 1e-6 && Math.abs(q.y - y) < 1e-6), n: P.length };
  }
  const R = TR * 1.26;                                   /* the caps */
  const FACE = HALF - 0.14;                              /* where a cap's face meets the glass */
  const RG = Math.sqrt(TR * TR - (FACE - TL / 2) ** 2);  /* the glass, where it goes into the cap */
  /* a cap: y = 0 is the face toward the glass, y = CAPH the far face. Chamfered both edges,
     a V-groove near each, and between the grooves a band where the number is cut. */
  const CH = 0.02, GI = 0.062, GW = 0.011, GD = 0.007;
  const cap = turned([[0, 0], [R - CH, 0, 1], [R, CH, 1],
    [R, GI - GW, 1], [R - GD, GI, 1], [R, GI + GW, 1],
    [R, CAPH - GI - GW, 1], [R - GD, CAPH - GI, 1], [R, CAPH - GI + GW, 1],
    [R, CAPH - CH, 1], [R - CH, CAPH, 1], [0, CAPH]], 128);
  const capGeo = cap.geo;
  const BAND = { v0: (cap.at(R, GI + GW) + 1) / (cap.n - 1), v1: cap.at(R, CAPH - GI - GW) / (cap.n - 1), h: CAPH - 2 * (GI + GW) };
  /* the flange that holds the glass down: a ring on the cap's face, chamfered, 0.024 proud */
  const FLT = 0.024, FC = 0.006, FIN = RG + 0.022, FOUT = R - 0.045;
  const flangeGeo = turned([[FOUT, 0], [FOUT, FLT - FC, 1], [FOUT - FC, FLT, 1], [FIN + FC, FLT, 1], [FIN, FLT - FC, 1], [FIN, 0]], 128).geo;
  /* the foot it stands on */
  const footGeo = turned([[0, 0], [TR * 1.58, 0, 1], [TR * 1.52, FOOT - 0.014, 1], [TR * 1.5 - 0.012, FOOT, 1], [0, FOOT]], 96).geo;
  /* a socket-head bolt: chamfered head, dark socket */
  const boltGeo = (() => {
    const BR = 0.024, BH = 0.022, c = 0.004, rr = 0.0105, rd = 0.012;
    const geo = turned([[BR, 0], [BR, BH - c, 1], [BR - c, BH, 1], [rr, BH, 1], [rr, BH - rd, 1], [0, BH - rd]], 24).geo;
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const inSocket = Math.hypot(pos.getX(i), pos.getZ(i)) < rr + 1e-4 && pos.getY(i) < BH - 1e-4;
      col.fill(inSocket ? 0.06 : 1, i * 3, i * 3 + 3);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return geo;
  })();
  const rodGeo = new THREE.CylinderGeometry(0.032, 0.032, HALF * 2 + 0.2, 20);
  const endGeo = turned([[0, 0], [0.05, 0, 1], [0.05, 0.055, 1], [0.043, 0.065, 1], [0, 0.065]], 24).geo;   /* where a rod is held */
  const ledGeo = new THREE.SphereGeometry(0.02, 12, 8);
  const bezelGeo = new THREE.TorusGeometry(0.027, 0.0055, 8, 32);
  /* rings that keep their round section on a stretched (tank) chamber: built in the chamber's
     world units along an ellipse, rather than stretched with it */
  const rings = {};
  function ringGeo(r, sx, sz, tube) {
    const key = [r, sx, sz, tube].join("|");
    if (!rings[key]) {
      const c = new THREE.Curve(); c.getPoint = (t, v = new THREE.Vector3()) => v.set(r * sx * Math.sin(t * 6.2832), 0, r * sz * Math.cos(t * 6.2832));
      rings[key] = new THREE.TubeGeometry(c, Math.round(96 * Math.sqrt(sx)), tube, 8, true);
    }
    return rings[key];
  }
  /* n points evenly spaced along an ellipse (semi-axes a across, b deep) */
  function around(a, b, n) {
    const M = 720, cum = [0];
    for (let i = 1; i <= M; i++) {
      const t0 = (i - 1) / M * 6.2832, t1 = i / M * 6.2832;
      cum.push(cum[i - 1] + Math.hypot(a * (Math.sin(t1) - Math.sin(t0)), b * (Math.cos(t1) - Math.cos(t0))));
    }
    const out = [];
    for (let k = 0; k < n; k++) {
      const want = (k + 0.5) / n * cum[M]; let i = 1; while (cum[i] < want) i++;
      const t = ((i - 1) + (want - cum[i - 1]) / (cum[i] - cum[i - 1])) / M * 6.2832;
      out.push([a * Math.sin(t), b * Math.cos(t)]);
    }
    return out;
  }
  const surfGeo = new THREE.CircleGeometry(TR * 0.9, 48);
  const poolGeo = new THREE.PlaneGeometry(4.6, 4.6);

  /* what the metal sees: a dark lab. Two long tubes overhead, a tall panel either side of the way in,
     and behind, a low band and two thin uprights. Made here as numbers (not drawn by one canvas),
     so every canvas on the page lights its metal from the same room. */
  function lab() {
    const W = 512, H = 256, d = new Uint16Array(W * H * 4), half = THREE.DataUtils.toHalfFloat;
    const X = 6, Y = 5, Z = 6, F = -2.2;
    const panels = [   /* plane, where it sits, its centre and half-size on that plane, brightness */
      { p: "y", at: Y, c: [0, 0.9], h: [4.6, 0.13], k: 42 },       /* ceiling: [x, z] */
      { p: "y", at: Y, c: [0, -2.6], h: [4.6, 0.13], k: 26 },
      { p: "x", at: X, c: [3.3, 1.1], h: [0.4, 2.2], k: 10 },      /* side walls: [z, y] */
      { p: "x", at: -X, c: [3.3, 1.1], h: [0.4, 2.2], k: 7 },
      { p: "z", at: -Z, c: [0, 1.35], h: [4.6, 0.1], k: 11 },      /* back wall: [x, y] */
      { p: "z", at: -Z, c: [-2.3, 1.0], h: [0.07, 2.4], k: 13 },
      { p: "z", at: -Z, c: [2.3, 1.0], h: [0.07, 2.4], k: 13 },
      { p: "z", at: Z, c: [0, 0.6], h: [3.4, 2.6], k: 2.6, s: 1.6 },    /* and broad soft fills: from the way in, */
      { p: "x", at: X, c: [2.2, 0.8], h: [3.8, 2.2], k: 2.2, s: 1.6 },   /* and from either side */
      { p: "x", at: -X, c: [2.2, 0.8], h: [3.8, 2.2], k: 1.5, s: 1.6 }];
    const edge = (a, c, h, s = 0.05) => Math.min(1, Math.max(0, (h - Math.abs(a - c)) / s + 0.5));
    for (let j = 0; j < H; j++) {
      const el = ((j + 0.5) / H - 0.5) * Math.PI, dy = Math.sin(el), ce = Math.cos(el);
      for (let i = 0; i < W; i++) {
        const az = ((i + 0.5) / W - 0.5) * 2 * Math.PI, dx = ce * Math.cos(az), dz = ce * Math.sin(az);
        const tx = dx ? (dx > 0 ? X : -X) / dx : Infinity, ty = dy ? (dy > 0 ? Y : F) / dy : Infinity, tz = dz ? (dz > 0 ? Z : -Z) / dz : Infinity;
        const t = Math.min(tx, ty, tz), hx = dx * t, hy = dy * t, hz = dz * t;
        let v = t === ty ? (dy > 0 ? 0.05 : 0.008) : 0.028 + 0.03 * Math.max(0, hy / Y);   /* the room itself, barely there */
        for (const q of panels) {
          if (q.p === "y" && t === ty && dy > 0) v += q.k * edge(hx, q.c[0], q.h[0], q.s) * edge(hz, q.c[1], q.h[1], q.s);
          if (q.p === "x" && t === tx && Math.sign(dx) === Math.sign(q.at)) v += q.k * edge(hz, q.c[0], q.h[0], q.s) * edge(hy, q.c[1], q.h[1], q.s);
          if (q.p === "z" && t === tz && Math.sign(dz) === Math.sign(q.at)) v += q.k * edge(hx, q.c[0], q.h[0], q.s) * edge(hy, q.c[1], q.h[1], q.s);
        }
        const o = (j * W + i) * 4;
        d[o] = half(v * 0.93); d[o + 1] = half(v * 0.97); d[o + 2] = half(v); d[o + 3] = half(1);
      }
    }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
    t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
  }
  const LAB = lab();
  /* fine circumferential tool marks: the roughness varies a little from one turn to the next */
  const marks = (() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 512;
    const x = c.getContext("2d");
    for (let y = 0; y < 512; y++) { const v = Math.round(255 - Math.random() * (Math.random() < 0.25 ? 52 : 18)); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y, 4, 1); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t;
  })();
  const metal = new THREE.MeshPhysicalMaterial({ color: 0x24262a, metalness: 1, roughness: 0.34, roughnessMap: marks,
    anisotropy: 0.7, anisotropyRotation: Math.PI / 2, clearcoat: 0.25, clearcoatRoughness: 0.32, envMap: LAB, envMapIntensity: 0.85 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9a9ea6, metalness: 1, roughness: 0.24, roughnessMap: marks, envMap: LAB, envMapIntensity: 0.45 });
  const bezelMetal = new THREE.MeshStandardMaterial({ color: 0x3c3f45, metalness: 1, roughness: 0.26, envMap: LAB, envMapIntensity: 0.55 });
  /* drawn after the glass (as if transparent, though it is not), so a rod is never seen through the glass as a line */
  const rodMetal = new THREE.MeshStandardMaterial({ color: 0x70747c, metalness: 1, roughness: 0.3, envMap: LAB, envMapIntensity: 0.3, transparent: true });
  /* the flange is the cap's own metal: one machined piece, bolted */
  const flangeMetal = metal;
  const polished = new THREE.MeshStandardMaterial({ color: 0xc2c6cc, metalness: 1, roughness: 0.12, envMap: LAB, envMapIntensity: 0.5 });
  const boltMetal = new THREE.MeshStandardMaterial({ color: 0x8e929a, metalness: 1, roughness: 0.28, vertexColors: true, envMap: LAB, envMapIntensity: 0.5 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0a0a0b, metalness: 0, roughness: 0.55, envMap: LAB, envMapIntensity: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x141518, metalness: 0.9, roughness: 0.5, envMap: LAB, envMapIntensity: 0.7 });

  /* a little condensation: the glass is not perfectly clean */
  function smudge() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 512;
    const x = c.getContext("2d");
    x.fillStyle = "rgb(0,14,0)"; x.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 520; i++) {
      const y = Math.pow(Math.random(), 0.6) * 512, r = 2 + Math.random() * 16;
      x.fillStyle = "rgba(0," + Math.round(40 + Math.random() * 90) + ",0," + (0.03 + Math.random() * 0.06) + ")";
      x.beginPath(); x.ellipse(Math.random() * 256, y, r * 0.5, r * (1 + Math.random() * 3), 0, 0, 6.3); x.fill();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t;
  }
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.05,
    roughnessMap: smudge(), transmission: 1, thickness: 0.42, ior: 1.46, dispersion: 0.6,
    clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2, specularIntensity: 1 });
  function liquidMaterial(feel, ph, forming) {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { uA: { value: new THREE.Color(feel.liquid[0]) }, uB: { value: new THREE.Color(feel.liquid[1]) },
        uG: { value: new THREE.Color(feel.glow || feel.liquid[0]) }, uE: { value: 0.14 }, uT: { value: 0 }, uPh: { value: ph }, uF: { value: forming ? 1 : 0 } },
      vertexShader: `varying vec3 vP;varying vec3 vN;varying vec3 vV;
        void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uA,uB,uG;uniform float uE,uT,uPh,uF;varying vec3 vP;varying vec3 vN;varying vec3 vV;
        ${NOISE}${FOGF}
        void main(){
          float lv=${LEVEL.toFixed(3)}+sin(vP.x*7.+uT*1.3)*.012+sin(vP.z*5.-uT*1.7)*.01;
          if(vP.y>lv)discard;
          float h=smoothstep(${(-HALF).toFixed(3)},lv,vP.y);
          float thick=pow(abs(dot(normalize(vN),normalize(-vV))),1.4);
          float breath=.5+.5*sin(uT*.7+uPh);
          float murk=fbm(vec3(vP.x*2.2,vP.y*1.3-uT*.07,vP.z*2.2)+uPh);
          float wisps=fbm(vec3(vP.x*5.,vP.y*2.4-uT*.22,vP.z*5.)-uPh);
          vec3 col=mix(uB,uA,h*h)*(.05+uE*(.42+.16*breath))*(.08+.92*thick*thick)*(.35+1.2*murk);
          col+=uG*uE*pow(thick,4.)*(.16+.14*breath)*(.3+1.4*wisps);
          float band=exp(-pow((vP.y-(${CORE.toFixed(3)}))/.6,2.));
          float churn=fbm(vec3(vP.x*4.+sin(uT*.3)*.6,vP.y*3.+uT*.3,vP.z*4.)+uPh*2.);
          col+=uG*uF*band*pow(thick,2.)*(.05+.07*(.5+.5*sin(uT*1.15+uPh)))*(.3+1.7*churn);
          col*=smoothstep(lv,lv-.05,vP.y)*.35+.65;
          gl_FragColor=vec4(col*fogk(-vV.z),1.);
        }`
    });
  }
  function bubbleMaterial(feel) {
    return new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending, depthWrite: false,
      uniforms: { uG: { value: new THREE.Color(feel.glow || feel.liquid[0]) }, uE: { value: 0.14 } },
      vertexShader: `varying vec3 vN;varying vec3 vV;
        void main(){vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vV=mv.xyz;vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uG;uniform float uE;varying vec3 vN;varying vec3 vV;${FOGF}
        void main(){vec3 n=normalize(vN),v=normalize(-vV);
          float rim=pow(1.-abs(dot(n,v)),2.2);
          float spec=pow(max(dot(n,normalize(vec3(-.35,.8,.5))),0.),48.);
          float low=pow(max(dot(n,vec3(0.,-1.,0.)),0.),3.)*.35;
          vec3 col=(mix(vec3(1.),uG,.45)*(rim*.8+low)+vec3(spec*2.2))*(.12+uE*.95);
          gl_FragColor=vec4(col*fogk(-vV.z),1.);}`
    });
  }
  function surfaceMaterial(feel) {
    return new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uA: { value: new THREE.Color(feel.liquid[0]) }, uE: { value: 0.14 }, uT: { value: 0 } },
      vertexShader: `varying vec2 vU;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uA;uniform float uE,uT;varying vec2 vU;varying vec3 vV;${FOGF}
        void main(){float r=length(vU-.5)*2.;float edge=smoothstep(.72,1.,r);
          float rip=.5+.5*sin(r*26.-uT*2.2);
          vec3 col=mix(vec3(.5),uA,.6)*(edge*.9+rip*.07)*(.1+uE*.7);
          gl_FragColor=vec4(col*fogk(-vV.z),1.);}`
    });
  }
  /* something forming: a mass gathering at the core of the liquid, not yet a world */
  function coreMaterial(feel, ph) {
    return new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uG: { value: new THREE.Color(feel.glow || feel.liquid[0]) }, uE: { value: 0.3 }, uT: { value: 0 }, uPh: { value: ph } },
      vertexShader: `varying vec2 vU;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uG;uniform float uE,uT,uPh;varying vec2 vU;varying vec3 vV;${NOISE}${FOGF}
        void main(){vec2 p=(vU-.5)*vec2(1.,2.);
          float r=length(p*vec2(1.,.6));float ang=atan(p.y,p.x);
          float beat=.5+.5*sin(uT*1.15+uPh);
          float n=fbm(vec3(p*3.4+vec2(cos(uT*.21),sin(uT*.17))*.7,uT*.3+uPh));
          float n2=fbm(vec3(p*7.-vec2(0.,uT*.12),uT*.45-uPh));
          float body=smoothstep(.36+.07*beat,.02,r+(n-.5)*.34);
          float heart=exp(-r*r*40.)*(.04+.06*beat);
          float tend=pow(fbm(vec3(ang*1.6+uPh,r*6.+uT*.55,uT*.1)),2.2)*smoothstep(.48,.12,r)*smoothstep(.0,.1,r);
          vec3 col=uG*(body*(.12+.4*n2*n2)+tend*.4)+mix(uG,vec3(1.),.4)*heart;
          col*=(.2+uE*1.5)*smoothstep(.5,.4,r);
          gl_FragColor=vec4(col*fogk(-vV.z),1.);}`
    });
  }
  /* what a world holds of itself: a faint moving picture of where you are going,
     too small to notice until you look properly */
  function visionMaterial(feel, kind, aspect, ph) {
    return new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uG: { value: new THREE.Color(feel.glow || feel.liquid[0]) }, uE: { value: 0.3 }, uT: { value: 0 },
        uK: { value: kind === "orbits" ? 2 : 1 }, uAsp: { value: aspect }, uPh: { value: ph } },
      vertexShader: `varying vec2 vU;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uG;uniform float uE,uT,uK,uAsp,uPh;varying vec2 vU;varying vec3 vV;${NOISE}${FOGF}
        void main(){
          vec2 e=min(vU,1.-vU);float edge=smoothstep(0.,.18,e.x*uAsp)*smoothstep(0.,.14,e.y);
          vec3 col=vec3(0.);
          if(uK<1.5){
            /* deep space: a scatter of stars drifting, one or two that catch, a faint dust */
            vec2 p=(vU-.5)*vec2(uAsp,1.)*7.+vec2(uT*.035,uT*.012)+uPh;
            vec2 c=floor(p),f=fract(p)-.5;
            float h=hash(vec3(c,3.1));
            vec2 o=vec2(hash(vec3(c,1.7)),hash(vec3(c,9.2)))-.5;
            float d=length(f-o*.7);
            float tw=.35+.65*pow(.5+.5*sin(uT*(.4+h*1.6)+h*61.),10.);
            float s=step(.82,h)*exp(-d*d*(380.-h*150.))*tw;
            float big=step(.985,h)*exp(-d*d*60.)*pow(.5+.5*sin(uT*.6+h*20.),14.)*1.6;
            float dust=pow(fbm(vec3(p*.35,uT*.015)),3.)*.5;
            col=vec3(.82,.88,1.)*(s+big)+mix(uG,vec3(.5,.6,.9),.5)*dust*.35;
          } else {
            /* a planetary system, seen a little from above: a star, its paths, its worlds going round */
            vec2 p=(vU-.5)*vec2(uAsp,1.)*2.4;
            vec2 q=vec2(p.x,p.y*2.7);
            float r=length(q);
            col+=vec3(1.,.93,.8)*(exp(-r*r*900.)*1.4+exp(-r*5.)*.07);
            for(int i=0;i<4;i++){
              float fi=float(i);float R=.15+fi*.13+fi*fi*.02;
              col+=uG*exp(-pow((r-R)/.0035,2.))*.11;
              float a=uT*(.42/(1.+fi*1.2))+fi*2.3+uPh;
              vec2 pp=vec2(cos(a),sin(a)/2.7)*R;
              float dd=length(p-pp);
              float behind=sin(a)<0.&&abs(pp.x)<.03?.3:1.;
              col+=mix(uG,vec3(1.),.5)*exp(-dd*dd*(5200.-fi*900.))*behind*1.2;
            }
          }
          col*=edge*(.3+uE*1.3);
          gl_FragColor=vec4(col*fogk(-vV.z),1.);}`
    });
  }
  /* names that share a shelf share one letter size: the size the longest of them fits at */
  function shelfNames(w) {
    const mates = w.shelf ? (window.EMERGENCES || []).filter((o) => o && o.shelf === w.shelf) : [];
    return [w].concat(mates).map((o) => o.name.toUpperCase());
  }
  function nameTexture(text, blurred, fit) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 1024;
    const x = c.getContext("2d");
    x.translate(128, 512); x.rotate(Math.PI / 2);
    x.font = "500 58px 'IBM Plex Mono', ui-monospace, Menlo, monospace";
    x.textAlign = "center"; x.textBaseline = "middle";
    try { x.letterSpacing = "22px"; } catch (e) {}
    let size = 58;
    while (Math.max(...fit.map((n) => x.measureText(n).width)) > 900 && size > 20) { size -= 3; x.font = "500 " + size + "px 'IBM Plex Mono', ui-monospace, Menlo, monospace"; }
    if (blurred) { x.shadowColor = "#fff"; x.shadowBlur = 26; x.shadowOffsetX = 3000; x.fillStyle = "#fff"; x.fillText(text, 0, -3000);
      x.shadowBlur = 44; x.fillText(text, 0, -3000); }
    else { x.fillStyle = "#fff"; x.fillText(text, 0, 0); }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function nameMaterial(w) {
    const m = new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending, depthWrite: false,
      uniforms: { tS: { value: null }, tB: { value: null }, uE: { value: 0 }, uInk: { value: new THREE.Color(0xffffff) } },
      vertexShader: `varying vec2 vU;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform sampler2D tS,tB;uniform float uE;uniform vec3 uInk;varying vec2 vU;varying vec3 vV;${FOGF}
        void main(){float k=smoothstep(.5,.97,uE);
          float a=mix(texture2D(tB,vU).r*.3,texture2D(tS,vU).r*.8,k);
          gl_FragColor=vec4(uInk*a*fogk(-vV.z),1.);}`
    });
    const paint = () => { m.uniforms.tS.value = nameTexture(w.name.toUpperCase(), false, shelfNames(w)); m.uniforms.tB.value = nameTexture(w.name.toUpperCase(), true, shelfNames(w)); };
    paint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
    return m;
  }
  /* the number is cut into the cap itself: the cap's own metal, with a chiselled groove
     (a height map the light falls into) and a darker cavity at the bottom of the cut */
  function engraved(text, sx) {
    /* the canvas covers the band between the grooves; the glyphs keep the size and place they had
       when it covered the whole cap */
    const W = 512, H = 384, k = CAPH / BAND.h;
    const span = (W / H) * BAND.h / (2 * Math.PI * R);
    const U0 = 0.044 + (W / H) * CAPH / (2 * Math.PI * R) / 2 - span / 2;
    const glyphs = (fill, blur) => {
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      x.font = "400 " + Math.round(104 * k) + "px 'IBM Plex Mono', ui-monospace, Menlo, monospace";
      x.textAlign = "center"; x.textBaseline = "middle";
      try { x.letterSpacing = Math.round(10 * k) + "px"; } catch (e) {}
      x.filter = "blur(" + (blur * k).toFixed(2) + "px)"; x.fillStyle = fill;
      x.save(); x.translate(W / 2, H / 2 + 6 * k); x.scale(1 / sx, 1); x.fillText(text, 0, 0); x.restore();
      const t = new THREE.CanvasTexture(c);
      t.repeat.set(1 / span, 1 / (BAND.v1 - BAND.v0)); t.offset.set(-U0 / span, -BAND.v0 / (BAND.v1 - BAND.v0)); t.anisotropy = 8;
      return t;
    };
    const m = metal.clone();
    m.bumpMap = glyphs("#000", 2.2); m.bumpScale = 2.0;      /* the V of the cut */
    const cav = glyphs("#a2a5aa", 1.2); cav.colorSpace = THREE.SRGBColorSpace;
    m.map = cav;                                               /* a touch less reflective in the groove */
    m.color.set(0xffffff).multiply(new THREE.Color(0x24262a));
    return m;
  }
  const poolTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, "#fff"); g.addColorStop(0.3, "#555"); g.addColorStop(1, "#000");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  function falloff(horizontal) {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const x = c.getContext("2d");
    const g = horizontal ? x.createLinearGradient(0, 0, 256, 0) : x.createRadialGradient(128, 128, 0, 128, 128, 128);
    if (horizontal) { g.addColorStop(0, "#000"); g.addColorStop(0.3, "#fff"); g.addColorStop(0.7, "#fff"); g.addColorStop(1, "#000"); }
    else { g.addColorStop(0, "#fff"); g.addColorStop(0.45, "#bbb"); g.addColorStop(1, "#000"); }
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    if (horizontal) {            /* and it runs back into the dark */
      const v = x.createLinearGradient(0, 0, 0, 256);
      v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(0.55, "rgba(0,0,0,.15)"); v.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = v; x.fillRect(0, 0, 256, 256);
    }
    return new THREE.CanvasTexture(c);
  }

  /* bubbles live only in the liquid. They are placed in the chamber's own (unstretched) units and
     stretched with it, so a tank's bubbles stay inside the tank. They are born just above the collar,
     where the liquid can be seen, never inside the metal or below the liquid's rounded bottom. */
  const RL = TR * 0.9;
  const SEEN = -(HALF - 0.14) + 0.12;           /* clear of the bottom collar, where the liquid is plainly seen */
  function seed(b, anywhere, forming, wide) {
    const born = forming && !anywhere;    /* what is forming gives off its own bubbles */
    b.r = 0.008 + Math.pow(Math.random(), 2.4) * 0.05;
    const a = Math.random() * 6.283, rho = Math.sqrt(Math.random()) * RL * (born ? 0.3 : wide ? 0.72 : 0.56);
    b.x = Math.cos(a) * rho; b.z = Math.sin(a) * rho;
    const bottom = -TL / 2 - Math.sqrt(Math.max(0, RL * RL - rho * rho)) + 0.06;
    const floorY = Math.max(bottom, SEEN) + b.r;
    b.y = anywhere ? floorY + Math.random() * (LEVEL - 0.05 - floorY) : born ? CORE - 0.2 + Math.random() * 0.5 : floorY + Math.random() * 0.08;
    b.y0 = anywhere ? b.y - 1 : b.y;     /* where it came into being: it swells from nothing as it leaves */
    b.v = 0.1 + b.r * 9 + Math.random() * 0.1; b.ph = Math.random() * 6.283;
    return b;
  }

  /* one chamber: a capsule, or (form: "tank") a wider tank */
  function unit(src, i, hoseEnd) {
    const feel = src.feel, w = src.world, sx = src.form === "tank" ? TANK : 1, sz = Math.min(sx, 1.6);
    const g = new THREE.Group();
    const body = new THREE.Group(); body.scale.set(sx, 1, sz); g.add(body);

    const liquid = new THREE.Mesh(liquidGeo, liquidMaterial(feel, i * 1.7, !!src.forming)); liquid.renderOrder = 1;
    const surf = new THREE.Mesh(surfGeo, surfaceMaterial(feel)); surf.rotation.x = -Math.PI / 2; surf.position.y = LEVEL; surf.renderOrder = 2;
    body.add(liquid, surf);
    const COUNT = Math.round(54 * Math.sqrt(sx) * 1.2);
    const bub = new THREE.InstancedMesh(bubbleGeo, bubbleMaterial(feel), COUNT); bub.renderOrder = 3; bub.frustumCulled = false;
    const list = [];
    for (let k = 0; k < COUNT; k++) list.push(seed({}, true, !!src.forming, sx > 1));
    body.add(bub);

    let core = null, name = null, vision = null;
    if (src.forming) {
      core = coreMaterial(feel, i * 2.3);
      for (let q = 0; q < 2; q++) { const c = new THREE.Mesh(coreGeo, core); c.position.y = CORE; c.rotation.y = q * Math.PI / 2; c.renderOrder = 2; g.add(c); }
    }
    if (w && w.vision) {
      const vw = TR * 1.5 * sx, vh = 2.1;
      vision = visionMaterial(feel, w.vision, vw / vh, i * 1.3);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(vw, vh), vision); v.position.set(0, -0.12, -0.06 + (sz - 1) * 0.1); v.renderOrder = 2; g.add(v);
    }
    if (w || src.forming) {
      name = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.48), nameMaterial(w || src.forming));
      name.position.set(0, -0.2, 0.02 + (sz - 1) * 0.3); name.renderOrder = 2; g.add(name);
    }
    body.add(new THREE.Mesh(glassGeo, glass));

    /* the apparatus */
    /* the apparatus: two turned caps; on each face a flange, bolted down, holds the glass in a gasket */
    const capY = FACE + CAPH / 2;
    const top = new THREE.Mesh(capGeo, src.no ? engraved(String(src.no).padStart(2, "0"), sx) : metal); top.position.y = FACE;
    const base = new THREE.Mesh(capGeo, metal); base.position.y = -FACE; base.scale.y = -1;
    const flT = new THREE.Mesh(flangeGeo, flangeMetal); flT.position.y = FACE; flT.scale.y = -1;
    const flB = new THREE.Mesh(flangeGeo, flangeMetal); flB.position.y = -FACE;
    const foot = new THREE.Mesh(footGeo, dark); foot.position.y = FLOOR;
    body.add(top, base, flT, flB, foot);
    for (const s of [1, -1]) {
      const gk = new THREE.Mesh(ringGeo(RG + 0.004, sx, sz, 0.017), rubber); gk.position.y = s * (FACE - 0.012); g.add(gk);
    }
    const spots = around((FIN + FOUT) / 2 * sx, (FIN + FOUT) / 2 * sz, sx > 1 ? 18 : 8);
    const bolts = new THREE.InstancedMesh(boltGeo, boltMetal, spots.length * 2), o = new THREE.Object3D();
    spots.forEach(([x, z], k) => [1, -1].forEach((s, h) => {
      o.position.set(x, s * (FACE - FLT), z); o.rotation.set(s > 0 ? Math.PI : 0, k * 0.7, 0); o.updateMatrix();
      bolts.setMatrixAt(k * 2 + h, o.matrix);
    }));
    g.add(bolts);
    const rx = 0.47 * (sx > 1 ? sx * 0.96 : 1);
    const r1 = new THREE.Mesh(rodGeo, rodMetal); r1.position.set(-rx, 0, -0.5 * sz);
    const r2 = new THREE.Mesh(rodGeo, rodMetal); r2.position.set(rx, 0, -0.5 * sz);
    g.add(r1, r2);
    for (const r of [r1, r2]) for (const s of [1, -1]) {
      const e = new THREE.Mesh(endGeo, polished); e.position.set(r.position.x, s * (HALF + 0.1 - 0.065), r.position.z); if (s < 0) e.rotation.x = Math.PI; g.add(e);
    }
    const zb = -0.2 * sz;
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, HALF + CAPH - 0.16, zb), new THREE.Vector3(0, HALF + CAPH + 0.5, zb - 0.3),
      new THREE.Vector3(0, HALF + CAPH + 0.75, zb - 1.0), new THREE.Vector3(0, hoseEnd[0], hoseEnd[1])]), 28, 0.07, 10), dark);
    g.add(hose);
    if (sx > 1) {      /* a tank draws from two lines */
      const h2 = hose.clone(); h2.position.x = -TR * sx * 0.55; const h3 = hose.clone(); h3.position.x = TR * sx * 0.55; g.add(h2, h3); hose.visible = false;
    }

    const ledMat = new THREE.MeshBasicMaterial({ color: 0x1c170c });
    const led1 = new THREE.Mesh(ledGeo, ledMat); led1.position.set(0, capY, R * sz);
    const led2 = new THREE.Mesh(ledGeo, ledMat); led2.position.set(0, -capY, R * sz);
    g.add(led1, led2);
    for (const l of [led1, led2]) { const b = new THREE.Mesh(bezelGeo, bezelMetal); b.position.copy(l.position); b.position.z -= 0.004; g.add(b); }

    /* the light it throws on the floor */
    const pool = new THREE.Mesh(poolGeo, new THREE.MeshBasicMaterial({ map: poolTex, color: 0x000000,
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: true }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = FLOOR + 0.004; pool.scale.set(Math.sqrt(sx) * (sx > 1 ? 1.4 : 1), 1, 1); pool.renderOrder = 6; g.add(pool);

    /* what the floor holds of it */
    const mirror = new THREE.Group();
    mirror.add(new THREE.Mesh(liquidGeo, liquid.material), top.clone(), base.clone(), flT.clone(), flB.clone());
    mirror.scale.set(sx, -1, sz); mirror.position.y = FLOOR * 2; g.add(mirror);

    return { src, g, sx, sz, liquid, surf, bub, list, name, core, vision, ledMat, pool,
      glowCol: new THREE.Color(feel.glow || feel.liquid[0]), gold: new THREE.Color(0xc9a24b),
      off: new THREE.Color(w || src.forming ? 0x4a3c1c : 0x1c170c) };
  }

  const tmp = new THREE.Object3D();
  function animate(u, i, e, awake, near, dt, simT) {
    u.liquid.material.uniforms.uE.value = e; u.liquid.material.uniforms.uT.value = simT;
    u.surf.material.uniforms.uE.value = e; u.surf.material.uniforms.uT.value = simT;
    u.bub.material.uniforms.uE.value = e;
    if (u.name) { u.name.material.uniforms.uE.value = e; const s = 0.94 + 0.06 * e; u.name.scale.set(s, s, 1); }
    if (u.vision) { u.vision.uniforms.uE.value = e; u.vision.uniforms.uT.value = simT; }
    const beat = 0.5 + 0.5 * Math.sin(simT * 1.15 + i * 2.3);
    u.pool.material.color.copy(u.glowCol).multiplyScalar(Math.max(0, e - 0.1) * (u.src.world ? 0.55 : u.src.forming ? 0.25 + 0.3 * beat : 0.12));
    if (u.core) { u.core.uniforms.uE.value = e; u.core.uniforms.uT.value = simT; }
    if (u.src.forming) u.ledMat.color.copy(u.off).lerp(u.gold, 0.15 + 0.6 * beat).multiplyScalar(1 + 1.2 * beat);
    else u.ledMat.color.copy(u.off).lerp(u.gold, awake ? 1 : 0).multiplyScalar(awake ? 3.2 : 1);
    if (!near) return;
    const live = Math.round((8 + e * 46) * Math.sqrt(u.sx) * 1.2);
    u.bub.count = Math.min(live, u.list.length);
    for (let k = 0; k < u.bub.count; k++) {
      const b = u.list[k];
      b.y += b.v * dt * (0.3 + e * 1.5);
      if (b.y > LEVEL - b.r) seed(b, false, !!u.src.forming, u.sx > 1);
      const birth = Math.min(1, (b.y - b.y0) / 0.16), grow = (1 + (b.y + HALF) * 0.12) * birth * birth * (3 - 2 * birth);
      tmp.position.set(b.x + Math.sin(simT * 2.3 + b.ph) * 0.02 / u.sx, b.y, b.z + Math.cos(simT * 1.9 + b.ph) * 0.02 / u.sz);
      const wob = 1 + Math.sin(simT * 7 + b.ph) * 0.08;
      const rr = b.r * grow;
      tmp.scale.set(rr * wob / u.sx, rr / wob, rr * wob / u.sz);      /* round again inside a stretched tank */
      tmp.updateMatrix(); u.bub.setMatrixAt(k, tmp.matrix);
    }
    u.bub.instanceMatrix.needsUpdate = true;
  }

  return { TR, HALF, CAPH, FLOOR, RING, FOG, TANK, metal, steel, dark, unit, animate, falloff };
}

/* ---------------------------------------------------------------- a stage: one canvas, one set of chambers */
function stage(K, spec) {
  const host = spec.host, drumLayout = spec.layout === "drum";
  const N = spec.srcs.length, STEP = (Math.PI * 2) / N;

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const cv = renderer.domElement;
  cv.className = "gl";
  cv.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, K.FOG[0], K.FOG[1] + (drumLayout ? 0 : 3));
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.3;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 60);
  const key = new THREE.DirectionalLight(0xdfe4ee, 0.9);
  key.position.set(-3, 6, 8);
  scene.add(key);

  const holder = new THREE.Group(); scene.add(holder);
  let units, contentW = 0;
  if (drumLayout) {
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 9, 40), K.dark);
    spine.position.y = 1.2; holder.add(spine);
    units = spec.srcs.map((src, i) => {
      const u = K.unit(src, i, [K.HALF + K.CAPH + 0.7, -K.RING + 0.3]), a = i * STEP;
      u.g.position.set(Math.sin(a) * K.RING, 0, Math.cos(a) * K.RING); u.g.rotation.y = a;
      holder.add(u.g); return u;
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64),
      new THREE.MeshStandardMaterial({ color: 0x040405, metalness: 0.9, roughness: 0.3, envMapIntensity: 0.25,
        transparent: true, opacity: 0.9, alphaMap: K.falloff(false) }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, K.FLOOR, K.RING * 0.6); floor.renderOrder = 5;
    scene.add(floor);
  } else {
    /* a shelf: the chambers stand in a row on a slab of dark steel, lines running back into the dark */
    const GAP = 1.0;
    const widths = spec.srcs.map((s) => K.TR * 1.6 * (s.form === "tank" ? K.TANK : 1));
    contentW = widths.reduce((a, b) => a + b, 0) + GAP * (N - 1);
    let x = -contentW / 2;
    units = spec.srcs.map((src, i) => {
      const u = K.unit(src, i, [K.HALF + K.CAPH + 1.6, -2.4]);
      u.g.position.set(x + widths[i] / 2, 0, 0); x += widths[i] + GAP;
      u.halfW = widths[i] / 2; holder.add(u.g); return u;
    });
    const W = Math.max(14, contentW * 2.2);
    const slab = new THREE.Mesh(new THREE.PlaneGeometry(W, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x040405, metalness: 0.9, roughness: 0.3, envMapIntensity: 0.12,
        transparent: true, opacity: 0.9, alphaMap: K.falloff(true) }));
    slab.rotation.x = -Math.PI / 2; slab.position.set(0, K.FLOOR, -0.1); slab.renderOrder = 5; scene.add(slab);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, metalness: 1, roughness: 0.4, envMapIntensity: 0.15, transparent: true, alphaMap: K.falloff(true), opacity: 1 });
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.16), edgeMat);
    edge.position.set(0, K.FLOOR - 0.08, 1.5); scene.add(edge);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.5, 0.008), new THREE.MeshBasicMaterial({ color: 0x2e2511, fog: true, transparent: true, alphaMap: K.falloff(true) }));
    line.position.set(0, K.FLOOR - 0.006, 1.505); scene.add(line);
  }

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.8, 0.7));
  composer.addPass(new OutputPass());

  let cw = 0, ch = 0;
  function size() {
    const w = host.clientWidth + (drumLayout ? LP.bleed() * 2 : 0), h = host.clientHeight;
    if (!w || !h) return;
    cw = w; ch = h;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr); composer.setSize(w, h);
    camera.aspect = w / h;
    if (drumLayout) {
      const dist = 7.7 * Math.max(1, 0.6 / camera.aspect);
      camera.position.set(0, 0.5, K.RING + dist); camera.lookAt(0, -0.12, K.RING);
    } else {
      const visW = 2 * 7.7 * Math.tan((15 * Math.PI) / 180) * camera.aspect;
      const dist = 7.7 * Math.max(1, (contentW + 1.2) / visW);
      camera.position.set(0, 0.55, dist); camera.lookAt(0, -0.12, 0);
    }
    camera.updateProjectionMatrix();
  }

  /* where each chamber sits on the page, so platform.js knows what the pointer is over */
  const v = new THREE.Vector3();
  function regions() {
    return units.map((u) => {
      const pts = [[-u.halfW, K.HALF + K.CAPH], [u.halfW, K.FLOOR]].map(([dx, dy]) => {
        v.set(u.g.position.x + dx, dy, u.halfW * 0.6).project(camera);
        return [(v.x + 1) / 2 * cw, (1 - v.y) / 2 * ch];
      });
      return { left: pts[0][0], top: pts[0][1], right: pts[1][0], bottom: pts[1][1] };
    });
  }

  let simT = 0;
  function render(state) {
    simT += state.dt;
    if (drumLayout) holder.rotation.y = -state.rot * STEP;
    for (let i = 0; i < N; i++) K.animate(units[i], i, state.energy[i], !!state.awake[i], state.near ? state.near[i] : true, state.dt, simT);
    composer.render();
  }

  size();
  render({ dt: 0, rot: 0, energy: spec.srcs.map(() => 0.14), awake: [], near: spec.srcs.map(() => true) });
  host.appendChild(cv);
  window.addEventListener("resize", size);
  return { render, size, regions };
}
