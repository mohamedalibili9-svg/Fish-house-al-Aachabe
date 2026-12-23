import * as THREE from "three";
/* FISH HOUSE AL AACHABE — real-time 3D sea life (Three.js ES module).
   Every creature is a displaced 3D mesh built from YOUR uploaded photo: colour = the photo itself,
   geometry = per-pixel depth estimated from that photo (MiDaS), lit with PBR + bump + fog.
   The Kraken and the tentacles holding the reservation panel use the painted pixels of your Kraken image. */
if(!matchMedia("(prefers-reduced-motion:reduce)").matches){
const T3=THREE,A="creatures/";
const cv=document.getElementById("gl3d");let R;
try{R=new T3.WebGLRenderer({canvas:cv,alpha:true,antialias:false,powerPreference:"default"})}catch(e){R=null}
if(R){
R.setClearColor(0,0);R.outputColorSpace=T3.SRGBColorSpace;
let vw=innerWidth,vh=innerHeight,small=vw<=820,DCAM=900;
const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(50,1,10,16000);
function size(){vw=innerWidth;vh=innerHeight;small=vw<=820;R.setPixelRatio(small?1:Math.min(1.25,devicePixelRatio||1));R.setSize(vw,vh,false);cam.aspect=vw/vh;DCAM=(vh/2)/Math.tan(25*Math.PI/180);cam.position.set(0,0,DCAM);cam.updateProjectionMatrix()}
size();addEventListener("resize",size);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const sun=new T3.DirectionalLight(0xdff6ff,2.6);sun.position.set(-500,900,700);scene.add(sun);
const hemi=new T3.HemisphereLight(0x8fdcff,0x06203a,1);scene.add(hemi);
const rim=new T3.DirectionalLight(0x4a90e8,.8);rim.position.set(700,-200,300);scene.add(rim);
scene.fog=new T3.FogExp2(0x0a5f80,.00022);
const TU={value:0},loader=new T3.TextureLoader(),maxA=small?2:4;
function tex(n,srgb){const t=loader.load(A+n+".webp");if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=maxA;return t}
/* photo -> relief mesh. ax = axis along the animal (wave runs head->tail), dir = sway direction */
function relief(name,w,h,o){o=o||{};const seg=small?56:96,g=new T3.PlaneGeometry(1,h/w,seg,Math.max(8,Math.round(seg*h/w))),map=tex(name+"_c",true),dep=tex(name+"_d",false);
 const m=new T3.MeshStandardMaterial({map:map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:o.em==null?.4:o.em,displacementMap:dep,displacementScale:o.ds||.2,displacementBias:-(o.ds||.2)*.5,bumpMap:dep,bumpScale:o.bump||4,roughness:o.rough||.55,metalness:o.met||.08,transparent:true,alphaTest:.03,side:T3.DoubleSide,depthWrite:true});
 if(o.wave){const q=o.wave,ax=q.ax||[1,0,0],dr=q.dir||[0,1,0];
  m.onBeforeCompile=s=>{s.uniforms.uT=TU;s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uT;")
   .replace("#include <displacementmap_vertex>","#include <displacementmap_vertex>\nfloat al=dot(transformed,vec3("+ax.map(v=>v.toFixed(2)).join(",")+"));float mk=smoothstep("+q.s0.toFixed(2)+","+q.s1.toFixed(2)+",al);transformed+=vec3("+dr.map(v=>v.toFixed(2)).join(",")+")*sin(al*"+q.k.toFixed(2)+"-uT*"+q.sp.toFixed(2)+"+"+(q.ph||0).toFixed(2)+")*"+q.amp.toFixed(3)+"*mk;")};
  m.customProgramCacheKey=()=>"w"+name}
 const mesh=new T3.Mesh(g,m);return{mesh:mesh,mat:m}}
const WS={amp:.035,k:12,sp:8,s0:-.05,s1:.5};
const SP={
 school:{w:1200,h:799,ds:.22,wave:Object.assign({},WS,{amp:.02,k:9,sp:3.5}),px:620},
 jelly:{w:700,h:757,ds:.14,em:.6,rough:.25,wave:{ax:[0,-1,0],dir:[1,0,0],s0:-.1,s1:.5,k:10,sp:3.2,amp:.035},px:270},
 turtle:{w:1024,h:861,ds:.16,wave:Object.assign({},WS,{amp:.012,k:6,sp:2.4}),px:340,tilt:.9},
 shark:{w:828,h:557,ds:.14,em:.8,wave:Object.assign({},WS,{amp:.03,k:8,sp:3}),px:620,tilt:.3},
 orca:{w:1200,h:753,ds:.18,wave:Object.assign({},WS,{amp:.02,k:7,sp:2.6}),px:600,tilt:.25},
 tuna:{w:1039,h:283,ds:.3,wave:Object.assign({},WS,{amp:.05,k:14,sp:9}),px:440,tilt:.3}};
const Z=[["school",.07,.21],["jelly",.16,.31],["turtle",.31,.43],["shark",.43,.57],["orca",.57,.72],["tuna",.72,.83]];
const cr3=new T3.Group();scene.add(cr3);
const items=Z.map((z,i)=>{const s=SP[z[0]],r=relief(z[0],s.w,s.h,s),g=new T3.Group();g.add(r.mesh);g.visible=false;cr3.add(g);
 return{root:g,mat:r.mat,s:z[1],e:z[2],w:s.px,tilt:s.tilt||.2,x:0,y:0,dir:-1,init:false,ph:i*1.7}});
/* ---------- KRAKEN: your painting, extruded by its depth map, warped with a seamless 24 s loop ---------- */
const KW=1920,KH=1080,KL=24,kk=new T3.Group(),ksc=small?56:112;
const kmap=tex("kraken_c",true),kdep=tex("kraken_d",false),
kmat=new T3.MeshStandardMaterial({map:kmap,emissiveMap:kmap,emissive:0xffffff,emissiveIntensity:.5,displacementMap:kdep,displacementScale:.35,displacementBias:-.17,bumpMap:kdep,bumpScale:5,roughness:.8,metalness:0,transparent:true,fog:false});
kmat.onBeforeCompile=s=>{s.uniforms.uT=TU;s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uT;").replace("#include <displacementmap_vertex>","#include <displacementmap_vertex>\nvec2 p=position.xy;float W=6.2831853/"+KL.toFixed(1)+";float r=length((p-vec2(.075,.107))*vec2(1.,1.78));float w=smoothstep(.2,.7,r);float an=atan(p.y-.107,p.x-.075);"+
 "transformed.x+=w*.022*(sin(p.y*10.+an*2.-uT*W)*.55+sin(p.y*19.-uT*W*2.+an*3.+1.7)*.3);transformed.y+=w*.022*(sin(p.x*9.-uT*W+1.3)*.55+sin(p.x*17.+uT*W*2.+an*2.)*.3);transformed.z+=w*.03*sin(p.x*5.+p.y*4.-uT*W*3.);")};
kmat.customProgramCacheKey=()=>"kr";
const _kb=kmat.onBeforeCompile;kmat.onBeforeCompile=sh=>{_kb(sh);sh.fragmentShader=sh.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.a*=smoothstep(0.,.14,vMapUv.x)*smoothstep(1.,.86,vMapUv.x)*smoothstep(0.,.2,vMapUv.y)*smoothstep(1.,.8,vMapUv.y);")};
const kmesh=new T3.Mesh(new T3.PlaneGeometry(1,KH/KW,ksc,Math.round(ksc*KH/KW)),kmat);kk.add(kmesh);
function glowSprite(){const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,246,206,1)");g.addColorStop(.18,"rgba(255,176,66,.9)");g.addColorStop(.5,"rgba(255,90,10,.3)");g.addColorStop(1,"rgba(255,60,0,0)");x.fillStyle=g;x.fillRect(0,0,128,128);
 const s=new T3.Sprite(new T3.SpriteMaterial({map:new T3.CanvasTexture(c),blending:T3.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,fog:false}));s.renderOrder=9;return s}
const eyes=[[.552,.296],[.646,.356]].map(p=>{const s=glowSprite();s.position.set(p[0]-.5,(.5-p[1])*KH/KW,.1);s.scale.set(.05,.05,1);kk.add(s);return s});
kk.visible=false;scene.add(kk);
/* ---------- tentacles that hold the reservation panel: real painted tentacles, 3D-relief, swaying ---------- */
const hold=new T3.Group();scene.add(hold);
const TM={A:[571,524],B:[661,321]},tents=[];
function mkT(k,wave){const r=relief("t_"+k,TM[k][0],TM[k][1],{ds:.22,em:.75,bump:6,wave:wave});r.mat.fog=false;const g=new T3.Group();g.add(r.mesh);hold.add(g);return g}
const holdDefs=[["B",{ax:[1,0,0],dir:[0,1,0],s0:-.1,s1:.5,k:7,sp:2.1,amp:.03}],["B",{ax:[-1,0,0],dir:[0,1,0],s0:-.1,s1:.5,k:6,sp:1.7,amp:.03,ph:2}],["A",{ax:[0,1,0],dir:[1,0,0],s0:-.2,s1:.5,k:8,sp:2.4,amp:.03}],["A",{ax:[0,1,0],dir:[1,0,0],s0:-.2,s1:.5,k:7,sp:2,amp:.03,ph:1.3}]];
holdDefs.forEach(d=>tents.push(mkT(d[0],d[1])));
const panel=document.querySelector("#reserve .res>div:last-child"),leftCol=document.querySelector("#reserve .res>div:first-child");
function holdUpdate(){if(!panel){hold.visible=false;return false}const p=panel.getBoundingClientRect();if(p.bottom<-300||p.top>vh+300){hold.visible=false;return false}hold.visible=true;
 const g=ss(.05,.8,(vh-p.top+60)/(vh*.95)),cx=(p.left+p.right)/2-vw/2,cyT=vh/2-p.top,cyB=vh/2-p.bottom,pw=p.width,ph=p.height,mob=vw<=820,
 put=(i,x,y,w,flip,rot,k)=>{const t=tents[i],h=w*TM[t.children[0]?"A":"A"][0]*0+w*(i<2?TM.B[1]/TM.B[0]:TM.A[1]/TM.A[0]);t.visible=true;t.position.set(x,y,-30);t.scale.set(w*(flip?-1:1),w,w);t.rotation.z=rot;t.children[0].material.opacity=clamp(g*1.6-k*.2,0,1)};
 if(!mob){put(0,cx+pw*.1,cyB+30,pw*1.25,false,0,0);put(1,cx-pw*.05,cyT-26,pw*1.2,true,Math.PI,1);put(2,cx+pw/2+30,cyB+ph*.3,Math.min(560,ph*.75),false,0,2);put(3,cx-pw/2-30,cyB+ph*.12,Math.min(420,ph*.5),true,0,3)}
 else{put(0,cx+pw*.12,cyB+16,pw*1.15,false,0,0);put(1,cx-pw*.1,cyT-12,pw*1.1,true,Math.PI,1);put(2,cx+pw/2+4,cyB+ph*.2,Math.min(220,ph*.3),false,0,2);tents[3].visible=false}
 return true}
let px=vw*.6,py=vh*.4,hasPtr=false,ts=0,last=performance.now(),lastR=0,vis=true,cl=false;
addEventListener("pointermove",e=>{if(e.pointerType==="mouse"){px=e.clientX;py=e.clientY;hasPtr=true}},{passive:true});
document.addEventListener("visibilitychange",()=>{vis=!document.hidden});
const fogC=[[0,[10,95,128]],[.25,[8,70,105]],[.5,[5,45,80]],[.75,[3,22,50]],[1,[1,6,18]]];
function fogCol(t){for(let i=1;i<5;i++)if(t<=fogC[i][0]){const a=fogC[i-1],b=fogC[i],k=(t-a[0])/(b[0]-a[0]);return new T3.Color((a[1][0]+(b[1][0]-a[1][0])*k)/255,(a[1][1]+(b[1][1]-a[1][1])*k)/255,(a[1][2]+(b[1][2]-a[1][2])*k)/255)}return new T3.Color(.004,.02,.07)}
function frame(now){requestAnimationFrame(frame);if(!vis)return;if(small&&now-lastR<30)return;lastR=now;
 const dt=Math.min(.06,(now-last)/1000);last=now;const tm=now/1000;TU.value=tm;
 const H=document.documentElement.scrollHeight-innerHeight,t=H>0?clamp(scrollY/H,0,1):0;ts+=(t-ts)*Math.min(1,dt*7);
 sun.intensity=lerp(2.6,.7,ts);hemi.intensity=lerp(1,.35,ts);scene.fog.color.copy(fogCol(ts));scene.fog.density=lerp(.00022,.0004,ts);
 const tx=vw*(small?.64:.76)+(hasPtr?(px-vw/2)*.32:Math.sin(tm*.5)*vw*.05),ty=vh*(small?.36:.42)+(hasPtr?(py-vh/2)*.28:Math.cos(tm*.4)*vh*.04);let any=false;
 items.forEach(c=>{const u=(ts-c.s)/(c.e-c.s);if(u<=0||u>=1){c.root.visible=false;c.init=false;return}
  any=true;const wpx=c.w*(small?.62:1);if(!c.init){c.x=vw+wpx;c.y=ty;c.init=true}
  const inn=ease(Math.min(1,u/.16)),out=u>.8?(u-.8)/.2:0,k=1-Math.pow(.02,dt);c.x+=(tx-c.x)*k*.7*(out>0?0:1);c.y+=(ty-c.y)*k*.7;
  const dirT=out>0?(out<.3?-1+2*ease(out/.3):1):-1;c.dir+=(dirT-c.dir)*Math.min(1,dt*9);
  const off=(1-inn)*(vw*.55)+(out>.25?ease((out-.25)/.75)*vw*.9:0),x=c.x+off,y=c.y+Math.sin(tm*1.3+c.ph)*14+(out>.25?-ease((out-.25)/.75)*vh*.38:0),op=Math.min(inn,1-ss(.9,1,u));
  c.root.visible=op>.01;c.mat.opacity=op;
  const yaw=(c.dir+1)/2*Math.PI+Math.sin(tm*.45+c.ph)*.3,bank=clamp((tx-c.x)*.0006,-.25,.25)+Math.sin(tm*.9+c.ph)*.05,pitch=c.tilt*.5+Math.sin(tm*.6+c.ph)*.08+(out>.25?.4*ease((out-.25)/.75):0);
  c.root.position.set(x-vw/2,vh/2-y,0);c.root.rotation.order="YXZ";c.root.rotation.set(pitch,yaw,bank);c.root.scale.setScalar(wpx)});
 const a=ss(.78,.99,ts);kk.visible=a>.002;
 if(kk.visible){const e=a*a*(3-2*a),Zd=lerp(3200,520,e),f=DCAM/(DCAM+Zd),Wk=vw*(small?1.5:1.15)*(DCAM+520)/DCAM,tx2=(small?0:-vw*.2)+(hasPtr?(px-vw/2)*.04:0),ty2=small?-vh*.12:vh*.08;
  kk.scale.set(Wk,Wk,Wk);kk.position.set(tx2/f-.075*Wk,ty2/f-.107*Wk,-Zd);
  const b=.15+.6*e;kmat.color.setScalar(b);kmat.opacity=Math.min(1,a*1.7);
  const pu=.85+.15*Math.sin(tm*1.4);eyes.forEach(s=>{s.material.opacity=Math.min(1,(.4+a*1.2)*pu);const q=.05+.03*e;s.scale.set(q,q,1)});any=true}
 if(holdUpdate())any=true;
 if(any){R.render(scene,cam);cl=false}else if(!cl){R.clear();cl=true}}
requestAnimationFrame(frame);
window.__sea3d={scene,items,kk,R};
}}
