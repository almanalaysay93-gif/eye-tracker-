import{_ as U}from"./index-D6zHj7PD.js";const ee=`
uniform float uProgress;
uniform float uRadius;
uniform float uWidth;
uniform float uDir;
varying vec2 vUv;
varying float vShade;
varying float vLocalX;

const float PI = 3.141592653589793;

void main() {
  vUv = uv;
  vec3 p = position;
  // Local x runs from the spine (0) to the free edge (uWidth).
  float x = uDir > 0.0 ? p.x : uWidth - p.x;
  float fold = mix(uWidth, -uRadius * 1.2, uProgress);
  float outX = x;
  float z = 0.0;
  float shade = 1.0;
  if (x > fold) {
    float d = x - fold;
    float theta = d / uRadius;
    if (theta < PI) {
      outX = fold + uRadius * sin(theta);
      z = uRadius * (1.0 - cos(theta));
      shade = 0.72 + 0.28 * cos(theta);
    } else {
      outX = fold - (d - PI * uRadius);
      z = 2.0 * uRadius;
      shade = 0.86;
    }
  }
  p.x = uDir > 0.0 ? outX : uWidth - outX;
  p.z = z;
  vShade = shade;
  vLocalX = outX;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`,te=`
uniform sampler2D uMap;
uniform vec3 uBack;
uniform float uFade;
varying vec2 vUv;
varying float vShade;
varying float vLocalX;

void main() {
  // The sheet never crosses the spine: past it, the page has left the reader's view.
  if (vLocalX < 0.0) discard;
  vec3 base = gl_FrontFacing ? texture2D(uMap, vUv).rgb : uBack;
  gl_FragColor = vec4(base * vShade, uFade);
}
`,ae=`
uniform float uWidth;
uniform float uDir;
varying float vX;
void main() {
  vX = uDir > 0.0 ? position.x : uWidth - position.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,oe=`
uniform float uProgress;
uniform float uRadius;
uniform float uWidth;
uniform vec3 uShade;
varying float vX;
void main() {
  float fold = mix(uWidth, -uRadius * 1.2, uProgress);
  float d = vX - fold;
  if (d < 0.0 || uProgress <= 0.0) discard;
  float strength = 0.38 * (1.0 - uProgress) * exp(-d / (uWidth * 0.22));
  gl_FragColor = vec4(uShade, strength);
}
`,re=2,ie=64;function se(o){return o<.5?4*o*o*o:1-Math.pow(-2*o+2,3)/2}function ue(){return U(()=>import("./three-C9DlcBs8.js"),[])}async function de(o){const{canvas:P,snapshot:r,direction:V,duration:y,radiusRatio:B,backCss:k,shadowCss:j,manual:H=!1}=o,{CanvasTexture:N,Color:D,DoubleSide:q,Mesh:E,OrthographicCamera:J,PlaneGeometry:W,LinearSRGBColorSpace:C,Scene:K,ShaderMaterial:X,WebGLRenderer:Q}=await U(async()=>{const{CanvasTexture:e,Color:a,DoubleSide:s,Mesh:p,OrthographicCamera:_,PlaneGeometry:g,LinearSRGBColorSpace:M,Scene:x,ShaderMaterial:Z,WebGLRenderer:$}=await import("./three-C9DlcBs8.js");return{CanvasTexture:e,Color:a,DoubleSide:s,Mesh:p,OrthographicCamera:_,PlaneGeometry:g,LinearSRGBColorSpace:M,Scene:x,ShaderMaterial:Z,WebGLRenderer:$}},[]),{stageWidth:L,stageHeight:A,width:i,height:l}=r,n=new Q({canvas:P,alpha:!0,antialias:!0,premultipliedAlpha:!1});n.setPixelRatio(Math.min(re,window.devicePixelRatio||1)),n.setSize(L,A,!1);const G=new J(0,L,0,-A,-4e3,4e3);G.position.z=1e3;const u=new K,w=new W(i,l,ie,1);w.translate(i/2,-l/2,0);const F=new N(r.canvas),t=new X({vertexShader:ee,fragmentShader:te,side:q,transparent:!0,uniforms:{uProgress:{value:0},uRadius:{value:Math.max(8,i*B)},uWidth:{value:i},uDir:{value:V},uMap:{value:F},uBack:{value:new D().setStyle(k,C)},uFade:{value:1}}}),R=new W(i,l,1,1);R.translate(i/2,-l/2,0);const b=new X({vertexShader:ae,fragmentShader:oe,transparent:!0,depthWrite:!1,uniforms:{uProgress:t.uniforms.uProgress,uRadius:t.uniforms.uRadius,uWidth:t.uniforms.uWidth,uDir:t.uniforms.uDir,uShade:{value:new D().setStyle(j,C)}}}),f=new E(R,b);f.position.set(r.x,-r.y,-1),f.renderOrder=0,u.add(f);const c=new E(w,t);c.position.set(r.x,-r.y,0),c.renderOrder=1,u.add(c);let T=!1,h=!1,d=0,v=()=>{},O=()=>{};const Y=new Promise((e,a)=>{v=e,O=a}),z=e=>{e.preventDefault(),!T&&(m(),O(new Error("context-lost")))};P.addEventListener("webglcontextlost",z);function m(){h||(h=!0,d&&cancelAnimationFrame(d),T=!0,P.removeEventListener("webglcontextlost",z),u.remove(c),u.remove(f),R.dispose(),b.dispose(),w.dispose(),t.dispose(),F.dispose(),n.dispose(),n.forceContextLoss())}const S=e=>{t.uniforms.uProgress.value=e,t.uniforms.uFade.value=e<.85?1:Math.max(0,1-(e-.85)/.15),n.render(u,G)},I=(e,a)=>new Promise(s=>{const p=t.uniforms.uProgress.value,_=performance.now(),g=M=>{if(d=0,h)return s();const x=Math.min(1,(M-_)/Math.max(1,a));if(S(p+(e-p)*se(x)),x>=1)return s();d=requestAnimationFrame(g)};d=requestAnimationFrame(g)});return S(0),H||I(1,y).then(()=>{m(),v()}),{done:Y,finish:()=>{m(),v()},setProgress:e=>{h||S(Math.max(0,Math.min(1,e)))},settle:async e=>{const a=t.uniforms.uProgress.value,s=Math.max(120,y*(e?1-a:a));await I(e?1:0,s),m(),v()}}}export{de as playPageCurl,ue as preloadPageCurl};
