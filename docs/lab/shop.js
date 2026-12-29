// The video shop: neon signs, clapperboard, film countdown, badge, and concept scenes for the home page and play screen.
import {T,PI,clamp,lerp,smooth,canvas,tex,rnd,plastic,round,slab,mesh,fit,MONO,filmLabel} from './props.js'

// ---------- neon, bent from single-stroke letters like real glass tube ----------
const arc=(cx,cy,rx,ry,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=lerp(a,b,i/n)*PI/180;return[cx+rx*Math.cos(t),cy+ry*Math.sin(t)]});
const GLYPH={H:[[[0,0],[0,1]],[[.62,0],[.62,1]],[[0,.5],[.62,.5]]],O:[arc(.36,.5,.36,.5,90,450,34)],T:[[[0,1],[.64,1]],[[.32,1],[.32,0]]],
  S:[[...arc(.32,.745,.3,.255,20,250),...arc(.32,.25,.31,.25,80,-160)]],R:[[[0,0],[0,1],[.32,1],...arc(.34,.74,.26,.26,80,-90,10),[0,.48]],[[.3,.48],[.62,0]]],
  E:[[[.56,1],[0,1],[0,0],[.56,0]],[[0,.52],[.46,.52]]],A:[[[0,0],[.33,1],[.66,0]],[[.12,.34],[.54,.34]]],K:[[[0,0],[0,1]],[[.58,1],[.02,.45]],[[.2,.62],[.62,0]]],
  P:[[[0,0],[0,1],[.32,1],...arc(.34,.73,.27,.27,80,-90,10),[0,.46]]],L:[[[0,1],[0,0],[.54,0]]],M:[[[0,0],[.06,1],[.4,.3],[.74,1],[.8,0]]],I:[[[.05,0],[.05,1]]],X:[[[0,1],[.62,0]],[[.62,1],[0,0]]],
  '!':[[[.05,1],[.05,.32]],[[.05,.08],[.05,.0]]]};
const WIDTH={O:.72,M:.8,I:.1,A:.66,'!':.1};
export const lettering=(word,h,cx,cy,gap=.24)=>{const w=[...word].map(c=>WIDTH[c]??.62),tot=w.reduce((a,b)=>a+b,0)+gap*(w.length-1);let x=-tot/2;const out=[];[...word].forEach((c,i)=>{GLYPH[c].forEach(p=>out.push(p.map(([a,b])=>[cx+(x+a)*h,cy+(b-.5)*h])));x+=w[i]+gap});return out};
export const FLAME=[[[0,-1],[-.62,-.72],[-.78,-.1],[-.5,.42],[-.34,.1],[-.12,.62],[-.02,1.15],[.3,.72],[.62,.2],[.74,-.3],[.5,-.8],[0,-1]],[[0,-.72],[-.28,-.5],[-.2,-.1],[.02,.2],[.24,-.2],[.26,-.52],[0,-.72]]];
export function tubes(paths,color,r=.17){
  const g=new T.Group(),core=new T.MeshBasicMaterial({toneMapped:false}),glass=new T.MeshPhysicalMaterial({color,emissive:color,transparent:true,opacity:.55,roughness:.08,clearcoat:1,depthWrite:false}),steel=new T.MeshStandardMaterial({color:0xaab0bd,metalness:1,roughness:.3});
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const p of paths){const v=p.map(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);return new T.Vector3(x,y,0)}),c=v.length>4?new T.CatmullRomCurve3(v,false,'centripetal'):(()=>{const q=new T.CurvePath();for(let i=1;i<v.length;i++)q.add(new T.LineCurve3(v[i-1],v[i]));return q})();
    const n=Math.max(24,v.length*7);g.add(new T.Mesh(new T.TubeGeometry(c,n,r*.5,10),core),new T.Mesh(new T.TubeGeometry(c,n,r,14),glass));
    for(const e of [v[0],v.at(-1)])g.add(new T.Mesh(new T.SphereGeometry(r,14,10),glass).translateX(e.x).translateY(e.y),new T.Mesh(new T.SphereGeometry(r*.5,10,8),core).translateX(e.x).translateY(e.y),mesh(new T.CylinderGeometry(r*.55,r*.55,.9,10).rotateX(PI/2),steel,e.x,e.y,-.5))}
  // The glow is the same drawing, blurred: a tight halo and a wide spill.
  const pad=4.5,W=x1-x0+pad*2,H=y1-y0+pad*2,S=Math.min(40,1100/Math.max(W,H)),c=new T.Color(color),css=`rgb(${[c.r,c.g,c.b].map(k=>Math.round(255*Math.pow(k,1/2.2)))})`;
  const halo=tex(canvas(W*S|0,H*S|0,k=>{k.lineCap=k.lineJoin='round';k.strokeStyle=css;for(const [w,b,a] of [[r*S*2.2,.16*S,.75],[r*S*3,.62*S,.6],[r*S*6,1.7*S,.55]]){k.filter=`blur(${b}px)`;k.globalAlpha=a;k.lineWidth=w;for(const p of paths){k.beginPath();p.forEach(([x,y],i)=>k[i?'lineTo':'moveTo']((x-x0+pad)*S,(y1-y+pad)*S));k.stroke()}}}));
  const hm=new T.MeshBasicMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),h=new T.Mesh(new T.PlaneGeometry(W,H),hm);h.position.set((x0+x1)/2,(y0+y1)/2,.35);g.add(h);
  const col=new T.Color(color),white=new T.Color(1,1,1);
  g.userData={lit(k){core.color.copy(col).lerp(white,.72).multiplyScalar(.1+1.25*k);glass.emissiveIntensity=.06+1.5*k;hm.color.setScalar(k)}};g.userData.lit(1);return g
}
export function bricks(w=30,h=40){
  const paint=(bump)=>canvas(1024,1024,(k,W)=>{k.fillStyle=bump?'#000':'#1d1430';k.fillRect(0,0,W,W);for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const X=x*128+(y%2)*64+4,Y=y*64+4,v=rnd();k.fillStyle=bump?`rgb(${150+v*80},${150+v*80},${150+v*80})`:`hsl(${262+v*22},${30+v*14}%,${17+v*11}%)`;k.beginPath();k.roundRect(X,Y,120,56,5);k.fill();for(let i=0;i<34;i++){k.fillStyle=`rgba(${rnd()>.5?'255,255,255':'0,0,0'},${rnd()*(bump?.3:.1)})`;k.fillRect(X+rnd()*116,Y+rnd()*52,1+rnd()*5,1+rnd()*3)}}});
  const a=tex(paint(false)),b=tex(paint(true),false);for(const t of [a,b]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/17,h/17)}
  const m=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:a,bumpMap:b,bumpScale:3,roughness:.82,envMapIntensity:.25}));m.castShadow=false;return m
}
export function hotStreak(){
  const g=new T.Group(),wall=bricks(34,46);wall.position.z=-1.6;g.add(wall);
  const flame=tubes(FLAME.map(p=>p.map(([x,y])=>[x*3,y*3+8.2])),0xff7a1a,.2),hot=tubes(lettering('HOT',4.6,0,1.8),0xff2f92,.23),streak=tubes(lettering('STREAK',3,0,-3.1,.2),0xff2f92,.19);
  const rr=[],s=round(18.2,20.2,2.4,0,3.1).getPoints(14);s.forEach(p=>rr.push([p.x,p.y]));rr.push(rr[0]);const frame=tubes([rr],0x18c8ff,.19);g.add(flame,hot,streak,frame);
  const L=[[0xff7a1a,0,8,5],[0xff2f92,0,0,6],[0x18c8ff,-8,-6,5],[0x18c8ff,8,-6,5]].map(([c,x,y,z])=>{const l=new T.PointLight(c,0,0,2);l.position.set(x,y,z);g.add(l);return l});
  g.userData={lit(a,b,c,d){flame.userData.lit(a);hot.userData.lit(b);streak.userData.lit(c);frame.userData.lit(d);L[0].intensity=130*a;L[1].intensity=150*(b+c)/2;L[2].intensity=L[3].intensity=70*d}};return g
}

// ---------- clapperboard ----------
export function slate(scene='1',take='1'){
  const g=new T.Group(),stripe=tex(canvas(1024,128,(k,w,h)=>{k.fillStyle='#f5f1e6';k.fillRect(0,0,w,h);k.fillStyle='#15151a';for(let x=-128;x<w;x+=170){k.beginPath();k.moveTo(x,h);k.lineTo(x+85,h);k.lineTo(x+85+90,0);k.lineTo(x+90,0);k.fill()}for(let i=0;i<500;i++){k.fillStyle=`rgba(80,60,40,${rnd()*.12})`;k.fillRect(rnd()*w,rnd()*h,1+rnd()*8,1)}}));
  const chalk='"Permanent Marker","Marker Felt",cursive',face=tex(canvas(1200,860,(k,w,h)=>{k.fillStyle='#1b1d24';k.fillRect(0,0,w,h);for(let i=0;i<70;i++){k.strokeStyle=`rgba(255,255,255,${rnd()*.035})`;k.lineWidth=20+rnd()*60;k.beginPath();const y=rnd()*h;k.moveTo(rnd()*w,y);k.lineTo(rnd()*w,y+rnd()*80-40);k.stroke()}
    k.strokeStyle='#eceae2';k.lineWidth=6;k.strokeRect(24,24,w-48,h-48);for(const y of [250,560]){k.beginPath();k.moveTo(24,y);k.lineTo(w-24,y);k.stroke()}k.beginPath();k.moveTo(w/2,250);k.lineTo(w/2,560);k.stroke();
    k.fillStyle='#eceae2';k.font='600 44px Outfit,sans-serif';k.textAlign='left';k.fillText('Production',56,84);k.fillText('Scene',56,312);k.fillText('Take',w/2+36,312);k.fillText('Director',56,622);k.textAlign='center';k.fillStyle='#fffef8';
    k.font=`135px ${chalk}`;k.fillText('PLOTMIX',w/2+60,206);k.font=`225px ${chalk}`;k.fillText(scene,w/4+20,530);k.fillText(take,w*.75+20,530);k.font=`120px ${chalk}`;k.fillText('YOU',w/2+30,770);k.globalCompositeOperation='destination-out'}));
  g.add(mesh(slab(round(15.6,11.2,.4),.7,.12),plastic(0x15161b),0,-1.5,-.7));const f=mesh(new T.PlaneGeometry(15,10.75),new T.MeshPhysicalMaterial({map:face,roughness:.75,clearcoat:.15}),0,-1.5,.02);f.castShadow=false;g.add(f);
  const bar=()=>{const b=new T.Group();b.add(mesh(slab(round(15.6,1.9,.25),.9,.12),plastic(0x15161b),0,0,-.8));const p=mesh(new T.PlaneGeometry(15.3,1.66),new T.MeshPhysicalMaterial({map:stripe,roughness:.4,clearcoat:.5}),0,0,.115);p.castShadow=false;b.add(p);return b};
  const low=bar();low.position.set(0,5.15,.05);g.add(low);const arm=new T.Group(),up=bar();up.position.set(7.3,1,0);arm.position.set(-7.3,6.05,.05);arm.add(up);g.add(arm);
  const steel=new T.MeshStandardMaterial({color:0xc4c8d2,metalness:1,roughness:.25});g.add(mesh(slab(round(2.2,3.7,.3),.18,.05),steel,-6.8,6.05,.17));for(const [x,y] of [[-7.4,7.2],[-6.2,7.2],[-7.4,4.9],[-6.2,4.9]])g.add(mesh(new T.SphereGeometry(.19,16,10),steel,x,y,.36));
  g.userData={open(k){arm.rotation.z=k*.62}};return g
}

// ---------- old film countdown, all in one shader ----------
export function leader(){
  const digits=tex(canvas(1024,384,(k)=>{k.fillStyle='#fff';k.textAlign='center';k.font=`300px ${MONO}`;['3','2','1'].forEach((d,i)=>k.fillText(d,170+i*342,300))}));
  const u={t:{value:0},n:{value:0},p:{value:0},d:{value:digits}};
  const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float t,n,p;uniform sampler2D d;
  float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float fr=floor(t*18.);vec2 q=(v-.5)*vec2(1.2,2.);q+=(vec2(h(vec2(fr,1.)),h(vec2(fr,2.)))-.5)*.012;float r=length(q);float ink=0.;
  vec3 paper=mix(vec3(.93,.86,.70),vec3(.80,.70,.53),smoothstep(.1,1.15,r));paper*=.93+.1*ns(q*5.+fr);
  float a=atan(q.x,q.y)/6.28318;a=a<0.?a+1.:a;float wedge=smoothstep(.004,-.004,a-p);paper=mix(paper,paper*vec3(.60,.53,.47),wedge);
  float w=.0055;ink=max(ink,smoothstep(w,w*.4,abs(q.x)));ink=max(ink,smoothstep(w,w*.4,abs(q.y)));ink=max(ink,smoothstep(.009,.005,abs(r-.47)));ink=max(ink,smoothstep(.009,.005,abs(r-.41)));vec2 dir=vec2(sin(p*6.28318),cos(p*6.28318));float hand=smoothstep(.007,.003,abs(q.x*dir.y-q.y*dir.x))*step(0.,dot(q,dir));ink=max(ink,hand);
  vec2 duv=vec2(q.x/.9+.5,q.y/1.0125+.5);float dg=0.,sh=0.;if(all(greaterThan(duv,vec2(0)))&&all(lessThan(duv,vec2(1)))){dg=texture2D(d,vec2((duv.x+n)/3.,duv.y)).a;}vec2 s=duv+vec2(-.018,.018);if(all(greaterThan(s,vec2(0)))&&all(lessThan(s,vec2(1))))sh=texture2D(d,vec2((s.x+n)/3.,s.y)).a;
  vec3 c=mix(paper,vec3(.11,.07,.07),ink*.82);c=mix(c,vec3(.35,.06,.12),sh*.55);c=mix(c,vec3(.10,.05,.07),dg);
  // Wear: grain, dust, hairs and running scratches.
  c*=.86+.26*h(q*700.+fr);for(int i=0;i<3;i++){float k=float(i);float x=(h(vec2(floor(t*3.+k*.3),k))-.5)*1.1+.01*sin(q.y*7.+k);c+=.3*smoothstep(.0028,.0,abs(q.x-x))*step(.35,h(vec2(floor(t*5.),k+4.)))*ns(vec2(q.y*6.,fr));}
  for(int i=0;i<7;i++){float k=float(i);vec2 o=vec2(h(vec2(fr,k))-.5,h(vec2(k,fr))-.5)*vec2(1.2,2.);float s=.004+.014*h(vec2(k,fr+3.));c*=1.-.8*smoothstep(s,s*.3,length((q-o)*vec2(1.,.6+h(vec2(k,9.))))+.004*ns(q*120.));}
  c*=1.-.62*smoothstep(.55,1.2,r);c*=.97+.05*h(vec2(fr,5.));gl_FragColor=vec4(c,1.);}`}));m.userData.u=u;return m
}

// ---------- badge: a gold film reel on a ribbon ----------
export function reelBadge(){
  const g=new T.Group(),coin=new T.Group(),gold=new T.MeshPhysicalMaterial({color:0xffb92e,metalness:1,roughness:.2,envMapIntensity:1.5}),deep=new T.MeshPhysicalMaterial({color:0x4a1f08,metalness:.9,roughness:.5});
  const sh=new T.Shape();sh.absarc(0,0,5.6,0,PI*2);for(let i=0;i<5;i++){const a=PI/2+i*PI*2/5,p=new T.Path();p.absarc(3.35*Math.cos(a),3.35*Math.sin(a),1.24,0,PI*2);sh.holes.push(p)}
  for(const z of [-.8,.35])coin.add(mesh(slab(sh,.45,.12),gold,0,0,z));coin.add(mesh(new T.CylinderGeometry(4.9,4.9,.8,70,1).rotateX(PI/2),deep,0,0,0));
  for(const s of [-1,1]){coin.add(mesh(new T.TorusGeometry(5.45,.2,14,90),gold,0,0,s*.75));const st=new T.Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,q=i%2?.62:1.4;st[i?'lineTo':'moveTo'](q*Math.cos(a),q*Math.sin(a))}const m=mesh(slab(st,.5,.12),new T.MeshPhysicalMaterial({color:0xe8174f,metalness:.2,roughness:.15,clearcoat:1}),0,0,s>0?.75:-1.25);coin.add(m);for(let i=0;i<30;i++){const a=i/30*PI*2;coin.add(mesh(new T.SphereGeometry(.15,10,8),gold,4.95*Math.cos(a),4.95*Math.sin(a),s*.82))}}
  g.add(coin);
  const rib=(s)=>{const G=new T.PlaneGeometry(2.6,10,16,50),q=G.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),v=(5-y)/10;q.setXYZ(i,x+s*(1+v*2.6)+.12*Math.sin(v*6),y-7-(v>.98?.9*(1-Math.abs(x)/1.3):0),-1.4+.35*Math.sin(v*7+s)+.1*Math.cos(x*2))}G.computeVertexNormals();return mesh(G,new T.MeshPhysicalMaterial({color:s<0?0x0a86b8:0xd81e78,roughness:.5,sheen:.35,sheenColor:new T.Color(0xffffff),side:T.DoubleSide}))};g.add(rib(-1),rib(1));
  g.userData={coin};return g
}

// ---------- shop shelves full of tapes ----------
export function stacks(rows=5,z=-13){
  const g=new T.Group(),spine=tex(canvas(1024,256,(k,w,h)=>{for(let i=0;i<8;i++){const x=i*128;k.fillStyle='#fff';k.fillRect(x,0,128,h);k.fillStyle=['#1c1d21','#16c1e6','#f864ac','#ffd84d','#5b4ae6','#e8344e','#20b46a','#f6a507'][i];if(i%3===0)k.fillRect(x,170,128,46);else if(i%3===1)k.fillRect(x+40,0,48,h);else{k.fillRect(x,20,128,16);k.fillRect(x,h-40,128,16)}k.fillStyle='rgba(20,18,30,.8)';for(let j=0;j<5+i%3;j++)k.fillRect(x+48,56+j*20,32,11);k.fillStyle='rgba(0,0,0,.4)';k.fillRect(x,0,7,h);k.fillRect(x+121,0,7,h)}}));
  const wood=plastic(0x4b2b7a,{roughness:.5}),col=[0xd9264d,0x13a3c7,0x6b4ff0,0xf2952a,0x1b1c24,0xe04c97,0x21936a,0xe9c53c].map(c=>new T.Color(c)),m=new T.Matrix4(),W=30;
  for(let v=0;v<8;v++){const G=new T.BoxGeometry(1.5,6.3,4.5),uv=G.attributes.uv;for(let i=16;i<20;i++)uv.setX(i,(uv.getX(i)+v)/8);const im=new T.InstancedMesh(G,new T.MeshPhysicalMaterial({map:spine,roughness:.6,clearcoat:.2,envMapIntensity:.5}),rows*4);let n=0;for(let y=0;y<rows;y++)for(let k=0;k<20;k++)if((k*5+y*3)%8===v&&n<rows*4){const lean=rnd()>.86?.09:0;im.setMatrixAt(n,m.makeRotationZ(lean).setPosition(-W/2+k*1.58,y*8.2-16.4+(rnd()*.1),rnd()*.5));im.setColorAt(n++,col[(v+y*3+k)%8].clone().multiplyScalar(.16+.1*rnd()))}im.count=n;im.castShadow=im.receiveShadow=true;g.add(im)}
  for(let y=0;y<=rows;y++)g.add(mesh(new T.BoxGeometry(W+6,.5,6),wood,0,y*8.2-19.85,0));g.add(mesh(new T.PlaneGeometry(W+10,60),plastic(0x1a1036),0,0,-2.6));g.position.z=z;return g
}
const caseArt=(title,sub,c1,c2,icon)=>tex(canvas(1280,470,(k,w,h)=>{const l=k.createLinearGradient(0,0,w,h);l.addColorStop(0,c1);l.addColorStop(1,c2);k.fillStyle=l;k.fillRect(0,0,w,h);k.save();k.translate(210,h/2);for(let i=0;i<24;i++){k.rotate(PI/12);k.fillStyle='rgba(255,255,255,.09)';k.beginPath();k.moveTo(0,0);k.lineTo(1500,-70);k.lineTo(1500,70);k.fill()}k.restore();
  ['#16c1e6','#f864ac','#ffd84d'].forEach((c,i)=>{k.fillStyle=c;k.fillRect(0,h-54+i*18,w,18)});
  k.save();k.translate(205,h/2-26);icon(k);k.restore();k.textAlign='left';k.lineJoin='round';const two=title.split(' ');two.forEach((t,i)=>{fit(k,t,w-460,two.length>1?142:150,MONO);const y=two.length>1?170+i*138:240;k.lineWidth=22;k.strokeStyle='#17131f';k.strokeText(t,410,y+7);k.fillStyle='#17131f';k.fillText(t,410,y+9);k.fillStyle=i?'#ffd84d':'#fff';k.fillText(t,410,y)});
  k.font='700 44px Outfit,sans-serif';k.fillStyle='#fff';k.fillText(sub,412,two.length>1?378:330);k.fillStyle='rgba(255,255,255,.16)';k.beginPath();k.moveTo(w*.62,0);k.lineTo(w*.72,0);k.lineTo(w*.55,h);k.lineTo(w*.45,h);k.fill()}));
const ink=(k,f,w=12)=>{k.fillStyle=f;k.fill();k.lineWidth=w;k.strokeStyle='#17131f';k.stroke()};
const ICON={cal(k){k.beginPath();k.roundRect(-112,-100,224,216,26);ink(k,'#fff');k.beginPath();k.roundRect(-112,-100,224,62,[26,26,0,0]);ink(k,'#e8344e');for(let i=0;i<9;i++){k.beginPath();k.roundRect(-78+i%3*58,-14+(i/3|0)*42,40,28,6);k.fillStyle=i===4?'#e8344e':'#c9cbe8';k.fill()}for(const x of [-56,56]){k.beginPath();k.roundRect(x-9,-124,18,46,9);ink(k,'#ffd84d',9)}},
  clap(k){k.beginPath();k.roundRect(-116,-34,232,150,18);ink(k,'#7a34e8');k.save();k.translate(-112,-48);k.rotate(-.26);k.beginPath();k.roundRect(0,-46,232,46,10);ink(k,'#fff');k.fillStyle='#17131f';for(let i=0;i<4;i++){k.beginPath();k.moveTo(14+i*58,-2);k.lineTo(40+i*58,-2);k.lineTo(62+i*58,-44);k.lineTo(36+i*58,-44);k.fill()}k.restore();k.font=`112px ${MONO}`;k.textAlign='center';k.fillStyle='#ffd84d';k.fillText('?',0,84)},
  watch(k){k.beginPath();k.roundRect(-20,-138,40,40,8);ink(k,'#ffd84d');k.beginPath();k.arc(0,12,112,0,7);ink(k,'#f864ac');k.beginPath();k.arc(0,12,80,0,7);ink(k,'#fff');k.beginPath();k.moveTo(0,12);k.arc(0,12,66,-PI/2,.5);k.closePath();k.fillStyle='#16c1e6';k.fill();k.beginPath();k.moveTo(0,12);k.lineTo(46,-36);k.lineWidth=15;k.lineCap='round';k.stroke()}};
const kern=()=>{const G=new T.SphereGeometry(1,22,16),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=.72+.3*Math.abs(Math.sin(x*3.1+1)*Math.sin(y*3.3+2)*Math.sin(z*2.9+.6))+.12*Math.sin(x*7+y*5);p.setXYZ(i,x*w,y*w,z*w)}G.computeVertexNormals();return G};
export function bucket(){
  const g=new T.Group(),st=tex(canvas(1024,512,(k,w,h)=>{for(let i=0;i<16;i++){k.fillStyle=i%2?'#fff8ea':'#d8142f';k.fillRect(i*64,0,64,h)}}));g.add(mesh(new T.CylinderGeometry(3.1,2.3,6,64,1,true),new T.MeshPhysicalMaterial({map:st,roughness:.45,clearcoat:.4,side:T.DoubleSide})),mesh(new T.TorusGeometry(3.1,.12,10,64).rotateX(PI/2),plastic(0xfff8ea),0,3,0));
  const N=74,m=new T.InstancedMesh(kern(),new T.MeshPhysicalMaterial({color:0xfff0c4,roughness:.6}),N),o=new T.Object3D(),c=new T.Color();for(let i=0;i<N;i++){const a=i*2.4,q=Math.sqrt(i/N)*2.7;o.position.set(q*Math.cos(a),3+1.7*(1-q*q/8)+rnd()*.3,q*Math.sin(a));o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.scale.setScalar(.6+rnd()*.25);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(rnd()>.25?0xfff6dc:0xffdc8a))}m.castShadow=true;g.add(m);return g
}
export function home(){
  const g=new T.Group();g.add(stacks());
  const p=tubes(lettering('PLOT',3.1,-3.45,12.6,.2),0xff2f92,.2),q=tubes(lettering('MIX',3.1,5.2,12.6,.2),0x18c8ff,.2);g.add(p,q);const bar=mesh(slab(round(19.2,5.8,.9),.5,.12),plastic(0x140b2b,{roughness:.3}),0,12.6,-1.5);g.add(bar);
  const L=[[0xff2f92,-5,12.6,3,70],[0x18c8ff,6,12.6,3,60],[0xffc98a,-14,-14,18,120]].map(([c,x,y,z,i])=>{const l=new T.PointLight(c,i,0,2);l.position.set(x,y,z);g.add(l);return l});
  const mk=(a,y,r)=>{const b=new T.Group(),e=plastic(0x17131f,{roughness:.25,clearcoat:1});b.add(mesh(slab(round(17,6.1,.45),2.2,.2),e,0,0,-2.2));const f=mesh(new T.PlaneGeometry(16.5,5.6),new T.MeshPhysicalMaterial({map:a,roughness:.6,clearcoat:.35,clearcoatRoughness:.25,envMapIntensity:.45}),0,0,.02);f.castShadow=false;b.add(f);b.position.set(0,y,3);b.rotation.z=r;g.add(b);return b};
  const boxes=[mk(caseArt('DAILY CHALLENGE','One film a day. Same for everyone.','#7a3df0','#d13fa8',ICON.cal),5.2,.018),mk(caseArt('STANDARD MODE','Ten scenes. One budget.','#2447e8','#16a7d8',ICON.clap),-1.5,-.016),mk(caseArt('SPEED RUN','Sixty seconds a card.','#e8344e','#f6950a',ICON.watch),-8.2,.014)];
  const desk=mesh(new T.BoxGeometry(44,2,16),new T.MeshPhysicalMaterial({color:0x2c1656,roughness:.22,clearcoat:1,clearcoatRoughness:.1}),0,-17.9,2);g.add(desk);const pop=bucket();pop.scale.setScalar(.62);pop.position.set(6.7,-15.05,6);g.add(pop);
  g.userData={boxes,p,q,L,pop};return g
}

// ---------- play screen: plot on the back of a rental case, letters on a marquee rail, player keys below ----------
const wrap=(k,t,x,y,w,lh)=>{let l='';for(const s of t.split(' ')){if(k.measureText(l+s).width>w){k.fillText(l.trim(),x,y);y+=lh;l=''}l+=s+' '}k.fillText(l.trim(),x,y);return y};
export function play(plot,words){
  const g=new T.Group();const back=stacks(5,-20);g.add(back);
  const box=new T.Group();box.add(mesh(slab(round(18.6,16.4,.7),1.8,.28),plastic(0x1a1626,{roughness:.22,clearcoat:1}),0,0,-1.8));
  const art=tex(canvas(1400,1220,(k,w,h)=>{k.fillStyle='#fffaf0';k.fillRect(0,0,w,h);const l=k.createLinearGradient(0,0,w,0);l.addColorStop(0,'#16c1e6');l.addColorStop(.5,'#8a5cf5');l.addColorStop(1,'#f864ac');k.fillStyle=l;k.fillRect(0,0,w,170);k.fillStyle='#17131f';k.fillRect(0,170,w,10);k.textAlign='left';k.fillStyle='#fff';k.lineJoin='round';k.lineWidth=16;k.strokeStyle='#17131f';k.font=`76px ${MONO}`;k.strokeText("WHAT'S THE TITLE?",60,116);k.fillText("WHAT'S THE TITLE?",60,116);
    k.fillStyle='#1c1d21';k.font='700 96px Outfit,sans-serif';wrap(k,plot,70,325,w-150,134);k.strokeStyle='#d9cfb8';k.lineWidth=5;k.beginPath();k.moveTo(70,h-150);k.lineTo(w-70,h-150);k.stroke();for(let i=0,x=w-330;i<34;i++){const q=3+rnd()*8;k.fillStyle='#1c1d21';k.fillRect(x,h-120,q,80);x+=q+3+rnd()*4;if(x>w-75)break}k.font='700 46px Outfit,sans-serif';k.fillText('Scene 1 of 10',70,h-62)}));
  const f=mesh(new T.PlaneGeometry(17.7,15.42),new T.MeshStandardMaterial({map:art,roughness:.95,envMapIntensity:.35}),0,0,.02);f.castShadow=false;box.add(f);box.position.set(0,6.6,1);g.add(box);
  // Letter tiles stand on a lit rail.
  const tiles=[],tm=new T.MeshPhysicalMaterial({color:0xfff6de,roughness:.3,clearcoat:.7,emissive:0xffd99a,emissiveIntensity:.16}),tg=slab(round(1.72,2.15,.28),.5,.14),steel=new T.MeshPhysicalMaterial({color:0xd6a23a,metalness:1,roughness:.25}),lt={};
  const face=c=>lt[c]??=new T.MeshBasicMaterial({map:tex(canvas(128,160,k=>{k.fillStyle='#b80f33';k.textAlign='center';k.font=`104px ${MONO}`;k.fillText(c,64,118)})),transparent:true});
  g.add(mesh(slab(round(19.4,3.5,.6),.8,.2),plastic(0xb0122f,{roughness:.25,clearcoat:1}),0,-4.4,-.6),mesh(new T.BoxGeometry(18.6,.22,.7),steel,0,-5.7,.6));const tot=words.length*1.9;[...words].forEach((c,i)=>{if(c===' ')return;const t=new T.Group();t.add(mesh(tg,tm,0,0,0));const q=new T.Mesh(new T.PlaneGeometry(1.5,1.88),face(c));q.position.z=.52;t.add(q);const bk=new T.Group();t.position.set(-tot/2+.95+i*1.9,-4.45,.45);g.add(t);tiles.push({t,q})});
  // The player's front panel: a glowing budget display and three real keys.
  const body=plastic(0x3b3c49,{roughness:.32,clearcoat:.6});g.add(mesh(slab(round(24,10.6,.6),2,.25),body,0,-12.2,-1));const dt=tex(canvas(1300,250,(k,w,h)=>{k.fillStyle='#020708';k.fillRect(0,0,w,h);k.strokeStyle='rgba(60,255,235,.05)';for(let x=0;x<w;x+=8){k.beginPath();k.moveTo(x,0);k.lineTo(x,h);k.stroke()}k.shadowColor='#19e6ff';k.shadowBlur=24;k.fillStyle='#7ff5ff';k.font=`64px ${MONO}`;k.textAlign='left';k.fillText('BUDGET',46,152);k.textAlign='right';k.font=`122px ${MONO}`;k.fillStyle='#ffd45e';k.shadowColor='#ff9d1a';k.fillText('$100M',w-46,170)}));
  g.add(mesh(slab(round(18.4,3.7,.3),.3,.08),plastic(0x060608),0,-9.4,.95));const dm=new T.Mesh(new T.PlaneGeometry(17.7,3.4),new T.MeshBasicMaterial({map:dt,toneMapped:false}));dm.position.set(0,-9.4,1.28);g.add(dm);
  const key=(x,w,c,t,s=150)=>{const k=new T.Group();k.add(mesh(slab(round(w,4,.5),1.1,.28),plastic(c,{roughness:.25,clearcoat:1}),0,0,0));const m=new T.Mesh(new T.PlaneGeometry(w*.92,3.3),new T.MeshBasicMaterial({transparent:true,map:tex(canvas(w*110|0,396,(q,W,H)=>{q.textAlign='center';q.fillStyle='#fff';q.strokeStyle='#17131f';q.lineWidth=20;q.lineJoin='round';if(t==='<<'||t==='>>'){q.translate(W/2,H/2);if(t==='<<')q.scale(-1,1);for(const o of [-88,2]){q.beginPath();q.moveTo(o,-72);q.lineTo(o+88,0);q.lineTo(o,72);q.closePath();q.stroke();q.fill()}}else{q.font=`${s}px ${MONO}`;q.strokeText(t,W/2,H/2+s*.36);q.fillText(t,W/2,H/2+s*.36)}}))}));m.position.z=1.13;k.add(m);k.position.set(x,-14.1,.9);g.add(k);return k};
  const keys=[key(-7.1,4.1,0x16b4dc,'<<'),key(0,9.1,0xf0489a,'GUESS',140),key(7.1,4.1,0xf6950a,'>>')];
  for(const [c,x,y,z,i] of [[0xff4fa8,-12,15,3,60],[0x18c8ff,12,15,3,60],[0xffd9a8,0,-1,14,40]]){const l=new T.PointLight(c,i,0,2);l.position.set(x,y,z);g.add(l)}
  g.userData={box,tiles,keys};return g
}
export const blankLabel=()=>tex(canvas(720,840,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);const l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'#16c1e6');l.addColorStop(.5,'#a77bf0');l.addColorStop(1,'#f864ac');g.fillStyle=l;g.fillRect(0,0,w,120);g.fillRect(0,h-70,w,70);g.strokeStyle='#b9c4dd';g.lineWidth=3;for(let y=260;y<h-90;y+=92){g.beginPath();g.moveTo(50,y);g.lineTo(w-50,y);g.stroke()}g.fillStyle='#5b6480';g.font='700 70px Outfit,sans-serif';g.textAlign='center';g.fillText('Blank tape',w/2,210)}))
