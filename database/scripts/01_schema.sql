-- SGCF - esquema base verificable (14 tablas)
CREATE DATABASE IF NOT EXISTS sgcf
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_turkish_ci;

USE sgcf;

CREATE TABLE IF NOT EXISTS rol (
  id_rol BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_rol),
  UNIQUE KEY nombre_UNIQUE (nombre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuario (
  id_usuario BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  numero_documento VARCHAR(20) NOT NULL,
  tipo_documento VARCHAR(20) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  intentos_fallidos TINYINT UNSIGNED NOT NULL DEFAULT 0,
  bloqueado_hasta DATETIME NULL,
  ultimo_acceso DATETIME NULL,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario),
  UNIQUE KEY numero_documento_UNIQUE (numero_documento),
  UNIQUE KEY correo_UNIQUE (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuario_rol (
  id_usuario BIGINT UNSIGNED NOT NULL,
  id_rol BIGINT UNSIGNED NOT NULL,
  fecha_asignacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id_usuario, id_rol),
  KEY fk_usuario_rol_rol_idx (id_rol),
  CONSTRAINT fk_usuario_rol_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  CONSTRAINT fk_usuario_rol_rol FOREIGN KEY (id_rol) REFERENCES rol (id_rol)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cliente (
  id_cliente BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tipo_documento VARCHAR(20) NOT NULL,
  numero_documento VARCHAR(20) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  correo VARCHAR(150) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  direccion VARCHAR(255) NOT NULL,
  actividad_economica VARCHAR(150) NOT NULL,
  ingresos_mensuales DECIMAL(15,2) UNSIGNED NOT NULL,
  egresos_mensuales DECIMAL(15,2) UNSIGNED NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_cliente),
  UNIQUE KEY numero_documento_UNIQUE (numero_documento),
  UNIQUE KEY correo_UNIQUE (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS producto_credito (
  id_producto_credito BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  monto_minimo DECIMAL(15,2) UNSIGNED NOT NULL,
  monto_maximo DECIMAL(15,2) UNSIGNED NOT NULL,
  tasa_interes DECIMAL(7,4) UNSIGNED NOT NULL,
  plazo_minimo_meses SMALLINT UNSIGNED NOT NULL,
  plazo_maximo_meses SMALLINT UNSIGNED NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_producto_credito),
  UNIQUE KEY nombre_UNIQUE (nombre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS solicitud_credito (
  id_solicitud_credito BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  numero_solicitud VARCHAR(30) NOT NULL,
  id_cliente BIGINT UNSIGNED NOT NULL,
  id_producto_credito BIGINT UNSIGNED NOT NULL,
  id_usuario_asesor BIGINT UNSIGNED NOT NULL,
  monto_solicitado DECIMAL(15,2) UNSIGNED NOT NULL,
  plazo_solicitado_meses SMALLINT UNSIGNED NOT NULL,
  finalidad_credito VARCHAR(255) NOT NULL,
  estado_solicitud VARCHAR(30) NOT NULL DEFAULT 'registrada',
  observaciones VARCHAR(500) NULL,
  fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_solicitud_credito),
  UNIQUE KEY numero_solicitud_UNIQUE (numero_solicitud),
  KEY fk_solicitud_credito_cliente_idx (id_cliente),
  KEY fk_solicitud_credito_producto_credito_idx (id_producto_credito),
  KEY fk_solicitud_credito_usuario_asesor_idx (id_usuario_asesor),
  CONSTRAINT fk_solicitud_credito_cliente FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  CONSTRAINT fk_solicitud_credito_producto_credito FOREIGN KEY (id_producto_credito) REFERENCES producto_credito (id_producto_credito),
  CONSTRAINT fk_solicitud_credito_usuario_asesor FOREIGN KEY (id_usuario_asesor) REFERENCES usuario (id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS documento_solicitud (
  id_documento_solicitud BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  tipo_documento VARCHAR(50) NOT NULL,
  nombre_archivo VARCHAR(255) NOT NULL,
  ruta_archivo VARCHAR(500) NOT NULL,
  tipo_mime VARCHAR(100) NOT NULL,
  tamano_bytes BIGINT UNSIGNED NOT NULL,
  hash_archivo CHAR(64) NOT NULL,
  estado_validacion VARCHAR(30) NOT NULL DEFAULT 'pendiente',
  observaciones VARCHAR(500) NULL,
  fecha_carga TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_documento_solicitud),
  UNIQUE KEY ruta_archivo_UNIQUE (ruta_archivo),
  KEY fk_documento_solicitud_solicitud_credito_idx (id_solicitud_credito),
  CONSTRAINT fk_documento_solicitud_solicitud_credito FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito (id_solicitud_credito)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS evaluacion_riesgo (
  id_evaluacion_riesgo BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  id_usuario_analista BIGINT UNSIGNED NOT NULL,
  ingresos_verificados DECIMAL(15,2) UNSIGNED NOT NULL,
  egresos_verificados DECIMAL(15,2) UNSIGNED NOT NULL,
  capacidad_pago DECIMAL(15,2) UNSIGNED NOT NULL,
  nivel_endeudamiento DECIMAL(7,4) UNSIGNED NOT NULL,
  puntaje_riesgo DECIMAL(7,2) UNSIGNED NOT NULL,
  nivel_riesgo VARCHAR(20) NOT NULL,
  resultado_evaluacion VARCHAR(30) NOT NULL,
  observaciones VARCHAR(500) NULL,
  fecha_evaluacion DATETIME NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_evaluacion_riesgo),
  KEY fk_evaluacion_riesgo_solicitud_credito_idx (id_solicitud_credito),
  KEY fk_evaluacion_riesgo_usuario_analista_idx (id_usuario_analista),
  CONSTRAINT fk_evaluacion_riesgo_solicitud_credito FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito (id_solicitud_credito),
  CONSTRAINT fk_evaluacion_riesgo_usuario_analista FOREIGN KEY (id_usuario_analista) REFERENCES usuario (id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS decision_credito (
  id_decision_credito BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  id_usuario_aprobador BIGINT UNSIGNED NOT NULL,
  tipo_decision VARCHAR(30) NOT NULL,
  monto_aprobado DECIMAL(15,2) UNSIGNED NULL,
  plazo_aprobado_meses SMALLINT UNSIGNED NULL,
  tasa_interes_aprobada DECIMAL(7,4) UNSIGNED NULL,
  condiciones VARCHAR(500) NULL,
  fecha_decision DATETIME NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_decision_credito),
  UNIQUE KEY id_solicitud_credito_UNIQUE (id_solicitud_credito),
  KEY fk_decision_credito_usuario_aprobador_idx (id_usuario_aprobador),
  CONSTRAINT fk_decision_credito_solicitud_credito FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito (id_solicitud_credito),
  CONSTRAINT fk_decision_credito_usuario_aprobador FOREIGN KEY (id_usuario_aprobador) REFERENCES usuario (id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contrato (
  id_contrato BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  numero_contrato VARCHAR(30) NOT NULL,
  monto_contrato DECIMAL(15,2) UNSIGNED NOT NULL,
  plazo_meses SMALLINT UNSIGNED NOT NULL,
  tasa_interes DECIMAL(7,4) UNSIGNED NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  estado_contrato VARCHAR(30) NOT NULL DEFAULT 'vigente',
  fecha_firma DATETIME NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_contrato),
  UNIQUE KEY id_solicitud_credito_UNIQUE (id_solicitud_credito),
  UNIQUE KEY numero_contrato_UNIQUE (numero_contrato),
  CONSTRAINT fk_contrato_solicitud_credito FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito (id_solicitud_credito)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cuota (
  id_cuota BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_contrato BIGINT UNSIGNED NOT NULL,
  numero_cuota SMALLINT UNSIGNED NOT NULL,
  valor_cuota DECIMAL(15,2) UNSIGNED NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  saldo_pendiente DECIMAL(15,2) UNSIGNED NOT NULL,
  estado_cuota VARCHAR(30) NOT NULL DEFAULT 'pendiente',
  fecha_pago DATETIME NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_cuota),
  KEY fk_cuota_contrato_idx (id_contrato),
  UNIQUE KEY uq_cuota_contrato_numero (id_contrato, numero_cuota),
  CONSTRAINT fk_cuota_contrato FOREIGN KEY (id_contrato) REFERENCES contrato (id_contrato)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pago (
  id_pago BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_contrato BIGINT UNSIGNED NOT NULL,
  monto_pago DECIMAL(15,2) UNSIGNED NOT NULL,
  fecha_pago DATETIME NOT NULL,
  medio_pago VARCHAR(50) NOT NULL,
  referencia_pago VARCHAR(100) NOT NULL,
  estado_pago VARCHAR(30) NOT NULL DEFAULT 'registrado',
  observaciones VARCHAR(500) NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pago),
  UNIQUE KEY referencia_pago_UNIQUE (referencia_pago),
  KEY fk_pago_contrato_idx (id_contrato),
  CONSTRAINT fk_pago_contrato FOREIGN KEY (id_contrato) REFERENCES contrato (id_contrato)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS aplicacion_pago (
  id_aplicacion_pago BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_pago BIGINT UNSIGNED NOT NULL,
  id_cuota BIGINT UNSIGNED NOT NULL,
  monto_aplicado DECIMAL(15,2) UNSIGNED NOT NULL,
  fecha_aplicacion DATETIME NOT NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_aplicacion_pago),
  KEY fk_aplicacion_pago_pago_idx (id_pago),
  KEY fk_aplicacion_pago_cuota_idx (id_cuota),
  UNIQUE KEY uq_aplicacion_pago_pago_cuota (id_pago, id_cuota),
  CONSTRAINT fk_aplicacion_pago_pago FOREIGN KEY (id_pago) REFERENCES pago (id_pago),
  CONSTRAINT fk_aplicacion_pago_cuota FOREIGN KEY (id_cuota) REFERENCES cuota (id_cuota)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS auditoria_operacion (
  id_auditoria_operacion BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NOT NULL,
  entidad_afectada VARCHAR(50) NOT NULL,
  id_registro_afectado BIGINT UNSIGNED NOT NULL,
  tipo_operacion VARCHAR(30) NOT NULL,
  descripcion_operacion VARCHAR(500) NOT NULL,
  valor_anterior TEXT NULL,
  valor_nuevo TEXT NULL,
  fecha_operacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  direccion_ip VARCHAR(45) NULL,
  estado TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_auditoria_operacion),
  KEY fk_auditoria_operacion_usuario_idx (id_usuario),
  CONSTRAINT fk_auditoria_operacion_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
) ENGINE=InnoDB;
