-- ============================================================
-- Mi Biblioteca — seed inicial: 33 libros "por leer" en orden físico
-- Correr DESPUÉS de schema.sql. Idempotente: limpia los to_read del seed
-- antes de insertar para que puedas re-correrlo sin duplicar.
-- ============================================================

-- Evita duplicar si re-corres el seed (solo borra los "por leer").
delete from books where status = 'to_read';

insert into books (title, author, publisher, status, position, saga_name, saga_volume, missing_prev) values
  ('¿Quién se ha llevado mi queso?', 'Spencer Johnson', 'Empresa Activa', 'to_read', 1, null, null, false),
  ('Harry Potter 1', 'J.K. Rowling', 'Salamandra', 'to_read', 2, 'Harry Potter', 1, false),
  ('Harry Potter 2', 'J.K. Rowling', 'Salamandra', 'to_read', 3, 'Harry Potter', 2, false),
  ('Harry Potter 3', 'J.K. Rowling', 'Salamandra', 'to_read', 4, 'Harry Potter', 3, false),
  ('Harry Potter 4', 'J.K. Rowling', 'Salamandra', 'to_read', 5, 'Harry Potter', 4, false),
  ('El coronel no tiene quien le escriba', 'Gabriel García Márquez', 'Planeta', 'to_read', 6, null, null, false),
  ('Cómo generar ideas', 'Jack Foster', 'Grupo Editorial Norma', 'to_read', 7, null, null, false),
  ('Los mitos de Cthulhu', 'H.P. Lovecraft', 'Comcosur', 'to_read', 8, null, null, false),
  ('De ratones y hombres', 'John Steinbeck', 'Palabras Rodantes', 'to_read', 9, null, null, false),
  ('Política para amador', 'Fernando Savater', 'Ariel', 'to_read', 10, null, null, false),
  ('El psicoanalista', 'John Katzenbach', null, 'to_read', 11, null, null, false),
  ('Nyxia sublevada', 'Scott Reintgen', 'Grantravesía', 'to_read', 12, 'Nyxia', 2, false),
  ('Nyxia liberada', 'Scott Reintgen', 'Grantravesía', 'to_read', 13, 'Nyxia', 3, false),
  ('Wigetta y el mundo de Trotuman', 'Vegetta777 & Willyrex', 'MR', 'to_read', 14, 'Wigetta', 1, false),
  ('Wigetta, Viegetta y Babyrex', 'Vegetta777 & Willyrex', 'MR', 'to_read', 15, 'Wigetta', 2, false),
  ('Mr. Mercedes', 'Stephen King', 'Sudamericana', 'to_read', 16, null, null, false),
  ('El misterio de Salem''s Lot', 'Stephen King', 'Debolsillo Megustaleer', 'to_read', 17, null, null, false),
  ('El collar de fuego', 'G.M. Ford', 'El Andén Express', 'to_read', 18, null, null, false),
  ('La tumba de Colón', 'Miguel Ruiz Montañez', 'Ediciones B', 'to_read', 19, null, null, false),
  ('El contrato social', 'J.J. Rousseau', 'Editorial Unión', 'to_read', 20, null, null, false),
  ('El intérprete griego', 'Arthur Conan Doyle', 'Vientos del Pueblo', 'to_read', 21, null, null, false),
  ('El bigote del biógrafo', 'Kingsley Amis', 'Thassalia', 'to_read', 22, null, null, false),
  ('Marco Polo II: Más allá de la gran muralla', 'Muriel Romana', 'Ediciones B', 'to_read', 23, 'Marco Polo', 2, true),
  ('El mensajero de Agartha: El palacio de los sarcófagos', 'Mario Mendoza', 'Destino', 'to_read', 24, 'El mensajero de Agartha', 2, true),
  ('El delfín', 'Álvaro Salom Becerra', 'Colección Literaria TM', 'to_read', 25, null, null, false),
  ('Un tal Bernabé Bernal', 'Álvaro Salom Becerra', 'TM Editores', 'to_read', 26, null, null, false),
  ('Los viajes de Gulliver', 'Jonathan Swift', 'Biblioteca Básica Salvat', 'to_read', 27, null, null, false),
  ('Chat Natacha Chat', 'Luis María Pescetti', 'Alfaguara Infantil', 'to_read', 28, null, null, false),
  ('Kataplum Plan Pluff', 'Luis Darío Bernal Piñilla', 'Alfaguara Infantil', 'to_read', 29, null, null, false),
  ('Cuentos Latinoamericanos (Antología)', null, 'Editorial Unión', 'to_read', 30, null, null, false),
  ('Cuentos Colombianos (Antología)', null, 'LoQueLeo', 'to_read', 31, null, null, false),
  ('Colombia Cantada (Poesía)', null, 'Gobierno de Colombia', 'to_read', 32, null, null, false),
  ('¿Existe un creador que se interese por nosotros?', null, null, 'to_read', 33, null, null, false);
