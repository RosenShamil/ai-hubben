/* ===================== Frågebank =====================
   mc: o[0] är rätt svar (blandas vid visning) · multi: a = rätta index · tf: a = true/false
   order: o i rätt ordning · text: a = godkända svar (gemener) · poäng: mc/tf/text 1 p, multi/order 2 p (delpoäng) */
const TOPIC_NAMES = { grund: 'Databas & SQL', modell: 'Modellering', where: 'WHERE & NULL', norm: 'Normalisering', impl: 'Implementera', join: 'JOIN', group: 'GROUP BY', python: 'Python & MySQL', orm: 'ORM', ark: 'Arkitektur', test: 'Testning', nosql: 'NoSQL', bq: 'BigQuery', proj: 'Projektet', algo: 'Algoritmer' };
const BANK = [
  // ---------- grund
  { t: 'grund', q: 'Vad är MySQL Server i kursens miljö?', o: ['Ett DBMS – programmet som hanterar databasen', 'Själva databasen webshop', 'En databasklient där man skriver SQL', 'Ett programmeringsspråk'], e: 'MySQL Server är databashanteringssystemet. webshop är databasen och DBeaver är klienten.' },
  { t: 'grund', q: 'Vilken roll har DBeaver?', o: ['Klient: skickar SQL till servern och visar resultatet', 'Lagrar tabellerna på disk', 'Översätter Python till SQL', 'Kontrollerar främmande nycklar'], e: 'DBeaver är en databasklient. Data och regler hanteras av MySQL.' },
  { t: 'grund', q: 'Vad heter en enskild post i en tabell på engelska?', o: ['row', 'column', 'cell', 'schema'], e: 'Row = rad/post. Column = egenskap. Cell = ett värde.' },
  { t: 'grund', type: 'tf', q: 'SELECT * FROM products; hämtar alla kolumner och alla rader från products.', a: true, e: '* betyder alla kolumner. Utan WHERE kommer alla rader med.' },
  { t: 'grund', type: 'multi', q: 'Vilka kommandon ändrar data (DML)?', o: ['INSERT', 'UPDATE', 'DELETE', 'SELECT', 'CREATE TABLE'], a: [0, 1, 2], e: 'SELECT läser. CREATE TABLE ändrar strukturen (DDL).' },
  { t: 'grund', type: 'text', q: 'Vilket MySQL-kommando väljer databasen webshop? Skriv hela satsen utan semikolon.', a: ['use webshop'], e: 'USE webshop;' },
  { t: 'grund', q: 'Vad står SQL för?', o: ['Structured Query Language', 'Simple Query Logic', 'Server Query Layer', 'Standard Question List'], e: 'Structured Query Language.' },
  { t: 'grund', type: 'tf', q: 'I en relationsdatabas kan tabeller höra ihop via nycklar.', a: true, e: 'Primär- och främmande nycklar kopplar ihop tabellerna.' },
  // ---------- modell
  { t: 'modell', q: 'En kund kan ha noll, en eller flera orders. Varje order hör till exakt en kund. Vilken kardinalitet?', o: ['1:N', '1:1', 'N:M', '0:0'], e: 'En kund – många orders: 1:N. FK customer_id ligger i orders.' },
  { t: 'modell', q: 'Var placeras främmande nyckeln i ett 1:N-samband mellan customers och orders?', o: ['I orders (N-sidan)', 'I customers (1-sidan)', 'I båda tabellerna', 'I en kopplingstabell'], e: 'FK ligger alltid på N-sidan: orders.customer_id.' },
  { t: 'modell', q: 'Hur implementeras ett N:M-samband mellan orders och products?', o: ['Med en kopplingstabell (order_items) med två FK', 'Med en kommaseparerad lista av product_id i orders', 'Med en FK i products som pekar på orders', 'Det går inte i en relationsdatabas'], e: 'Kopplingstabellen order_items har order_id och product_id som FK.' },
  { t: 'modell', q: 'Var ska antal och köppris för en produkt i en viss order lagras?', o: ['I order_items', 'I products', 'I orders', 'I customers'], e: 'De beskriver kopplingen mellan en order och en produkt.' },
  { t: 'modell', q: 'Vad betyder sammansatt primärnyckel (order_id, product_id)?', o: ['Kombinationen är unik, men varje id får upprepas', 'Båda kolumnerna måste vara unika var för sig', 'Tabellen har två primärnycklar', 'Kolumnerna får vara NULL'], e: '(1001, 101) och (1001, 102) är tillåtna, men inte (1001, 101) två gånger.' },
  { t: 'modell', type: 'tf', q: 'products.price och order_items.unit_price är redundans och bör slås ihop.', a: false, e: 'De är två olika fakta: dagens pris och priset vid köpet. Historiken ska bevaras.' },
  { t: 'modell', q: 'Varför har loans i ditt projekt ett eget loan_id i stället för PK (borrower_id, copy_id)?', o: ['Samma låntagare kan låna samma exemplar flera gånger över tid', 'MySQL tillåter inte sammansatta nycklar', 'Det gör JOIN snabbare', 'För att email ska vara unik'], e: 'Paret är inte unikt över tid. Historiken sparas med ett eget id.' },
  { t: 'modell', q: 'Product är en entitetstyp. Vad är "produkt 101"?', o: ['En förekomst', 'Ett attribut', 'Ett värde', 'En relation'], e: 'Typ = Product, förekomst = produkt 101, attribut = price, värde = 249.00.' },
  { t: 'modell', type: 'multi', q: 'Vilka påståenden om en primärnyckel stämmer?', o: ['Den identifierar en rad unikt', 'Den får inte vara NULL', 'Den får upprepas om raderna skiljer sig i övrigt', 'Ett namn är oftast en bra primärnyckel'], a: [0, 1], e: 'Två personer kan ha samma namn – därför används id.' },
  { t: 'modell', q: 'Ett gym: en medlem kan boka många pass, ett pass kan bokas av många medlemmar. Var lagras bokningsdatumet?', o: ['I kopplingstabellen bookings', 'I members', 'I classes', 'Som en lista i members'], e: 'Datumet beskriver kopplingen medlem–pass.' },
  // ---------- where
  { t: 'where', q: 'Vilket villkor hittar produkter utan beskrivning?', o: ['WHERE description IS NULL', 'WHERE description = NULL', "WHERE description = ''", 'WHERE description = 0'], e: 'Jämförelse med = NULL blir okänd och ger 0 rader.' },
  { t: 'where', q: 'Vilka priser kommer med i WHERE price BETWEEN 100 AND 400?', o: ['100 till och med 400', 'Över 100 och under 400', '100 till 399', 'Bara 100 och 400'], e: 'BETWEEN är inklusive båda gränserna.' },
  { t: 'where', q: "Vad matchar LIKE '%Mouse%'?", o: ["All text som innehåller 'Mouse'", "Bara exakt 'Mouse'", "Text som börjar med 'Mouse'", 'Exakt fem tecken'], e: '% = valfri text (även tom). _ = exakt ett tecken.' },
  { t: 'where', q: 'Hur tolkas WHERE a OR b AND c?', o: ['a OR (b AND c)', '(a OR b) AND c', 'Det ger syntaxfel', 'a AND b AND c'], e: 'AND binder hårdare än OR. Använd parenteser.' },
  { t: 'where', type: 'tf', q: 'Utan ORDER BY är radordningen i resultatet inte garanterad.', a: true, e: 'Sortera alltid uttryckligen när ordningen spelar roll.' },
  { t: 'where', q: 'Wireless Mouse kostar 249. Vilket villkor tar med den?', o: ['price <= 249', 'price < 249', 'price > 249', 'price <> 249'], e: 'Gränsfall: < 249 utesluter 249.' },
  { t: 'where', type: 'text', q: 'Vilket nyckelord sorterar dyraste produkten först? (ORDER BY price …)', a: ['desc'], e: 'DESC = fallande. ASC (standard) = stigande.' },
  { t: 'where', q: "Vad är fel i: SELECT * FROM products WHERE name = Wireless Mouse;", o: ['Texten saknar enkla citattecken', 'WHERE ska stå före FROM', 'name är ett reserverat ord', 'Det saknas GROUP BY'], e: "Text skrivs inom enkla citattecken: 'Wireless Mouse'." },
  { t: 'where', type: 'multi', q: 'Vilka uttryck är sanna om NULL?', o: ['NULL betyder saknat värde', 'NULL är inte samma sak som 0', "NULL är samma sak som ''", 'IS NOT NULL väljer rader med värde'], a: [0, 1, 3], e: "Tom text '' är ett värde, inte NULL." },
  // ---------- norm
  { t: 'norm', q: 'Lina byter namn och alla hennes kursrader måste ändras. Vilken anomali?', o: ['Update anomaly', 'Insertion anomaly', 'Deletion anomaly', 'Ingen anomali'], e: 'Samma fakta på flera rader → uppdateringsanomali.' },
  { t: 'norm', q: 'Kursen UX kan inte läggas in förrän en student registreras. Vilken anomali?', o: ['Insertion anomaly', 'Update anomaly', 'Deletion anomaly', 'Transitivt beroende'], e: 'Ett faktum kan inte lagras utan ett annat → införingsanomali.' },
  { t: 'norm', q: 'Amirs enda registrering tas bort och fakta om kursen TEST försvinner. Vilken anomali?', o: ['Deletion anomaly', 'Update anomaly', 'Insertion anomaly', 'Brott mot 1NF'], e: 'Borttagning raderar oavsiktligt annat fakta.' },
  { t: 'norm', q: 'En cell innehåller "070-1111111, 073-2222222". Vilken normalform bryts?', o: ['1NF', '2NF', '3NF', 'Ingen'], e: '1NF kräver ett atomärt värde per cell.' },
  { t: 'norm', q: 'Nyckel (student_id, course_id). student_name beror bara på student_id. Vilken normalform bryts?', o: ['2NF', '1NF', '3NF', 'Ingen'], e: 'Delberoende på en del av en sammansatt nyckel bryter 2NF.' },
  { t: 'norm', q: 'course_id → teacher_id → teacher_name i tabellen Course. Vilken normalform bryts?', o: ['3NF', '2NF', '1NF', 'Ingen'], e: 'Transitivt beroende via ett icke-nyckelattribut bryter 3NF.' },
  { t: 'norm', type: 'tf', q: 'En tabell i 1NF vars enda kandidatnyckel är en enda kolumn uppfyller automatiskt 2NF.', a: true, e: 'Delberoenden kan bara finnas mot en sammansatt nyckel. Men ett påklistrat id tar inte bort gamla beroenden: om (order_id, product_id) fortfarande är unikt kan product_name ändå bero på en del av den nyckeln.' },
  { t: 'norm', q: 'Var hamnar betyget (grade) efter normaliseringen av kursregistret?', o: ['I Enrollment (student_id, course_id)', 'I Student', 'I Course', 'I Teacher'], e: 'Betyget beror på hela nyckeln: vilken student i vilken kurs.' },
  { t: 'norm', q: 'Varför lämnas teacher_id kvar i Course när lärarnamnet flyttas till Teacher?', o: ['Som FK så att kopplingen kurs–lärare bevaras', 'Det är ett misstag', 'För att uppfylla 1NF', 'För att Teacher saknar PK'], e: 'Uppdelningen får inte tappa information.' },
  { t: 'norm', type: 'order', q: 'Ordna normaliseringsstegen.', o: ['Bestäm nyckeln och lista beroenden', '1NF: gör värdena atomära', '2NF: bryt delberoenden', '3NF: bryt transitiva beroenden', 'Kontrollera att raderna kan återskapas'], e: '2NF förutsätter 1NF och 3NF förutsätter 2NF.' },
  { t: 'norm', q: 'Projektbemanning: Lina har timpris 600 i P1 och 650 i P2. Var hör hourly_rate hemma?', o: ['I Assignment (person_id, project_id)', 'I Person', 'I Project', 'I Manager'], e: 'Timpriset beror på kombinationen person + projekt.' },
  { t: 'norm', type: 'multi', q: 'Vad uppnår normalisering?', o: ['Mindre onödig upprepning', 'Varje faktum ändras på ett ställe', 'Färre tabeller', 'Att fakta inte försvinner vid borttagning'], a: [0, 1, 3], e: 'Normalisering ger oftast fler tabeller, inte färre.' },
  // ---------- impl
  { t: 'impl', q: 'Vilken datatyp passar ett pris med två decimaler?', o: ['DECIMAL(10,2)', 'INT', 'VARCHAR(10)', 'FLOAT'], e: 'DECIMAL är exakt. FLOAT kan avrunda.' },
  { t: 'impl', q: 'Vad betyder DECIMAL(10,2)?', o: ['10 siffror totalt, varav 2 decimaler', '10 decimaler och 2 heltalssiffror', 'Max värde 10,2', '12 siffror totalt'], e: 'Till exempel 99999999.99.' },
  { t: 'impl', q: 'Vilket fel ger en ny kund med en email som redan finns (UNIQUE)?', o: ['1062 Duplicate entry', '1452 Cannot add a child row', '1048 Column cannot be null', '3819 Check constraint violated'], e: 'UNIQUE och PRIMARY KEY ger 1062 vid dubblett.' },
  { t: 'impl', q: 'Vilket fel ger INSERT av ett lån med borrower_id 999 som inte finns?', o: ['1452 – FK, föräldern saknas', '1451 – FK, barnet finns', '1062 – dubblett', '1048 – NULL'], e: '1452: cannot add or update a child row.' },
  { t: 'impl', q: 'Vilket fel ger DELETE av exemplar 10 som har lånehistorik?', o: ['1451 – FK, rader pekar på det', '1452 – FK, föräldern saknas', '3819 – CHECK', 'Inget fel'], e: '1451: cannot delete or update a parent row.' },
  { t: 'impl', q: 'Vilket fel ger due_date före loan_date i ditt schema?', o: ['3819 – CHECK', '1062 – UNIQUE', '1048 – NOT NULL', '1452 – FK'], e: 'CHECK (due_date > loan_date) stoppar det.' },
  { t: 'impl', type: 'order', q: 'I vilken ordning kan webshoppens tabeller skapas?', o: ['customers', 'categories', 'products', 'orders', 'order_items'], e: 'En tabell måste finnas före tabeller som refererar den. customers och categories kan byta plats, och products och orders kan byta plats.', loose: [[0, 1], [2, 3]] },
  { t: 'impl', q: 'Vad händer med UPDATE products SET price = 0; (utan WHERE)?', o: ['Alla produkters pris blir 0', 'Ingenting – WHERE krävs', 'Bara första raden ändras', 'Syntaxfel'], e: 'Glöm aldrig WHERE vid UPDATE och DELETE.' },
  { t: 'impl', q: 'Vilken constraint stoppar price = -5 när kolumnen är DECIMAL NOT NULL?', o: ['CHECK (price >= 0)', 'NOT NULL', 'UNIQUE', 'Ingen behövs – DECIMAL stoppar negativa tal'], e: 'Datatyp och NOT NULL stoppar inte orimliga värden.' },
  { t: 'impl', q: 'Vad gör AUTO_INCREMENT?', o: ['Databasen genererar nästa id-värde', 'Kopierar FK-värdet från föräldern', 'Ökar lagersaldot', 'Gör kolumnen unik'], e: 'AUTO_INCREMENT väljer eget id. FK-värdet hämtas från den refererade raden.' },
  { t: 'impl', type: 'tf', q: "DEFAULT 'pending' ger kolumnen värdet pending när den utelämnas i INSERT.", a: true, e: 'DEFAULT används när kolumnen inte anges.' },
  { t: 'impl', type: 'text', q: 'Vilket fel (nummer) ger NOT NULL när titel saknas?', a: ['1048'], e: '1048 Column cannot be null.' },
  // ---------- join
  { t: 'join', q: 'Vad visar INNER JOIN mellan customers och orders?', o: ['Bara kunder som har minst en order (en rad per order)', 'Alla kunder, även utan orders', 'En rad per kund', 'Alla orders utan kundinformation'], e: 'INNER behåller bara rader med matchning.' },
  { t: 'join', q: 'customers LEFT JOIN orders: vad visas för en kund utan orders?', o: ['En rad med NULL i orders kolumner', 'Ingen rad', 'Ett fel', 'En rad med 0 i order_id'], e: 'LEFT JOIN bevarar vänster tabells rader.' },
  { t: 'join', q: 'Felmeddelandet "Column customer_id in field list is ambiguous" betyder …', o: ['Kolumnen finns i flera tabeller – ange tabell eller alias', 'Kolumnen finns inte', 'Kolumnen innehåller NULL', 'Fel datatyp'], e: 'Skriv c.customer_id eller o.customer_id.' },
  { t: 'join', q: 'Vad händer om ON-villkoret saknas i en JOIN?', o: ['Varje rad kombineras med varje rad (kartesisk produkt) eller syntaxfel', 'Databasen gissar FK', 'Inga rader returneras', 'Samma sak som LEFT JOIN'], e: 'Ange alltid ON fk = pk.' },
  { t: 'join', q: 'En kund har 3 orders. Hur många rader ger kunden i customers INNER JOIN orders?', o: ['3', '1', '0', '4'], e: 'En rad per matchning.' },
  { t: 'join', q: "customers LEFT JOIN orders … WHERE o.status = 'paid'. Vad händer med kunder utan orders?", o: ['De försvinner – NULL-raderna klarar inte villkoret', 'De visas med NULL', 'De visas med status paid', 'Frågan ger fel'], e: 'Lägg villkoret i ON om nollfallen ska bevaras.' },
  { t: 'join', type: 'tf', q: 'I LEFT JOIN är det den vänstra tabellens rader som alltid bevaras.', a: true, e: 'FROM-tabellen (vänster) bevaras.' },
  { t: 'join', q: 'Vilken JOIN hittar exemplar som aldrig lånats?', o: ['copies LEFT JOIN loans … WHERE loans.loan_id IS NULL', 'copies INNER JOIN loans', 'loans LEFT JOIN copies', 'copies INNER JOIN titles'], e: 'LEFT JOIN + IS NULL = rader utan matchning.' },
  // ---------- group
  { t: 'group', q: 'Var ska villkoret COUNT(*) >= 2 stå?', o: ['HAVING', 'WHERE', 'ON', 'ORDER BY'], e: 'WHERE körs före grupperingen och kan inte se COUNT.' },
  { t: 'group', type: 'order', q: 'Ordna SQL-frågans logiska körordning.', o: ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY'], e: 'Därför kan ORDER BY använda alias men WHERE kan inte använda COUNT.' },
  { t: 'group', q: 'products har 30 rader, en med NULL i description. Vad blir COUNT(description)?', o: ['29', '30', '1', 'NULL'], e: 'COUNT(kolumn) räknar bara värden som inte är NULL.' },
  { t: 'group', q: 'Efter customers LEFT JOIN orders: vad ger COUNT(*) för en kund utan orders?', o: ['1', '0', 'NULL', 'Fel'], e: 'COUNT(*) räknar den bevarade raden. Använd COUNT(o.order_id).' },
  { t: 'group', q: 'Vad representerar en resultatrad i SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id?', o: ['En kund som har orders, med antal orders', 'En order', 'Alla kunder', 'En orderrad'], e: 'En rad per grupp, alltså per customer_id i orders.' },
  { t: 'group', q: 'Antal produktposter respektive antal enheter i lager?', o: ['COUNT(*) respektive SUM(stock_quantity)', 'SUM(*) respektive COUNT(stock_quantity)', 'AVG respektive MAX', 'COUNT(stock_quantity) för båda'], e: '30 produktposter, 440 enheter.' },
  { t: 'group', q: 'Felet "Invalid use of group function" betyder oftast …', o: ['Ett aggregat står i WHERE', 'GROUP BY saknas helt', 'Kolumnen saknas', 'Fel tabellnamn'], e: 'Flytta villkoret till HAVING.' },
  { t: 'group', q: 'MIN(price) i products ger …', o: ['Det lägsta prisvärdet, inte produktens namn', 'Namnet på billigaste produkten', 'Alla produkter sorterade', 'Första raden'], e: 'Aggregat ger ett värde. För namnet krävs ORDER BY price LIMIT 1 eller en delfråga.' },
  { t: 'group', type: 'multi', q: 'Vilka kolumner får stå i SELECT tillsammans med GROUP BY customer_id (ONLY_FULL_GROUP_BY)?', o: ['customer_id', 'COUNT(*)', 'SUM(quantity)', 'order_id (utan aggregat)'], a: [0, 1, 2], e: 'Icke-grupperade kolumner måste ligga i ett aggregat.' },
  { t: 'group', q: 'Hur räknar du orders per kund utan att order_items dubblar dem, om du måste joina order_items?', o: ['COUNT(DISTINCT o.order_id)', 'COUNT(*)', 'SUM(o.order_id)', 'MAX(o.order_id)'], e: 'Varje order förekommer en gång per orderrad efter JOIN.' },
  { t: 'group', type: 'tf', q: 'WHERE filtrerar rader före gruppering och HAVING filtrerar grupper efter gruppering.', a: true, e: 'Kärnan i dag 6.' },
  // ---------- python
  { t: 'python', q: 'Vad är en cursor i MySQL Connector/Python?', o: ['Objektet som skickar SQL (execute) och hämtar svar (fetchone)', 'Själva anslutningen till servern', 'En tabell i minnet', 'En transaktion'], e: 'connection = tunneln, cursor = skytteln.' },
  { t: 'python', q: 'Vad ger fetchone() när SELECT inte hittar någon rad?', o: ['None', 'En tom sträng', 'Ett undantag', '0'], e: 'Kontrollera alltid if row is None.' },
  { t: 'python', q: 'Varför (customer_id,) med komma?', o: ['Det gör en tuple med ett element', 'Det är en lista', 'Kommat är valfritt', 'Det avslutar SQL-satsen'], e: '(customer_id) är bara ett värde inom parentes.' },
  { t: 'python', q: 'Vad skyddar parametrar (%s) mot?', o: ['SQL-injektion och fel med apostrofer', 'Långsamma frågor', 'Dubbletter', 'Saknade tabeller'], e: "Ada O'Neil skickas säkert som ett värde." },
  { t: 'python', q: 'autocommit=False. UPDATE körs men commit() anropas aldrig och anslutningen stängs. Vad ser en ny anslutning?', o: ['Det gamla värdet', 'Det nya värdet', 'NULL', 'Ett fel'], e: 'Obekräftade ändringar sparas inte.' },
  { t: 'python', q: 'Vad gör connection.rollback()?', o: ['Ångrar ännu obekräftade ändringar i transaktionen', 'Ångrar senaste commit', 'Stänger anslutningen', 'Laddar om databasen'], e: 'Redan bekräftade ändringar påverkas inte.' },
  { t: 'python', type: 'tf', q: 'connection.commit() och git commit gör samma sak.', a: false, e: 'Git commit sparar kod. connection.commit() bekräftar en databastransaktion.' },
  { t: 'python', type: 'multi', q: 'ACID – vilka egenskaper hör dit?', o: ['Atomicity', 'Consistency', 'Isolation', 'Durability', 'Availability'], a: [0, 1, 2, 3], e: 'Availability hör inte till ACID.' },
  { t: 'python', q: 'Varför ska order och lagerminskning ligga i samma transaktion?', o: ['Båda ska lyckas eller ingen – annars blir lagret fel', 'Det går snabbare', 'MySQL kräver det alltid', 'För att få nya id'], e: 'Atomicitet.' },
  { t: 'python', q: 'Programmet ändrar bara customer.name = "X" på Pythonobjektet. Vad läser DBeaver?', o: ['Det gamla namnet – ingen SQL skickades', 'X', 'NULL', 'Ett fel'], e: 'Objektet i Python är inte databasen.' },
  // ---------- orm
  { t: 'orm', q: 'Vad ger session.get(Customer, 999) om kunden saknas?', o: ['None', 'Ett tomt Customer-objekt', 'Ett undantag', '0'], e: 'Uppslag på PK ger objekt eller None.' },
  { t: 'orm', q: 'Vad är customer.orders när relationship(back_populates="customer") är definierad?', o: ['En lista med kundens Order-objekt', 'Ett order_id', 'Alla orders i tabellen', 'En SQL-sträng'], e: '1-sidan får en samling.' },
  { t: 'orm', q: 'Vad skiljer Order.customer_id från Order.customer?', o: ['customer_id är ett id (FK), customer är Customer-objektet', 'De är samma sak', 'customer är en sträng', 'customer_id är ett objekt'], e: 'ForeignKey lagrar id. relationship ger objektet.' },
  { t: 'orm', q: 'Vad gör session.flush()?', o: ['Skickar väntande SQL i transaktionen – kan fortfarande ångras', 'Bekräftar transaktionen', 'Stänger sessionen', 'Tömmer tabellen'], e: 'Flush ≠ commit.' },
  { t: 'orm', q: 'Kund 9001 heter Kim. Inne i with Session(engine) as session, session.begin(): sätts namnet till Noor, flush körs och ett ValueError kastas (fångas utanför). Vad läser en ny session?', o: ['Kim', 'Noor', 'None', 'Ett fel'], e: 'Undantaget lämnar blocket → rollback, även av flushad SQL.' },
  { t: 'orm', q: 'with Session(engine) as session: (utan begin och utan commit). Namnet ändras till Noor. Vad läser en ny session?', o: ['Det gamla namnet', 'Noor', 'None', 'Ett fel'], e: 'Att stänga sessionen sparar inte.' },
  { t: 'orm', q: 'Vad returnerar session.scalars(select(Customer)).all()?', o: ['En lista med Customer-objekt', 'En lista med namn', 'En SQL-sträng', 'Antalet kunder'], e: 'scalars ger första värdet per rad, här objektet.' },
  { t: 'orm', q: 'Vad gör Base.metadata.create_all(engine)?', o: ['Skapar de mappade tabellerna i en befintlig databas', 'Skapar databasen', 'Lägger in testdata', 'Tar bort alla tabeller'], e: 'Databasen måste redan finnas (CREATE DATABASE).' },
  { t: 'orm', type: 'multi', q: 'Vilka hör till en SQLAlchemy-mappning?', o: ['__tablename__', 'Mapped[int]', 'mapped_column(primary_key=True)', 'cursor.fetchone()'], a: [0, 1, 2], e: 'fetchone hör till Connector (dag 7).' },
  { t: 'orm', q: 'Varför ska relationer läsas medan sessionen är öppen?', o: ['Läsningen kan behöva köra en ny SQL-fråga (lazy loading)', 'Annars raderas objektet', 'Sessionen gör commit vid läsning', 'Relationer finns bara i DBeaver'], e: 'Efter stängning kan DetachedInstanceError uppstå.' },
  { t: 'orm', q: 'Vad visar klassmodellen som ER-diagrammet inte visar?', o: ['Metoder, t.ex. Loan.mark_returned()', 'Främmande nycklar', 'Datatyper', 'Primärnycklar'], e: 'ER visar lagringen, klassmodellen programmet.' },
  { t: 'orm', type: 'tf', q: 'I ditt projekt gör repository.add() både session.add() och session.flush(), så att det nya objektet får sitt id direkt.', a: true, e: 'Flush skickar INSERT och AUTO_INCREMENT ger id.' },
  // ---------- ark
  { t: 'ark', q: 'Vem läser kund-ID från terminalen och visar resultatet?', o: ['Presentation/UI', 'Service', 'Repository', 'Domän'], e: 'UI hanterar in- och utdata.' },
  { t: 'ark', q: 'Vem gör session.get(Customer, customer_id)?', o: ['Repository', 'Service', 'UI', 'Domän'], e: 'Repositoryt läser och skriver data.' },
  { t: 'ark', q: 'Var hör regeln "namnet får inte vara tomt" hemma?', o: ['I domänlogiken (t.ex. customer.rename())', 'Bara i menyn', 'I repositoryt vid commit', 'I DBeaver'], e: 'Då kan den testas utan terminal och databas.' },
  { t: 'ark', q: 'Vem bestämmer ordningen: hämta kunden, hantera saknad kund, begär namnbyte?', o: ['Service', 'Repository', 'UI', 'MySQL'], e: 'Servicen samordnar användarfallet.' },
  { t: 'ark', q: 'Vad betyder dependency injection i LibraryService(repository)?', o: ['Servicen får sitt repository som argument i stället för att skapa det själv', 'Servicen ärver från repositoryt', 'Repositoryt importerar servicen', 'SQL injiceras i servicen'], e: 'Testet kan då skicka in en FakeRepository.' },
  { t: 'ark', q: 'Vad betyder separation of concerns?', o: ['Varje del har ett tydligt ansvar', 'Alla delar ligger i samma fil', 'Databasen och koden är på olika servrar', 'Varje klass har en metod'], e: 'Utskrift, beslut och lagring hålls isär.' },
  { t: 'ark', type: 'tf', q: 'Repositoryt i ditt projekt gör commit efter varje add().', a: false, e: 'Repositoryt gör aldrig commit. Transaktionen avgörs i transactions.py.' },
  { t: 'ark', q: 'int("abc") misslyckas. Är det ett brott mot en verksamhetsregel?', o: ['Nej, det är en kontroll av indataformat', 'Ja', 'Bara i servicen', 'Bara om databasen har CHECK'], e: 'Verksamhetsregler handlar om domänen, t.ex. ett aktivt lån per exemplar.' },
  { t: 'ark', type: 'order', q: 'Ordna lagren uppifrån (användaren) och ned (lagringen).', o: ['Presentation/UI', 'Service', 'Repository', 'MySQL'], e: 'Domänen används av servicen.' },
  { t: 'ark', q: 'Varför ska UI fånga BusinessRuleError utanför session.begin()-blocket?', o: ['Så att undantaget lämnar blocket och transaktionen rullas tillbaka', 'För att undantag inte får fångas', 'För snabbare kod', 'För att få commit'], e: 'Fångas det inne i blocket slutar blocket normalt → commit.' },
  // ---------- test
  { t: 'test', q: 'Vilka namn hittar pytest som standard?', o: ['Filer test_*.py och funktioner test_*', 'Alla .py-filer', 'Klasser som slutar på Test', 'Funktioner som heter main'], e: 'Standard: filer test_*.py eller *_test.py, och funktioner vars namn börjar med test. Kör python -m pytest från projektets rot.' },
  { t: 'test', type: 'order', q: 'Ordna stegen i ett test.', o: ['Arrange', 'Act', 'Assert'], e: 'Förbered, utför, kontrollera.' },
  { t: 'test', q: 'Regeln days > 0 ändras till days >= 0. Vilket test blir rött?', o: ['Testet för 0 dagar', 'Testet för -1 dagar', 'Testet för 1 dag', 'Testet för 14 dagar'], e: '-1 avvisas fortfarande. Bara gränsfallet 0 ändrar utfall.' },
  { t: 'test', q: 'Vad visar ett servicetest med FakeRepository?', o: ['Servicens beslut, utan databas', 'Att MySQL sparat raden', 'Att DBeaver fungerar', 'Att schema.sql är korrekt'], e: 'Ett servicetest med fake är ett enhetstest.' },
  { t: 'test', q: 'Vad ger bäst bevis för att ett lån faktiskt sparades?', o: ['Integrationstest: spara, läs i en ny session i en separat testdatabas', 'Enhetstest av lånetidsregeln', 'Att funktionen inte kastade undantag', 'Ett test med fake'], e: 'Bara riktig databasåtkomst visar lagringen.' },
  { t: 'test', q: 'Varför ska assert om listan stå efter with pytest.raises-blocket?', o: ['Rader efter anropet som kastar inne i blocket körs aldrig', 'pytest kräver det', 'Annars kastas inget undantag', 'Det spelar ingen roll'], e: 'Kontrollera data efter blocket.' },
  { t: 'test', q: 'Hur ser testpyramiden ut?', o: ['Många enhetstester, färre integrationstester', 'Många integrationstester, få enhetstester', 'Lika många av varje', 'Bara integrationstester'], e: 'Enhetstester är snabba och billiga att upprepa.' },
  { t: 'test', q: 'Ett test innehåller bara pass. Vad blir resultatet?', o: ['Grönt – men det kontrollerar ingenting', 'Rött', 'Hoppas över', 'Syntaxfel'], e: 'Ett test utan assert bevisar inget.' },
  { t: 'test', type: 'multi', q: 'Vilka värden är gränsvärden (precis vid eller precis utanför gränsen) för regeln "lånetid 1–30 dagar"?', o: ['0', '1', '30', '31', '15000'], a: [0, 1, 2, 3], e: 'Gränsvärden på båda sidor. Ett vanligt fall som 14 är också bra.' },
  { t: 'test', q: 'Varför ska varje test ha en egen ny fake eller ett känt startläge?', o: ['Så att testerna är oberoende och kan köras i valfri ordning', 'För att spara minne', 'pytest kräver det', 'För att få fler gröna tester'], e: 'Beroende tester ger slumpmässiga fel.' },
  { t: 'test', q: 'Varför avvisar is_valid_loan_days True i ditt projekt?', o: ['True räknas som heltal (1) i Python', 'True är en sträng', 'True är None', 'Det gör den inte'], e: 'Därför kontrolleras type(days) is not int.' },
  { t: 'test', type: 'tf', q: 'Typangivelsen days: int stoppar att någon skickar in 1.5.', a: false, e: 'Typangivelser kontrolleras inte vid körning. Regeln måste validera.' },
  // ---------- nosql
  { t: 'nosql', q: 'Vad kännetecknar dokumentmodellen?', o: ['Ett dokument kan innehålla fält, nästlade objekt och arrayer', 'Data måste delas upp i tabeller', 'Alla NoSQL-databaser lagrar dokument', 'Den kräver JOIN'], e: 'MongoDB lagrar dokument som BSON.' },
  { t: 'nosql', q: 'Varför behövs ingen JOIN för att läsa Noor och hennes orders ur dokumentet?', o: ['Orderna ligger redan i dokumentets array', 'JSON gör JOIN automatiskt', 'Order-id = kund-id', 'MongoDB saknar tabeller'], e: 'Inbäddning ger allt i ett uppslag.' },
  { t: 'nosql', q: 'En adress kopieras till många dokument. Vad är risken?', o: ['Kopiorna kan visa olika adresser efter en ändring', 'Alla kopior uppdateras automatiskt', 'Adressen kan bara läsas med JOIN', 'Ingen risk'], e: 'Datakonsistens – därför refereras delat data.' },
  { t: 'nosql', q: 'Tusentals produkter delar kategorinamnet "Tillbehör" som ska bytas. Vilket val förenklar namnbytet?', o: ['Referera: category_id och ett kategoridokument', 'Bädda in namnet i varje produkt', 'Spara namnet i Redis', 'Ta bort kategorin'], e: 'Ändras på ett ställe.' },
  { t: 'nosql', q: 'Vad händer vid en cachemiss i cache-aside?', o: ['Appen läser från MySQL och kan fylla på cachen', 'Appen visar ett fel', 'Redis frågar MySQL själv', 'Användaren loggas ut'], e: 'Träff = använd kopian, miss = läs originalet.' },
  { t: 'nosql', q: 'Vad betyder TTL?', o: ['Hur länge en nyckel finns kvar innan den löper ut', 'Antal tabeller', 'En transaktionstyp', 'Total träfflista'], e: 'Time to live begränsar hur gamla kopior kan bli.' },
  { t: 'nosql', q: 'Redis har 299 kr, MySQL har 249 kr. Vilket pris ska kassan använda?', o: ['249 kr från MySQL (primärdatabasen)', '299 kr från Redis', 'Medelvärdet', 'Det som läses först'], e: 'Primärdatabasen äger det gällande priset.' },
  { t: 'nosql', q: 'Vilken databastyp passar "vänners vänner"-förslag i ett socialt nätverk?', o: ['Graf (Neo4j)', 'Nyckel–värde (Redis)', 'Wide-column (Cassandra)', 'Sökmotor (Elasticsearch)'], e: 'Grafer följer relationer i flera steg.' },
  { t: 'nosql', q: 'Två kunder vill köpa den sista musen. Vad är rimligast?', o: ['MySQL med transaktion och villkorad lageruppdatering', 'Redis-cache för lagret', 'Kopiera lagret till varje orderdokument', 'BigQuery'], e: 'Order och lager ska ändras atomärt.' },
  { t: 'nosql', q: 'Sessionsnyckeln saknas i Redis men kontot finns i MySQL. Vad händer?', o: ['Användaren behöver logga in igen', 'Sessionen återskapas från kontot', 'Kontot raderas', 'Inget'], e: 'Kontot bevisar inte en giltig session.' },
  { t: 'nosql', type: 'multi', q: 'Typiska användningsområden för Redis enligt kursen?', o: ['Cache', 'Sessioner', 'Räknare', 'Rate limiting', 'Order och lager med FK'], a: [0, 1, 2, 3], e: 'Order och lager hör hemma i en relationsdatabas.' },
  { t: 'nosql', type: 'text', q: 'Vad heter MongoDB:s motsvarighet till en tabell?', a: ['collection', 'samling'], e: 'Collection (samling) av dokument.' },
  { t: 'nosql', q: 'Vilken MongoDB-operation läser produkten p101?', o: ['db.products.findOne({ _id: "p101" })', 'SELECT * FROM products', 'GET product:p101', 'db.products.get(p101)'], e: 'GET är Redis.' },
  // ---------- bq
  { t: 'bq', q: 'Vilken fråga är OLAP?', o: ['Total försäljning per kategori och månad över tre år', 'Hämta order 1001', 'Uppdatera status på en order', 'Logga in en användare'], e: 'Analys över stora mängder historik.' },
  { t: 'bq', q: 'Vad är BigQuery?', o: ['En hanterad molntjänst för analys av stora datamängder', 'En lokal databas för order', 'En Redis-variant', 'Ett Python-bibliotek'], e: 'Google Cloud, frågor körs som frågejobb i GoogleSQL.' },
  { t: 'bq', type: 'order', q: 'Ordna BigQuerys resurser från störst till minst.', o: ['Projekt', 'Dataset', 'Tabell'], e: 'Projekt samlar resurser, dataset samlar tabeller.' },
  { t: 'bq', q: 'Varför separera analys från operativ databas?', o: ['Tunga rapporter ska inte belasta orderflödet', 'BigQuery kan inte läsa MySQL', 'Analys kräver NoSQL', 'För att slippa SQL'], e: 'OLTP och OLAP har olika krav.' },
  { t: 'bq', type: 'tf', q: 'Att hämta en enskild beställning är ett typiskt OLTP-behov.', a: true, e: 'OLTP = operativ, få rader.' },
  { t: 'bq', q: 'Vilket SQL-verktyg används för försäljning per månad?', o: ['GROUP BY månad och SUM', 'Bara WHERE', 'INSERT', 'LEFT JOIN utan aggregat'], e: 'Gruppera och summera.' },
  // ---------- proj
  { t: 'proj', q: 'Vilka tabeller har ditt biblioteksprojekt?', o: ['borrowers, titles, copies, loans', 'customers, orders, products', 'members, classes, bookings', 'students, courses, teachers'], e: 'Fyra tabeller.' },
  { t: 'proj', q: 'Vad betyder returned_date IS NULL i loans?', o: ['Lånet är aktivt', 'Lånet är försenat', 'Lånet är raderat', 'Exemplaret finns inte'], e: 'Återlämning sätter ett datum; raden finns kvar som historik.' },
  { t: 'proj', q: 'Vilken regel stoppar att exemplar 10 tas bort?', o: ['Regel 3: exemplar med lånehistorik får inte tas bort', 'Regel 1: lånetid 1–30', 'UNIQUE på shelf_code', 'CHECK på published_year'], e: 'Kontrollerad Delete, och FK ger extra skydd (1451).' },
  { t: 'proj', q: 'Varför får Robinson Crusoe 0 i fråga 2 men skulle få 2 med COUNT(*)?', o: ['Två exemplar utan lån ger två rader med NULL i loan_id', 'Titeln saknar exemplar', 'Den har två lån', 'COUNT(*) ignorerar NULL'], e: 'COUNT(l.loan_id) räknar bara riktiga lån.' },
  { t: 'proj', q: 'Hur många aktiva lån finns i seed.sql?', o: ['4', '9', '5', '2'], e: 'Lån 2, 3, 4 och 7 har returned_date NULL.' },
  { t: 'proj', q: 'Var kontrolleras regeln "ett exemplar får ha högst ett aktivt lån"?', o: ['LibraryService.borrow_item via repository.has_active_loan', 'I schema.sql med UNIQUE', 'I main.py', 'I seed.sql'], e: 'Verksamhetsregel i Python innan något sparas.' },
  { t: 'proj', type: 'tf', q: 'Ett annat exemplar av samma titel kan lånas även om det första är utlånat.', a: true, e: 'Regeln gäller exemplaret, inte titeln (test_other_copy_of_same_title_can_be_borrowed).' },
  { t: 'proj', q: 'Vilken databas används för integrationstesterna?', o: ['En separat MySQL-testdatabas, bibliotek_test', 'Samma databas som appen', 'SQLite', 'Ingen'], e: 'Testerna ska inte förstöra riktiga data.' },
  // ---------- algo
  { t: 'algo', type: 'order', q: 'Ordna stegen när du skriver en SQL-fråga från ett informationsbehov.', o: ['Bestäm vad en resultatrad ska vara', 'Välj tabeller och JOIN … ON', 'Lägg radvillkor i WHERE', 'GROUP BY och aggregat', 'Gruppvillkor i HAVING', 'ORDER BY'], e: 'Börja alltid med radens betydelse.' },
  { t: 'algo', type: 'order', q: 'Ordna cache-aside vid läsning.', o: ['GET nyckel i Redis', 'Träff: returnera kopian', 'Miss: läs från MySQL', 'SET nyckel med TTL', 'Returnera värdet'], e: 'Miss-vägen fyller på cachen.' },
  { t: 'algo', type: 'order', q: 'Ordna ett integrationstest för "andra lånet avvisas".', o: ['Återställ testdatabasen', 'Spara första lånet', 'Försök låna samma exemplar igen och förvänta fel', 'Öppna en ny session', 'Kontrollera antal rader och värden'], e: 'Ny session visar vad databasen sparat.' },
  { t: 'algo', q: 'Du analyserar en okänd databas. Hur känner du igen en kopplingstabell för N:M?', o: ['Den har två FK som tillsammans ofta utgör PK', 'Den har flest rader', 'Den saknar FK', 'Den heter alltid *_link'], e: 'Exempel: order_items, enrollment, bookings.' },
  { t: 'algo', q: 'Första frågan att ställa innan du skriver en GROUP BY-fråga?', o: ['Vad ska en resultatrad representera?', 'Vilken JOIN är snabbast?', 'Hur många tabeller finns?', 'Vilken datatyp har id?'], e: 'Det avgör vad som står i GROUP BY.' }
];

/* ===================== Genererade frågor (räknas live) ===================== */
const R = n => n + (n === 1 ? ' rad' : ' rader');
const GENS = [
  { t: 'group', f() { const n = pick([2, 3, 4, 5, 6]); const r = runSQL('webshop', `SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) >= ${n}`).length; return { type: 'num', q: `webshop_utokad: hur många rader ger frågan?`, code: `SELECT customer_id, COUNT(*) AS n\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= ${n};`, a: r, e: `HAVING behåller kundgrupper med minst ${n} orders: ${r} st av 33.` }; } },
  { t: 'where', f() { const x = pick([100, 200, 300, 400, 500, 800, 1000, 1500]); const op = pick(['<', '<=', '>', '>=']); const r = runSQL('webshop', `SELECT * FROM products WHERE price ${op} ${x}`).length; return { type: 'num', q: 'webshop_utokad (30 produkter): hur många rader ger frågan?', code: `SELECT name, price\nFROM products\nWHERE price ${op} ${x};`, a: r, e: `${r} produkter uppfyller price ${op} ${x}.` }; } },
  { t: 'group', f() { const s = pick(['pending', 'paid', 'shipped', 'cancelled']); const r = runSQL('webshop', `SELECT COUNT(*) AS n FROM orders WHERE status = '${s}'`)[0].n; return { type: 'num', q: 'Vilket värde ger frågan?', code: `SELECT COUNT(*) AS n\nFROM orders\nWHERE status = '${s}';`, a: r, e: `${r} av 112 orders har status ${s}.` }; } },
  { t: 'join', f() { const id = pick(DATA.webshop.customers).customer_id; const r = runSQL('webshop', `SELECT * FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE c.customer_id = ${id}`).length; const k = runSQL('webshop', `SELECT COUNT(o.order_id) AS n FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE c.customer_id = ${id}`)[0].n; return { type: 'mc', q: `Kund ${id}: hur många rader ger frågan, och vad blir COUNT(o.order_id) om du räknar samma JOIN per kund?`, code: `SELECT c.customer_id, o.order_id\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.customer_id\nWHERE c.customer_id = ${id};`, o: [`${R(r)}, COUNT = ${k}`, `${R(r)}, COUNT = ${k + 1}`, `${R(Math.max(0, r - 1))}, COUNT = ${k}`, `${R(r + 1)}, COUNT = ${k === 0 ? 2 : k - 1}`], e: k === 0 ? 'Kunden saknar orders: LEFT JOIN ger 1 rad med NULL och COUNT(o.order_id) = 0 (COUNT(*) hade gett 1).' : `En rad per order: ${r}. COUNT(o.order_id) = ${k}.` }; } },
  { t: 'group', f() { const c = pick(DATA.webshop.categories); const r = runSQL('webshop', `SELECT COUNT(p.product_id) AS n FROM categories c LEFT JOIN products p ON p.category_id = c.category_id WHERE c.category_id = ${c.category_id}`)[0].n; return { type: 'num', q: `Hur många produkter finns i kategorin ${c.name}?`, code: `SELECT c.name, COUNT(p.product_id) AS n\nFROM categories AS c\nLEFT JOIN products AS p ON p.category_id = c.category_id\nWHERE c.category_id = ${c.category_id}\nGROUP BY c.category_id, c.name;`, a: r, e: `${r}. Smart Home har 0 – syns bara tack vare LEFT JOIN.` }; } },
  { t: 'group', f() { const o = pick(DATA.webshop.orders).order_id; const r = runSQL('webshop', `SELECT SUM(quantity * unit_price) AS v FROM order_items WHERE order_id = ${o}`)[0].v; const rows = runSQL('webshop', `SELECT quantity, unit_price FROM order_items WHERE order_id = ${o}`); return { type: 'num', q: `Beräkna ordervärdet för order ${o} (två decimaler).`, code: `SELECT SUM(quantity * unit_price) AS order_total\nFROM order_items\nWHERE order_id = ${o};`, a: Math.round(r * 100) / 100, tol: 0.01, e: rows.map(x => `${x.quantity} × ${x.unit_price}`).join(' + ') + ` = ${(Math.round(r * 100) / 100).toFixed(2)}` }; } },
  { t: 'proj', f() { const d = pick(['2026-11-20', '2026-12-01', '2026-12-10', '2026-12-16', '2026-12-18', '2026-12-20']); const r = runSQL('bibliotek', `SELECT * FROM loans WHERE returned_date IS NULL AND due_date < '${d}'`).length; return { type: 'num', q: `Biblioteket: hur många lån är försenade per ${d}?`, code: `SELECT loan_id, due_date\nFROM loans\nWHERE returned_date IS NULL\n  AND due_date < '${d}';`, a: r, e: `Aktiva lån har due_date 2026-11-24, 12-15, 12-17, 12-19. Före ${d}: ${r}.` }; } },
  { t: 'join', f() { const b = pick(DATA.bibliotek.borrowers); const ia = runSQL('bibliotek', `SELECT * FROM borrowers b JOIN loans l ON l.borrower_id = b.borrower_id WHERE b.borrower_id = ${b.borrower_id}`).length; return { type: 'num', q: `Hur många rader ger INNER JOIN för ${b.first_name}?`, code: `SELECT b.first_name, l.loan_id\nFROM borrowers AS b\nINNER JOIN loans AS l ON l.borrower_id = b.borrower_id\nWHERE b.borrower_id = ${b.borrower_id};`, a: ia, e: ia ? `${b.first_name} har ${ia} lån totalt (aktiva och återlämnade).` : `${b.first_name} har aldrig lånat – INNER JOIN ger 0 rader (LEFT JOIN hade gett 1).` }; } },
  { t: 'norm', f() {
      const c = pick([
        { tab: 'Order(order_id, order_date, customer_id, customer_name)', key: 'order_id', ans: '3NF', why: 'order_id → customer_id → customer_name är transitivt.' },
        { tab: 'OrderLine(order_id, product_id, product_name, quantity)', key: '(order_id, product_id)', ans: '2NF', why: 'product_name beror bara på product_id, en del av nyckeln.' },
        { tab: 'Member(member_id, name, phones = "070-1, 073-2")', key: 'member_id', ans: '1NF', why: 'Flera telefonnummer i samma cell.' },
        { tab: 'Booking(booking_id, room_id, room_name, booked_date)', key: 'booking_id', ans: '3NF', why: 'booking_id → room_id → room_name.' },
        { tab: 'Assignment(person_id, project_id, person_name, hours)', key: '(person_id, project_id)', ans: '2NF', why: 'person_name beror bara på person_id.' },
        { tab: 'Loan(loan_id, copy_id, title_id, title)', key: 'loan_id', ans: '3NF', why: 'copy_id → title_id → title (via icke-nyckelattribut).' },
        { tab: 'Enrollment(student_id, course_id, grade)', key: '(student_id, course_id)', ans: 'Ingen – den uppfyller 3NF', why: 'grade beror på hela nyckeln och inget annat.' },
        { tab: 'Customer(customer_id, name, email)', key: 'customer_id', ans: 'Ingen – den uppfyller 3NF', why: 'Alla attribut beror direkt på nyckeln.' },
        { tab: 'Course(course_id, course_name, teacher_id, teacher_name)', key: 'course_id', ans: '3NF', why: 'teacher_id → teacher_name.' },
        { tab: 'Product(product_id, name, tags = "trådlös, tillbehör")', key: 'product_id', ans: '1NF', why: 'En lista i en cell.' }]);
      return { type: 'mc', q: `Nyckel: ${c.key}. Vilken normalform bryts först?`, code: c.tab, lang: 'txt', o: [c.ans, ...['1NF', '2NF', '3NF', 'Ingen – den uppfyller 3NF'].filter(x => x !== c.ans)], e: c.why };
    } },
  { t: 'orm', f() {
      const s = pick([
        { code: 'with Session(engine) as session, session.begin():\n    c = session.get(Customer, 9001)\n    c.name = "Noor"', a: 'Noor', e: 'Blocket slutar normalt → commit.' },
        { code: 'try:\n    with Session(engine) as session, session.begin():\n        c = session.get(Customer, 9001)\n        c.name = "Noor"\n        session.flush()\n        raise ValueError("stopp")\nexcept ValueError:\n    pass', a: 'Kim', e: 'Undantaget lämnar blocket → rollback, även av flushad SQL.' },
        { code: 'with Session(engine) as session:\n    c = session.get(Customer, 9001)\n    c.name = "Noor"', a: 'Kim', e: 'Ingen commit. Stängning sparar inte.' },
        { code: 'with Session(engine) as session:\n    c = session.get(Customer, 9001)\n    c.name = "Noor"\n    session.commit()', a: 'Noor', e: 'commit() bekräftar.' },
        { code: 'with Session(engine) as session:\n    c = session.get(Customer, 9001)\n    c.name = "Noor"\n    session.flush()\n    session.rollback()', a: 'Kim', e: 'rollback ångrar även det som flushats.' },
        { code: 'with Session(engine) as session, session.begin():\n    c = session.get(Customer, 9001)\n    try:\n        c.name = "Noor"\n        raise ValueError("stopp")\n    except ValueError:\n        pass', a: 'Noor', e: 'Undantaget fångas INNE i blocket → blocket slutar normalt → commit. En vanlig fälla!' }]);
      return { type: 'mc', q: 'Kund 9001 heter Kim. Vad läser en NY session efteråt?', code: s.code, lang: 'python', o: [s.a, s.a === 'Kim' ? 'Noor' : 'Kim', 'None', 'Ett fel kastas vid läsningen'], e: s.e };
    } },
  { t: 'impl', f() {
      const c = pick([
        ['INSERT INTO loans (borrower_id, copy_id, loan_date, due_date) VALUES (999, 10, \'2026-12-08\', \'2026-12-22\');', '1452', 'FK: låntagare 999 finns inte.'],
        ["INSERT INTO borrowers (first_name, last_name, email) VALUES ('Sara', 'Kopia', 'sara.lind@example.com');", '1062', 'UNIQUE på email.'],
        ["INSERT INTO titles (title, author) VALUES (NULL, 'Okänd');", '1048', 'NOT NULL på title.'],
        ["INSERT INTO loans (borrower_id, copy_id, loan_date, due_date) VALUES (4, 11, '2026-12-08', '2026-12-01');", '3819', 'CHECK due_date > loan_date.'],
        ['DELETE FROM copies WHERE copy_id = 10;', '1451', 'FK: lån pekar på exemplaret.'],
        ["INSERT INTO copies (title_id, shelf_code) VALUES (1, 'TOL-001');", '1062', 'UNIQUE på shelf_code.'],
        ['INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (1001, 101, 1, 249.00);', '1062', 'Sammansatt PK (1001, 101) finns redan.'],
        ['DELETE FROM customers WHERE customer_id = 1;', '1451', 'Anna har orders.'],
        ["INSERT INTO products (category_id, name, price) VALUES (999, 'X', 10.00);", '1452', 'Kategori 999 saknas.'],
        ["UPDATE products SET price = -5 WHERE product_id = 101;", '3819', 'CHECK (price >= 0) i webshop_utokad.']]);
      return { type: 'mc', q: 'Vilket MySQL-fel ger satsen?', code: c[0], o: [c[1], ...['1452', '1451', '1062', '1048', '3819'].filter(x => x !== c[1]).slice(0, 3)], e: c[2] };
    } },
  { t: 'ark', f() {
      const c = pick([['print("Lånet registrerades")', 'Presentation/UI'], ['input("Exemplar-ID: ")', 'Presentation/UI'], ['session.get(Copy, copy_id)', 'Repository'], ['select(Loan).where(Loan.returned_date.is_(None))', 'Repository'], ['if self.repository.has_active_loan(copy_id): raise …', 'Service'], ['return MIN_LOAN_DAYS <= days <= MAX_LOAN_DAYS', 'Domän'], ['Loan.mark_returned(): kontrollera att lånet är aktivt', 'Domän'], ['with Session(engine) as session, session.begin():', 'Transaktion (transactions.py)'], ['CONSTRAINT uq_borrowers_email UNIQUE (email)', 'MySQL']]);
      return { type: 'mc', q: 'Vilket lager/ansvar hör koden till i ditt projekt?', code: c[0], lang: 'python', o: [c[1], ...['Presentation/UI', 'Service', 'Repository', 'Domän', 'MySQL', 'Transaktion (transactions.py)'].filter(x => x !== c[1]).slice(0, 3)], e: 'UI = in/ut, Service = samordning, Domän = regel, Repository = data, Transaktion = commit eller rollback per användarfall (transactions.py), MySQL = constraints.' };
    } },
  { t: 'test', f() {
      const lo = pick([1, 2, 5]), hi = pick([10, 14, 30, 60]);
      const v = pick([lo - 1, lo, hi, hi + 1, Math.floor((lo + hi) / 2)]);
      const ok = v >= lo && v <= hi; const claim = Math.random() < 0.5 ? ok : !ok;
      return { type: 'tf', q: `Regeln: ${lo} ≤ dagar ≤ ${hi}. Testet säger assert is_valid(${v}) is ${claim ? 'True' : 'False'}. Passerar testet om regeln är rätt implementerad?`, a: claim === ok, e: `${v} ligger ${ok ? 'inom' : 'utanför'} [${lo}, ${hi}], så is_valid(${v}) ger ${ok ? 'True' : 'False'} och testet ${claim === ok ? 'passerar' : 'blir rött'}. Gränsvärdena är ${lo - 1}/${lo} och ${hi}/${hi + 1}.` };
    } },
  { t: 'modell', f() {
      const c = pick([['En person har ett pass (id-handling), ett pass tillhör en person', '1:1'], ['En kategori har många produkter, en produkt har en kategori', '1:N'], ['En student läser många kurser, en kurs har många studenter', 'N:M'], ['En titel har många exemplar, ett exemplar hör till en titel', '1:N'], ['En låntagare lånar många exemplar över tid, ett exemplar lånas av många', 'N:M'], ['En tränare leder många pass, ett pass har en tränare', '1:N'], ['En författare skriver många böcker, en bok kan ha flera författare', 'N:M'], ['En order har många orderrader, en orderrad tillhör en order', '1:N']]);
      return { type: 'mc', q: `Vilken kardinalitet? "${c[0]}."`, o: [c[1], ...['1:1', '1:N', 'N:M'].filter(x => x !== c[1])], e: c[1] === 'N:M' ? 'N:M kräver en kopplingstabell.' : c[1] === '1:N' ? 'FK på N-sidan.' : 'FK med UNIQUE på ena sidan.' };
    } }
];

/* ===================== Quizmotor ===================== */
const Quiz = {
  inited: false, topics: new Set(Object.keys(TOPIC_NAMES)), cur: null, answered: false, round: { n: 0, pts: 0, max: 0 }, onlyTopic: null,
  only(t) { this.ensure(); this.topics = new Set([t]); this.renderChips(); this.next(); },
  ensure() {
    if (this.inited) return; this.inited = true;
    this.renderChips();
    $('#qAll').onclick = () => { this.topics = new Set(Object.keys(TOPIC_NAMES)); this.renderChips(); this.next(); };
    $('#qReset').onclick = () => { store.s.quiz = {}; store.s.qtot = { a: 0, r: 0 }; store.save(); this.round = { n: 0, pts: 0, max: 0 }; this.stats(); toast('Statistiken är nollställd'); };
    $$('input[name=qmode]').forEach(r => r.onchange = () => this.next());
    if (!this.cur) this.next();
  },
  renderChips() {
    $('#qTopics').innerHTML = Object.entries(TOPIC_NAMES).map(([k, v]) => `<button type="button" data-t="${k}" class="${this.topics.has(k) ? 'on' : ''}" aria-pressed="${this.topics.has(k)}">${v}</button>`).join('');
    $$('#qTopics button').forEach(b => b.onclick = () => { const k = b.dataset.t; if (this.topics.has(k) && this.topics.size > 1) this.topics.delete(k); else this.topics.add(k); this.renderChips(); this.next(); });
  },
  weight(id) { const s = store.s.quiz[id]; if (!s) return 3; return Math.max(0.4, 1 + s.w * 2.5 - s.r * 0.6); },
  pickQ() {
    const mode = $('input[name=qmode]:checked').value;
    let pool = BANK.map((q, i) => ({ ...q, id: 'b' + i })).filter(q => this.topics.has(q.t));
    const gens = GENS.map((g, i) => ({ g, id: 'g' + i })).filter(x => this.topics.has(x.g.t));
    if (mode === 'weak') { pool = pool.filter(q => store.s.quiz[q.id]?.w > 0 && store.s.quiz[q.id].w >= store.s.quiz[q.id].r); if (!pool.length) { toast('Inga felsvar kvar i valda ämnen – visar blandat'); pool = BANK.map((q, i) => ({ ...q, id: 'b' + i })).filter(q => this.topics.has(q.t)); } }
    const useGen = gens.length && (mode === 'gen' || !pool.length || (mode === 'all' && Math.random() < 0.35));
    if (useGen) { const x = pick(gens); try { return { ...x.g.f(), t: x.g.t, id: x.id, gen: true }; } catch (e) { } }
    if (!pool.length) return null;
    const recent = this.recent || [];
    let cand = pool.filter(q => !recent.includes(q.id)); if (!cand.length) cand = pool;
    const tot = cand.reduce((s, q) => s + this.weight(q.id), 0); let r = Math.random() * tot;
    for (const q of cand) { r -= this.weight(q.id); if (r <= 0) return q; }
    return cand[0];
  },
  next() {
    const q = this.pickQ(); if (!q) { $('#qCard').innerHTML = '<p>Välj minst ett ämne.</p>'; return; }
    this.recent = [q.id, ...(this.recent || [])].slice(0, 12);
    q.type ||= 'mc'; this.cur = q; this.answered = false; this.sel = new Set();
    if (q.type === 'mc' || q.type === 'multi') { q.view = shuffle(q.o.map((txt, i) => ({ txt, i }))); }
    if (q.type === 'order') { q.view = shuffle(q.o.map((txt, i) => ({ txt, i }))); if (q.view.every((v, k) => v.i === k)) q.view.reverse(); }
    if (q.type === 'tf') q.view = [{ txt: 'Sant', i: 1 }, { txt: 'Falskt', i: 0 }];
    this.render(); this.stats();
  },
  maxPts(q) { return q.type === 'multi' || q.type === 'order' ? 2 : 1; },
  render() {
    const q = this.cur;
    const kind = { mc: 'Ett svar', multi: 'Flera svar – välj alla som stämmer', tf: 'Sant eller falskt', order: 'Ordna med pilarna', text: 'Skriv svaret', num: 'Skriv ett tal' }[q.type];
    let body = '';
    if (q.type === 'mc' || q.type === 'tf' || q.type === 'multi') body = `<div class="opts">${q.view.map((v, k) => `<button type="button" class="opt" data-k="${k}"><span class="k">${'ABCDEFG'[k]}</span><span>${esc(v.txt)}</span></button>`).join('')}</div>`;
    if (q.type === 'order') body = `<div class="ordlist" id="ordList"></div>`;
    if (q.type === 'text' || q.type === 'num') body = `<input class="qin" id="qIn" ${q.type === 'num' ? 'inputmode="decimal"' : ''} autocomplete="off" aria-label="Ditt svar">`;
    $('#qCard').innerHTML = `<div class="qmeta"><span>${esc(TOPIC_NAMES[q.t])}</span><span>${kind}</span><span>${this.maxPts(q)} p</span>${q.gen ? '<span>Genererad</span>' : ''}</div>
      <div class="qtext">${esc(q.q)}</div>${q.code ? `<pre class="code" data-lang="${q.lang || 'sql'}">${esc(q.code)}</pre>` : ''}${body}
      <div class="qbtns"><button class="btn primary" id="qCheck">${q.type === 'mc' || q.type === 'tf' ? 'Välj ett svar' : 'Rätta'}</button><button class="btn" id="qSkip">Hoppa över</button></div><div id="qFb"></div>`;
    enhanceCode($('#qCard'));
    if (q.type === 'order') this.renderOrder();
    $$('#qCard .opt').forEach(b => b.onclick = () => {
      if (this.answered) return; const k = +b.dataset.k;
      if (q.type === 'multi') { this.sel.has(k) ? this.sel.delete(k) : this.sel.add(k); b.classList.toggle('sel'); b.setAttribute('aria-pressed', this.sel.has(k)); }
      else { this.sel = new Set([k]); this.grade(); }
    });
    $('#qCheck').onclick = () => this.answered ? this.next() : this.grade();
    $('#qSkip').onclick = () => this.next();
    const inp = $('#qIn'); if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); this.answered ? this.next() : this.grade(); } }; }
    if (q.type === 'mc' || q.type === 'tf') $('#qCheck').hidden = true;
  },
  renderOrder() {
    const q = this.cur;
    $('#ordList').innerHTML = q.view.map((v, k) => `<div class="orditem"><b>${k + 1}.</b><span>${esc(v.txt)}</span><button type="button" data-u="${k}" aria-label="Flytta upp">↑</button><button type="button" data-d="${k}" aria-label="Flytta ned">↓</button></div>`).join('');
    $$('#ordList button').forEach(b => b.onclick = () => {
      if (this.answered) return;
      const k = +(b.dataset.u ?? b.dataset.d), j = b.dataset.u !== undefined ? k - 1 : k + 1;
      if (j < 0 || j >= q.view.length) return;[q.view[k], q.view[j]] = [q.view[j], q.view[k]]; this.renderOrder();
      const nb = $(`#ordList button[data-${b.dataset.u !== undefined ? 'u' : 'd'}="${j}"]`); if (nb) nb.focus();
    });
  },
  grade() {
    const q = this.cur; let pts = 0, right = false, shown = '';
    const max = this.maxPts(q);
    if (q.type === 'mc') { const k = [...this.sel][0]; if (k === undefined) return; right = q.view[k].i === 0; pts = right ? 1 : 0; shown = q.o[0]; }
    if (q.type === 'tf') { const k = [...this.sel][0]; if (k === undefined) return; right = (q.view[k].i === 1) === q.a; pts = right ? 1 : 0; shown = q.a ? 'Sant' : 'Falskt'; }
    if (q.type === 'multi') {
      if (!this.sel.size) { toast('Välj minst ett alternativ'); return; }
      const chosen = [...this.sel].map(k => q.view[k].i); const corr = new Set(q.a);
      const hits = chosen.filter(i => corr.has(i)).length, wrong = chosen.length - hits;
      pts = Math.max(0, Math.round((hits / corr.size - wrong / q.o.length) * 2 * 2) / 2); right = hits === corr.size && !wrong; if (right) pts = 2;
      shown = q.a.map(i => q.o[i]).join(' · ');
    }
    if (q.type === 'order') {
      const seq = q.view.map(v => v.i);
      const ok = (i, k) => i === k || (q.loose || []).some(([a, b]) => (i === a && k === b) || (i === b && k === a));
      const correctPos = seq.filter((i, k) => ok(i, k)).length;
      right = correctPos === seq.length; pts = right ? 2 : correctPos >= seq.length - 2 ? 1 : 0;
      shown = q.o.map((x, k) => `${k + 1}. ${x}`).join('  ');
    }
    if (q.type === 'text') { const v = $('#qIn').value.trim().toLowerCase().replace(/;$/, '').replace(/\s+/g, ' '); if (!v) return; right = q.a.includes(v); pts = right ? 1 : 0; shown = q.a[0]; }
    if (q.type === 'num') { const raw = $('#qIn').value.trim().replace(',', '.').replace(/\s/g, ''); if (raw === '') return; const v = Number(raw); right = !isNaN(v) && Math.abs(v - q.a) <= (q.tol || 0); pts = right ? 1 : 0; shown = String(q.a); }
    this.answered = true;
    // markera
    if (q.view && (q.type === 'mc' || q.type === 'tf' || q.type === 'multi')) {
      $$('#qCard .opt').forEach((b, k) => {
        b.disabled = true; const i = q.view[k].i;
        const isRight = q.type === 'mc' ? i === 0 : q.type === 'tf' ? (i === 1) === q.a : q.a.includes(i);
        if (isRight) b.classList.add('right'); else if (this.sel.has(k)) b.classList.add('wrong');
      });
    }
    const st = store.s.quiz[q.id] ||= { r: 0, w: 0 }; right ? st.r++ : st.w++;
    const tot = store.s.qtot ||= { a: 0, r: 0 }; tot.a++; if (right) tot.r++; store.save();
    this.round.n++; this.round.pts += pts; this.round.max += max;
    $('#qFb').innerHTML = `<div class="fb ${right ? 'ok' : 'bad'}"><b>${right ? 'Rätt' : pts ? 'Delvis rätt' : 'Fel'} · ${pts}/${max} p.</b> ${right ? '' : 'Rätt svar: <b>' + esc(shown) + '</b>. '}${esc(q.e || '')}</div>`;
    $('#qCheck').hidden = false; $('#qCheck').textContent = 'Nästa fråga →'; $('#qCheck').focus();
    $('#qSkip').hidden = true;
    this.stats();
  },
  stats() {
    const tot = store.s.qtot || { a: 0, r: 0 }; const r = this.round;
    const weak = Object.values(store.s.quiz).filter(s => s.w > 0 && s.w >= s.r).length;
    $('#qStats').innerHTML = `<div><b>${r.pts} / ${r.max}</b>poäng denna omgång</div><div><b>${r.max ? Math.round(100 * r.pts / r.max) : 0} %</b>träffsäkerhet nu</div><div><b>${tot.a}</b>besvarade totalt (${tot.a ? Math.round(100 * tot.r / tot.a) : 0} % rätt)</div><div><b>${weak}</b>frågor att repetera</div><div><b>∞</b>${BANK.length} bankfrågor + ${GENS.length} generatorer</div>`;
  }
};
