import {buildScene} from './scene.js';
// Single authority for engine, render loop, resize and disposal.
export function createRuntime(B,canvas,config,{onFrame,onError}) {
  if (!B.Engine.isSupported()) throw new Error('WebGL nie jest dostępny. Włącz akcelerację sprzętową lub użyj innej przeglądarki.');
  const engine = new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true});
  let world,disposed=false,ready=false,lastReport=-Infinity;
  const focus = () => canvas.focus({preventScroll:true});
  const resize = () => { if(!disposed) engine.resize(); };
  const lost = () => fatal(new Error('Utracono kontekst WebGL. Uruchom scenę ponownie.'));
  const dispose = () => {
    if(disposed) return;
    disposed=true;
    window.removeEventListener('resize',resize);
    canvas.removeEventListener('pointerdown',focus);
    canvas.removeEventListener('webglcontextlost',lost);
    engine.stopRenderLoop();
    try { world?.scene.dispose(); } finally { engine.dispose(); }
  };
  const fatal = (error) => { if(disposed) return; try { dispose(); } finally { onError(error); } };
  try {
    world=buildScene(B,engine,canvas,config);
    const snapshot = () => ({version:B.Engine.Version,fps:engine.getFps(),position:world.camera.position.asArray(),ready});
    window.addEventListener('resize',resize);
    canvas.addEventListener('pointerdown',focus);
    canvas.addEventListener('webglcontextlost',lost);
    engine.runRenderLoop(() => {
      if(disposed) return;
      try {
        world.scene.render();
        const wasReady=ready;
        if(!ready)ready=world.scene.isReady();
        const now=performance.now();
        if((ready&&!wasReady)||now-lastReport>=200){lastReport=now;onFrame(snapshot());}
      }
      catch(error) { fatal(error); }
    });
    return {dispose,resetCamera:()=>{if(!disposed){world.resetCamera();focus();}},snapshot};
  } catch(error) { dispose(); throw error; }
}
