// One keydown, one queued action. OS key repeat never creates turns.
export function createInput(canvas) {
 const queue=[];canvas.tabIndex=0;
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase(),moves={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
  let a;
  if(moves[k])a={type:'move',dx:moves[k][0],dy:moves[k][1]};
  else if(['1','2','3'].includes(k))a={type:'choice',choice:+k,digit:k};
  else if(/^\d$/.test(k))a={type:'digit',digit:k};
  else if(k==='backspace')a={type:'backspace'};
  else {const names={enter:'confirm',h:'help',p:'pause',r:'restart',t:'throw',g:'get',q:'eat',e:'examine',' ':'wait',escape:'pause'};if(names[k])a={type:names[k]};}
  if(a){e.preventDefault();queue.push(a);}
 });
 return {take:()=>queue.splice(0)};
}
