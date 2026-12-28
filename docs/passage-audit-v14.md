# Sprawdzenie połączeń między piętrami

Sprawdzono wszystkie 10 kodów S1–S3, W1–W5, P1–P2 w rzeczywiście renderowanych współrzędnych `facilities`, po normalizacji poszczególnych rzutów i wspólnej transformacji mapy. Rysunki są schematyczne. Wspólny kod nie potwierdza ciągłości szybu ani dojścia do schodów. Wszystkie powiązania pozostają niezweryfikowane. Przyciski opisano jako porównanie pięter.

Wykryto dwie kolizje punktów z obrysami lokali: P1 na +2 z `p1019-29` (Express Marché), W4 na +1 z `p1016-38` (Terranova). Te dwa znaczniki ukryto, a przełączenie do ich spornego położenia z karty wyłączono. Nie przesuwano symboli w wymyślone miejsca; nie zmieniano lokali, korytarzy ani SVG geometrii.

Rozbieżności położenia wind między rzutami nie pozwalają potwierdzić jednego pionu. Przesunięcie biegów schodów między piętrami może być prawidłowe, ale bez rysunku biegu nie dowodzi połączenia. Zdjęcia dostarczone w rozmowie nie dokumentują każdego wejścia i wyjścia każdego pionu. Nie da się na tej podstawie zatwierdzić kompletnej sieci.

# Sprawdzenie przebiegu tras

W grafie istnieje 41 odcinków demonstracyjnych i 33 pary start–peron. 19 wariantów korzysta z przynajmniej jednego niepotwierdzonego skrótu: hala–peron 5 albo pary peronów 7–8, 9–8, 6–5, 4–3. Bezpośrednie krawędzie nie odwzorowują rzeczywistych przejść ani fizycznych łączników. Pozostałe 14 wariantów również nie ma pełnej weryfikacji dojścia do końcowego punktu na peronie.

Nie wykryto wejścia odcinków na tym samym poziomie w obrysy lokali. Test obejmuje wszystkie lokale SVG Avenidy (także wyspy o numerach mniejszych od 10000) oraz konserwatywne prostokąty lokali dworca. Krzywe próbkowano co najwyżej co 0,5 jednostki źródła, linie tras co najwyżej co 0,1 jednostki mapy. To test przybliżony, nie dokładny dowód braku przecięć. Nie testuje szerokości przejścia, drzwi, zamknięć, torów, dostępności ani rzeczywistej ciągłości ruchu. Avenida nie ma grafu tras wewnętrznych.

Wstrzymano rysowanie niezweryfikowanych tras: `findRoute` korzysta wyłącznie z osobnej listy zweryfikowanych krawędzi (obecnie pustej). Nie ma automatycznego powrotu do grafu demonstracyjnego. Użytkownik otrzymuje komunikat o braku zweryfikowanej trasy. Nie dodano hipotetycznej nawigacji.

# Weryfikacja zmian

- `node scripts/test-route-guard.cjs`: 33 żądania trasy nie korzystają z demonstracyjnych krawędzi; graf z brakującym połączeniem nie uruchamia obejścia; kompletność 10 kodów i oznaczenia dwóch kolizji.
- `node --check dist/app.js` i `node --check dist/avenida.js`.
- `PYTHONPATH=<katalog svg.path> python3 scripts/audit-passages.py > docs/passage-audit-v14.json`: powtarzalny raport geometrii i powiązań.
- W przeglądarce lokalnej sprawdzono komunikat braku trasy i kartę porównania windy W1. Następnie sprawdzono ukrycie kolizyjnych ikon i pozostałe przełączenia.

Do odblokowania tras potrzebna jest potwierdzona sieć przejść, wejść i podestów. Samo uniknięcie lokali nie wystarcza.
