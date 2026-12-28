# Hala, antresola i Most Dworcowy — wersja 18

## Droga

Wersja 17 rysowała cztery osobne fragmenty mostu z zaokrąglonymi końcami. Na łączeniach powstawały zdublowane zakończenia, a krawędź pobranego odcinka wyglądała jak ślepy koniec ulicy. Połączono fragmenty w dwie ciągłe jezdnie i dołączono sąsiednie odcinki z tego samego lokalnego pliku OSM: 298000211, 423594476, 343409955 i 4705808. Wszystkie pierwotne odcinki i współrzędne zachowane; granice pokazanego fragmentu są ucięte prosto. Nie dorabiano drogi przez ekstrapolację.

## Rejestracja poziomów

Poprzednie dopasowanie antresoli używało jej własnego pola ograniczającego (406,58 × 230,17) i rozciągało je do całego rzutu hali (480 × 313,29). W efekcie lokale oraz balkon nie pokrywały się między piętrami. Teraz oba rzuty korzystają ze wspólnej osi X i ramy hali; rzędne schematu +2 są rejestrowane przez dwa wspólne odniesienia: tylną elewację oraz linię frontów lokali. Odpowiadają sobie y=175,877/550,233 (elewacja) i y=355,84/746,97 (fronty). Obie linie są identyczne po przełączeniu poziomu. Jest to jedno przekształcenie afiniczne dla całego rzutu, bez wyginania ścian i niezależnego przesuwania sklepów.

Fotografie IMG_20261217_153827411 i 153342356–153403613 pokazują balkon przed lokalami +2 oraz otwartą przestrzeń hali poniżej. Zaznaczono jego krawędź zgodnie z konturem źródłowego planu i opisano otwartą halę na +1. Antresola zajmuje część rzutu, nie całą halę. Kolory i typografia pozostają w obecnej palecie.

## Mostek do Mostu Dworcowego

Zdjęcia IMG_20261217_153325528, 153330121 i 153333773 potwierdzają wyjście z hali na zewnętrzną kładkę. Jej przebieg oraz dojście odtworzono z istniejących w lokalnym OSM dróg pieszych 160630429 i 631608243, we wspólnej projekcji mapy. Oznaczenie jest na +1. Nie dodano połączeń do niezweryfikowanego grafu nawigacji.

## Kontrola

Test regresji sprawdza wspólne fronty i elewację obu poziomów, niezmienioną transformację +1, obecność każdego pierwotnego odcinka drogi dokładnie raz oraz styk kładki z narożnikiem hali. Dotychczasowy test blokady tras nadal przechodzi. Pliki źródłowe wnętrz PKP, obrysy lokali Avenidy i dane nazw nie zostały zmienione. Audyt przejść korzysta z nowej rejestracji, aby nie sprawdzać antresoli według starej, błędnej macierzy. Dopasowanie planów nadal jest schematyczne, nie geodezyjne.
