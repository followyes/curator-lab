import {loadConfig} from './config.js';
import {loadBabylon} from './engine.js';
import {createRuntime} from './runtime.js';
const $ = (id) => document.getElementById(id);
const canvas=$('scene'),status=$('status'),overlay=$('overlay'),reset=$('reset-camera');
let runtime,readinessTimer,terminal=false,ready=false,lastMetric=0;
const start=performance.now();
function setStatus(state,message){status.dataset.state=state;$('status-text').textContent=message;}
function showError(error){
  if(terminal) return;
  terminal=true;clearTimeout(readinessTimer);
  try { runtime?.dispose(); } catch(cleanupError){console.error(cleanupError);}
  reset.disabled=true;overlay.hidden=false;
  $('overlay-title').textContent='Nie udało się uruchomić sceny';
  $('overlay-message').textContent=error instanceof Error?error.message:String(error);
  $('retry').hidden=false;setStatus('error','Błąd uruchomienia / runtime');
  console.error(error);
}
function frame(info){
  if(terminal) return;
  const now=performance.now();
  if(!ready && info.ready){
    ready=true;clearTimeout(readinessTimer);
    $('engine-version').textContent=info.version;
    $('startup-time').textContent=`${Math.round(now-start)} ms`;
    setStatus('ready','Scena gotowa');overlay.hidden=true;reset.disabled=false;
    canvas.focus({preventScroll:true});
  }
  if(ready && now-lastMetric>=200){
    lastMetric=now;$('fps').textContent=Number.isFinite(info.fps)?String(Math.round(info.fps)):'—';
    $('position').textContent=info.position.map(v=>v.toFixed(2)).join(' / ');
  }
}
$('retry').addEventListener('click',()=>location.reload());
reset.addEventListener('click',()=>runtime?.resetCamera());
window.addEventListener('pagehide',(event)=>{if(!event.persisted){terminal=true;clearTimeout(readinessTimer);runtime?.dispose();}});
async function boot(){
  try{
    const [B,config]=await Promise.all([loadBabylon(),loadConfig()]);
    if(terminal)return;
    readinessTimer=setTimeout(()=>showError(new Error('Scena nie osiągnęła gotowości w wyznaczonym czasie.')),20000);
    runtime=createRuntime(B,canvas,config,{onFrame:frame,onError:showError});
  }catch(error){showError(error);}
}
boot();
