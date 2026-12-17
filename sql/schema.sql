-- CARMOI: tablas (SQLite)

CREATE TABLE conductores (
  movil               INTEGER PRIMARY KEY,
  nombre              TEXT    NOT NULL,
  destacado           INTEGER NOT NULL DEFAULT 0,   -- 0 o 1
  posicion            INTEGER,                      -- NULL = fuera de turno
  -- Persona
  rut                 TEXT NOT NULL DEFAULT '',
  telefono            TEXT NOT NULL DEFAULT '',
  email               TEXT NOT NULL DEFAULT '',
  licencia            TEXT NOT NULL DEFAULT '',
  vencimientoLicencia TEXT NOT NULL DEFAULT '',     -- AAAA-MM-DD
  -- Auto
  patente             TEXT NOT NULL DEFAULT '',
  marca               TEXT NOT NULL DEFAULT '',
  modelo              TEXT NOT NULL DEFAULT '',
  anio                TEXT NOT NULL DEFAULT '',
  color               TEXT NOT NULL DEFAULT ''
);

CREATE TABLE usuarios (
  usuario TEXT PRIMARY KEY,
  clave   TEXT NOT NULL                             -- "sal:hash" (scrypt)
);

CREATE TABLE ajustes (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);
