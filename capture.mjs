// Run where Chrome and a loopback HTTP listener are permitted. No network beyond localhost.
import {spawn} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const chrome=process.env.CHROME_BIN||'/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const profile=mkdtempSync(join(tmpdir(),'mountain-chrome-'));
let server;
function command(file,args){return new Promise((resolve,reject)=>{
 const p=spawn(file,args,{cwd:root,stdio:['ignore','pipe','pipe']});let out='',err='';
 p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);p.on('error',reject);
 p.on('close',code=>code===0?resolve(out):reject(Error(`${file} exited ${code}\n${err}`)));
});}
try {
 mkdirSync(join(root,'screenshots'),{recursive:true});
 await new Promise((resolve,reject)=>{
  server=spawn(process.execPath,['serve.ts','--port','8901'],{cwd:root,stdio:['ignore','pipe','pipe']});
  let err='';server.stderr.on('data',d=>err+=d);server.on('error',reject);
  server.stdout.on('data',d=>{if(String(d).includes('game/ is on'))resolve();});
  server.on('exit',code=>reject(Error(`Local server exited ${code}: ${err}`)));
 });
 const names=['1-cover','2-play','3-return','4-end'],scenes=['start','play','return','end'];
 for(let i=0;i<4;i++){
  const output=join(root,'screenshots',names[i]+'.png');
  const dom=await command(chrome,['--headless=new','--disable-gpu','--no-sandbox','--disable-dev-shm-usage',`--user-data-dir=${profile}`,'--window-size=1280,800','--force-device-scale-factor=1','--virtual-time-budget=8000','--dump-dom',`--screenshot=${output}`,`http://localhost:8901/?shot=${scenes[i]}&seed=7`]);
  if(!dom.includes('data-shot-ready="true"'))throw Error(`Scene ${scenes[i]} did not set __shotReady`);
  const bytes=readFileSync(output),w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20),size=statSync(output).size;
  if(w!==1280||h!==800||size<=20480||size>262144)throw Error(`Capture outside limits: ${w}x${h} / ${size} bytes`);
  console.log(`${names[i]}.png: ${size} bytes, ${w}x${h}, scene ready`);
 }
 await command(process.execPath,['main.ts']);
 console.log('Captured four real Chrome renders and built the dossier.');
} finally {
 server?.kill();rmSync(profile,{recursive:true,force:true});
}
