# DeltaX-FoodSecurity
Inteligencia territorial de seguridad alimentaria. Integra producción agrícola, disponibilidad y acceso a alimentos, precios, ingresos familiares, nutrición, pobreza y vulnerabilidad. Identifica comunidades expuestas a crisis alimentarias y climáticas.

## Disponibilidad alimentaria con datos sintéticos

El ejemplo usa Python 3 y su biblioteca estándar. Cada registro representa un
territorio ficticio y un mes. Los volúmenes y la necesidad total corresponden al
mismo conjunto de alimentos y se expresan en kilogramos para ese mes.

| Indicador | Cálculo |
| --- | --- |
| Oferta neta (kg) | Producción + entradas − salidas − pérdidas |
| Oferta mensual por persona (kg/persona) | Oferta neta ÷ población |
| Cobertura de la necesidad (%) | 100 × oferta neta ÷ necesidad mensual total |

El 100 % indica que la oferta iguala la necesidad del escenario. Los valores
superiores representan excedentes. La necesidad es un supuesto de cada ejemplo
y la cobertura mide disponibilidad agregada. El código rechaza volúmenes
negativos, balances con oferta neta negativa y denominadores no positivos.

```sh
python3 disponibilidad.py
python3 -m unittest discover -v
```

La salida JSON identifica los datos como sintéticos. Los dos ejemplos muestran
una cobertura del 110 % y del 75 %.

## Seguimiento territorial

El tablero web filtra cortes de territorio ficticio y mes. El generador Python
produce un JSON estático de publicación. GitHub Pages sirve el HTML, CSS, JS
y JSON ya generado. El navegador no ejecuta Python. La vista es adaptable y se
abre en el navegador móvil.

```sh
python3 territorial.py
python3 -m unittest discover -v
python3 -m http.server 3000 --bind 0.0.0.0 --directory site
```

Abre http://localhost:3000. La versión verificada del motor usa Python 3.12.14 y
su biblioteca estándar, bajo la [licencia de Python](https://docs.python.org/3.12/license.html).
La interfaz usa APIs del navegador y no requiere paquetes de ejecución.
El flujo fija las versiones mayores de checkout 4, setup-python 5,
upload-pages-artifact 3 y deploy-pages 4. Véase la
[documentación de publicación](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### Método y procedencia

- **Disponibilidad.** Reutiliza los balances ficticios de la primera etapa. Se
  agregaron dos balances de diciembre de 2025 para probar la comparación por
  mes. Los meses son períodos de simulación.
- **Acceso económico demo.** Compara el presupuesto alimentario mensual de
  cada hogar ficticio con una canasta hipotética de 50 000 CLP. Divide los
  hogares con presupuesto suficiente por el tamaño de la cohorte. Es una
  proporción sin ponderar de la cohorte demo. La
  [FAO describe FIES](https://www.fao.org/measuring-hunger/access-to-food/about-the-food-insecurity-experience-scale-%28fies%29/)
  como una escala basada en ocho preguntas. El tablero implementa exclusivamente
  el cálculo de asequibilidad de la canasta.
- **Publicación.** Solo se generan celdas fijas por territorio y mes. Con
  menos de 10 hogares, el tamaño y la proporción se publican como valores
  nulos. Los filtros y exportaciones operan sobre esa misma publicación, sin
  microdatos, segmentos superpuestos ni totales que permitan recuperar las
  celdas suprimidas por diferencia dentro del tablero. Diez es una regla de
  demostración. Para datos reales se requiere evaluar combinaciones con otras
  publicaciones, categorías poco frecuentes y riesgos de vinculación. Véase el
  [criterio de control de divulgación de ONS](https://www.ons.gov.uk/methodology/methodologytopicsandstatisticalconcepts/disclosurecontrol/policyonprotectingconfidentialityintablesofbirthanddeathstatistics).
- **Fuente y licencia.** Los arreglos ficticios se definen en este repositorio.
  Las referencias se usaron como documentación y no se redistribuyen bases
  ajenas. El repositorio carece de un archivo de licencia explícito. Los
  registros se identifican como demo y carecen de intervalo de confianza.
  Las series reales, estimadas y proyectadas quedan pendientes de una fuente
  autorizada con fecha, método, licencia y cobertura territorial comprobables.

El repositorio de partida solo contiene territorios ficticios y no contiene
geometrías ni datos del piloto San Carlos Dos. La escala publicada es territorio
demo. Mapas 2D y 3D, filtros por productor, permisos de datos y modelado de
proyecciones requieren insumos y decisiones de publicación adicionales.

## Selector territorial

El tablero carga `site/registry.json` al abrirse. La interfaz permite buscar
por nombre y nivel, seleccionar un polígono, comparar territorios para un mes
o todos los meses, y registrar y recuperar pilotos dibujados. El mapa demo es
esquemático y sus geometrías son ficticias. Los pilotos dibujados quedan en el
navegador donde se guardaron.

El contrato del registro usa `schema: 1`, una lista `territories` y entradas
con `id`, `version`, `name`, `type`, GeoJSON `geometry`, `source`, `date`,
`coverage` y `resolution`. Cada resultado publicado usa `territory_id`,
`territory_version` y `mes`. Cambiar la selección solo consulta esas claves.
Para agregar una revisión se conserva la entrada anterior bajo su versión
original y se agrega una entrada nueva con el mismo ID y una versión mayor.
La vista compara filas, sin sumar poblaciones ni hogares entre territorios.

La clave `deltax.territory.selection.v1` sincroniza la selección entre
pestañas compatibles del mismo origen. El valor es una cadena JSON con la
pareja ID y versión, o una cadena vacía para todos los registros. Las apps en
otros orígenes requieren un servicio coordinador autorizado. Las solicitudes
para cortes sin resultados quedan registradas como pendientes locales;
hace falta un servicio autenticado para ejecutarlas.

Quedan pendientes la conexión al registro central, los límites oficiales,
las dos geometrías de San Carlos Dos, el procesamiento de nuevas ejecuciones
y la verificación de un enlace de acceso.

Los territorios de demostración publicados ofrecen un enlace directo que abre
su versión en otro navegador. El fragmento `#territory=` contiene únicamente
la pareja JSON de identificador y versión del catálogo demo, codificada para
URL. Los pilotos dibujados quedan fuera de los enlaces; sus nombres y
geometrías se guardan en el navegador.
