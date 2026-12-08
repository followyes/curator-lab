const vec3 = (x) => Array.isArray(x) && x.length === 3 && x.every(Number.isFinite);
const fail = (message) => { throw new Error(`Konfiguracja C1: ${message}`); };
export function validateConfig(value) {
  if (!value || value.schemaVersion !== 1) fail('nieobsługiwana wersja schematu');
  const { room, camera, curatorSlot } = value;
  if (!room || ![room.width, room.depth, room.height].every(Number.isFinite) || room.width < 5 || room.width > 40 || room.depth < 5 || room.depth > 40 || room.height < 2.8 || room.height > 8) fail('wymiary pomieszczenia poza zakresem');
  const inside = (v, margin) => Math.abs(v[0]) < room.width / 2 - margin && Math.abs(v[2]) < room.depth / 2 - margin;
  if (!camera || !vec3(camera.spawn) || !vec3(camera.target) || !Number.isFinite(camera.speed) || camera.speed <= 0 || camera.speed > 2 || !inside(camera.spawn, .6) || !inside(camera.target, .2) || camera.spawn[1] < 1.6 || camera.spawn[1] > room.height - .3 || camera.target[1] < 0 || camera.target[1] > room.height || Math.hypot(...camera.spawn.map((n,i)=>n-camera.target[i])) < .1) fail('nieprawidłowa kamera');
  if (!curatorSlot || !vec3(curatorSlot.position) || !inside(curatorSlot.position, .8) || curatorSlot.position[1] !== 0 || typeof curatorSlot.model !== 'string' || !/^assets\/models\/[A-Za-z0-9_-]+\.glb$/.test(curatorSlot.model)) fail('nieprawidłowy slot modelu');
  return Object.freeze({ schemaVersion: 1, room: Object.freeze({...room}), camera: Object.freeze({...camera,spawn:Object.freeze([...camera.spawn]),target:Object.freeze([...camera.target])}), curatorSlot:Object.freeze({...curatorSlot,position:Object.freeze([...curatorSlot.position])}) });
}
export async function loadConfig(url = new URL('../data/lab-config.json', import.meta.url)) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Konfiguracja niedostępna (HTTP ${response.status}).`);
  return validateConfig(await response.json());
}
