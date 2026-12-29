// 3D props for the PlotMix effects lab: a video tape, a tape player, a film strip and a gold foil seal.
// Everything is modelled and textured in code. Units are centimetres; a tape is 18.7 x 10.3 x 2.5.
import * as T from './three.module.min.js'
export const PI=Math.PI, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), seg=(t,a,b)=>clamp((t-a)/(b-a)), lerp=(a,b,k)=>a+(b-a)*k
export const smooth=k=>k*k*(3-2*k), out=k=>1-(1-k)**3, inn=k=>k**3, back=k=>1+2.3*(k-1)**3+1.3*(k-1)**2
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647

// ---------- renderer, studio lighting ----------
export function studio(cv){
  const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  // Reflections come from a small dark room hung with softboxes, the way product photographers light glossy things.
  const room=new T.Scene();room.background=new T.Color(0x0b0818);
  const box=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)}
  box(0xffffff,14,9,2.2,0,9,5);box(0xfff1d8,9,1.2,9,-7,3,7);box(0x22d3ff,9,2,10,-10,0,-1);box(0xff4fa8,9,2,10,10,0,-1);box(0xffffff,5,1,6,6,4,8);box(0x7a5cff,3,14,3,0,-9,3);box(0xffffff,3,.5,8,2.5,0,11)
  const env=new T.PMREMGenerator(r).fromScene(room,.025).texture
  const make=(tint=1)=>{const s=new T.Scene();s.environment=env
    const k=new T.DirectionalLight(0xfff4e6,2.2);k.position.set(-9,16,26);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:70});k.shadow.radius=5;k.shadow.bias=-.0006;k.shadow.normalBias=.03;s.add(k)
    const a=new T.PointLight(0x22d3ff,260,0,2);a.position.set(-17,-4,9);const b=new T.PointLight(0xff4fa8,260,0,2);b.position.set(17,5,9);if(tint)s.add(a,b);return s}
  return {r,make,env,size(w,h){r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false)}}
}

// ---------- materials ----------
const grain=()=>tex(canvas(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=118+rnd()*40;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)}),false)
let G;const plastic=(c=0x17171b,o={})=>{if(!G){G=grain();G.wrapS=G.wrapT=T.RepeatWrapping;G.repeat.set(.35,.35)}return new T.MeshPhysicalMaterial({color:c,roughness:.48,metalness:0,bumpMap:G,bumpScale:.35,clearcoat:.25,clearcoatRoughness:.45,...o})}
const round=(w,h,r,x=0,y=0,S=T.Shape)=>{const s=new S(),a=x-w/2,b=y-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);return s}
const slab=(shape,d,bev=.12)=>new T.ExtrudeGeometry(shape,{depth:d-2*bev,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:4,curveSegments:20}).translate(0,0,bev)
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}

// ---------- labels ----------
const fit=(g,t,max,size,font)=>{do{g.font=`${size}px ${font}`;size-=2}while(g.measureText(t).width>max&&size>10)}
const paper=(g,w,h,c='#f6f0e2')=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(90,60,30,${rnd()*.05})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1)}}
const MONO='"Rubik Mono One",sans-serif',PEN='"Permanent Marker","Marker Felt",cursive'
export const filmLabel=(words,c1,c2)=>tex(canvas(720,840,(g,w,h)=>{paper(g,w,h);
  [c1,c2,'#ffd84d','#1c1d21'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,560+i*46);g.lineTo(w,400+i*46);g.lineTo(w,446+i*46);g.lineTo(0,606+i*46);g.fill()});
  g.fillStyle='#1c1d21';g.textAlign='center';words.forEach((t,i)=>{fit(g,t,w-90,150,MONO);g.fillText(t,w/2,170+i*150)});
  g.font='600 44px Outfit,sans-serif';g.textAlign='left';g.fillText('Feature film',46,h-44);g.textAlign='right';g.fillText('120 min',w-46,h-44)}))
export const mixLabel=(name)=>tex(canvas(720,840,(g,w,h)=>{paper(g,w,h,'#fffaf0');
  const l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'#16c1e6');l.addColorStop(.5,'#a77bf0');l.addColorStop(1,'#f864ac');g.fillStyle=l;g.fillRect(0,0,w,120);g.fillRect(0,h-70,w,70);
  g.strokeStyle='#b9c4dd';g.lineWidth=3;for(let y=540;y<h-90;y+=92){g.beginPath();g.moveTo(50,y);g.lineTo(w-50,y);g.stroke()}
  g.textAlign='center';g.save();g.translate(w/2,0);g.rotate(-.045);g.fillStyle='#1b2a8c';g.font=`205px ${PEN}`;g.fillText('MIX',-20,315);g.fillStyle='#d61f69';fit(g,'TAPE!',w-90,205,PEN);g.fillText('TAPE!',10,492);g.restore();
  g.fillStyle='#23252e';fit(g,name,w-110,96,PEN);g.fillText(name,w/2,620)}))
const spine=(t)=>tex(canvas(1480,200,(g,w,h)=>{paper(g,w,h);['#16c1e6','#f864ac','#ffd84d'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(40+i*44,0,44,h);g.fillRect(w-172+i*44,0,44,h)});g.fillStyle='#1c1d21';g.textAlign='center';fit(g,t,w-480,130,MONO);g.fillText(t,w/2,h/2+46)}))

// ---------- the tape ----------
const winding=()=>{const c=canvas(512,512,(g,w)=>{g.fillStyle='#808080';g.fillRect(0,0,w,w);for(let r=4;r<256;r+=1.6){g.strokeStyle=`rgba(${rnd()>.5?'255,255,255':'0,0,0'},${.08+rnd()*.3})`;g.lineWidth=1;g.beginPath();g.arc(256,256,r,0,7);g.stroke()}});return tex(c,false)}
export function tape({label,side='PLOTMIX',flap=-1}){
  const g=new T.Group(),W=18.7,H=10.3,wy=-flap*.65,shell=plastic(),dark=plastic(0x060608,{roughness:.8,clearcoat:0});
  g.add(mesh(slab(round(W,H,.45),1.75,.16),shell,0,0,-1.25));                       // back half
  const front=round(W,H-1.75,.4,0,-flap*.875);                                        // front half, with two window openings
  for(const s of [-1,1])front.holes.push(round(4.7,5.3,.35,s*5.95,wy,T.Path));
  front.holes.push(round(6.7,7.1,.25,0,wy,T.Path));
  g.add(mesh(slab(front,.8,.1),shell,0,0,.46));
  g.add(mesh(new T.PlaneGeometry(W-1,H-2.4),dark,0,wy*.9,.505));
  // Guide ridges, and the thin raised lip that runs round a real shell.
  const rib=new T.InstancedMesh(new T.BoxGeometry(.11,.62,.12),shell,2*13),m=new T.Matrix4();for(let i=0;i<26;i++)rib.setMatrixAt(i,m.makeTranslation((i<13?-8.5:5.5)+(i%13)*.25,-flap*4.55,1.27));g.add(rib);
  // Front flap: hinged, so it can lift when the film runs out.
  const hinge=new T.Group();hinge.position.set(0,flap*3.45,-.2);const f=mesh(slab(round(W-.12,1.62,.2),2.5,.16),plastic(0x1d1d22,{roughness:.38}),0,flap*.86,-1.06);hinge.add(f);hinge.add(mesh(new T.BoxGeometry(W-3,.07,.05),dark,0,flap*.86,1.44));g.add(hinge);
  // Reels.
  const hubShape=new T.Shape();hubShape.absarc(0,0,1.45,0,PI*2);const hole=new T.Path();for(let i=0;i<=72;i++){const a=i/72*PI*2,q=(i%12<3)?.62:.95;hole[i?'lineTo':'moveTo'](q*Math.cos(a),q*Math.sin(a))}hubShape.holes.push(hole);
  const hubG=slab(hubShape,.42,.05),white=new T.MeshPhysicalMaterial({color:0xf1efe8,roughness:.35,clearcoat:.5}),wind=winding(),
    brown=new T.MeshPhysicalMaterial({color:0x2a1a14,roughness:.3,metalness:.35,bumpMap:wind,bumpScale:1.4,clearcoat:.7,clearcoatRoughness:.25});
  const reels=[-1,1].map(s=>{const q=new T.Group();q.position.set(s*4.65,wy,.55);const p=mesh(new T.CylinderGeometry(1,1,.3,72).rotateX(PI/2),brown,0,0,.15);const h=mesh(hubG,white,0,0,.12);
    for(let i=0;i<3;i++){const d=mesh(new T.CylinderGeometry(.09,.09,.03,12).rotateX(PI/2),dark,1.2*Math.cos(i*2.094),1.2*Math.sin(i*2.094),.55);h.add(d);d.position.z=.43}q.add(p,h);g.add(q);return{p,h}});
  // Clear windows.
  const glass=new T.MeshPhysicalMaterial({color:0xcfd8ff,transparent:true,opacity:.13,roughness:.04,metalness:0,clearcoat:1,envMapIntensity:1.6,depthWrite:false});
  for(const s of [-1,1]){const w=new T.Mesh(new T.PlaneGeometry(4.7,5.3),glass);w.position.set(s*5.95,wy,1.14);g.add(w)}
  // Labels.
  const lm=new T.MeshPhysicalMaterial({map:label,roughness:.55,clearcoat:.35,clearcoatRoughness:.3});const lb=mesh(new T.PlaneGeometry(6.5,6.9),lm,0,wy,1.12);lb.castShadow=false;g.add(lb);
  const sp=mesh(new T.PlaneGeometry(14.6,1.9),new T.MeshPhysicalMaterial({map:spine(side),roughness:.55,clearcoat:.3}),0,-flap*5.156,-.1);sp.rotation.x=flap>0?PI/2:-PI/2;sp.castShadow=false;g.add(sp);
  // Underside: five screws and the two toothed drive holes.
  const steel=new T.MeshStandardMaterial({color:0x9a9ca6,metalness:1,roughness:.3});
  for(const [x,y] of [[-8.5,4.2],[8.5,4.2],[-8.5,-2.8],[8.5,-2.8],[0,1.5]]){g.add(mesh(new T.CylinderGeometry(.3,.3,.06,20).rotateX(PI/2),steel,x,-flap*y,-1.26));for(const r of [0,PI/2]){const c=mesh(new T.BoxGeometry(.4,.07,.02),dark,x,-flap*y,-1.295);c.rotation.z=r;g.add(c)}}
  for(const s of [-1,1]){g.add(mesh(new T.CircleGeometry(1.6,40).rotateY(PI),dark,s*4.65,wy,-1.255));const h=mesh(hubG,white,s*4.65,wy,-1.4);h.scale.setScalar(.95);g.add(h)}
  g.userData={setLabel:t=>{lm.map=t;lm.needsUpdate=true},open:k=>{hinge.rotation.x=flap*k*1.25},reels(a,b,turn){[a,b].forEach((r,i)=>{reels[i].p.scale.set(r,r,1);reels[i].h.rotation.z=reels[i].p.rotation.z=turn})}};
  g.userData.reels(3.6,1.7,0);return g
}

// ---------- the film strip ----------
const strip=(sky)=>tex(canvas(2048,256,(g,w,h)=>{g.fillStyle='#120c12';g.fillRect(0,0,w,h);
  sky??=[['#0e1a5e','#5b4ae6'],['#ff7a3d','#ffd84d'],['#0a7fa8','#7be6ff'],['#5a1060','#f864ac']];
  for(let i=0;i<8;i++){const x=i*256+16,[a,b]=sky[i%4];g.save();g.beginPath();g.roundRect(x,46,224,164,12);g.clip();const l=g.createLinearGradient(0,46,0,210);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(x,46,224,164);
    g.fillStyle='#fff7d6';g.beginPath();g.arc(x+(i%2?70:150),i%4===1?150:98,i%4===1?44:30,0,7);g.fill();
    g.fillStyle='rgba(10,6,30,.8)';g.beginPath();g.moveTo(x,210);for(let k=0;k<=224;k+=8)g.lineTo(x+k,i%4===2||i%4===1?184+7*Math.sin(k/13+i):176+16*Math.sin(k/37+i*2)+5*Math.sin(k/9));g.lineTo(x+224,210);g.fill();g.restore()}
  g.globalCompositeOperation='destination-out';for(let x=10;x<w;x+=32)for(const y of [12,220]){g.beginPath();g.roundRect(x,y,15,22,4);g.fill()}}))
export function film(width=2.7,N=260,sky){
  const geo=new T.BufferGeometry(),pos=new Float32Array((N+1)*6),uv=new Float32Array((N+1)*4),idx=[];for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);
  const t=strip(sky);t.wrapS=T.RepeatWrapping;
  const m=new T.Mesh(geo,new T.MeshPhysicalMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.55,alphaTest:.5,side:T.DoubleSide,roughness:.18,metalness:.1,clearcoat:1,clearcoatRoughness:.08}));m.castShadow=true;m.frustumCulled=false;
  const p=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3(),b=new T.Vector3();
  // Draws the strip along `pts` between fractions u0 and u1; `run` is how much film has gone by.
  m.userData.set=(pts,u0,u1,run,twist)=>{m.visible=u1-u0>.004;if(!m.visible)return;const c=new T.CatmullRomCurve3(pts,false,'centripetal'),L=c.getLength();
    for(let i=0;i<=N;i++){const u=lerp(u0,u1,i/N);c.getPointAt(u,p);c.getTangentAt(u,d);const a=twist(u);b.set(-d.y,d.x,0);if(b.lengthSq()<1e-4)b.set(1,0,0);b.normalize();n.crossVectors(d,b);b.multiplyScalar(Math.cos(a)).addScaledVector(n,Math.sin(a)).multiplyScalar(width/2);
      pos.set([p.x-b.x,p.y-b.y,p.z-b.z,p.x+b.x,p.y+b.y,p.z+b.z],i*6);const x=(u*L-run)/(width*8);uv.set([x,0,x,1],i*4)}
    geo.attributes.position.needsUpdate=geo.attributes.uv.needsUpdate=true;geo.computeVertexNormals()};
  return m
}

// ---------- the tape player ----------
export function player(){
  const g=new T.Group(),BW=26,body=plastic(0x3a3b46,{roughness:.34,metalness:.25,clearcoat:.5}),trim=new T.MeshStandardMaterial({color:0xc9ccd6,metalness:1,roughness:.22}),black=plastic(0x050507,{roughness:.9,clearcoat:0});
  const face=round(BW,11,.5);face.holes.push(round(20.2,3.3,.18,0,1.9,T.Path));g.add(mesh(slab(face,1.6,.16),body,0,0,-1.6));
  g.add(mesh(new T.BoxGeometry(BW,.3,26),body,0,5.35,-14.5),mesh(new T.BoxGeometry(BW,.3,26),body,0,-5.35,-14.5),mesh(new T.BoxGeometry(20.6,.1,20),black,0,.2,-11),mesh(new T.BoxGeometry(20.6,.1,20),black,0,3.65,-11),mesh(new T.PlaneGeometry(21,4),black,0,1.9,-20));
  for(const s of [-1,1])g.add(mesh(new T.BoxGeometry(.1,3.5,20),black,s*10.2,1.9,-11));
  g.add(mesh(new T.BoxGeometry(BW,.09,.12),trim,0,-.45,.02));
  const door=new T.Group();door.position.set(0,3.5,-.3);door.add(mesh(slab(round(20,3.2,.15),.3,.08),plastic(0x4b4d5b,{roughness:.28,metalness:.3}),0,-1.6,-.15));const lip=mesh(new T.BoxGeometry(5,.12,.1),trim,0,-2.9,.17);door.add(lip);g.add(door);
  // Display, drawn on a canvas so it can change.
  const dc=canvas(1024,256,()=>{}),dt=tex(dc),show=(a,b='')=>{const c=dc.getContext('2d');c.fillStyle='#020708';c.fillRect(0,0,1024,256);c.strokeStyle='rgba(60,255,235,.05)';for(let x=0;x<1024;x+=8){c.beginPath();c.moveTo(x,0);c.lineTo(x,256);c.stroke()}c.shadowColor='#19e6ff';c.shadowBlur=26;c.fillStyle='#7ff5ff';c.font=`118px ${MONO}`;c.textAlign='left';c.fillText(a,50,170);c.textAlign='right';c.font=`64px ${MONO}`;c.fillText(b,974,162);c.shadowBlur=0;dt.needsUpdate=true};
  show('12:00');g.add(mesh(slab(round(10.8,3.1,.2),.2,.06),black,-3.6,-2.75,-.08));const dm=new T.Mesh(new T.PlaneGeometry(10.2,2.55),new T.MeshBasicMaterial({map:dt,toneMapped:false}));dm.position.set(-3.6,-2.75,.14);g.add(dm);
  [[3.3,0x16c1e6],[5.150,0xf864ac],[7,0x3a3a44],[8.850,0x3a3a44]].forEach(([x,c],i)=>{g.add(mesh(slab(round(1.55,1.55,.28),.5,.14),plastic(c,{roughness:.3,clearcoat:.8}),x,-2.75,-.05));
    const s=new T.Shape();if(i===0){s.moveTo(-.28,-.36);s.lineTo(.4,0);s.lineTo(-.28,.36)}else if(i===1){s.moveTo(-.3,-.3);s.lineTo(.3,-.3);s.lineTo(.3,.3);s.lineTo(-.3,.3)}else{const q=i===2?-1:1;s.moveTo(-.38*q,-.32);s.lineTo(.02*q,-.05);s.lineTo(.02*q,-.32);s.lineTo(.42*q,0);s.lineTo(.02*q,.32);s.lineTo(.02*q,.05);s.lineTo(-.38*q,.32)}
    const k=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:i<2?0x14151a:0xe9ebf5,side:T.DoubleSide}));k.position.set(x,-2.75,.46);g.add(k)});
  const led=new T.Mesh(new T.CircleGeometry(.16,20),new T.MeshBasicMaterial({color:0xff2d3f,toneMapped:false}));led.position.set(-11.2,-2.75,.03);g.add(led);
  g.userData={show,door:k=>{door.rotation.x=k*1.5}};return g
}

// ---------- the gold foil seal ----------
// A height drawing is turned into surface detail, so the lettering really catches the light.
export function seal(line){
  const S=1024,C=S/2,R=C-6;
  const arc=(g,t,rad,size,top,grow=0)=>{g.font=`${size}px ${MONO}`;const adv=[...t].map(c=>g.measureText(c).width*(c===' '?.6:1.02)),tot=adv.reduce((a,b)=>a+b,0);let a=-tot/2/rad;[...t].forEach((c,i)=>{const m=a+adv[i]/2/rad;g.save();g.translate(C,C);g.rotate(top?m:-m);g.translate(0,top?-rad:rad);g.textAlign='center';g.textBaseline='middle';g.fillText(c,0,0);if(grow){g.lineWidth=grow*.62;g.lineJoin='round';g.strokeText(c,0,0)}g.restore();a+=adv[i]/rad})};
  const words=(g,grow=0)=>{g.textAlign='center';g.textBaseline='alphabetic';const two=line.mid.length>1,lim=R*.565,gap=30;
    const z=line.mid.map(w=>{let f=60;for(;f<(two?205:330);f+=3){g.font=`${f}px ${MONO}`;if(Math.hypot(g.measureText(w).width/2,two?f*.7+gap/2:f*.35)>lim)break}return f});
    let y=C-(z.reduce((n,f)=>n+f*.7,0)+(two?gap:0))/2;line.mid.forEach((w,i)=>{y+=z[i]*.7;g.font=`${z[i]}px ${MONO}`;g.fillText(w,C,y);if(grow){g.lineWidth=grow;g.lineJoin='round';g.strokeText(w,C,y)}y+=gap});
    if(line.top)arc(g,line.top,R*.703,66,true,grow);if(line.bot)arc(g,line.bot,R*.703,66,false,grow)};
  const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.45:r;g[i?'lineTo':'moveTo'](x+q*Math.cos(a),y+q*Math.sin(a))}g.closePath();g.fill()};
  const stars=g=>{const at=[];if(!line.top)at.push(-126,-108,-90,-72,-54);if(!line.bot)at.push(54,72,90,108,126);at.push(0,180);at.forEach(d=>star(g,C+R*.705*Math.cos(d*PI/180),C+R*.705*Math.sin(d*PI/180),27))};
  const ring=(g,r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(C,C,r,0,7);g.stroke()};
  const height=canvas(S,S,(g)=>{g.fillStyle='#707070';g.fillRect(0,0,S,S);
    for(let i=0;i<120;i++){g.save();g.translate(C,C);g.rotate(i/120*PI*2);const l=g.createLinearGradient(0,-15,0,15);l.addColorStop(0,'#3a3a3a');l.addColorStop(.5,'#b8b8b8');l.addColorStop(1,'#3a3a3a');g.fillStyle=l;g.beginPath();g.moveTo(R*.83,-11.5);g.lineTo(R*1.02,-14);g.lineTo(R*1.02,14);g.lineTo(R*.83,11.5);g.fill();g.restore()}
    g.fillStyle='#6a6a6a';g.beginPath();g.arc(C,C,R*.83,0,7);g.fill();
    g.filter='blur(3px)';ring(g,R*.815,20,'#e8e8e8');ring(g,R*.6,12,'#dcdcdc');g.filter='none';
    for(let i=0;i<84;i++){const a=i/84*PI*2;g.fillStyle='#d2d2d2';g.beginPath();g.arc(C+R*.775*Math.cos(a),C+R*.775*Math.sin(a),6,0,7);g.fill()}
    g.save();g.beginPath();g.arc(C,C,R*.585,0,7);g.clip();g.fillStyle='#4c4c4c';g.fillRect(0,0,S,S);for(let i=0;i<180;i++){g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=2;g.beginPath();g.moveTo(C,C);g.lineTo(C+R*Math.cos(i*PI/90),C+R*Math.sin(i*PI/90));g.stroke()}g.restore();
    g.fillStyle=g.strokeStyle='#ffffff';g.filter='blur(4px)';words(g,18);stars(g);g.filter='blur(1.5px)';words(g,13);stars(g);g.filter='none'});
  const src=height.getContext('2d').getImageData(0,0,S,S).data,at=(x,y)=>src[(clamp(y,0,S-1)*S+clamp(x,0,S-1))*4];
  const normal=canvas(S,S,(g)=>{const d=g.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const nx=(at(x-1,y)-at(x+1,y))/26,ny=(at(x,y+1)-at(x,y-1))/26,l=Math.hypot(nx,ny,1),i=(y*S+x)*4;d.data[i]=(nx/l*.5+.5)*255;d.data[i+1]=(ny/l*.5+.5)*255;d.data[i+2]=(1/l*.5+.5)*255;d.data[i+3]=255}g.putImageData(d,0,0)});
  const color=canvas(S,S,(g)=>{g.fillStyle='#ffc23c';g.fillRect(0,0,S,S);g.fillStyle='#c9781a';g.beginPath();g.arc(C,C,R*.585,0,7);g.fill();g.fillStyle='#e9a02c';g.beginPath();g.arc(C,C,R*.8,0,7);g.arc(C,C,R*.61,0,7,true);g.fill();
    g.save();g.shadowColor='rgba(70,25,0,.95)';g.shadowBlur=16;g.shadowOffsetY=5;g.fillStyle='#ffe9a0';g.strokeStyle='#ffe9a0';words(g,17);stars(g);g.restore();g.fillStyle=g.strokeStyle='#4a0f06';words(g,0);g.fillStyle='#ffe08a';stars(g)});
  const rough=canvas(S,S,(g)=>{g.fillStyle='#4d4d4d';g.fillRect(0,0,S,S);g.fillStyle='#8c8c8c';g.beginPath();g.arc(C,C,R*.585,0,7);g.fill();g.fillStyle=g.strokeStyle='#3c3c3c';words(g,0);stars(g);for(let i=0;i<9000;i++){g.fillStyle=`rgba(255,255,255,${rnd()*.07})`;g.fillRect(rnd()*S,rnd()*S,2,2)}});
  // Pinked edge, polar grid so the foil can bend.
  const rad=7,NR=44,NA=360,P=[],U=[],I=[];for(let i=0;i<=NR;i++)for(let j=0;j<=NA;j++){const a=j/NA*PI*2,e=1-.026*Math.abs(((j/NA*60)%1)*2-1),q=rad*i/NR*(i===NR?e:Math.min(1,e+.02*(1-i/NR)));const x=q*Math.cos(a),y=q*Math.sin(a);P.push(x,y,0);U.push(.5+x/rad*R/S,.5+y/rad*R/S)}
  for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;I.push(a,b,a+1,b,b+1,a+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I);geo.computeVertexNormals();
  const sheen={value:-1},foil=new T.MeshPhysicalMaterial({map:tex(color),metalness:1,roughness:1,roughnessMap:tex(rough,false),normalMap:tex(normal,false),normalScale:new T.Vector2(1.1,1.1),envMapIntensity:1.5,clearcoat:.35,clearcoatRoughness:.15});
  // The sheen: a soft diagonal band of light that rides over the embossing.
  foil.onBeforeCompile=s=>{s.uniforms.sheen=sheen;s.fragmentShader='uniform float sheen;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float band=vMapUv.x*.8+vMapUv.y*.45-sheen;float hot=exp(-band*band*160.)+.5*exp(-pow(band-.13,2.)*1400.);totalEmissiveRadiance+=vec3(1.,.86,.52)*hot*(.55+1.1*clamp(normal.x*.7+normal.y*.7+.35,0.,1.));`)};
  const g=new T.Group(),a=mesh(geo,foil),bk=mesh(geo,new T.MeshStandardMaterial({color:0xf3efe4,roughness:.8,side:T.BackSide}));g.add(a,bk);
  const base=Float32Array.from(P),pa=geo.attributes.position;
  g.userData={sheen:v=>{sheen.value=v},
    // Lays the sticker down from the bottom: everything above the contact line is still curled off the surface.
    lay(k){const c=lerp(-rad*1.05,rad*1.1,k),q=lerp(3.2,9,k);for(let i=0;i<pa.count;i++){const x=base[i*3],y=base[i*3+1],l=y*.96+x*.28;if(l>c){const h=(l-c)/q,s=q*Math.sin(h)-(l-c),z=q*(1-Math.cos(h));pa.setXYZ(i,x+s*.28,y+s*.96,z)}else pa.setXYZ(i,x,y,0)}pa.needsUpdate=true;geo.computeVertexNormals()}};
  return g
}
export {T,canvas,tex,rnd,plastic,round,slab,mesh,fit,MONO}
