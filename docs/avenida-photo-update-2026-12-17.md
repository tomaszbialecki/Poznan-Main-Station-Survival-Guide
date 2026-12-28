# Aktualizacja Avenidy według zdjęć tablicy z 17.12.2026

Wprowadzono 28.12.2026. Źródło: dziewięć zdjęć dostarczonych przez użytkownika, nazwy plików zapisane w `dist/avenida/board-2026-12-17.json`. Nie publikujemy oryginałów zdjęć ani ich metadanych lokalizacji.

## Dane

180 pozycji z tablicy powiązano z geometrią: nazwa, poziom, numer lokalu/punktu. Są to numery tablicy (np. 222, 125b, 1M), nie sufiksy identyfikatorów dawnego planu internetowego (np. p1019-18). Wyszukiwarka przyjmuje oba rodzaje informacji użytkowej: nazwę i numer z tablicy.

Dodane lub poprawione przypisania obejmują między innymi Ksisters 040, Świat Pierogów 016, Piekarnię Grochola 0K, mBank 0D, SO! Coffee 101, Lulu Cafe 125b, Piekarnię Natura 157, McDonald's/McCafé 158, Reserved Kids 202, Reserved Man 260, Pizza Hut 234, Thai Wok 236, Sevi Kebab 237, KFC Go 238, Salad Story 239 i 257, McDonald's 240, Subway 252, Pasibus 253, Lepione 254 oraz trzy punkty na centralnej wyspie +2.

Inglot 1M, Mochimat 1L i Bitcoin 1E otrzymały osobne orientacyjne znaczniki odtworzone z tablicy. Starszy plan nie miał odpowiadających im punktów. Informacja o orientacyjnym umiejscowieniu jest widoczna w ich kartach. Dwa sąsiednie fragmenty starego SVG scalono w obrys lokalu 237; pozostałych podziałów lokali bez jednoznacznego potwierdzenia nie przerabiano.

Usunięto dawne niepotwierdzone nazwy i komunikaty „wkrótce otwarcie” z miejsc, którym tablica nie przypisuje najemcy. Brak nazwy nie oznacza pustostanu. Punkty Zeccer, MISS TI i Smaki Ukrainy nie otrzymują aktualnego przypisania tylko na podstawie starego katalogu. Zachowano jeden wpis myjni; fotografie wskazują Parking A, lecz nie potwierdzają trzech osobnych myjni ze starszego źródła.

## Poziomy i udogodnienia

Tablica wskazuje dojście do parkingu C przy +1 oraz E przy +2. Etykieta całej bryły pozostaje C–D–E: nie uznajemy na tej podstawie, że cały obrys na +1 to wyłącznie C, ani że znamy poziom D. Dodano brakujące piktogramy bankomatów i schodów ruchomych odczytane z tablicy. Ich pozycje są przybliżone; nie dodano na tej podstawie krawędzi grafu nawigacji.

Nie wyznaczamy metrów ani georeferencji z perspektywicznego zdjęcia. Geometria źródłowa i dopasowanie do OSM nadal są przybliżone. Tablica potwierdza układ względny, lecz nie datę ostatniej aktualizacji swojego projektu. Multikino jest na niej zapowiedzią, nie potwierdzonym czynnym lokalem. Paczkomat InPost 2F pozostaje do jednoznacznego umiejscowienia, ponieważ tablica powtarza to oznaczenie w kilku punktach.

## Godziny

Zdjęcia nie zawierają godzin. Nie przypisano lokalom godzin całej galerii. Dotychczasowe indywidualne harmonogramy zachowują datę sprawdzenia 02.11.2026. x-kom otrzymał potwierdzony na tablicy numer 222; wcześniejsza rozbieżność numerów katalogowych nie jest pokazywana jako nierozwiązane przypisanie.

## Publikacja

Repozytorium wskazuje GitHub Pages jako docelowy hosting. Gałąź źródłowa `main` ma kod w `dist/`, natomiast `gh-pages` publikuje pliki z korzenia. Aktualizacja obu jest potrzebna: sam push `main` nie aktualizuje istniejącej gałęzi publikacyjnej. Starszy hosting Sites ma osobną historię; nie nadpisujemy jej przy okazji tej aktualizacji.
