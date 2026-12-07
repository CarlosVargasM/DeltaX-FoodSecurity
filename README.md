# DeltaX-FoodSecurity
Inteligencia territorial de seguridad alimentaria. Integra producción agrícola, disponibilidad y acceso a alimentos, precios, ingresos familiares, nutrición, pobreza y vulnerabilidad. Identifica comunidades expuestas a crisis alimentarias y climáticas.

## Aplicación

Ejecuta `python3 -m http.server 8150` en el repositorio y abre `http://localhost:8150`. Selecciona el país e importa un CSV UTF-8 con encabezados `comunidad,hogares_encuestados,hogares_inseguros,fecha,metodo,fuente`. Importa conteos de hogares clasificados con un método documentado. Compara únicamente períodos y métodos equivalentes. El procesamiento y la exportación son locales al navegador.
