import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const canvas=document.querySelector('#scene');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,1000); camera.position.z=15;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.outputColorSpace=THREE.SRGBColorSpace;
const group=new THREE.Group(); scene.add(group);

const phrases=['FAVOUR','Favour ♥','i love you','forever','sweetheart','te amo','je t’aime','me & you','always','for Favour','Alex → Favour','made with love'];
const count=1500;
const positions=new Float32Array(count*3), targets=new Float32Array(count*3), sizes=new Float32Array(count);
function rand(a,b){return a+Math.random()*(b-a)}
function heartPoint(t,v){
  const x=16*Math.pow(Math.sin(t),3);
  const y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
  const scale=.18;
  const z=v;
  return [x*scale,y*scale,z];
}
for(let i=0;i<count;i++){
  positions[i*3]=rand(-12,12); positions[i*3+1]=rand(-8,8); positions[i*3+2]=rand(-6,4);
  const t=Math.random()*Math.PI*2, r=Math.sqrt(Math.random()), v=rand(-1.4,1.4)*(1-r*.35);
  const p=heartPoint(t,r*0.95);
  targets[i*3]=p[0]+rand(-.12,.12); targets[i*3+1]=p[1]+rand(-.12,.12); targets[i*3+2]=p[2]+rand(-.35,.35);
  sizes[i]=rand(0.7,1.9);
}
const geometry=new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.BufferAttribute(positions,3)); geometry.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uColor:{value:new THREE.Color('#ff79ad')},uPixelRatio:{value:Math.min(devicePixelRatio,2)},uOpacity:{value:0}},vertexShader:`attribute float aSize; uniform float uPixelRatio; varying float vSize; void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mvPosition; gl_PointSize=aSize*uPixelRatio*(70.0/-mvPosition.z); vSize=aSize;}`,fragmentShader:`uniform vec3 uColor; uniform float uOpacity; void main(){float d=distance(gl_PointCoord,vec2(.5)); float alpha=smoothstep(.5,0.05,d)*uOpacity; gl_FragColor=vec4(uColor,alpha);}`});
const particles=new THREE.Points(geometry,material); group.add(particles);

const phraseSprites=[];
function makeTextSprite(text){
 const c=document.createElement('canvas'); c.width=420;c.height=90; const ctx=c.getContext('2d');
 ctx.clearRect(0,0,c.width,c.height);ctx.font='500 26px DM Mono, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(255,170,200,.9)';ctx.shadowColor='rgba(255,80,150,.8)';ctx.shadowBlur=18;ctx.fillText(text,c.width/2,c.height/2);
 const tex=new THREE.CanvasTexture(c); const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:0}); const sprite=new THREE.Sprite(mat); sprite.scale.set(3.8,.82,1); sprite.position.set(rand(-8,8),rand(-5,5),rand(-3,2)); group.add(sprite); phraseSprites.push({sprite,target:new THREE.Vector3(rand(-3.3,3.3),rand(-2.2,2.7),rand(-1,1)),text});
}
phrases.forEach(makeTextSprite);

const intro=document.querySelector('#intro'), experience=document.querySelector('#experience'), run=document.querySelector('#runButton'), bar=document.querySelector('#progressBar'), status=document.querySelector('#statusText'), music=document.querySelector('#music');
let running=false, launchStart=0, progress=0, mouseX=0, mouseY=0;
function launch(){
 if(running)return; running=true; launchStart=performance.now(); intro.classList.add('hidden'); experience.classList.add('active'); experience.setAttribute('aria-hidden','false'); music.volume=.45; music.play().catch(()=>{});
}
run.addEventListener('click',launch);
let compile=0; const compileTimer=setInterval(()=>{compile=Math.min(100,compile+Math.random()*12+3);bar.style.width=compile+'%';if(compile>35)status.textContent='Mapping Favour’s heartbeat...';if(compile>72)status.textContent='Finding the perfect beat...';if(compile>=100){clearInterval(compileTimer);status.textContent='Heartbeat ready.'}},180);

function reset(){running=false;intro.classList.remove('hidden');experience.classList.remove('active');experience.setAttribute('aria-hidden','true');music.pause();music.currentTime=0;material.uniforms.uOpacity.value=0;for(let i=0;i<count;i++){positions[i*3]=rand(-12,12);positions[i*3+1]=rand(-8,8);positions[i*3+2]=rand(-6,4)}geometry.attributes.position.needsUpdate=true;phraseSprites.forEach(s=>s.sprite.material.opacity=0)}
document.querySelector('#replayButton').addEventListener('click',reset);

addEventListener('pointermove',e=>{mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);material.uniforms.uPixelRatio.value=Math.min(devicePixelRatio,2)});

const heartHit=document.querySelector('#heartHit'), overlay=document.querySelector('#messageOverlay'), close=document.querySelector('#closeMessage'), messageText=document.querySelector('#messageText');
const lines=['Dear Favour,','I coded this little heartbeat especially for you.','Every particle has a place. Every beat has a rhythm. And every line of code carries a little piece of this message.','So whenever you see this heart beating, remember that someone named Alex took the time to turn a few lines of code into something made especially for you.','Favour, this heartbeat was coded with you in mind. 💕'];
function openMessage(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');messageText.innerHTML='';let i=0;const show=()=>{if(i>=lines.length)return;const p=document.createElement('p');p.textContent=lines[i++];p.style.opacity='0';messageText.appendChild(p);requestAnimationFrame(()=>{p.style.transition='opacity .7s,transform .7s';p.style.opacity='1';p.style.transform='translateY(0)'});setTimeout(show,900)};show()}
function closeMessage(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true')}
heartHit.addEventListener('click',openMessage);heartHit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openMessage()});close.addEventListener('click',closeMessage);overlay.addEventListener('click',e=>{if(e.target===overlay)closeMessage()});

const clock=new THREE.Clock();
function animate(now){requestAnimationFrame(animate);const elapsed=clock.getElapsedTime();
 if(running){const t=Math.min((now-launchStart)/2600,1);const ease=1-Math.pow(1-t,3);material.uniforms.uOpacity.value=Math.min(1,ease);const pos=geometry.attributes.position.array;const beat=1+Math.pow(Math.max(0,Math.sin(elapsed*3.2)),18)*.085;for(let i=0;i<count;i++){const k=i*3;pos[k]+= (targets[k]*beat-pos[k])*(.025+ease*.045);pos[k+1]+=(targets[k+1]*beat-pos[k+1])*(.025+ease*.045);pos[k+2]+=(targets[k+2]*beat-pos[k+2])*(.025+ease*.045)}geometry.attributes.position.needsUpdate=true;phraseSprites.forEach((s,i)=>{s.sprite.material.opacity=Math.min(1,Math.max(0,(t-.25)*1.5));s.sprite.position.lerp(s.target,.025);s.sprite.position.multiplyScalar(1);});group.rotation.y+=(mouseX*.16-group.rotation.y)*.025;group.rotation.x+=(-mouseY*.1-group.rotation.x)*.025;group.scale.setScalar(beat)}renderer.render(scene,camera)}animate(performance.now());
