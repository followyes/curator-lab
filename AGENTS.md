# AGENTS.md — Curator Lab

## 1. Mandat i zakres
Curator Lab jest odrębnym prototypem wirtualnego kustosza Exhibition Platform. Etap C1 (v0.1.0) obejmuje fundament sceny testowej. Nie jest częścią produkcyjnego `berryboy-art-gallery`. Nigdy nie wdrażaj prototypu do galerii bez osobnego audytu integracji i decyzji właściciela. Nie zakładaj, że aktualna wersja galerii jest nadal V14.4.7.8 — zweryfikuj jej faktyczny baseline przed integracją.

Twarde ustalenia: model i animacje w repo testowym, dane konfiguracyjne i dialogowe lokalnie; bez Supabase (także Storage), bez AI, bez mikrofonu, bez głosu i syntezy. Dialog ma być deterministycznym drzewem pytań i odpowiedzi. Cztery ścieżki to przykład, nie sztywne ograniczenie systemu. Treść, skala modelu, sposób poruszania i lista animacji do zatwierdzenia po inspekcji rzeczywistego GLB. Brak dostarczonego modelu w C1 — nie twórz zastępczego rigu i nie oznaczaj animacji jako sprawdzonych.

## 2. Kolejność lektury przed zmianą
1. `AGENTS.md` (ten plik), `README.md`, `PROJECT_CODE_MAP.md`.
2. W pełnej paczce: `OUTSIDE_REPO/PROJECT_NOTES/CONTINUE_IN_NEW_CHAT.md`, `QA_CURRENT.md`, `ROADMAP.md`, `CHANGELOG.md` i aktualny audyt.
3. Faktyczny kod, konfiguracja, testy i stan GitHub Actions. Repo zawiera pliki deployowalne, ale `dist` jest generowany; nie myl snapshotu z produkcją.
4. Przed zmianą mechaniki sprawdź zależności, reprodukcję, root cause i kontrakt etapu. Nie zaczynaj od szybkiej łatki.

## 3. Zasady architektury
- Jedna instancja `Engine`, jedna `Scene`, jedna pętla renderowania w C1. `src/runtime.js` to właściciel uruchomienia, resize i disposal. Nie twórz drugiego render loop dla NPC.
- `src/scene.js` jest konstruktorem pokoju, kamery i świateł. Nie pobiera danych i nie zarządza globalnym lifecycle. Kod kustosza w przyszłości otrzyma istniejącą scenę jako zależność.
- `src/main.js` orkiestruje bootstrap, UI i obsługę błędu; nie przejmuje logiki fizyki czy animacji. `src/engine.js` ma jedną ścieżkę ładowania wersjonowanego, lokalnego silnika; bez CDN fallback.
- `src/config.js` waliduje konfigurację. `data/lab-config.json` to jedyne źródło parametrów pokoju i slotu. Nie dubluj danych w HTML.
- Moduły JS ES; UI w HTML/CSS, zachowanie w JS. Nie dokładaj frameworka bez potrzeby. Nie dodawaj pustych plików produkcyjnych na przyszłe etapy.
- Gdy stary mechanizm koliduje z nowym: zastąp go jedną spójną implementacją, usuń martwy kod, skoryguj testy i dokumentację. Nie zmniejszaj wymagań testów tylko po to, aby uzyskać PASS.
- Zasoby lokalne i ścieżki względne, również pod `/curator-lab/`. Żadnych sekretów ani tokenów w repo. GitHub Pages publikuje artefakt i jego zasoby; nie jest prywatnym magazynem.

## 4. Mapa kodu — autorytety
| Plik | Odpowiedzialność |
|---|---|
| `index.html` | DOM, canvas, status, panel, kontrolki; bez logiki sceny |
| `css/style.css` | Układ, responsywność, stany overlay; bez JS |
| `src/main.js` | Bootstrap, synchronizacja UI, timeout gotowości, reset, błąd, pagehide |
| `src/engine.js` | Wersja i ładowanie jednego lokalnego skryptu silnika |
| `src/config.js` | Fetch lokalnego JSON i walidacja, niemutowalna konfiguracja |
| `src/runtime.js` | Engine, render loop, resize, WebGL context loss, disposal, odczyt metryk |
| `src/scene.js` | Scena, kamera FPS, światła, podłoga i ściany, marker, reset |
| `data/lab-config.json` | Wymiary pomieszczenia, kamera, slot modelu |
| `assets/models/` | Docelowo model GLB; w C1 tylko README |
| `assets/animations/` | Opcjonalne przyszłe osobne klipy; bez decyzji o oddzielnym formacie |
| `assets/textures/`, `assets/environments/` | Przyszłe lokalne zasoby; nie wczytywane w C1 |
| `tools/check.mjs` | Syntax, zgodność wersji, obecność plików |
| `tools/config.test.mjs` | Testy walidacji danych i odmowy tworzenia Engine bez WebGL |
| `tools/build.mjs` | Budowa `dist`, kopia lokalnego silnika i licencji; allowlist zasobów |
| `tools/serve.mjs` | Serwer testowy na loopback z prefiksem repo |
| `tools/browser-smoke.mjs` | Prawdziwy Chromium/soft WebGL po buildzie; bramka CI |
| `.github/workflows/pages.yml` | Install → check → build → Chromium → Pages deploy |
| `package.json` | Przypięte zależności i skrypty |

## 5. Problem → gdzie zacząć
- Pusta scena / brak WebGL: `engine.js` → `runtime.js` → status w `main.js`; w Actions sprawdź rzeczywisty build i artefakt. Nie usuwać obsługi błędów.
- Brak `vendor/babylon.js` (404): Pages Source musi być GitHub Actions, a build musi kopiować silnik do `dist/vendor`. Nie doklejać ręcznie CDN ani drugiego skryptu.
- Błędna wersja Babylon: `package.json`, `engine.js`, `build.mjs`; aktualizować razem z regresją.
- Nie można ruszyć kamerą: `scene.js` (klawisze, attachControl, gravity), `runtime.js` (focus) i overlay w `main.js`/CSS.
- Przenikanie przez ściany/podłogę: `scene.js` (collisions, ellipsoid, geometria), test rzeczywisty WebGL.
- Reset nie wraca do pozycji: `scene.js`/konfiguracja; nie dodawać drugiego właściciela pozycji kamery.
- Niestabilne FPS: `runtime.js` (jedna pętla, metryki co 200 ms), scena i profiler; nie uruchamiać konkurencyjnych RAF.
- Błędy po re-entry/reload: `main.js` terminal/dispose, `runtime.js` listener cleanup.
- Mobile overflow: `css/style.css`, viewport; oddzielnie test dotyku na urządzeniu.
- Brak modelu C1 jest oczekiwany. W C2 sprawdź ścieżki, glTF loader zgodny z Babylon, rzeczywiste `animationGroups`, skeleton i materiały. Nie pobieraj modelu z bazy.

## 6. Kontrakt przyszłego modelu i animacji (do weryfikacji C2/C3)
- Blender jest źródłem modelu i pełnego rigu; GLB jest zasobem runtime. Eksportuj właściwy skin/skeleton, a nie kości referencyjne Auto-Rig Pro. Zachowaj wymagane kości pomocnicze, jeżeli są potrzebne do hierarchii/deformacji. Kontrolery IK/FK, constraints i drivers nie są odtwarzane jako logika w Babylon — bake wynik do klipów glTF. Nie modyfikuj oryginalnego `.blend` tylko dla eksportu.
- Zalecany pierwszy GLB: model, osadzone tekstury, szkielet, jedna nazwana animacja, skala i origin do sprawdzenia. Pozycja, root bone i osie śmigła udokumentowane na realnym pliku. Ruch in-place dla animacji lokomocji; pozycję świata kontroluje przyszły movement controller. Nie sterować tą samą kością jednocześnie klipem i procedurą bez jawnego rozdziału.
- Po imporcie zarejestrować klipy/skeleton; nazwy dopiero po odczycie modelu. Jeśli model nie ma właściwego rigu, C2 jest HOLD, nie symulowany PASS. Brak automatycznego startu wszystkich animacji.
- W przyszłości osobny moduł curator z odpowiedzialnościami controller, animation, movement, navigation, interaction, expression, dialogue — dodawany stopniowo, nie cały szkielet kodu naraz.
- Dialog: lokalny graf ID węzłów i wyborów, walidowane przejścia, możliwość zakończenia i powrotu; bez LLM. Ostateczny format i edytor dopiero przy C8/C9. Podczas rozmowy nie zakładać konkretnego systemu blokady kamery przed decyzją UI.

## 7. QA i statusy
- SOURCE QA: rzeczywisty `npm run check`, syntax i testy Node.
- BUILD QA: rzeczywiste `npm run build` z prawdziwymi zależnościami; brak silnika to BLOCKED, nie PASS.
- BROWSER QA: prawdziwy Chromium i Babylon.js + WebGL, a nie tylko HTML/mocks. Automatyczny test CI z software WebGL to funkcjonalna regresja, nie pomiar FPS sprzętu użytkownika.
- PRODUCTION QA: sprawdzić commit, Actions, deploy URL i smoke opublikowanej strony. Deploy PASS != smoke PASS.
- REAL DEVICE QA: fizyczny komputer/telefon, sterowanie, GPU, wydajność i dotyk. Zapisuj urządzenie/przeglądarkę. Nie obiecuj wyniku, którego nie zmierzono.
- Statusy: NOT STARTED, IN PROGRESS, PASS, FAIL, BLOCKED, PENDING, CLOSED. Paczka do pierwszego uruchomienia nie jest automatycznie READY/CLOSED. C1 dopiero po build, browser, deploy i realnym smoke; funkcje C2+ nie są implementowane.
- Po każdej zmianie uruchom odpowiednie testy oraz pełną bramkę źródłową. Nie zmniejszaj progów testów, aby uzyskać zaliczenie. Zapisz błędy i ograniczenia wraz z wersją.

## 8. Wydania i wdrożenia
Operator pracuje przez GitHub web/github.dev i GitHub Actions; nie wymagaj PowerShella/CMD/terminala. Podawaj pełny ciąg kolejnych działań z wyjaśnieniem, co zrobić jeśli QA FAIL. Repo `curator-lab` oddzielne od produkcji, Pages Source = GitHub Actions, branch main. Nie commituj `dist`, `node_modules`, danych prywatnych. `.github/workflows/pages.yml` może zostać pominięty przy web uploadzie; sprawdź istnienie i w razie potrzeby dodaj ręcznie przez przeglądarkę.

Pełna paczka ma trzy katalogi: `REPO/curator-lab` (kanoniczne repo), `UPDATED_FILES/curator-lab` (wyłącznie byte-identical delta i `FILES.txt`), `OUTSIDE_REPO` (QA, audyty, roadmapa, handoff, manifest). W C1 wszystkie pliki są nowe. Dodatkowy płaski ZIP może ułatwiać upload. Przy kolejnych etapach jawnie odnotuj pliki REMOVED i zweryfikuj ich faktyczne usunięcie w GitHub; upload nie usuwa starych plików. SQL: brak, nie tworzyć pustej migracji.

`AGENTS.md` i mapa kodu są wersjonowane w repo dla przyszłego developera; robocze raporty i historia w OUTSIDE_REPO. Po każdej zmianie zakresu, testu lub wdrożenia synchronizuj README, AGENTS (gdy kontrakt się zmienia), mapę, `QA_CURRENT`, `ROADMAP`, `CONTINUE_IN_NEW_CHAT`, `CHANGELOG`. Historia nie jest aktualnym stanem. Nie zgłaszaj wdrożenia, którego nie wykonano.

## 9. Integracja z Exhibition Platform — późniejsza bramka
Przed integracją: odrębny audyt aktualnego kodu galerii i runtime lifecycle. Kustosz musi dołączać do istniejącej sceny przez jednoznaczny kontrakt attach/detach, bez osobnego Engine, bez globalnego render loop, bez wprowadzania dodatkowej blokującej bramki gotowości wystawy. Model, tekstury, animacje i listeners muszą mieć jawnego właściciela i dispose przy zmianie Exhibition/Gallery. Weryfikuj wersje Babylon i loaderów, pamięć, re-entry, mobile, brak pop-in oraz kolizje. Żadna mutacja produkcji, SQL ani Storage bez zgody i testów. W C1 brak połączenia z produkcją.
