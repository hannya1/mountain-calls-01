// Shared vocabulary and tuning; no behavior lives here.
export const COLS = 78, ROWS = 34, MAX_HP = 20;
export const REGIONS = ['Pine Foothills','Goat Trail','Whispering Pines','Stone Stair','The Hollow','Windy Col','Frozen Tarn','Cursed Shrine','The Summit'];
export const QUESTS = ['RECOVER THE RELIC','BREAK THE CURSE','DRIVE OUT THE BEAST'];
export const GEAR = {lantern:['L','Lantern'],rope:['R','Rope'],cloak:['C','Warm Cloak'],ward:['W','Ward Charm'],sword:['/','Sword'],pick:['P','Iron Pick'],torch:['!','Torch']};
export const ENEMIES = {
 w:{name:'Wolf',hp:5,damage:2,color:'#e6b89a'},
 c:{name:'Crow',hp:3,damage:1,color:'#ada8ed'},
 G:{name:'Stone golem',hp:10,damage:2,color:'#d9c79a'},
 s:{name:'Mountain sprite',hp:4,damage:1,color:'#a7dcce'},
 B:{name:'Mountain Beast',hp:20,damage:3,color:'#ff7979'}
};
export const PAL = {bg:'#0b141b',paper:'#dce3d5',muted:'#839ba1',gold:'#f2ca7d',mint:'#8ed9bd',red:'#f08e81',line:'#30454c',panel:'#11232b'};
export const CREDIT = 'Original ASCII roguelike — all glyphs drawn in code, no external art.';
export const regionAt = (x,y) => Math.min(2,Math.floor(y/11))*3 + Math.min(2,Math.floor(x/26)) + 1;
