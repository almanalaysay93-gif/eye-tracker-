const V=`
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // 16s to 22s wave periods: angular speeds 0.39 and 0.29 rad/s.
    p.y += sin(p.x * 0.9 + uTime * 0.39 + uPhase) * 0.35;
    p.y += sin(p.x * 0.45 - uTime * 0.29 + uPhase * 1.7) * 0.22;
    p.z += cos(p.x * 0.6 + uTime * 0.31) * 0.15;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,j=`
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
    float fadeX = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
    vec3 color = mix(uColorA, uColorB, vUv.y);
    gl_FragColor = vec4(color, edge * fadeX * uOpacity);
  }
`,W=`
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
`,q=`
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
`,K=48,N=18,Y=.28;function H(A,O){const{AdditiveBlending:_,BufferAttribute:M,BufferGeometry:C,Color:u,Group:R,Mesh:z,PerspectiveCamera:E,PlaneGeometry:F,Points:B,Scene:U,ShaderMaterial:h,WebGLRenderer:G}=A,{canvas:I,tokens:o,isMobile:r,getProgress:D}=O,i=new G({canvas:I,antialias:!r,alpha:!1,powerPreference:"low-power"}),X=r?1.5:2,y=Math.min(window.devicePixelRatio||1,X);i.setPixelRatio(y),i.setClearColor(new u(...o.canvasRgb),1);const v=new U,t=new E(45,1,.1,100);t.position.set(0,0,10);const m=new R;v.add(m);const x=new F(22,2.4,r?60:120,1),f=[],L=[{y:1.6,z:-1,phase:0,a:o.ribbonSageRgb,b:o.ribbonMistRgb,opacity:.7},{y:-.4,z:-2,phase:2.1,a:o.ribbonMistRgb,b:o.ribbonSageRgb,opacity:.55},{y:-2.2,z:-3,phase:4.2,a:o.ribbonSageRgb,b:o.ribbonMistRgb,opacity:.4}];for(const e of L){const a=new h({vertexShader:V,fragmentShader:j,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uPhase:{value:e.phase},uColorA:{value:new u(...e.a)},uColorB:{value:new u(...e.b)},uOpacity:{value:e.opacity}}});f.push(a);const l=new z(x,a);l.position.set(0,e.y,e.z),l.rotation.z=-.08,m.add(l)}const b=r?18:48,c=new Float32Array(b*3),w=new Float32Array(b);for(let e=0;e<b;e+=1)c[e*3]=(Math.random()-.5)*18,c[e*3+1]=(Math.random()-.5)*9,c[e*3+2]=-Math.random()*4,w[e]=Math.random();const d=new C;d.setAttribute("position",new M(c,3)),d.setAttribute("aSeed",new M(w,1));const g=new h({vertexShader:W,fragmentShader:q,transparent:!0,depthWrite:!1,blending:_,uniforms:{uTime:{value:0},uPixelRatio:{value:y},uSize:{value:r?70:90},uColor:{value:new u(...o.moteGoldRgb)},uMaxOpacity:{value:.28}}});m.add(new B(d,g));let n=0,s=!1,p=0,S=0,T=0;const P=e=>{if(n=0,!s)return;const a=p?Math.min(.1,(e-p)/1e3):0;p=e,S+=a,T+=a*.04*.5;for(const k of f)k.uniforms.uTime.value=S;g.uniforms.uTime.value=S,m.rotation.z=Math.sin(T)*.05;const l=D();t.position.x+=((l-.5)*3-t.position.x)*.06,t.lookAt(0,0,-2),i.render(v,t),n=requestAnimationFrame(P)};return{start(){s||(s=!0,p=0,n=requestAnimationFrame(P))},stop(){s=!1,n&&(cancelAnimationFrame(n),n=0)},resize(e,a){i.setSize(e,a,!1),t.aspect=e/Math.max(1,a),t.updateProjectionMatrix(),s||i.render(v,t)},dispose(){this.stop(),x.dispose(),d.dispose();for(const e of f)e.dispose();g.dispose(),i.dispose(),i.forceContextLoss()}}}export{K as MOTES_DESKTOP,N as MOTES_MOBILE,Y as MOTE_MAX_OPACITY,H as createLuminousScene};
