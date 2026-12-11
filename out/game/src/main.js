// Boot, screen transitions and rendering. State is entirely in memory.
import {createRandom} from './random.js';
import {createWorld} from './world.js';
import {createInput} from './input.js';
import {createRenderer} from './render.js';
import {stageShot} from './shots.js';
const params=new URLSearchParams(location.search),parsed=Number.parseInt(params.get('seed')??'',10);
let seed=Number.isFinite(parsed)?parsed>>>0:7;
let world=createWorld(createRandom(seed),seed),screen='title',digits='',best=0,previous='play';
const canvas=document.getElementById('game'),renderer=createRenderer(canvas);
const shot=params.get('shot');
function paint(){renderer.draw(world.state,screen,{digits,best});}
if(shot){
 const scene=stageShot(shot,world);screen=scene.screen;
 requestAnimationFrame(()=>{paint();requestAnimationFrame(()=>{paint();window.__shotReady=true;document.getElementById('status').textContent=`Screenshot ready: ${screen}; seed ${seed}; turns ${world.state.turns}`;document.body.dataset.shotReady='true';});});
} else {
 const input=createInput(canvas);
 function fresh(n){seed=n>>>0;world=createWorld(createRandom(seed),seed);screen='play';digits='';}
 function frame(){
  for(const a of input.take()){
   if(screen==='title'){
    if(a.digit)digits=(digits+a.digit).slice(0,10);
    else if(a.type==='backspace')digits=digits.slice(0,-1);
    else if(a.type==='confirm')fresh(digits?Number(digits):params.has('seed')?seed:Math.floor(Math.random()*4294967296));
    else if(a.type==='help'){previous='title';screen='help';}
    continue;
   }
   if(a.type==='restart'&&['over','dead'].includes(screen)){fresh(Math.floor(Math.random()*4294967296));continue;}
   if(a.type==='help'){if(screen==='help')screen=previous;else{previous=screen;screen='help';}continue;}
   if(screen==='help'&&a.type==='confirm'){screen=previous;continue;}
   if(a.type==='pause'||screen==='paused'&&a.type==='confirm'){if(screen==='play')screen='paused';else if(screen==='paused')screen='play';continue;}
   if(screen==='play'){world.step(a);if(world.state.status!=='play'){screen=world.state.status;if(screen==='over')best=Math.max(best,world.state.kills*100+world.state.hp*10);}}
  }
  paint();document.getElementById('status').textContent=`${screen}. HP ${world.state.hp}. ${world.state.log.at(-1)}`;
  requestAnimationFrame(frame);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play')screen='paused';});
 requestAnimationFrame(frame);
}
