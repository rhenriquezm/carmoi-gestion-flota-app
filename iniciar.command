#!/bin/bash
# Inicia CARMOI con la versión de Node del proyecto (doble clic en Finder o ./iniciar.command)
cd "$(dirname "$0")" || exit 1
source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" || { echo "No se encontró nvm."; exit 1; }
nvm use || exit 1
# Sin npm: se usa directamente el Node elegido
exec "$(nvm which current)" --env-file-if-exists=.env src/server.js
