// Deterministic expeditions. Every movement, pickup, meal and attack goes through world.step.
// Also exported for the DOM-free rules tests.
import {GEAR} from './config.js';
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function route(world,target) {
 const s=world.state,queue=[s.player],seen=new Set([`${s.player.x},${s.player.y}`]),prev=new Map();
 let end;
 for(let i=0;i<queue.length;i++) {
  const p=queue[i];if(p.x===target.x&&p.y===target.y){end=p;break;}
  for(const [dx,dy] of dirs) {
   const x=p.x+dx,y=p.y+dy,k=`${x},${y}`,t=s.map[y]?.[x];
   if(t===undefined||seen.has(k)||['^','T','~'].includes(t)||t==='#'&&(!s.gear.pick||!s.rubble.some(r=>r.x===x&&r.y===y))||t===' '&&!s.gear.rope)continue;
   if((y>=11&&y<22&&x>=26&&x<52&&!s.gear.lantern)||(y>=22&&x<26&&!s.gear.cloak))continue;
   seen.add(k);prev.set(k,p);queue.push({x,y});
  }
 }
 if(!end)return null;
 while(true){const p=prev.get(`${end.x},${end.y}`);if(!p)return null;if(p.x===s.player.x&&p.y===s.player.y)return {type:'move',dx:end.x-p.x,dy:end.y-p.y};end=p;}
}
export function travel(world,target,stop=()=>false) {
 let guard=0;
 while(world.state.status==='play'&&guard++<2500) {
  const s=world.state;
  if(stop(s))return 'stopped';
  if(s.hp<=10&&s.rations&&s.hp<20){world.step({type:'eat'});continue;}
  if(s.encounter) {const e=s.encounter;world.step({type:'choice',choice:['w','c','s'].includes(e.type)&&s.rations>2?2:1});continue;}
  const cache=s.items.find(i=>i.x===s.player.x&&i.y===s.player.y);
  if(cache){world.step({type:'get'});continue;}
  if(s.player.x===target.x&&s.player.y===target.y)return 'arrived';
  const action=route(world,target);if(!action)throw Error(`No route to ${JSON.stringify(target)} at seed ${s.seed}`);
  world.step(action);
 }
 if(guard>=2500)throw Error('Autopilot turn guard');
 return world.state.status;
}
export function expedition(world,mode='end') {
 travel(world,world.state.waystone);
 for(const type of Object.keys(GEAR)) {
  const item=world.state.items.find(i=>i.type===type);if(!item)continue;
  const result=travel(world,item,s=>mode==='play'&&s.encounter?.type==='G'&&s.gear.pick);
  if(result==='stopped')return;
  if(world.state.status!=='play')return;
  world.step({type:'get'});
 }
 if(mode==='play') {
  const e=world.state.enemies.find(e=>e.type==='G'&&e.hp>0);
  if(e){travel(world,e,s=>s.encounter?.type==='G');return;}
 }
 // Restock from accessible caches before the long climb.
 for(const item of [...world.state.items].filter(i=>i.type==='ration'&&i.y<22)) {travel(world,item);if(world.state.status!=='play')return;world.step({type:'get'});}
 travel(world,world.state.target);if(world.state.status!=='play')return;
 world.step({type:'get'});
 if(!world.state.changed)throw Error('Expedition did not complete the quest');
 if(mode==='return') {travel(world,{x:39,y:20});return;}
 travel(world,world.state.home);
}
export function stageShot(name,world) {
 world.reset();
 if(name==='start'){world.step({type:'idle'});return {screen:'title'};}
 expedition(world,name);
 const s=world.state;
 return {screen:s.status==='play'?'play':s.status};
}
