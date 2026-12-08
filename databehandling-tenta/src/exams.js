/* ===================== Provtentor =====================
   18 frågor · 100 p · fråga 1–15 = 70 p (4,4,4,4,4,4,5,5,5,5,5,5,5,5,6) · fråga 16–18 = 3 × 10 p med deluppgifter a–j
   Deluppgifter: mc (o[0] rätt) · num (a eller calc) · text (godkända svar) · sql (jämförs med facit-SQL) · self (facit + bedömningspunkter) */
const P_MC = (q, o, p, e) => ({ k: 'mc', q, o, p, e });
const P_NUM = (q, calc, p, e, tol) => ({ k: 'num', q, calc, p, e, tol: tol || 0 });
const P_TXT = (q, a, p, e) => ({ k: 'text', q, a, p, e });
const P_SQL = (q, db, sql, p, e, ordered) => ({ k: 'sql', q, db, sql, p, e, ordered: !!ordered });
const P_SELF = (q, e, rub) => ({ k: 'self', q, e, rub, p: rub.reduce((s, r) => s + r[1], 0) });
const PTS = [4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 10, 10, 10];
const code = (c, lang = 'sql', db = '') => `<pre class="code" data-lang="${lang}"${db ? ` data-db="${db}"` : ''}>${esc(c)}</pre>`;
const schemaBox = db => '<div class="schemabox">' + Object.entries(SCHEMA[db]).map(([t, c]) => `<div><b>${t}</b>(${c.map(x => esc(x)).join(', ')})</div>`).join('') + '</div>';

const EXAMS = {
  A: {
    name: 'Provtenta A', sub: 'Webshop (webshop_utokad)', db: 'webshop',
    qs: [
      { t: 'Databas, DBMS och SQL', topic: 'databas-sql', parts: [
        P_MC('Vilket alternativ är ett DBMS?', ['MySQL Server', 'DBeaver', 'webshop', 'SELECT'], 1, 'MySQL Server hanterar databaserna. DBeaver är en klient, webshop en databas, SELECT ett kommando.'),
        P_MC('Vad gör en databasklient som DBeaver?', ['Skickar SQL till servern och visar svaret', 'Lagrar data på disk', 'Kontrollerar constraints', 'Skapar index automatiskt'], 1, 'Klienten är gränssnittet. Servern lagrar och kontrollerar.'),
        P_MC('Vad motsvarar en rad i tabellen customers?', ['En kund', 'Ett attribut för alla kunder', 'Hela tabellens struktur', 'En främmande nyckel'], 1, 'En rad = en förekomst (post).'),
        P_MC('Vilket kommando är DDL (ändrar strukturen)?', ['CREATE TABLE', 'INSERT', 'UPDATE', 'SELECT'], 1, 'DDL = CREATE/ALTER/DROP. DML = INSERT/UPDATE/DELETE.')] },
      { t: 'Datamodellering', topic: 'modellering', parts: [
        P_MC('Vilken kardinalitet har categories–products (en produkt har en kategori)?', ['1:N', '1:1', 'N:M', 'N:1 med FK i categories'], 1, 'En kategori – många produkter.'),
        P_MC('Var ligger FK i sambandet categories–products?', ['products.category_id', 'categories.product_id', 'I en kopplingstabell', 'I båda'], 1, 'FK ligger på N-sidan.'),
        P_SELF('Beskriv hur sambandet orders–products modelleras. Ange tabell, nycklar och var antal och pris lagras.', 'N:M löses med kopplingstabellen <b>order_items(order_id, product_id, quantity, unit_price)</b>. PK = (order_id, product_id). order_id är FK → orders och product_id är FK → products. quantity och unit_price beskriver kopplingen, därför ligger de där.', [['Kopplingstabell med två FK (order_id → orders, product_id → products)', 1], ['Sammansatt PK och quantity/unit_price i kopplingstabellen', 1]])] },
      { t: 'WHERE, NULL och sortering', topic: 'where', parts: [
        P_SQL('Skriv en fråga som visar name och price för produkter som kostar från och med 200 till och med 500 kr.', 'webshop', 'SELECT name, price FROM products WHERE price BETWEEN 200 AND 500', 2, 'BETWEEN är inklusive. price >= 200 AND price <= 500 fungerar också.'),
        P_MC('Vilket villkor hittar produkter utan beskrivning?', ['description IS NULL', 'description = NULL', "description = ''", 'NOT description'], 1, '= NULL blir okänt och ger 0 rader.'),
        P_MC("Hur tolkas WHERE status = 'paid' OR status = 'pending' AND customer_id = 3?", ["status = 'paid' OR (status = 'pending' AND customer_id = 3)", "(status = 'paid' OR status = 'pending') AND customer_id = 3", 'Syntaxfel', 'Alla tre villkoren måste vara sanna'], 1, 'AND binder hårdare än OR.')] },
      { t: 'Normalisering – anomalier', topic: 'normalisering', intro: 'Tabellen <b>Registrering(student_id, student_namn, kurs_id, kursnamn, lärare, betyg)</b> lagrar allt i en tabell.', parts: [
        P_MC('Läraren för en kurs byts och ändringen måste göras på 40 rader. Vilken anomali?', ['Update anomaly', 'Insertion anomaly', 'Deletion anomaly', 'Ingen'], 1, 'Samma fakta på flera rader.'),
        P_MC('En ny kurs kan inte läggas in förrän någon registreras. Vilken anomali?', ['Insertion anomaly', 'Update anomaly', 'Deletion anomaly', 'Ingen'], 1, 'Fakta kan inte lagras utan annat fakta.'),
        P_MC('Den sista studenten på en kurs tas bort och kursens namn försvinner. Vilken anomali?', ['Deletion anomaly', 'Update anomaly', 'Insertion anomaly', 'Ingen'], 1, 'Borttagning raderar annat fakta.'),
        P_MC('En cell innehåller "SQL, Python". Vilken normalform bryts?', ['1NF', '2NF', '3NF', 'Ingen'], 1, '1NF kräver atomära värden.')] },
      { t: 'Constraints och felkoder', topic: 'implementera', parts: [
        P_TXT("Vilken MySQL-felkod ger INSERT av en kund med en email som redan finns (UNIQUE)? Svara med siffror.", ['1062'], 1, '1062 Duplicate entry.'),
        P_TXT('Vilken felkod ger INSERT INTO orders med customer_id = 999 som inte finns?', ['1452'], 1, '1452: föräldern saknas.'),
        P_TXT('Vilken felkod ger DELETE FROM customers WHERE customer_id = 1 när kunden har orders?', ['1451'], 1, '1451: barnrader pekar på raden.'),
        P_TXT('Vilken felkod ger UPDATE products SET price = -5 … när tabellen har CHECK (price >= 0)?', ['3819'], 1, '3819 Check constraint violated.')] },
      { t: 'CREATE TABLE', topic: 'implementera', parts: [
        P_SELF('Skriv CREATE TABLE products med product_id, category_id, name, price och stock_quantity. Välj datatyper och constraints.', code(`CREATE TABLE products (
    product_id     INT AUTO_INCREMENT PRIMARY KEY,
    category_id    INT NOT NULL,
    name           VARCHAR(100) NOT NULL,
    price          DECIMAL(10,2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id) REFERENCES categories(category_id),
    CONSTRAINT chk_products_price CHECK (price >= 0)
);`), [['PRIMARY KEY med AUTO_INCREMENT', 1], ['FOREIGN KEY … REFERENCES categories(category_id)', 1], ['DECIMAL(10,2) för pris och INT för lager', 1], ['NOT NULL/CHECK/DEFAULT där det behövs', 1]])] },
      { t: 'JOIN', topic: 'join', parts: [
        P_SQL("Visa order_id, order_date och kundens first_name för alla orders med status 'cancelled'.", 'webshop', "SELECT o.order_id, o.order_date, c.first_name FROM orders AS o JOIN customers AS c ON c.customer_id = o.customer_id WHERE o.status = 'cancelled'", 2, 'JOIN customers ON c.customer_id = o.customer_id och WHERE på status.'),
        P_MC('Kund 9 har inga orders. Hur syns kunden i customers INNER JOIN orders?', ['Inte alls', 'En rad med NULL i orders kolumner', 'En rad per produkt', 'Som ett fel'], 1, 'INNER JOIN kräver matchning.'),
        P_NUM('Hur många rader ger SELECT * FROM customers AS c LEFT JOIN orders AS o ON o.customer_id = c.customer_id?', { db: 'webshop', sql: 'SELECT COUNT(*) AS n FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id' }, 2, '112 orders (en rad per order) + 7 kunder utan orders (en rad var med NULL) = 119.')] },
      { t: 'GROUP BY och HAVING', topic: 'gruppering', parts: [
        P_SQL('Visa customer_id och antal orders för kunder som har minst 5 orders.', 'webshop', 'SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id HAVING COUNT(*) >= 5', 2, 'Gruppvillkor i HAVING.'),
        P_MC('Varför kan WHERE COUNT(*) >= 5 inte användas?', ['WHERE körs före grupperingen', 'COUNT finns inte i MySQL', 'WHERE kräver ORDER BY', 'Det går, men är långsamt'], 1, 'Logisk ordning: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.'),
        P_NUM('products har 30 rader. Vad ger SELECT COUNT(description) FROM products?', { db: 'webshop', sql: 'SELECT COUNT(description) AS n FROM products' }, 1, 'En produkt har NULL i description. COUNT(kolumn) hoppar över NULL.'),
        P_MC('Vilken är den logiska körordningen?', ['FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY', 'SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY', 'FROM, GROUP BY, WHERE, SELECT, HAVING, ORDER BY', 'SELECT, WHERE, FROM, ORDER BY, GROUP BY, HAVING'], 1, 'Därför kan ORDER BY använda alias från SELECT.')] },
      { t: 'Python och MySQL Connector', topic: 'python-mysql', intro: code(`def update_price(connection, product_id, new_price):
    cursor = connection.cursor()
    cursor.execute(
        "UPDATE products SET price = %s WHERE product_id = %s",
        (new_price, product_id),
    )
    cursor.close()
# anslutningen skapades med autocommit=False`, 'python'), parts: [
        P_MC('Priset syns inte i DBeaver efteråt. Vad saknas?', ['connection.commit()', 'cursor.fetchone()', 'connection.rollback()', 'Ett semikolon i SQL'], 1, 'Utan commit bekräftas inte transaktionen.'),
        P_MC('Vad returnerar cursor.fetchone() när en SELECT inte hittar någon rad?', ['None', '[]', '0', 'Ett undantag'], 1, 'Kontrollera alltid if row is None.'),
        P_MC('Varför skrivs ett ensamt argument som (product_id,)?', ['Kommat gör en tuple', 'Det är en lista', 'Det är valfritt', 'Det stänger SQL-satsen'], 1, '(x) är bara x inom parentes.'),
        P_SELF('Förklara varför %s-parametrar används i stället för en f-sträng. Ge ett exempel på vad som kan gå fel.', "Parametrar skickar värdet separat från SQL-texten. Då kan värdet aldrig tolkas som SQL (skydd mot <b>SQL-injektion</b>) och tecken som apostrof hanteras rätt. Exempel: <code>f\"... WHERE name = '{namn}'\"</code> med namnet <code>O'Neil</code> ger syntaxfel, och <code>' OR '1'='1</code> kan ändra frågans betydelse.", [['Skydd mot SQL-injektion: värdet tolkas aldrig som SQL', 1], ['Konkret exempel (apostrof eller injektion)', 1]])] },
      { t: 'SQLAlchemy ORM', topic: 'orm', parts: [
        P_MC('Vad ger session.get(Customer, 999) om kunden inte finns?', ['None', 'Ett tomt objekt', 'Ett undantag', 'En lista'], 1, 'Uppslag på PK.'),
        P_MC('Vad är customer.orders med relationship(back_populates="customer")?', ['En lista med kundens Order-objekt', 'Ett id', 'Alla orders', 'En SQL-sträng'], 1, '1-sidan får en samling.'),
        P_MC('Vad skiljer flush() från commit()?', ['flush skickar SQL men kan ångras, commit bekräftar', 'De är samma', 'commit skickar ingen SQL', 'flush stänger sessionen'], 1, 'Flush ≠ commit.'),
        P_MC('with Session(engine) as session, session.begin(): ändrar ett namn och kastar sedan ValueError som fångas utanför. Vad sparas?', ['Ingenting – rollback', 'Namnet', 'Halva ändringen', 'Det beror på flush'], 1, 'Undantag som lämnar blocket ger rollback.'),
        P_MC('Vad gör Base.metadata.create_all(engine)?', ['Skapar de mappade tabellerna som saknas', 'Skapar databasen', 'Fyller tabellerna med data', 'Tar bort tabellerna'], 1, 'Databasen måste finnas.')] },
      { t: 'Arkitektur', topic: 'arkitektur', parts: [
        P_MC('input("Produkt-ID: ") hör till …', ['Presentation/UI', 'Service', 'Repository', 'Domän'], 1, 'In- och utdata.'),
        P_MC('session.get(Product, product_id) hör till …', ['Repository', 'Service', 'UI', 'Domän'], 1, 'Dataåtkomst.'),
        P_MC('Regeln "kvantitet måste vara minst 1" hör till …', ['Domänen', 'UI', 'Repository', 'DBeaver'], 1, 'Testbar utan databas.'),
        P_MC('Vem samordnar: hämta produkt → kontrollera lager → skapa order?', ['Service', 'Repository', 'UI', 'MySQL'], 1, 'Användarfallet styrs i servicen.'),
        P_MC('OrderService(repository) får sitt repository som argument. Vad kallas det?', ['Dependency injection', 'Arv', 'Normalisering', 'Lazy loading'], 1, 'Testet kan skicka in en fake.')] },
      { t: 'Testning', topic: 'testning', parts: [
        P_MC('I vilken ordning skrivs ett test?', ['Arrange, Act, Assert', 'Act, Arrange, Assert', 'Assert, Act, Arrange', 'Arrange, Assert, Act'], 1, 'AAA.'),
        P_MC('Regeln: 1 ≤ quantity ≤ 99. Vilka värden testar gränserna bäst?', ['0, 1, 99, 100', '5, 10, 50', '1 och 99', '-100 och 1000'], 1, 'Båda sidor av båda gränserna.'),
        P_MC('Ett servicetest med FakeRepository är …', ['Ett enhetstest', 'Ett integrationstest', 'Ett systemtest', 'Ett databastest'], 1, 'Ingen riktig databas.'),
        P_SELF('Skriv ett pytest-test som visar att is_valid_quantity(0) ger False och is_valid_quantity(1) ger True.', code(`def test_quantity_boundaries():
    # Arrange – inga förberedelser behövs
    # Act + Assert
    assert is_valid_quantity(0) is False
    assert is_valid_quantity(1) is True`, 'python'), [['Funktion som börjar med test_', 1], ['assert för båda gränsfallen', 1]])] },
      { t: 'NoSQL', topic: 'nosql', parts: [
        P_MC('En kunds senaste adress visas alltid tillsammans med kunden. Inbädda eller referera?', ['Inbädda – läses alltid tillsammans', 'Referera – kräver alltid JOIN', 'Spara i Redis', 'Spara i BigQuery'], 1, 'Data som läses ihop bäddas in.'),
        P_MC('Vad gör appen vid en cachemiss i cache-aside?', ['Läser MySQL och fyller på cachen', 'Visar fel', 'Väntar på Redis', 'Raderar nyckeln'], 1, 'Miss → original → SET med TTL.'),
        P_MC('Vad är TTL?', ['Livslängd för en nyckel', 'En tabelltyp', 'En JOIN-variant', 'En transaktionsnivå'], 1, 'Time to live.'),
        P_MC('Vilken databastyp passar "kunder som köpt X köpte också Y" i många steg?', ['Graf', 'Nyckel–värde', 'Kolumnorienterad analys', 'Relationsdatabas utan FK'], 1, 'Grafer följer relationer.'),
        P_MC('Var ska order och lager lagras?', ['I MySQL med transaktioner', 'I Redis', 'I ett JSON-dokument per kund', 'I BigQuery'], 1, 'ACID behövs.')] },
      { t: 'BigQuery och OLAP', topic: 'bigquery', parts: [
        P_MC('Vilket är ett OLAP-behov?', ['Försäljning per kategori och månad i tre år', 'Visa order 1001', 'Ändra status på en order', 'Logga in'], 1, 'Analys över historik.'),
        P_MC('Vilken ordning har BigQuerys resurser?', ['Projekt → dataset → tabell', 'Dataset → projekt → tabell', 'Tabell → dataset → projekt', 'Projekt → tabell → dataset'], 1, 'Projekt överst.'),
        P_MC('Varför körs analysen inte direkt mot butikens MySQL?', ['Tunga frågor ska inte belasta orderflödet', 'MySQL kan inte räkna', 'BigQuery kräver NoSQL', 'MySQL saknar GROUP BY'], 1, 'OLTP och OLAP separeras.'),
        P_SELF('Skriv en SQL-fråga som visar antal orders per månad (format ÅÅÅÅ-MM), äldst först.', code(`SELECT SUBSTRING(order_date, 1, 7) AS month,
       COUNT(*) AS n_orders
FROM orders
GROUP BY SUBSTRING(order_date, 1, 7)
ORDER BY month;`, 'sql', 'webshop') + '<p>I BigQuery skrivs månaden gärna <code>FORMAT_DATE(\'%Y-%m\', order_date)</code>.</p>', [['Gruppering per månad', 1], ['COUNT(*) och ORDER BY', 1]])] },
      { t: 'Skriv SQL', topic: 'gruppering', parts: [
        P_SQL('Visa varje kategoris namn och dess totala försäljningsvärde (SUM av quantity × unit_price). Bara kategorier med försäljning, störst först.', 'webshop', 'SELECT c.name, SUM(oi.quantity * oi.unit_price) AS sales FROM categories AS c JOIN products AS p ON p.category_id = c.category_id JOIN order_items AS oi ON oi.product_id = p.product_id GROUP BY c.category_id, c.name ORDER BY sales DESC', 3, 'categories → products → order_items, GROUP BY kategori, ORDER BY summan DESC.', true),
        P_SQL('Visa first_name, last_name och antal orders för kunder som har orders med status \'shipped\' – minst 3 sådana orders.', 'webshop', "SELECT c.first_name, c.last_name, COUNT(*) AS n FROM customers AS c JOIN orders AS o ON o.customer_id = c.customer_id WHERE o.status = 'shipped' GROUP BY c.customer_id, c.first_name, c.last_name HAVING COUNT(*) >= 3", 3, 'WHERE filtrerar rader (status) före gruppering, HAVING filtrerar grupper.')] },
      { t: 'Analysera databasen webshop_utokad', topic: 'join', big: true, intro: 'Använd schemat nedan. Du kan testköra dina SQL-svar.' + schemaBox('webshop'), parts: [
        P_MC('Vilken kardinalitet har customers–orders?', ['1:N', '1:1', 'N:M', 'N:1 med FK i customers'], 1, 'En kund – många orders.'),
        P_MC('Vilken tabell löser N:M mellan orders och products, och vad är dess PK?', ['order_items, PK (order_id, product_id)', 'orders, PK order_id', 'products, PK (product_id, order_id, quantity)', 'order_items, PK quantity'], 1, 'Sammansatt PK av två FK.'),
        P_NUM('Hur många orders har kund 1?', { db: 'webshop', sql: 'SELECT COUNT(*) AS n FROM orders WHERE customer_id = 1' }, 1, 'COUNT(*) med WHERE customer_id = 1.'),
        P_SQL('Visa varje status och antal orders med den statusen.', 'webshop', 'SELECT status, COUNT(*) AS n FROM orders GROUP BY status', 1, 'GROUP BY status.'),
        P_NUM('Hur många kunder har minst 2 orders?', { db: 'webshop', sql: 'SELECT COUNT(*) AS n FROM (SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) >= 2) AS x' }, 1, '33 kunder har orders, 28 av dem minst 2.'),
        P_SQL('Visa first_name och last_name för kunder som aldrig lagt en order.', 'webshop', 'SELECT c.first_name, c.last_name FROM customers AS c LEFT JOIN orders AS o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL', 1, 'LEFT JOIN + IS NULL.'),
        P_NUM('Vad är ordervärdet (SUM quantity × unit_price) för order 1001?', { db: 'webshop', sql: 'SELECT SUM(quantity * unit_price) AS v FROM order_items WHERE order_id = 1001' }, 1, 'Summera orderraderna.', 0.01),
        P_MC('Vad händer vid DELETE FROM categories WHERE category_id = 1 när produkter tillhör kategorin?', ['Fel 1451 – produkter pekar på kategorin', 'Kategorin och produkterna tas bort', 'Fel 1452', 'Kategorin tas bort och produkterna får NULL'], 1, 'FK utan ON DELETE-regel (standard NO ACTION, i InnoDB samma som RESTRICT) stoppar borttagningen.'),
        P_SELF('Varför finns unit_price i order_items när products redan har price?', 'products.price är <b>dagens</b> pris och kan ändras. unit_price är priset <b>vid köpet</b>. Utan det skulle gamla orders räknas om när priset ändras – historiken skulle bli fel.', [['Dagens pris vs pris vid köpet – historiken bevaras', 1]]),
        P_SQL('Visa varje kategoris namn och antal produkter. Kategorier utan produkter ska visas med 0.', 'webshop', 'SELECT c.name, COUNT(p.product_id) AS n FROM categories AS c LEFT JOIN products AS p ON p.category_id = c.category_id GROUP BY c.category_id, c.name', 1, 'LEFT JOIN och COUNT(p.product_id) – COUNT(*) hade gett 1 för tomma kategorier.')] },
      { t: 'Normalisera ett orderunderlag', topic: 'normalisering', big: true, intro: '<p>En annan butik (påhittade data, inte webshop_utokad) sparar allt i en tabell:</p><div class="tblwrap"><table class="data"><thead><tr><th>order_id</th><th>order_date</th><th>customer_id</th><th>customer_name</th><th>product_id</th><th>product_name</th><th>quantity</th><th>unit_price</th></tr></thead><tbody><tr><td>1001</td><td>2026-01-05</td><td>1</td><td>Anna Svensson</td><td>101</td><td>Wireless Mouse</td><td>1</td><td>249.00</td></tr><tr><td>1001</td><td>2026-01-05</td><td>1</td><td>Anna Svensson</td><td>104</td><td>USB-C Hub</td><td>2</td><td>154.00</td></tr><tr><td>1002</td><td>2026-01-06</td><td>2</td><td>Erik Larsson</td><td>101</td><td>Wireless Mouse</td><td>1</td><td>249.00</td></tr></tbody></table></div>', parts: [
        P_MC('Vilken kandidatnyckel identifierar en rad?', ['(order_id, product_id)', 'order_id', 'customer_id', '(customer_id, product_id)'], 1, 'Samma order har flera produkter.'),
        P_SELF('Ge ett exempel på en uppdateringsanomali i tabellen.', 'Om Anna byter namn måste <b>alla</b> hennes rader ändras. Missas en rad finns två olika namn för samma kund.', [['Konkret exempel med upprepat fakta', 1]]),
        P_SELF('Ge ett exempel på en införingsanomali.', 'En ny produkt (eller kund) kan inte läggas in förrän den finns i en order, eftersom order_id ingår i nyckeln.', [['Konkret exempel där fakta inte kan lagras', 1]]),
        P_SELF('Ge ett exempel på en borttagningsanomali.', 'Tas order 1002 bort försvinner all information om kunden Erik Larsson.', [['Konkret exempel där fakta försvinner', 1]]),
        P_MC('product_name beror bara på product_id. Vad bryts?', ['2NF – delberoende', '3NF – transitivt beroende', '1NF', 'Inget'], 1, 'Beror på en del av den sammansatta nyckeln.'),
        P_MC('customer_name beror på customer_id, som beror på order_id. Vad bryts när orderdata ligger i egen tabell?', ['3NF – transitivt beroende', '2NF', '1NF', 'Inget'], 1, 'order_id → customer_id → customer_name.'),
        P_SELF('Ange tabellerna i 3NF med PK och FK.', '<b>customers</b>(customer_id PK, customer_name)<br><b>products</b>(product_id PK, product_name)<br><b>orders</b>(order_id PK, order_date, customer_id FK → customers)<br><b>order_items</b>(order_id FK, product_id FK, quantity, unit_price, PK (order_id, product_id))', [['customers och products som egna tabeller', 1], ['orders med customer_id som FK', 1], ['order_items med sammansatt PK och quantity/unit_price', 1]]),
        P_SELF('Skriv CREATE TABLE för order_items.', code(`CREATE TABLE order_items (
    order_id   INT NOT NULL,
    product_id INT NOT NULL,
    quantity   INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (order_id, product_id),
    FOREIGN KEY (order_id)   REFERENCES orders(order_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);`), [['Sammansatt PK och två FK', 1]])] },
      { t: 'Algoritm: lägg en order', topic: 'algoritmer', big: true, intro: '<p>Funktionen <code>place_order(customer_id, items)</code> ska skapa en order med orderrader och minska lagret. <code>items</code> är en lista med (product_id, quantity).</p>', parts: [
        P_SELF('Skriv pseudokod för place_order. Allt ska lyckas eller inget sparas.', code(`FUNKTION place_order(customer_id, items)
    STARTA transaktion
    FÖR VARJE (product_id, qty) I items
        produkt = hämta produkt
        OM produkt saknas ELLER produkt.lager < qty
            ÅNGRA transaktion (rollback)
            KASTA fel "otillräckligt lager"
    order = skapa order(customer_id, idag, 'pending')
    FÖR VARJE (product_id, qty) I items
        produkt = hämta produkt
        skapa orderrad(order.id, product_id, qty, produkt.pris)   # pris vid köpet
        minska produkt.lager med qty
    BEKRÄFTA transaktion (commit)
    RETURNERA order.id`, 'txt'), [['Kontroll av att produkten finns och att lagret räcker', 1], ['Order + orderrader (med pris vid köpet) + lagerminskning', 1], ['En transaktion: commit vid lyckat, rollback vid fel', 1]]),
        P_MC('Lagret räcker för första produkten men inte för den andra. Vad ska sparas?', ['Ingenting', 'Bara första orderraden', 'Ordern utan rader', 'Allt utom lagret'], 1, 'Atomicitet.'),
        P_MC('Varför skickas värden med %s-parametrar?', ['Skydd mot SQL-injektion', 'Snabbare commit', 'Det krävs för INSERT', 'För att få nya id'], 1, 'Värdet tolkas aldrig som SQL.'),
        P_MC('Vilket lager i arkitekturen ska äga regeln "lagret måste räcka"?', ['Service/domän', 'UI', 'Repository', 'DBeaver'], 1, 'Verksamhetsregel.'),
        P_MC('Vilket test visar bäst att lagret faktiskt minskade i databasen?', ['Integrationstest som läser i en ny session', 'Enhetstest med fake', 'Ett test utan assert', 'Manuell körning i terminalen'], 1, 'Riktig databas krävs.'),
        P_SELF('Ange två gränsvärdestester för regeln 1 ≤ qty ≤ 99.', 'Till exempel <code>assert is_valid_quantity(0) is False</code> och <code>assert is_valid_quantity(1) is True</code> (eller 99/100).', [['Två värden som ligger på var sin sida av en gräns', 1]]),
        P_MC('Produktlistan läses tusentals gånger per minut men ändras sällan. Vad passar?', ['Redis-cache med TTL (cache-aside)', 'BigQuery', 'Ta bort FK', 'En ny tabell per kund'], 1, 'Snabba upprepade läsningar.'),
        P_MC('Ledningen vill se försäljning per månad över fem år. Var körs analysen?', ['BigQuery (OLAP)', 'Redis', 'MongoDB-dokument per order', 'I menyn i Python'], 1, 'Analys över stora mängder historik.')] }
    ]
  },
  B: {
    name: 'Provtenta B', sub: 'Bibliotek (ditt projekt)', db: 'bibliotek',
    qs: [
      { t: 'Databas, DBMS och SQL', topic: 'databas-sql', parts: [
        P_MC('Vad är bibliotek i kommandot USE bibliotek;?', ['En databas', 'Ett DBMS', 'En tabell', 'En klient'], 1, 'Databasen innehåller tabellerna.'),
        P_MC('Vilket påstående stämmer?', ['MySQL kontrollerar constraints, DBeaver visar resultatet', 'DBeaver kontrollerar FK', 'Python lagrar tabellerna', 'SQL är ett DBMS'], 1, 'Rollerna skiljer sig.'),
        P_MC('Vad är en kolumn i titles?', ['En egenskap, t.ex. author', 'En bok', 'Ett lån', 'En databas'], 1, 'Kolumn = attribut.'),
        P_MC('Vilket kommando läser data?', ['SELECT', 'INSERT', 'UPDATE', 'DROP'], 1, 'SELECT ändrar ingenting.')] },
      { t: 'Datamodellering', topic: 'modellering', parts: [
        P_MC('Kardinalitet titles–copies?', ['1:N', '1:1', 'N:M', 'N:1 med FK i titles'], 1, 'En titel – många exemplar.'),
        P_MC('Hur förhåller sig borrowers och copies till varandra?', ['N:M över tid, löst med loans', '1:1', '1:N med FK i borrowers', 'Inget samband'], 1, 'loans är kopplingen med egen historik.'),
        P_SELF('Varför har loans ett eget loan_id i stället för PK (borrower_id, copy_id)?', 'Samma låntagare kan låna samma exemplar <b>flera gånger</b> över tid. Paret är då inte unikt, men varje lånetillfälle ska sparas som historik.', [['Paret upprepas över tid', 1], ['Historiken sparas – varje lån är en egen rad', 1]])] },
      { t: 'WHERE och NULL', topic: 'where', parts: [
        P_SQL('Visa loan_id och due_date för alla aktiva lån.', 'bibliotek', 'SELECT loan_id, due_date FROM loans WHERE returned_date IS NULL', 2, 'Aktivt lån = returned_date IS NULL.'),
        P_MC('Varför ger WHERE returned_date = NULL inga rader?', ['Jämförelse med NULL blir okänd', 'NULL är 0', 'Kolumnen är text', 'Det ger fel'], 1, 'Använd IS NULL.'),
        P_MC("Vad matchar WHERE title LIKE 'Harry%'?", ["Titlar som börjar med 'Harry'", "Bara 'Harry'", "Titlar som slutar med 'Harry'", "Titlar med exakt 6 tecken"], 1, '% = valfri text.')] },
      { t: 'Normalisering', topic: 'normalisering', intro: 'Tabellen <b>Lan(loan_id, borrower_email, borrower_name, shelf_code, title, author, loan_date)</b>.', parts: [
        P_MC('En låntagare byter namn och tio rader måste ändras. Vilken anomali?', ['Update anomaly', 'Insertion anomaly', 'Deletion anomaly', 'Ingen'], 1, 'Upprepat fakta.'),
        P_MC('En ny bok kan inte registreras innan den lånats. Vilken anomali?', ['Insertion anomaly', 'Update anomaly', 'Deletion anomaly', 'Ingen'], 1, 'Titeln finns bara via lån.'),
        P_MC('loan_id → shelf_code → title. Vilken normalform bryts?', ['3NF', '2NF', '1NF', 'Ingen'], 1, 'Transitivt beroende.'),
        P_MC('Vilken uppdelning löser problemet?', ['borrowers, titles, copies, loans', 'En tabell per låntagare', 'Lägga allt i JSON', 'Ta bort author'], 1, 'Som i ditt projekt.')] },
      { t: 'Constraints och felkoder', topic: 'implementera', parts: [
        P_TXT('Felkod för INSERT av ett lån med borrower_id 999 som inte finns?', ['1452'], 1, 'FK-förälder saknas.'),
        P_TXT('Felkod för DELETE av exemplar 10 som har lånehistorik?', ['1451'], 1, 'Barnrader finns.'),
        P_TXT('Felkod för en låntagare med en email som redan finns?', ['1062'], 1, 'UNIQUE.'),
        P_TXT('Felkod för due_date före loan_date (CHECK)?', ['3819'], 1, 'CHECK.')] },
      { t: 'CREATE TABLE', topic: 'implementera', parts: [
        P_SELF('Skriv CREATE TABLE loans med FK till borrowers och copies, datum och kontroll av datumordningen.', code(`CREATE TABLE loans (
    loan_id       INT AUTO_INCREMENT PRIMARY KEY,
    borrower_id   INT NOT NULL,
    copy_id       INT NOT NULL,
    loan_date     DATE NOT NULL,
    due_date      DATE NOT NULL,
    returned_date DATE NULL,
    CONSTRAINT fk_loans_borrower FOREIGN KEY (borrower_id) REFERENCES borrowers(borrower_id),
    CONSTRAINT fk_loans_copy     FOREIGN KEY (copy_id)     REFERENCES copies(copy_id),
    CONSTRAINT chk_loans_dates   CHECK (due_date > loan_date)
);`), [['PK med AUTO_INCREMENT', 1], ['Två FK med REFERENCES', 1], ['DATE och returned_date som tillåter NULL', 1], ['CHECK på datumordningen', 1]])] },
      { t: 'JOIN', topic: 'join', parts: [
        P_SQL('Visa låntagarens first_name och titelns title för alla aktiva lån.', 'bibliotek', 'SELECT b.first_name, t.title FROM loans AS l JOIN borrowers AS b ON b.borrower_id = l.borrower_id JOIN copies AS c ON c.copy_id = l.copy_id JOIN titles AS t ON t.title_id = c.title_id WHERE l.returned_date IS NULL', 2, 'loans → borrowers, loans → copies → titles. En kortare version av fråga 1 i queries.sql.'),
        P_MC('Vilken JOIN hittar exemplar som aldrig lånats?', ['copies LEFT JOIN loans … WHERE l.loan_id IS NULL', 'copies JOIN loans', 'loans LEFT JOIN copies', 'titles JOIN copies'], 1, 'LEFT JOIN + IS NULL.'),
        P_NUM('Hur många rader ger SELECT * FROM titles AS t LEFT JOIN copies AS c ON c.title_id = t.title_id?', { db: 'bibliotek', sql: 'SELECT COUNT(*) AS n FROM titles t LEFT JOIN copies c ON c.title_id = t.title_id' }, 2, 'En rad per exemplar, plus en rad för varje titel utan exemplar.')] },
      { t: 'GROUP BY och HAVING', topic: 'gruppering', parts: [
        P_SQL('Visa varje titel och antal lån någonsin. Titlar utan lån ska få 0.', 'bibliotek', 'SELECT t.title, COUNT(l.loan_id) AS n FROM titles AS t LEFT JOIN copies AS c ON c.title_id = t.title_id LEFT JOIN loans AS l ON l.copy_id = c.copy_id GROUP BY t.title_id, t.title', 2, 'Samma idé som fråga 2 i queries.sql: två LEFT JOIN och COUNT(l.loan_id).'),
        P_MC('Robinson Crusoe har två exemplar men inga lån. Om COUNT(l.loan_id) byts mot COUNT(*) i frågan ovan – vad blir antalet för Robinson Crusoe?', ['2', '0', '1', 'NULL'], 1, 'Två rader med NULL i lånekolumnerna räknas av COUNT(*).'),
        P_NUM('Hur många lån har lämnats tillbaka?', { db: 'bibliotek', sql: 'SELECT COUNT(returned_date) AS n FROM loans' }, 1, 'COUNT(returned_date) räknar bara icke-NULL.'),
        P_MC('Var står villkoret "fler än ett aktivt lån"?', ['WHERE returned_date IS NULL … HAVING COUNT(*) > 1', 'Bara i WHERE', 'Bara i ORDER BY', 'I ON'], 1, 'Radvillkor i WHERE, gruppvillkor i HAVING.')] },
      { t: 'Python och transaktioner', topic: 'python-mysql', parts: [
        P_MC('Vad betyder autocommit=False?', ['Ändringar sparas först vid commit()', 'Inget kan sparas', 'Varje sats sparas direkt', 'Bara SELECT tillåts'], 1, 'Transaktionen styrs av koden.'),
        P_MC('Ett lån sparas men nästa steg i samma transaktion misslyckas. Vad ska koden göra?', ['rollback()', 'commit()', 'Ingenting', 'Stänga cursorn'], 1, 'Båda eller ingen.'),
        P_MC('Vad står A i ACID för?', ['Atomicity', 'Availability', 'Accuracy', 'Access'], 1, 'Allt eller inget.'),
        P_SELF('Varför ska anslutningen stängas i finally eller med with?', 'Så att anslutningen alltid frigörs, även när ett undantag kastas. Annars kan öppna anslutningar och lås ligga kvar.', [['Stängs även vid fel', 1], ['Undviker kvarliggande anslutningar/lås', 1]])] },
      { t: 'SQLAlchemy i ditt projekt', topic: 'orm', parts: [
        P_MC('Vad gör repository.add() i ditt projekt?', ['session.add() och session.flush() – ingen commit', 'commit direkt', 'Bara print', 'Skapar tabellen'], 1, 'Flush ger id, transactions.py avgör commit.'),
        P_MC('Loan.copy jämfört med Loan.copy_id?', ['copy är Copy-objektet, copy_id är FK-värdet', 'Samma', 'copy är en sträng', 'copy_id är ett objekt'], 1, 'relationship vs ForeignKey.'),
        P_MC("select(Loan).where(Loan.returned_date.is_(None)) ger …", ['Aktiva lån', 'Återlämnade lån', 'Alla lån', 'Fel'], 1, 'is_(None) = IS NULL.'),
        P_MC('BusinessRuleError fångas i UI utanför session.begin(). Vad händer med transaktionen?', ['Rollback', 'Commit', 'Halv commit', 'Inget'], 1, 'Undantaget lämnar blocket.'),
        P_MC('Varför läses relationer medan sessionen är öppen?', ['Lazy loading kan behöva en ny SQL-fråga', 'Annars raderas data', 'För att få commit', 'Det spelar ingen roll'], 1, 'DetachedInstanceError annars.')] },
      { t: 'Arkitektur i ditt projekt', topic: 'arkitektur', parts: [
        P_MC('is_valid_loan_days(days) ligger i …', ['domain.py', 'repositories.py', 'main.py', 'schema.sql'], 1, 'Ren regel utan databas.'),
        P_MC('LibraryService.borrow_item ansvarar för …', ['Att samordna kontroller och skapa lånet', 'Att skriva ut menyn', 'Att skapa tabeller', 'Att köra pytest'], 1, 'Användarfallet.'),
        P_MC('has_active_loan(copy_id) ligger i …', ['Repositoryt', 'UI', 'Domänen', 'MySQL'], 1, 'Dataåtkomst.'),
        P_MC('Varför skickas repositoryt in i LibraryService?', ['Testerna kan använda FakeRepository', 'För snabbare SQL', 'Python kräver det', 'För att slippa domänen'], 1, 'Dependency injection.'),
        P_MC('Var avgörs commit/rollback i ditt projekt?', ['transactions.py med session.begin()', 'I repositoryt', 'I domänen', 'I testerna'], 1, 'Ett ställe för transaktionen.')] },
      { t: 'Testning i ditt projekt', topic: 'testning', parts: [
        P_MC('Regeln 1 ≤ days ≤ 30. Vilka värden testas?', ['0, 1, 30, 31', '1 och 30', '14', '-1 och 100'], 1, 'Båda sidor av gränserna.'),
        P_MC('Varför måste is_valid_loan_days(True) stoppas särskilt?', ['bool är en subklass av int i Python', 'True är text', 'True är None', 'Det avvisas inte'], 1, 'type(days) is not int.'),
        P_MC('test_integration.py använder …', ['En separat testdatabas', 'Produktionsdatabasen', 'Bara FakeRepository', 'Ingen databas'], 1, 'Testdata får inte förstöra riktiga data.'),
        P_SELF('Skriv ett servicetest med FakeRepository som visar att ett andra aktivt lån för samma exemplar avvisas.', code(`def test_second_active_loan_is_rejected():
    # Arrange
    repo = FakeRepository()
    repo.add_test_borrower(1, "Sara", "sara@example.com")
    repo.add_test_borrower(2, "Erik", "erik@example.com")
    repo.add_test_copy(10)
    service = LibraryService(repo)
    today = date(2026, 12, 8)
    service.borrow_item(1, 10, 14, today)
    # Act + Assert
    with pytest.raises(BusinessRuleError):
        service.borrow_item(2, 10, 14, today)
    assert len(repo.loans) == 1`, 'python'), [['Arrange med fake och ett första lån', 1], ['pytest.raises och kontroll efter blocket', 1]])] },
      { t: 'NoSQL', topic: 'nosql', parts: [
        P_MC('Biblioteket vill visa "populära titlar" snabbt. Vad passar?', ['Redis-cache med TTL', 'MongoDB utan index', 'Ta bort loans', 'BigQuery för varje sidvisning'], 1, 'Cache för upprepade läsningar.'),
        P_MC('En titel med författare och exemplar som ett dokument – vad är risken om författaren kopieras till många dokument?', ['Kopiorna kan bli olika', 'Ingen risk', 'JOIN blir långsam', 'MongoDB tillåter inte det'], 1, 'Konsistens.'),
        P_MC('Vilken modell passar "låntagare som lånat samma böcker som du"?', ['Graf', 'Nyckel–värde', 'CSV', 'Wide-column'], 1, 'Relationer i flera steg.'),
        P_MC('Var ska regeln "ett aktivt lån per exemplar" garanteras?', ['Relationsdatabas + service med transaktion', 'Redis-cache', 'BigQuery', 'Ett dokument per låntagare utan kontroll'], 1, 'Konsistens krävs.'),
        P_MC('Vilket MongoDB-kommando läser en titel?', ['db.titles.findOne({ _id: 1 })', 'SELECT * FROM titles', 'GET title:1', 'titles.get(1)'], 1, 'GET är Redis.')] },
      { t: 'BigQuery och OLAP', topic: 'bigquery', parts: [
        P_MC('Vilket är OLTP?', ['Registrera ett lån', 'Antal lån per månad i tio år', 'Mest lånade författare per år', 'Trend för återlämningstid'], 1, 'Operativt, få rader.'),
        P_MC('Vad är ett dataset i BigQuery?', ['En samling tabeller i ett projekt', 'En rad', 'En SQL-fråga', 'Ett projekt'], 1, 'Projekt → dataset → tabell.'),
        P_MC('Varför flyttas lånehistorik till BigQuery?', ['Stora analyser utan att belasta utlåningen', 'För att ta bort FK', 'För att slippa SQL', 'För sessioner'], 1, 'OLAP separat.'),
        P_SELF('Skriv en fråga som visar antal lån per månad (ÅÅÅÅ-MM), äldst först.', code(`SELECT SUBSTRING(loan_date, 1, 7) AS month,
       COUNT(*) AS n_loans
FROM loans
GROUP BY SUBSTRING(loan_date, 1, 7)
ORDER BY month;`, 'sql', 'bibliotek'), [['Gruppering per månad', 1], ['COUNT och ORDER BY', 1]])] },
      { t: 'Skriv SQL', topic: 'gruppering', parts: [
        P_SQL('Visa first_name och last_name för låntagare som har minst ett försenat lån per 2026-12-18 (aktivt och due_date före datumet). Inga dubbletter.', 'bibliotek', "SELECT DISTINCT b.first_name, b.last_name FROM borrowers AS b JOIN loans AS l ON l.borrower_id = b.borrower_id WHERE l.returned_date IS NULL AND l.due_date < '2026-12-18'", 3, 'JOIN, två villkor i WHERE, DISTINCT.'),
        P_SQL('Visa varje låntagares förnamn och antal aktiva lån. Låntagare utan aktiva lån ska få 0.', 'bibliotek', 'SELECT b.first_name, COUNT(l.loan_id) AS n FROM borrowers AS b LEFT JOIN loans AS l ON l.borrower_id = b.borrower_id AND l.returned_date IS NULL GROUP BY b.borrower_id, b.first_name', 3, 'Villkoret på returned_date måste stå i ON – i WHERE skulle nollraderna försvinna.')] },
      { t: 'Analysera biblioteksdatabasen', topic: 'projektet', big: true, intro: 'Använd schemat från ditt projekt. Du kan testköra dina SQL-svar.' + schemaBox('bibliotek'), parts: [
        P_MC('Vilken tabell är "förälder" till copies?', ['titles', 'loans', 'borrowers', 'Ingen'], 1, 'copies.title_id → titles.'),
        P_MC('Vilken kolumn avgör om ett lån är aktivt?', ['returned_date', 'due_date', 'loan_date', 'copy_id'], 1, 'NULL = aktivt.'),
        P_NUM('Hur många aktiva lån finns?', { db: 'bibliotek', sql: 'SELECT COUNT(*) AS n FROM loans WHERE returned_date IS NULL' }, 1, 'returned_date IS NULL.'),
        P_NUM('Hur många exemplar har aldrig lånats?', { db: 'bibliotek', sql: 'SELECT COUNT(*) AS n FROM copies c LEFT JOIN loans l ON l.copy_id = c.copy_id WHERE l.loan_id IS NULL' }, 1, 'LEFT JOIN + IS NULL.'),
        P_SQL('Visa shelf_code och title för alla exemplar som är utlånade just nu.', 'bibliotek', 'SELECT c.shelf_code, t.title FROM copies AS c JOIN titles AS t ON t.title_id = c.title_id JOIN loans AS l ON l.copy_id = c.copy_id WHERE l.returned_date IS NULL', 1, 'copies → titles och loans.'),
        P_SQL('Visa author och antal titlar per författare, flest först (vid lika: author).', 'bibliotek', 'SELECT author, COUNT(*) AS n FROM titles GROUP BY author ORDER BY n DESC, author', 1, 'GROUP BY author.', true),
        P_NUM('Hur många låntagare har aldrig lånat något?', { db: 'bibliotek', sql: 'SELECT COUNT(*) AS n FROM borrowers b LEFT JOIN loans l ON l.borrower_id = b.borrower_id WHERE l.loan_id IS NULL' }, 1, 'LEFT JOIN + IS NULL.'),
        P_MC('Vad händer vid INSERT av ett lån på exemplar 10 när det redan har ett aktivt lån – om bara schemat kontrollerar?', ['Raden sparas – regeln finns i servicen, inte i schemat', 'Fel 1062', 'Fel 1452', 'Fel 3819'], 1, 'Regel 2 kontrolleras i LibraryService.borrow_item.'),
        P_SELF('Varför tas lån inte bort vid återlämning?', 'Raden behövs som <b>historik</b> (statistik, regel 3 om borttagning av exemplar, fråga 2 i queries.sql). Återlämning sätter i stället returned_date.', [['Historiken bevaras – returned_date sätts', 1]]),
        P_SELF('Föreslå ett sätt att låta databasen själv stoppa två aktiva lån på samma exemplar.', 'Till exempel en genererad kolumn <code>active_copy_id = IF(returned_date IS NULL, copy_id, NULL)</code> med <b>UNIQUE</b> (NULL räknas inte som dubblett), eller en låsning med <code>SELECT … FOR UPDATE</code> i transaktionen.', [['Rimlig lösning i databasen (UNIQUE-trick, lås eller trigger)', 1]])] },
      { t: 'Normalisera en låneblankett', topic: 'normalisering', big: true, intro: '<p>Ett bibliotek sparar låneblanketter i ett kalkylark:</p><div class="tblwrap"><table class="data"><thead><tr><th>blankett_nr</th><th>datum</th><th>låntagare_email</th><th>låntagare_namn</th><th>hyllkoder</th><th>titlar</th></tr></thead><tbody><tr><td>1</td><td>2026-12-01</td><td>sara@ex.se</td><td>Sara Lind</td><td>TOL-001, BRO-002</td><td>Sagan om ringen, Da Vinci-koden</td></tr><tr><td>2</td><td>2026-12-02</td><td>sara@ex.se</td><td>Sara Lind</td><td>DEF-001</td><td>Robinson Crusoe</td></tr></tbody></table></div>', parts: [
        P_MC('Vilken normalform bryts först?', ['1NF – flera värden per cell', '2NF', '3NF', 'Ingen'], 1, 'Hyllkoder och titlar är listor.'),
        P_SELF('Gör tabellen 1NF. Vad blir nyckeln?', 'En rad per blankett och exemplar: (blankett_nr, datum, email, namn, hyllkod, titel). Nyckel: <b>(blankett_nr, hyllkod)</b>.', [['En rad per exemplar och korrekt sammansatt nyckel', 1]]),
        P_MC('datum och låntagare_email beror bara på blankett_nr. Vilken normalform bryts i 1NF-tabellen?', ['2NF', '3NF', '1NF', 'Ingen'], 1, 'Delberoende.'),
        P_MC('titel beror på hyllkod. Är det ett delberoende eller transitivt beroende i 1NF-tabellen med nyckel (blankett_nr, hyllkod)?', ['Delberoende (2NF)', 'Transitivt (3NF)', 'Inget beroende', 'Ett 1NF-brott'], 1, 'hyllkod är en del av nyckeln.'),
        P_MC('Blankett(blankett_nr, datum, email, namn): vad bryts?', ['3NF – blankett_nr → email → namn', '2NF', '1NF', 'Inget'], 1, 'Transitivt.'),
        P_SELF('Ange de slutliga tabellerna i 3NF med PK och FK.', '<b>Låntagare</b>(email PK, namn)<br><b>Blankett</b>(blankett_nr PK, datum, email FK)<br><b>Exemplar</b>(hyllkod PK, titel)<br><b>Blankettrad</b>(blankett_nr FK, hyllkod FK, PK (blankett_nr, hyllkod))<br>Bättre: titel → egen tabell Titel med title_id, som i ditt projekt.', [['Låntagare och Exemplar som egna tabeller', 1], ['Blankett med FK till låntagare', 1], ['Kopplingstabell med sammansatt PK', 1]]),
        P_SELF('Jämför med ditt projekts schema: vad motsvarar Blankettrad?', 'loans – men i projektet är varje lån en egen rad med eget loan_id, loan_date, due_date och returned_date.', [['loans med motivering', 1]]),
        P_SELF('Ge ett exempel på en borttagningsanomali i ursprungstabellen.', 'Tas blankett 2 bort försvinner informationen om att exemplaret DEF-001 är Robinson Crusoe.', [['Konkret exempel', 1]])] },
      { t: 'Algoritm: låna och lämna tillbaka', topic: 'algoritmer', big: true, intro: '<p>Utgå från ditt projekts regler: lånetid 1–30 dagar, högst ett aktivt lån per exemplar, exemplar med historik får inte tas bort.</p>', parts: [
        P_SELF('Skriv pseudokod för borrow_item(borrower_id, copy_id, days, today).', code(`FUNKTION borrow_item(borrower_id, copy_id, days, today)
    OM inte is_valid_loan_days(days)
        KASTA BusinessRuleError("lånetid 1–30 dagar")
    OM repository.get_borrower(borrower_id) är None
        KASTA NotFoundError("låntagaren finns inte")
    OM repository.get_copy(copy_id) är None
        KASTA NotFoundError("exemplaret finns inte")
    OM repository.has_active_loan(copy_id)
        KASTA BusinessRuleError("exemplaret är redan utlånat")
    lån = Loan(borrower_id, copy_id, today, calculate_due_date(today, days))
    repository.add(lån)
    RETURNERA lån`, 'txt'), [['Validering av days först', 1], ['Kontroll att låntagare och exemplar finns', 1], ['Kontroll av aktivt lån innan nytt lån sparas', 1]]),
        P_SELF('Skriv pseudokod för return_loan(loan_id, today).', code(`FUNKTION return_loan(loan_id, today)
    lån = repository.get_loan(loan_id)
    OM lån är None: KASTA NotFoundError
    lån.mark_returned(today)   # domänen:
        OM returned_date INTE är NULL: KASTA BusinessRuleError("redan återlämnat")
        OM today < loan_date: KASTA BusinessRuleError
        returned_date = today
    RETURNERA lån`, 'txt'), [['Kontroll att lånet finns och är aktivt, sedan returned_date = idag', 1]]),
        P_MC('Vilket är det första testet att skriva för days?', ['is_valid_loan_days(0) är False', 'Ett test utan assert', 'Ett test som kräver MySQL', 'Ett test av print'], 1, 'Gränsfall.'),
        P_MC('Var kontrolleras has_active_loan?', ['I servicen innan add', 'I UI efter commit', 'I MySQL med CHECK', 'I seed.sql'], 1, 'Innan något sparas.'),
        P_MC('delete_copy(10) när exemplaret har lånehistorik – vad ska hända?', ['BusinessRuleError, inget tas bort', 'Exemplaret och lånen tas bort', 'Lånen får NULL', 'Fel 1062'], 1, 'Regel 3.'),
        P_MC('Två bibliotekarier lånar ut samma exemplar samtidigt. Vad skyddar bäst?', ['Transaktion med lås eller unik constraint i databasen', 'En if-sats i UI', 'Redis-cache', 'Fler tester'], 1, 'Samtidighet kräver databasstöd.'),
        P_MC('Vilken komplexitet har att gå igenom alla lån för att hitta aktiva?', ['Linjär – O(n)', 'Konstant', 'Kvadratisk', 'Logaritmisk'], 1, 'Ett varv per lån. Index på returned_date/copy_id snabbar upp i databasen.'),
        P_MC('Vilket test visar att lånet faktiskt sparades?', ['Integrationstest: läs i ny session från testdatabasen', 'Fake-test', 'Att inget fel kastades', 'Utskrift i terminalen'], 1, 'Bara databasen kan visa det.')] }
    ]
  },
  C: {
    name: 'Provtenta C', sub: 'Gym (ny databas)', db: 'gym',
    qs: [
      { t: 'Databas, DBMS och SQL', topic: 'databas-sql', parts: [
        P_MC('Gymmet lagrar medlemmar, pass och bokningar i MySQL. Vad är MySQL?', ['Ett DBMS', 'En databas', 'En tabell', 'En klient'], 1, 'Databashanteringssystem.'),
        P_MC('Vad är en främmande nyckel?', ['En kolumn som refererar till en PK i en annan tabell', 'En unik kolumn', 'Ett index', 'Ett lösenord'], 1, 'Kopplar ihop tabeller.'),
        P_MC('Vad är en primärnyckel?', ['En kolumn (eller flera) som unikt identifierar en rad', 'Första kolumnen alltid', 'En kolumn som får vara NULL', 'Ett namn'], 1, 'Unik och inte NULL.'),
        P_MC('Vilket kommando ändrar befintliga rader?', ['UPDATE', 'INSERT', 'SELECT', 'CREATE'], 1, 'UPDATE … SET … WHERE.')] },
      { t: 'Datamodellering', topic: 'modellering', parts: [
        P_MC('Kardinalitet trainers–classes (ett pass har en tränare)?', ['1:N', 'N:M', '1:1', 'N:1 med FK i trainers'], 1, 'En tränare – många pass.'),
        P_MC('Kardinalitet members–classes?', ['N:M via bookings', '1:N', '1:1', 'Inget samband'], 1, 'Kopplingstabell.'),
        P_SELF('Varför ligger status i bookings och inte i members?', 'Status (attended, cancelled, booked) beskriver en <b>bokning</b> – en medlem på ett visst pass – inte medlemmen. Samma medlem har olika status på olika pass.', [['Status beskriver kopplingen medlem–pass', 2]])] },
      { t: 'WHERE och sortering', topic: 'where', parts: [
        P_SQL("Visa class_id, name och class_date för pass från och med 2026-12-03, tidigast först.", 'gym', "SELECT class_id, name, class_date FROM classes WHERE class_date >= '2026-12-03' ORDER BY class_date", 2, 'WHERE och ORDER BY.', true),
        P_MC("Vad matchar WHERE email LIKE '%@example.com'?", ['Adresser som slutar på @example.com', 'Adresser som börjar så', 'Exakt @example.com', 'Inga'], 1, '% i början.'),
        P_MC("Vad ger WHERE status <> 'cancelled' för en rad där status är NULL?", ['Raden kommer inte med', 'Raden kommer med', 'Fel', 'Alla rader'], 1, 'Jämförelse med NULL blir okänd.')] },
      { t: 'Normalisering', topic: 'normalisering', intro: 'Tabellen <b>Bokning(booking_id, member_email, member_name, class_id, class_name, trainer_name)</b>.', parts: [
        P_MC('trainer_name beror på class_id. Vad bryts?', ['3NF', '2NF', '1NF', 'Inget'], 1, 'booking_id → class_id → trainer_name.'),
        P_MC('En tränare byter namn och 50 rader ändras. Vilken anomali?', ['Update anomaly', 'Insertion anomaly', 'Deletion anomaly', 'Ingen'], 1, 'Upprepat fakta.'),
        P_MC('Ett nytt pass kan inte läggas in utan en bokning. Vilken anomali?', ['Insertion anomaly', 'Update anomaly', 'Deletion anomaly', 'Ingen'], 1, 'Saknad bokning stoppar.'),
        P_MC('Vad är rätt uppdelning?', ['members, trainers, classes, bookings', 'En tabell per pass', 'Allt i JSON', 'Bara bookings'], 1, 'Som gymdatabasen.')] },
      { t: 'Constraints och felkoder', topic: 'implementera', parts: [
        P_TXT('Felkod för en bokning med member_id 99 som inte finns?', ['1452'], 1, 'FK.'),
        P_TXT('Felkod för DELETE av tränare 1 som leder pass?', ['1451'], 1, 'Pass pekar på tränaren.'),
        P_TXT('Felkod för en andra bokning av samma medlem på samma pass om UNIQUE (member_id, class_id) finns?', ['1062'], 1, 'UNIQUE på paret.'),
        P_TXT('Felkod för capacity = 0 med CHECK (capacity > 0)?', ['3819'], 1, 'CHECK.')] },
      { t: 'CREATE TABLE', topic: 'implementera', parts: [
        P_SELF('Skriv CREATE TABLE bookings. En medlem ska inte kunna boka samma pass två gånger, och status ska ha ett standardvärde.', code(`CREATE TABLE bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id  INT NOT NULL,
    class_id   INT NOT NULL,
    booked_at  DATE NOT NULL,
    status     VARCHAR(20) NOT NULL DEFAULT 'booked',
    CONSTRAINT fk_bookings_member FOREIGN KEY (member_id) REFERENCES members(member_id),
    CONSTRAINT fk_bookings_class  FOREIGN KEY (class_id)  REFERENCES classes(class_id),
    CONSTRAINT uq_bookings_member_class UNIQUE (member_id, class_id),
    CONSTRAINT chk_bookings_status CHECK (status IN ('booked', 'attended', 'cancelled'))
);`), [['PK', 1], ['Två FK', 1], ['UNIQUE (member_id, class_id)', 1], ['DEFAULT/CHECK på status', 1]])] },
      { t: 'JOIN', topic: 'join', parts: [
        P_SQL('Visa medlemmens first_name, passets name och class_date för alla bokningar med status \'attended\'.', 'gym', "SELECT m.first_name, cl.name, cl.class_date FROM bookings AS b JOIN members AS m ON m.member_id = b.member_id JOIN classes AS cl ON cl.class_id = b.class_id WHERE b.status = 'attended'", 2, 'bookings i mitten, JOIN åt båda håll.'),
        P_MC('Omar har inga bokningar. Hur syns han i members LEFT JOIN bookings?', ['En rad med NULL i bookings kolumner', 'Inte alls', 'Två rader', 'Som ett fel'], 1, 'LEFT JOIN bevarar.'),
        P_NUM('Hur många rader ger SELECT * FROM members AS m LEFT JOIN bookings AS b ON b.member_id = m.member_id?', { db: 'gym', sql: 'SELECT COUNT(*) AS n FROM members m LEFT JOIN bookings b ON b.member_id = m.member_id' }, 2, '13 bokningar + 1 medlem utan bokningar.')] },
      { t: 'GROUP BY och HAVING', topic: 'gruppering', parts: [
        P_SQL("Visa member_id och antal närvarade pass (status 'attended') för medlemmar med minst 2 närvarade pass.", 'gym', "SELECT member_id, COUNT(*) AS n FROM bookings WHERE status = 'attended' GROUP BY member_id HAVING COUNT(*) >= 2", 2, 'WHERE före GROUP BY, HAVING efter.'),
        P_NUM('Hur många bokningar har status cancelled?', { db: 'gym', sql: "SELECT COUNT(*) AS n FROM bookings WHERE status = 'cancelled'" }, 1, 'COUNT med WHERE.'),
        P_MC('classes LEFT JOIN bookings: Pilates har inga bokningar. Vad ger COUNT(b.booking_id) för Pilates?', ['0', '1', 'NULL', 'Fel'], 1, 'COUNT(kolumn) hoppar över NULL.'),
        P_MC('Vad blir COUNT(*) för Pilates i samma fråga?', ['1', '0', 'NULL', '6'], 1, 'Den bevarade raden räknas.')] },
      { t: 'Python och transaktioner', topic: 'python-mysql', parts: [
        P_MC('En bokning ska sparas och passets lediga platser minskas. Vad krävs?', ['Samma transaktion med commit/rollback', 'Två separata commit', 'Ingen transaktion', 'Bara SELECT'], 1, 'Allt eller inget.'),
        P_MC('cursor.execute("… WHERE member_id = %s", (member_id,)) – varför kommat?', ['Tuple med ett element', 'Syntaxfel annars i SQL', 'Det är en lista', 'Det betyder flera rader'], 1, 'Tuple.'),
        P_MC('Vad gör rollback()?', ['Ångrar obekräftade ändringar', 'Ångrar senaste commit', 'Stänger', 'Startar om MySQL'], 1, 'Bara obekräftat.'),
        P_SELF('Programmet sätter member.first_name = "X" på ett Pythonobjekt men skickar ingen SQL. Vad visar DBeaver, och varför?', 'Det <b>gamla</b> namnet. Att ändra ett objekt i Python ändrar inte databasen – det krävs en UPDATE (eller ORM-flush) och commit.', [['Gamla namnet', 1], ['Ingen SQL/commit har skickats', 1]])] },
      { t: 'ORM', topic: 'orm', parts: [
        P_MC('Hur definieras FK i en mappning?', ['mapped_column(ForeignKey("members.member_id"))', 'relationship("members")', 'Mapped[members]', 'FOREIGN KEY i Python'], 1, 'ForeignKey i mapped_column.'),
        P_MC('Vad ger member.bookings?', ['En lista med Booking-objekt', 'Ett id', 'En SQL-sträng', 'None alltid'], 1, 'relationship på 1-sidan.'),
        P_MC('session.scalars(select(Member)).all() ger …', ['En lista med Member-objekt', 'En lista med namn', 'Ett antal', 'En tabell i DBeaver'], 1, 'scalars.'),
        P_MC('with Session(engine) as session: (utan commit) – ändringar …', ['Sparas inte', 'Sparas', 'Sparas till hälften', 'Ger fel'], 1, 'Stängning sparar inte.'),
        P_MC('Inne i ett with session.begin():-block kastas ett ValueError i Python. Det fångas av try/except inne i blocket. Vad händer när blocket slutar?', ['Commit – blocket slutar normalt', 'Rollback', 'Ett nytt fel kastas', 'Ingenting sparas'], 1, 'begin() ser inget undantag, så det blir commit. Vanlig fälla: att fånga felet tar bort skyddet.')] },
      { t: 'Arkitektur', topic: 'arkitektur', parts: [
        P_MC('print("Bokningen är klar") hör till …', ['UI', 'Service', 'Repository', 'Domän'], 1, 'Utdata.'),
        P_MC('Regeln "passet får inte överbokas" hör till …', ['Service/domän', 'UI', 'Repository', 'BigQuery'], 1, 'Verksamhetsregel.'),
        P_MC('select(Booking).where(Booking.class_id == class_id) hör till …', ['Repository', 'UI', 'Domän', 'Test'], 1, 'Dataåtkomst.'),
        P_MC('Varför ska UI inte innehålla SQL?', ['Ansvaren ska hållas isär och logiken vara testbar', 'UI kan inte köra SQL', 'SQL är långsamt', 'Det kräver Redis'], 1, 'Separation of concerns.'),
        P_MC('BookingService(repository) – testet skickar in …', ['En FakeRepository', 'MySQL', 'DBeaver', 'En sträng'], 1, 'Dependency injection.')] },
      { t: 'Testning', topic: 'testning', parts: [
        P_MC('Regeln: antal bokningar ≤ capacity. Passet har capacity 3. Vilka fall testas?', ['2 → OK, 3 → OK, 4 → avvisas', 'Bara 3', 'Bara 10', '0 och 100'], 1, 'Gränsvärden.'),
        P_MC('Ett test som inte innehåller assert blir …', ['Grönt men bevisar inget', 'Rött', 'Hoppas över', 'Syntaxfel'], 1, 'Assert krävs.'),
        P_MC('Testpyramiden betyder …', ['Många snabba enhetstester, färre integrationstester', 'Bara integrationstester', 'Lika många', 'Inga tester'], 1, 'Billigt längst ned.'),
        P_SELF('Skriv ett test med pytest.raises som visar att en fjärde bokning på ett pass med capacity 3 avvisas.', code(`def test_full_class_rejects_booking():
    repo = FakeRepository(classes={10: 3})
    service = BookingService(repo)
    for member_id in (1, 2, 3):
        service.book(member_id, class_id=10)
    with pytest.raises(BusinessRuleError):
        service.book(4, class_id=10)
    assert repo.count_bookings(10) == 3`, 'python'), [['Arrange med fyllt pass', 1], ['pytest.raises och kontroll efteråt', 1]])] },
      { t: 'NoSQL', topic: 'nosql', parts: [
        P_MC('Inloggningssessioner för gymmets app – var?', ['Redis med TTL', 'MySQL-tabell utan index', 'BigQuery', 'Neo4j'], 1, 'Sessioner + TTL.'),
        P_MC('Passchemat visas på startsidan tusentals gånger. Vad passar?', ['Cache-aside med Redis', 'En ny tabell per besök', 'Ingen databas', 'BigQuery per visning'], 1, 'Cache.'),
        P_MC('Ett pass som dokument med inbäddade bokningar – risk?', ['Dokumentet växer med varje bokning, och en medlems bokningar sprids över många dokument', 'Ingen', 'JOIN krävs', 'MongoDB saknar arrayer'], 1, 'Bädda in det som läses ihop och är begränsat. Bokningar växer och behöver ofta läsas per medlem – då passar en referens bättre.'),
        P_MC('Cachen säger 2 lediga platser, MySQL säger 0. Vad gäller?', ['MySQL – primärdatabasen', 'Redis', 'Medelvärdet', 'Senast lästa'], 1, 'Cachen är en kopia.'),
        P_MC('Vad är en collection i MongoDB?', ['En samling dokument', 'En rad', 'En nyckel', 'Ett index'], 1, 'Motsvarar tabell.')] },
      { t: 'BigQuery och OLAP', topic: 'bigquery', parts: [
        P_MC('Vilket är OLAP?', ['Närvarotrend per passtyp över tre år', 'Boka ett pass', 'Avboka', 'Logga in'], 1, 'Analys.'),
        P_MC('BigQuery-frågor körs som …', ['Frågejobb i GoogleSQL', 'Python-skript', 'Redis-kommandon', 'MongoDB-aggregat'], 1, 'Varje fråga körs som ett jobb (query job). Språket är GoogleSQL – vanlig SQL med SELECT, JOIN och GROUP BY.'),
        P_MC('Varför inte köra treårsanalysen mot bokningssystemets MySQL?', ['Den belastar bokningarna', 'MySQL saknar COUNT', 'Det är förbjudet', 'MySQL saknar datum'], 1, 'Separera OLTP och OLAP.'),
        P_SELF('Skriv en fråga som visar närvaro (attended) per passnamn.', code(`SELECT cl.name, COUNT(*) AS attended
FROM bookings AS b
JOIN classes AS cl ON cl.class_id = b.class_id
WHERE b.status = 'attended'
GROUP BY cl.name
ORDER BY attended DESC;`, 'sql', 'gym'), [['JOIN och WHERE status', 1], ['GROUP BY passnamn', 1]])] },
      { t: 'Skriv SQL', topic: 'gruppering', parts: [
        P_SQL('Visa varje tränares name och antal pass hen leder. Tränare utan pass ska få 0. Flest först (vid lika: name).', 'gym', 'SELECT t.name, COUNT(cl.class_id) AS n FROM trainers AS t LEFT JOIN classes AS cl ON cl.trainer_id = t.trainer_id GROUP BY t.trainer_id, t.name ORDER BY n DESC, t.name', 3, 'LEFT JOIN och COUNT(cl.class_id).', true),
        P_SQL("Visa class_id, capacity och antal aktiva bokningar (status inte 'cancelled') för varje pass. Pass utan bokningar ska få 0.", 'gym', "SELECT cl.class_id, cl.capacity, COUNT(b.booking_id) AS n FROM classes AS cl LEFT JOIN bookings AS b ON b.class_id = cl.class_id AND b.status <> 'cancelled' GROUP BY cl.class_id, cl.capacity", 3, 'Villkoret i ON, annars försvinner tomma pass.')] },
      { t: 'Analysera gymdatabasen', topic: 'join', big: true, intro: 'En ny databas för ett gym. Du kan testköra dina SQL-svar.' + schemaBox('gym'), parts: [
        P_MC('Vilken tabell är kopplingstabell?', ['bookings', 'classes', 'members', 'trainers'], 1, 'Två FK: member_id och class_id.'),
        P_MC('Vilken FK finns i classes?', ['trainer_id → trainers', 'member_id → members', 'booking_id → bookings', 'Ingen'], 1, 'Ett pass har en tränare.'),
        P_NUM('Hur många bokningar har pass 10 (oavsett status)?', { db: 'gym', sql: 'SELECT COUNT(*) AS n FROM bookings WHERE class_id = 10' }, 1, 'COUNT(*) med WHERE.'),
        P_SQL('Visa class_id och name för pass som saknar bokningar.', 'gym', 'SELECT cl.class_id, cl.name FROM classes AS cl LEFT JOIN bookings AS b ON b.class_id = cl.class_id WHERE b.booking_id IS NULL', 1, 'LEFT JOIN + IS NULL.'),
        P_NUM('Hur många medlemmar har aldrig bokat?', { db: 'gym', sql: 'SELECT COUNT(*) AS n FROM members m LEFT JOIN bookings b ON b.member_id = m.member_id WHERE b.booking_id IS NULL' }, 1, 'LEFT JOIN + IS NULL.'),
        P_SQL('Visa first_name för medlemmar som har bokat minst 3 pass (oavsett status).', 'gym', 'SELECT m.first_name FROM members AS m JOIN bookings AS b ON b.member_id = m.member_id GROUP BY m.member_id, m.first_name HAVING COUNT(*) >= 3', 1, 'JOIN, GROUP BY, HAVING.'),
        P_NUM('Hur många olika medlemmar har närvarat (attended) på minst ett pass?', { db: 'gym', sql: "SELECT COUNT(DISTINCT member_id) AS n FROM bookings WHERE status = 'attended'" }, 1, 'COUNT(DISTINCT member_id).'),
        P_MC('Hur förhindras att samma medlem bokar samma pass två gånger?', ['UNIQUE (member_id, class_id) i bookings', 'PK på member_id', 'CHECK på status', 'FK till trainers'], 1, 'Unik kombination.'),
        P_SELF('Varför markeras avbokning med status = \'cancelled\' i stället för DELETE?', 'Historiken bevaras: statistik över avbokningar, och raden visar vad som hänt. DELETE skulle radera information.', [['Historik/statistik bevaras', 1]]),
        P_SQL('Visa varje tränares name och antal närvarade bokningar (attended) på tränarens pass.', 'gym', "SELECT t.name, COUNT(*) AS n FROM trainers AS t JOIN classes AS cl ON cl.trainer_id = t.trainer_id JOIN bookings AS b ON b.class_id = cl.class_id WHERE b.status = 'attended' GROUP BY t.trainer_id, t.name", 1, 'Tre tabeller, WHERE, GROUP BY.')] },
      { t: 'Normalisera ett passschema', topic: 'normalisering', big: true, intro: '<p>Gymmet hade ett kalkylark:</p><div class="tblwrap"><table class="data"><thead><tr><th>pass_id</th><th>passnamn</th><th>datum</th><th>tränare_id</th><th>tränare_namn</th><th>tränare_tel</th><th>deltagare</th></tr></thead><tbody><tr><td>10</td><td>Spinning</td><td>2026-12-01</td><td>1</td><td>Kim Ström</td><td>070-111</td><td>Maja, Ali, Sofia</td></tr><tr><td>12</td><td>Spinning</td><td>2026-12-03</td><td>1</td><td>Kim Ström</td><td>070-111</td><td>Maja, Ali, Sofia</td></tr></tbody></table></div>', parts: [
        P_MC('Vilken normalform bryts först?', ['1NF', '2NF', '3NF', 'Ingen'], 1, 'Deltagare är en lista.'),
        P_SELF('Hur blir tabellen 1NF? Ange nyckeln.', 'En rad per pass och deltagare. Nyckel: <b>(pass_id, deltagare)</b> – bättre med member_id.', [['En rad per deltagare och korrekt nyckel', 1]]),
        P_MC('passnamn beror bara på pass_id i 1NF-tabellen med nyckel (pass_id, member_id). Vad bryts?', ['2NF', '3NF', '1NF', 'Inget'], 1, 'Delberoende.'),
        P_MC('Pass(pass_id, passnamn, datum, tränare_id, tränare_namn, tränare_tel): vad bryts?', ['3NF', '2NF', '1NF', 'Inget'], 1, 'pass_id → tränare_id → tränare_namn.'),
        P_SELF('Ange tabellerna i 3NF med PK och FK.', '<b>trainers</b>(trainer_id PK, name, phone)<br><b>classes</b>(class_id PK, name, class_date, trainer_id FK)<br><b>members</b>(member_id PK, first_name)<br><b>bookings</b>(class_id FK, member_id FK, PK (class_id, member_id)) – eller eget booking_id + UNIQUE.', [['trainers och members egna tabeller', 1], ['classes med FK trainer_id', 1], ['Kopplingstabell bookings', 1]]),
        P_SELF('Ge ett exempel på en uppdateringsanomali i ursprungstabellen.', 'Kim byter telefonnummer – alla Kims rader måste ändras, annars blir uppgifterna motsägelsefulla.', [['Konkret exempel', 1]]),
        P_SELF('Ge ett exempel på en borttagningsanomali.', 'Tas båda Kims pass (10 och 12) bort försvinner Kims telefonnummer 070-111 helt.', [['Konkret exempel', 1]]),
        P_MC('Efter normaliseringen – hur hittas Kims telefonnummer för pass 12?', ['classes JOIN trainers ON trainer_id', 'Läs bookings', 'Det går inte', 'members JOIN trainers'], 1, 'FK används i JOIN.')] },
      { t: 'Algoritm: boka ett pass', topic: 'algoritmer', big: true, intro: '<p>Funktionen <code>book(member_id, class_id)</code> ska boka ett pass utan att överboka.</p>', parts: [
        P_SELF('Skriv pseudokod för book(member_id, class_id).', code(`FUNKTION book(member_id, class_id)
    STARTA transaktion
    pass = hämta pass (och lås raden)
    OM pass saknas: KASTA fel
    OM medlemmen redan har en bokning på passet (även avbokad): KASTA fel   # UNIQUE (member_id, class_id)
    aktiva = antal bokningar där status <> 'cancelled'
    OM aktiva >= pass.capacity
        ÅNGRA (rollback) och KASTA fel "fullbokat"
    skapa bokning(member_id, class_id, idag, 'booked')
    BEKRÄFTA (commit)`, 'txt'), [['Kontroll att pass finns och dubbelbokning', 1], ['Räkna aktiva bokningar och jämför med capacity', 1], ['Transaktion med commit/rollback', 1]]),
        P_SELF('Skriv pseudokod för cancel(booking_id).', code(`FUNKTION cancel(booking_id)
    bokning = hämta bokning
    OM bokning saknas ELLER status = 'cancelled': KASTA fel
    bokning.status = 'cancelled'
    BEKRÄFTA (commit)`, 'txt'), [['Kontroll och status = cancelled (ingen DELETE)', 1]]),
        P_MC('Pass 10 har capacity 3 och 2 aktiva bokningar. Ny bokning?', ['Tillåts – 2 < 3', 'Avvisas', 'Fel 1062', 'Beror på tränaren'], 1, 'aktiva >= capacity avvisar.'),
        P_MC('Varför räknas inte cancelled?', ['Avbokade platser är lediga', 'De finns inte', 'COUNT hoppar alltid över dem', 'De räknas'], 1, 'Status avgör.'),
        P_MC('Två medlemmar bokar sista platsen samtidigt. Vad skyddar?', ['Transaktion med radlås (SELECT … FOR UPDATE)', 'En if-sats i UI', 'Redis-cache', 'Ett test'], 1, 'Samtidighet.'),
        P_MC('Vilket test kräver riktig databas?', ['Att bokningen syns i en ny session', 'Capacity-regeln', 'Gränsvärden', 'Felmeddelandet'], 1, 'Integrationstest.'),
        P_MC('Vilket test skrivs först för capacity-regeln?', ['Enhetstest med FakeRepository: 3 bokningar OK, den 4:e avvisas', 'Integrationstest mot produktionsdatabasen', 'Manuellt test i DBeaver', 'Inget – regeln är enkel'], 1, 'Snabbt, isolerat och testar gränsen.'),
        P_MC('Var visas "Passet är fullbokat" för användaren?', ['UI', 'Repository', 'MySQL', 'Domänen'], 1, 'UI fångar felet och visar texten.')] }
    ]
  }
};

/* ===================== Tentamotor ===================== */
const Exam = {
  inited: false, cur: null, qs: [], st: null, tick: null,
  ensure() {
    if (this.inited) return; this.inited = true;
    this.validate();
    this.renderList();
  },
  validate() {
    for (const [id, ex] of Object.entries(EXAMS)) ex.qs.forEach((q, i) => {
      const s = q.parts.reduce((a, p) => a + p.p, 0);
      if (s !== PTS[i]) console.warn(`Tenta ${id} fråga ${i + 1}: ${s} p, förväntat ${PTS[i]}`);
    });
  },
  renderList() {
    const all = { ...EXAMS, R: { name: 'Slumpad tenta', sub: 'Blandar frågor från A, B och C' } };
    $('#examList').innerHTML = Object.entries(all).map(([id, ex]) => {
      const s = store.s.exams[id];
      const info = s?.done ? `Senast: ${s.score} / 100 p` : s ? 'Påbörjad' : '18 frågor · 100 p';
      return `<button type="button" data-ex="${id}" class="${this.cur === id ? 'on' : ''}"><b>${ex.name}</b><span>${ex.sub}</span><small>${info}</small></button>`;
    }).join('');
    $$('#examList button').forEach(b => b.onclick = () => this.open(b.dataset.ex));
  },
  build(id) {
    if (id !== 'R') return EXAMS[id].qs.map((q, i) => ({ ...q, src: id, n: i + 1 }));
    let slots = store.s.exams.R?.slots;
    if (!slots) slots = PTS.map(() => pick(['A', 'B', 'C']));
    return slots.map((e, i) => ({ ...EXAMS[e].qs[i], src: e, n: i + 1 }));
  },
  open(id, fresh) {
    if (fresh || !store.s.exams[id]) store.s.exams[id] = { a: {}, rub: {}, graded: {}, done: false, t0: Date.now() };
    const st = store.s.exams[id];
    this.cur = id; this.qs = this.build(id); this.st = st;
    if (id === 'R') st.slots = this.qs.map(q => q.src);
    store.save(); this.renderList(); this.render();
    $('#examWrap').scrollIntoView({ block: 'start' });
  },
  key(qi, pi) { return qi + '.' + pi; },
  render() {
    const ex = this.cur === 'R' ? { name: 'Slumpad tenta' } : EXAMS[this.cur];
    const L = 'abcdefghij';
    let h = `<div class="exambar"><div class="qnav">${this.qs.map((q, i) => `<a href="#tenta" data-scroll="eq-${i}" class="${i >= 15 ? 'big' : ''}" id="qn-${i}">${i + 1}</a>`).join('')}</div>
      <span class="score" id="exScore"></span><span class="timer" id="exTimer"></span>
      <button class="btn primary" id="exSubmit">${this.st.done ? 'Rätta igen' : 'Lämna in och rätta'}</button><button class="btn" id="exReset">Börja om</button></div>
      <p class="lvl">${esc(ex.name)} · Svara i valfri ordning – svaren sparas automatiskt. Tryck <b>Rätta</b> på en fråga för direkt återkoppling eller <b>Lämna in</b> för hela tentan. Uppgifter med facit bedömer du själv genom att kryssa i bedömningspunkterna.</p>
      <div id="exResult"></div>`;
    this.qs.forEach((q, qi) => {
      h += `<section class="eq ${qi >= 15 ? 'big' : ''}" id="eq-${qi}"><div class="eqh"><h3>${qi + 1}. ${esc(q.t)}</h3><span class="pts" id="eqp-${qi}">${PTS[qi]} p</span></div>${q.intro ? `<div class="intro">${q.intro}</div>` : ''}`;
      q.parts.forEach((p, pi) => {
        const k = this.key(qi, pi), v = this.st.a[k] ?? '';
        const lab = q.parts.length > 1 ? `<span class="plab">${L[pi]})</span> ` : '';
        h += `<div class="part" data-k="${k}"><div class="pq">${lab}${p.q} <span class="ppts">(${p.p} p)</span></div>`;
        if (p.k === 'mc') {
          const order = this.st.ord?.[k] || (this.st.ord ||= {}, this.st.ord[k] = shuffle(p.o.map((_, i) => i)));
          h += `<div class="mcl">${order.map(i => `<label><input type="radio" name="r${k}" value="${i}" ${String(v) === String(i) ? 'checked' : ''}> <span>${esc(p.o[i])}</span></label>`).join('')}</div>`;
        }
        if (p.k === 'num' || p.k === 'text') h += `<input class="qin" data-in="${k}" value="${esc(v)}" ${p.k === 'num' ? 'inputmode="decimal"' : ''} autocomplete="off" aria-label="Svar ${qi + 1}${L[pi]}">`;
        if (p.k === 'sql') h += `<textarea class="sqlin" data-in="${k}" rows="4" spellcheck="false" aria-label="SQL-svar">${esc(v)}</textarea><div class="pbtns"><button type="button" class="btn small" data-try="${k}">Testkör</button></div><div class="sqlout" id="try-${k}"></div>`;
        if (p.k === 'self') h += `<textarea class="selfin" data-in="${k}" rows="4" aria-label="Ditt svar">${esc(v)}</textarea>`;
        h += `<div class="pfb" id="fb-${k}"></div></div>`;
      });
      h += `<div class="pbtns"><button type="button" class="btn" data-gq="${qi}">Rätta fråga ${qi + 1}</button><a class="btn ghost" href="#${q.topic}">Läs avsnittet</a></div></section>`;
    });
    $('#examWrap').innerHTML = h;
    enhanceCode($('#examWrap'));
    // händelser
    $$('#examWrap input[type=radio]').forEach(r => r.onchange = () => { const k = r.name.slice(1); this.st.a[k] = r.value; this.save(); });
    $$('#examWrap [data-in]').forEach(i => i.oninput = () => { this.st.a[i.dataset.in] = i.value; this.save(); });
    $$('#examWrap [data-try]').forEach(b => b.onclick = () => {
      const k = b.dataset.try, p = this.part(k), box = $('#try-' + CSS.escape(k));
      try { box.innerHTML = tableHTML(runSQL(p.db, this.st.a[k] || ''), 30); } catch (e) { box.innerHTML = `<p class="sqlmsg err">${esc(e.message)}</p>`; }
    });
    $$('#examWrap [data-gq]').forEach(b => b.onclick = () => { this.gradeQ(+b.dataset.gq); this.updateScore(); });
    $('#exSubmit').onclick = () => this.submit();
    $('#exReset').onclick = () => { if (confirm('Radera alla svar i den här tentan och börja om?')) { if (this.cur === 'R') delete store.s.exams.R; this.open(this.cur, true); } };
    // återställ tidigare rättning
    Object.keys(this.st.graded).forEach(k => this.showPart(k));
    this.updateScore(); if (this.st.done) this.showResult();
    clearInterval(this.tick); this.tick = setInterval(() => this.timer(), 1000); this.timer();
  },
  save() { store.save(); this.updateNav(); },
  timer() {
    const el = $('#exTimer'); if (!el || !$('#tenta').classList.contains('show')) return;
    const s = Math.floor((Date.now() - this.st.t0) / 1000);
    el.textContent = '⏱ ' + [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':');
  },
  part(k) { const [qi, pi] = k.split('.').map(Number); return this.qs[qi].parts[pi]; },
  updateNav() { this.qs.forEach((q, qi) => { const any = q.parts.some((_, pi) => String(this.st.a[this.key(qi, pi)] ?? '').trim()); $('#qn-' + qi)?.classList.toggle('ans', any); }); },
  expected(p) {
    if (p.k !== 'num') return null;
    if (typeof p.calc === 'number') return p.calc;
    const r = runSQL(p.calc.db, p.calc.sql)[0]; const v = Object.values(r)[0];
    return Math.round(Number(v) * 100) / 100;
  },
  gradePart(k) {
    const p = this.part(k), v = String(this.st.a[k] ?? '').trim();
    let pts = 0, ok = null;
    if (p.k === 'mc') ok = v === '0';
    if (p.k === 'text') ok = p.a.includes(v.toLowerCase().replace(/\s+/g, ' ').replace(/;$/, ''));
    if (p.k === 'num') { const n = Number(v.replace(',', '.').replace(/\s/g, '')); ok = v !== '' && !isNaN(n) && Math.abs(n - this.expected(p)) <= (p.tol || 0); }
    if (p.k === 'sql') { try { ok = !!v && sameResult(runSQL(p.db, v), runSQL(p.db, p.sql), p.ordered); } catch (e) { ok = false; } }
    if (p.k === 'self') { const r = this.st.rub[k] || []; pts = p.rub.reduce((s, x, i) => s + (r[i] ? x[1] : 0), 0); }
    else pts = ok ? p.p : 0;
    this.st.graded[k] = pts; store.save(); this.showPart(k);
  },
  gradeQ(qi) { this.qs[qi].parts.forEach((_, pi) => this.gradePart(this.key(qi, pi))); },
  showPart(k) {
    const p = this.part(k), box = $('#fb-' + CSS.escape(k)); if (!box) return;
    const pts = this.st.graded[k] ?? 0;
    if (p.k === 'self') {
      const r = this.st.rub[k] || [];
      box.innerHTML = `<div class="grade"><b>Facit – bedöm själv:</b><div class="model">${p.e}</div><div class="rub">${p.rub.map((x, i) => `<label><input type="checkbox" data-rub="${k}" data-i="${i}" ${r[i] ? 'checked' : ''}> <span>${esc(x[0])} <b>(${x[1]} p)</b></span></label>`).join('')}</div><div class="rsum">${pts} / ${p.p} p</div></div>`;
      enhanceCode(box);
      $$('input[data-rub]', box).forEach(c => c.onchange = () => { const a = this.st.rub[k] ||= []; a[+c.dataset.i] = c.checked; this.gradePart(k); this.updateScore(); if (this.st.done) this.showResult(); });
      return;
    }
    const ok = pts === p.p;
    let right = '';
    if (p.k === 'mc') right = esc(p.o[0]);
    if (p.k === 'text') right = esc(p.a[0]);
    if (p.k === 'num') right = esc(this.expected(p));
    if (p.k === 'sql') { let t = ''; try { t = tableHTML(runSQL(p.db, p.sql), 30); } catch (e) { } right = code(p.sql.replace(/ (FROM|JOIN|LEFT JOIN|WHERE|GROUP BY|HAVING|ORDER BY) /g, '\n$1 '), 'sql', p.db) + `<details><summary>Förväntat resultat</summary><div class="sqlout">${t}</div></details>`; }
    box.innerHTML = `<div class="grade ${ok ? 'auto-ok' : 'auto-bad'}"><b>${ok ? 'Rätt' : 'Fel'} · ${pts} / ${p.p} p.</b> ${ok ? '' : (p.k === 'sql' ? 'Facit:' : 'Rätt svar: <b>' + right + '</b>.')} ${esc(p.e)}${p.k === 'sql' && !ok ? right : ''}${p.k === 'sql' && ok ? '<details><summary>Visa facit</summary>' + right + '</details>' : ''}</div>`;
    enhanceCode(box);
  },
  total() { return Object.values(this.st.graded).reduce((s, x) => s + x, 0); },
  updateScore() {
    const n = Object.keys(this.st.graded).length, all = this.qs.reduce((s, q) => s + q.parts.length, 0);
    $('#exScore').textContent = `${this.total()} / 100 p`;
    $('#exScore').title = `${n} av ${all} deluppgifter rättade`;
    this.qs.forEach((q, qi) => {
      const ks = q.parts.map((_, pi) => this.key(qi, pi)); const g = ks.filter(k => k in this.st.graded);
      $('#eqp-' + qi).textContent = g.length ? `${ks.reduce((s, k) => s + (this.st.graded[k] || 0), 0)} / ${PTS[qi]} p` : `${PTS[qi]} p`;
    });
    this.updateNav();
  },
  submit() {
    this.qs.forEach((_, qi) => this.gradeQ(qi));
    this.st.done = true; this.updateScore(); this.showResult();
    $('#exSubmit').textContent = 'Rätta igen';
    $('#exResult').scrollIntoView({ block: 'start' });
  },
  showResult() {
    const tot = this.total(); this.st.score = tot; store.save(); this.renderList();
    let auto = 0, self = 0, selfMax = 0;
    const rows = this.qs.map((q, qi) => {
      let got = 0; q.parts.forEach((p, pi) => { const g = this.st.graded[this.key(qi, pi)] || 0; got += g; if (p.k === 'self') { self += g; selfMax += p.p; } else auto += g; });
      return { qi, q, got };
    });
    const weak = rows.filter(r => r.got < PTS[r.qi] * 0.6);
    $('#exResult').innerHTML = `<div class="result"><div class="big">${tot} / 100 p</div><p><b>${tot} %</b> · automatiskt rättat: ${auto} p · självbedömt: ${self} av ${selfMax} p. ${selfMax && !self ? '<b>Kryssa i bedömningspunkterna</b> i facit för uppgifterna du bedömer själv – poängen uppdateras direkt.' : ''}</p>
      <table class="data mini"><thead><tr><th>Fråga</th><th>Poäng</th></tr></thead><tbody>${rows.map(r => `<tr><td><a href="#tenta" data-scroll="eq-${r.qi}">${r.qi + 1}. ${esc(r.q.t)}</a></td><td class="n">${r.got} / ${PTS[r.qi]}</td></tr>`).join('')}</tbody></table>
      ${weak.length ? `<p><b>Repetera:</b> ${[...new Set(weak.map(r => r.q.topic))].map(t => `<a href="#${t}">${esc($('#' + t)?.dataset.title || t)}</a>`).join(' · ')}</p>` : '<p><b>Starkt!</b> Alla frågor har minst 60 % av poängen.</p>'}
      <p class="lvl">Betygsgränserna meddelas av läraren – procentsatsen är bara en fingervisning.</p></div>`;
  }
};
