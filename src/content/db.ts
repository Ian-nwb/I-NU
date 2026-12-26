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
};
