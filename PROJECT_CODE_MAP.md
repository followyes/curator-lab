# PROJECT_CODE_MAP — Curator Lab C1 / 0.1.0

Mapa aktualnego kodu, nie docelowej implementacji NPC. Szczegółowe reguły w `AGENTS.md`.

## Uruchomienie
```
index.html → src/main.js (boot)
          ├─ src/engine.js → dist/vendor/babylon.js (lokalny build)
          ├─ src/config.js → data/lab-config.json → validateConfig
          └─ src/runtime.js → Engine → src/scene.js → Scene + visitor camera
                            ├─ render loop → render + stan gotowości / metryki
                            ├─ resize / focus / webglcontextlost
                            └─ dispose → loop stop + listeners + scene + engine
main.js: loading → ready (pierwszy render i isReady) lub error (overlay + retry)
```

UI nie posiada sceny, tylko uchwyt `runtime` i odczyt snapshotu. `scene.js` nie posiada render loop. Reset przechodzi z przycisku w `main.js` przez `runtime.resetCamera` do kamery w `scene.js`. Przy braku WebGL engine nie jest tworzony. W C1 czas gotowości to od startu modułu JS do pierwszej wyrenderowanej gotowej sceny; nie czas całego HTTP ani gwarantowany czas pierwszego wejścia produkcyjnego.

## Pliki i katalogi
| Ścieżka | Zależności i cel |
|---|---|
| `index.html` | HTML UI, CSS + main.js |
| `css/style.css` | Desktop grid / mobile stack; canvas, status, overlay |
| `src/main.js` | engine/config/runtime, DOM, reset, timeout, pagehide |
| `src/engine.js` | Lokalny vendor script, kontrola wersji, deduplikacja promise |
| `src/config.js` | `fetch` + walidacja liczb, wektorów i ścieżki GLB; freeze |
| `src/runtime.js` | Babylon namespace, scene builder; jedyny engine lifecycle |
| `src/scene.js` | MeshBuilder, UniversalCamera, StandardMaterial, światła; 4 ściany, floor i torus marker |
| `data/lab-config.json` | 10×14×3.4 m, spawn/target, ścieżka dla przyszłego GLB |
| `data/README.md` | Granice konfiguracji i przyszłych dialogów |
| `assets/README.md` + 4 podkatalogi z README | Lokalny kontrakt zasobów; obecnie brak binariów |
| `tools/check.mjs` | Sprawdza syntax JS i spójność plików |
| `tools/config.test.mjs` | 9 testów Node, bez zależności zewnętrznych |
| `tools/build.mjs` | Kopiuje wybrane źródła i pliki assets; nie publikuje .blend ani dokumentów |
| `tools/serve.mjs` | Testowy HTTP localhost pod prefiksem projektu |
| `tools/browser-smoke.mjs` | Testy realnego WebGL software, ruchu, resetu, widoku mobilnego, awarii silnika |
| `.github/workflows/pages.yml` | Jedyny planowany deploy Pages; tylko po QA |
| `package.json`, `.gitignore` | Zależności, skrypty, wykluczenia |
| `README.md`, `AGENTS.md`, `PROJECT_CODE_MAP.md` | Onboarding, zasady, aktualna mapa |

## Build i granica wdrożenia
`npm install` → `npm run check` → `npm run build` → `npm run test:browser` → Pages artifact `dist/`. Repo nie zawiera vendora, generowanych plików ani zasobów produkcyjnej galerii. `dist` zawiera HTML/CSS/JS, lokalny JSON, silnik i licencję, dopuszczone zasoby runtime i `.nojekyll`. Brak danych Supabase. `dist` to artefakt, nie plik do ręcznego uploadu na main.

## C2 w przyszłości
Dodać zgodny glTF loader i import jednego rzeczywistego GLB, osobny moduł posiadający wyłącznie zasoby kustosza i ich disposal. Nie zmieniać głównego silnika i nawigacji bez uzasadnienia. C2 zależy od dostarczonego GLB; nie istnieje jeszcze żaden runtime NPC ani graf dialogów.
