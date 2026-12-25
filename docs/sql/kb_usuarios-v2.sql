-- Base de usuarios de la KB (kb-mcp), version 2 del esquema.
-- Probado para MySQL 5.7.27 (minimo 5.7.8 por el tipo JSON). InnoDB, utf8mb4.
-- Se puede volver a correr: no borra ni pisa nada que ya exista.
-- El usuario de aplicacion (kb_app) se crea en un segundo paso, cuando se sepa
-- la IP del servidor de la KB.
-- Pasar de la version 1 a la 2 es correr este mismo script sobre la base: solo
-- agrega la tabla usuario_datos (SC-2026-049) y registra la version 2.

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE DATABASE IF NOT EXISTS kb_usuarios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kb_usuarios;

CREATE TABLE IF NOT EXISTS esquema (
  version INT UNSIGNED NOT NULL PRIMARY KEY,
  aplicado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO esquema (version) VALUES (2);

CREATE TABLE IF NOT EXISTS rol (
  codigo VARCHAR(16) NOT NULL PRIMARY KEY,
  nivel TINYINT UNSIGNED NOT NULL,
  descripcion VARCHAR(120) NOT NULL,
  UNIQUE KEY uq_rol_nivel (nivel)
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO rol (codigo, nivel, descripcion) VALUES
  ('lector', 1, 'Consulta'),
  ('contribuidor', 2, 'Consulta y registra'),
  ('revisor', 3, 'Verifica y aprueba propuestas'),
  ('admin', 4, 'Administra usuarios, proyectos y documentos');

CREATE TABLE IF NOT EXISTS usuario (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre_usuario VARCHAR(64) NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  rol VARCHAR(16) NOT NULL,
  tipo_cuenta ENUM('persona','servicio') NOT NULL DEFAULT 'persona',
  todos_los_proyectos TINYINT(1) NOT NULL DEFAULT 0,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  revocado_en DATETIME(3) NULL,
  UNIQUE KEY uq_usuario_nombre (nombre_usuario),
  UNIQUE KEY uq_usuario_email (email),
  CONSTRAINT fk_usuario_rol FOREIGN KEY (rol) REFERENCES rol(codigo)
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 1:1 (SC-2026-049): lo que el administrador sabe de una persona. Telefono, cargo y
-- area son datos personales que solo ve un administrador; se borran con la cuenta.
-- fin_acceso: el ultimo dia que trabaja quien no es personal de la empresa; su token
-- nunca vence despues de ese dia.
CREATE TABLE IF NOT EXISTS usuario_datos (
  usuario_id INT UNSIGNED NOT NULL PRIMARY KEY,
  cargo VARCHAR(80) NULL,
  area VARCHAR(60) NULL,
  telefono VARCHAR(20) NULL,
  responsable VARCHAR(64) NULL,
  vinculo ENUM('interno','proveedor','temporal') NOT NULL DEFAULT 'interno',
  fin_acceso DATE NULL,
  CONSTRAINT fk_datos_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- N:M; proyecto_codigo es el codigo PRY del vault (ERP, MV3...). rol NULL: reservado.
CREATE TABLE IF NOT EXISTS usuario_proyecto (
  usuario_id INT UNSIGNED NOT NULL,
  proyecto_codigo VARCHAR(8) NOT NULL,
  rol VARCHAR(16) NULL,
  PRIMARY KEY (usuario_id, proyecto_codigo),
  CONSTRAINT fk_up_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
  CONSTRAINT fk_up_rol FOREIGN KEY (rol) REFERENCES rol(codigo)
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS credencial_contrasena (
  usuario_id INT UNSIGNED NOT NULL PRIMARY KEY,
  algoritmo VARCHAR(16) NOT NULL DEFAULT 'scrypt',
  parametros JSON NOT NULL,
  sal VARBINARY(32) NOT NULL,
  hash VARBINARY(64) NOT NULL,
  creada_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  debe_cambiar TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_cred_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Impide reusar las ultimas contrasenas.
CREATE TABLE IF NOT EXISTS contrasena_historial (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  algoritmo VARCHAR(16) NOT NULL,
  parametros JSON NOT NULL,
  sal VARBINARY(32) NOT NULL,
  hash VARBINARY(64) NOT NULL,
  creada_en DATETIME(3) NOT NULL,
  KEY ix_hist_usuario (usuario_id),
  CONSTRAINT fk_hist_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TOTP; el secreto va cifrado con la clave del servidor de la KB (no esta en esta base).
CREATE TABLE IF NOT EXISTS segundo_factor (
  usuario_id INT UNSIGNED NOT NULL PRIMARY KEY,
  secreto_cifrado VARBINARY(64) NOT NULL,
  iv VARBINARY(12) NOT NULL,
  etiqueta VARBINARY(16) NOT NULL,
  algoritmo ENUM('SHA1','SHA256') NOT NULL DEFAULT 'SHA1',
  digitos TINYINT UNSIGNED NOT NULL DEFAULT 6,
  periodo SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  confirmado_en DATETIME(3) NULL,
  ultimo_paso_usado BIGINT UNSIGNED NULL,
  CONSTRAINT fk_2fa_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS codigo_respaldo (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  hash VARBINARY(32) NOT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  usado_en DATETIME(3) NULL,
  UNIQUE KEY uq_respaldo_hash (hash),
  KEY ix_respaldo_usuario (usuario_id),
  CONSTRAINT fk_respaldo_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Clientes OAuth (Claude Code y similares).
CREATE TABLE IF NOT EXISTS cliente_oauth (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  origen ENUM('dinamico','manual') NOT NULL,
  metadatos JSON NOT NULL,
  registrado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ultimo_uso_en DATETIME(3) NULL
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cliente_redireccion (
  cliente_id VARCHAR(64) NOT NULL,
  uri VARCHAR(512) NOT NULL,
  PRIMARY KEY (cliente_id, uri),
  CONSTRAINT fk_redir_cliente FOREIGN KEY (cliente_id) REFERENCES cliente_oauth(id) ON DELETE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Una solicitud de autorizacion OAuth (PKCE); vive 10 minutos.
CREATE TABLE IF NOT EXISTS autorizacion (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  cliente_id VARCHAR(64) NOT NULL,
  redirect_uri VARCHAR(512) NOT NULL,
  state VARCHAR(512) NULL,
  code_challenge VARCHAR(128) NOT NULL,
  recurso VARCHAR(255) NOT NULL,
  alcance VARCHAR(255) NOT NULL DEFAULT '',
  creada_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expira_en DATETIME(3) NOT NULL,
  usuario_id INT UNSIGNED NULL,
  codigo_hash VARBINARY(32) NULL,
  emitido_en DATETIME(3) NULL,
  usado_en DATETIME(3) NULL,
  UNIQUE KEY uq_autorizacion_codigo (codigo_hash),
  KEY ix_autorizacion_expira (expira_en),
  CONSTRAINT fk_aut_cliente FOREIGN KEY (cliente_id) REFERENCES cliente_oauth(id) ON DELETE CASCADE,
  CONSTRAINT fk_aut_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Solo hashes. personal=kb_, acceso=kba_, refresco=kbr_, panel=kbp_.
CREATE TABLE IF NOT EXISTS token (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  tipo ENUM('personal','acceso','refresco','panel','desafio') NOT NULL,
  hash VARBINARY(32) NOT NULL,
  cliente_id VARCHAR(64) NULL,
  recurso VARCHAR(255) NULL,
  alcance VARCHAR(255) NOT NULL DEFAULT '',
  familia VARCHAR(64) NULL,
  reemplaza_a BIGINT UNSIGNED NULL,
  autorizacion_id VARCHAR(64) NULL,
  emitido_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expira_en DATETIME(3) NOT NULL,
  ultimo_uso_en DATETIME(3) NULL,
  revocado_en DATETIME(3) NULL,
  direccion VARCHAR(45) NULL,
  UNIQUE KEY uq_token_hash (hash),
  KEY ix_token_usuario_tipo (usuario_id, tipo),
  KEY ix_token_familia (familia),
  KEY ix_token_expira (expira_en),
  CONSTRAINT fk_token_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
  CONSTRAINT fk_token_cliente FOREIGN KEY (cliente_id) REFERENCES cliente_oauth(id) ON DELETE SET NULL,
  CONSTRAINT fk_token_reemplaza FOREIGN KEY (reemplaza_a) REFERENCES token(id) ON DELETE SET NULL,
  CONSTRAINT fk_token_autorizacion FOREIGN KEY (autorizacion_id) REFERENCES autorizacion(id) ON DELETE SET NULL
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Base del bloqueo progresivo; registra tambien nombres que no existen.
CREATE TABLE IF NOT EXISTS intento_acceso (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre_usuario VARCHAR(64) NOT NULL,
  direccion VARCHAR(45) NOT NULL,
  canal ENUM('panel','oauth','cuenta') NOT NULL,
  factor ENUM('contrasena','totp','respaldo','restablecimiento') NOT NULL,
  exito TINYINT(1) NOT NULL,
  en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY ix_intento_usuario_en (nombre_usuario, en),
  KEY ix_intento_direccion_en (direccion, en)
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Enlace de un solo uso que emite un administrador.
CREATE TABLE IF NOT EXISTS restablecimiento (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  hash VARBINARY(32) NOT NULL,
  emitido_por INT UNSIGNED NOT NULL,
  reinicia_segundo_factor TINYINT(1) NOT NULL DEFAULT 0,
  emitido_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expira_en DATETIME(3) NOT NULL,
  usado_en DATETIME(3) NULL,
  UNIQUE KEY uq_restablecimiento_hash (hash),
  CONSTRAINT fk_rest_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
  CONSTRAINT fk_rest_emisor FOREIGN KEY (emitido_por) REFERENCES usuario(id)
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Vista por cuenta; el registro inalterable sigue siendo la auditoria JSONL del servidor.
CREATE TABLE IF NOT EXISTS evento_cuenta (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  actor_id INT UNSIGNED NULL,
  tipo VARCHAR(40) NOT NULL,
  detalle JSON NULL,
  direccion VARCHAR(45) NULL,
  en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY ix_evento_usuario_en (usuario_id, en),
  CONSTRAINT fk_evento_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE SET NULL,
  CONSTRAINT fk_evento_actor FOREIGN KEY (actor_id) REFERENCES usuario(id) ON DELETE SET NULL
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Comprobacion: debe mostrar 16 tablas y la version 2.
SELECT COUNT(*) AS tablas FROM information_schema.tables WHERE table_schema = 'kb_usuarios';
SELECT version, aplicado_en FROM esquema;
