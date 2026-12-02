# Guion de la exposición · PC04

CyberDojo v0.4 · Grupo 15 · Junior Ortega Turpo y Esau Flores Villar · Duración: 12 minutos.

La presentación tiene 16 diapositivas. El texto de cada parte también está en las notas del orador de cada diapositiva.

## Reparto

| Parte | Quién | Diapositivas | Tiempo |
| --- | --- | --- | --- |
| 1. Producto y rediseño UI/UX | Junior | 1–8 | 0:00–5:40 |
| 2. Voz, tecnologías, LLM, multiusuario y producción | Esau | 9–13 | 5:40–9:45 |
| 3. Mejoras, verificación y cierre | Junior, Esau, Junior | 14–16 | 9:45–12:00 |

## Preparación (15 minutos antes)

- Abrir la URL de producción en el navegador. El plan gratuito de Render se duerme y tarda cerca de un minuto en despertar.
- Tener dos ventanas listas para el multiusuario: una normal con Rosa (`rosa.quispe@kallpa.test`) y otra privada con Diego (`diego.ramirez@kallpa.test`). El código es `KALLPA`.
- En el celular, abrir la URL y aceptar el permiso del micrófono, por si hay tiempo para la demostración en vivo.
- Usar Edge: el reconocimiento de voz es más estable que en Chrome.

## Parte 1 · Junior

**1. Portada (0:00–0:30).** Buenos días. Somos el grupo 15 y presentamos CyberDojo, versión 0.4. Es una aplicación para que los empleados de una empresa practiquen cómo reconocer correos, mensajes y llamadas fraudulentas. En esta entrega completamos el prototipo al 100 % y, como pidió el profesor, rediseñamos toda la interfaz para que se vea como un producto terminado. Yo soy Junior Ortega y voy a presentar el producto y el rediseño. Mi compañero Esau Flores presentará la voz, la arquitectura, la IA, el modo multiusuario y la puesta en producción.

**2. El problema (0:30–1:15).** La mayoría de los incidentes no empiezan con un hackeo técnico. Empiezan con una persona que recibe un correo, un chat o una llamada y actúa con apuro. Las capacitaciones típicas son videos o cuestionarios que no se parecen a esa situación real. CyberDojo propone practicar en un entorno seguro, con combates cortos de mensajes y llamadas simuladas adaptados al rol de cada persona. Si te engañan, el sensei te explica cómo fue, sin culparte. Practicas aquí para no caer allá.

**3. Quién presenta (1:15–1:35).** Yo presento el producto y el rediseño de la interfaz, que fue mi trabajo en esta PC. Esau presenta la voz, a la que agregó el indicador del micrófono y los mensajes de error, y la parte técnica: servidor, inteligencia artificial, multiusuario y producción. Al final mostramos juntos qué mejoró respecto de la PC03 y cómo lo verificamos.

**4. Funcionalidades (1:35–2:30).** Son seis:

1. Combates de dos a cuatro minutos con correos, chats y SMS del rol de cada persona, con inspección de señales, pistas y un debrief al final.
2. Llamadas de vishing: el atacante habla y tú respondes con tu voz.
3. Un sensei al que le preguntas por texto o voz.
4. Progreso personal, con check-in emocional, nivel que se adapta, cinturones y logros.
5. Salas y torneos por equipos en tiempo real.
6. Un panel de administración con métricas anónimas y escenarios generados por IA que se aprueban antes de usarse.

Todo tiene alternativa sin voz y funciona sin conexión.

**5. Requerimientos comunes (2:30–3:15).** Cumplimos las seis capacidades que pide el curso:

- **Voz:** llamada, sensei y comandos de voz.
- **LLM con capa de abstracción:** un gateway que Esau explicará después.
- **PWA instalable** que funciona sin conexión.
- **Personalización continua:** la dificultad se adapta según el acierto en cada táctica.
- **Multiusuario** en tiempo real.
- **Diseño emocional** según los tres niveles de Norman.

Además entregamos README, arquitectura C4, guía de instalación, datos simulados y licencia MIT.

**6. Antes y después (3:15–4:00).** A la izquierda, la versión de la PC03: un marco de celular de 400 píxeles en el centro de la pantalla. En una laptop se desperdiciaba casi todo el espacio, y los íconos eran emojis que cambian según el sistema operativo. A la derecha, la versión 0.4: navegación lateral, el combate sugerido como tarjeta principal junto al cinturón y tres accesos secundarios. No cambiamos la lógica de negocio ni el API: las 16 pantallas conservan todas sus funciones.

**7. Sistema de diseño (4:00–4:50).** Cada color tiene una función. El bermellón se usa solo para la acción principal y el violeta siempre para lo que genera la IA; además hay colores para éxito, aviso, error e información. La tipografía usa una escala en rem, así que el ajuste de tamaño de letra agranda toda la interfaz. Creamos 67 íconos SVG para eliminar los emojis. Cada componente tiene todos sus estados: hover, foco con teclado, deshabilitado con motivo, cargando, error y éxito. Las opciones riesgosas del combate tienen el mismo estilo que "Verificar", para que el color no regale la respuesta.

**8. Responsive (4:50–5:40).** En celular la navegación va abajo, al alcance del pulgar. Desde 900 píxeles pasa a una barra lateral. En las tareas de una sola acción, como el combate, la llamada o el torneo, ocultamos la navegación para que la persona se concentre. Con esto termino mi parte y le paso la palabra a Esau.

## Parte 2 · Esau

**9. Interfaz de voz (5:40–6:40).** Al probar la voz de verdad, la persona no sabía si el micrófono la estaba escuchando ni qué hacer cuando fallaba. Por eso agregué un indicador con cuatro estados: apagado, la app está hablando, micrófono abierto y te estoy oyendo. Antes, cualquier error decía "no te escuché bien". Ahora hay siete mensajes que dicen qué hacer, por ejemplo: "el micrófono está bloqueado, toca el candado junto a la dirección y permítelo". Además, la frase se envía en cuanto termina, lo que ahorra uno o dos segundos por turno. Y la voz nunca es obligatoria.

**10. Tecnologías (6:40–7:20).** Elegimos estándares web para que el proyecto se instale en un solo paso:

- **Cliente:** una PWA en HTML, CSS y JavaScript sin framework.
- **Voz:** la Web Speech API. El audio nunca sale del dispositivo; solo se envía el texto.
- **Servidor:** Node.js sin frameworks, con Server-Sent Events para el tiempo real, JWT y un almacén JSON con escritura atómica.
- **IA:** un gateway propio. En producción usamos Groq con el modelo gpt-oss-120b.
- **Dependencias:** la única externa es qrcode.

**11. LLM con capa de abstracción (7:20–8:20).** La PWA nunca habla con la IA directamente. Pasa por el API y luego por un gateway con una sola interfaz: generar escenario, evaluar respuesta y conversar. Detrás hay seis adaptadores, y cambiar de proveedor es cambiar una línea del `.env`. Lo que genera la IA pasa por guardrails: los enlaces se cambian a dominios `.test`, las marcas reales a ficticias, y se valida la estructura. Si la IA falla o tarda más de 20 segundos, se usa el banco de escenarios. Los escenarios generados solo entran a un torneo después de que el administrador los aprueba.

**12. Multiusuario (8:20–9:00).** Te unes a una sala con un código de seis letras o con un QR, y ves quién está conectado. En un torneo, cada punto llega a todos los dispositivos al instante; lo probamos con Rosa y Diego en dos navegadores. El botón de usuario muestra quién tiene la sesión. El administrador solo ve métricas agregadas: nunca un nombre ni una emoción individual, y los grupos de menos de tres personas se ocultan.

**13. Producción (9:00–9:45).** La publicamos en Render. Cada cambio en la rama main se despliega solo, con HTTPS, que es obligatorio para usar el micrófono en un celular. Las claves están en la plataforma, nunca en el repositorio. Corregimos el límite de solicitudes para que se cuente por persona detrás del proxy. Pueden entrar ahora en esta dirección: [leer la URL].

## Parte 3 · Juntos

**14. Mejoras respecto de la PC03 · Junior (9:45–10:40).** Recorrer la tabla:

- **Interfaz:** responsive, con barra lateral y modo enfoque; íconos SVG en lugar de emojis; sistema de diseño y todos los estados.
- **Voz:** estado del micrófono y errores claros, gracias a Esau.
- **Sesión:** botón de usuario activo.
- **PWA:** cualquier orientación y siempre carga la versión nueva.
- **Despliegue:** de la red local a producción con HTTPS.
- **Verificación:** pruebas por clic real en tres tamaños.

**15. Verificación · Esau (10:40–11:20).** Las 26 pruebas automáticas siguen en verde. La prueba por clic real en Chrome hace 32 verificaciones en celular, tablet y escritorio, sin errores de JavaScript. La revisión automática de 21 vistas encontró desbordes en celular, y los corregimos hasta llegar a cero. Le paso la palabra a Junior.

**16. Cierre · Junior (11:20–12:00).** CyberDojo v0.4 cumple los seis requerimientos comunes, tiene una interfaz de nivel de producto y está en producción. Para la entrega final quedan las pruebas con usuarios reales (SUS y tareas cronometradas) y la migración a PostgreSQL. Gracias, quedamos atentos a sus preguntas.

## Preguntas probables

| Pregunta | Quién responde | Respuesta corta |
| --- | --- | --- |
| ¿Por qué no hay contraseña? | Junior | Es una simplificación de la demo: correo y código de organización. En producción real se usaría el inicio de sesión corporativo (SSO con Microsoft o Google), así el empleado no crea otra clave. |
| ¿Qué pasa si la IA no responde? | Esau | El gateway usa el banco de escenarios después de 20 segundos o ante cualquier error. La app nunca se queda esperando. |
| ¿Se guardan los audios? | Esau | No. El reconocimiento de voz ocurre en el navegador y solo se envía el texto. |
| ¿Los datos se pierden en producción? | Esau | En el plan gratuito, sí: al reiniciar vuelve a los datos simulados. La migración a PostgreSQL está prevista para la entrega final. |
| ¿Cómo sabemos que el rediseño no rompió nada? | Junior | 26 pruebas automáticas y 32 verificaciones por clic real en tres tamaños, sin errores. |
