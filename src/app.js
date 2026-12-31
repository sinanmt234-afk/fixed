import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import data from './data.js';

const R=new T.WebGLRenderer({antialias:true});R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,innerWidth/innerHeight,.1,3e6);cam.position.set(0,140,330);
const ctl=new OrbitControls(cam,R.domElement);Object.assign(ctl,{enableDamping:true,enablePan:false,zoomSpeed:1.6,minDistance:1,maxDistance:6e5});
const fx=new EffectComposer(R);fx.addPass(new RenderPass(scene,cam));fx.addPass(new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.7,.5,.75));fx.addPass(new OutputPass());

const noise=`float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}`;
const vert=`varying vec3 p,N,W;void main(){p=normalize(position);N=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const body={rock:`float f=fbm(p*4.);vec3 c=mix(a,b,smoothstep(.25,.75,f));c*=.75+.5*fbm(p*18.);`,
gas:`float f=fbm(vec3(p.x*3.,p.y*14.,p.z*3.));vec3 c=mix(a,b,.5+.5*sin(p.y*22.+f*7.));`,
earth:`float f=fbm(p*2.6);vec3 c=f>.5?mix(b,vec3(.45,.36,.2),smoothstep(.52,.68,f)):mix(a*.5,a,f*2.);c=mix(c,vec3(1),smoothstep(.82,.9,abs(p.y)));c=mix(c,vec3(1),smoothstep(.5,.75,fbm(p*5.+t*.02)));`,
sun:`float f=fbm(p*6.+t*.15)+.5*fbm(p*20.-t*.3);vec3 c=mix(a,b,smoothstep(.4,1.,f))*1.5;`};
const time={value:0},loader=new T.TextureLoader();
function planet(d){
 const m=new T.ShaderMaterial({uniforms:{a:{value:new T.Color(d.c[0])},b:{value:new T.Color(d.c[1])},t:time,map:{value:null},has:{value:0}},vertexShader:vert,
 fragmentShader:`uniform vec3 a,b;uniform float t,has;uniform sampler2D map;varying vec3 p,N,W;${noise}void main(){${body[d.kind]}
 if(has>.5){vec2 uv=vec2(atan(p.z,-p.x)/6.2832+step(p.z,0.),asin(p.y)/3.1416+.5);c=texture2D(map,uv).rgb;}
 ${d.kind=='sun'?'':'float l=smoothstep(-.1,.6,dot(N,normalize(-W)));c*=.04+1.1*l;'}
 gl_FragColor=vec4(c,1.);}`});
 loader.load(`textures/${d.name.toLowerCase()}.jpg`,x=>{m.uniforms.map.value=x;x.colorSpace=T.SRGBColorSpace;m.uniforms.has.value=1;},undefined,()=>{});
 return new T.Mesh(new T.SphereGeometry(d.r,96,64),m);
}
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffff55');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
function glow(color,size,op=.8){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(size);return s;}
function points(count,fn,size=1.5){const P=[],C=[];for(let i=0;i<count;i++){const [v,c]=fn(i);P.push(...v);C.push(c.r,c.g,c.b);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));
 return new T.Points(g,new T.PointsMaterial({size,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));}
const rnd=(s=1)=>(Math.random()-.5)*2*s,col=(h,s,l)=>new T.Color().setHSL(h,s,l);
function spiral(n,rad){return points(n,i=>{const r=Math.pow(Math.random(),1.6)*rad,a=(i%4)*Math.PI/2+r/rad*5+rnd(.45);
 return [[Math.cos(a)*r+rnd(rad*.03),rnd(rad*.03)*(1.2-r/rad),Math.sin(a)*r+rnd(rad*.03)],col(r<rad*.25?.1:.6,.7,.3+Math.random()*.4)];});}
function craft(d){const g=new T.Group(),metal=new T.MeshStandardMaterial({color:0xdddddd,metalness:.7,roughness:.35}),solar=new T.MeshStandardMaterial({color:d.name=='James Webb'?0xd9a93a:0x1b3a8a,metalness:.8,roughness:.3});
 const add=(geo,m,x=0)=>{const q=new T.Mesh(geo,m);q.position.x=x;g.add(q);return q;};
 add(new T.CylinderGeometry(.2,.2,1,24),metal).rotation.z=Math.PI/2;
 for(const x of[-.9,.9])add(new T.BoxGeometry(.7,.03,1.3),solar,x);
 g.scale.setScalar(d.r);return g;}

scene.add(new T.PointLight(0xffffff,3,0,0),new T.AmbientLight(0x445577,.6));
const sky=points(9000,()=>[new T.Vector3().randomDirection().multiplyScalar(9e5).toArray(),col(Math.random(),.4,.4+Math.random()*.5)]);scene.add(sky);
const milky=spiral(70000,18000);milky.position.set(-12000,0,0);
// clear the neighbourhood of the Sun
const mp=milky.geometry.attributes.position;for(let i=0;i<mp.count;i++)if(Math.hypot(mp.getX(i)-12000,mp.getZ(i))<3500)mp.setY(i,mp.getY(i)+(Math.random()<.5?-1:1)*2500);
scene.add(milky);
scene.add(points(5000,()=>[new T.Vector3().randomDirection().multiplyScalar(5e4+Math.random()*5e5).toArray(),col(Math.random()<.5?.08:.6,.6,.6)],2.5));
scene.add(points(3000,()=>{const a=Math.random()*7,r=84+rnd(8);return [[Math.cos(a)*r,rnd(2),Math.sin(a)*r],col(.08,.2,.35)];}));

const objs={},sel=document.getElementById('go');
for(const d of data){
 let m;
 if(d.kind=='craft')m=craft(d);
 else if(d.kind=='galaxy'){m=spiral(20000,d.r);m.rotation.x=1;}
 else if(d.kind=='nebula'){m=new T.Group();for(let i=0;i<60;i++){const s=glow(d.c[i%2],d.r*(.4+Math.random()),.12);s.position.set(rnd(d.r*.6),rnd(d.r*.35),rnd(d.r*.6));m.add(s);}}
 else if(d.kind=='hole'){m=new T.Group();m.add(new T.Mesh(new T.SphereGeometry(d.r,48,48),new T.MeshBasicMaterial({color:0})));
  const disk=new T.Mesh(new T.TorusGeometry(d.r*1.9,d.r*.45,2,128),new T.MeshBasicMaterial({color:0xffa040}));disk.rotation.x=1.35;m.add(disk);}
 else if(d.kind=='point')m=new T.Object3D();
 else{m=planet(d);
  if(d.kind=='sun')m.add(glow(d.c[1],d.r*7));
  if(d.kind=='earth'||d.name=='Venus')m.add(new T.Mesh(new T.SphereGeometry(d.r*1.06,64,48),new T.MeshBasicMaterial({color:0x4aa3ff,transparent:true,opacity:.18,side:T.BackSide,blending:T.AdditiveBlending})));
  if(d.name=='Saturn')for(let i=0;i<40;i++){if(i>23&&i<27)continue;const r=d.r*(1.3+i*.028),q=new T.Mesh(new T.RingGeometry(r,r+d.r*.025,128),new T.MeshBasicMaterial({color:col(.1,.35,.35+Math.random()*.3),side:T.DoubleSide,transparent:true,opacity:.4+Math.random()*.5}));q.rotation.x=1.2;m.add(q);}}
 scene.add(m);
 const label=document.createElement('div');label.className='lb';label.textContent=d.name;document.body.append(label);
 objs[d.name]={d,m,label,a:Math.random()*7,s:new T.Vector3()};sel.add(new Option(d.name,d.name));
 if(Array.isArray(d.at))m.position.set(...d.at);
 else if(!d.at.of){const l=new T.LineLoop(new T.BufferGeometry().setFromPoints(new T.EllipseCurve(0,0,d.at.d,d.at.d).getPoints(160)),new T.LineBasicMaterial({color:0x5570aa,transparent:true,opacity:.3}));l.rotation.x=Math.PI/2;scene.add(l);}
}
const $=s=>document.querySelector(s);let focus=null,goal=0;const last=new T.Vector3();
function select(name){const o=objs[name];if(!o)return;focus=o;const d=o.d;last.copy(ctl.target);
 goal=d.name=='Milky Way'?45000:d.name=='Observable universe'?5e5:d.r*(d.kind=='craft'?9:5);
 $('h1').textContent=d.name;$('#type').textContent=d.type;$('#about').textContent=d.about;$('#fact').textContent=d.fact;
 $('dl').innerHTML=Object.entries(d.stats).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');$('#panel').hidden=false;}
sel.onchange=()=>{select(sel.value);sel.value='';};
$('#close').onclick=()=>$('#panel').hidden=true;
R.domElement.addEventListener('wheel',()=>goal=0);
let down;R.domElement.onpointerdown=e=>down=[e.clientX,e.clientY];
R.domElement.onpointerup=e=>{if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
 let best,bd=1e9;for(const o of Object.values(objs)){if(!o.vis)continue;const k=Math.hypot(o.s.x-e.clientX,o.s.y-e.clientY);if(k<Math.max(o.px,20)&&k/Math.max(o.px,20)<bd){bd=k/Math.max(o.px,20);best=o;}}
 if(best)select(best.d.name);};
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);fx.setSize(innerWidth,innerHeight);});

const clock=new T.Clock(),v=new T.Vector3();
R.setAnimationLoop(()=>{
 const dt=Math.min(clock.getDelta(),.05);time.value+=dt;
 for(const o of Object.values(objs)){const at=o.d.at;if(Array.isArray(at))continue;o.a+=at.s*dt*(focus?.d===o.d?.08:.3);
  o.m.position.set(Math.cos(o.a)*at.d,0,-Math.sin(o.a)*at.d);if(at.of)o.m.position.add(objs[at.of].m.position);
  if(o.d.kind!='craft')o.m.rotation.y+=dt*.05;}
 if(focus){const p=focus.m.position,k=1-Math.exp(-dt*3);
  v.copy(cam.position).sub(ctl.target);
  if(goal){let len=v.length();len*=Math.pow(goal/len,k);v.setLength(len);ctl.target.lerp(p,k);if(Math.abs(len/goal-1)<.01&&ctl.target.distanceTo(p)<goal*.02)goal=0;}
  else ctl.target.add(p).sub(last);
  last.copy(p);cam.position.copy(ctl.target).add(v);}
 ctl.update();
 const dist=cam.position.distanceTo(ctl.target);cam.near=Math.max(.05,dist*.01);cam.updateProjectionMatrix();sky.position.copy(cam.position);
 for(const o of Object.values(objs)){const d=o.d,far=cam.position.distanceTo(o.m.position);
  v.copy(o.m.position).project(cam);o.s.set((v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,0);
  o.px=d.r/far*innerHeight;
  // show only what suits the current zoom level
  const reach=Array.isArray(d.at)?Math.max(d.r*150,d.name=='Sun'?3000:0):d.at.d*(d.at.of?20:12);
  o.vis=v.z<1&&far<reach&&(d.kind!='point'||far>d.r*8);
  o.label.style.display=o.vis?'':'none';o.label.style.left=o.s.x+'px';o.label.style.top=o.s.y+'px';}
 fx.render();
});
