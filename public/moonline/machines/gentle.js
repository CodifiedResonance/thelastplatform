/* MOONLINE: go gently.
   Loaded before anything is drawn. A computer without a graphics card of its own gets the lighter pictures and fewer dots from the first frame, not after it has struggled.
   If the graphics give out in the middle of a crossing, that is remembered for a week: next time it comes back lighter, and if that is still too much, plain.
   It changes only how much is drawn. The crossing is the same crossing. */
(function(){
'use strict';
const K='moonline.card',WEEK=7*864e5;let c=null;
function keep(){try{localStorage.setItem(K,JSON.stringify(c));}catch(e){}}
try{c=JSON.parse(localStorage.getItem(K)||'null');}catch(e){}
if(!c||typeof c.level!=='number'||!(Date.now()-c.at<WEEK)){
  c={level:0,at:Date.now()};
  try{const g=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl');
    if(g){const x=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));
      if((/intel/i.test(n)&&!/\barc\b/i.test(n))||/swiftshader|llvmpipe|basic render|software/i.test(n))c.level=1;
      const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();keep();}}catch(e){}
}
window.MOONLITE=c.level>=1;      // lighter pictures, one dot for one dot
window.MOONPLAIN=c.level>=2;     // the made skies stay away; the machines still come
let said=false;
document.addEventListener('webglcontextlost',function(){
  if(said)return;said=true;c={level:Math.min(2,c.level+1),at:Date.now(),lost:(c.lost||0)+1};keep();
  const d=document.createElement('div');d.setAttribute('role','alert');
  d.style.cssText='position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#04050a;color:#e8eaee;font:14px/1.9 ui-monospace,Menlo,Consolas,monospace;text-align:center;padding:24px';
  const p=document.createElement('div');p.style.maxWidth='460px';p.textContent='This computer\u2019s graphics gave out. Moonline will come back lighter.';
  const b=document.createElement('button');b.textContent='Come back';b.style.cssText='margin-top:24px;min-height:44px;padding:0 26px;background:none;border:1px solid rgba(232,234,238,.5);color:inherit;font:inherit;cursor:pointer';b.onclick=function(){location.reload();};
  const q=document.createElement('div');q.style.cssText='margin-top:22px;max-width:460px;color:rgba(232,234,238,.62)';q.textContent='If that does not work, close the browser completely and open it again.';
  d.append(p,b,q);document.body.appendChild(d);b.focus();
},true);
})();
