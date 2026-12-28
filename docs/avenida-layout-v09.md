# Avenida — wspólna bryła, wersja 09

Wersja 08 wyginała ściany przez nieliniowe dopasowanie do zakładanych pionów komunikacji. Wersja 09 zastępuje ją wspólnym, niezmiennym obrysem z rzutu +1: wszystkie trzy pliki SVG zawierają identyczną ścieżkę obrysu i używają tej samej macierzy na mapie.

Wnętrza pochodzą z zachowanych plików `sources/avenida/level-*.svg`. Dopasowanie jest wyłącznie afiniczne, więc proste ściany pozostają proste. Wnętrza są przycięte do wspólnego obrysu; dawne dodatkowe kontury nie są renderowane. Usunięto także stary napis AVENIDA wystający spod rzutu.

Ikony komunikacji zachowują pozycje z rzutów poszczególnych kondygnacji. Ich schematyczne powiązania nie stanowią potwierdzenia tożsamości szybów ani drożności przejść. Zdjęcia tablicy nie zastępują pomiaru budynku.

Generator `scripts/register_avenida.py` sprawdza identyczność obrysu i dodatni wyznacznik przekształcenia każdego piętra. W przeglądarce porównano parter, +1 i +2: obrys, macierz oraz odwołania do przycięcia są spójne.
