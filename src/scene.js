// The scene builder owns only room geometry, lighting and the visitor camera.
// No rendering loop, no network requests and no NPC logic here.
export function buildScene(B, engine, canvas, config) {
  const scene = new B.Scene(engine);
  try {
    scene.clearColor = new B.Color4(.73,.80,.81,1);
    scene.collisionsEnabled = true;
    scene.gravity = new B.Vector3(0,-.12,0);
    const { width, depth, height } = config.room;
    const v = (values) => new B.Vector3(...values);
    const camera = new B.UniversalCamera('visitor', v(config.camera.spawn), scene);
    scene.activeCamera = camera;
    camera.setTarget(v(config.camera.target));
    camera.minZ = .05; camera.maxZ = 100;
    camera.speed = config.camera.speed;
    camera.inertia = .45; camera.angularSensibility = 2500;
    camera.keysUp = [87,38]; camera.keysDown = [83,40];
    camera.keysLeft = [65,37]; camera.keysRight = [68,39];
    camera.checkCollisions = true;
    camera.applyGravity = true;
    camera.ellipsoid = new B.Vector3(.30,.80,.30);
    camera.attachControl(canvas, false);
    const hemi = new B.HemisphericLight('ambient', new B.Vector3(0,1,0),scene);
    hemi.intensity = .85; hemi.groundColor = new B.Color3(.54,.57,.60);
    const sun = new B.DirectionalLight('key',new B.Vector3(-.4,-1,.3),scene);
    sun.intensity = .55;
    const mat = (name,color) => { const m = new B.StandardMaterial(name,scene); m.diffuseColor = B.Color3.FromHexString(color); m.specularColor = new B.Color3(.06,.06,.06); return m; };
    const floor = mat('floor','#9FA8A8');
    const wall = mat('wall','#E4E7E1');
    const trim = mat('trim','#667F83');
    const panel = mat('panel','#BACDCE');
    const accent = mat('slot','#43B8B0');
    accent.emissiveColor = new B.Color3(.02,.16,.15);
    const box = (name,w,h,d,x,y,z,material,collision=false) => {
      const mesh = B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);
      mesh.position.set(x,y,z); mesh.material = material; mesh.checkCollisions = collision; return mesh;
    };
    box('floor',width,.16,depth,0,-.08,0,floor,true);
    box('north',width,height,.18,0,height/2,depth/2,wall,true);
    box('south',width,height,.18,0,height/2,-depth/2,wall,true);
    box('west',.18,height,depth,-width/2,height/2,0,wall,true);
    box('east',.18,height,depth,width/2,height/2,0,wall,true);
    // Flat visual guides, not additional obstacles.
    box('back-trim',width-.3,.1,.035,0,.2,depth/2-.11,trim);
    const panelWidth = Math.min(1.7,(width-.7)/3);
    for (let i=-1;i<=1;i++) box(`display-panel-${i+1}`,panelWidth,1.25,.04,i*(panelWidth+.2),1.85,depth/2-.12,panel);
    // A flat ring marks the future NPC spawn. No simulated character/rig.
    const marker = B.MeshBuilder.CreateTorus('curator-slot-marker',{diameter:1.15,thickness:.035,tessellation:48},scene);
    marker.position.set(config.curatorSlot.position[0],.025,config.curatorSlot.position[2]);
    marker.material=accent; marker.isPickable=false;
    function resetCamera() {
      camera.position.copyFrom(v(config.camera.spawn));
      camera.cameraDirection.set(0,0,0); camera.cameraRotation.set(0,0);
      camera.setTarget(v(config.camera.target));
    }
    return {scene,camera,resetCamera};
  } catch (error) { scene.dispose(); throw error; }
}
