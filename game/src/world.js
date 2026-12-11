import {COLS,ROWS,MAX_HP,REGIONS,QUESTS,GEAR,ENEMIES,regionAt} from './config.js';

export function createWorld(random, seed = 7) {
 let s;
 const key = (x,y) => `${x},${y}`;
 const distance = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
 const log = text => { s.log.push(text); if(s.log.length>80) s.log.shift(); };
 const at = (x,y) => s.map[y]?.[x] ?? '^';
 const enemyAt = (x,y) => s.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y);
 const region = () => regionAt(s.player.x,s.player.y);
 function addEnemy(type,x,y,returning=false) {s.enemies.push({type,x,y,hp:ENEMIES[type].hp,returning,alert:false});}
 function reset() {
  random.reset?.();
  s={seed,quest:seed%3,questName:QUESTS[seed%3],targetRegion:7+(Math.floor(seed/3)%3),map:[],items:[],enemies:[],gates:[],rubble:[],fog:[],shortcut:null,player:{x:4,y:5},hp:MAX_HP,rations:4,gear:{},turns:0,kills:0,log:[],clue:'Unread — examine the ? waystone.',clueRead:false,changed:false,objective:false,status:'play',cause:'',encounter:null,slow:false};
  for(let y=0;y<ROWS;y++) {s.map[y]=[];for(let x=0;x<COLS;x++) {
   const boundary=x===0||x===77||y===0||y===33||x===26||x===52||y===11||y===22;
   const r=random();
   s.map[y][x]=boundary?'#':r<.035?'T':r<.06?'^':r<.07?'~':'.';
  }}
  // Every room has a guaranteed cross and a clear interior ring. Decoration cannot sever it.
  for(let r=1;r<=9;r++) {
   const ox=((r-1)%3)*26, oy=Math.floor((r-1)/3)*11, cy=oy+5;
   for(let x=ox+1;x<Math.min(ox+26,77);x++) s.map[cy][x]=',';
   for(let y=oy+1;y<Math.min(oy+11,33);y++) s.map[y][ox+13]=',';
  }
  for(const x of [26,52]) for(const y of [5,16,27]) {s.map[y][x]='=';s.gates.push({x,y});}
  for(const y of [11,22]) for(const x of [13,39,65]) {s.map[y][x]='=';s.gates.push({x,y});}
  // A rope bridge is optional; the safe cross remains connected without rope.
  for(let x=16;x<=20;x++) s.map[8][x]=' ';
  const place=(type,x,y)=>{s.map[y][x]=',';s.items.push({type,x,y});};
  place('lantern',7,5);place('sword',10,5);place('rope',30,5);place('pick',35,5);
  place('cloak',56,5);place('torch',61,5);place('ward',10,16);
  for(const [x,y] of [[18,5],[44,5],[69,5],[18,16],[44,16],[69,16],[13,27],[39,27],[65,27]]) place('ration',x,y);
  s.waystone={x:6,y:5};s.map[5][6]='?';s.home={x:4,y:5};
  s.target={x:((s.targetRegion-1)%3)*26+13,y:28};s.map[28][s.target.x]=',';
  const requirement=['a Lantern','the Ward Charm','a Sword'][s.quest];
  s.trueClue=`Region ${s.targetRegion}, ${REGIONS[s.targetRegion-1]} — bring ${requirement}.`;
  addEnemy('w',21,5);addEnemy('c',45,7);addEnemy('w',70,7);addEnemy('G',16,16);
  addEnemy('s',44,18);addEnemy('c',68,17);addEnemy('w',18,29);addEnemy('G',46,29);
  if(s.quest===2) addEnemy('B',s.target.x,s.target.y);
  // Carve a route to each placed object, then assert every traversable cell is connected.
  const points=[...s.items,s.target,...s.enemies];
  for(const p of points) {const cy=Math.floor(p.y/11)*11+5;for(let y=Math.min(p.y,cy);y<=Math.max(p.y,cy);y++) if(![11,22].includes(y)) s.map[y][p.x]=',';}
  repairConnectivity();
  log('The mountain calls once. Learn its secret; return alive.');
  return s;
 }
 function flood() {
  const seen=new Set([key(s.home.x,s.home.y)]),queue=[s.home];
  for(let i=0;i<queue.length;i++) for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {const x=queue[i].x+dx,y=queue[i].y+dy,k=key(x,y);if(!seen.has(k)&&!['#','^','T','~',' '].includes(at(x,y))) {seen.add(k);queue.push({x,y});}}
  return seen;
 }
 function repairConnectivity() {
  // Isolated decorative pockets become rock. Main crosses and all objects remain reachable.
  const seen=flood();
  for(let y=1;y<33;y++)for(let x=1;x<77;x++)if(!seen.has(key(x,y))&&['.',','].includes(at(x,y)))s.map[y][x]='^';
  s.connectedRegions=[...new Set([...seen].map(k=>{const [x,y]=k.split(',').map(Number);return regionAt(x,y);} ))];
  if(s.connectedRegions.length!==9||s.items.some(p=>!seen.has(key(p.x,p.y)))||!seen.has(key(s.target.x,s.target.y))) throw Error('Pass connectivity assertion failed');
 }
 function hurt(amount,cause) {s.hp=Math.max(0,s.hp-amount);if(s.hp===0){s.status='dead';s.cause=cause;log(cause);}}
 function examine() {
  if(distance(s.player,s.waystone)<=1) {s.clue=s.trueClue;s.clueRead=true;log(`WAYSTONE: ${s.trueClue}`);}
  else log(`Region ${region()}: ${REGIONS[region()-1]}. ${region()===5?'The Hollow drinks unlit life.':region()===7?'Snow bites the unprotected.':'The trail remembers every footfall.'}`);
 }
 function change() {
  if(s.changed)return;
  s.changed=s.objective=true;
  for(const p of [{x:13,y:22},{x:39,y:22},{x:26,y:16}]) {s.map[p.y][p.x]='#';s.rubble.push(p);}
  s.shortcut={x:45,y:22};s.map[22][45]='+';for(let y=16;y<=27;y++)if(y!==22)s.map[y][45]=',';
  for(const [type,x,y] of [['G',35,16],['c',43,16],['s',48,18],['w',18,16]]) {s.map[y][x]=',';addEnemy(type,x,y,true);}
  for(const r of [4,5]) for(let x=(r-1)%3*26+5;x<(r-1)%3*26+23;x++) {const y=18;s.fog.push({x,y});if(at(x,y)==='.')s.map[y][x]=',';}
  log('THE MOUNTAIN STIRS — THE PASS HAS CHANGED!');
  log('Three gates buried. New + shortcut at (45,22). Return to <.');
 }
 function get() {
  const i=s.items.findIndex(p=>p.x===s.player.x&&p.y===s.player.y);
  if(i>=0) {const item=s.items.splice(i,1)[0];if(item.type==='ration') {s.rations+=3;log('Found a cache: +3 rations. Q heals 5; T lures.');}else{s.gear[item.type]=true;log(`Equipped ${GEAR[item.type][1]}. The pass opens a little.`);}}
  if(distance(s.player,s.target)===0&&!s.objective) {
   if(s.quest===0) {if(s.gear.lantern){log('The Sun Relic is yours. It pulses like a second heart.');change();}else log('Something is hidden in the unlit vault. Find a Lantern.');}
   if(s.quest===1) {if(s.gear.ward){log('The Ward Charm breaks the shrine. The curse is ended.');change();}else{hurt(3,'Consumed by the shrine curse');log('The shrine curses you! Bring a Ward Charm.');}}
  }
 }
 const damage = e => e.type==='B'&&!s.gear.sword?0:e.type==='G'?(s.gear.pick?6:s.gear.sword?1:2):s.gear.sword?5:s.gear.pick?4:2;
 function fight(e) {
  const n=damage(e);e.hp-=n;
  log(n?`You strike ${ENEMIES[e.type].name} for ${n}. ${Math.max(0,e.hp)} HP remain.`:'Bare blows bounce off the Beast. Find a Sword!');
  if(e.hp<=0){s.kills++;log(`${ENEMIES[e.type].name} falls.`);if(e.type==='B')change();}
 }
 function lure(e) {
  if(!s.rations){log('No rations left. The bait pouch is empty.');return;}
  if(e.type==='B'||e.type==='G'){log(`${ENEMIES[e.type].name} ignores food. No ration spent.`);return;}
  s.rations--;e.hp=0;log(`${ENEMIES[e.type].name} follows your ration out of the pass. No kill.`);
 }
 function enemiesTurn(immune=null) {
  for(const e of s.enemies) {
   if(e.hp<=0||s.status!=='play'||e===immune)continue;
   const d=distance(e,s.player);
   if(e.type==='w'&&s.gear.torch&&d<=3)continue;
   if(d===1) {hurt(ENEMIES[e.type].damage,`Slain by ${ENEMIES[e.type].name.toLowerCase()} in Region ${region()}`);if(e.type==='c'&&s.rations){s.rations--;log('A crow claws you and steals a ration!');}continue;}
   if(e.type==='B')continue;
   if(d>6&&random()>.12)continue;
   let dx=0,dy=0;
   if(d<=6){if(Math.abs(e.x-s.player.x)>Math.abs(e.y-s.player.y))dx=Math.sign(s.player.x-e.x);else dy=Math.sign(s.player.y-e.y);}
   else {const dir=Math.floor(random()*4);dx=[1,-1,0,0][dir];dy=[0,0,1,-1][dir];}
   const x=e.x+dx,y=e.y+dy;
   if(!['#','T','^','~',' '].includes(at(x,y))&&!enemyAt(x,y)&&distance({x,y},s.player)>0){e.x=x;e.y=y;}
  }
 }
 function updateEncounter() {s.encounter=s.enemies.find(e=>e.hp>0&&distance(e,s.player)===1)??null;}
 function step(action) {
  const before={changed:s.changed,status:s.status};
  if(s.status!=='play'||!action||action.type==='idle')return {turn:false};
  let immune=null;
  if(action.type==='move') {
   const x=s.player.x+action.dx,y=s.player.y+action.dy,tile=at(x,y),e=enemyAt(x,y);
   if(e){s.encounter=e;log(`${ENEMIES[e.type].name} blocks you. Choose 1 / 2 / 3.`);return {encounter:true,turn:false};}
   if(['T','^','~'].includes(tile)||tile==='#'&&!s.rubble.some(p=>p.x===x&&p.y===y)){log('Stone, trees and deep water bar the way.');return {turn:false};}
   if(tile==='#'){if(s.gear.pick){s.map[y][x]='+';log('Your Iron Pick breaks the avalanche rubble.');}else{log('Avalanche rubble. An Iron Pick could break it.');return {turn:false};}}
   else if(tile===' '&&!s.gear.rope){hurt(4,'Fell into the chasm');log('The edge crumbles! Rope is needed to cross.');}
   else if(s.slow){s.slow=false;log('Fog costs a turn. You find your footing.');}
   else {s.player={x,y};s.slow=s.changed&&s.fog.some(p=>p.x===x&&p.y===y);if(x===s.waystone.x&&y===s.waystone.y)examine();}
  } else if(action.type==='get')get();
  else if(action.type==='examine')examine();
  else if(action.type==='eat'){if(s.rations){s.rations--;s.hp=Math.min(MAX_HP,s.hp+5);log('You eat a ration. +5 HP.');}else log('No food remains.');}
  else if(action.type==='throw'||action.type==='choice') {
   const e=s.encounter;
   if(!e){log('No adjacent threat.');return {turn:false};}
   const choice=action.type==='throw'?2:action.choice;
   if(choice===1)fight(e);
   if(choice===2)lure(e);
   if(choice===3) {if(random()<.6){immune=e;const dirs=[[1,0],[-1,0],[0,1],[0,-1]];const escape=dirs.map(([dx,dy])=>({x:s.player.x+dx,y:s.player.y+dy})).find(p=>!['#','^','T','~',' '].includes(at(p.x,p.y))&&!enemyAt(p.x,p.y)&&distance(p,e)>1);if(escape){s.player=escape;log('You slip past. One turn; no wound.');}else log('No escape square! You hold your breath.');}else{hurt(ENEMIES[e.type].damage,`Caught sneaking by ${ENEMIES[e.type].name}`);immune=e;log('Your boot scrapes stone. The enemy strikes!');}}
  } else if(action.type!=='wait')return {turn:false};
  s.turns++;
  if(region()===5&&!s.gear.lantern)hurt(1,'Lost to the dark of the Hollow');
  if(region()===7&&!s.gear.cloak)hurt(1,'Frozen in the blizzard');
  enemiesTurn(immune);updateEncounter();
  if(s.status==='play'&&s.objective&&distance(s.player,s.home)===0){s.status='over';log('THE MOUNTAIN LETS YOU GO');}
  return {turn:true,changed:!before.changed&&s.changed,ended:before.status!==s.status,encounter:!!s.encounter};
 }
 reset();
 return {get state(){return s;},reset,step,damage,flood};
}
