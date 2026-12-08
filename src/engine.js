export const ENGINE_VERSION = '9.38.1';
let loading;
// One loader, no CDN fallback. The build supplies the pinned local runtime.
export function loadBabylon() {
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const cleanup = () => { clearTimeout(timer); script.onload = null; script.onerror = null; };
    const fail = (message) => { cleanup(); script.remove(); reject(new Error(message)); };
    const timer = setTimeout(() => fail('Przekroczono czas ładowania silnika Babylon.js.'), 20000);
    script.src = new URL('../vendor/babylon.js', import.meta.url).href;
    script.onload = () => {
      const B = globalThis.BABYLON;
      if (!B?.Engine || B.Engine.Version !== ENGINE_VERSION) { fail(`Nieprawidłowa wersja silnika (oczekiwano ${ENGINE_VERSION}).`); return; }
      cleanup(); resolve(B);
    };
    script.onerror = () => fail('Brak silnika Babylon.js. Strona musi zostać opublikowana z katalogu dist przez GitHub Actions.');
    document.head.append(script);
  });
  return loading;
}
