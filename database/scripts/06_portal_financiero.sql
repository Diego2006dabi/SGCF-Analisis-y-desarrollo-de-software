USE test;

-- =========================================================
-- SGCF - Migración incremental 06
-- Portal financiero, licencias, documentos y soporte
-- Ejecutar UNA sola vez después de 01_schema.sql y los seeds base.
-- =========================================================

ALTER TABLE usuario
  ADD COLUMN id_cliente BIGINT UNSIGNED NULL AFTER id_usuario,
  ADD KEY fk_usuario_cliente_idx (id_cliente),
  ADD CONSTRAINT fk_usuario_cliente
    FOREIGN KEY (id_cliente)
    REFERENCES cliente (id_cliente);

CREATE TABLE cuenta_bancaria (
  id_cuenta BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_cliente BIGINT UNSIGNED NOT NULL,
  numero_cuenta VARCHAR(30) NOT NULL,
  tipo_cuenta VARCHAR(40) NOT NULL DEFAULT 'Cuenta de ahorros',
  saldo_disponible DECIMAL(15,2) UNSIGNED NOT NULL DEFAULT 0,
  saldo_total DECIMAL(15,2) UNSIGNED NOT NULL DEFAULT 0,
  estado_cuenta VARCHAR(20) NOT NULL DEFAULT 'ACTIVA',
  fecha_apertura DATE NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_cuenta),
  UNIQUE KEY numero_cuenta_UNIQUE (numero_cuenta),
  UNIQUE KEY id_cliente_UNIQUE (id_cliente),
  CONSTRAINT fk_cuenta_bancaria_cliente
    FOREIGN KEY (id_cliente)
    REFERENCES cliente (id_cliente)
) ENGINE=InnoDB;

CREATE TABLE movimiento_cuenta (
  id_movimiento BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_cuenta BIGINT UNSIGNED NOT NULL,
  id_cuenta_contraparte BIGINT UNSIGNED NULL,
  tipo_movimiento VARCHAR(40) NOT NULL,
  naturaleza VARCHAR(10) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  monto DECIMAL(15,2) UNSIGNED NOT NULL,
  saldo_resultante DECIMAL(15,2) UNSIGNED NOT NULL,
  estado_movimiento VARCHAR(30) NOT NULL DEFAULT 'COMPLETADO',
  referencia VARCHAR(80) NOT NULL,
  fecha_movimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_movimiento),
  UNIQUE KEY referencia_UNIQUE (referencia),
  KEY fk_movimiento_cuenta_idx (id_cuenta),
  KEY fk_movimiento_contraparte_idx (id_cuenta_contraparte),
  CONSTRAINT fk_movimiento_cuenta
    FOREIGN KEY (id_cuenta)
    REFERENCES cuenta_bancaria (id_cuenta),
  CONSTRAINT fk_movimiento_contraparte
    FOREIGN KEY (id_cuenta_contraparte)
    REFERENCES cuenta_bancaria (id_cuenta)
) ENGINE=InnoDB;

CREATE TABLE licencia_usuario (
  id_licencia BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NOT NULL,
  codigo_licencia VARCHAR(50) NOT NULL,
  tipo_licencia VARCHAR(40) NOT NULL DEFAULT 'SGCF Beta',
  estado_licencia VARCHAR(20) NOT NULL DEFAULT 'ACTIVA',
  fecha_inicio DATE NOT NULL,
  fecha_vencimiento DATE NULL,
  imagen_url VARCHAR(500) NULL,
  observaciones VARCHAR(500) NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_licencia),
  UNIQUE KEY codigo_licencia_UNIQUE (codigo_licencia),
  KEY fk_licencia_usuario_idx (id_usuario),
  CONSTRAINT fk_licencia_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario)
) ENGINE=InnoDB;

CREATE TABLE documento_usuario (
  id_documento_usuario BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NULL,
  id_cliente BIGINT UNSIGNED NULL,
  categoria VARCHAR(40) NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  descripcion VARCHAR(500) NULL,
  archivo_url VARCHAR(500) NULL,
  imagen_referencia_url VARCHAR(500) NULL,
  estado_validacion VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  fecha_emision DATE NULL,
  fecha_vencimiento DATE NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_documento_usuario),
  KEY fk_documento_usuario_idx (id_usuario),
  KEY fk_documento_cliente_idx (id_cliente),
  CONSTRAINT fk_documento_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario),
  CONSTRAINT fk_documento_cliente
    FOREIGN KEY (id_cliente)
    REFERENCES cliente (id_cliente)
) ENGINE=InnoDB;

CREATE TABLE solicitud_soporte (
  id_solicitud_soporte BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NOT NULL,
  asunto VARCHAR(120) NOT NULL,
  mensaje VARCHAR(1000) NOT NULL,
  canal_preferido VARCHAR(30) NOT NULL DEFAULT 'SGCF',
  estado_soporte VARCHAR(30) NOT NULL DEFAULT 'ABIERTA',
  respuesta VARCHAR(1000) NULL,
  fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_respuesta DATETIME NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id_solicitud_soporte),
  KEY fk_soporte_usuario_idx (id_usuario),
  CONSTRAINT fk_soporte_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario)
) ENGINE=InnoDB;

-- Rol de clientes digitales
INSERT INTO rol (nombre, descripcion, estado)
SELECT 'CLIENTE', 'Cliente digital con acceso al portal financiero SGCF.', 1
WHERE NOT EXISTS (
  SELECT 1 FROM rol WHERE nombre = 'CLIENTE'
);

-- Usuarios digitales de los cuatro clientes beta. Se reutiliza el hash del administrador.
INSERT INTO usuario (
  id_cliente, numero_documento, tipo_documento, nombres, apellidos,
  correo, password_hash, estado, intentos_fallidos
)
SELECT
  c.id_cliente, c.numero_documento, c.tipo_documento, c.nombres, c.apellidos,
  c.correo, a.password_hash, 1, 0
FROM cliente c
JOIN usuario a ON a.correo = 'alejandro.acosta@sgcf.local'
WHERE c.correo IN (
  'juliana.perez@sgcf.local',
  'miguel.lopez@sgcf.local',
  'julian.aguilera@sgcf.local',
  'juan.rojas@sgcf.local'
)
AND NOT EXISTS (
  SELECT 1 FROM usuario u WHERE u.correo = c.correo
);

INSERT INTO usuario_rol (id_usuario, id_rol, estado)
SELECT u.id_usuario, r.id_rol, 1
FROM usuario u
JOIN rol r ON r.nombre = 'CLIENTE'
WHERE u.id_cliente IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM usuario_rol ur
  WHERE ur.id_usuario = u.id_usuario AND ur.id_rol = r.id_rol
);

-- Licencias beta para todos los usuarios del sistema
INSERT INTO licencia_usuario (
  id_usuario, codigo_licencia, tipo_licencia, estado_licencia,
  fecha_inicio, fecha_vencimiento, imagen_url, observaciones
)
SELECT
  u.id_usuario,
  CONCAT('SGCF-2026-', LPAD(CAST(u.id_usuario AS CHAR), 5, '0')),
  CASE WHEN u.id_cliente IS NULL THEN 'SGCF Entidad' ELSE 'SGCF Cliente' END,
  'ACTIVA',
  CURRENT_DATE,
  DATE_ADD(CURRENT_DATE, INTERVAL 1 YEAR),
  NULL,
  'Espacio de imagen preparado. Reemplazar imagen_url cuando exista el recurso definitivo.'
FROM usuario u
WHERE NOT EXISTS (
  SELECT 1 FROM licencia_usuario l WHERE l.id_usuario = u.id_usuario
);

-- Una cuenta de ahorros para cada cliente beta
INSERT INTO cuenta_bancaria (
  id_cliente, numero_cuenta, tipo_cuenta, saldo_disponible,
  saldo_total, estado_cuenta, fecha_apertura
)
SELECT c.id_cliente, '4582000001', 'Cuenta de ahorros', 8450000, 8450000, 'ACTIVA', '2025-03-12'
FROM cliente c WHERE c.correo = 'miguel.lopez@sgcf.local'
AND NOT EXISTS (SELECT 1 FROM cuenta_bancaria cb WHERE cb.id_cliente = c.id_cliente);

INSERT INTO cuenta_bancaria (
  id_cliente, numero_cuenta, tipo_cuenta, saldo_disponible,
  saldo_total, estado_cuenta, fecha_apertura
)
SELECT c.id_cliente, '4582000002', 'Cuenta de ahorros', 2500000, 2500000, 'ACTIVA', '2026-09-01'
FROM cliente c WHERE c.correo = 'juliana.perez@sgcf.local'
AND NOT EXISTS (SELECT 1 FROM cuenta_bancaria cb WHERE cb.id_cliente = c.id_cliente);

INSERT INTO cuenta_bancaria (
  id_cliente, numero_cuenta, tipo_cuenta, saldo_disponible,
  saldo_total, estado_cuenta, fecha_apertura
)
SELECT c.id_cliente, '4582000003', 'Cuenta de ahorros', 6200000, 6200000, 'ACTIVA', '2026-05-16'
FROM cliente c WHERE c.correo = 'julian.aguilera@sgcf.local'
AND NOT EXISTS (SELECT 1 FROM cuenta_bancaria cb WHERE cb.id_cliente = c.id_cliente);

INSERT INTO cuenta_bancaria (
  id_cliente, numero_cuenta, tipo_cuenta, saldo_disponible,
  saldo_total, estado_cuenta, fecha_apertura
)
SELECT c.id_cliente, '4582000004', 'Cuenta de ahorros', 18750000, 18750000, 'ACTIVA', '2026-02-20'
FROM cliente c WHERE c.correo = 'juan.rojas@sgcf.local'
AND NOT EXISTS (SELECT 1 FROM cuenta_bancaria cb WHERE cb.id_cliente = c.id_cliente);

-- Movimientos iniciales de demostración
INSERT INTO movimiento_cuenta (
  id_cuenta, tipo_movimiento, naturaleza, descripcion, monto,
  saldo_resultante, estado_movimiento, referencia, fecha_movimiento
)
SELECT cb.id_cuenta, 'TRANSFERENCIA_RECIBIDA', 'ENTRADA', 'Transferencia recibida', 350000,
       cb.saldo_disponible, 'COMPLETADO', 'DEMO-MIG-001', '2026-12-01 09:10:00'
FROM cuenta_bancaria cb
JOIN cliente c ON c.id_cliente = cb.id_cliente
WHERE c.correo = 'miguel.lopez@sgcf.local'
AND NOT EXISTS (SELECT 1 FROM movimiento_cuenta WHERE referencia = 'DEMO-MIG-001');

INSERT INTO movimiento_cuenta (
  id_cuenta, tipo_movimiento, naturaleza, descripcion, monto,
  saldo_resultante, estado_movimiento, referencia, fecha_movimiento
)
SELECT cb.id_cuenta, 'PAGO', 'SALIDA', 'Pago establecimiento', 125000,
       cb.saldo_disponible, 'COMPLETADO', 'DEMO-MIG-002', '2026-11-30 18:30:00'
FROM cuenta_bancaria cb
JOIN cliente c ON c.id_cliente = cb.id_cliente
WHERE c.correo = 'miguel.lopez@sgcf.local'
AND NOT EXISTS (SELECT 1 FROM movimiento_cuenta WHERE referencia = 'DEMO-MIG-002');

-- Documentos/slots de imagen para clientes
INSERT INTO documento_usuario (
  id_usuario, id_cliente, categoria, nombre, descripcion,
  estado_validacion, imagen_referencia_url
)
SELECT u.id_usuario, u.id_cliente, 'IDENTIDAD', 'Documento de identidad',
       'Slot preparado para imagen del documento de identidad.', 'VALIDADO', NULL
FROM usuario u
WHERE u.id_cliente IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM documento_usuario d
  WHERE d.id_usuario = u.id_usuario AND d.categoria = 'IDENTIDAD'
);

INSERT INTO documento_usuario (
  id_usuario, id_cliente, categoria, nombre, descripcion,
  estado_validacion, imagen_referencia_url
)
SELECT u.id_usuario, u.id_cliente, 'LICENCIA', 'Licencia de acceso SGCF',
       'Slot preparado para imagen de licencia.', 'VIGENTE', NULL
FROM usuario u
WHERE NOT EXISTS (
  SELECT 1 FROM documento_usuario d
  WHERE d.id_usuario = u.id_usuario AND d.categoria = 'LICENCIA'
);

-- Slots documentales para la solicitud de Juliana
INSERT INTO documento_usuario (
  id_usuario, id_cliente, categoria, nombre, descripcion,
  estado_validacion, imagen_referencia_url
)
SELECT u.id_usuario, u.id_cliente, 'CONTRATO', 'Contrato de crédito',
       'Espacio para contrato firmado o prototipo visual.', 'PENDIENTE', NULL
FROM usuario u
WHERE u.correo = 'juliana.perez@sgcf.local'
AND NOT EXISTS (
  SELECT 1 FROM documento_usuario d
  WHERE d.id_usuario = u.id_usuario AND d.categoria = 'CONTRATO'
);

INSERT INTO documento_usuario (
  id_usuario, id_cliente, categoria, nombre, descripcion,
  estado_validacion, imagen_referencia_url
)
SELECT u.id_usuario, u.id_cliente, 'EVALUACION_RIESGO', 'Evaluación de riesgo',
       'Espacio para reporte/imagen de evaluación de riesgo.', 'EN_PROCESO', NULL
FROM usuario u
WHERE u.correo = 'juliana.perez@sgcf.local'
AND NOT EXISTS (
  SELECT 1 FROM documento_usuario d
  WHERE d.id_usuario = u.id_usuario AND d.categoria = 'EVALUACION_RIESGO'
);

-- Credencial visual / rol para usuarios internos
INSERT INTO documento_usuario (
  id_usuario, id_cliente, categoria, nombre, descripcion,
  estado_validacion, imagen_referencia_url
)
SELECT u.id_usuario, NULL, 'CREDENCIAL_ROL', CONCAT('Credencial ', COALESCE(r.nombre,'SGCF')),
       CONCAT('Espacio para credencial visual del rol ', COALESCE(r.nombre,'SGCF'), '.'),
       'VIGENTE', NULL
FROM usuario u
LEFT JOIN usuario_rol ur ON ur.id_usuario=u.id_usuario AND ur.estado=1
LEFT JOIN rol r ON r.id_rol=ur.id_rol AND r.estado=1
WHERE u.id_cliente IS NULL
AND NOT EXISTS (
  SELECT 1 FROM documento_usuario d
  WHERE d.id_usuario=u.id_usuario AND d.categoria='CREDENCIAL_ROL'
);

-- Producto requerido por los casos beta si aún no existe
INSERT INTO producto_credito (
  nombre,descripcion,monto_minimo,monto_maximo,tasa_interes,
  plazo_minimo_meses,plazo_maximo_meses,estado
)
SELECT 'Credito Personal','Credito de libre destinacion para personas naturales.',
       1000000,30000000,0.0180,6,48,1
WHERE NOT EXISTS (SELECT 1 FROM producto_credito WHERE nombre='Credito Personal');

-- =========================================================
-- Caso beta: crédito activo de Miguel Lopez
-- =========================================================
INSERT INTO solicitud_credito (
  numero_solicitud,id_cliente,id_producto_credito,id_usuario_asesor,
  monto_solicitado,plazo_solicitado_meses,finalidad_credito,
  estado_solicitud,observaciones,estado
)
SELECT 'SOL-2026-MIG-001', c.id_cliente, p.id_producto_credito, a.id_usuario,
       15000000, 24, 'Libre inversión', 'aprobada',
       'Crédito activo de demostración para el portal financiero.', 1
FROM cliente c
JOIN producto_credito p ON p.nombre='Credito Personal'
JOIN usuario a ON a.correo='daniel.gomez@sgcf.local'
WHERE c.correo='miguel.lopez@sgcf.local'
AND NOT EXISTS (SELECT 1 FROM solicitud_credito WHERE numero_solicitud='SOL-2026-MIG-001');

INSERT INTO decision_credito (
  id_solicitud_credito,id_usuario_aprobador,tipo_decision,monto_aprobado,
  plazo_aprobado_meses,tasa_interes_aprobada,condiciones,fecha_decision,estado
)
SELECT s.id_solicitud_credito,u.id_usuario,'APROBADA',15000000,24,0.0180,
       'Aprobación beta para demostración funcional.', '2026-06-10 10:00:00',1
FROM solicitud_credito s
JOIN usuario u ON u.correo='alejandro.acosta@sgcf.local'
WHERE s.numero_solicitud='SOL-2026-MIG-001'
AND NOT EXISTS (SELECT 1 FROM decision_credito d WHERE d.id_solicitud_credito=s.id_solicitud_credito);

INSERT INTO contrato (
  id_solicitud_credito,numero_contrato,monto_contrato,plazo_meses,tasa_interes,
  fecha_inicio,fecha_vencimiento,estado_contrato,fecha_firma,estado
)
SELECT s.id_solicitud_credito,'CON-2026-MIG-001',15000000,24,0.0180,
       '2026-06-15','2028-05-15','VIGENTE','2026-06-12 15:00:00',1
FROM solicitud_credito s
WHERE s.numero_solicitud='SOL-2026-MIG-001'
AND NOT EXISTS (SELECT 1 FROM contrato WHERE numero_contrato='CON-2026-MIG-001');

INSERT INTO cuota (id_contrato,numero_cuota,valor_cuota,fecha_vencimiento,saldo_pendiente,estado_cuota,fecha_pago,estado)
SELECT co.id_contrato,6,850000,'2026-11-15',0,'PAGADA','2026-11-15 08:30:00',1
FROM contrato co WHERE co.numero_contrato='CON-2026-MIG-001'
AND NOT EXISTS (SELECT 1 FROM cuota q WHERE q.id_contrato=co.id_contrato AND q.numero_cuota=6);

INSERT INTO cuota (id_contrato,numero_cuota,valor_cuota,fecha_vencimiento,saldo_pendiente,estado_cuota,estado)
SELECT co.id_contrato,7,850000,'2026-12-15',850000,'PENDIENTE',1
FROM contrato co WHERE co.numero_contrato='CON-2026-MIG-001'
AND NOT EXISTS (SELECT 1 FROM cuota q WHERE q.id_contrato=co.id_contrato AND q.numero_cuota=7);

INSERT INTO cuota (id_contrato,numero_cuota,valor_cuota,fecha_vencimiento,saldo_pendiente,estado_cuota,estado)
SELECT co.id_contrato,8,850000,'2027-01-15',850000,'PENDIENTE',1
FROM contrato co WHERE co.numero_contrato='CON-2026-MIG-001'
AND NOT EXISTS (SELECT 1 FROM cuota q WHERE q.id_contrato=co.id_contrato AND q.numero_cuota=8);

INSERT INTO cuota (id_contrato,numero_cuota,valor_cuota,fecha_vencimiento,saldo_pendiente,estado_cuota,estado)
SELECT co.id_contrato,9,850000,'2027-02-15',850000,'PENDIENTE',1
FROM contrato co WHERE co.numero_contrato='CON-2026-MIG-001'
AND NOT EXISTS (SELECT 1 FROM cuota q WHERE q.id_contrato=co.id_contrato AND q.numero_cuota=9);

INSERT INTO pago (id_contrato,monto_pago,fecha_pago,medio_pago,referencia_pago,estado_pago,observaciones,estado)
SELECT co.id_contrato,850000,'2026-11-15 08:30:00','Cuenta SGCF','PAG-MIG-20261115','aplicado','Pago beta cuota 6.',1
FROM contrato co WHERE co.numero_contrato='CON-2026-MIG-001'
AND NOT EXISTS (SELECT 1 FROM pago WHERE referencia_pago='PAG-MIG-20261115');

INSERT INTO aplicacion_pago (id_pago,id_cuota,monto_aplicado,fecha_aplicacion,estado)
SELECT p.id_pago,q.id_cuota,850000,'2026-11-15 08:31:00',1
FROM pago p
JOIN contrato co ON co.id_contrato=p.id_contrato
JOIN cuota q ON q.id_contrato=co.id_contrato AND q.numero_cuota=6
WHERE p.referencia_pago='PAG-MIG-20261115'
AND NOT EXISTS (SELECT 1 FROM aplicacion_pago ap WHERE ap.id_pago=p.id_pago AND ap.id_cuota=q.id_cuota);

-- Evaluación de riesgo de Juliana para visualizar el caso de solicitud
INSERT INTO evaluacion_riesgo (
  id_solicitud_credito,id_usuario_analista,ingresos_verificados,egresos_verificados,
  capacidad_pago,nivel_endeudamiento,puntaje_riesgo,nivel_riesgo,
  resultado_evaluacion,observaciones,fecha_evaluacion,estado
)
SELECT s.id_solicitud_credito,u.id_usuario,5200000,2400000,2800000,0.4615,742,'MEDIO',
       'EN_ANALISIS','Evaluación beta. Capacidad de pago positiva; requiere decisión humana.',
       '2026-12-01 14:00:00',1
FROM solicitud_credito s
JOIN usuario u ON u.correo='laura.martinez@sgcf.local'
WHERE s.numero_solicitud='SOL-2026-0001'
AND NOT EXISTS (SELECT 1 FROM evaluacion_riesgo er WHERE er.id_solicitud_credito=s.id_solicitud_credito);
