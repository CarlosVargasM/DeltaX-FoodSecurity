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
