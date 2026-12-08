# Curator Lab — C1 Foundation (v0.1.0)

Niezależne laboratorium kustosza dla przyszłej integracji z Exhibition Platform. **Nie jest nową wersją Exhibition Platform.** Model robocika nie jest dostarczony w C1: potrzebny będzie prawdziwy plik GLB z Blendera w C2. Scena ma wyłącznie turkusowy znacznik przyszłego slotu.

## Uruchomienie z GitHuba (bez terminala)

1. Utwórz nowe repozytorium, proponowana nazwa `curator-lab`, oddzielne od `berryboy-art-gallery`. Dla prostego GitHub Pages wybierz publiczne repozytorium, o ile zasoby mogą być udostępniane publicznie. Prywatne Pages zależą od planu GitHub.
2. Wgraj **zawartość** katalogu `REPO/curator-lab/` do głównego katalogu repo (`index.html` obok `package.json`, nie dodatkowy folder). Można użyć przygotowanego płaskiego ZIP-a po rozpakowaniu. Commit na `main`.
3. Sprawdź ukryte pliki. Jeśli web upload pominął `.github/workflows/pages.yml`, utwórz go przez Add file → Create new file, w nazwie wpisz dokładnie `.github/workflows/pages.yml`, wklej zawartość pliku z paczki i commituj. Analogicznie `.gitignore`. Nie kopiuj katalogów OUTSIDE_REPO/UPDATED_FILES na GitHub.
4. Settings → Pages → Build and deployment → Source: **GitHub Actions**. Nie wybieraj Deploy from a branch: surowe repo nie zawiera zbudowanego `vendor/babylon.js`.
5. Actions → Curator Lab — QA & Pages → Run workflow → main. Jeśli workflow jest już uruchomiony po commicie, poczekaj na wynik lub uruchom ponownie po ustawieniu Pages. Workflow instaluje przypięte zależności, wykonuje testy źródłowe, buduje `dist`, instaluje Chromium, wykonuje test z WebGL i dopiero po PASS publikuje stronę.
6. Otwórz URL z zakładki Settings → Pages lub link z joba `deploy`. Jeśli repo należy do `followyes` i nazywa się `curator-lab`, oczekiwany adres to `https://followyes.github.io/curator-lab/` (nie został jeszcze utworzony ani sprawdzony).
7. Sprawdź kontrolki: scena gotowa, W/A/S/D, strzałki, przeciąganie myszą, reset kamery. Spróbuj podejść do ściany. Zapisz wynik testu, przeglądarkę oraz urządzenie; nie uznawaj samego udanego deployu za real-device PASS.

## Co jest w C1

Jedna scena Babylon.js, kamera FPS, podłoga i ściany z kolizjami, proste oświetlenie, znacznik przyszłego modelu, panel diagnostyczny (FPS, wersja, pozycja, czas gotowości), obsługa błędu i reset. Skala 1 jednostka ≈ 1 m. Brak AI, głosu, Supabase, importu GLB i edytora dialogowego. Zasoby lokalne w `assets/`.

## Dla programisty / agenta

Zacznij od `AGENTS.md` i `PROJECT_CODE_MAP.md`. Skrypty npm są uruchamiane przez Actions (nie wymagają terminala od operatora). `npm run check` nie wymaga instalacji zależności; build i browser QA wymagają zainstalowanego przypiętego Babylon.js i Playwright. `npm run preview` serwuje `dist` na ścieżce `/curator-lab/`.

Silnik `babylonjs` 9.38.1 i Playwright 1.56.1 przypięte w `package.json`. Build kopiuje silnik i licencję z pakietu npm do `dist/vendor`. Brak runtime CDN. Brak lockfile w tej paczce, ponieważ środowisko przygotowania nie mogło pobrać zależności; dokładne wersje bezpośrednie są przypięte. Po udanym pierwszym installu można w odrębnym etapie zweryfikować i włączyć lockfile oraz `npm ci`. Nie generuj fikcyjnego lockfile. Nie dodano własnych licencji modelu ani projektu — właściciel zdecyduje o licencjonowaniu przed udostępnieniem zasobów.

Status C1: **SOURCE QA PASS / BUILD + BROWSER QA PENDING / DEPLOY PENDING**. Patrz raport w pełnej paczce `OUTSIDE_REPO`.
