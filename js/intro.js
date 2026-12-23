/* =====================================================================
   FISH HOUSE AL AACHABE · GUELIZ — cinematic opening (Three.js)
   language → seabed → two blue cards race to the surface (fish follow) →
   they burst through the water, drip forever, then become two tappable location cards.
   Everything is procedural: no external 3D assets, nothing blocks the website.
   ===================================================================== */
import * as THREE from "../vendor/three.module.min.js";

const { MathUtils: MU } = THREE;
const clamp = MU.clamp, lerp = MU.lerp, sstep = (a, b, x) => MU.smoothstep(x, a, b);
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = x => 1 - Math.pow(1 - x, 3);
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(20261223), rnd = (a, b) => a + R() * (b - a), rr = (a, b) => a + Math.random() * (b - a);

const COARSE = matchMedia("(pointer:coarse)").matches;
const MOBILE = COARSE || innerWidth < 760;
const LOW = MOBILE || (navigator.hardwareConcurrency || 8) <= 4;

export async function createIntro(opts) {
  const { canvas, root, cards: hitEls, config, getStrings, onReady, onFail, onSkipAvailable } = opts;
  const fixedDt = opts.fixedDt || 0;

  /* ------------------------------------------------------------ renderer */
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }); }
  catch (e) { onFail && onFail(e); throw e; }
  renderer.setClearColor(0x021428, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const gl2 = renderer.capabilities.isWebGL2;
  const hdrOK = gl2 && (renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float"));
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: hdrOK ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: gl2 ? (LOW ? 2 : 4) : 0, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const Q = { scale: LOW ? .8 : 1, dprCap: LOW ? 1.5 : 2, fish: LOW ? .5 : 1, parts: LOW ? .55 : 1 };
  let W = 1, H = 1, ASPECT = 1;

  /* ------------------------------------------------------------ scene, camera, shared uniforms */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 400);
  const FOG = { uColor: { value: new THREE.Color(0x021428) }, uDen: { value: .04 } };
  scene.fog = new THREE.FogExp2(0x021428, .04);
  const TIME = { value: 0 };
  const UNDER_DEEP = new THREE.Color(0x01101f), UNDER_SHALLOW = new THREE.Color(0x0e6aa3), AIR_FOG = new THREE.Color(0xa8cbe6);

  /* ------------------------------------------------------------ helpers */
  const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const fogChunkV = "varying float vFogD;"; // custom shaders compute their own fog
  const fogApply = "col = mix(col, uFogColor, 1.0 - exp(-uFogDen*uFogDen*vFogD*vFogD));";

  /* ------------------------------------------------------------ sky + environment maps */
  const SKY_FRAG = `varying vec3 vDir; uniform vec3 uTop,uHor,uBot,uSunDir,uSunCol; uniform float uSun;
    void main(){ vec3 d=normalize(vDir); float h=d.y; vec3 col = h>0. ? mix(uHor,uTop,pow(h,.55)) : mix(uHor,uBot,pow(-h,.45));
      float s=max(dot(d,normalize(uSunDir)),0.); col += uSunCol*uSun*(pow(s,900.)*14.+pow(s,60.)*.9+pow(s,6.)*.18);
      gl_FragColor=vec4(col,1.); }`;
  const SKY_VERT = `varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const SUN_DIR = new THREE.Vector3(-.55, .34, -.76).normalize();
  const skyMat = (top, hor, bot, sun) => new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTop: { value: new THREE.Color(top) }, uHor: { value: new THREE.Color(hor) }, uBot: { value: new THREE.Color(bot) }, uSunDir: { value: SUN_DIR }, uSunCol: { value: new THREE.Color(1, .93, .78) }, uSun: { value: sun } } });
  const pmrem = new THREE.PMREMGenerator(renderer);
  function envFrom(mat) { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), mat)); const t = pmrem.fromScene(s, 0, .1, 100).texture; s.children[0].geometry.dispose(); return t; }
  const envUnder = envFrom(skyMat(0x5fc0f2, 0x0a4f85, 0x020f1e, 0));
  const envAir = envFrom(skyMat(0x3f8fd6, 0xd5e9f6, 0x6a93ad, 1));
  scene.environment = envUnder;
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), skyMat(0x2f78c2, 0xcfe4f4, 0x7da3bd, 1));
  skyDome.renderOrder = -10; skyDome.visible = false; skyDome.frustumCulled = false; scene.add(skyDome);

  /* ------------------------------------------------------------ lights */
  const hemi = new THREE.HemisphereLight(0x4aa5e0, 0x041a33, .55); scene.add(hemi);
  const waterLight = new THREE.DirectionalLight(0x86cdff, 1.6); waterLight.position.set(-6, 30, 10); scene.add(waterLight);
  const sunLight = new THREE.DirectionalLight(0xfff0d4, 0); sunLight.position.copy(SUN_DIR).multiplyScalar(40); scene.add(sunLight);
  const cardGlow = new THREE.PointLight(0x4f8cff, 0, 14, 1.6); scene.add(cardGlow);

  /* ------------------------------------------------------------ seabed */
  const FLOOR_Y = -62;
  const floorMat = new THREE.ShaderMaterial({
    uniforms: { uTime: TIME, uFogColor: FOG.uColor, uFogDen: FOG.uDen, uLight: { value: 1 } },
    vertexShader: `uniform float uTime; varying vec3 vW; ${fogChunkV}
      float h(vec2 p){ return sin(p.x*.18)*1.4+sin(p.y*.13+1.3)*1.1+sin((p.x+p.y)*.41)*.35+sin(p.x*.9-p.y*.7)*.08; }
      void main(){ vec3 p=position; p.z=h(p.xy*1.0)*.9; vec4 wp=modelMatrix*vec4(p,1.); vW=wp.xyz; vec4 mv=viewMatrix*wp; vFogD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uTime,uLight; uniform vec3 uFogColor; uniform float uFogDen; varying vec3 vW; ${fogChunkV}
      float caust(vec2 uv,float t){ vec2 p=mod(uv*6.2831853,6.2831853)-250.; vec2 i=p; float c=1.; float inten=.005;
        for(int n=0;n<4;n++){ float tt=t*(1.-(3.5/float(n+1))); i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x)); c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten))); }
        c/=4.; c=1.17-pow(c,1.4); return pow(abs(c),8.); }
      float n2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 p=vW.xz; float rip=sin(p.x*2.6+sin(p.y*.7)*2.)*.5+.5; float grain=n2(floor(p*14.))*.18;
        vec3 sand=mix(vec3(.30,.27,.2),vec3(.46,.42,.31),rip*.6+grain);
        float c=caust(p*.045,uTime*.5)*.55;
        vec3 col=sand*(.55*uLight)+vec3(.35,.7,.95)*c*uLight*.35;
        ${fogApply} gl_FragColor=vec4(col,1.); }`
  });
  const floorGeo = new THREE.PlaneGeometry(260, 260, 90, 90); floorGeo.rotateX(-Math.PI / 2);
  // displacement is done in the vertex shader on the original plane XY, so keep the plane in XY and rotate the mesh instead
  const floorPlane = new THREE.PlaneGeometry(260, 260, 90, 90);
  const floor = new THREE.Mesh(floorPlane, floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, -30); scene.add(floor);
  // rocks
  { const g = new THREE.IcosahedronGeometry(1, 2), pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); const n = 1 + .28 * Math.sin(x * 3.1 + y * 2.3) * Math.cos(z * 2.7) + .12 * Math.sin(x * 7 + z * 5); pa.setXYZ(i, x * n, y * n * .75, z * n); }
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: 0x24363f, roughness: .95, metalness: 0 });
    for (let i = 0; i < 34; i++) { const r = new THREE.Mesh(g, m); const s = rnd(.8, 3.6); r.scale.set(s * rnd(.8, 1.5), s * rnd(.6, 1.1), s * rnd(.8, 1.4)); r.position.set(rnd(-40, 40), FLOOR_Y + s * .15, rnd(-48, 6)); r.rotation.y = R() * 6; scene.add(r); } }
  // kelp
  const kelpU = { value: 0 };
  { const N = LOW ? 40 : 90, g = new THREE.PlaneGeometry(.55, 8, 1, 8); g.translate(0, 4, 0);
    const m = new THREE.MeshStandardMaterial({ color: 0x1b6b55, roughness: .7, side: THREE.DoubleSide, emissive: 0x04281f, emissiveIntensity: .6 });
    m.onBeforeCompile = sh => { sh.uniforms.uT = TIME; sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed=position; float k=pow(position.y/8.,2.); vec4 ip=instanceMatrix[3]; transformed.x+=sin(uT*1.1+position.y*.5+ip.x*.7)*k*1.1; transformed.z+=cos(uT*.9+position.y*.4+ip.z)*k*.6;`); };
    const im = new THREE.InstancedMesh(g, m, N), d = new THREE.Object3D();
    for (let i = 0; i < N; i++) { d.position.set(rnd(-30, 30), FLOOR_Y - .5, rnd(-40, 2)); d.rotation.y = R() * 6; const s = rnd(.7, 1.6); d.scale.set(s, s * rnd(.8, 1.5), s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    scene.add(im); }

  /* ------------------------------------------------------------ god rays, marine snow, ambient bubbles */
  const rayTex = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const m = c.createLinearGradient(0, 0, w, 0); m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(.5, "rgba(0,0,0,0)"); m.addColorStop(1, "rgba(0,0,0,1)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = m; c.fillRect(0, 0, w, h); }, false);
  const rays = [];
  { const N = LOW ? 9 : 16, mat = new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x9fd8ff, fog: false });
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(rnd(3, 8), 58), mat.clone()); m.userData = { x: rnd(-22, 22), z: rnd(-22, 2), ph: R() * 6, o: rnd(.08, .2) }; m.position.set(m.userData.x, -28, m.userData.z); m.renderOrder = 3; scene.add(m); rays.push(m); } }
  function pointsMat(kind) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uScale: { value: 500 }, uFogColor: FOG.uColor, uFogDen: FOG.uDen, uKind: { value: kind } },
      vertexShader: `attribute float aSize; attribute float aAlpha; varying float vA; varying float vFogD; uniform float uScale;
        void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vFogD=-mv.z; vA=aAlpha; gl_PointSize=max(aSize*uScale/max(-mv.z,.1),.0); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying float vA; varying float vFogD; uniform vec3 uFogColor; uniform float uFogDen; uniform float uKind;
        void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.) discard; vec3 col; float a;
          if(uKind<.5){ float ring=smoothstep(.62,.92,d)*(1.-smoothstep(.92,1.,d)); float hl=smoothstep(.28,.0,length(q-vec2(-.17,-.17)))*.9; a=(ring*.75+hl+.05*(1.-d))*vA; col=vec3(.78,.93,1.); }
          else if(uKind<1.5){ a=(1.-d)*(1.-d)*vA; col=vec3(.92,.96,1.); }
          else { a=(1.-smoothstep(.55,1.,d))*vA; col=vec3(.95,.98,1.); }
          col=mix(col,uFogColor,1.-exp(-uFogDen*uFogDen*vFogD*vFogD*.6)); if(a<.003) discard; gl_FragColor=vec4(col,a); }` });
  }
  // marine snow: positions wrapped around the camera on the GPU
  const snowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: TIME, uCam: { value: new THREE.Vector3() }, uScale: { value: 500 }, uFogColor: FOG.uColor, uFogDen: FOG.uDen, uVis: { value: 1 } },
    vertexShader: `attribute float aS; uniform float uT; uniform vec3 uCam; uniform float uScale; varying float vA; varying float vFogD;
      void main(){ vec3 p=position; p.y-=uT*(.18+aS*.2); p.x+=sin(uT*.3+aS*20.)*.6; vec3 r=mod(p-uCam+vec3(16.,12.,18.),vec3(32.,24.,36.))-vec3(16.,12.,18.)+uCam; vec4 mv=viewMatrix*vec4(r,1.); vFogD=-mv.z; vA=smoothstep(34.,6.,-mv.z)*(.25+aS*.5); gl_PointSize=(.03+aS*.05)*uScale/max(-mv.z,.1); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying float vA; varying float vFogD; uniform float uVis; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; gl_FragColor=vec4(vec3(.75,.9,1.),(1.-d)*vA*uVis); }` });
  { const N = LOW ? 700 : 1500, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), s = new Float32Array(N);
    for (let i = 0; i < N; i++) { p[i * 3] = rnd(-16, 16); p[i * 3 + 1] = rnd(-12, 12); p[i * 3 + 2] = rnd(-18, 18); s[i] = R(); }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aS", new THREE.BufferAttribute(s, 1));
    const pts = new THREE.Points(g, snowMat); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts); }
  const ambBub = pointsMat(0);
  const ambBubPts = (() => { const N = LOW ? 90 : 220, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), s = new Float32Array(N), a = new Float32Array(N), base = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { base[i * 3] = rnd(-20, 20); base[i * 3 + 1] = rnd(-70, 2); base[i * 3 + 2] = rnd(-18, 4); s[i] = rnd(.05, .2); a[i] = rnd(.4, 1); p.set([base[i * 3], base[i * 3 + 1], base[i * 3 + 2]], i * 3); }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aSize", new THREE.BufferAttribute(s, 1)); g.setAttribute("aAlpha", new THREE.BufferAttribute(a, 1));
    const m = new THREE.Points(g, ambBub); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return { m, base, N, p }; })();

  /* ------------------------------------------------------------ particle pools (CPU) */
  class Particles {
    constructor(n, mat, g = -9.8, drag = .2, order = 6) {
      this.n = n; this.pos = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.sz = new Float32Array(n); this.s0 = new Float32Array(n); this.al = new Float32Array(n); this.i = 0; this.g = g; this.drag = drag;
      this.geo = new THREE.BufferGeometry(); this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
      this.geo.setAttribute("aSize", new THREE.BufferAttribute(this.sz, 1).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute("aAlpha", new THREE.BufferAttribute(this.al, 1).setUsage(THREE.DynamicDrawUsage));
      this.mesh = new THREE.Points(this.geo, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; scene.add(this.mesh);
    }
    spawn(x, y, z, vx, vy, vz, life, size) { const k = this.i; this.i = (this.i + 1) % this.n; this.pos.set([x, y, z], k * 3); this.vel.set([vx, vy, vz], k * 3); this.life[k] = life; this.max[k] = life; this.s0[k] = size; }
    update(dt, buoy = 0) {
      for (let k = 0; k < this.n; k++) {
        if (this.life[k] <= 0) { this.sz[k] = 0; continue; }
        this.life[k] -= dt; const b = k * 3, f = Math.max(0, 1 - this.drag * dt);
        this.vel[b + 1] += (this.g + buoy) * dt; this.vel[b] *= f; this.vel[b + 1] *= f; this.vel[b + 2] *= f;
        this.pos[b] += this.vel[b] * dt; this.pos[b + 1] += this.vel[b + 1] * dt; this.pos[b + 2] += this.vel[b + 2] * dt;
        const u = 1 - this.life[k] / this.max[k]; this.sz[k] = this.s0[k] * (.6 + .5 * Math.min(u * 3, 1)); this.al[k] = Math.min(u * 8, 1) * (1 - u * u);
        if (this.life[k] <= 0) this.sz[k] = 0;
      }
      this.geo.attributes.position.needsUpdate = this.geo.attributes.aSize.needsUpdate = this.geo.attributes.aAlpha.needsUpdate = true;
    }
  }
  const bubbleMat = pointsMat(0), mistMat = pointsMat(1);
  const trailBub = new Particles(Math.round(420 * Q.parts), bubbleMat, 0, 1.4, 6);        // bubbles shed by the cards
  const mist = new Particles(Math.round(420 * Q.parts), mistMat, -3, .8, 7);              // spray / mist
  const allPts = [bubbleMat, mistMat, ambBub];

  /* droplets: elongated, glassy, oriented along their velocity */
  const DROPS = Math.round(260 * Math.max(.6, Q.parts));
  const dropGeo = new THREE.CapsuleGeometry(.5, 1.6, 3, 6); dropGeo.rotateZ(Math.PI / 2);     // long axis = X
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xdff1ff, roughness: .03, metalness: 0, transparent: true, opacity: .82, envMapIntensity: 2.6, clearcoat: 1 });
  const dropMesh = new THREE.InstancedMesh(dropGeo, dropMat, DROPS); dropMesh.frustumCulled = false; dropMesh.renderOrder = 8; dropMesh.count = DROPS; scene.add(dropMesh);
  const drops = Array.from({ length: DROPS }, () => ({ a: false, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1, life: 0 }));
  let dropI = 0; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _d = new THREE.Vector3(), _x = new THREE.Vector3(1, 0, 0);
  function spawnDrop(x, y, z, vx, vy, vz, s) { const d = drops[dropI]; dropI = (dropI + 1) % DROPS; d.a = true; d.p.set(x, y, z); d.v.set(vx, vy, vz); d.s = s; d.life = 6; }
  /* ripples on the sea surface */
  const rippleTex = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, w * .3, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.78, "rgba(235,248,255,.0)"); g.addColorStop(.88, "rgba(235,248,255,.95)"); g.addColorStop(.95, "rgba(235,248,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); }, false);
  const ripples = []; { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: rippleTex, transparent: true, depthWrite: false, opacity: 0, fog: false, blending: THREE.NormalBlending })); m.visible = false; m.renderOrder = 7; m.userData = { t: 0, life: 0, sp: 1, o: .6 }; scene.add(m); ripples.push(m); } }
  let rippleI = 0;
  function ripple(x, z, speed, life, o = .6, s0 = .05) { const m = ripples[rippleI]; rippleI = (rippleI + 1) % ripples.length; m.position.set(x, .012, z); m.userData = { t: 0, life, sp: speed, o, s0 }; m.visible = true; m.scale.setScalar(s0); }

  /* ------------------------------------------------------------ sea surface (seen from below as Snell's window, from above as ocean) */
  const surfMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: TIME, uSunDir: { value: SUN_DIR }, uFogColor: FOG.uColor, uFogDen: FOG.uDen, uUnderCol: { value: new THREE.Color(0x0b5f93) }, uAirFog: { value: AIR_FOG } },
    vertexShader: `varying vec3 vW; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uSunDir,uFogColor,uUnderCol,uAirFog; uniform float uFogDen; varying vec3 vW;
      float hgt(vec2 p){ return sin(p.x*.9+uTime*1.1)*.5+sin(p.y*1.3-uTime*.9)*.4+sin((p.x+p.y)*2.3+uTime*1.7)*.2+sin((p.x-p.y*.7)*4.1-uTime*2.3)*.1+sin((p.x*.37+p.y*.21)*.8+uTime*.4)*.9; }
      vec3 skyc(vec3 d){ float h=max(d.y,0.); vec3 c=mix(vec3(.82,.91,.96),vec3(.20,.47,.80),pow(h,.5)); float s=max(dot(d,normalize(uSunDir)),0.); c+=vec3(1.,.9,.72)*(pow(s,900.)*14.+pow(s,60.)*.9+pow(s,6.)*.18); return c; }
      void main(){ vec2 p=vW.xz; float e=.06,a=hgt(p+vec2(e,0.)),b=hgt(p+vec2(0.,e)),c=hgt(p); float amp=.032; vec3 n=normalize(vec3(-(a-c)/e*amp,1.,-(b-c)/e*amp));
        vec3 V=normalize(cameraPosition-vW); float dist=length(cameraPosition-vW); vec3 col; float alpha=1.;
        if(cameraPosition.y>0.){
          float fr=.02+.98*pow(1.-max(dot(n,V),0.),5.); vec3 rd=reflect(-V,n); rd.y=abs(rd.y);
          vec3 deep=mix(vec3(.015,.10,.19),vec3(.02,.20,.30),smoothstep(-.6,1.2,c)*.6);
          col=mix(deep,skyc(rd),fr); col+=pow(max(dot(rd,normalize(uSunDir)),0.),420.)*5.*vec3(1.,.93,.8);
          float cr=smoothstep(.55,1.,hgt(p*1.6+vec2(uTime*.3,0.))); col+=cr*.05*vec3(.6,.8,1.);
          col=mix(col,uAirFog,1.-exp(-dist*.0042)); alpha=mix(.74,1.,fr); alpha=mix(alpha,1.,smoothstep(40.,140.,dist));
        } else {
          vec3 d=-V; vec3 nn=-n; float eta=1.33; float cosi=-dot(d,nn); float k=1.-eta*eta*(1.-cosi*cosi); float win=smoothstep(.0,.07,k);
          vec3 rf=refract(d,nn,eta); vec3 sk=skyc(normalize(vec3(rf.x,abs(rf.y)+.02,rf.z)))*.95; if(k<=0.) sk=vec3(0.);
          vec3 tir=uUnderCol*.55; col=mix(tir,sk,win); float rim=smoothstep(.08,.0,k)*smoothstep(-.1,.0,k); col+=rim*vec3(.4,.8,1.)*.5;
          col=mix(col,uFogColor,1.-exp(-uFogDen*uFogDen*dist*dist)); alpha=1.;
        }
        gl_FragColor=vec4(col,alpha); }` });
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), surfMat); surface.rotation.x = -Math.PI / 2; surface.renderOrder = 2; scene.add(surface);

  /* ------------------------------------------------------------ the fish */
  function fishGeometry(o) {
    const { len = 1, H = .17, Wr = .5, tailLen = .3, tailH = .34, dorsal = .11, pect = .1 } = o;
    const seg = 28, rad = 14, pos = [], uv = [], idx = [];
    const ry = t => H * Math.pow(Math.max(Math.sin(Math.PI * Math.pow(clamp(t, 0, 1), .75)), 0), .8) * (.16 + .84 * sstep(.04, .36, t));
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, x = (t - .5) * len, h = ry(t), w = h * Wr;
      for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2, y = h * Math.cos(a) - h * .08 * Math.sin(a * .5 + .0), z = w * Math.sin(a); pos.push(x, y, z); uv.push(t * .9, clamp(.5 + y / (2 * H * 1.08), 0, 1)); }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const addTri = (p0, p1, p2, u, v) => { const b = pos.length / 3; pos.push(...p0, ...p1, ...p2); uv.push(u, v, u, v, u, v); idx.push(b, b + 1, b + 2); };
    const x0 = -len / 2, tl = tailLen, th = tailH;
    // tail (forked) — uv column .97 is the "fin" colour strip of the texture
    addTri([x0 + .02, .02, 0], [x0 - tl, th / 2, 0], [x0 - tl * .62, 0, 0], .97, .65);
    addTri([x0 + .02, -.02, 0], [x0 - tl * .62, 0, 0], [x0 - tl, -th / 2, 0], .97, .35);
    addTri([x0 + .02, .02, 0], [x0 + .02, -.02, 0], [x0 - tl * .62, 0, 0], .97, .5);
    // dorsal + pectorals + anal
    const X = t => (t - .5) * len;
    addTri([X(.34), ry(.34) * .92, 0], [X(.47), ry(.47) + dorsal, 0], [X(.6), ry(.6) * .93, 0], .97, .8);
    addTri([X(.2), ry(.2) * .8, 0], [X(.27), ry(.27) + dorsal * .35, 0], [X(.33), ry(.33) * .9, 0], .97, .75);
    addTri([X(.3), -ry(.3) * .9, 0], [X(.4), -ry(.4) - dorsal * .45, 0], [X(.47), -ry(.47) * .9, 0], .97, .3);
    for (const s of [-1, 1]) addTri([X(.7), -ry(.7) * .25, s * ry(.7) * Wr * .9], [X(.6), -ry(.62) * .9 - pect * .5, s * (ry(.7) * Wr + pect * .5)], [X(.66), -ry(.66) * .55, s * ry(.7) * Wr * .9], .97, .45);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function fishTexture(kind) {
    return canvasTex(512, 256, (c, w, h) => {
      const P = {
        sardine: { top: ["#173f5c", "#35718f"], mid: "#e3ebf0", belly: "#fafcfd", line: "rgba(30,70,100,.4)", fin: ["#7d9bab", "#c3d3dd"] },
        pompano: { top: ["#385f78", "#6f9bb0"], mid: "#e6d79d", belly: "#faf6e8", line: "rgba(120,90,30,.35)", fin: ["#e0be55", "#b08a2a"] },
        tuna: { top: ["#06182f", "#14406f"], mid: "#cfdbe3", belly: "#f3f6f8", line: "rgba(230,196,60,.9)", fin: ["#e3c33c", "#a78d1d"] },
        shark: { top: ["#0b222e", "#183846"], mid: "#27495a", belly: "#6c8794", line: "rgba(0,0,0,.2)", fin: ["#10303d", "#0a1f29"] }
      }[kind];
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, P.top[0]); g.addColorStop(.2, P.top[1]); g.addColorStop(.42, P.mid); g.addColorStop(.62, P.mid); g.addColorStop(.74, P.belly); g.addColorStop(1, P.belly);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.globalAlpha = .1; for (let y = 0; y < h; y += 9) for (let x = (y / 9 % 2) * 6; x < 470; x += 12) { c.beginPath(); c.arc(x, y, 6.5, 0, Math.PI); c.strokeStyle = "#000"; c.lineWidth = 1; c.stroke(); } c.globalAlpha = 1;
      c.strokeStyle = P.line; c.lineWidth = kind === "tuna" ? 5 : 3; c.beginPath(); c.moveTo(0, h * .5); c.bezierCurveTo(150, h * .47, 300, h * .5, 430, h * .52); c.stroke();
      c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(0, h * .42, 440, h * .05);
      // gill plate, eye
      c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 3; c.beginPath(); c.arc(392, h * .5, 56, -1.05, 1.05); c.stroke();
      c.fillStyle = "#07090c"; c.beginPath(); c.arc(424, h * .44, 8.5, 0, 6.3); c.fill(); c.strokeStyle = kind === "pompano" ? "#d9b648" : "#d8dde2"; c.lineWidth = 2.5; c.beginPath(); c.arc(424, h * .44, 11, 0, 6.3); c.stroke(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(421, h * .41, 2.4, 0, 6.3); c.fill();
      const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, P.fin[0]); f.addColorStop(1, P.fin[1]); c.fillStyle = f; c.fillRect(480, 0, 32, h);
    });
  }
  const swimU = { uT: TIME };
  function fishMaterial(kind, metal, rough) {
    const m = new THREE.MeshStandardMaterial({ map: fishTexture(kind), metalness: metal, roughness: rough, side: THREE.DoubleSide, envMapIntensity: .85 });
    m.onBeforeCompile = sh => { sh.uniforms.uT = swimU.uT;
      sh.vertexShader = "uniform float uT; attribute vec2 aSwim;\n" + sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed=position; float sx=clamp(.5-position.x,0.,1.5); float amp=(.02+sx*sx*.09); transformed.z+=sin(uT*aSwim.y+aSwim.x-position.x*7.)*amp; transformed.x*=1.0-abs(sin(uT*aSwim.y+aSwim.x))*.01*sx;`); };
    return m;
  }
  const fishSets = [];
  function fishSet(kind, geoOpts, count, scale, metal, rough) {
    const geo = fishGeometry(geoOpts), n = Math.max(1, Math.round(count)), sw = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { sw[i * 2] = R() * 6.28; sw[i * 2 + 1] = rnd(6, 10); }
    geo.setAttribute("aSwim", new THREE.InstancedBufferAttribute(sw, 2));
    const im = new THREE.InstancedMesh(geo, fishMaterial(kind, metal, rough), n); im.frustumCulled = false; im.count = n; scene.add(im);
    const set = { im, n, scale, f: Array.from({ length: n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(1, 0, 0), mode: 0, home: new THREE.Vector3(), rad: 3, w: 1, ph: R() * 6.28, join: rnd(1.2, 4), off: new THREE.Vector3(), sc: scale * rnd(.8, 1.25), alive: true, side: 1, spd: 5 })) };
    fishSets.push(set); return set;
  }
  const NS = Q.fish;
  const sardines = fishSet("sardine", { len: 1, H: .15, Wr: .42, tailLen: .3, tailH: .36, dorsal: .09 }, 120 * NS, .5, .32, .42);
  const pompano = fishSet("pompano", { len: 1, H: .27, Wr: .4, tailLen: .3, tailH: .44, dorsal: .16 }, 70 * NS, .72, .32, .42);
  const tuna = fishSet("tuna", { len: 1, H: .2, Wr: .52, tailLen: .34, tailH: .5, dorsal: .12 }, 12 * NS + 2, 1.7, .4, .36);
  const sharks = fishSet("shark", { len: 1, H: .15, Wr: .55, tailLen: .3, tailH: .65, dorsal: .22, pect: .2 }, 3, 11, .1, .7);
  // behaviours ----------------------------------------------------
  const crossers = []; // pool of sardine/pompano indices reused for fly-by schools
  sardines.f.forEach((f, i) => {
    const r = R();
    if (i < sardines.n * .22) { f.mode = 3; f.alive = false; crossers.push([sardines, i]); }                 // fly-by pool
    else if (r < .5) { f.mode = 1; f.off.set(rnd(-3.4, 3.4), rnd(-6.5, -.4), rnd(-2.4, 2.4)); f.p.set(rnd(-10, 10), rnd(-61, -56), rnd(-8, 2)); }   // follow the cards
    else { f.mode = 0; f.home.set(rnd(-16, 16), rnd(-58, -3), rnd(-14, 1)); f.rad = rnd(1.5, 5); f.w = rnd(.35, .8) * (R() < .5 ? -1 : 1); }
  });
  pompano.f.forEach((f, i) => {
    if (i < pompano.n * .18) { f.mode = 3; f.alive = false; crossers.push([pompano, i]); }
    else if (i % 2) { f.mode = 1; f.off.set(rnd(-3.8, 3.8), rnd(-7, -.6), rnd(-2.6, 2.6)); f.p.set(rnd(-10, 10), rnd(-61, -56), rnd(-8, 2)); }
    else { f.mode = 0; f.home.set(rnd(-15, 15), rnd(-56, -4), rnd(-13, 0)); f.rad = rnd(2, 5); f.w = rnd(.3, .7) * (R() < .5 ? -1 : 1); }
  });
  tuna.f.forEach((f, i) => { f.mode = 2; f.side = i % 2 ? 1 : -1; f.off.set(f.side * rnd(3.9, 6), rnd(-2.2, 1.4), rnd(-1.5, 2.2)); f.p.set(f.side * 12, rnd(-60, -55), rnd(-6, 0)); f.join = rnd(2.4, 4.8); f.ph = R() * 6; f.sc = 1.7 * rnd(.8, 1.3); });
  sharks.f.forEach((f, i) => { f.mode = 0; f.home.set(i === 0 ? -14 : 16, -34 + i * 14, -34 - i * 6); f.rad = 16; f.w = (i % 2 ? -1 : 1) * .06; f.sc = 11 * rnd(.9, 1.2); });
  const dummy = new THREE.Object3D(); dummy.rotation.order = "YZX";
  function orient(o, v, roll) { const l = Math.hypot(v.x, v.z); const yaw = l > .001 ? Math.atan2(-v.z, v.x) : 0; const pitch = Math.atan2(v.y, Math.max(l, .001)); o.rotation.set(roll || 0, yaw, pitch); }

  /* ------------------------------------------------------------ the two cards */
  const CW = 2.5, CH = 3.7, CD = .16;
  const CARD = { majorelle: null, gueliz: null };
  const cardGroup = new THREE.Group(); scene.add(cardGroup);
  const mirrorGroup = new THREE.Group(); mirrorGroup.visible = false; scene.add(mirrorGroup);
  const bodyGeo = (() => { const r = .3, w = CW / 2, h = CH / 2, s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    const g = new THREE.ExtrudeGeometry(s, { depth: CD, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 5, curveSegments: 18 }); g.translate(0, 0, -CD / 2); return g; })();
  const faceGeo = (() => { const r = .2, w = CW / 2 - .1, h = CH / 2 - .1, s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    const g = new THREE.ShapeGeometry(s, 16); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w) / (2 * w), (p.getY(i) + h) / (2 * h)); return g; })();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x1d46cf, metalness: .45, roughness: .22, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.5 });
  const hiddenTex = canvasTex(512, 760, (c, w, h) => { // content hidden underwater: lacquered blue only
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#2a58e6"); g.addColorStop(.5, "#173fb8"); g.addColorStop(1, "#0b2475"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.07)"; c.lineWidth = 2; for (let y = 30; y < h; y += 34) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * .03 + y * .05) * 7); c.stroke(); }
    const s = c.createRadialGradient(w * .3, h * .2, 10, w * .3, h * .2, w); s.addColorStop(0, "rgba(255,255,255,.18)"); s.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = s; c.fillRect(0, 0, w, h); });
  const faceMat = new THREE.MeshPhysicalMaterial({ map: hiddenTex, metalness: .15, roughness: .26, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.4 });
  const glossTex = canvasTex(128, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false);
  const images = {};
  const loadImg = src => new Promise(res => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  async function prepare() {
    const [a, b] = await Promise.all([loadImg(config.cardImages.majorelle), loadImg(config.cardImages.gueliz)]);
    images.majorelle = a; images.gueliz = b;
    try { await Promise.all([document.fonts.load('600 80px "Cormorant Garamond"'), document.fonts.load('500 30px Inter'), document.fonts.load('600 40px Cairo')]); } catch (e) {}
  }
  function track(c, s, x, y, sp) { const w = [...s].reduce((a, ch) => a + c.measureText(ch).width + sp, -sp); let cx = x - w / 2; c.textAlign = "left"; for (const ch of s) { c.fillText(ch, cx, y); cx += c.measureText(ch).width + sp; } }
  function contentTexture(id, sub) {
    const w = 768, h = 1136, img = images[id];
    return canvasTex(w, h, c => {
      const g = c.createLinearGradient(0, 0, w * .6, h); g.addColorStop(0, "#1f49d4"); g.addColorStop(.55, "#102f8f"); g.addColorStop(1, "#071b55"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.strokeRect(28, 28, w - 56, h - 56);
      const ax = 84, ay = 84, aw = w - 168, ah = 700, r = aw / 2;
      c.save(); c.beginPath(); c.moveTo(ax, ay + ah); c.lineTo(ax, ay + r); c.arc(ax + r, ay + r, r, Math.PI, 0); c.lineTo(ax + aw, ay + ah); c.closePath(); c.clip();
      if (img) { const k = Math.max(aw / img.width, ah / img.height); const iw = img.width * k, ih = img.height * k; const fy = id === "majorelle" ? .62 : .38; c.drawImage(img, ax + (aw - iw) / 2, ay + (ah - ih) * fy, iw, ih); } else { c.fillStyle = "#2c6bc4"; c.fillRect(ax, ay, aw, ah); }
      const sh = c.createLinearGradient(0, ay + ah * .55, 0, ay + ah); sh.addColorStop(0, "rgba(5,20,70,0)"); sh.addColorStop(1, "rgba(5,20,70,.55)"); c.fillStyle = sh; c.fillRect(ax, ay, aw, ah); c.restore();
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay + ah); c.lineTo(ax, ay + r); c.arc(ax + r, ay + r, r, Math.PI, 0); c.lineTo(ax + aw, ay + ah); c.closePath(); c.stroke();
      c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 1.5; const o = 14; c.beginPath(); c.moveTo(ax - o, ay + ah + o); c.lineTo(ax - o, ay + r); c.arc(ax + r, ay + r, r + o, Math.PI, 0); c.lineTo(ax + aw + o, ay + ah + o); c.stroke();
      c.fillStyle = "#fff"; c.font = '600 92px "Cormorant Garamond", Georgia, serif'; track(c, id.toUpperCase(), w / 2, 905, 15);
      c.fillStyle = "rgba(142,211,245,.9)"; c.fillRect(w / 2 - 44, 936, 88, 2);
      c.font = '600 27px Inter, Cairo, sans-serif'; c.fillStyle = "#a8d8f8"; const t = sub.toUpperCase(); if (/[\u0600-\u06FF]/.test(sub)) { c.textAlign = "center"; c.font = '600 34px Cairo, sans-serif'; c.fillText(sub, w / 2, 998); } else track(c, t, w / 2, 998, 6);
      c.fillStyle = "rgba(255,255,255,.55)"; c.font = '500 20px Inter, sans-serif'; track(c, "FISH HOUSE · AL AACHABE", w / 2, 1066, 5);
    });
  }
  function makeCard(id) {
    const g = new THREE.Group(); const body = new THREE.Mesh(bodyGeo, bodyMat);
    const fm = faceMat.clone();
    const face = new THREE.Mesh(faceGeo, fm); face.position.z = CD / 2 + .052;
    const cmat = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, roughness: .28, metalness: .05, emissive: 0xffffff, envMapIntensity: .8, depthWrite: false, emissiveIntensity: .5 });
    const content = new THREE.Mesh(faceGeo, cmat); content.position.z = CD / 2 + .056; content.renderOrder = 9;
    const gm = new THREE.MeshBasicMaterial({ map: glossTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const gloss = new THREE.Mesh(new THREE.PlaneGeometry(.9, CH * 1.3), gm); gloss.position.set(-CW, 0, CD / 2 + .06); gloss.rotation.z = .35; gloss.renderOrder = 10;
    const clip = new THREE.Mesh(new THREE.PlaneGeometry(CW - .2, CH - .2)); // not rendered; gloss is masked by scaling width via position only
    g.add(body, face, content, gloss); g.userData = { id, face, content, cmat, gloss, gm, hover: 0, rx: 0, ry: 0, pos: new THREE.Vector3(), emerged: false, topCrossed: false, botCrossed: false };
    cardGroup.add(g);
    // mirror (reflection on the sea) shares geometry and materials
    const mg = new THREE.Group(); mg.add(new THREE.Mesh(bodyGeo, bodyMat)); const mf = new THREE.Mesh(faceGeo, fm); mf.position.z = CD / 2 + .052; mg.add(mf);
    const mc = new THREE.Mesh(faceGeo, cmat); mc.position.z = CD / 2 + .056; mg.add(mc); mirrorGroup.add(mg); g.userData.mirror = mg;
    return g;
  }
  CARD.majorelle = makeCard("majorelle"); CARD.gueliz = makeCard("gueliz");
  const cardList = [CARD.majorelle, CARD.gueliz];
  const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: rippleTex, color: 0x7fb6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); burst.renderOrder = 11; scene.add(burst);

  async function buildContent() {
    const S = getStrings();
    for (const c of cardList) {
      const id = c.userData.id, sub = id === "majorelle" ? S.card_maj_sub : S.card_gue_sub;
      if (c.userData.cmat.map) c.userData.cmat.map.dispose();
      const tex = contentTexture(id, sub); c.userData.cmat.map = tex; c.userData.cmat.emissiveMap = tex; c.userData.cmat.needsUpdate = true;
    }
  }

  /* ------------------------------------------------------------ layout (landscape = side by side, portrait = stacked) */
  const L = { portrait: false, dist: 12, offs: [new THREE.Vector3(), new THREE.Vector3()], bboxH: CH, scale: 1, ycF: 3, camYF: 2 };
  function layout() {
    const fov = camera.fov * Math.PI / 180, t = Math.tan(fov / 2);
    L.portrait = ASPECT < .95;
    if (L.portrait) { L.scale = Math.min(.86, 1.9 * ASPECT + .1); const hh = CH * L.scale; L.offs[0].set(0, hh / 2 + .22, 0); L.offs[1].set(0, -hh / 2 - .22, 0); L.bboxH = 2 * hh + .44; const bw = CW * L.scale;
      L.dist = Math.max((L.bboxH / 2 + 1.35) / t, (bw / 2 + .5) / (t * ASPECT)); }
    else { L.scale = 1; L.offs[0].set(-CW / 2 - .5, 0, 0); L.offs[1].set(CW / 2 + .5, 0, 0); L.bboxH = CH; const bw = 2 * CW + 1;
      L.dist = Math.max((CH / 2 + 1.5) / t, (bw / 2 + .6) / (t * ASPECT)); }
    L.ycF = L.bboxH / 2 + .75; L.camYF = Math.max(L.ycF - .95, 1.1);
  }

  /* ------------------------------------------------------------ timeline (all deterministic from t) */
  const T0 = 1.5, VMAX = 9, TA = 3.2, Y0 = FLOOR_Y + 5.4;
  let tTop = 0, apexA = 0.9, pathY = null, TEND = 0;
  function buildPath() {
    const yTop = -L.bboxH / 2, D = yTop - Y0, Th = (D - VMAX * TA / 2) / VMAX; tTop = T0 + TA + Th;
    const Dapex = L.bboxH + .75 + apexA, a = VMAX * VMAX / (2 * Dapex), tApex = VMAX / a, lam = 1.35, om = 3.3;
    const apexY = L.ycF + apexA;
    const f = t => {
      if (t < T0) return Y0;
      if (t < T0 + TA) { const u = (t - T0) / TA; return Y0 + VMAX * TA * (u * u * u * (1 - u * .5)) * .5 * 1.0; }   // placeholder, replaced below
      if (t < tTop) return Y0 + VMAX * TA / 2 + VMAX * (t - T0 - TA);
      const s = t - tTop;
      if (s < tApex) return yTop + VMAX * s - .5 * a * s * s;
      const k = s - tApex; return L.ycF + (apexY - L.ycF) * Math.exp(-lam * k) * (Math.cos(om * k) + lam / om * Math.sin(om * k));
    };
    // ramp: smoothstep velocity so distance = VMAX*TA/2 exactly
    const ramp = u => VMAX * TA * (u * u * u - u * u * u * u * .5) ; // ∫ smoothstep-like (3u²-2u³)/... normalised below
    const rampNorm = ramp(1);
    const fy = t => { if (t >= T0 && t < T0 + TA) { const u = (t - T0) / TA; return Y0 + (VMAX * TA / 2) * (ramp(u) / rampNorm); } return f(t); };
    TEND = tTop + tApex + 3.2; pathY = { y: fy, tApex, vTop: VMAX, tSettle: tTop + tApex + 1.8 };
  }
  const state = { phase: "idle", t: 0, started: false, ready: false, diving: null, skipFlash: 0, lensT: 99, wasUnder: true, pointer: { x: 0, y: 0, in: false }, hover: null, cardAlpha: 0 };
  const camPos = new THREE.Vector3(0, FLOOR_Y + 6, 12), camLook = new THREE.Vector3(0, FLOOR_Y + 8, 0), camRoll = 0;
  const FINAL_Z = () => L.dist;

  function cardTargets(t) {
    const T = state.t = t; const yc = state.started ? pathY.y(T - 0) : Y0; const calm = sstep(tTop - .4, tTop + 2.4, T);
    const sw = 1 - calm, out = [];
    cardList.forEach((c, i) => {
      const u = c.userData, ph = i * 2.1, off = L.offs[i];
      const appear = state.started ? clamp((T) / 1.1, 0, 1) : 0, sc = L.scale * (appear < 1 ? easeOut(appear) * (1 + (1 - appear) * .0) : 1);
      const pop = appear < 1 ? 1 + Math.sin(appear * Math.PI) * .12 : 1;
      u.pos.set(off.x * (1 + sw * .0) + Math.sin(T * .75 + ph) * .55 * sw, yc + off.y + Math.sin(T * 1.3 + ph) * .1 * sw * 0 + Math.sin(T * 1.1 + ph) * .12 * sw, off.z + Math.cos(T * .6 + ph) * .5 * sw);
      u.rot = { x: Math.sin(T * .8 + ph) * .13 * sw, y: (Math.sin(T * .9 + ph) * .38 + (i ? -.12 : .12)) * sw, z: Math.sin(T * 1.2 + ph) * .09 * sw };
      u.sc = sc * pop;
    });
  }

  /* ------------------------------------------------------------ simulation helpers */
  const camTarget = new THREE.Vector3(), camDesired = new THREE.Vector3(), lookDesired = new THREE.Vector3(), tmp = new THREE.Vector3();
  const cardCenter = new THREE.Vector3(), cardVel = new THREE.Vector3(); let prevCenterY = Y0;
  function splashAt(x, z, power) {
    ripple(x, z, 7 * power, 1.9, .95, .4); ripple(x, z, 4.2 * power, 2.6, .7, .2); ripple(x, z, 2.2 * power, 3.4, .5, .1);
    const n = Math.round(110 * power * Q.parts); for (let i = 0; i < n; i++) { const a = R() * 6.28, sp = rnd(.8, 4.2) * power; spawnDrop(x + Math.cos(a) * .15, .05, z + Math.sin(a) * .15, Math.cos(a) * sp * .8, rnd(3, 9.5) * power, Math.sin(a) * sp * .8, rnd(.45, 1.15)); }
    for (let i = 0; i < 70 * Q.parts * power; i++) { const a = R() * 6.28, sp = rnd(.5, 3) * power; mist.spawn(x, .1, z, Math.cos(a) * sp, rnd(1, 5.5), Math.sin(a) * sp, rnd(.8, 1.9), rnd(.14, .36)); }
  }
  function shedFromCard(c, dt, k) { // water pouring off a card: along the bottom edge, the two sides, and leaking from the face
    const u = c.userData, s = u.sc, w = CW * s, h = CH * s; const m = c.matrixWorld;
    const emit = (lx, ly, vx, vy, vz, size) => { tmp.set(lx, ly, .08).applyMatrix4(m); if (tmp.y < .15) return; spawnDrop(tmp.x, tmp.y, tmp.z, vx, vy, vz, size); };
    let n = (rate => { const e = rate * dt; return Math.floor(e) + (Math.random() < e % 1 ? 1 : 0); });
    const rB = n(9 * k), rS = n(6 * k), rF = n(3 * k);
    for (let i = 0; i < rB; i++) emit(rr(-w / 2 + .15, w / 2 - .15) / s, -h / 2 / s - .02, rr(-.12, .12), rr(-.3, 0), rr(-.05, .08), rr(.55, 1.25));
    for (let i = 0; i < rS; i++) { const sd = R() < .5 ? -1 : 1; emit(sd * (w / 2 - .02) / s, rr(-h / 2 + .3, h / 2) / s, sd * rr(.05, .35), rr(-.2, .5), rr(-.05, .1), rr(.5, 1.0)); }
    for (let i = 0; i < rF; i++) emit(rr(-w / 2 + .2, w / 2 - .2) / s, rr(-h / 2, h / 2) / s, rr(-.08, .08), rr(-.1, .2), rr(.02, .25), rr(.45, .9));
  }
  function updateDrops(dt) {
    let any = false;
    for (let i = 0; i < DROPS; i++) {
      const d = drops[i];
      if (!d.a) { _m.makeScale(0, 0, 0); dropMesh.setMatrixAt(i, _m); continue; }
      any = true; d.v.y -= 9.8 * dt; d.v.multiplyScalar(1 - .08 * dt); d.p.addScaledVector(d.v, dt); d.life -= dt;
      if (d.p.y <= 0 || d.life <= 0) { if (d.p.y <= 0 && Math.random() < .55) ripple(d.p.x, d.p.z, rr(.9, 1.7), rr(1.3, 2), rr(.35, .55), .04); d.a = false; _m.makeScale(0, 0, 0); dropMesh.setMatrixAt(i, _m); continue; }
      const sp = d.v.length(); _d.copy(d.v).divideScalar(Math.max(sp, .001)); _q.setFromUnitVectors(_x, _d); const sz = .045 * d.s; _s.set(sz * (1 + Math.min(sp * .18, 2.4)), sz, sz);
      _m.compose(d.p, _q, _s); dropMesh.setMatrixAt(i, _m);
    }
    dropMesh.instanceMatrix.needsUpdate = true; dropMesh.visible = any;
  }
  function updateRipples(dt) { for (const m of ripples) { const u = m.userData; if (!m.visible) continue; u.t += dt; const k = u.t / u.life; if (k >= 1) { m.visible = false; continue; } m.scale.setScalar(u.s0 + u.sp * u.t); m.material.opacity = u.o * (1 - k) * (1 - k) * Math.min(1, u.t * 12); } }

  /* ------------------------------------------------------------ fish update */
  const cardPos = [new THREE.Vector3(), new THREE.Vector3()];
  function updateFish(dt, T) {
    const cy = cardCenter.y, vy = cardVel.y, surf = T > tTop - .3 && state.started;
    let crossT = state.crossT = (state.crossT || 0) + dt;
    if (state.started && !surf && crossT > .42 && crossers.length) { // fly-by schools crossing the view
      crossT = state.crossT = 0; const side = R() < .5 ? -1 : 1, n = Math.round(rnd(4, 8) * Math.max(.6, NS)), y0 = camPos.y + rnd(-4, 7), z0 = camPos.z - rnd(4, 15), sp = rnd(7, 13);
      let c = 0; for (const [set, i] of crossers) { const f = set.f[i]; if (f.alive) continue; f.alive = true; f.p.set(camPos.x - side * rnd(18, 22), y0 + rnd(-1.2, 1.2), z0 + rnd(-1.5, 1.5)); f.v.set(side * sp * rnd(.9, 1.1), rnd(-.4, .8), 0); f.sc = set.scale * rnd(.8, 1.2); if (++c >= n) break; }
    }
    for (const set of fishSets) {
      const im = set.im, sc = set.scale;
      for (let i = 0; i < set.n; i++) {
        const f = set.f[i]; let hidden = false;
        if (f.mode === 3) { // fly-by
          if (!f.alive) hidden = true; else { f.p.addScaledVector(f.v, dt); f.p.y += Math.sin(T * 3 + f.ph) * .01; if (Math.abs(f.p.x - camPos.x) > 26 || surf && f.p.y > -1) f.alive = false; orient(dummy, f.v, 0); }
        } else if (f.mode === 0) { // lazy schooling circles
          const a = T * f.w + f.ph * .15 + (set === sardines ? 0 : 1);
          const px = f.home.x + Math.cos(a) * f.rad, py = f.home.y + Math.sin(a * 1.7 + f.ph) * .5, pz = f.home.z + Math.sin(a) * f.rad * .55;
          f.v.set(-Math.sin(a) * f.rad * f.w, Math.cos(a * 1.7 + f.ph) * .4, Math.cos(a) * f.rad * .55 * f.w); if (set === sharks) f.v.multiplyScalar(1); f.p.set(px, Math.min(py, -1.5), pz); orient(dummy, f.v, Math.sin(a * 2) * .08);
        } else {
          const joined = T > f.join && state.started;
          if (!joined) { // idle shoal near the floor
            const a = T * .5 + f.ph; f.v.set(Math.cos(a) * 1.6, Math.sin(a * 2) * .2, -Math.sin(a) * 1.6); f.p.addScaledVector(f.v, dt); if (f.p.y < FLOOR_Y + 1.5) f.p.y = FLOOR_Y + 1.5; orient(dummy, f.v, 0);
          } else {
            const wob = T * 1.6 + f.ph;
            if (f.mode === 1) tmp.set(cardCenter.x + f.off.x + Math.sin(wob) * .6, Math.min(cardCenter.y + f.off.y, surf ? -1.6 - (f.ph % 1) * 2.4 : 1e9), cardCenter.z + f.off.z + Math.cos(wob * .8) * .6);
            else tmp.set(cardCenter.x + f.off.x + Math.sin(wob * .7) * .8, Math.min(cardCenter.y + f.off.y + Math.sin(wob) * 1.1, surf ? -2.2 : 1e9), cardCenter.z + f.off.z);
            const k = f.mode === 2 ? 2.4 : 3.1; f.v.x += (tmp.x - f.p.x) * k * dt; f.v.y += (tmp.y - f.p.y) * k * dt; f.v.z += (tmp.z - f.p.z) * k * dt;
            f.v.x += (cardVel.x * .02); f.v.y += (vy - f.v.y) * Math.min(1, dt * 1.6); f.v.multiplyScalar(1 - Math.min(1, 1.4 * dt));
            const max = (f.mode === 2 ? 11 : 13) + Math.abs(vy) * 0.4, sp = f.v.length(); if (sp > max) f.v.multiplyScalar(max / sp);
            f.p.addScaledVector(f.v, dt); if (f.p.y > -.8) { f.p.y = -.8; if (f.v.y > 0) f.v.y *= -.3; }
            orient(dummy, f.v.lengthSq() < .01 ? _x : f.v, Math.sin(wob * 2) * .1);
          }
        }
        if (hidden) { _m.makeScale(0, 0, 0); im.setMatrixAt(i, _m); continue; }
        dummy.position.copy(f.p); dummy.scale.setScalar(f.sc || sc); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    }
  }

  /* ------------------------------------------------------------ post-processing */
  const postMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tD: { value: rt.texture }, uTime: TIME, uUnder: { value: 1 }, uAsp: { value: 1 }, uFlash: { value: 0 }, uLens: { value: 0 }, uBlur: { value: .0016 }, uExp: { value: 1 }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D tD; uniform float uTime,uUnder,uAsp,uFlash,uLens,uBlur,uExp; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      void main(){ vec2 uv=vUv; uv+=uUnder*vec2(sin(uv.y*22.+uTime*1.7),cos(uv.x*19.+uTime*1.4))*.0016;
        vec2 off=vec2(0.); float lm=0.;
        if(uLens>.001){ for(int i=0;i<7;i++){ float fi=float(i); vec2 c=vec2(hash(vec2(fi,1.3)),hash(vec2(fi,7.1))*.9+.05); c.y-=(1.-uLens)*(.1+hash(vec2(fi,3.3))*.25); vec2 d=(uv-c)*vec2(uAsp,1.); float r=.03+hash(vec2(fi,9.9))*.05; float m=smoothstep(r,r*.55,length(d))*smoothstep(.0,.35,uLens); off+=-d*m*.32; lm+=m; } }
        uv+=off; vec2 cen=uv-.5; float rd=length(cen*vec2(uAsp,1.)); float bl=uBlur*smoothstep(.3,.95,rd);
        vec3 col=texture2D(tD,uv).rgb;
        if(bl>.0004){ vec3 acc=col; for(int i=0;i<8;i++){ float a=float(i)*.785398; vec2 o=vec2(cos(a),sin(a))*bl*vec2(1./uAsp,1.); acc+=texture2D(tD,uv+o).rgb; } col=acc/9.; }
        float ca=.0011*(.4+rd); col.r=mix(col.r,texture2D(tD,uv+cen*ca).r,.6); col.b=mix(col.b,texture2D(tD,uv-cen*ca).b,.6);
        col+=lm*.025; col*=uExp; col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14); col=pow(clamp(col,0.,1.),vec3(1./2.2));
        col*=1.-smoothstep(.5,1.2,rd)*.42; col+=(hash(uv*uRes+fract(uTime))-.5)*.018; col=mix(col,vec3(1.),uFlash); gl_FragColor=vec4(col,1.); }` });
  const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

  /* ------------------------------------------------------------ resize */
  function resize() {
    W = Math.max(1, root.clientWidth); H = Math.max(1, root.clientHeight); ASPECT = W / H;
    const pr = Math.min(devicePixelRatio || 1, Q.dprCap) * Q.scale;
    renderer.setPixelRatio(pr); renderer.setSize(W, H, false); rt.setSize(Math.floor(W * pr), Math.floor(H * pr));
    camera.aspect = ASPECT; camera.fov = ASPECT < .95 ? 52 : 50; camera.updateProjectionMatrix();
    postMat.uniforms.uAsp.value = ASPECT; postMat.uniforms.uRes.value.set(W * pr, H * pr);
    const sc = H * pr / (2 * Math.tan(camera.fov * Math.PI / 360)); allPts.forEach(m => m.uniforms.uScale.value = sc); snowMat.uniforms.uScale.value = sc;
    layout(); buildPath();
  }
  let rzT = 0; const onResize = () => { clearTimeout(rzT); rzT = setTimeout(() => { resize(); }, 120); };
  addEventListener("resize", onResize); addEventListener("orientationchange", onResize);
  resize();

  /* ------------------------------------------------------------ hit areas + hover */
  const proj = new THREE.Vector3();
  function layoutHits() {
    cardList.forEach(c => {
      const u = c.userData, el = hitEls[u.id]; const hs = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [a, b] of hs) { proj.set(a * CW / 2, b * CH / 2, CD / 2 + .1).applyMatrix4(c.matrixWorld).project(camera); const sx = (proj.x * .5 + .5) * W, sy = (-proj.y * .5 + .5) * H; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
      u.rect = { x0, y0, x1, y1 };
      el.style.width = Math.max(10, x1 - x0) + "px"; el.style.height = Math.max(10, y1 - y0) + "px"; el.style.transform = `translate(${x0}px,${y0}px)`;
    });
  }
  function pointerMove(e) {
    const r = root.getBoundingClientRect(); state.pointer.x = e.clientX - r.left; state.pointer.y = e.clientY - r.top; state.pointer.in = true;
    state.hover = null; if (!state.ready) return;
    for (const c of cardList) { const q = c.userData.rect; if (q && state.pointer.x >= q.x0 && state.pointer.x <= q.x1 && state.pointer.y >= q.y0 && state.pointer.y <= q.y1) state.hover = c; }
  }
  root.addEventListener("pointermove", pointerMove); root.addEventListener("pointerdown", pointerMove);
  root.addEventListener("pointerleave", () => { state.pointer.in = false; state.hover = null; });

  /* ------------------------------------------------------------ main loop */
  let raf = 0, last = performance.now(), frames = 0, acc = 0, adapt = 0, disposed = false, frameCount = 0;
  const clock = { dt: 0 };
  function frame(now) {
    if (disposed) return; raf = requestAnimationFrame(frame);
    let dt = fixedDt || Math.min((now - last) / 1000, .05); last = now; clock.dt = dt; frameCount++;
    // adaptive quality
    if (!fixedDt) { acc += dt; frames++; if (frames >= 50) { const avg = acc / frames; acc = 0; frames = 0; if (avg > .034 && Q.scale > .6 && adapt < 4) { Q.scale = Math.max(.6, Q.scale - .1); adapt++; resize(); } } }
    step(dt); render();
  }
  function step(dt) {
    let T = state.t;
    if (state.started && !state.frozen) T += dt;
    if (state.skipFlash > 0 && state.skipTo !== undefined) { /* handled in skip() */ }
    TIME.value += dt; const Tn = TIME.value;
    cardTargets(T);
    // card transforms
    cardList.forEach((c, i) => {
      const u = c.userData; const hv = state.hover === c ? 1 : 0; u.hover = lerp(u.hover, hv * (state.ready ? 1 : 0), 1 - Math.exp(-dt * 7));
      let tx = 0, ty = 0; if (state.ready && state.pointer.in && u.rect) { const cx = (u.rect.x0 + u.rect.x1) / 2, cy = (u.rect.y0 + u.rect.y1) / 2; tx = clamp((state.pointer.x - cx) / ((u.rect.x1 - u.rect.x0) / 2 + 1), -1, 1); ty = clamp((state.pointer.y - cy) / ((u.rect.y1 - u.rect.y0) / 2 + 1), -1, 1); }
      u.rx = lerp(u.rx, -ty * .26 * u.hover, 1 - Math.exp(-dt * 8)); u.ry = lerp(u.ry, tx * .36 * u.hover, 1 - Math.exp(-dt * 8));
      const bob = state.ready ? Math.sin(Tn * 1.3 + i * 2) * .07 : 0, vis = state.started || state.phase === "ready";
      c.visible = vis && (u.sc > .01);
      c.position.copy(u.pos); c.position.y += bob + u.hover * .12; c.position.z += u.hover * .35;
      c.rotation.set(u.rot.x + u.rx, u.rot.y + u.ry, u.rot.z); c.scale.setScalar(u.sc * (1 + u.hover * .035));
      c.updateMatrixWorld(true);
      const gm = u.gm; gm.opacity = u.hover * .55; u.gloss.position.x = lerp(-CW * .8, CW * .8, (Tn * .9 + i) % 1) * (u.hover > .01 ? 1 : 0);
      // mirror
      const mg = u.mirror; mg.position.set(c.position.x, -c.position.y, c.position.z); mg.rotation.set(-c.rotation.x, c.rotation.y, -c.rotation.z); mg.scale.set(c.scale.x, -c.scale.y, c.scale.z); mg.visible = c.visible;
      u.sheen = 0;
    });
    // path-derived centre/velocity
    const yc = state.started ? pathY.y(T) : Y0; cardCenter.set(0, yc, 0); cardVel.set(0, (yc - prevCenterY) / Math.max(dt, 1e-4), 0); if (dt > 0) prevCenterY = yc;
    if (Math.abs(cardVel.y) > 60) cardVel.y = 0;
    // content fade (only after the cards settle)
    const reveal = state.started ? sstep(pathY.tSettle - .1, pathY.tSettle + 1.3, T) : 0;
    cardList.forEach(c => { c.userData.cmat.opacity = reveal; });
    if (state.started && reveal > .98 && !state.ready) setReady();
    if (state.started && reveal < .98 && !state.ready && T > pathY.tSettle - 2.2) onSkipAvailable && onSkipAvailable(false);
    // splash events
    cardList.forEach((c, i) => {
      const u = c.userData, s = u.sc, topY = u.pos.y + (L.portrait ? (i === 0 ? CH * s / 2 : -CH * s / 2 + 0) : CH * s / 2);
      // leading (highest) edge of each card
      const edgeTop = c.position.y + CH * s / 2, edgeBot = c.position.y - CH * s / 2;
      if (state.started) {
        if (!u.topCrossed && edgeTop > 0) { u.topCrossed = true; if (T - tTop < 2.5 || !state.skipped) splashAt(c.position.x, c.position.z, L.portrait && i === 1 ? .8 : 1.15); if (!state.skipped) { state.flashPulse = .0; } }
        if (!u.botCrossed && edgeBot > 0) { u.botCrossed = true; u.exitT = T; if (!state.skipped) splashAt(c.position.x, c.position.z, .7); }
        if (u.topCrossed && c.position.y - CH * s / 2 < 2.2 && edgeBot < 1.2 && !u.botCrossed) { /* still half submerged: sheet of water */ }
      }
    });
    // continuous water off the cards once they are out (heavy at first, then a steady, subtle drip forever)
    if (state.started) cardList.forEach(c => { const u = c.userData; if (u.botCrossed || (u.topCrossed && c.position.y - CH * u.sc / 2 < 1.5)) { const since = T - (u.exitT ?? T); const k = (u.botCrossed ? .55 + 3.4 * Math.exp(-since * 1.1) : 1.6) * (c.visible ? 1 : 0); shedFromCard(c, dt, k); } });
    // bubbles from the cards while underwater
    const under = camPos.y < 0;
    if (state.started && under) cardList.forEach(c => { const u = c.userData; const nb = Math.round(rr(0, 120 * dt * 1) * Q.parts) + (Math.random() < 120 * dt % 1 ? 1 : 0); for (let i = 0; i < nb; i++) { const lx = rr(-CW / 2, CW / 2) * u.sc, ly = rr(-CH / 2, -CH / 2 + .6) * u.sc; trailBub.spawn(c.position.x + lx, c.position.y + ly, c.position.z + rr(-.3, .3), rr(-.25, .25), rr(.3, 1.1), rr(-.25, .25), rr(1.6, 3.6), rr(.04, .17)); } });
    // appear burst
    if (state.started && T < 1.6) { burst.position.set(0, Y0, 0); burst.scale.setScalar(.5 + T * 7); burst.material.opacity = (1 - T / 1.6) * .9; if (T < .25 && !state.burstDone) { state.burstDone = true; for (let i = 0; i < 160 * Q.parts; i++) { const a = R() * 6.28, b = (R() - .5) * 3; trailBub.spawn(Math.cos(a) * .6 * R(), Y0 + (R() - .5) * 3, Math.sin(a) * .6 * R(), Math.cos(a) * rnd(.4, 2.2), rnd(0, 1.6), Math.sin(a) * rnd(.4, 2.2) * .4, rnd(2, 4), rnd(.05, .2)); } } } else burst.material.opacity = 0;
    trailBub.update(dt, 1.2); mist.update(dt); updateDrops(dt); updateRipples(dt);
    // ambient bubbles
    { const p = ambBubPts.p, b = ambBubPts.base; for (let i = 0; i < ambBubPts.N; i++) { p[i * 3 + 1] = b[i * 3 + 1] + (Tn * (.4 + (i % 7) * .1)); const range = 80; p[i * 3 + 1] = ((p[i * 3 + 1] + 70) % range) - 70; p[i * 3] = b[i * 3] + Math.sin(Tn * .9 + i) * .25; } ambBubPts.m.geometry.attributes.position.needsUpdate = true; ambBubPts.m.visible = under; }
    updateFish(dt, T);
    // -------- camera rig
    const calm = sstep(tTop - .2, tTop + 2.6, T), follow = state.started ? 1 - calm : 0;
    const idleDrift = Math.sin(Tn * .18) * 1.6;
    const startBlend = state.started ? sstep(0, 1.4, T) : 0;
    // desired pose
    const dz = L.dist * (state.started ? 1 : 1.05), lowAng = -2.4 * Math.min(1, 1.4 - T * .06);
    camDesired.set(
      lerp(idleDrift, Math.sin(T * .33) * 1.9 + Math.sin(T * .91) * .25, startBlend) * (1 - calm) + 0 * calm,
      lerp(Y0 - 1.2, yc + lowAng + Math.sin(T * .5) * .3, startBlend) * (1 - calm) + L.camYF * calm,
      dz + Math.sin(T * .27) * 1.2 * follow);
    camDesired.y = state.started ? (calm < 1 ? lerp(yc + lowAng + Math.sin(T * .5) * .3, L.camYF, calm) : L.camYF) : Y0 - 1.2;
    lookDesired.set(camDesired.x * .15, state.started ? lerp(yc + .8 + clamp(cardVel.y * .1, 0, 1.4), L.ycF - .35, calm) : Y0 + 1.4, 0);
    const kc = state.started ? (calm < 1 ? 3.0 : 3.6) : 1.2, a = fixedDt ? 1 - Math.exp(-dt * kc) : 1 - Math.exp(-dt * kc);
    if (state.diving) { // dive into the chosen card
      const d = state.diving; d.t = Math.min(1, d.t + dt / .62); const e = ease(d.t), c = CARD[d.id]; tmp.copy(c.position); camPos.lerpVectors(d.from, tmp.set(tmp.x, tmp.y, tmp.z + 1.8), e); camLook.lerpVectors(d.lookFrom, c.position, e); camera.fov = lerp(d.fov0, 30, e); camera.updateProjectionMatrix();
      state.flashPulse = Math.max(state.flashPulse || 0, sstep(.6, 1, d.t)); }
    else { camPos.x += (camDesired.x - camPos.x) * a; camPos.y += (camDesired.y - camPos.y) * a; camPos.z += (camDesired.z - camPos.z) * a; camLook.x += (lookDesired.x - camLook.x) * a; camLook.y += (lookDesired.y - camLook.y) * a; camLook.z += (lookDesired.z - camLook.z) * a;
      const fovT = (ASPECT < .95 ? 52 : 50) + clamp(Math.abs(cardVel.y) * .7, 0, 7) * (state.started ? 1 : 0) * (1 - calm); camera.fov += (fovT - camera.fov) * (1 - Math.exp(-dt * 3)); camera.updateProjectionMatrix(); }
    camera.position.copy(camPos);
    const shake = state.started ? .0016 + clamp(Math.abs(cardVel.y) * .00028, 0, .0035) * (1 - calm) : .0007;
    camera.up.set(0, 1, 0); camera.lookAt(camLook);
    camera.rotation.z += Math.sin(Tn * 1.9) * shake * 2 + Math.sin(T * .4) * .012 * follow; camera.rotation.x += Math.sin(Tn * 2.3 + 1) * shake; camera.rotation.y += Math.cos(Tn * 2.1) * shake;
    // -------- medium (water <-> air)
    const camUnder = camPos.y < .02, depth = clamp(-camPos.y / 62, 0, 1);
    if (camUnder !== state.wasUnder) { state.wasUnder = camUnder; if (!camUnder) { onSurfaceExit(); } }
    const fogC = camUnder ? UNDER_DEEP.clone().lerp(UNDER_SHALLOW, Math.pow(1 - depth, 1.6)) : AIR_FOG;
    FOG.uColor.value.copy(fogC); scene.fog.color.copy(fogC); scene.background = fogC; FOG.uDen.value = scene.fog.density = camUnder ? lerp(.017, .042, depth) : .0036;
    postMat.uniforms.uUnder.value = camUnder ? 1 : 0; postMat.uniforms.uExp.value = camUnder ? lerp(1.35, .9, depth) : 1.02;
    postMat.uniforms.uBlur.value = camUnder ? .0022 : .0013;
    scene.environment = camUnder ? envUnder : envAir; skyDome.visible = !camUnder; skyDome.position.copy(camPos);
    hemi.intensity = camUnder ? lerp(.9, .4, depth) : .55; waterLight.intensity = camUnder ? lerp(2.2, .5, depth) : 0; sunLight.intensity = camUnder ? 0 : 3.4;
    hemi.color.set(camUnder ? 0x4aa5e0 : 0xbfdcf5); hemi.groundColor.set(camUnder ? 0x041a33 : 0x3a6a8a);
    cardGlow.intensity = camUnder && state.started ? 14 : 0; cardGlow.position.set(cardCenter.x, cardCenter.y, 3.2);
    floorMat.uniforms.uLight.value = lerp(1.1, .45, depth); floor.visible = camUnder; mirrorGroup.visible = !camUnder;
    rays.forEach(r => { const d = r.userData; r.visible = camUnder; r.position.x = d.x + Math.sin(Tn * .15 + d.ph) * 1.8 + camPos.x * .2; r.position.y = -29; r.position.z = d.z; r.rotation.y = Math.atan2(camPos.x - r.position.x, camPos.z - r.position.z); r.rotation.z = .2 + Math.sin(Tn * .1 + d.ph) * .06; r.material.opacity = d.o * (.5 + .5 * Math.sin(Tn * .6 + d.ph)) * (.35 + .9 * (1 - depth)); });
    snowMat.uniforms.uCam.value.copy(camPos); snowMat.uniforms.uVis.value = camUnder ? 1 : 0;
    // lens water + flash
    state.lensT += dt; postMat.uniforms.uLens.value = Math.max(0, 1 - state.lensT / 2.6);
    const fl = Math.max(state.flashPulse || 0, state.skipFlash || 0); state.flashPulse = Math.max(0, (state.flashPulse || 0) - dt * 1.8); postMat.uniforms.uFlash.value = clamp(fl, 0, 1) * 1; if (state.skipFlash > 0 && !state.skipUp) state.skipFlash = Math.max(0, state.skipFlash - dt * 3);
    if (state.started && !state.ready && state.skipUp) { /* fade-up handled in skip() */ }
    if (state.started) state.t = T;
    window.__fhState = { t: +T.toFixed(2), tTop: +tTop.toFixed(2), under: camUnder, ready: state.ready, camY: +camPos.y.toFixed(2), frame: frameCount };
    if (state.ready || T > pathY.tSettle - .5) layoutHits();
  }
  function onSurfaceExit() { state.lensT = 0; state.flashPulse = Math.max(state.flashPulse || 0, .55); for (let i = 0; i < 80 * Q.parts; i++) mist.spawn(camPos.x + rr(-3, 3), 0.2 + rr(0, 1.2), camPos.z - rr(1, 6), rr(-1, 1), rr(.5, 3), rr(-1, 1), rr(.7, 1.6), rr(.1, .25)); }
  function setReady() { state.ready = true; state.phase = "ready"; onReady && onReady(); onSkipAvailable && onSkipAvailable(false); layoutHits(); }
  function render() {
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  }

  /* ------------------------------------------------------------ controller */
  await prepare(); await buildContent();
  // idle frame so the language screen sits on a real underwater view
  step(0); render();
  raf = requestAnimationFrame(t0 => { last = t0; frame(t0); });
  const api = {
    start({ skipJourney = false, scrub = null } = {}) {
      if (state.started) return; state.started = true; state.phase = "playing"; state.t = 0; onSkipAvailable && onSkipAvailable(true);
      if (skipJourney) api.skip(true);
      if (scrub != null) { const s = parseFloat(scrub); if (!isNaN(s)) { state.t = s; if (s > 0) { api.fastForward(s); } } }
    },
    fastForward(s) { // QA / skip: simulate quickly so particles & fish are in a believable state
      const n = Math.ceil(s / (1 / 30)); state.skipped = false; for (let i = 0; i < n; i++) { const keep = state.t; step(1 / 30); } },
    skip(instant) {
      if (state.ready || !state.started) return; state.skipped = true; onSkipAvailable && onSkipAvailable(false);
      const target = pathY.tSettle + 1.5, from = state.t;
      state.skipFlash = 1; const jump = () => { // warm-up simulation lets the final scene (drips, ripples) be populated naturally
        cardList.forEach(c => { c.userData.topCrossed = true; c.userData.botCrossed = true; c.userData.exitT = target - 1; });
        state.t = target; camPos.set(0, L.camYF, L.dist); camLook.set(0, L.ycF - .35, 0); state.wasUnder = false; state.lensT = 99; onReadyKick(); };
      setTimeout(jump, instant ? 0 : 260);
    },
    setLang() { buildContent(); },
    diveTo(id) { if (state.diving) return; state.diving = { id, t: 0, from: camPos.clone(), lookFrom: camLook.clone(), fov0: camera.fov }; },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); removeEventListener("resize", onResize); removeEventListener("orientationchange", onResize);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); } });
      rt.dispose(); pmrem.dispose(); envUnder.dispose(); envAir.dispose(); renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss();
    }
  };
  function onReadyKick() { for (let i = 0; i < 40; i++) step(1 / 30); }
  return api;
}
