# Atajos para probar el modo evaluación. Uso: make <objetivo>   (make ayuda lista los objetivos)
PUERTO ?= 8080

.PHONY: ayuda rama limpio probar test urls corrida
ayuda:
	@echo "make corrida  prueba automática del instrumento (salida en docs/evaluacion-usabilidad/prueba-del-instrumento/)"
	@echo "make probar   deja la base limpia, muestra los enlaces e inicia el servidor"
	@echo "make limpio   solo reinicia la base de datos de la demo"
	@echo "make test     pruebas de evaluación, LLM y reglas"
	@echo "make urls     enlaces para el participante y el admin"

rama:
	@echo "Rama: $$(git branch --show-current)"

limpio: rama
	npm run reset

probar: limpio urls
	PORT=$(PUERTO) npm start

test:
	node --test test/evaluacion.test.js test/llm.test.js test/reglas.test.js

# Variables opcionales: HEADED=1 (ventana visible), PLAYWRIGHT_DIR, CHROME_PATH, CODIGO, PUERTO. Detalle en scripts/corrida-evaluacion.mjs
corrida:
	node scripts/corrida-evaluacion.mjs

urls:
	@echo ""
	@echo "Participante:  http://127.0.0.1:$(PUERTO)/app/?eval=P01   (rosa.quispe@kallpa.test · KALLPA)"
	@echo "Otro:          http://127.0.0.1:$(PUERTO)/app/?eval=P02"
	@echo "Apagar modo:   http://127.0.0.1:$(PUERTO)/app/?eval=0"
	@echo "Admin:         javier.huaman@kallpa.test -> pestaña Evaluación"
	@echo "Recarga con Ctrl+Shift+R"
	@echo ""
