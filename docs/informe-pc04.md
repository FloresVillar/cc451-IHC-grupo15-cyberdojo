# CyberDojo: concientización en ciberseguridad

### Informe de avance – Práctica Calificada 04 (prototipo funcional al 100 % y rediseño UI/UX)

CC451 Interacción Humano Computador · UNI 2026-2 · Tema 25 · Grupo 15 · **Versión 0.4**

---

## 1. Resumen

La versión 0.4 completa el prototipo funcional y rediseña toda la interfaz de la PWA, a pedido del profesor, para que se vea y se use como un producto terminado. El rediseño es solo de presentación: no cambia la lógica de negocio, el API ni los datos, y las 16 pantallas (P01–P16) conservan todas sus funciones.

| Criterio de la PC04 | Evidencia |
| --- | --- |
| 1. Reporte del avance parte 03 | [Informe PC03](informe-pc03.md) con evidencia por módulo y [matriz de trazabilidad](05-matriz-trazabilidad.md); capturas nuevas en [`img/pc04/`](img/pc04/) |
| 2. Prototipo funcional al 100 % | 16 de 16 pantallas programadas y conectadas al API (sección 4); las 6 capacidades obligatorias funcionando (sección 2); código completo en el repositorio |
| 3. Sustentación (video) | [Guion del video](guion-video.md) y [guion parte 2](guion-video-parte2-esau.md) |
| 5. Calidad de entregables y código | 26 pruebas automáticas + 32 verificaciones de UI por clic real en móvil y escritorio, sin errores de JavaScript ni desbordes (sección 6) |

## 2. Requerimientos comunes del curso

| Requisito | Dónde se ve en v0.4 |
| --- | --- |
| Interfaces de voz | Llamada de vishing con TTS + STT e indicador de micrófono (P08), sensei por voz con micrófono en la barra de escritura (P16), comandos de voz desde cualquier pantalla (botón flotante o tecla **V**). |
| LLM con capa de abstracción | `src/llm/`: gateway con 5 proveedores intercambiables por `.env`. En la UI: combate generado por IA (P05), borradores para el administrador (P15), respuestas del sensei con su origen (P16). |
| PWA | Manifest, íconos y service worker (`cyberdojo-v0.4.0`). En v0.4 la orientación pasa a `any` para usarla en laptop, tablet y celular. |
| Personalización continua | Perfil persistente: nivel, acierto por táctica, ritmo, preferencias y emociones. Se ve en el dojo (P05), en progreso (P10) y en ajustes (P14). |
| Multiusuario | Salas con código y QR, presencia en vivo, torneos con marcador en tiempo real (SSE) y tablero de cinturones (P11–P13). |
| Diseño emocional (Norman) | Ver sección 3.5. |
| Entrega | [README](../README.md), [arquitectura C4](arquitectura-c4.md), [guía de instalación](instalacion.md), datos simulados en `data/`. |
| Licencia | [`LICENSE`](../LICENSE) MIT. |

## 3. Rediseño de la interfaz

### 3.1 Antes y después

| v0.3 | v0.4 |
| --- | --- |
| ![Dojo v0.3 en escritorio](img/pc04/antes-escritorio-P05.png) | ![Dojo v0.4 en escritorio](img/pc04/escritorio-P05.png) |
| ![Combate v0.3 en móvil](img/pc04/antes-movil-P07.png) | ![Combate v0.4 en móvil](img/pc04/movil-P07.png) |

En v0.3 la app era un marco de celular de 400 px en el centro de la pantalla, así que en una laptop se desperdiciaba la mayor parte del espacio. Además, los íconos eran emojis, que cambian de aspecto según el sistema operativo.

### 3.2 Sistema de diseño

La identidad del dojo se mantiene (tinta, bermellón y papel cálido), pero ahora se aplica con reglas en lugar de valores sueltos. Todo está en [`app/css/estilos.css`](../app/css/estilos.css), ordenado en tokens, base, layout, componentes, pantallas, voz y responsive.

- **Color.** Neutros cálidos para fondo y superficies, bermellón `#c2412d` solo para la acción principal y el estado activo, y colores semánticos con fondo y borde propios: éxito, advertencia, error, información e IA (violeta, para distinguir siempre lo generado por el LLM).
- **Tipografía.** Escala de 12 a 48 px con pesos 500/600/650/700, interlineado de 1.5 y cifras tabulares en puntajes y relojes. La escala usa `rem`, así que el ajuste de tamaño de letra (A, A+, A++) agranda toda la interfaz y no solo el texto.
- **Forma.** Radios de 8, 12, 16 y 20 px y tres niveles de sombra suave.
- **Íconos.** [`app/js/ui.js`](../app/js/ui.js) define 67 íconos SVG de trazo (mismo grosor y color que el texto), las caras del check-in emocional, el cinturón dibujado con el color de cada nivel y el logo. No queda ningún emoji como ícono de interfaz. Los emojis que siguen apareciendo son parte del contenido de un mensaje simulado, no de la interfaz.

### 3.3 Estructura y navegación

- **Responsive real.** En celular la navegación va en una barra inferior con 5 destinos. Desde 900 px pasa a una barra lateral con la marca, los destinos, el atajo de voz y el acceso de administración. El contenido usa un ancho legible (560, 880 o 1120 px según la pantalla) y grillas de 2 a 4 columnas.
- **Modo enfoque.** El alta, el combate, la llamada, el debrief, el torneo y el panel admin no muestran la navegación, para que la persona se concentre en una sola tarea.
- **Alta en pasos.** P02 → P03 → P04 llevan un indicador de pasos (Ingreso, Tu perfil, Calibración).
- **Jerarquía en el dojo.** P05 muestra el saludo del sensei, luego el combate sugerido como tarjeta destacada junto al cinturón, y después tres accesos secundarios (combate con IA, camino y salas).
- **Barra superior constante.** Volver, título con el ícono del canal, código de pantalla (para la trazabilidad) y usuario activo.

### 3.4 Componentes y estados

| Estado | Cómo se ve |
| --- | --- |
| Hover | Cambio de fondo o borde y elevación leve en tarjetas y filas |
| Focus | Contorno azul de 2 px visible solo con teclado (`:focus-visible`), también en los interruptores y opciones personalizadas |
| Active | Botones que se hunden 1 px; botones redondos que se escalan al 94–96 % |
| Disabled | Opacidad al 50 %, cursor bloqueado y texto que explica la causa (por ejemplo "Necesita conexión con el servidor") |
| Loading | Spinner dentro del botón al ingresar o generar con IA, esqueletos al cargar las salas, mensaje "Pensando…" en el chat |
| Error | Bloque de error con fondo rojo suave en formularios, toasts con ícono de advertencia, estado vacío ilustrado sin conexión |
| Éxito | Toasts con ícono de check, resultado verde en el debrief, confirmación tras registrar una emoción |

Otros componentes nuevos:

- Interruptores accesibles: siguen siendo checkbox nativos con `role="switch"`.
- Selección de rol en tarjetas con ícono.
- Controles segmentados y pestañas.
- Pastillas de estado: Superado, Por repetir, Pendiente.
- Ranking con medallas 1, 2 y 3.
- Tarjetas de estadísticas.
- Estados vacíos con ícono y texto que dice qué hacer.
- Diálogo modal que se cierra con Escape o con un clic fuera.

### 3.5 Diseño emocional (Norman)

- **Visceral.** Sensei ilustrado, cinturón dibujado que aparece con animación al subir de nivel, anillos animados en la llamada entrante y caras SVG en el check-in, iguales en todos los dispositivos.
- **Conductual.** Respuesta inmediata en cada acción: inspeccionar el remitente lo marca como "Revisado", las señales detectadas se marcan con un sello verde y la barra de acciones del combate queda fija abajo. Los sonidos y la vibración siguen igual que en v0.3.
- **Reflexivo.** Camino de cinturones con los 7 niveles, diario del guardián, logros y estadísticas personales. El tablero aclara que nunca muestra errores.

Las opciones de riesgo del combate ("Responder / abrir", "Es legítimo") tienen el mismo estilo neutro que "Verificar", para que el diseño no delate la respuesta correcta.

### 3.6 Accesibilidad

- Se mantienen los roles ARIA, las regiones `aria-live`, el foco al título en cada cambio de pantalla y `prefers-reduced-motion`.
- Se agregan `aria-current="step"` en los pasos, `role="tablist"` en las pestañas, `aria-label` en los indicadores de dificultad y de presencia, y etiquetas visibles bajo los botones de la llamada (Rechazar, Contestar, Hablar, Repetir, Colgar).
- Los objetivos táctiles miden 40 px o más.
- La vista de impresión (exportar progreso o métricas en PDF) oculta la navegación y los controles.

## 4. Pantallas

| Pantalla | Escritorio / tablet | Celular |
| --- | --- | --- |
| P01 Bienvenida | ![](img/pc04/escritorio-P01.png) | — |
| P02–P04 Alta | ![](img/pc04/tablet-P03.png) | ![](img/pc04/movil-P02.png) |
| P05 Dojo y check-in | ![](img/pc04/escritorio-P05.png) | ![](img/pc04/movil-checkin.png) |
| P07 Combate | ![](img/pc04/escritorio-P07.png) | ![](img/pc04/movil-P07.png) |
| P08 Llamada | — | ![](img/pc04/movil-P08-llamada.png) |
| P09 Debrief | ![](img/pc04/escritorio-P09.png) | ![](img/pc04/movil-P09.png) |
| P10 Progreso | ![](img/pc04/escritorio-P10.png) | — |
| P11 Salas | ![](img/pc04/escritorio-P11.png) | ![](img/pc04/tablet-P11.png) |
| P12 Torneo | ![](img/pc04/escritorio-P12.png) | — |
| P14 Ajustes | ![](img/pc04/escritorio-P14.png) | — |
| P15 Administrador | ![](img/pc04/escritorio-P15.png) | — |
| P16 Sensei por voz | ![](img/pc04/escritorio-P16.png) | ![](img/pc04/movil-P16.png) |

El resto de las capturas (P04, P06, P08 entrante, P13 y versiones de tablet) está en [`img/pc04/`](img/pc04/).

## 5. Archivos modificados

| Archivo | Cambio |
| --- | --- |
| `app/css/estilos.css` | Reescrito: sistema de diseño, layout responsive, componentes y estados |
| `app/js/ui.js` | Nuevo: íconos SVG, caras de emociones, cinturón y logo |
| `app/js/app.js` | Nuevas plantillas de las 16 pantallas; misma lógica, mismos identificadores y mismas acciones |
| `app/index.html` | Barra de demo rediseñada, botón de voz con ícono SVG y carga de `ui.js` |
| `app/js/voz.js`, `app/js/reglas.js` | Textos de estado y logros sin emojis (el indicador de color lo dibuja el CSS) |
| `app/sw.js`, `app/manifest.webmanifest` | Caché `v0.4.0` con `ui.js`, orientación `any` y colores nuevos |

## 6. Verificación

1. **Pruebas automáticas** (`npm test`): 26 de 26 correctas.
2. **Prueba funcional por clic real** en Chrome a 390×900 y 1440×900: 32 verificaciones correctas en cada tamaño y ningún error de JavaScript. Recorre ingreso, usuarios de prueba, check-in con caras, camino, combate (inspeccionar, pista, confirmación de acción riesgosa, reportar), debrief y emoción posterior, sensei por texto, interruptores y tamaño de letra, salas (código inválido, QR), tablero, llamada (contestar y respuesta segura), panel admin (3 pestañas y creación de torneo), ficha de cuenta y cierre del modal con Escape.
3. **Revisión visual y de desbordes** de las 21 vistas en 390, 820 y 1440 px de ancho, con detección automática de elementos que se salen de la pantalla. Se corrigieron 4 casos en celular (historial, grilla de roles y pestañas del panel) hasta llegar a cero.

## 7. Pendiente para la entrega final

- Pruebas con usuarios reales (SUS y tareas cronometradas) sobre la interfaz v0.4.
- Persistencia en PostgreSQL. La versión publicada en Render con HTTPS ([guía de despliegue](despliegue.md)) usa el plan gratuito, que borra los datos en cada reinicio y vuelve a los datos simulados.
