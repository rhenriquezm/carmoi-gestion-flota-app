# CARMOI · Turnos de taxis

Tablero de posiciones y administración de turnos.

**Stack:** Node.js 24 (`node:http` y `node:sqlite`), HTML, CSS y módulos ES en el navegador. Sin dependencias de ejecución ni compilación.

## Puesta en marcha

```bash
nvm use                  # Node 24 (la primera vez: nvm install)
npm install              # herramientas de desarrollo
npm run usuario -- admin # crea el usuario o cambia su contraseña
npm start
```

En macOS también puedes abrir `iniciar.command`, que elige Node 24 solo (útil si la terminal usa otra versión).

- Tablero público: http://localhost:3000/
- Administración: http://localhost:3000/admin.html

> Los scripts usan el mismo Node con el que se ejecuta `npm` (`$npm_node_execpath`), porque un paquete `node` instalado en una carpeta superior tendría prioridad. Esta sintaxis es para macOS y Linux.

## Comandos

| Comando          | Qué hace                               |
| ---------------- | -------------------------------------- |
| `npm start`      | Inicia el servidor                     |
| `npm run dev`    | Inicia y reinicia al cambiar el código |
| `npm test`       | Ejecuta las pruebas                    |
| `npm run lint`   | Revisa el código con ESLint            |
| `npm run format` | Da formato con Prettier                |
| `npm run check`  | Lint, formato y pruebas                |

## Estructura

```
src/
  server.js      Punto de entrada
  app.js         Arma el servidor
  config.js      Configuración
  dominio/       Reglas de turnos (sin HTTP ni base de datos)
  datos/         SQLite: apertura y consultas
  seguridad/     Contraseñas, sesiones y límite de intentos
  web/           Rutas, respuestas, archivos y eventos en vivo
public/          Tablero, ingreso, estilos, imágenes y JavaScript del navegador
views/           Administración (solo con sesión)
sql/             schema.sql (tablas) y seed.sql (datos de ejemplo)
scripts/         Tareas de consola
test/            Pruebas
data/            Base de datos (no se versiona)
```

## Configuración

Copia `.env.example` como `.env`. Variables: `PORT`, `HOST` y `DB`.

## Base de datos

Todo queda en `data/carmoi.db`; para respaldar, detén el servidor y copia ese archivo. Si no existe, se crea con `sql/schema.sql` y `sql/seed.sql`.

`data/respaldo/posiciones.json` es el formato anterior; ya no se usa.

## Seguridad

- Contraseñas con hash `scrypt` y sal; mínimo 10 caracteres.
- Cookie de sesión `HttpOnly` y `SameSite=Strict`, por 12 horas. Reiniciar el servidor o cambiar la contraseña la cierra.
- 5 intentos fallidos bloquean el ingreso desde esa dirección por 15 minutos.
- El tablero público muestra nombre y auto, sin RUT, teléfono, correo ni licencia.

El servidor solo escucha en este computador. Antes de abrirlo a una red (`HOST=0.0.0.0`), ponlo detrás de HTTPS. Detrás de un proxy, el límite de intentos se comparte entre todos.

## API

| Método y ruta               | Sesión | Descripción                       |
| --------------------------- | ------ | --------------------------------- |
| `GET /api/posiciones`       | No     | Cola y conductores, vista pública |
| `GET /api/eventos`          | No     | Avisos de cambios en vivo         |
| `POST /api/ingresar`        | No     | `{ usuario, contrasena }`         |
| `POST /api/salir`           | No     | `{}`                              |
| `GET /api/admin/posiciones` | Sí     | Datos completos                   |
| `POST /api/acciones`        | Sí     | `{ accion, movil, ... }`          |

Acciones: `tomar`, `despachar`, `mover` (con `posicion`), `salir`, `destacar`, `registrar` (con `nombre`), `editar` (con `nombre`, `persona` y `auto`) y `eliminar`.
