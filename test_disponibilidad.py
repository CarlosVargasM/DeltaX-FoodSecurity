import unittest
from dataclasses import replace

from disponibilidad import EJEMPLOS


class TestDisponibilidad(unittest.TestCase):
    def test_oferta_y_cobertura_superior_al_cien_por_ciento(self):
        self.assertEqual(
            EJEMPLOS[0].indicadores(),
            {
                "territorio": "Territorio ficticio A",
                "mes": "2026-01",
                "oferta_neta_kg": 1100,
                "oferta_kg_por_persona": 11.0,
                "cobertura_pct": 110.0,
            },
        )

    def test_cobertura_parcial(self):
        self.assertEqual(EJEMPLOS[1].indicadores()["cobertura_pct"], 75.0)

    def test_oferta_cero(self):
        balance = replace(EJEMPLOS[0], salidas_kg=1200)
        self.assertEqual(balance.indicadores()["oferta_kg_por_persona"], 0)
        self.assertEqual(balance.indicadores()["cobertura_pct"], 0)

    def test_balance_invalido(self):
        for cambios in (
            {"poblacion": 0},
            {"necesidad_kg": 0},
            {"entradas_kg": -1},
            {"salidas_kg": 1201},
        ):
            with self.subTest(cambios=cambios), self.assertRaises(ValueError):
                replace(EJEMPLOS[0], **cambios).indicadores()
