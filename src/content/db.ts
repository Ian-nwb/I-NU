/** The databases that the lessons ask questions to. Small enough to know by heart after a week. */
export const DB: Record<string, string> = {
  school: `
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, course TEXT, year INTEGER, city TEXT);
INSERT INTO students VALUES (1,'Ana Reyes','BSIT',1,'Manila'),(2,'Ben Santos','BSIT',2,'Pasay'),(3,'Carla Cruz','BSCS',1,'Manila'),(4,'Dodong Lim','BSIT',3,'Cebu'),(5,'Ella Ramos','BSCS',2,'Davao'),(6,'Franz Uy','BSIT',1,NULL);
CREATE TABLE subjects (code TEXT PRIMARY KEY, title TEXT NOT NULL, units INTEGER);
INSERT INTO subjects VALUES ('IT101','Programming',3),('IT102','Databases',3),('IT103','Networks',3),('PE1','Fitness',2);
CREATE TABLE grades (student_id INTEGER REFERENCES students(id), code TEXT REFERENCES subjects(code), grade REAL, PRIMARY KEY (student_id, code));
INSERT INTO grades VALUES (1,'IT101',3.5),(1,'IT102',4.0),(2,'IT101',2.0),(2,'IT103',2.5),(3,'IT101',3.0),(4,'IT102',1.5),(4,'IT103',NULL),(5,'IT101',4.0);`,
  store: `
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT, price REAL, stock INTEGER);
INSERT INTO products VALUES (1,'Pancit canton','Food',18,120),(2,'Sardines','Food',26,60),(3,'Shampoo sachet','Care',8,200),(4,'Load card 50','Load',53,30),(5,'Softdrink','Drinks',22,48),(6,'Coffee 3-in-1','Drinks',9,150),(7,'Candle','Home',12,0);
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, barangay TEXT);
INSERT INTO customers VALUES (1,'Aling Nena','San Roque'),(2,'Mang Jose','San Roque'),(3,'Kuya Boy','Poblacion'),(4,'Tita Baby','Malinis');
CREATE TABLE sales (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), day TEXT NOT NULL);
INSERT INTO sales VALUES (1,1,'2026-06-01'),(2,2,'2026-06-01'),(3,1,'2026-06-02'),(4,3,'2026-06-03'),(5,NULL,'2026-06-03');
CREATE TABLE lines (sale_id INTEGER REFERENCES sales(id), product_id INTEGER REFERENCES products(id), qty INTEGER NOT NULL, PRIMARY KEY (sale_id, product_id));
INSERT INTO lines VALUES (1,1,3),(1,5,2),(2,2,2),(3,1,5),(3,6,10),(4,4,1),(4,5,1),(5,3,4);`,
  /** A coffee shop with three branches. The third one has not opened yet, and somebody has no branch. */
  cafe: `
CREATE TABLE branches (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
INSERT INTO branches VALUES (1,'Sampaloc','Manila'),(2,'Katipunan','Quezon City'),(3,'Lahug','Cebu');
CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT NOT NULL, job TEXT, pay INTEGER, boss_id INTEGER REFERENCES staff(id), branch_id INTEGER REFERENCES branches(id));
INSERT INTO staff VALUES (1,'Caring','owner',60000,NULL,1),(2,'Ana','manager',38000,1,1),(3,'Ben','manager',36000,1,2),(4,'Carla','barista',22000,2,1),(5,'Dan','barista',21000,2,1),(6,'Ella','barista',22000,3,2),(7,'Franz','cashier',19000,3,2),(8,'Gigi','cashier',18000,1,NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, branch_id INTEGER NOT NULL REFERENCES branches(id), staff_id INTEGER REFERENCES staff(id), day TEXT NOT NULL, total INTEGER NOT NULL);
INSERT INTO orders VALUES (1,1,4,'06-01',240),(2,1,4,'06-01',180),(3,2,6,'06-01',320),(4,1,5,'06-02',150),(5,2,7,'06-02',90),(6,2,6,'06-02',410),(7,1,4,'06-03',300),(8,1,5,'06-03',260),(9,2,6,'06-03',180),(10,1,4,'06-04',120),(11,2,7,'06-04',340),(12,1,5,'06-05',520),(13,2,6,'06-05',210),(14,1,NULL,'06-05',95);`,
};
