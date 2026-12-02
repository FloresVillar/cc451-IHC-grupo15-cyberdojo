# Despliegue en producción (Render)

CyberDojo se publica en [Render](https://render.com) como un servicio web de Node.js. Render da HTTPS automático, que es necesario para usar el micrófono desde el celular, y vuelve a desplegar la app cada vez que cambia la rama `main`.

La configuración está en [`render.yaml`](../render.yaml) (Blueprint de Render). No hace falta Docker ni ningún paso de compilación.

## Antes de empezar

- La versión a publicar tiene que estar en `main`. El flujo es: PR de la rama de trabajo a `dev`, luego PR de `dev` a `main`.
- Necesitas una cuenta en Render (gratis, se puede crear con la cuenta de GitHub).
- Necesitas la API key de Groq que usa el grupo (la misma del `.env` local). Nunca se sube al repositorio.

## Pasos

1. Entra a <https://dashboard.render.com> e inicia sesión con GitHub.
2. Haz clic en **New → Blueprint**.
3. Conecta el repositorio `FloresVillar/cc451-IHC-grupo15-cyberdojo`. Si no aparece en la lista, haz clic en **Configure account** y dale acceso a Render. Esto lo tiene que hacer alguien con permisos de administrador en el repositorio (el dueño, Esau).
4. Render lee `render.yaml` y muestra el servicio `cyberdojo`. Te pide un solo valor: **GROQ_API_KEY**. Pega la clave y haz clic en **Apply**.
5. Espera a que el despliegue termine (2 o 3 minutos). En los logs debe aparecer:

   ```
   CyberDojo v0.4.0 listo
   LLM: groq · modelo openai/gpt-oss-120b
   ```

6. Abre la URL que muestra Render (por ejemplo `https://cyberdojo-xxxx.onrender.com`). La raíz redirige a `/app/`.

### Si no tienes permisos de administrador en el repositorio

Como el repositorio es público, también se puede usar **New → Web Service → Public Git Repository** con la URL del repositorio y estos valores:

| Campo | Valor |
| --- | --- |
| Branch | `main` |
| Runtime | Node |
| Build command | `npm ci` |
| Start command | `npm start` |
| Instance type | Free |
| Health check path | `/api/salud` |

En **Environment** agrega las mismas variables de `render.yaml`: `NODE_VERSION=22`, `TRUST_PROXY=1`, `DEMO=1`, `ORG_CODE=KALLPA`, `LLM_PROVIDER=groq`, `LLM_MODEL=openai/gpt-oss-120b`, `LLM_TIMEOUT_MS=20000`, `GROQ_API_KEY` y un `JWT_SECRET` largo y aleatorio. Con esta opción, los cambios en `main` se publican con **Manual Deploy → Deploy latest commit**.

## Variables de entorno

| Variable | Valor en producción | Para qué sirve |
| --- | --- | --- |
| `PORT` | La pone Render | El servidor escucha en el puerto que asigna la plataforma |
| `TRUST_PROXY` | `1` | Render está detrás de un proxy: el límite de solicitudes se calcula con la IP real de cada persona y no con la del proxy |
| `JWT_SECRET` | Generado por Render | Firma las sesiones; si cambia, todos deben volver a ingresar |
| `DEMO` | `1` | El torneo de ejemplo arranca solo y los otros equipos suman puntos simulados |
| `ORG_CODE` | `KALLPA` | Código de organización que se pide al ingresar |
| `LLM_PROVIDER`, `LLM_MODEL`, `GROQ_API_KEY` | Groq | Proveedor del LLM; sin clave la app sigue funcionando con el banco de escenarios |

## Verificación después de desplegar

1. `https://<tu-url>/api/salud` responde `"ok":true`, `"version":"0.4.0"` y el proveedor `groq`.
2. Ingresar con `rosa.quispe@kallpa.test` y código `KALLPA`, jugar un combate y ver el debrief.
3. En P05, **Combate nuevo generado por IA** crea un escenario (prueba el LLM).
4. Desde un celular con datos móviles, abrir la URL, aceptar el permiso del micrófono y contestar una llamada en P08 (prueba HTTPS y voz).
5. Abrir la app en dos dispositivos, entrar a la misma sala y comprobar que el marcador del torneo se actualiza en ambos (prueba SSE).
6. En Chrome o Edge, instalar la PWA desde el ícono de la barra de direcciones.

## Limitaciones del plan gratuito

- **Se duerme sin uso.** Después de 15 minutos sin visitas el servicio se apaga y la siguiente visita tarda cerca de un minuto en responder. Antes de una presentación, abre la URL un par de minutos antes.
- **Los datos no son permanentes.** El disco se borra en cada despliegue o reinicio, y la app vuelve a los datos simulados de `data/`. Para la demo es una ventaja, porque siempre empieza limpia. Para guardar datos reales hace falta la migración a PostgreSQL prevista para la entrega final.
- El servidor es una sola instancia, que es lo que necesita el tiempo real por SSE.

## Actualizar la versión publicada

Cada merge a `main` dispara un nuevo despliegue automático. Para volver a una versión anterior, en Render entra a **Events**, elige un despliegue previo y haz clic en **Rollback**.
