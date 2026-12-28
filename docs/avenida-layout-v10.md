> Dokument historyczny: deformację i wymuszone pozycje zastępuje wersja 11.

# Avenida — komunikacja między piętrami, wersja 10

Dziesięć wspólnych punktów komunikacji (schody ruchome, windy, schody przy parkingach) ma stałe identyfikatory i identyczne współrzędne na obsługiwanych poziomach. Powiązania obejmują 14 par sąsiednich poziomów. Parter nie otrzymuje zachodnich i parkingowych pionów, które występują tylko na +1/+2.

## Materiał fotograficzny

- 152023377, 152025293, 152037261: winda w bocznym holu przy Play; naprzeciw Rainbow, przy wejściu do galerii.
- 152041879: centralna para schodów ruchomych w atrium między apteką a Paris Optique.
- 152813418, 152814928: przeszklony przedsionek galerii przy stanowiskach autobusowych.
- 152854461: osobna kasa i poczekalnia dworca autobusowego na parterze.
- 152803126, 152805408, 152816061, 152817427, 152818799: układ podcieni, przejść pieszych i stanowisk autobusowych; brak nowych punktów zmiany poziomu możliwych do jednoznacznego umiejscowienia.
- 133924738: para schodów prowadząca na poziom 0. Bez jednoznacznego punktu orientacyjnego nie przypisano zdjęcia do konkretnego pionu.

Wszystkie powyższe pliki mają prefiks IMG_20261217_ i rozszerzenie .jpg. Zdjęcia pozostają lokalne; nie są publikowane w repozytorium. Obserwacje i nazwy plików zapisano w layout.json. Wyższe kondygnacje i pozostałe powiązania pochodzą z wcześniejszych zdjęć tablicy. Nie są pomiarem szybów ani potwierdzeniem aktualnej dostępności.

## Geometria

Obrys z wersji 09 jest kopiowany bez zmian do każdego SVG. Wnętrza rejestrowane są odcinkami afinicznie na siatce trójkątów: wspólne punkty są dokładnymi wierzchołkami, krawędzie fasady pozostają nieruchome. Dopasowanie obejmuje lokale i otaczające przejścia, zamiast przesuwania samych ikon. Przesunięcia wykonuje się w małych krokach z kontrolą dodatniego wyznacznika każdego trójkąta. Symbole schodów przy parkingach wyrównano osobno; ich układ na tablicy jest schematyczny.

Wejście Play/Rainbow powiązano z frontowym holem windy, a drzwi na plac autobusowy osadzono na wschodniej fasadzie. Nie dodano domniemanych tras pieszych przecinających lokale. Karty punktów pozwalają przełączać poziom bez zmiany kamery, a nazwy rozróżniają poszczególne piony.

Regeneracja wymaga numpy, scipy i svg.path. Kontrola generatora sprawdza: identyczny obrys, brak odwróconych trójkątów, błąd dopasowania kotwic poniżej 1e-8 i równość współrzędnych symboli na wszystkich obsługiwanych piętrach. W przeglądarce porównano pozycje punktów na 0/+1/+2, działanie przełącznika z karty i wyszukiwanie lokalu 222.
