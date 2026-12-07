# DeltaX-FoodSecurity
Inteligencia territorial de seguridad alimentaria. Integra producción agrícola, disponibilidad y acceso a alimentos, precios, ingresos familiares, nutrición, pobreza y vulnerabilidad. Identifica comunidades expuestas a crisis alimentarias y climáticas.

## Aplicación

Ejecuta `python3 -m http.server 8150` en el repositorio y abre `http://localhost:8150`. Selecciona el país e importa un CSV UTF-8 con encabezados `comunidad,hogares_encuestados,hogares_inseguros,fecha,metodo,fuente`. Importa conteos de hogares clasificados con un método documentado. Compara únicamente períodos y métodos equivalentes. El procesamiento y la exportación son locales al navegador.

## Indicadores nacionales mediante API

La interfaz consulta series anuales WDI del Banco Mundial para El Salvador, República Dominicana y Perú, sin carga de archivos. Conserva años sin datos, unidades, fecha de consulta y procedencia. Las series de inseguridad alimentaria y subalimentación son nacionales y no equivalen a encuestas locales de hogares. No extrapolar a parcelas. Documentación: https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures. Pruebas controladas: `node --test tests/national-series.test.mjs`. Pendiente validar conectividad real y resultados de la API.
