const j=`
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  attribute float aSeed;
  varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec3 p = position;
    // Drift at most a few px/s: very small world-space velocity.
    p.x += sin(uTime * 0.05 + aSeed * 6.283) * 0.25;
    p.y += cos(uTime * 0.04 + aSeed * 3.1) * 0.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.6 + aSeed * 0.6) / -mv.z;
  }
`,W=`
  uniform vec3 uColor;
  uniform float uMaxOpacity;
  uniform float uTime;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    float twinkle = 0.75 + 0.25 * sin(uTime * 0.3 + vSeed * 12.0);
    gl_FragColor = vec4(uColor, glow * uMaxOpacity * twinkle);
  }
`,q=`
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;
  varying float vShade;
  void main() {
    vUv = uv;
    vec3 p = position;
    float curl = sin(uTime * 0.35 + uPhase) * 0.45;
    float x = uv.x;
    p.z += curl * x * x * 1.6;
    p.y += sin(x * 3.14159 + uTime * 0.5 + uPhase) * 0.06;
    vShade = 0.86 + 0.14 * (1.0 - x * abs(curl));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,K=`
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform vec3 uGold;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vShade;
  void main() {
    vec3 color = uPaper * vShade;
    float margin = step(0.08, vUv.x) * step(vUv.x, 0.92) * step(0.06, vUv.y) * step(vUv.y, 0.94);
    float masthead = step(0.80, vUv.y) * step(vUv.y, 0.88) * margin;
    float rule = step(0.765, vUv.y) * step(vUv.y, 0.772) * margin;
    float col = fract(vUv.x * 2.0);
    float inColumn = step(0.08, col) * step(col, 0.92);
    float lines = step(0.55, fract(vUv.y * 38.0)) * step(vUv.y, 0.72) * inColumn * margin;
    color = mix(color, uInk, masthead * 0.55);
    color = mix(color, uGold, rule * 0.8);
    color = mix(color, uInk, lines * 0.14);
    gl_FragColor = vec4(color, uOpacity);
  }
`,N=48,H=18,J=.28;function Q(A,R){const{AdditiveBlending:C,DoubleSide:z,BufferAttribute:M,BufferGeometry:U,Color:u,Group:E,Mesh:G,PerspectiveCamera:I,PlaneGeometry:F,Points:k,Scene:D,ShaderMaterial:w,WebGLRenderer:X}=A,{canvas:B,tokens:p,isMobile:n,getProgress:L}=R,i=new X({canvas:B,antialias:!n,alpha:!0,powerPreference:"low-power"}),V=n?1.5:2,P=Math.min(window.devicePixelRatio||1,V);i.setPixelRatio(P),i.setClearColor(new u(...p.canvasRgb),0);const h=new D,t=new I(45,1,.1,100);t.position.set(0,0,10);const m=new E;h.add(m);const y=new F(2.4,3.2,n?16:32,1);y.translate(1.2,0,0);const x=[],T=[],Y=n?[{x:-2.6,y:1.4,z:-3,phase:0,opacity:.55},{x:1.2,y:-1.6,z:-4.5,phase:2.2,opacity:.45}]:[{x:-6.5,y:1.6,z:-3,phase:0,opacity:.6},{x:3.2,y:2.1,z:-5,phase:1.7,opacity:.45},{x:-1.4,y:-2.3,z:-4,phase:3.1,opacity:.5},{x:6.4,y:-1.2,z:-3.5,phase:4.4,opacity:.55}];for(const e of Y){const a=new w({vertexShader:q,fragmentShader:K,transparent:!0,depthWrite:!1,side:z,uniforms:{uTime:{value:0},uPhase:{value:e.phase},uPaper:{value:new u(...p.canvasRgb)},uInk:{value:new u(...p.ribbonSageRgb)},uGold:{value:new u(...p.moteGoldRgb)},uOpacity:{value:e.opacity}}});x.push(a);const l=new G(y,a);l.position.set(e.x,e.y,e.z),l.rotation.set(-.18,.35,-.1+e.phase*.04),m.add(l),T.push({mesh:l,baseX:e.x,baseY:e.y,speed:.12+e.phase*.015,phase:e.phase})}const g=n?18:48,v=new Float32Array(g*3),O=new Float32Array(g);for(let e=0;e<g;e+=1)v[e*3]=(Math.random()-.5)*18,v[e*3+1]=(Math.random()-.5)*9,v[e*3+2]=-Math.random()*4,O[e]=Math.random();const d=new U;d.setAttribute("position",new M(v,3)),d.setAttribute("aSeed",new M(O,1));const S=new w({vertexShader:j,fragmentShader:W,transparent:!0,depthWrite:!1,blending:C,uniforms:{uTime:{value:0},uPixelRatio:{value:P},uSize:{value:n?70:90},uColor:{value:new u(...p.moteGoldRgb)},uMaxOpacity:{value:.28}}});m.add(new k(d,S));let s=0,c=!1,f=0,r=0,_=0;const b=e=>{if(s=0,!c)return;const a=f?Math.min(.1,(e-f)/1e3):0;f=e,r+=a,_+=a*.04*.5;for(const o of x)o.uniforms.uTime.value=r;for(const o of T)o.mesh.position.y=o.baseY+Math.sin(r*o.speed+o.phase)*.35,o.mesh.position.x=o.baseX+Math.cos(r*o.speed*.7+o.phase)*.25,o.mesh.rotation.y=.35+Math.sin(r*.2+o.phase)*.25;S.uniforms.uTime.value=r,m.rotation.z=Math.sin(_)*.05;const l=L();t.position.x+=((l-.5)*3-t.position.x)*.06,t.lookAt(0,0,-2),i.render(h,t),s=requestAnimationFrame(b)};return{start(){c||(c=!0,f=0,s=requestAnimationFrame(b))},stop(){c=!1,s&&(cancelAnimationFrame(s),s=0)},resize(e,a){i.setSize(e,a,!1),t.aspect=e/Math.max(1,a),t.updateProjectionMatrix(),c||i.render(h,t)},dispose(){this.stop(),y.dispose(),d.dispose();for(const e of x)e.dispose();S.dispose(),i.dispose(),i.forceContextLoss()}}}export{N as MOTES_DESKTOP,H as MOTES_MOBILE,J as MOTE_MAX_OPACITY,Q as createLuminousScene};
