USE sgcf;

INSERT INTO producto_credito
(nombre, descripcion, monto_minimo, monto_maximo, tasa_interes, plazo_minimo_meses, plazo_maximo_meses, estado)
VALUES
('Crédito Libre Inversión', 'Crédito de libre destinación para personas.', 1000000, 50000000, 1.5000, 6, 60, 1),
('Crédito Educativo', 'Financiación simulada para estudios.', 1000000, 30000000, 1.2000, 6, 48, 1)
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion);

INSERT INTO cliente
(tipo_documento, numero_documento, nombres, apellidos, fecha_nacimiento, correo, telefono, direccion, actividad_economica, ingresos_mensuales, egresos_mensuales, estado)
VALUES
('CC','2000000001','Juliana','Perez','1996-05-14','juliana.perez@sgcf.local','3000000001','Bogotá D.C.','Profesional independiente',5800000,2100000,1),
('CC','2000000002','Miguel','Lopez','1995-11-21','miguel.lopez@sgcf.local','3000000002','Bogotá D.C.','Analista de proyectos',6500000,2800000,1),
('CC','2000000003','Julian','Aguilera','1994-02-18','julian.aguilera@sgcf.local','3000000003','Bogotá D.C.','Empleado',4200000,1900000,1),
('CC','2000000004','Juan Jose','Rojas Prado','1992-08-09','juan.rojas@sgcf.local','3000000004','Bogotá D.C.','Comerciante',7200000,3300000,1)
ON DUPLICATE KEY UPDATE telefono = VALUES(telefono);
