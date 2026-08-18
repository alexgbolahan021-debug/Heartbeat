import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const canvas=document.querySelector('#scene');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,1000);camera.position.z=16;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
const group=new THREE.Group();scene.add(group);

const phrases=['FAVOUR','Favour ♥','i love you','forever','sweetheart','te amo','je t’aime','me & you','always','for Favour','Alex → Favour','made with love','FAVOUR ♥','ALEX'];
const count=2800;const positions=new Float32Array(count*3),targets=new Float32Array(count*3),sizes=new Float32Array(count);
const rand=(a,b)=>a+Math.random()*(b-a);
// Uniformly fill the mathematical heart interior so the silhouette stays smooth instead of looking like a rough outline.
function heartSurface(){
 const t=Math.random()*Math.PI*2;
 const x=16*Math.pow(Math.sin(t),3)*.205;
 const y=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.205;
 // Keep the outer silhouette clean, while adding depth from the center outward.
 const depth=Math.sqrt(Math.random());
 const thickness=.72*Math.sqrt(Math.max(0,1-(x*x+y*y)/18));
 return [x*depth,y*depth,rand(-1.55,1.55)*thickness];
}
for(let i=0;i<count;i++){
 const k=i*3;positions[k]=rand(-13,13);positions[k+1]=rand(-9,9);positions[k+2]=rand(-7,5);
 const p=heartSurface();targets[k]=p[0];targets[k+1]=p[1];targets[k+2]=p[2];sizes[i]=rand(.75,2.1);
}
const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uColor:{value:new THREE.Color('#ff78ad')},uPixelRatio:{value:Math.min(devicePixelRatio,2)},uOpacity:{value:0}},vertexShader:`attribute float aSize;uniform float uPixelRatio;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aSize*uPixelRatio*(72./max(1.,-mv.z));}`,fragmentShader:`uniform vec3 uColor;uniform float uOpacity;void main(){float d=distance(gl_PointCoord,vec2(.5));float a=smoothstep(.5,.03,d)*uOpacity;gl_FragColor=vec4(uColor,a);}`});
const particles=new THREE.Points(geometry,material);group.add(particles);

const phraseSprites=[];
function makeTextSprite(text,index){
 const c=document.createElement('canvas');c.width=700;c.height=150;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.font='500 30px "DM Mono",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(255,190,215,.95)';ctx.shadowColor='rgba(255,70,145,.95)';ctx.shadowBlur=20;ctx.fillText(text,c.width/2,c.height/2);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:0});const sprite=new THREE.Sprite(mat);sprite.scale.set(4.8,1.03,1);sprite.position.set(rand(-8,8),rand(-5,5),rand(-4,2));group.add(sprite);
 const p=heartSurface();phraseSprites.push({sprite,target:new THREE.Vector3(p[0]*1.05,p[1]*1.05,p[2]*1.05),start:sprite.position.clone(),delay:index*.12});
}
phrases.forEach(makeTextSprite);

const intro=document.querySelector('#intro'),experience=document.querySelector('#experience'),run=document.querySelector('#runButton'),bar=document.querySelector('#progressBar'),status=document.querySelector('#statusText'),music=document.querySelector('#music');
let running=false,launchStart=0,mouseX=0,mouseY=0;
function launch(){if(running)return;running=true;launchStart=performance.now();intro.classList.add('hidden');experience.classList.add('active');experience.setAttribute('aria-hidden','false');music.volume=.45;music.play().catch(()=>{status.textContent='Heartbeat ready — tap again to start music.'});}
run.addEventListener('click',launch);
let compile=0;const compileTimer=setInterval(()=>{compile=Math.min(100,compile+Math.random()*12+3);bar.style.width=compile+'%';if(compile>35)status.textContent='Mapping Favour’s heartbeat...';if(compile>72)status.textContent='Finding the perfect beat...';if(compile>=100){clearInterval(compileTimer);status.textContent='Heartbeat ready.'}},180);
function reset(){running=false;intro.classList.remove('hidden');experience.classList.remove('active');experience.setAttribute('aria-hidden','true');music.pause();music.currentTime=0;material.uniforms.uOpacity.value=0;for(let i=0;i<count;i++){const k=i*3;positions[k]=rand(-13,13);positions[k+1]=rand(-9,9);positions[k+2]=rand(-7,5)}geometry.attributes.position.needsUpdate=true;phraseSprites.forEach(s=>{s.sprite.material.opacity=0;s.sprite.position.copy(s.start)})}
document.querySelector('#replayButton').addEventListener('click',reset);
addEventListener('pointermove',e=>{mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);material.uniforms.uPixelRatio.value=Math.min(devicePixelRatio,2)});

const heartHit=document.querySelector('#heartHit'),overlay=document.querySelector('#messageOverlay'),close=document.querySelector('#closeMessage'),messageText=document.querySelector('#messageText');
const lines=['Dear Favour,','I coded this little heartbeat especially for you.','Every particle has a place. Every beat has a rhythm. And every line of code carries a little piece of this message.','So whenever you see this heart beating, remember that someone named Alex took the time to turn a few lines of code into something made especially for you.','Favour, this heartbeat was coded with you in mind. 💕'];
function openMessage(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');messageText.innerHTML='';let i=0;const show=()=>{if(i>=lines.length)return;const p=document.createElement('p');p.textContent=lines[i++];p.style.opacity='0';p.style.transform='translateY(8px)';messageText.appendChild(p);requestAnimationFrame(()=>{p.style.transition='opacity .7s,transform .7s';p.style.opacity='1';p.style.transform='translateY(0)'});setTimeout(show,900)};show()}
function closeMessage(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true')}
heartHit.addEventListener('click',openMessage);heartHit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openMessage()});close.addEventListener('click',closeMessage);overlay.addEventListener('click',e=>{if(e.target===overlay)closeMessage()});

const clock=new THREE.Clock();
function animate(now){requestAnimationFrame(animate);const elapsed=clock.getElapsedTime();if(running){const t=Math.min((now-launchStart)/3200,1);const ease=1-Math.pow(1-t,3);material.uniforms.uOpacity.value=Math.min(1,ease);const pos=geometry.attributes.position.array;const beat=1+Math.pow(Math.max(0,Math.sin(elapsed*3.1)),16)*.11;const attraction=.025+ease*.055;for(let i=0;i<count;i++){const k=i*3;pos[k]+=(targets[k]*beat-pos[k])*attraction;pos[k+1]+=(targets[k+1]*beat-pos[k+1])*attraction;pos[k+2]+=(targets[k+2]*beat-pos[k+2])*attraction}geometry.attributes.position.needsUpdate=true;phraseSprites.forEach(s=>{const local=Math.max(0,Math.min(1,(now-launchStart-900-s.delay*100)/1200));s.sprite.material.opacity=local;s.sprite.position.lerp(s.target,.035)});
 // Slow continuous cinematic rotation, independent of the heartbeat pulse. Mouse movement adds only a subtle tilt.
 group.rotation.y+=0.0017;
 group.rotation.x+=(mouseY*.06-group.rotation.x)*.012;
 group.rotation.z+=(mouseX*.035-group.rotation.z)*.012;
 group.scale.setScalar(beat);
 }renderer.render(scene,camera)}animate(performance.now());
