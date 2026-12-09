CREATE DATABASE IF NOT EXISTS sgcf
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sgcf;

CREATE TABLE IF NOT EXISTS rol (
  id_rol BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_rol),
  UNIQUE KEY uq_rol_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cliente (
  id_cliente BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tipo_documento VARCHAR(20) NOT NULL,
  numero_documento VARCHAR(30) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  fecha_nacimiento DATE NULL,
  correo VARCHAR(150) NOT NULL,
  telefono VARCHAR(30) NULL,
  direccion VARCHAR(255) NULL,
  actividad_economica VARCHAR(150) NULL,
  ingresos_mensuales DECIMAL(15,2) NOT NULL DEFAULT 0,
  egresos_mensuales DECIMAL(15,2) NOT NULL DEFAULT 0,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_cliente),
  UNIQUE KEY uq_cliente_documento (numero_documento),
  UNIQUE KEY uq_cliente_correo (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuario (
  id_usuario BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_cliente BIGINT UNSIGNED NULL,
  numero_documento VARCHAR(30) NOT NULL,
  tipo_documento VARCHAR(20) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  intentos_fallidos TINYINT UNSIGNED NOT NULL DEFAULT 0,
  bloqueado_hasta DATETIME NULL,
  ultimo_acceso DATETIME NULL,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario),
  UNIQUE KEY uq_usuario_documento (numero_documento),
  UNIQUE KEY uq_usuario_correo (correo),
  KEY idx_usuario_cliente (id_cliente),
  CONSTRAINT fk_usuario_cliente
    FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuario_rol (
  id_usuario BIGINT UNSIGNED NOT NULL,
  id_rol BIGINT UNSIGNED NOT NULL,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_rol),
  CONSTRAINT fk_usuario_rol_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
  CONSTRAINT fk_usuario_rol_rol
    FOREIGN KEY (id_rol) REFERENCES rol(id_rol)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS producto_credito (
  id_producto_credito BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255) NULL,
  monto_minimo DECIMAL(15,2) NOT NULL,
  monto_maximo DECIMAL(15,2) NOT NULL,
  tasa_interes DECIMAL(8,6) NOT NULL,
  plazo_minimo_meses INT UNSIGNED NOT NULL,
  plazo_maximo_meses INT UNSIGNED NOT NULL,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_producto_credito),
  UNIQUE KEY uq_producto_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS solicitud_credito (
  id_solicitud_credito BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  numero_solicitud VARCHAR(40) NOT NULL,
  id_cliente BIGINT UNSIGNED NOT NULL,
  id_producto_credito BIGINT UNSIGNED NOT NULL,
  id_usuario_asesor BIGINT UNSIGNED NULL,
  monto_solicitado DECIMAL(15,2) NOT NULL,
  plazo_solicitado_meses INT UNSIGNED NOT NULL,
  finalidad_credito VARCHAR(255) NOT NULL,
  estado_solicitud VARCHAR(40) NOT NULL DEFAULT 'registrada',
  observaciones TEXT NULL,
  fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_solicitud_credito),
  UNIQUE KEY uq_solicitud_numero (numero_solicitud),
  KEY idx_solicitud_cliente (id_cliente),
  KEY idx_solicitud_estado (estado_solicitud),
  CONSTRAINT fk_solicitud_cliente
    FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente),
  CONSTRAINT fk_solicitud_producto
    FOREIGN KEY (id_producto_credito) REFERENCES producto_credito(id_producto_credito),
  CONSTRAINT fk_solicitud_asesor
    FOREIGN KEY (id_usuario_asesor) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS documento_solicitud (
  id_documento_solicitud BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  tipo_documento VARCHAR(80) NOT NULL,
  nombre_archivo VARCHAR(180) NOT NULL,
  ruta_archivo VARCHAR(500) NULL,
  estado_validacion VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  observaciones VARCHAR(500) NULL,
  fecha_carga DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_documento_solicitud),
  KEY idx_documento_solicitud (id_solicitud_credito),
  CONSTRAINT fk_documento_solicitud
    FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito(id_solicitud_credito)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS evaluacion_riesgo (
  id_evaluacion_riesgo BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  id_usuario_analista BIGINT UNSIGNED NOT NULL,
  ingresos_verificados DECIMAL(15,2) NOT NULL,
  egresos_verificados DECIMAL(15,2) NOT NULL,
  capacidad_pago DECIMAL(15,2) NOT NULL,
  nivel_endeudamiento DECIMAL(8,4) NOT NULL,
  puntaje_riesgo INT NOT NULL,
  nivel_riesgo VARCHAR(20) NOT NULL,
  resultado_evaluacion VARCHAR(40) NOT NULL,
  observaciones TEXT NULL,
  fecha_evaluacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_evaluacion_riesgo),
  UNIQUE KEY uq_evaluacion_solicitud (id_solicitud_credito),
  CONSTRAINT fk_evaluacion_solicitud
    FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito(id_solicitud_credito),
  CONSTRAINT fk_evaluacion_analista
    FOREIGN KEY (id_usuario_analista) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS decision_credito (
  id_decision_credito BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  id_usuario_aprobador BIGINT UNSIGNED NOT NULL,
  decision VARCHAR(40) NOT NULL,
  monto_aprobado DECIMAL(15,2) NULL,
  plazo_aprobado_meses INT UNSIGNED NULL,
  motivo TEXT NULL,
  fecha_decision DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id_decision_credito),
  UNIQUE KEY uq_decision_solicitud (id_solicitud_credito),
  CONSTRAINT fk_decision_solicitud
    FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito(id_solicitud_credito),
  CONSTRAINT fk_decision_usuario
    FOREIGN KEY (id_usuario_aprobador) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contrato (
  id_contrato BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_solicitud_credito BIGINT UNSIGNED NOT NULL,
  numero_contrato VARCHAR(50) NOT NULL,
  monto_contrato DECIMAL(15,2) NOT NULL,
  plazo_meses INT UNSIGNED NOT NULL,
  tasa_interes DECIMAL(8,6) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  estado_contrato VARCHAR(30) NOT NULL DEFAULT 'ACTIVO',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_contrato),
  UNIQUE KEY uq_contrato_solicitud (id_solicitud_credito),
  UNIQUE KEY uq_contrato_numero (numero_contrato),
  CONSTRAINT fk_contrato_solicitud
    FOREIGN KEY (id_solicitud_credito) REFERENCES solicitud_credito(id_solicitud_credito)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cuota (
  id_cuota BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_contrato BIGINT UNSIGNED NOT NULL,
  numero_cuota INT UNSIGNED NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  capital DECIMAL(15,2) NOT NULL,
  interes DECIMAL(15,2) NOT NULL,
  monto_cuota DECIMAL(15,2) NOT NULL,
  saldo_pendiente DECIMAL(15,2) NOT NULL,
  estado_cuota VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  fecha_pago DATETIME NULL,
  PRIMARY KEY (id_cuota),
  UNIQUE KEY uq_cuota_contrato_numero (id_contrato, numero_cuota),
  CONSTRAINT fk_cuota_contrato
    FOREIGN KEY (id_contrato) REFERENCES contrato(id_contrato)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pago (
  id_pago BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_contrato BIGINT UNSIGNED NOT NULL,
  referencia_pago VARCHAR(60) NOT NULL,
  monto_pago DECIMAL(15,2) NOT NULL,
  fecha_pago DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado_pago VARCHAR(30) NOT NULL DEFAULT 'APLICADO',
  PRIMARY KEY (id_pago),
  UNIQUE KEY uq_pago_referencia (referencia_pago),
  CONSTRAINT fk_pago_contrato
    FOREIGN KEY (id_contrato) REFERENCES contrato(id_contrato)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS aplicacion_pago (
  id_aplicacion_pago BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_pago BIGINT UNSIGNED NOT NULL,
  id_cuota BIGINT UNSIGNED NOT NULL,
  monto_aplicado DECIMAL(15,2) NOT NULL,
  fecha_aplicacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_aplicacion_pago),
  UNIQUE KEY uq_aplicacion_pago_cuota (id_pago, id_cuota),
  CONSTRAINT fk_aplicacion_pago_pago
    FOREIGN KEY (id_pago) REFERENCES pago(id_pago),
  CONSTRAINT fk_aplicacion_pago_cuota
    FOREIGN KEY (id_cuota) REFERENCES cuota(id_cuota)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cuenta_bancaria (
  id_cuenta BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_cliente BIGINT UNSIGNED NOT NULL,
  numero_cuenta VARCHAR(30) NOT NULL,
  tipo_cuenta VARCHAR(60) NOT NULL DEFAULT 'Cuenta de ahorros',
  saldo_disponible DECIMAL(15,2) NOT NULL DEFAULT 0,
  saldo_total DECIMAL(15,2) NOT NULL DEFAULT 0,
  estado_cuenta VARCHAR(30) NOT NULL DEFAULT 'ACTIVA',
  fecha_apertura DATE NOT NULL,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_cuenta),
  UNIQUE KEY uq_cuenta_numero (numero_cuenta),
  UNIQUE KEY uq_cuenta_cliente (id_cliente),
  CONSTRAINT fk_cuenta_cliente
    FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movimiento_cuenta (
  id_movimiento BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_cuenta BIGINT UNSIGNED NOT NULL,
  id_cuenta_destino BIGINT UNSIGNED NULL,
  naturaleza VARCHAR(10) NOT NULL,
  tipo_movimiento VARCHAR(40) NOT NULL,
  monto DECIMAL(15,2) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  referencia VARCHAR(60) NOT NULL,
  estado_movimiento VARCHAR(30) NOT NULL DEFAULT 'COMPLETADA',
  nivel_riesgo VARCHAR(20) NULL,
  fecha_movimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_movimiento),
  UNIQUE KEY uq_movimiento_referencia_cuenta (referencia, id_cuenta),
  KEY idx_movimiento_cuenta_fecha (id_cuenta, fecha_movimiento),
  CONSTRAINT fk_movimiento_cuenta
    FOREIGN KEY (id_cuenta) REFERENCES cuenta_bancaria(id_cuenta),
  CONSTRAINT fk_movimiento_destino
    FOREIGN KEY (id_cuenta_destino) REFERENCES cuenta_bancaria(id_cuenta)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS licencia_usuario (
  id_licencia BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NOT NULL,
  codigo_licencia VARCHAR(60) NOT NULL,
  tipo_licencia VARCHAR(60) NOT NULL,
  estado_licencia VARCHAR(30) NOT NULL DEFAULT 'ACTIVA',
  fecha_inicio DATE NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  observaciones VARCHAR(500) NULL,
  PRIMARY KEY (id_licencia),
  UNIQUE KEY uq_licencia_usuario (id_usuario),
  UNIQUE KEY uq_licencia_codigo (codigo_licencia),
  CONSTRAINT fk_licencia_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS documento_usuario (
  id_documento_usuario BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NOT NULL,
  id_cliente BIGINT UNSIGNED NULL,
  categoria VARCHAR(60) NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  descripcion VARCHAR(500) NULL,
  estado_validacion VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  imagen_referencia_url VARCHAR(500) NULL,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_documento_usuario),
  KEY idx_documento_usuario_usuario (id_usuario),
  KEY idx_documento_usuario_cliente (id_cliente),
  CONSTRAINT fk_documento_usuario_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
  CONSTRAINT fk_documento_usuario_cliente
    FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS solicitud_soporte (
  id_solicitud_soporte BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NOT NULL,
  asunto VARCHAR(150) NOT NULL,
  mensaje TEXT NOT NULL,
  estado_soporte VARCHAR(30) NOT NULL DEFAULT 'ABIERTA',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_solicitud_soporte),
  CONSTRAINT fk_soporte_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS auditoria_operacion (
  id_auditoria BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario BIGINT UNSIGNED NULL,
  accion VARCHAR(80) NOT NULL,
  entidad VARCHAR(80) NOT NULL,
  id_entidad BIGINT UNSIGNED NULL,
  detalle JSON NULL,
  ip_origen VARCHAR(80) NULL,
  fecha_evento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_auditoria),
  KEY idx_auditoria_fecha (fecha_evento),
  CONSTRAINT fk_auditoria_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;
