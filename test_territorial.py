import json
import unittest
from pathlib import Path

from territorial import acceso, publicacion


class TestTerritorial(unittest.TestCase):
    def test_umbral_y_presupuesto_igual_a_cesta(self):
        self.assertEqual(acceso([49] * 9, 50), {"hogares": None, "acceso_pct": None})
        self.assertEqual(acceso([49] * 9 + [50], 50), {"hogares": 10, "acceso_pct": 10.0})

    def test_costos_invalidos(self):
        for presupuestos, costo in (([10], 0), ([-1], 50)):
            with self.subTest(costo=costo), self.assertRaises(ValueError):
                acceso(presupuestos, costo)

    def test_publicacion_coincide_con_motor_y_expone_solo_campos_previstos(self):
        datos = json.loads(Path(__file__).with_name("site").joinpath("data.json").read_text())
        self.assertEqual(datos, publicacion())
        self.assertEqual(datos["source"], "demo")
        self.assertIsNone(datos["confidence"])
        claves = set()
        for fila in datos["rows"]:
            clave = (fila["territorio"], fila["mes"])
            self.assertNotIn(clave, claves)
            claves.add(clave)
            self.assertEqual(set(fila), {
                "territorio", "mes", "oferta_neta_kg", "oferta_kg_por_persona",
                "cobertura_pct", "hogares", "acceso_pct",
            })
        self.assertIsNone(datos["rows"][-1]["acceso_pct"])
