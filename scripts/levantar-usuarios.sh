#!/bin/bash
# Levanta lo necesario para que usuarios evalúen la app:
#   1) el servidor de CyberDojo con una base de datos temporal NUEVA (no toca data/runtime/db.json),
#   2) un navegador por usuario (scripts/usuario-simulado.mjs), cada uno en su puerto: 9101, 9102, ...
# Uso:  scripts/levantar-usuarios.sh [N]      (N = cantidad de usuarios, por defecto 2)
#       scripts/levantar-usuarios.sh parar     (cierra los navegadores y el servidor)
# Variables: PUERTO_APP (8098), PLAYWRIGHT_DIR, CHROME_PATH, VIDEO=1 (graba cada sesión en usuarios/USUARIO-N/sesion.webm). Los registros de arranque quedan en la carpeta temporal del sistema.
cd "$(dirname "$0")/.." || exit 1
TMP="${TMPDIR:-/tmp}"; PUERTO_APP="${PUERTO_APP:-8098}"; DB="$TMP/cyberdojo_usuarios.json"

parar() {
  for p in /proc/[0-9]*; do
    if tr '\0' ' ' < "$p/cmdline" 2>/dev/null | grep -qE 'usuario-simulado\.mjs|cyberdojo_usuarios'; then kill "${p#/proc/}" 2>/dev/null; fi
  done
}
[ "$1" = "parar" ] && { parar; echo "usuarios y servidor detenidos"; exit 0; }

N="${1:-2}"
parar; sleep 1; rm -f "$DB"
PORT="$PUERTO_APP" DB_FILE="$DB" LLM_PROVIDER=mock setsid nohup node src/server/index.js > "$TMP/cyberdojo_usuarios_servidor.log" 2>&1 < /dev/null &
for _ in $(seq 1 50); do curl -s -o /dev/null "http://127.0.0.1:$PUERTO_APP/api/salud" && break; sleep 0.3; done
curl -s "http://127.0.0.1:$PUERTO_APP/api/salud" > /dev/null || { echo "el servidor no arrancó (ver $TMP/cyberdojo_usuarios_servidor.log)"; exit 1; }
for i in $(seq 1 "$N"); do
  setsid nohup node scripts/usuario-simulado.mjs --codigo "USUARIO-$i" --puerto "910$i" --base "http://127.0.0.1:$PUERTO_APP" ${VIDEO:+--video} > "$TMP/cyberdojo_usuario_$i.log" 2>&1 < /dev/null &
done
sleep 6
for i in $(seq 1 "$N"); do head -1 "$TMP/cyberdojo_usuario_$i.log"; done
echo "Servidor: http://127.0.0.1:$PUERTO_APP/app/  ·  al terminar las sesiones: node scripts/exportar-evaluacion.mjs --base http://127.0.0.1:$PUERTO_APP"
