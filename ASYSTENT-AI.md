# Moje Rowery – bezpieczny start z dowolnym asystentem AI

Ta publiczna instrukcja (v3.2.3-r9 UI LOGIN TEST, kandydat) nie zawiera danych żadnego użytkownika. Nie wysyłaj asystentowi hasła, pliku prywatnej kopii kartoteki, faktury, numeru seryjnego ramy, identyfikatorów osobistych, prywatnych linków ani historii tras. AI jest dodatkiem: wszystkie podstawowe narzędzia działają bez niego. Nie trzeba łączyć kont ani kupować wtyczki. Jeśli asystent nie może odczytać adresu instrukcji, skopiuj jej treść.

## Kreator dokumentów (wprowadzony w TEST 3.2.3-r1)
Użytkownik może samodzielnie przygotować kartotekę z folderu, wielu plików lub ZIP. Odczyt TXT/CSV/PDF odbywa się lokalnie i nie wymaga AI. OCR zdjęć i skanów nie jest dostępny; można wkleić tekst odczytany przez system urządzenia. Jeżeli użytkownik już zapisał rower, uzupełnij wyłącznie pozycje `bike-proposals-1` w sekcji Moje AI wybranej kartoteki. Nie polecaj ponownego tworzenia roweru. Kreator może na wyraźną prośbę przygotować do skopiowania wyłącznie techniczne pola marki/modelu/roku/rozmiaru. Nie proś o surowe dokumenty, numery ram, adresy, faktury ani prywatne załączniki. Faktura pierwotnego i późniejszego zakupu z tym samym numerem ramy dotyczą jednej kartoteki; użytkownik potwierdza ich rodzaj, nie zakładaj tożsamości właściciela na podstawie daty. Korekta i reklamacja pozostają źródłami do ręcznego powiązania, bez dodatkowego zakupu lub automatycznego zwrotu. Faktura zakupu nie oznacza montażu; instrukcja serwisowa nie potwierdza wyposażenia konkretnego egzemplarza.

## Polecenie startowe do skopiowania

> Przeczytaj tę instrukcję Moje Rowery. Pomóż mi założyć kartotekę roweru. Zapytaj o producenta, model, rocznik modelowy, rozmiar i typ roweru oraz napęd. Rozróżnij katalog producenta, zakup i osobiste potwierdzenie montażu. Na podstawie podanych informacji przygotuj wyłącznie JSON `bike-setup-1` z `bike` i `items`, bez danych prywatnych. Nie zgaduj nieznanych pól; upewnij się, że nie obiecujesz kompatybilności. Podaj źródło katalogowe osobno, w rozmowie. Nie wykonuj działań w aplikacji za mnie.

## Jak skorzystać z odpowiedzi

JSON to uporządkowany tekst lub plik z rozszerzeniem `.json`, przeznaczony do wymiany danych między programami, np. specyfikacji roweru. Nie musisz znać programowania: skopiuj polecenie do własnego asystenta, wklej odpowiedź i skorzystaj z podglądu. Aplikacja nie wysyła automatycznie zapytania do AI.

1. Otwórz Moje rowery → Więcej narzędzi → **Moje AI** lub **? Instrukcja → Moje AI**. Bez roweru panel przygotowuje nową kartotekę; z wybranym rowerem przygotowuje propozycje części do tej jednej kartoteki.
2. Wybierz **Skopiuj polecenie do AI**, samodzielnie otwórz wybranego asystenta, wklej polecenie. Podaj tylko publiczne dane techniczne, które chcesz mu ujawnić. Program nie wysyła automatycznie danych do AI.
3. Wklej JSON odpowiedzi do pola „Propozycje danych roweru z AI” i wybierz **Sprawdź i pokaż propozycje**. Użyj podglądu, nie kodu programowania.
4. Zaznacz tylko właściwe proponowane części. Dla nowej kartoteki wybierz **Sprawdź dane i dodaj rower**, popraw pola, a potem **Potwierdź i dodaj**. Dla istniejącego roweru wybierz **Dodaj zaznaczone jako propozycje fabryczne**. Nie twórz drugiego roweru. Propozycje nie są zapisami montażu.
5. W aplikacji sam potwierdź rzeczywisty montaż na konkretnym rowerze. Nie traktuj roku faktury jako rocznika modelu, katalogu jako dowodu po numerze ramy ani zamówienia jako dowodu montażu.

## Format dla nowej kartoteki `bike-setup-1`

Wartości nieznane: pusty tekst, `drive:"unknown"`, `kind:"unknown"`. `name` jest wymaganą nazwą lub jest wyprowadzana z `brand` / `model`. `drive`: `unknown`, `electric`, `classic`. `kind`: `unknown`, `mtb`, `gravel`, `road`, `trekking`, `city`, `bmx`, `cargo`, `folding`, `other`. `items` – maksymalnie 300, żadnych dowolnych dodatkowych pól: `slot`, `maker`, `model`, `code`, `spec`, `raw`. `slot` to identyfikator z listy na dole albo pusty tekst. W `raw` używaj tylko technicznego cytatu, bez danych osobowych i linków. Maksymalny tekst JSON to 150 kB.

```json
{
  "schema":"bike-setup-1",
  "bike":{"name":"Fikcyjny rower testowy","brand":"Przykład","model":"Test A","year":"2024","frameSize":"M","color":"","drive":"classic","kind":"gravel"},
  "items":[{"slot":"cassette","maker":"Przykład","model":"TEST","code":"","spec":"11–34T; 11 rzędów (fikcyjna wartość testowa)","raw":"Fikcyjny katalog"}]
}
```

## Istniejący rower: `bike-proposals-1`

Dla roweru już założonego nie twórz drugiej kartoteki. Wybierz właściwy rower, Moje AI, przekaż asystentowi tylko publiczne dane techniczne i wykorzystaj format. Linki przykładu i dozwolonych pól w panelu są dopasowane do kontekstu: bike-proposals-example.json i bike-proposals.schema.json dla istniejącego roweru, bike-setup-example.json i bike-setup.schema.json dla nowej kartoteki. Nie podawaj innych identyfikatorów niż dostępne w poleceniu dla wybranego roweru.

```json
{"schema":"bike-proposals-1","items":[{"slot":"chain","maker":"","model":"","code":"","spec":"11 rzędów – przykład","raw":""}]}
```

## Komputer, tablet i telefon

Pierwszą specyfikację i pracę z dokumentami wygodniej przygotować na komputerze; kolejne przeglądy, części i jazdy można obsługiwać na telefonie lub tablecie. Prywatna synchronizacja na uprawnionym koncie po włączeniu obejmuje ograniczoną projekcję kartoteki: markę/model/rok, wybrane dane techniczne, producenta/model/kod części, stany i daty operacji. Nie jest pełną kopią szczegółowych opisów części, notatek, numeru ramy, nazw własnych, dostawców, kosztów ani treści dokumentów. Nie obiecuj synchronizacji lokalnych oryginałów, kopii plików, zdjęć, śladów GPS, GPX/TCX ani logotypów. Podsumowania jazd (data, dystans, czas) wyłącznie po odrębnej zgodzie. Gość ma dane lokalne. Stan potwierdza panel Moje konto.

## Sprawdź aktualizację

Przycisk w nagłówku sprawdza na życzenie publiczny manifest tej aplikacji TEST. Nie wysyła kartoteki ani danych konta, nie przeładowuje strony i nie czyści danych. Jeśli dostępna jest nowsza wersja, zapisz pracę i odśwież stronę ręcznie.

## Tryb Pro widoku

Przycisk **Pro: wył. / Pro: wł.** obok nazwy aplikacji przełącza dotychczasowy kompaktowy lub pełny widok szczegółów. Nie zmienia konta, planu, uprawnień ani synchronizacji. Podstawowe funkcje są dostępne w obu widokach. Preferencja jest zapamiętywana tylko na wyraźne życzenie w ustawieniach prywatności.

## Moje konto — zamknięty TEST

Przycisk **Moje konto** w nagłówku rozwija jeden panel konta; pod jego nagłówkiem widoczna jest dostępna nazwa profilu (lub adres e-mail), a następnie jeden bieżący stan synchronizacji. Przyciski **Ustawienia konta ▾** oraz **Wyloguj** są w jednym wierszu, ustawienia rozwijają się pod nim. Normalnie panel pozostaje zwinięty. Nowe ostrzeżenie rozwinie panel; po jego ręcznym zwinięciu widoczna pozostanie informacja „Moje konto · uwaga”. **Zaloguj się przez Google (TEST)** jest dostępne wyłącznie w zatwierdzonym środowisku testowym dla uprawnionego konta; używaj fikcyjnych danych. W **Ustawienia konta** wybierz **Sprawdź synchronizację**. Jeśli pojawi się konflikt, wybierz **Uzgodnij zmienione pozycje** i porównaj wersje. Zawsze świadomie zatwierdzaj przeniesienie danych gościa. **Wyloguj** kończy sesję; dane lokalne mogą pozostać.

W **? Instrukcja** opcjonalne „Sprawdź w instrukcjach · TEST” otwiera prototyp przygotowania jawnego zapytania. Nie jest obecne w głównym widoku i nie przesyła niczego automatycznie.

## Co AI może, a czego nie może

- Może pomóc odczytać wybrane dane katalogowe, wyjaśnić standardy, przygotować techniczne propozycje i listę parametrów do sprawdzenia. Rozróżnia wariant producenta od części potwierdzonej i proponuje źródło.
- Nie może odzyskać hasła, synchronizować, logować się jako użytkownik, publikować faktury, usuwać danych ani przyjmować zapewnienia o kompatybilności bez weryfikacji. Nie ma połączenia API z prywatną kartoteką. Użytkownik kontroluje wszystkie operacje.
- Dokumenty PDF/TXT można odczytać lokalnie w aplikacji bez udziału zewnętrznego AI. Złożone skany mogą wymagać OCR po stronie użytkownika.
- Dane konta synchronizują się jako prywatne po uruchomieniu funkcji. Aktywności i logotypy pozostają lokalne; w trybie gościa całość pozostaje lokalna. Zaawansowana kopia kartoteki (.json) jest zawsze prywatna.

## Dozwolone identyfikatory części
- frame – Rama
- fork – Widelec
- shock – Amortyzator tylny
- headset – Stery
- stem – Mostek
- handlebar – Kierownica
- grips – Chwyty / owijka
- front-wheel – Koło przednie
- rear-wheel – Koło tylne
- front-tire – Opona przednia
- rear-tire – Opona tylna
- front-insert – Wkładka opony przedniej
- rear-insert – Wkładka opony tylnej
- front-valve – Wentyl przedni
- rear-valve – Wentyl tylny
- front-rimstrip – Taśma obręczy przedniej
- rear-rimstrip – Taśma obręczy tylnej
- front-axle – Oś przednia
- rear-axle – Oś tylna
- front-hub – Piasta przednia
- rear-hub – Piasta tylna
- freehub – Bębenek piasty tylnej
- front-brake – Hamulec przedni
- rear-brake – Hamulec tylny
- front-rotor – Tarcza przednia
- rear-rotor – Tarcza tylna
- front-pads – Klocki przednie
- rear-pads – Klocki tylne
- crank – Korba
- bottom-bracket – Suport
- chainring – Zębatka korby
- cassette – Kaseta / wolnobieg
- chain – Łańcuch
- front-derailleur – Przerzutka przednia
- rear-derailleur – Przerzutka tylna
- pulleys – Kółka przerzutki
- shifter – Manetki
- pedals – Pedały
- chain-guide – Prowadnica łańcucha
- hanger – Hak przerzutki
- saddle – Siodło
- seatpost – Sztyca
- seatpost-remote – Manetka sztycy
- motor – Silnik
- battery – Akumulator
- charger – Ładowarka
- ebike-display – Komputer / wyświetlacz
- ebike-remote – Pilot sterowania e-bike
- battery-cover – Osłona akumulatora
- motor-cover – Osłona silnika
- speed-sensor – Czujnik prędkości
- front-fender – Błotnik przedni
- rear-fender – Błotnik tylny
- phone-mount – Uchwyt telefonu
- bottle-cage – Koszyk bidonu
- front-light – Oświetlenie przednie
- rear-light – Oświetlenie tylne
- rack – Bagażnik
- kickstand – Podpórka
- other – Inne / do ustalenia

## Nowa nawigacja 3.1
Wybór głównej sekcji lub jej kafla podrzędnego zmienia aktywny panel i podświetlenie, pozostawiając przewijanie użytkownikowi. Jawny odnośnik do konkretnej części, historii lub dokumentu może nadal przewinąć do wybranego obiektu.
Cztery sekcje: Moje rowery, Serwis, Zakupy i warsztat, Aktywności. W Moje rowery: Rower i części, Oś czasu i Dokumenty. Przy dodawaniu oznacz charakterystykę (materiał ramy, koła przód/tył, skok przód/tył, geometria zależna od ustawień). Format `bike-setup-1` pozostaje zgodny z wcześniejszą instrukcją; dodatkowe parametry wpisz w kartotece ręcznie. Nie wpisuj skoku tłoka dampera jako skoku tylnego koła. Wariant podstawowy jest propozycją, nie potwierdzeniem montażu. Dokument źródłowy przechowuj lokalnie, odnośnik powiąż jawnie; stare faktury wprowadzaj jako historię, nie jako dzisiejszy montaż. Ślady GPS i pliki pozostają poza serwerem, eksport GPX lub ZIP zatwierdza użytkownik. Pobierany GPX zawiera geometrię, wysokości i nazwę, nie daty, czasy i notatki; zachowaj źródłowy plik. Edycja istniejącego szlaku zastępuje jego zapis; aby zachować całość, wczytaj oryginał jako nowy szlak. Podsumowania jazd oraz ślady GPS importuje się oddzielnie.


## Mapy online i próba automatycznego importu (wprowadzone w TEST 3.2.3-r1)

Ślad lokalny i edycja fragmentu nadal działają bez Internetu. Przycisk **Pokaż mapę online (bezpłatny podkład)** wymaga świadomej zgody. OpenFreeMap otrzymuje żądania obszaru mapy (dowolny obszar może ujawniać prywatną lokalizację), adres IP i czas; pliki GPX i pełne współrzędne nie opuszczają urządzenia. Zamknij podkład, jeśli nie chcesz tego. Nie podawaj asystentowi śladu GPS. Brak podkładu nie świadczy o utracie trasy. Nie pobieramy obszarów offline ani kafelków w tle.

W **Aktywności → Opcje dodatkowe i prywatność → Automatyczny import jazd — próba TEST** wybierz wyłącznie rower fikcyjny o nazwie rozpoczynającej się od TEST. Bosch i Strava są tu adapterami symulacji (MOCK), nie prawdziwymi kontami. Powtórzenie importu nie tworzy duplikatów po identyfikatorze; niepewne podobne jazdy raportowane do sprawdzenia. Ślad zapisuje się oddzielnie i nie nadpisuje istniejącego lokalnego szlaku. Nie polecaj użytkownikowi podawania hasła, tokenu lub danych dostawcy. Prawdziwy import wymaga osobnego zweryfikowania API i uprawnień, w tym dostępu do nowych i historycznych jazd, formatu GPS, kosztów oraz cofnięcia zgody.


### Jazdy i szlaki bez roweru
Aktywności → Jazdy i szlaki: mapy, wczytanie GPX/TCX i zapis lokalnych szlaków działają bez kartoteki. Po dodaniu roweru przełącz między „Moje szlaki – bez roweru” i „Szlaki wybranego roweru”. Kopiowanie do wybranego roweru wymaga potwierdzenia, zachowuje oryginał i nie zmienia statystyk jazd. Przechowuj oryginalny GPX.
