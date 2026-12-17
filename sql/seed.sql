-- CARMOI: datos de ejemplo para una base nueva.
-- Las contraseñas de los usuarios van cifradas (scrypt). Para cambiarlas: npm run usuario -- <nombre>

INSERT INTO conductores
  (movil, nombre, destacado, posicion, rut, telefono, email, licencia, vencimientoLicencia, patente, marca, modelo, anio, color)
VALUES
  (101, 'Óscar Leiva', 0, 1, '', '+56 9 0000 0101', 'oscar.leiva@ejemplo.cl', 'A2', '2027-05-15', 'DEMO-101', 'Kia', 'Cerato', '2024', 'Blanco'),
  (6, 'Juan Pablo Riquelme', 0, 2, '', '+56 9 0000 0006', 'juan.riquelme@ejemplo.cl', 'A2', '2027-03-15', 'DEMO-6', 'Chevrolet', 'Sail', '2022', 'Gris'),
  (41, 'Andrea Quilodrán', 0, 3, '', '+56 9 0000 0041', 'andrea.quilodran@ejemplo.cl', 'A2', '2027-09-15', 'DEMO-41', 'Chevrolet', 'Sail', '2022', 'Gris'),
  (20, 'Carolina Ibáñez', 0, 4, '', '+56 9 0000 0020', 'carolina.ibanez@ejemplo.cl', 'A2', '2027-06-15', 'DEMO-20', 'Suzuki', 'Ciaz', '2025', 'Gris'),
  (73, 'Víctor Maturana', 0, 5, '', '+56 9 0000 0073', 'victor.maturana@ejemplo.cl', 'A2', '2027-02-15', 'DEMO-73', 'Nissan', 'Versa', '2021', 'Blanco'),
  (24, 'Luis Alberto Cárcamo', 0, 6, '', '+56 9 0000 0024', 'luis.carcamo@ejemplo.cl', 'A2', '2027-07-15', 'DEMO-24', 'Toyota', 'Corolla', '2020', 'Negro'),
  (115, 'Francisco Troncoso', 1, 7, '', '+56 9 0000 0115', 'francisco.troncoso@ejemplo.cl', 'A2', '2027-06-15', 'DEMO-115', 'Suzuki', 'Ciaz', '2025', 'Gris'),
  (200, 'Juan Perez', 1, 8, '', '27287892', 'jdkjdkdh@djidjlk.cl', 'B', '2029-01-01', 'HGDF22', 'TOYOTA', 'YARIS', '1980', 'NEGRO'),
  (97, 'Daniela Pizarro', 0, 9, '', '+56 9 0000 0097', 'daniela.pizarro@ejemplo.cl', 'A2', '2027-04-15', 'DEMO-97', 'Hyundai', 'Accent', '2023', 'Negro'),
  (33, 'Sergio Bustamante', 0, 10, '', '+56 9 0000 0033', 'sergio.bustamante@ejemplo.cl', 'A2', '2027-08-15', 'DEMO-33', 'Nissan', 'Versa', '2021', 'Blanco'),
  (12, 'Rodrigo Saavedra', 0, 11, '', '+56 9 0000 0012', 'rodrigo.saavedra@ejemplo.cl', 'A2', '2027-04-15', 'DEMO-12', 'Hyundai', 'Accent', '2023', 'Negro'),
  (64, 'Paola Arriagada', 0, 12, '', '+56 9 0000 0064', 'paola.arriagada@ejemplo.cl', 'A2', '2027-01-15', 'DEMO-64', 'Toyota', 'Corolla', '2020', 'Negro'),
  (18, 'Patricio Villagrán', 0, 13, '', '+56 9 0000 0018', 'patricio.villagran@ejemplo.cl', 'A2', '2027-05-15', 'DEMO-18', 'Kia', 'Cerato', '2024', 'Blanco'),
  (89, 'Ricardo Elgueta', 0, 14, '', '+56 9 0000 0089', 'ricardo.elgueta@ejemplo.cl', 'A2', '2027-03-15', 'DEMO-89', 'Chevrolet', 'Sail', '2022', 'Gris'),
  (5, 'Marcela Cisternas', 0, 15, '', '+56 9 0000 0005', 'marcela.cisternas@ejemplo.cl', 'A2', '2027-02-15', 'DEMO-5', 'Nissan', 'Versa', '2021', 'Blanco'),
  (3, 'Héctor Fuentealba', 0, NULL, '', '+56 9 0000 0003', 'hector.fuentealba@ejemplo.cl', 'A2', '2027-01-15', 'DEMO-3', 'Toyota', 'Corolla', '2020', 'Negro'),
  (47, 'Cristián Valdebenito', 0, NULL, '', '+56 9 0000 0047', 'cristian.valdebenito@ejemplo.cl', 'A2', '2027-10-15', 'DEMO-47', 'Hyundai', 'Accent', '2023', 'Negro'),
  (51, 'Manuel Oyarzún', 0, NULL, '', '+56 9 0000 0051', 'manuel.oyarzun@ejemplo.cl', 'A2', '2027-11-15', 'DEMO-51', 'Kia', 'Cerato', '2024', 'Blanco'),
  (58, 'Jorge Sanhueza', 0, NULL, '', '+56 9 0000 0058', 'jorge.sanhueza@ejemplo.cl', 'A2', '2027-12-15', 'DEMO-58', 'Suzuki', 'Ciaz', '2025', 'Gris');

INSERT INTO ajustes (clave, valor) VALUES ('actualizado', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

INSERT INTO usuarios (usuario, clave)
VALUES
  ('moises.hernandez', 'ff755ef8516542d3418913040459334d:1661b92d07f501bde530e00b171a05c5f0b50a5c208e0eee99063b8734f17d72ba5de55aadee3f4f84afdd90dbf9daa48da85cec1eca5f2922b398aa3d08335b'),
  ('caro.concha', 'bae6e84c92b9cf26e7352fe34ebe6960:b6c36231a4ab83ab308d3d9c4a52ed2dd38e489bb6c56d5fdadb568ff214c7cdc57ee5e28977e6e9105a4d63b5a470957434a0604bce2005510c3d1fe42a2eba');
