// Archivo de arranque para cPanel (Passenger), que carga con require().
// El proyecto es ESM, así que se importa el servidor dinámicamente.
import('./src/server.js').catch((error) => {
  console.error(error);
  process.exit(1);
});
