# Kontrola styku dworca i galerii — v20

W v19 prostokąt przejścia na +1 przecinał fragment WC i trzy punkty galerii. Schody zajmowały część małej bryły przy WC. Kontrola uwzględniła rzeczywiste ścieżki SVG wszystkich lokali i brył pomieszczeń PKP, we wspólnym układzie hali.

Korytarz na +1 ma teraz załamanie zgodne z końcem WC oraz ścianą hali. Dwa wcześniejsze przecięcia z punktami znikają dzięki zwężeniu obrysu; Mochimat jest wycięty z powierzchni przejścia maską z marginesem jednej jednostki planu galerii. Ta sama maska chroni wszystkie obrysy lokali obu poziomów. Przejście nie przechwytuje wskaźnika. Schody przesunięto poza bryłę WC; mają identyczne położenie na +1 i +2. Nie przesunięto żadnego lokalu.

Test test-station-junction.py sprawdza przecięcia wielokątów dla pomieszczeń dworca, schodów i wszystkich lokali galerii, styk z antresolą oraz lądowanie kładki zewnętrznej. Wymaga svg.path (jak wcześniejszy audit-passages.py). Wynik: brak przecięć korytarza z pomieszczeniami PKP, brak przecięć schodów z lokalami na obu poziomach, jeden wyłączony obrys punktu wolnostojącego na +1, zero na +2. Podgląd obu poziomów sprawdzono w przeglądarce. Rejestracja rzutów i blokada niezweryfikowanych tras przechodzą dotychczasowe testy.

To kontrola spójności aktualnego schematu, nie potwierdzenie wymiarów budynku. Dokładne wymiary klatki i przejść pozostają schematyczne. Przy okazji poprawiono odczyt danych geometrii w dawnym audycie: średnik w opisie źródła nie przerywa już JSON.
