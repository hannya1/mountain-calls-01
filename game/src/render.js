// Canvas presentation only. All rules, including displayed odds/damage, are data from the world.
import {COLS,ROWS,REGIONS,GEAR,ENEMIES,PAL as P,CREDIT,regionAt,QUESTS} from './config.js';
export function createRenderer(canvas) {
 const c=canvas.getContext('2d');
 const text=(str,x,y,size=16,color=P.paper,weight='normal')=>{c.font=`${weight} ${size}px monospace`;c.fillStyle=color;c.fillText(str,x,y);};
 const box=(x,y,w,h,fill=P.panel)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);c.strokeStyle=P.line;c.strokeRect(x+.5,y+.5,w,h);};
 const line=(x,y,w)=>{c.fillStyle=P.line;c.fillRect(x,y,w,1);};
 function wrap(str,x,y,width,size=16,color=P.paper,spacing=22) {
  const limit=Math.floor(width/(size*.61));let row='';
  for(const word of str.split(' ')){if((row+' '+word).length>limit){text(row,x,y,size,color);y+=spacing;row=word;}else row+=(row?' ':'')+word;}
  if(row){text(row,x,y,size,color);y+=spacing;}return y;
 }
 function footer(){text(CREDIT,28,706,12,P.muted);}
 function title(s,meta) {
  text('FIELD NOTES / A TURN-BASED EXPEDITION',52,50,15,P.mint);
  text('WHEN THE',50,114,51,P.paper,'bold');
  text('MOUNTAIN CALLS',50,173,51,P.gold,'bold');
  text('An ASCII roguelike — nine regions, one quest, one way back',54,207,17,P.muted);
  const mountain=[
   '                         /\\                          ',
   '                    /\\ /  \\   /\\                    ',
   '                   /  /    \\_/  \\                   ',
   '              /\\ /  / . ^  /    ^ \\                  ',
   '        /\\  /  \\/  /  ^  /  .     \\    /\\           ',
   '       /  \\/  ^    /    _/   ^  ^   \\__/  \\          ',
   '  ____/ T  /      _/ ,,,/      ^      /    ^ \\____     ',
   ' /   T   /  T   /  ,  /   T      T /  .       T  \\    ',
   '/  T    /    __/  , _/ T    T    _/  .   T       \\   ',
   '     T     _/   @,,/        T       .       T           ',
   ' ,,,,,,,,,/   ,,,/    T         T     T                  ',
   ' < HOME     ,/       THE PASS REMEMBERS.                 '
  ];
  mountain.forEach((row,i)=>text(row,48,260+i*23,19,i===9?P.gold:i>8?P.mint:'#76968f'));
  box(823,56,407,533);
  text('YOUR NEXT FOOTSTEP',847,89,18,P.gold,'bold');line(846,106,360);
  text(`SEED ${meta.digits||s.seed}`,847,143,29,P.paper,'bold');
  wrap('Type digits then Enter, or press Enter for a random seed.',847,177,355,16,P.muted);
  text('[ ENTER ] ANSWER THE CALL',847,250,19,P.mint,'bold');
  text('Arrows / WASD   move',847,299,17);
  text('G  get          E  examine',847,332,17);
  text('T  lure         Q  eat ration',847,365,17);
  text('1 / 2 / 3       encounter choice',847,398,16);
  text('H  help         P  pause',847,431,17);
  line(846,455,360);
  wrap('No clock. No second life. Read the waystone before you climb.',847,485,352,17,P.gold,25);
  text('01  RECOVER THE RELIC',53,591,18,P.gold);
  text('02  BREAK THE CURSE',453,591,18,P.mint);
  text('03  DRIVE OUT THE BEAST',841,591,18,P.red);
  text('Find it. Carry it home.',53,620,16,P.muted);
  text('Find the shrine. End it.',453,620,16,P.muted);
  text('Bring steel. Stand your ground.',841,620,16,P.muted);
  line(28,678,1224);footer();
 }
 function map(s) {
  const ox=28,oy=158,cw=9.1,ch=13;
  box(20,145,727,456,'#0c191e');
  const items=new Map(s.items.map(i=>[`${i.x},${i.y}`,i]));
  const enemies=new Map(s.enemies.filter(e=>e.hp>0).map(e=>[`${e.x},${e.y}`,e]));
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++) {
   let glyph=s.map[y][x],color=glyph==='#'?'#496069':glyph==='T'?'#517a69':glyph==='^'?'#6c7d85':glyph==='~'?'#71aabe':glyph==='='||glyph==='+'?P.gold:glyph==='?'?P.gold:glyph===','?'#658c7b':'#344c51';
   const k=`${x},${y}`,item=items.get(k),enemy=enemies.get(k),r=regionAt(x,y);
   if(r===5&&glyph==='.')color=s.gear.lantern?'#596378':'#272639';
   if(r===7&&glyph==='.') {color='#849ba5';glyph=':';}
   if(s.changed&&s.fog.some(p=>p.x===x&&p.y===y)&&glyph!== '#'){glyph=',';color='#9eabc1';}
   if(s.rubble.some(p=>p.x===x&&p.y===y)&&glyph==='#'){color=P.red;c.fillStyle='#633b32';c.fillRect(ox+x*cw-1,oy+y*ch-11,11,14);}
   if(item){glyph=item.type==='ration'?'%':GEAR[item.type][0];color=P.mint;}
   if(x===s.home.x&&y===s.home.y){glyph='<';color=P.gold;}
   if(!s.objective&&x===s.target.x&&y===s.target.y&&(s.quest!==0||s.gear.lantern)){glyph=['*','S','B'][s.quest];color=P.gold;}
   if(enemy){glyph=enemy.type;color=enemy.returning?P.red:ENEMIES[enemy.type].color;}
   if(x===s.player.x&&y===s.player.y){glyph='@';color='#071717';c.fillStyle=P.gold;c.fillRect(ox+x*cw-2,oy+y*ch-11,13,15);}
   text(glyph,ox+x*cw,oy+y*ch,14,color,'bold');
  }
  // Room labels sit on solid border rows, never covering walkable cells or objects.
  REGIONS.forEach((name,i)=>{const x=ox+(i%3)*26*cw+12,y=oy+Math.floor(i/3)*11*ch;c.fillStyle='#0c191e';c.fillRect(x-4,y-11,Math.min(222,(name.length+3)*8.4),14);text(`${i+1} ${name.toUpperCase()}`,x,y,12,regionAt(s.player.x,s.player.y)===i+1?P.gold:P.muted);});
 }
 function panel(s) {
  box(765,145,487,456);
  const x=785;
  text(s.changed?'THE PASS HAS CHANGED':'EVERY STEP IS A DECISION',x,174,20,s.changed?P.red:P.gold,'bold');
  if(s.changed) {
   text('RETURN: find a new way down',x,202,18,P.paper);
   text('#  3 gates buried   +  new shortcut',x,231,16,P.red);
   text('G c s w  arrivals   ,  slowing fog',x,255,16,P.muted);
  } else {
   text(`HP ${s.hp.toString().padStart(2,'0')} / 20`,x,211,25,P.mint,'bold');
   for(let i=0;i<20;i++){c.fillStyle=i<s.hp?P.mint:'#263e43';c.fillRect(x+i*13,225,10,8);}
   text(`TURNS ${s.turns}   KILLS ${s.kills}   FOOD ${s.rations}`,x,262,17,P.paper);
  }
  line(x,279,445);
  if(s.encounter){
   const e=s.encounter,info=ENEMIES[e.type];
   text(`ENCOUNTER / ${info.name.toUpperCase()}`,x,307,18,P.gold,'bold');
   text(`${e.type}  ${e.hp} HP  /  bite ${info.damage}${e.type==='c'?' + steals food':''}`,x,332,17,P.muted);
   let dmg=e.type==='G'?(s.gear.pick?6:s.gear.sword?1:2):e.type==='B'&&!s.gear.sword?0:s.gear.sword?5:s.gear.pick?4:2;
   const weakness=e.type==='G'?'Sword glances (1). Pick cracks (6).':e.type==='w'?'Torch keeps wolves at a distance.':e.type==='B'?'Only a real weapon can wound it.':'A ration buys a bloodless escape.';
   text(weakness,x,358,16,P.mint);
   const options=[['1','FIGHT',`${dmg} damage; risk ${info.damage} HP in reply.`],['2','LURE',e.type==='G'||e.type==='B'?'Ignores food. Save your rations.':`Spend 1 of ${s.rations} rations. Remove threat.`],['3','SNEAK','60% escape. Failure: enemy strikes.']];
   options.forEach(([n,title,detail],i)=>{const y=373+i*68;box(x,y,445,59,'#162c34');text(`[${n}] ${title}`,x+12,y+22,18,i===0?P.gold:P.paper,'bold');text(detail,x+12,y+46,15,P.muted);});
  }else{
   text(s.changed?'THE MOUNTAIN STIRS':'READ THE PASS',x,311,19,P.gold,'bold');
   let y=343;
   for(const t of s.changed?['The avalanche closed familiar gates.','Your Iron Pick can cut through # rubble.','The new + gate connects the lower pass.','Return to the golden < in Region 1.']:['? Waystone: a true clue, never a guess.','L Lantern: Hollow / hidden relic.','C Cloak: Frozen Tarn / blizzard.','W Ward: shrine. / Sword: Beast.','P Pick: golems / avalanche rubble.']) {text(t,x,y,16,P.paper);y+=32;}
   line(x,518,445);text('Arrows/WASD move  G get  E read',x,544,16,P.muted);text('Q eat  T lure  H help  P pause',x,573,16,P.muted);
  }
 }
 function play(s) {
  text('WHEN THE MOUNTAIN CALLS',28,30,23,P.gold,'bold');
  text(s.changed?'DESCENT / THE MOUNTAIN STIRS':'ASCENT / FOLLOW THE WAYSTONE',785,29,16,s.changed?P.red:P.muted);
  line(28,41,1224);
  text(`SEED ${s.seed}   REGION ${regionAt(s.player.x,s.player.y)}/9  ${REGIONS[regionAt(s.player.x,s.player.y)-1].toUpperCase()}`,28,65,19,P.paper,'bold');
  text(`HP ${s.hp}/20   TURNS ${s.turns}   KILLS ${s.kills}   FOOD ${s.rations}`,785,64,17,P.mint);
  text(`QUEST: ${s.questName}${s.objective?' [COMPLETE — RETURN TO THE TRAILHEAD]':''}`,28,90,18,P.gold);
  text(`CLUE: ${s.clue}`,28,114,17,P.paper);
  const carried=Object.entries(s.gear).filter(([,v])=>v).map(([k])=>GEAR[k][1]);
  text(`GEAR: ${carried.join(' / ')||'Empty pack'}${s.quest===0&&s.objective?' / Sun Relic':''}`,28,136,15,P.mint);
  map(s);panel(s);
  (s.changed?['THE MOUNTAIN STIRS — THE PASS HAS CHANGED!',...s.log.slice(-3)]:s.log.slice(-4)).forEach((entry,i)=>text(`> ${entry}`,28,624+i*21,15,entry.includes('MOUNTAIN')?P.gold:i===3?P.paper:P.muted));
  footer();
 }
 function end(s,meta) {
  const win=s.status==='over';
  text('EXPEDITION / CLOSED',65,66,17,P.muted);
  text(win?'THE MOUNTAIN':'THE PASS TAKES',64,150,49,win?P.gold:P.red,'bold');
  text(win?'LETS YOU GO':'ANOTHER NAME',64,211,49,win?P.gold:P.red,'bold');
  text(win?'You came back changed. So did the mountain.':s.cause,68,258,21,P.paper);
  box(65,300,690,267);
  text(`SEED ${s.seed}    ${s.questName}`,89,341,21,P.gold,'bold');
  text(win?'OUTCOME: QUEST COMPLETED / RETURNED ALIVE':'OUTCOME: DEATH / NO CONTINUE',89,389,20,win?P.mint:P.red);
  text(`${s.turns} TURNS     ${s.kills} KILLS     ${s.hp} HP REMAIN`,89,436,20,P.paper);
  wrap(`TRUE CLUE: ${s.trueClue}`,89,480,635,17,P.muted);
  text('The old gates lie under snow. You found a way.',89,542,17,P.muted);
  const art=['             /\\             ','        /\\ /  \\            ','       /  /    \\   /\\      ','  ____/  /  *   \\_/  \\___  ',' / T    /        /    ^   \\ ','/      /   ,,,  / T       \\','     T   ,,   /    T        ',' < @,,,,,,  _/              '];
  art.forEach((r,i)=>text(r,805,330+i*25,22,i>5?P.mint:P.muted));
  text('[ R ] A NEW MOUNTAIN / NEW SEED',68,627,23,P.gold,'bold');
  text('Replay this expedition with ?seed='+s.seed,68,660,17,P.muted);
  footer();
 }
 function help() {
  text('A FIELD GUIDE TO THE PASS',45,60,34,P.gold,'bold');
  text('ONE KEYPRESS = ONE TURN. THINK AS LONG AS YOU NEED.',45,100,18,P.muted);
  const left=['@ you     < trailhead / return home',' . floor   , trail / slowing return fog','= gate    + newly opened shortcut','# wall / avalanche rubble (Pick breaks rubble)','^ rock    T tree    ~ deep water','  blank chasm: Rope, or lose 4 HP','? waystone: step on it or E adjacent','* Sun Relic: invisible without Lantern','S shrine: G + Ward Charm; else cursed','B Mountain Beast: Sword required'];
  const right=['L Lantern: dark Hollow drains 1 HP/turn without','R Rope: cross chasms safely','C Warm Cloak: blizzard drains 1 HP/turn without','W Ward Charm: break the curse at the shrine','/ Sword: 5 damage; bare hands only 2','P Iron Pick: 6 vs golems; sword only 1','! Torch: wolves keep their distance','% Ration cache: +3; Q eats one for 5 HP','w wolf: 2 damage; c crow: steals a ration','G golem: 2 damage; s sprite: 1 damage'];
  left.forEach((r,i)=>text(r,45,150+i*29,17,P.paper));
  right.forEach((r,i)=>text(r,650,150+i*29,17,P.paper));
  line(45,452,1185);
  wrap('GOAL: Read the true clue, gather the gear, finish your one quest in Regions 7–9. Then the pass changes: three gates close, a shortcut opens, fog slows you and fresh enemies arrive. Reach < alive to win.',45,489,1170,19,P.gold,27);
  text('ENCOUNTER: 1 fight / 2 spend food to lure / 3 sneak (60%). Enemies act after your turn.',45,594,18,P.mint);
  text('G pick up   E examine   T lure   Q eat   Space wait   P pause   H / Enter close guide',45,636,17,P.muted);
  footer();
 }
 return {draw(s,screen,meta={}) {
  c.fillStyle=P.bg;c.fillRect(0,0,1280,720);
  if(screen==='title')title(s,meta);else if(screen==='help')help();else if(['over','dead'].includes(screen))end(s,meta);else {
   play(s);
   if(screen==='paused'){c.fillStyle='#071017df';c.fillRect(0,0,1280,720);box(365,265,550,170);text('THE PASS CAN WAIT',404,322,31,P.gold,'bold');text('P / Enter to resume   H for field guide',404,382,18,P.paper);}
  }
 }};
}
