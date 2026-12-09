# Guion: CyberDojo, evaluación de usabilidad

Unos 12 minutos: Presentador 1 (diapositivas 1 a 5, unos 6 minutos) y Presentador 2 (diapositivas 6 a 10, unos 6 minutos).

Presentación: https://docs.google.com/presentation/d/11FXFEPL1a3RDl88NjsCx62dcInLZzmxt0NFuoZoLEHQ/edit

El mismo texto está en las notas del orador de cada diapositiva. Cambia «Presentador 1» y «Presentador 2» por los nombres del grupo.

## Diapositiva 1 · Portada

**Presentador 1 · 0:30**

Buenas tardes. Somos el grupo 15 y les vamos a presentar la evaluación de usabilidad de CyberDojo. Yo explico qué evaluamos, cómo lo medimos y los resultados de tiempo, éxito y satisfacción. Mi compañero sigue con la usabilidad, los hallazgos y las recomendaciones.

## Diapositiva 2 · Resumen ejecutivo

**Presentador 1 · 1:00**

Primero el resumen. Evaluamos con cinco usuarios simulados y dos tareas. La tarea 1 la completaron los cinco y la tarea 2, cuatro de cinco: un usuario no la terminó. El puntaje SUS fue 76,3, 1,3 puntos por encima de nuestra meta de 75. Y la segunda tarea tardó 16,8 segundos, frente a 9,4 de la primera. Lo que más costó fue encontrar el tablero de cinturones desde el torneo y entender la barra de tarea, y eso lo vemos más adelante.

## Diapositiva 3 · Qué evaluamos y cómo

**Presentador 1 · 1:30**

CyberDojo es una aplicación que entrena a detectar ingeniería social: el usuario hace combates contra correos, llamadas o mensajes sospechosos, un sensei le explica el resultado y compite en torneos de equipo. Lo especial de nuestra evaluación es que la mide la propia app. La persona abre un enlace con su código, una barra le dice qué hacer, la app mide tiempo, errores y pantallas, y al final hace el cuestionario ASQ tras cada tarea y el SUS al terminar. El administrador descarga el CSV y el informe desde un panel. Las tareas fueron dos: completar un combate, y unirse al torneo y ver el tablero de cinturones. Los usuarios fueron cinco, de USUARIO-1 a USUARIO-5, con perfiles distintos: contadores, un desarrollador y recepcionistas.

## Diapositiva 4 · Tiempo y éxito por tarea

**Presentador 1 · 1:30**

Aquí están el tiempo y el éxito. En la tarea 1 los cinco usuarios lo lograron. En la tarea 2 lo lograron cuatro de cinco, un 80 %, porque el usuario 4 hizo los pasos antes de pulsar Empezar en la barra y la app no los contó. La primera tarea tomó 9,4 segundos de media y la segunda 16,8, casi el doble. En eficiencia, medida en objetivos por minuto, la tarea 1 rinde 6,52 y la tarea 2, 3,66. Una advertencia: con cinco casos, el intervalo de confianza del éxito en la tarea 2 va de 38 a 96 %, así que no es concluyente. Y los tiempos incluyen la latencia de la sesión, por eso sirven para comparar una tarea con otra, no como medida absoluta.

## Diapositiva 5 · Satisfacción

**Presentador 1 · 1:30**

En satisfacción, el SUS promedio fue 76,3. Lo respondieron cuatro usuarios, porque el usuario 4 terminó antes, y dieron 72,5, 75, 80 y 77,5. Con nuestra escala eso es una usabilidad buena y cumple la meta de 75. La utilidad percibida llegó a 4,25 sobre 5 y cumple la meta de 4. En cambio, la intención de seguir usándola fue 3,25 y no la cumple. Con el ASQ, donde 1 es lo mejor, la tarea 1 sacó 2,25 y la tarea 2 sacó 2,83, o sea que la segunda tarea deja peor sensación. Con esto paso la palabra a mi compañero, que explica por qué.

## Diapositiva 6 · Eficacia, eficiencia y satisfacción

**Presentador 2 · 1:00**

Gracias. Esta tabla junta las tres dimensiones de usabilidad. En eficacia, el éxito fue 100 % en la tarea 1 y 80 % en la tarea 2, y no se contó ningún error en ninguna de las dos. En eficiencia, la tarea 2 tarda casi el doble y recorre 6 pantallas contra 3 de la tarea 1. Y en satisfacción, el ASQ pasa de 2,25 a 2,83. Fíjense que el contador de errores marca cero aunque los cinco usuarios hicieron un rodeo en la tarea 2: eso es una limitación del instrumento que anotamos como mejora.

## Diapositiva 7 · Hallazgo principal: el tablero

**Presentador 2 · 1:30**

Este es el hallazgo principal. La consigna de la tarea 2 dice «mira el tablero de cinturones», pero no dice dónde está. Los cinco usuarios entraron al torneo, que solo muestra el marcador en vivo, y tuvieron que volver a Salas para encontrar el tablero. A la izquierda ven el torneo, sin tablero, y a la derecha el tablero, que está dentro de Salas. Todos recorrieron el mismo camino: Salas, torneo, Salas y tablero. Y los usuarios 2 y 5 puntuaron con 5 la ayuda de los mensajes en esa tarea, su peor respuesta.

## Diapositiva 8 · Hallazgo: aviso de cinturón

**Presentador 2 · 1:00**

El segundo hallazgo. Cuando el usuario termina el combate y sube de cinturón, la app abre primero el aviso «¡Nuevo cinturón!», y el cuestionario de la evaluación queda detrás. El usuario 1 no vio el botón Responder y no supo cómo seguir hasta pulsar «Seguir entrenando». A la izquierda se ve el aviso sobre la barra, y al lado, el cuestionario que aparece cuando se cierra.

## Diapositiva 9 · Recomendaciones

**Presentador 2 · 1:30**

Proponemos tres cambios. Uno: enlazar el tablero de cinturones desde la pantalla del torneo, o decir en la consigna que está en Salas; es el cambio que más debería bajar el tiempo de la tarea 2. Dos: clarificar la barra de tarea. Tres de cinco usuarios no entendieron qué hace «Empezar» ni cuándo termina la tarea, y a uno eso le dejó la tarea 2 sin registrar. Y tres: mostrar el aviso de nuevo cinturón después del cuestionario, para que el usuario responda mientras recuerda la tarea y no pierda el botón. Para el instrumento, además, conviene contar como desvío la vuelta a una pantalla ya visitada y cronometrar la tarea 2 aunque el usuario haga los pasos antes de pulsar Empezar.

## Diapositiva 10 · Conclusiones y cierre

**Presentador 2 · 1:00**

Para cerrar. La tarea 1 se completó en los cinco intentos y la tarea 2 en cuatro de cinco, sin errores contados. La tarea 2 es la más lenta y la menos satisfactoria, porque el tablero no se encuentra desde el torneo y la barra no deja claro cuándo termina. El SUS de 76,3 cumple la meta de 75, pero la intención de seguir usándola, 3,25, no llega a 4. Con cinco usuarios, estas diferencias son orientativas, y eso hay que decirlo. El siguiente paso es corregir los hallazgos y repetir la prueba para medir la mejora. Gracias, ¿tienen preguntas?

## Preguntas probables

**P: ¿Por qué solo cinco usuarios?**

R: Fue el alcance que definimos para esta entrega. Con cinco casos el éxito de la tarea 2 (4 de 5) tiene un intervalo de confianza de 38 a 96 %, así que decimos que las diferencias son orientativas.

**P: ¿Los tiempos son confiables?**

R: Sirven para comparar T1 con T2, porque incluyen la latencia de la sesión. No son una medida absoluta.

**P: ¿Cómo se calcula el SUS?**

R: 2,5 por la suma de (ítems impares menos 1) más (5 menos ítems pares). Dio 72,5 para USUARIO-1, 75 para USUARIO-2, 80 para USUARIO-3 y 77,5 para USUARIO-5; USUARIO-4 no lo respondió.

**P: ¿Qué significa el ASQ?**

R: Tres preguntas tras cada tarea, de 1 a 7, donde 1 es totalmente de acuerdo y es lo mejor: facilidad, tiempo y ayuda de la app.

**P: ¿Por qué los errores marcan cero si hubo un rodeo?**

R: El criterio de errores no cuenta volver a una pantalla ya visitada. Lo anotamos como mejora del instrumento.

**P: ¿Por qué el usuario 4 no completó la tarea 2?**

R: Hizo los pasos antes de pulsar «Empezar» en la barra y la app solo cuenta lo que ocurre después. Luego no volvió a abrir el tablero y terminó la sesión. Lo anotamos como hallazgo.
