// More 3D props for the PlotMix effects lab: television, shelf, velvet curtains, popcorn, marquee sign, tomato.
import {T,PI,clamp,lerp,smooth,canvas,tex,rnd,plastic,round,slab,mesh,fit,MONO} from './props.js'

// ---------- the television ----------
export function telly(){
  const g=new T.Group(),W=27,H=22,shell=plastic(0x33343e,{roughness:.4,clearcoat:.4}),trim=plastic(0x15151a,{roughness:.25,clearcoat:.8});
  const f=round(W,H,1.5);f.holes.push(round(22.6,16.6,1.8,0,1.5,T.Path));g.add(mesh(slab(f,3,.45),shell,0,0,-3));
  const bz=round(23.6,17.6,2.1,0,1.5);bz.holes.push(round(21.2,15.2,2.2,0,1.5,T.Path));g.add(mesh(slab(bz,1.1,.3),trim,0,0,-1.5));
  // Bulging glass.
  const G=new T.PlaneGeometry(21.6,15.6,40,30),q=G.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i)/10.8,y=q.getY(i)/7.8;q.setZ(i,1.1*(1-.5*x*x-.5*y*y))}G.computeVertexNormals();
  const c=canvas(256,192,()=>{}),t=tex(c),scr=new T.Mesh(G,new T.MeshBasicMaterial({map:t,toneMapped:false}));scr.position.set(0,1.5,-2.1);g.add(scr);
  const gls=new T.Mesh(G,new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.09,roughness:.05,clearcoat:1,envMapIntensity:1.4,depthWrite:false}));gls.position.set(0,1.5,-2.05);g.add(gls);
  const slot=new T.InstancedMesh(new T.BoxGeometry(.16,1.5,.1),trim,34),m=new T.Matrix4();for(let i=0;i<34;i++)slot.setMatrixAt(i,m.makeTranslation(-11.2+i*.36,-9.1,.02));g.add(slot);
  [0xf864ac,0x16c1e6,0x777986,0x777986].forEach((k,i)=>g.add(mesh(new T.CylinderGeometry(.42,.46,.4,28).rotateX(PI/2),plastic(k,{roughness:.3,clearcoat:.8}),5.6+i*1.6,-9.1,.15)));
  const light=new T.PointLight(0x3f6bff,420,0,2);light.position.set(0,0,9);g.add(light);
  g.userData={light,screen(on,n){const k=c.getContext('2d');if(on){const d=k.createImageData(256,192);for(let i=0;i<d.data.length;i+=4){const y=(i/1024)|0,v=rnd()*210*((y+n*7)%64<9?1.3:.8);d.data[i]=v*.92;d.data[i+1]=v*.96;d.data[i+2]=v*1.08;d.data[i+3]=255}k.putImageData(d,0,0)}else{k.fillStyle='#1a35e0';k.fillRect(0,0,256,192);k.fillStyle='rgba(0,0,20,.16)';for(let y=0;y<192;y+=4)k.fillRect(0,y,256,2)}
    k.fillStyle='#fff';k.shadowColor='#000';k.shadowBlur=4;k.font=`20px ${MONO}`;k.textAlign='left';k.fillText(on?'PLAY':'NO TAPE',22,40);if(on){k.beginPath();k.moveTo(104,24);k.lineTo(120,33);k.lineTo(104,42);k.fill()}k.shadowBlur=0;t.needsUpdate=true}};
  return g
}
export function shelf(){
  const t=tex(canvas(1024,256,(g,w,h)=>{g.fillStyle='#6b3a22';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=`rgba(${rnd()>.5?'255,190,130':'25,8,0'},${rnd()*.13})`;g.lineWidth=1+rnd()*3;const y=rnd()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd()*18-9,w*.6,y+rnd()*18-9,w,y);g.stroke()}}));
  return mesh(new T.BoxGeometry(70,1.6,34),new T.MeshPhysicalMaterial({map:t,roughness:.3,clearcoat:.6,clearcoatRoughness:.2}))
}

// ---------- velvet curtains ----------
export function curtains(c1='#b3122b',c2='#ffc23c'){
  const g=new T.Group();
  const cloth=fr=>tex(canvas(512,1024,(k,w,h)=>{k.fillStyle=c1;k.fillRect(0,0,w,h);for(let i=0;i<5000;i++){k.fillStyle=`rgba(${rnd()>.5?'255,255,255':'0,0,0'},${rnd()*.05})`;k.fillRect(rnd()*w,rnd()*h,1,6+rnd()*22)}
    const y=h*(1-fr);k.fillStyle=c2;k.fillRect(0,y,w,h*fr*.28);k.fillStyle='rgba(90,40,0,.4)';k.fillRect(0,y+h*fr*.24,w,h*fr*.04);k.clearRect(0,y+h*fr*.28,w,h);for(let x=0;x<w;x+=5){k.fillStyle=x%10?c2:'#c98a1c';k.fillRect(x,y+h*fr*.27,3.6,h*fr*(.62+rnd()*.08))}}));
  const velvet=t=>new T.MeshPhysicalMaterial({map:t,roughness:.78,sheen:1,sheenRoughness:.35,sheenColor:new T.Color(c1).lerp(new T.Color(0xffffff),.35),side:T.DoubleSide,alphaTest:.5,envMapIntensity:.5});
  const NX=190,NY=60,halves=[-1,1].map(sd=>{const G=new T.PlaneGeometry(1,1,NX,NY),m=mesh(G,velvet(cloth(.05)));m.frustumCulled=false;g.add(m);return{sd,G}});
  // Swags across the top, with radiating folds, fringe and tassels.
  const top=new T.Group(),st=cloth(.2),gold=new T.MeshPhysicalMaterial({color:c2,metalness:.85,roughness:.32});g.add(top);
  for(let i=0;i<3;i++){const G=new T.PlaneGeometry(1,1,70,44),q=G.attributes.position,x0=-11.4+i*7.6;for(let j=0;j<q.count;j++){const u=q.getX(j)+.5,v=.5-q.getY(j),a=Math.sin(PI*u),d=v*(1.4+4.6*a);q.setXYZ(j,x0+u*7.6-(u-.5)*.5*v,-d,2.2+1.1*a*Math.sin(v*PI*.9)+.3*Math.sin(v*PI*9+a*2)*a+(i%2)*.3)}G.computeVertexNormals();top.add(mesh(G,velvet(st)))}
  for(let i=0;i<4;i++){const x=-11.4+i*7.6;top.add(mesh(new T.CylinderGeometry(.12,.12,1.4,10),gold,x,-.6,3.6),mesh(new T.SphereGeometry(.5,24,16),gold,x,-1.5,3.6),mesh(new T.CylinderGeometry(.34,.62,2.1,26,1),gold,x,-3,3.6))}
  top.add(mesh(new T.CylinderGeometry(.45,.45,30,24).rotateZ(PI/2),gold,0,.25,2.6));
  // `open(v)` says how far open the cloth is at height v, so the hem can trail behind the top.
  g.userData={top,pose(open,t){for(const{sd,G}of halves){const q=G.attributes.position;for(let j=0;j<=NY;j++){const v=j/NY,o=clamp(open(v)),wid=lerp(12.4,2.6,o),amp=lerp(.55,1.15,o)*(.75+.25*v),fl=lerp(6.5,7.5,o),bell=1+.32*o*v*v;
    for(let i=0;i<=NX;i++){const u=i/NX,ph=u*fl*PI*2+.5*Math.sin(v*2.4+u*5)+sd;q.setXYZ(j*(NX+1)+i,sd*(12-u*wid*bell),16-v*34+.35*Math.sin(u*PI)*o,amp*(Math.sin(ph)+.28*Math.sin(ph*2+1.1))+.5*Math.sin(t*2+v*3+u*2)*v*(.25+o*.4))}}q.needsUpdate=true;G.computeVertexNormals()}}};
  return g
}

// ---------- popcorn ----------
const kernel=()=>{const P=[],N=[],C=[],n=6+rnd()*3|0,c=new T.Color(),dark=new T.Color(0xc77a18),pale=new T.Color(0xfff3cf);
  for(let i=0;i<n;i++){const a=i/n*PI*2+rnd(),e=(rnd()-.35)*1.5,q=.36+rnd()*.24,G=new T.SphereGeometry(q,14,10),cx=Math.cos(a)*Math.cos(e)*.46,cy=Math.sin(e)*.5,cz=Math.sin(a)*Math.cos(e)*.46,p=G.attributes.position,s=rnd()*9;
    for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),w=1+.16*Math.sin(x*11+s)*Math.sin(y*12+s*2)*Math.sin(z*10)+.09*Math.sin(x*23+z*19);p.setXYZ(j,x*w+cx,y*w+cy,z*w+cz)}
    G.computeVertexNormals();const H=G.toNonIndexed(),hp=H.attributes.position;P.push(...hp.array);N.push(...H.attributes.normal.array);for(let j=0;j<hp.count;j++){c.copy(dark).lerp(pale,smooth(clamp((Math.hypot(hp.getX(j),hp.getY(j),hp.getZ(j))-.28)/.5)));C.push(c.r,c.g,c.b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
export function popcorn(count=66){
  const g=new T.Group(),mat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,sheen:.5,sheenColor:new T.Color(0xffe9b0)}),K=[0,1,2].map(()=>{const m=new T.InstancedMesh(kernel(),mat,count/3|0);m.frustumCulled=false;m.castShadow=true;g.add(m);return m});
  const D=Array.from({length:count},()=>({x:(rnd()-.5)*5,vx:(rnd()-.5)*21,vy:36+rnd()*20,vz:6+rnd()*24,s:.62+rnd()*.5,rx:rnd()*9-4,ry:rnd()*9-4,d:rnd()*.45})),o=new T.Object3D();
  g.userData={pose(t){D.forEach((k,i)=>{const q=Math.max(0,t-k.d);o.position.set(k.x+k.vx*q,-21+k.vy*q-25*q*q,k.vz*q);o.rotation.set(k.rx*q,k.ry*q,k.rx);o.scale.setScalar(t<k.d?.0001:k.s);o.updateMatrix();K[i%3].setMatrixAt(i/3|0,o.matrix)});K.forEach(m=>m.instanceMatrix.needsUpdate=true)}};
  return g
}

// ---------- the marquee sign ----------
export function marquee(words=['NAILED','IT!']){
  const g=new T.Group(),W=16.6,H=9.4,red=plastic(0xc3123d,{roughness:.25,clearcoat:1}),gold=new T.MeshPhysicalMaterial({color:0xffc23c,metalness:1,roughness:.22});
  g.add(mesh(slab(round(W,H,1.5),2,.35),red,0,0,-1));
  const rim=round(W+.7,H+.7,1.8);rim.holes.push(round(W-.1,H-.1,1.45,0,0,T.Path));g.add(mesh(slab(rim,1.5,.2),gold,0,0,-.4));
  const r2=round(13.7,6.5,.7);r2.holes.push(round(13.1,5.9,.5,0,0,T.Path));g.add(mesh(slab(r2,.5,.1),gold,0,0,.9));
  const t=tex(canvas(1024,460,(k,w,h)=>{const l=k.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.6);l.addColorStop(0,'#fffdf2');l.addColorStop(1,'#ffdf9a');k.fillStyle=l;k.fillRect(0,0,w,h);k.fillStyle='rgba(120,70,10,.28)';k.fillRect(0,h*.5-3,w,6);k.textAlign='center';k.fillStyle='#b80f33';words.forEach((x,i)=>{fit(k,x,w-90,190,MONO);k.fillText(x,w/2,i?h*.93:h*.42)})}));
  const panel=new T.Mesh(new T.PlaneGeometry(13.2,6),new T.MeshBasicMaterial({map:t,toneMapped:false}));panel.position.z=1.06;g.add(panel);
  // Bulbs sit in the red border and chase round it.
  const pts=[],pw=W-1.5,ph=H-1.5,a=13,b=6;for(let i=0;i<a;i++)pts.push([-pw/2+pw*i/(a-1),ph/2]);for(let i=1;i<b;i++)pts.push([pw/2,ph/2-ph*i/b]);for(let i=0;i<a;i++)pts.push([pw/2-pw*i/(a-1),-ph/2]);for(let i=1;i<b;i++)pts.push([-pw/2,-ph/2+ph*i/b]);
  const N=pts.length,bulb=new T.InstancedMesh(new T.SphereGeometry(.42,20,14),new T.MeshBasicMaterial({toneMapped:false}),N),sock=new T.InstancedMesh(new T.TorusGeometry(.46,.12,10,24),gold,N);
  const ht=tex(canvas(128,128,k=>{const l=k.createRadialGradient(64,64,2,64,64,64);l.addColorStop(0,'rgba(255,225,150,.95)');l.addColorStop(.25,'rgba(255,180,70,.45)');l.addColorStop(1,'rgba(255,140,30,0)');k.fillStyle=l;k.fillRect(0,0,128,128)}));
  const halo=new T.InstancedMesh(new T.PlaneGeometry(3.6,3.6),new T.MeshBasicMaterial({map:ht,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),N),m=new T.Matrix4();
  pts.forEach(([x,y],i)=>{bulb.setMatrixAt(i,m.makeTranslation(x,y,1.25));sock.setMatrixAt(i,m.makeTranslation(x,y,1.02));halo.setMatrixAt(i,m.makeTranslation(x,y,1.75))});g.add(bulb,sock,halo);
  for(const s of [-1,1])g.add(mesh(new T.CylinderGeometry(.13,.13,26,12),gold,s*5.6,17.6,0),mesh(new T.SphereGeometry(.45,20,14),gold,s*5.6,4.9,0));
  const L=new T.PointLight(0xffb75a,0,0,2);L.position.set(0,0,8);g.add(L);const c=new T.Color();
  g.userData={lit(k,t){for(let i=0;i<N;i++){const on=k*(.32+.68*(((i-Math.floor(t*9))%3+3)%3===0?1:.25));c.setRGB(.35+1.5*on,.22+1.15*on,.1+.6*on);bulb.setColorAt(i,c);c.setRGB(on,on*.9,on*.75);halo.setColorAt(i,c)}bulb.instanceColor.needsUpdate=halo.instanceColor.needsUpdate=true;L.intensity=420*k;panel.material.color.setScalar(.35+.65*k)}};
  return g
}

// ---------- the tomato ----------
export function tomato(){
  const g=new T.Group(),G=new T.SphereGeometry(3,64,48),p=G.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),q=Math.hypot(x,z)/3,k=1.08*(1+.018*Math.cos(a*5)*q);p.setXYZ(i,x*k,y*.9-(y>0?1.1:-.3)*Math.exp(-q*q*9),z*k)}G.computeVertexNormals();
  g.add(mesh(G,new T.MeshPhysicalMaterial({color:0xd81408,roughness:.22,clearcoat:1,clearcoatRoughness:.08,sheen:.3,sheenColor:new T.Color(0xff7a3d)})));
  const green=new T.MeshPhysicalMaterial({color:0x3f8a1e,roughness:.55,side:T.DoubleSide});
  for(let i=0;i<6;i++){const L=new T.PlaneGeometry(.75,2.3,4,12),q=L.attributes.position;for(let j=0;j<q.count;j++){const v=(q.getY(j)+1.15)/2.3;q.setXYZ(j,q.getX(j)*Math.sin(PI*Math.min(1,v*.8+.2))*1.3,.35*Math.sin(v*3)-.7*v*v,v*2.3)}L.computeVertexNormals();const l=mesh(L,green,0,1.75,0);l.rotation.y=i*PI/3+.2;g.add(l)}
  g.add(mesh(new T.CylinderGeometry(.16,.26,1.3,12),green,0,2.1,0));return g
}
// Pulp on the glass: soft blobs that merge like liquid, lit in the shader, with drips that run down.
export function splat(){
  const B=[],put=(x,y,q,drip=0)=>B.push(new T.Vector4(x,y,q,drip));put(0,0,.27);
  for(let i=0;i<9;i++){const a=i/9*PI*2+rnd()*.5,d=.25+rnd()*.1;put(Math.cos(a)*d,Math.sin(a)*d,.075+rnd()*.055)}
  for(let i=0;i<17;i++){const a=i/17*PI*2+rnd()*.3,d=.42+rnd()*.3;put(Math.cos(a)*d,Math.sin(a)*d,.012+rnd()*.034)}
  for(let i=0;i<5;i++)put(-.24+i*.12+rnd()*.05,-.2-rnd()*.06,.03+rnd()*.022,.35+rnd()*.7);
  const u={t:{value:0},b:{value:B},fade:{value:1}};
  const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthTest:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float t;uniform float fade;uniform vec4 b[${B.length}];
  float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float field(vec2 p){float s=0.,g=1.-exp(-t*16.);p+=.012*(vec2(noise(p*14.),noise(p*14.+7.))-.5);for(int i=0;i<${B.length};i++){vec4 k=b[i];vec2 q=p-k.xy*g;if(k.w>0.)q.y+=clamp(-q.y,0.,k.w*(1.-exp(-t*.75)));float w=k.z*k.z*g/(dot(q,q)+.00012);s+=min(w*w*w,60.);}return s;}
  float h(vec2 p){float f=field(p);return .55*(1.-exp(-1.1*max(f-.8,0.)))+.1*noise(p*13.)*smoothstep(3.,14.,f)+.02*noise(p*40.)*smoothstep(3.,14.,f);}
  void main(){vec2 p=(v-.5)*vec2(1.2,2.);p.y-=.3;float f=field(p);float a=smoothstep(.86,1.14,f);if(a<.01)discard;float e=.0035,c=h(p);vec3 n=normalize(vec3(c-h(p+vec2(e,0)),c-h(p+vec2(0,e)),e*3.2));
  float thick=smoothstep(1.,3.2,f);float pulp=smoothstep(.42,.72,noise(p*9.+3.))*smoothstep(6.,30.,f);vec3 col=mix(vec3(.80,.07,.02),vec3(.98,.17,.05),thick);col=mix(col,vec3(1.,.42,.2),pulp*.75);col*=.93+.14*noise(p*26.);
  // Seeds, floating in the thicker middle.
  vec2 g=p*13.,c0=floor(g);vec2 o=vec2(hash(c0),hash(c0+9.))*.5+.25;vec2 q=fract(g)-o;float an=hash(c0+3.)*6.28;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;float sd=smoothstep(.17,.11,length(q*vec2(1.,1.9)))*step(.5,hash(c0+5.))*smoothstep(4.,12.,f);col=mix(col,vec3(1.,.86,.45)*(.75+.5*(.2-length(q))),sd*.92);
  vec3 L1=normalize(vec3(-.5,.75,.6)),L2=normalize(vec3(.7,.2,.5)),V=vec3(0,0,1);float df=.5+.6*max(dot(n,L1),0.);float s1=pow(max(dot(n,normalize(L1+V)),0.),70.),s2=pow(max(dot(n,normalize(L2+V)),0.),26.);float fr=pow(1.-n.z,2.);
  col=col*(.55+.6*df)+vec3(1.,.96,.9)*s1*.9+vec3(1.,.45,.6)*s2*.28+vec3(1.,.4,.25)*fr*.22;gl_FragColor=vec4(col,a*fade*mix(.94,1.,thick));}`}));
  m.renderOrder=9;m.userData.u=u;return m
}
