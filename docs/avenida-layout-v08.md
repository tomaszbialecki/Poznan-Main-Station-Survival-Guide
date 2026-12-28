> Dokument historyczny. Geometrię wersji 08 zastępuje `avenida-layout-v09.md`.

# Avenida — wspólny schemat kondygnacji, wersja 08

28.12.2026. Podstawa: zdjęcia tablicy z 17.12.2026 i dotychczasowe wektorowe rzuty centrum. To rejestracja schematów do wspólnego układu, nie inwentaryzacja architektoniczna ani pomiar geodezyjny.

## Zmiany

- Wszystkie kondygnacje są przeliczane do jednego układu planu +1 i używają tej samej transformacji do mapy dworca.
- Lokalne dopasowanie geometrii 0 i +2 uwzględnia robocze odpowiedniki punktów schodów ruchomych i wind na zdjęciach. Dopasowanie zmienia pasaże, obrysy lokali i obszary ich klikania razem; podpisy nie są przesuwane niezależnie od lokali.
- Rozróżniono trzy grupy schodów ruchomych oraz zwykłe schody. Usunięto błędne i powielone ikony ze starszych planów internetowych. Zachowano osobne oznaczenia schodów parkingu A–B.
- Zniknęła nieprzezroczysta warstwa obrysu PKS na +1, która zakrywała lokale, między innymi H&M. Zniknęło też wykluczanie podpisów z tego obszaru.
- Wspólne punkty komunikacji mają stałe współrzędne na odpowiednich piętrach. Po kliknięciu można obejrzeć to samo miejsce na innej kondygnacji, bez zmiany kamery. Karta zaznacza schematyczne pochodzenie powiązań.
- Strzałki przy północnej krawędzi pokazują kierunki na dworzec i parking C / E wskazane na tablicy. Nie wyznaczają tras przez brakujące wnętrza.
- Poprawiono obsługę myszy i dotyku: kliknięcie ikony komunikacji nie rozpoczyna przeciągania mapy.

## Pliki i odtwarzanie

Oryginały sprzed rejestracji: `sources/avenida/level-0.svg`, `level-1.svg`, `level-2.svg`. Są to rzuty użyte w wersji 07, z zachowaniem przypisań lokali ze zdjęć. Wygenerowane plany i `layout.json` znajdują się w `dist/avenida/`.

Skrypt `scripts/register_avenida.py` używa numpy i svg.path. Nie są to zależności strony uruchamianej w przeglądarce. Odtworzenie:

```sh
python3 -m pip install numpy svg.path==7.1
python3 scripts/register_avenida.py
```

Lista punktów dopasowania jest jawna w `CORES`. Użyto lokalnej transformacji thin-plate spline po normalizacji obrysów, z ograniczeniami przy krawędziach. Krzywe są próbkowane do wektorowych ścieżek z zachowaniem identyfikatorów i osobnych podścieżek. Współrzędne kierunków, drzwi i udogodnień są wygenerowane w tym samym układzie.

## Sprawdzenie

- Zachowane wszystkie 180 przypisań lokali; brak powielonych identyfikatorów SVG.
- Punkty kontrolne zbieżne w granicach 0,02 jednostki schematu; dodatni wyznacznik lokalnej transformacji w próbkowanym obszarze handlowym. To sprawdza rachunek i brak odwróconych fragmentów w tych próbkach, nie rzeczywiste położenie urządzeń.
- W przeglądarce sprawdzono przełączanie parter → +1 → +2 przy środkowych schodach: identyczne współrzędne ikony i kamera.
- Wyszukanie i zaznaczenie x-kom 222 oraz odsłoniętego H&M 165 na +1 działa po przeliczeniu obrysów.
- Składnia plików JavaScript sprawdzona przez Node.

## Granice ustaleń

Nazwy i numery lokali pochodzą bezpośrednio z tablicy. Powiązania pionów są hipotezami schematycznymi: same piktogramy na rysunkach nie dowodzą, że przedstawiają dokładnie tę samą fizyczną klatkę lub szyb. Wspólne współrzędne nie są niezależnym dowodem poprawności tego założenia.

Nie potwierdzono metrów, poziomów wysokościowych, dokładnych wlotów do PKP i parkingów, dostępności dla wózków ani obecnej drożności wszystkich połączeń. Nie zmieniono demonstracyjnego grafu tras na zweryfikowaną nawigację. Przed takim zastosowaniem potrzebny będzie rzut w skali lub oględziny węzłów na miejscu.
